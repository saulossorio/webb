/* Empacota a extensão Webb · LinkedIn (pasta extensao/) em assets/webb-linkedin.zip, o arquivo que a Ajuda do Webb
   oferece para baixar. O zip leva a pasta webb-linkedin/, pronta para "Carregar sem compactação".
   Uso, na pasta do Webb, depois de mudar a extensão: node tools/empacotar-extensao.cjs (precisa do zip do sistema). */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const raiz = path.join(__dirname, '..'), origem = path.join(raiz, 'extensao'), destino = path.join(raiz, 'assets', 'webb-linkedin.zip');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'webb-ext-')), pasta = path.join(tmp, 'webb-linkedin');
fs.mkdirSync(pasta);
const arquivos = fs.readdirSync(origem).filter((n) => !n.startsWith('.'));
for (const n of arquivos) fs.copyFileSync(path.join(origem, n), path.join(pasta, n));
fs.rmSync(destino, { force: true });
execFileSync('zip', ['-q', '-r', '-X', destino, 'webb-linkedin'], { cwd: tmp });
fs.rmSync(tmp, { recursive: true, force: true });
const v = JSON.parse(fs.readFileSync(path.join(origem, 'manifest.json'), 'utf8')).version;
console.log(`assets/webb-linkedin.zip: extensão ${v}, ${arquivos.length} arquivos`);
