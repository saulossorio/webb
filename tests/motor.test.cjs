/* Testes do motor do Webb: roda o bloco <script id="motor"> do index.html no Node. Uso: node tests/motor.test.cjs */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const codigo = html.match(/<script id="motor">([\s\S]*?)<\/script>/)[1];
const ctx = { module: { exports: {} } };
vm.runInNewContext(codigo, ctx);
const M = ctx.module.exports;
let n = 0;
const t = (nome, fn) => { fn(); n++; };

t('versão igual à do package.json', () => assert.strictEqual(M.VERSAO_APP, require('../package.json').version));

t('CNPJ', () => {
  assert.ok(M.validarCNPJ('11.222.333/0001-81'));
  assert.ok(!M.validarCNPJ('11.222.333/0001-82'));
  assert.ok(!M.validarCNPJ('00000000000000'));
  assert.strictEqual(M.formatarCNPJ('11222333000181'), '11.222.333/0001-81');
});

t('nome sem forma societária', () => {
  assert.strictEqual(M.limparNome('Norte Sul Eventos S.A.'), 'Norte Sul Eventos');
  assert.strictEqual(M.limparNome('NORTE SUL LTDA'), 'NORTE SUL');
  assert.strictEqual(M.limparNome('  Agro   Cerrado S/A '), 'Agro Cerrado');
  assert.strictEqual(M.limparNome('SA'), 'SA');
});

t('domínio', () => {
  assert.strictEqual(M.dominio('https://www.ri.nortesul.com.br/pt/resultados'), 'ri.nortesul.com.br');
  assert.strictEqual(M.dominio('nortesul'), '');
});

t('dorks completos, do mais preciso ao mais amplo', () => {
  const l = M.montarDorks({ nome: 'Norte Sul Eventos S.A.', outroNome: 'Norte Sul', cnpj: '11222333000181', ano: '2024', site: 'ri.nortesul.com.br', tipo: 'receita' });
  assert.deepStrictEqual(Array.from(l, (d) => d.id), ['cnpj', 'nome-pdf', 'site', 'site-arquivos', 'regulador', 'publicacao', 'release']);
  assert.ok(l[0].dork.startsWith('"11.222.333/0001-81"'));
  assert.ok(l[1].dork.includes('("Norte Sul Eventos" OR "Norte Sul")'));
  assert.ok(l[1].dork.includes('"receita líquida"') && l[1].dork.includes('2024') && l[1].dork.endsWith('filetype:pdf'));
  assert.ok(l[2].dork.startsWith('site:ri.nortesul.com.br'));
  for (const d of l) assert.strictEqual(d.url, 'https://www.google.com/search?q=' + encodeURIComponent(d.dork));
});

t('dorks só com o nome', () => {
  const l = M.montarDorks({ nome: 'Norte Sul', tipo: 'dfs' });
  assert.deepStrictEqual(Array.from(l, (d) => d.id), ['nome-pdf', 'regulador', 'publicacao']);
  assert.ok(!l.some((d) => /\s\s|\s$/.test(d.dork)), 'sem espaços sobrando');
});

t('sem nome nem CNPJ válido, nenhum dork', () => {
  assert.strictEqual(M.montarDorks({ cnpj: '123' }).length, 0);
});

t('ficha organizada', () => {
  const f = M.organizarFicha(require('./dados/ficha-ficticia.json'));
  const campo = (s, r) => f.secoes.find((x) => x.id === s).campos.find((c) => c.rotulo === r).valor;
  assert.strictEqual(campo('identificacao', 'CNPJ'), '11.222.333/0001-81');
  assert.strictEqual(campo('identificacao', 'Matriz ou filial'), 'Matriz');
  assert.ok(campo('identificacao', 'Capital social').includes('1.500.000,50'));
  assert.strictEqual(campo('endereco', 'Logradouro'), 'AVENIDA PAULISTA, 1000, ANDAR 10');
  assert.strictEqual(campo('endereco', 'CEP'), '01310-100');
  assert.strictEqual(campo('contato', 'Telefone'), '(11) 3000-1000');
  assert.strictEqual(campo('contato', 'E-mail'), 'contato@nortesul.exemplo');
  assert.strictEqual(f.cnaes.length, 2);
  assert.strictEqual(f.cnaes[0].codigo, '8230-0/01');
  assert.strictEqual(f.regime[0].ano, 2023);
  assert.strictEqual(f.regime[0].forma, 'Lucro Presumido');
  assert.ok(M.fichaTexto(f).includes('QUADRO DE SÓCIOS'));
});

console.log(`motor: ${n} testes ok`);
