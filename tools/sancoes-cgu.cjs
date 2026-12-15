#!/usr/bin/env node
/* Gera dados/sancoes.json: as empresas (CNPJ) nos cadastros de sanções da CGU, pelos arquivos de download livre do
   Portal da Transparência (sem chave): CEIS (inidôneas e suspensas), CNEP (punidas pela Lei Anticorrupção), CEPIM
   (entidades sem fins lucrativos impedidas) e acordos de leniência. Só pessoas jurídicas; pessoas físicas ficam de fora.
   Roda toda segunda na tarefa do GitHub (.github/workflows/dados.yml) e também à mão:
   Uso: node tools/sancoes-cgu.cjs      (precisa do comando unzip) */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const { buscar } = require('./rede.cjs');
const saida = path.join(__dirname, '..', 'dados', 'sancoes.json');
const LISTAS = [
  { id: 'ceis', nome: 'CEIS' }, { id: 'cnep', nome: 'CNEP' }, { id: 'cepim', nome: 'CEPIM' }, { id: 'acordos-leniencia', nome: 'Leniência' },
];

// CSV da CGU: ponto e vírgula, aspas, latin1; campos com ponto e vírgula dentro das aspas
function csv(texto) {
  const linhas = []; let campo = '', linha = [], aspas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (aspas) { if (c === '"') { if (texto[i + 1] === '"') { campo += '"'; i++; } else aspas = false; } else campo += c; }
    else if (c === '"') aspas = true;
    else if (c === ';') { linha.push(campo); campo = ''; }
    else if (c === '\n') { linha.push(campo.replace(/\r$/, '')); linhas.push(linha); linha = []; campo = ''; }
    else campo += c;
  }
  if (campo || linha.length) { linha.push(campo); linhas.push(linha); }
  const cab = linhas.shift().map((x) => x.trim());
  return linhas.filter((l) => l.length > 1).map((l) => Object.fromEntries(cab.map((k, i) => [k, (l[i] || '').trim()])));
}
const dataISO = (d) => (/^\d{2}\/\d{2}\/\d{4}$/.test(d) ? `${d.slice(6)}-${d.slice(3, 5)}-${d.slice(0, 2)}` : '');
const ymd = (d) => d.toISOString().slice(0, 10).replace(/-/g, '');

// o arquivo do dia às vezes ainda não saiu (ou dá 403): volta até 10 dias
async function baixar(lista, dir) {
  for (let i = 0; i < 10; i++) {
    const dia = ymd(new Date(Date.now() - i * 864e5));
    const r = await buscar(`https://portaldatransparencia.gov.br/download-de-dados/${lista}/${dia}`, { headers: { 'User-Agent': 'Mozilla/5.0 webb-dados' } }).catch(() => null);
    if (!r || !r.ok || !/zip/.test(r.headers.get('content-type') || '')) continue;
    const zip = path.join(dir, `${lista}.zip`);
    fs.writeFileSync(zip, Buffer.from(await r.arrayBuffer()));
    execFileSync('unzip', ['-o', '-q', zip, '-d', path.join(dir, lista)]);
    return { dia: `${dia.slice(0, 4)}-${dia.slice(4, 6)}-${dia.slice(6)}`, pasta: path.join(dir, lista) };
  }
  return null;
}

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cgu-')), empresas = {}, fontes = {};
  const add = (cnpj, s) => { const k = String(cnpj || '').replace(/\D/g, ''); if (k.length !== 14) return; (empresas[k] = empresas[k] || []).push(s); };
  try {
    for (const L of LISTAS) {
      const b = await baixar(L.id, tmp);
      if (!b) { console.error(L.nome, ': sem arquivo nos últimos 10 dias'); continue; }
      fontes[L.nome] = b.dia;
      let n = 0;
      for (const arq of fs.readdirSync(b.pasta).filter((f) => /\.csv$/i.test(f))) {
        if (/Efeitos/i.test(arq)) continue; // nos acordos de leniência, o arquivo de efeitos repete os acordos
        for (const x of csv(new TextDecoder('latin1').decode(fs.readFileSync(path.join(b.pasta, arq))))) {
          if (L.id === 'acordos-leniencia') {
            add(x['CNPJ DO SANCIONADO'], { c: L.nome, cat: 'Acordo de leniência', sit: x['SITUAÇÃO DO ACORDO DE LENIÊNICA'] || x['SITUAÇÃO DO ACORDO DE LENIÊNCIA'] || '', ini: dataISO(x['DATA DE INÍCIO DO ACORDO']), fim: dataISO(x['DATA DE FIM DO ACORDO']), org: x['ÓRGÃO SANCIONADOR'] || '', proc: x['NÚMERO DO PROCESSO'] || '' });
          } else {
            if ((x['TIPO DE PESSOA'] || 'J') !== 'J') continue;
            const multa = +(x['VALOR DA MULTA'] || '').replace(/\./g, '').replace(',', '.') || 0;
            add(x['CPF OU CNPJ DO SANCIONADO'] || x['CNPJ ENTIDADE'], {
              c: L.nome, cat: x['CATEGORIA DA SANÇÃO'] || x['MOTIVO DO IMPEDIMENTO'] || '', ini: dataISO(x['DATA INÍCIO SANÇÃO'] || x['DATA REFERÊNCIA'] || ''), fim: dataISO(x['DATA FINAL SANÇÃO'] || ''),
              org: x['ÓRGÃO SANCIONADOR'] || x['ÓRGÃO CONCEDENTE'] || '', esf: x['ESFERA ÓRGÃO SANCIONADOR'] || '', uf: x['UF ÓRGÃO SANCIONADOR'] || '', proc: x['NÚMERO DO PROCESSO'] || x['NÚMERO CONVÊNIO'] || '', ...(multa ? { multa } : {}),
            });
          }
          n++;
        }
      }
      console.log(L.nome, b.dia, ':', n, 'registros');
    }
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  if (!Object.keys(fontes).length) { console.error('Nenhuma lista baixada: o arquivo não foi alterado.'); process.exit(1); }
  // a data só muda quando os registros mudam: assim a tarefa semanal não grava nada à toa
  let antes = null; try { antes = JSON.parse(fs.readFileSync(saida, 'utf8')); } catch (e) { /* primeira vez */ }
  const igual = antes && JSON.stringify(antes.empresas) === JSON.stringify(empresas);
  const json = { fonte: 'CGU, Portal da Transparência: CEIS, CNEP, CEPIM e acordos de leniência (download de dados)', atualizado: igual ? antes.atualizado : new Date().toISOString().slice(0, 10), listas: fontes, empresas };
  fs.mkdirSync(path.dirname(saida), { recursive: true });
  fs.writeFileSync(saida, JSON.stringify(json) + '\n');
  console.log('gravado:', Object.keys(empresas).length, 'empresas,', (fs.statSync(saida).size / 1024).toFixed(0), 'KB');
  if (Object.keys(fontes).length < LISTAS.length) process.exit(1); // alguma lista faltou: a tarefa avisa por e-mail
})().catch((e) => { console.error(e); process.exit(1); });
