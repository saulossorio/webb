// Última conferência das tarefas antes de publicar: cada base de dados/ (arquivo ou pasta) que encolheu mais de 30% ou tem um JSON
// quebrado volta à versão já publicada. Uma fonte com resposta incompleta não apaga dado. Uso: node tools/conferir-dados.cjs
'use strict';
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
const raiz = path.join(__dirname, '..');
const git = (...a) => execFileSync('git', ['-C', raiz, ...a], { encoding: 'utf8', maxBuffer: 1 << 28 });

const antes = {};
for (const l of git('ls-tree', '-r', '-l', 'HEAD', 'dados/').split('\n').filter(Boolean)) {
  const [meta, arq] = l.split('\t'), base = arq.split('/').slice(0, 2).join('/');
  antes[base] = (antes[base] || 0) + +meta.trim().split(/\s+/)[3];
}
const arquivos = (p) => (!fs.existsSync(p) ? [] : fs.statSync(p).isDirectory() ? fs.readdirSync(p).flatMap((f) => arquivos(path.join(p, f))) : [p]);
for (const [base, bytes] of Object.entries(antes)) {
  if (!git('status', '--porcelain', '--', base)) continue;
  const lista = arquivos(path.join(raiz, base)), agora = lista.reduce((s, f) => s + fs.statSync(f).size, 0);
  let motivo = agora < bytes * 0.7 ? `encolheu de ${bytes} para ${agora} bytes` : '';
  if (!motivo) for (const f of lista.filter((x) => x.endsWith('.json'))) { try { JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { motivo = path.basename(f) + ' incompleto'; break; } }
  if (!motivo) { console.log(base, ': ok'); continue; }
  git('clean', '-fdq', '--', base); git('checkout', 'HEAD', '--', base);
  console.log(`::warning::${base}: ${motivo}; fica a versão publicada.`);
}
