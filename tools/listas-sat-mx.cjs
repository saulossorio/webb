#!/usr/bin/env node
/* Gera dados/mx/<bloco>.json: as empresas (pessoas morais, RFC de 12 caracteres) nas listas públicas do SAT do México:
   artigo 69-B (operações simuladas: presunto, desvirtuado, definitivo, sentença favorável) e artigo 69 (créditos firmes,
   não localizados, exigíveis, cancelados, sentenças, condonados). Pessoas físicas ficam de fora.
   Bloco = as duas primeiras letras do RFC, para o navegador baixar só o bloco do RFC buscado.
   Roda na tarefa do GitHub (.github/workflows/dados.yml); uso: node tools/listas-sat-mx.cjs */
'use strict';
const fs = require('fs'), path = require('path');
const { buscar } = require('./rede.cjs');
const saida = path.join(__dirname, '..', 'dados', 'mx');
const BASE = 'http://omawww.sat.gob.mx/cifras_sat/Documents/';
const LISTAS = [
  { arq: 'Listado_Completo_69-B.csv', art: '69-B' },
  { arq: 'Firmes.csv', art: '69' }, { arq: 'No%20localizados.csv', art: '69' }, { arq: 'Exigibles.csv', art: '69' },
  { arq: 'Cancelados.csv', art: '69' }, { arq: 'Sentencias.csv', art: '69' }, { arq: 'Condonadosart74CFF.csv', art: '69' },
];
// CSV com vírgula e aspas
function csv(texto) {
  const linhas = []; let campo = '', linha = [], aspas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (aspas) { if (c === '"') { if (texto[i + 1] === '"') { campo += '"'; i++; } else aspas = false; } else campo += c; }
    else if (c === '"') aspas = true;
    else if (c === ',') { linha.push(campo); campo = ''; }
    else if (c === '\n') { linha.push(campo.replace(/\r$/, '')); linhas.push(linha); linha = []; campo = ''; }
    else campo += c;
  }
  if (campo || linha.length) { linha.push(campo); linhas.push(linha); }
  return linhas;
}
// a data mais recente da linha (publicação), em aaaa-mm-dd: no 69-B as datas ficam espalhadas pelas colunas de cada etapa
const iso = (l) => l.flatMap((v) => [...String(v || '').matchAll(/(\d{2})\/(\d{2})\/(\d{4})/g)].map((m) => `${m[3]}-${m[2]}-${m[1]}`)).sort().pop() || '';

(async () => {
  const empresas = {}, fontes = {}; let falhas = 0;
  for (const L of LISTAS) {
    const r = await buscar(BASE + L.arq, { headers: { 'User-Agent': 'Mozilla/5.0 webb-dados' } }).catch(() => null);
    if (!r || !r.ok) { console.error(L.arq, ': não baixou'); falhas++; continue; }
    const linhas = csv(new TextDecoder('latin1').decode(await r.arrayBuffer()));
    const i0 = linhas.findIndex((l) => l.map((x) => x.trim().toUpperCase()).includes('RFC'));
    if (i0 < 0) { console.error(L.arq, ': sem cabeçalho'); falhas++; continue; }
    const cab = linhas[i0].map((x) => x.trim().toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, ''));
    const col = (re) => cab.findIndex((x) => re.test(x));
    const cR = col(/^RFC$/), cN = col(/RAZON SOCIAL|NOMBRE DEL CONTRIBUYENTE/), cT = col(/TIPO PERSONA/), cS = col(/^SUPUESTO$|SITUACION DEL CONTRIBUYENTE/), cE = col(/ENTIDAD/), cM = col(/^MONTO/);
    let n = 0;
    for (const l of linhas.slice(i0 + 1)) {
      const rfc = String(l[cR] || '').trim().toUpperCase();
      if (rfc.length !== 12 || (cT >= 0 && String(l[cT] || '').trim() !== 'M')) continue; // só pessoas morais
      const x = { a: L.art, s: String(l[cS] || '').trim(), d: iso(l), e: cE >= 0 ? String(l[cE] || '').trim() : '' };
      if (cM >= 0) { const v = +String(l[cM] || '').replace(/[^\d.]/g, ''); if (v) x.m = v; }
      const e = empresas[rfc] = empresas[rfc] || { n: String(l[cN] || '').trim(), l: [] };
      if (!e.l.some((y) => y.a === x.a && y.s === x.s && y.d === x.d)) e.l.push(x);
      n++;
    }
    fontes[decodeURIComponent(L.arq)] = n;
    console.log(decodeURIComponent(L.arq), ':', n, 'registros de empresas');
  }
  // lista que faltou apagaria os registros dela: com uma a menos, ficam os arquivos anteriores
  if (falhas || !Object.keys(empresas).length) { console.error('Lista sem resposta: os arquivos não foram alterados.'); process.exit(1); }
  const blocos = {};
  for (const [rfc, e] of Object.entries(empresas)) (blocos[rfc.slice(0, 2)] = blocos[rfc.slice(0, 2)] || {})[rfc] = e;
  // a data só muda quando algum bloco muda: grava só os blocos diferentes e apaga os que sumiram (como demonstracoes-cvm.cjs),
  // assim a tarefa semanal não grava nada à toa
  fs.mkdirSync(saida, { recursive: true });
  const nomeBloco = (b) => b.replace(/[^A-Z0-9]/g, (c) => '_' + c.charCodeAt(0)); // "&" e "Ñ" viram nomes de arquivo seguros
  let antes = null; try { antes = JSON.parse(fs.readFileSync(path.join(saida, 'info.json'), 'utf8')); } catch (e) { /* primeira vez */ }
  const nomes = new Set(Object.keys(blocos).map((b) => nomeBloco(b) + '.json'));
  let mudou = !antes || JSON.stringify(antes.listas) !== JSON.stringify(fontes);
  for (const [b, emp] of Object.entries(blocos)) {
    const arq = path.join(saida, nomeBloco(b) + '.json'), novo = JSON.stringify(emp);
    let velho = ''; try { velho = fs.readFileSync(arq, 'utf8'); } catch (e) { /* bloco novo */ }
    if (velho !== novo) { fs.writeFileSync(arq, novo); mudou = true; }
  }
  for (const f of fs.readdirSync(saida)) if (f !== 'info.json' && f.endsWith('.json') && !nomes.has(f)) { fs.rmSync(path.join(saida, f)); mudou = true; }
  fs.writeFileSync(path.join(saida, 'info.json'), JSON.stringify({ atualizado: !mudou && antes ? antes.atualizado : new Date().toISOString().slice(0, 10), fonte: BASE, listas: fontes, empresas: Object.keys(empresas).length }) + '\n');
  console.log('gravado:', Object.keys(empresas).length, 'empresas em', Object.keys(blocos).length, 'blocos');
})().catch((e) => { console.error(e); process.exit(1); });
