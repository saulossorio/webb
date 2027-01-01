#!/usr/bin/env node
/* Gera dados/py/<bloco>.json: as pessoas jurídicas do Paraguai por RUC, do listado de RUC da DNIT (dez arquivos ZIP, um por
   último dígito, publicados todo mês em dnit.gov.py). A DNIT não libera a leitura pelo navegador (CORS).
   Só entram pessoas jurídicas: RUC de 8 dígitos que começa com 8. Os outros RUC são o número da cédula de uma pessoa física
   e nunca são gravados. Cada bloco guarda 1.000 números (bloco = RUC ÷ 1.000), e o navegador baixa só o bloco do RUC
   buscado. A lista de estados fica em dados/py/info.json, e cada empresa guarda o número do estado.
   Uso: node tools/empresas-py.cjs [pasta com ruc0.zip ... ruc9.zip]   (sem a pasta: baixa do site). Precisa do unzip. */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), readline = require('readline'), { spawn } = require('child_process');
const { buscar } = require('./rede.cjs');
const PAGINA = 'https://www.dnit.gov.py/web/portal-institucional/listado-de-ruc-con-sus-equivalencias';
const saida = path.join(__dirname, '..', 'dados', 'py');

async function baixar(pasta) {
  const html = await (await buscar(PAGINA)).text();
  let data = 0;
  for (let i = 0; i < 10; i++) {
    const m = html.match(new RegExp(`/documents/[^"'\\s]*ruc${i}\\.zip[^"'\\s]*`));
    if (!m) throw new Error(`DNIT: a página não tem o ruc${i}.zip`);
    const r = await buscar(new URL(m[0].replace(/&amp;/g, '&'), PAGINA));
    if (!r.ok) throw new Error(`DNIT, ruc${i}.zip: HTTP ${r.status}`);
    fs.writeFileSync(path.join(pasta, `ruc${i}.zip`), Buffer.from(await r.arrayBuffer()));
    data = Math.max(data, +(m[0].match(/[?&]t=(\d{13})/) || [])[1] || 0); // momento da publicação do arquivo
  }
  return data ? new Date(data) : new Date();
}

(async () => {
  let pasta = process.argv[2], data = new Date();
  if (!pasta) { pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'dnit-')); data = await baixar(pasta); }
  const textos = [], idx = new Map();
  const t = (s) => { if (!idx.has(s)) { idx.set(s, textos.length); textos.push(s); } return idx.get(s); };
  const blocos = {}; let n = 0, lidas = 0;
  for (let i = 0; i < 10; i++) {
    const proc = spawn('unzip', ['-p', path.join(pasta, `ruc${i}.zip`)], { stdio: ['ignore', 'pipe', 'inherit'] }), fonte = proc.stdout;
    const fim = new Promise((ok, erro) => { proc.on('error', erro); proc.on('close', ok); });
    fonte.setEncoding('utf8');
    for await (const l of readline.createInterface({ input: fonte, crlfDelay: Infinity })) {
      lidas++;
      if (!/^8\d{7}\|/.test(l)) continue;
      let c = l.split('|');
      // nome com "|" no meio: as partes a mais voltam para o nome (RUC|nome|DV|código antigo|estado|)
      if (c.length > 6) c = [c[0], c.slice(1, c.length - 4).join('|'), ...c.slice(c.length - 4)];
      // [razão social, estado]; o dígito verificador é calculado
      (blocos[Math.floor(+c[0] / 1e3)] = blocos[Math.floor(+c[0] / 1e3)] || {})[c[0]] = [c[1].replace(/\s+/g, ' ').trim(), t(c[4].trim())];
      n++;
    }
    // ZIP incompleto: sem esta conferência, um décimo das empresas sairia sem aviso
    const codigo = await fim;
    if (codigo) throw new Error(`DNIT, ruc${i}.zip: o unzip terminou com erro ${codigo}. Os arquivos não foram alterados.`);
  }
  if (n < 100000) { console.error('Poucas empresas lidas (' + n + '): os arquivos não foram alterados.'); process.exit(1); }
  fs.rmSync(saida, { recursive: true, force: true });
  fs.mkdirSync(saida, { recursive: true });
  for (const [b, emp] of Object.entries(blocos)) fs.writeFileSync(path.join(saida, b + '.json'), JSON.stringify(emp));
  fs.writeFileSync(path.join(saida, 'info.json'), JSON.stringify({ atualizado: data.toISOString().slice(0, 10), empresas: n, blocos: Object.keys(blocos).length, fonte: PAGINA, textos }) + '\n');
  console.log('DNIT', data.toISOString().slice(0, 10), ':', lidas, 'RUC,', n, 'pessoas jurídicas em', Object.keys(blocos).length, 'blocos;', textos.join(', '));
})().catch((e) => { console.error(e); process.exit(1); });
