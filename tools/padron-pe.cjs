#!/usr/bin/env node
/* Gera os blocos das empresas do Peru (pessoas jurídicas, RUC 20) do padrón reducido de RUC da SUNAT: <bloco>.json.gz
   (JSON comprimido com gzip) e info.json. O arquivo da SUNAT tem ~400 MB compactado (1,6 GB aberto) e não abre no navegador.
   Decisão do dono do produto em 08/12/2026: no máximo uma vez por mês, sem acumular versões e com pouco peso. Por isso os
   blocos NÃO ficam na branch main: a tarefa "Padrón do Peru" (.github/workflows/padron-pe.yml, dia 1 de cada mês ou à
   mão) grava a pasta numa branch própria, padron-pe, sem histórico (cada atualização substitui a anterior), e o Webb lê de
   raw.githubusercontent.com. Comprimidos, os blocos pesam uns 30 MB.
   Ficam só as empresas sem baixa nem anulação (cerca de 1 milhão das 2,4 milhões). Cada bloco guarda 1.000.000 de números
   de RUC (bloco = RUC ÷ 1.000.000); o navegador baixa só o bloco do RUC buscado. Estado e condição ficam numa lista só
   em dados/pe/info.json, e cada empresa guarda o número do texto.
   Uso: node tools/padron-pe.cjs <pasta de saída> [arquivo.zip]   (sem o zip: baixa o padrón do dia). Precisa do unzip. */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), readline = require('readline'), { spawn } = require('child_process');
const { buscar } = require('./rede.cjs');
const URL_PADRON = 'http://www2.sunat.gob.pe/padron_reducido_ruc.zip';
const zlib = require('zlib');
const saida = path.resolve(process.argv[2] || 'padron-pe');

async function baixar(dest) {
  const r = await buscar(URL_PADRON);
  if (!r.ok) throw new Error('SUNAT: HTTP ' + r.status);
  const { Readable } = require('stream'), { pipeline } = require('stream/promises');
  await pipeline(Readable.fromWeb(r.body), fs.createWriteStream(dest));
  return r.headers.get('last-modified');
}

(async () => {
  let arq = process.argv[3], data = new Date();
  if (!arq) { arq = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'sunat-')), 'padron.zip'); const lm = await baixar(arq); if (lm) data = new Date(lm); }
  const textos = [], idx = new Map();
  const t = (s) => { s = String(s || '').trim(); if (!s || s === '-') return -1; if (!idx.has(s)) { idx.set(s, textos.length); textos.push(s); } return idx.get(s); };
  const p = spawn('unzip', ['-p', arq]);
  p.stdout.setEncoding('latin1');
  const blocos = {}; let n = 0, lidas = 0, cab = true;
  const v = (x) => (x && !/^-*$/.test(x.trim()) ? x.trim() : '');
  for await (const l of readline.createInterface({ input: p.stdout, crlfDelay: Infinity })) {
    if (cab) { cab = false; continue; }
    let c = l.split('|');
    if (c.length < 15 || !c[0].startsWith('20')) continue;
    // razão social com "|" no meio: as partes a mais voltam para o nome (a linha tem 15 campos e um "|" no fim)
    if (c.length > 16) c = [c[0], c.slice(1, c.length - 14).join('|'), ...c.slice(c.length - 14)];
    lidas++;
    const estado = c[2].trim();
    if (/^(BAJA|ANUL)/.test(estado) || !/^(\d{6}|-)$/.test(c[4].trim()) || /^\d/.test(c[3].trim())) continue; // ubigeo fora do lugar: linha com campos trocados (poucas), fica de fora
    // endereço: via, número, interior, lote, departamento, quadra, quilômetro e zona, sem os campos vazios ("-")
    const end = [[v(c[5]), v(c[6])].filter(Boolean).join(' '), v(c[9]) && 'NRO. ' + v(c[9]), v(c[10]) && 'INT. ' + v(c[10]), v(c[11]) && 'LT. ' + v(c[11]), v(c[12]) && 'DPTO. ' + v(c[12]), v(c[13]) && 'MZ. ' + v(c[13]), v(c[14]) && 'KM. ' + v(c[14]), [v(c[8]), v(c[7])].filter(Boolean).join(' ')].filter(Boolean).join(' ');
    // [razão social, estado, condição do domicílio, ubigeo, endereço]
    const ruc = +c[0];
    (blocos[Math.floor(ruc / 1e6)] = blocos[Math.floor(ruc / 1e6)] || {})[c[0]] = [c[1].trim(), t(estado), t(c[3]), v(c[4]), end];
    n++;
  }
  if (n < 500000) { console.error('Poucas empresas lidas (' + n + '): os arquivos não foram alterados.'); process.exit(1); }
  fs.rmSync(saida, { recursive: true, force: true });
  fs.mkdirSync(saida, { recursive: true });
  for (const [b, emp] of Object.entries(blocos)) fs.writeFileSync(path.join(saida, b + '.json.gz'), zlib.gzipSync(JSON.stringify(emp), { level: 9 }));
  fs.writeFileSync(path.join(saida, 'info.json'), JSON.stringify({ atualizado: data.toISOString().slice(0, 10), empresas: n, blocos: Object.keys(blocos).length, fonte: URL_PADRON, textos }) + '\n');
  const tam = fs.readdirSync(saida).reduce((s, f) => s + fs.statSync(path.join(saida, f)).size, 0);
  console.log('padrón de', data.toISOString().slice(0, 10), ':', lidas, 'RUC 20,', n, 'sem baixa em', Object.keys(blocos).length, 'blocos,', (tam / 1048576).toFixed(0), 'MB');
})().catch((e) => { console.error(e); process.exit(1); });
