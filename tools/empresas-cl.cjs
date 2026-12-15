#!/usr/bin/env node
/* Gera dados/cl/<bloco>.json: as empresas do Chile por RUT, da nómina de empresas personas jurídicas do SII (anual).
   O arquivo do SII tem uns 49 MB compactado e não abre no navegador; a tarefa do GitHub (.github/workflows/dados.yml) roda
   este script e publica blocos pequenos. Cada bloco guarda 10.000 números de RUT (bloco = RUT ÷ 10.000), e o navegador
   baixa só o bloco do RUT buscado. Os textos repetidos (rubro, atividade, região, comuna, tipo) ficam numa lista só em
   dados/cl/info.json, e cada empresa guarda o número do texto.
   Ficam de fora as microempresas sem trabalhadores e com vendas até 2.400 UF (tramos 1 a 3), que são metade do arquivo.
   Uso: node tools/empresas-cl.cjs [arquivo.zip]   (sem argumento: baixa o ano comercial mais recente do SII). Precisa do unzip. */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), readline = require('readline'), { spawn } = require('child_process');
const { buscar } = require('./rede.cjs');
const saida = path.join(__dirname, '..', 'dados', 'cl');
const url = (ano) => `https://www.sii.cl/estadisticas/nominas/PUB_EMPRESAS_PJ_${ano}.zip`;

async function baixar(dest) {
  for (let ano = new Date().getFullYear(); ano >= new Date().getFullYear() - 2; ano--) {
    const r = await buscar(url(ano)).catch(() => null);
    if (!r || !r.ok) { console.log(ano, ': sem arquivo no SII'); continue; }
    fs.writeFileSync(dest, Buffer.from(await r.arrayBuffer()));
    return ano;
  }
  return null;
}

(async () => {
  let arq = process.argv[2], ano = null;
  if (!arq) { arq = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'sii-')), 'pj.zip'); ano = await baixar(arq); if (!ano) { console.error('Nenhum arquivo do SII.'); process.exit(1); } }
  const textos = [], idx = new Map();
  const t = (s) => { s = String(s || '').trim(); if (!s) return -1; if (!idx.has(s)) { idx.set(s, textos.length); textos.push(s); } return idx.get(s); };
  const fonte = spawn('unzip', ['-p', arq]).stdout;
  fonte.setEncoding('latin1');
  const blocos = {}; let n = 0, lidas = 0, cab = true;
  for await (const l of readline.createInterface({ input: fonte, crlfDelay: Infinity })) {
    if (cab) { cab = false; continue; }
    const c = l.split('\t'); if (c.length < 20) continue;
    lidas++; ano = ano || +c[0];
    const rut = +c[1], tramo = +c[4] || 0, trab = +c[5] || 0;
    if (!rut || (!trab && tramo < 4)) continue;
    // [razão social, DV, tramo de vendas, trabalhadores, início, término de giro, tipo de término, tipo, subtipo,
    //  tramo de capital positivo, tramo de capital negativo, rubro, subrubro, atividade, região, comuna]
    const r = [c[3].trim(), c[2].trim(), tramo, trab, c[6].trim(), c[7].trim(), t(c[9]), t(c[10]), t(c[11]), +c[12] || 0, +c[13] || 0, t(c[14]), t(c[15]), t(c[16]), t(c[17]), t(c[19])];
    (blocos[Math.floor(rut / 1e4)] = blocos[Math.floor(rut / 1e4)] || {})[rut] = r;
    n++;
  }
  if (n < 100000) { console.error('Poucas empresas lidas (' + n + '): os arquivos não foram alterados.'); process.exit(1); }
  fs.rmSync(saida, { recursive: true, force: true });
  fs.mkdirSync(saida, { recursive: true });
  for (const [b, emp] of Object.entries(blocos)) fs.writeFileSync(path.join(saida, b + '.json'), JSON.stringify(emp));
  fs.writeFileSync(path.join(saida, 'info.json'), JSON.stringify({ ano, empresas: n, blocos: Object.keys(blocos).length, fonte: url(ano), textos }) + '\n');
  console.log('ano comercial', ano, ':', lidas, 'linhas,', n, 'empresas em', Object.keys(blocos).length, 'blocos');
})().catch((e) => { console.error(e); process.exit(1); });
