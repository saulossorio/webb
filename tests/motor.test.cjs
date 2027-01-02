/* Testes do motor do Webb: roda os blocos <script id="segmentos"> e <script id="motor"> do index.html no Node. Uso: node tests/motor.test.cjs */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const codigo = html.match(/<script id="motor">([\s\S]*?)<\/script>/)[1];
const segmentos = html.match(/<script id="segmentos">([\s\S]*?)<\/script>/)[1];
const ctx = vm.createContext({ module: { exports: {} }, URL });
vm.runInContext(segmentos, ctx);
vm.runInContext(codigo, ctx);
const M = ctx.module.exports;
let n = 0;
const t = (nome, fn) => { fn(); n++; };

t('bloco de segmentos: toda linha das tabelas aponta para um segmento e subsegmento que existem', () => {
  const T = vm.runInContext('({ SEGMENTOS, SEG_ATIVIDADE, SEG_NATUREZA, SEG_NOME_ORGAO, SEG_ANTIGOS })', ctx);
  const existe = (a) => { const [s, b] = a.split('/'), g = T.SEGMENTOS.find((x) => x.id === s); return !!g && (b === undefined || g.subs.some((x) => x[0] === b)); };
  const ruins = [...Object.values(T.SEG_ATIVIDADE).flatMap((v) => v.split(' ').filter((p) => p[0] !== '@')), ...Object.values(T.SEG_NATUREZA),
    ...T.SEG_NOME_ORGAO.map((x) => x[1]), ...Object.values(T.SEG_ANTIGOS).filter(Boolean)].filter((a) => !existe(a));
  assert.deepStrictEqual(ruins, []);
  const ids = T.SEGMENTOS.map((x) => x.id);
  assert.strictEqual(new Set(ids).size, ids.length, 'id de segmento repetido');
  for (const g of T.SEGMENTOS) assert.strictEqual(new Set(g.subs.map((x) => x[0])).size, g.subs.length, 'id de subsegmento repetido em ' + g.id);
});

t('todos os scripts da página sem erro de sintaxe', () => {
  // a página publicada quebra inteira com um erro de sintaxe em qualquer bloco (aconteceu na 0.12.0)
  for (const m of html.matchAll(/<script id="([^"]+)"[^>]*>([\s\S]*?)<\/script>/g)) {
    try { new vm.Script(m[2], { filename: m[1] }); } catch (e) { assert.fail(`bloco ${m[1]}: ${e.message}`); }
  }
});

t('nenhum nome declarado em dois blocos da página', () => {
  // os blocos dividem o mesmo escopo: um const repetido impede o segundo bloco de rodar, e a tela fica vazia
  const blocos = [...html.matchAll(/<script id="([^"]+)"[^>]*>([\s\S]*?)<\/script>/g)].filter((m) => !['tema', 'grin-js'].includes(m[1]));
  new vm.Script(blocos.map((m) => m[2]).join('\n;\n'), { filename: 'blocos' });
});

t('versão igual à do package.json', () => assert.strictEqual(M.VERSAO_APP, require('../package.json').version));

t('versão da extensão que o Webb oferece igual à do manifest', () => {
  const v = html.match(/const EXT_ATUAL = '([^']+)'/)[1];
  assert.strictEqual(v, require('../extensao/manifest.json').version, 'subir EXT_ATUAL e rodar tools/empacotar-extensao.cjs');
});

t('dados buscados: grupo criado depois da escolha salva aparece marcado', () => {
  const ids = ['situacao', 'sancoes', 'contato', 'socios'], g = (s) => [...M.gruposMarcados(s, ids)];
  assert.deepStrictEqual(g(null), ids);
  assert.deepStrictEqual(g({ fora: ['contato'] }), ['situacao', 'sancoes', 'socios']);
  assert.deepStrictEqual(g(['situacao', 'socios']), ['situacao', 'sancoes', 'socios']); // formato até a 0.37
});

t('dados públicos: a virada do ano não apaga o ano mais antigo', () => {
  const { anosFechados, maisNovos } = require('../tools/anos.cjs');
  assert.deepStrictEqual(anosFechados(3, new Date(2027, 0, 4)), [2026, 2025, 2024, 2023]);
  assert.deepStrictEqual(anosFechados(3, new Date(2027, 5, 7)), [2026, 2025, 2024]);
  assert.deepStrictEqual(maisNovos({ 2023: 1, 2024: 2, 2025: 3 }, 3), { 2023: 1, 2024: 2, 2025: 3 });
  assert.deepStrictEqual(maisNovos({ 2023: 1, 2024: 2, 2025: 3, 2026: 4 }, 3), { 2024: 2, 2025: 3, 2026: 4 });
});

t('CNPJ', () => {
  assert.strictEqual(M.cnpjMatriz('11.222.333/0002-62'), '11222333000181', 'matriz a partir da filial');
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

t('nomes de busca partidos na forma societária e no traço', () => {
  assert.deepStrictEqual(Array.from(M.partesNome('PETROLEO BRASILEIRO S A PETROBRAS')), ['PETROLEO BRASILEIRO', 'PETROBRAS']);
  assert.deepStrictEqual(Array.from(M.nomesBusca('PETROLEO BRASILEIRO S A PETROBRAS', 'PETROBRAS - EDISE')), ['PETROLEO BRASILEIRO', 'PETROBRAS']);
  assert.deepStrictEqual(Array.from(M.nomesBusca('CIA SIDERURGICA NACIONAL', '')), ['SIDERURGICA NACIONAL']);
  assert.deepStrictEqual(Array.from(M.nomesBusca('TRANSPICK TRANSPORTES LTDA EPP EM RECUPERACAO JUDICIAL', 'TRANSPICK')), ['TRANSPICK TRANSPORTES', 'TRANSPICK'], 'a situação no nome não vira nome de busca');
  assert.deepStrictEqual(Array.from(M.nomesBusca('MASSA FALIDA DE NORTE SUL LTDA', '')), ['NORTE SUL']);
});

t('dorks curtos, do mais preciso ao mais amplo', () => {
  const l = M.montarDorks({ nome: 'Norte Sul Eventos S.A.', outroNome: 'Norte Sul', ano: '2024', site: 'ri.nortesul.com.br', tipo: 'receita' });
  assert.deepStrictEqual(Array.from(l, (d) => d.id), ['pdf', 'pdf-dfs', 'site-pdf', 'site', 'regulador', 'publicacao', 'release']);
  assert.strictEqual(l[0].dork, '("Norte Sul Eventos" OR "Norte Sul") "receita líquida" 2024 filetype:pdf');
  assert.ok(l[2].dork.startsWith('site:ri.nortesul.com.br'));
  for (const d of l) {
    assert.strictEqual(d.url, 'https://www.google.com/search?q=' + encodeURIComponent(d.dork));
    assert.ok((d.dork.match(/ OR /g) || []).length <= 2, 'no máximo três nomes no OR: ' + d.dork);
  }
});

t('dorks só com o nome', () => {
  const l = M.montarDorks({ nome: 'Norte Sul', tipo: 'dfs' });
  assert.deepStrictEqual(Array.from(l, (d) => d.id), ['pdf', 'pdf-balanco', 'regulador', 'publicacao']);
  assert.ok(!l.some((d) => /\s\s|\s$/.test(d.dork)), 'sem espaços sobrando');
});

t('dorks de outros países: no idioma e com o regulador de cada um, sem termos do Brasil', () => {
  const sites = { AR: 'cnv.gov.ar', BO: 'asfi.gob.bo', CL: 'cmfchile.cl', CO: 'superfinanciera.gov.co', MX: 'bmv.com.mx', PY: 'bcp.gov.py', PE: 'smv.gob.pe', UY: 'bcu.gub.uy' };
  assert.deepStrictEqual(Object.keys(M.PAISES).sort(), ['BR', ...Object.keys(sites)].sort());
  for (const [pais, site] of Object.entries(sites)) for (const tipo of ['receita', 'dfs']) {
    const l = M.montarDorks({ nome: 'Norte Sur Alimentos S.A. Andina Comercial S.R.L.', outroNome: 'Nortesur', ano: '2024', site: 'nortesur.com', tipo, pais });
    const tudo = l.map((d) => d.dork + d.desc).join(' ');
    assert.ok(!/receita l|demonstraç(ões|ão) f[^i]|balanço patrimonial|publicação legal|release|cvm\.gov|DRE/i.test(tudo), pais + ': termo do Brasil em ' + tudo);
    assert.ok(!/[ãõç]/.test(l.map((d) => d.dork).join('')), pais + ': português na busca');
    assert.ok(l.some((d) => d.dork.startsWith('site:' + site)), pais);
    for (const d of l) { assert.ok((d.dork.match(/ OR /g) || []).length <= 2, d.dork); assert.ok(d.url.endsWith('&gl=' + pais.toLowerCase())); assert.ok(!/\bS\.?A\b|S\.R\.L/.test(d.dork), d.dork); }
  }
  assert.strictEqual(M.montarDorks({ nome: 'Norte Sur S.A.', pais: 'UY', tipo: 'receita' })[0].dork, '"Norte Sur" ("ingresos operativos" OR "ingresos de actividades ordinarias") filetype:pdf');
  assert.ok(M.montarDorks({ nome: 'Norte Sur S.A.', pais: 'UY' }).some((d) => d.dork === 'site:bvm.com.uy "Norte Sur"'));
});

t('formas societárias em espanhol saem do nome', () => {
  for (const [pais, nome, certo] of [['MX', 'GRUPO NORTE, S.A.B. DE C.V.', 'GRUPO NORTE'], ['MX', 'NORTE S. DE R.L. DE C.V.', 'NORTE'], ['PE', 'NORTE SUR S.A.C.', 'NORTE SUR'], ['PE', 'NORTE SUR SOCIEDAD ANONIMA CERRADA', 'NORTE SUR'], ['PY', 'NORTE SUR S.A.E.C.A.', 'NORTE SUR'], ['CL', 'NORTE SUR SPA', 'NORTE SUR'], ['CL', 'NORTE SUR S A', 'NORTE SUR'], ['CO', 'NORTE SUR S.A.S. EN LIQUIDACION', 'NORTE SUR'], ['AR', 'NORTE SUR S.R.L.', 'NORTE SUR'], ['UY', 'NORTE SUR SOCIEDAD ANONIMA', 'NORTE SUR'], ['UY', 'SALUS ALIMENTOS', 'SALUS ALIMENTOS'], ['PE', 'NORTE E.I.R.L.', 'NORTE'], ['AR', 'NORTE SUR S.A.C.I.F.', 'NORTE SUR'], ['AR', 'NORTE SUR S.A.I.C.', 'NORTE SUR'], ['AR', 'NORTE SUR S.A.A.I.', 'NORTE SUR'], ['PE', 'SAGA NORTE S.A.', 'SAGA NORTE']])
    assert.deepStrictEqual(Array.from(M.partesNome(nome, pais)), [certo], nome);
});

t('a sigla entre parênteses vira nome de busca', () => {
  assert.deepStrictEqual(Array.from(M.nomesBusca('ADMINISTRACION NACIONAL DE TELECOMUNICACIONES (ANTEL)', '', 'UY')), ['ADMINISTRACION NACIONAL DE TELECOMUNICACIONES', 'ANTEL']);
});

t('todo país da busca diz o que a lei manda divulgar', () => {
  assert.deepStrictEqual(Object.keys(M.DIVULGACAO).sort(), Object.keys(M.PAISES).sort());
  // a data do código e a do controle de revisão andam juntas
  const doc = fs.readFileSync(path.join(__dirname, '..', 'docs', 'fontes-de-dados.md'), 'utf8');
  assert.ok(doc.includes(`| Leis de divulgação por país | ${M.DIVULGACAO_CONFERIDA.split('-').reverse().join('/')} |`), 'data do controle de revisão diferente da do código');
  assert.ok(!/encontrad|localizad|pesquis/i.test(JSON.stringify(M.DIVULGACAO)), 'o aviso diz a regra, não a pesquisa');
  for (const a of Object.values(M.DIVULGACAO)) { assert.ok(/^n[ao] /.test(a.em) && /^https:/.test(a.l[1])); assert.ok(/^[^:]+\.$/.test(a.d) && !/\bpode(m)? não\b|, mas |\bnem sempre\b/.test(a.d), 'frase completa, com o fato: ' + a.d); }
});

t('sem nome, nenhum dork', () => {
  assert.strictEqual(M.montarDorks({ nome: '' }).length, 0);
});

t('CNPJs dentro de um texto', () => {
  const r = M.extrairCNPJs('11.222.333/0001-81; 11222333000181\n191 x 00000000000191 e 11.222.333/0001-82 e 1122233300018');
  assert.deepStrictEqual(Array.from(r.cnpjs), ['11222333000181', '00000000000191']);
  assert.deepStrictEqual(Array.from(r.invalidos), ['11222333000182', '01122233300018']);
});

t('cor da situação', () => {
  const c = (o) => M.classificarSituacao(o).tom;
  assert.strictEqual(c({ situacao_cadastral: 2, descricao_situacao_cadastral: 'ATIVA' }), 'ok');
  assert.strictEqual(c({ situacao_cadastral: 2, descricao_situacao_cadastral: 'ATIVA', situacao_especial: 'RECUPERACAO JUDICIAL' }), 'warn');
  assert.strictEqual(c({ situacao_cadastral: 2, descricao_situacao_cadastral: 'ATIVA', situacao_especial: 'FALENCIA' }), 'crit');
  assert.strictEqual(c({ situacao_cadastral: 3, descricao_situacao_cadastral: 'SUSPENSA' }), 'warn');
  assert.strictEqual(c({ situacao_cadastral: 4, descricao_situacao_cadastral: 'INAPTA' }), 'warn');
  assert.strictEqual(c({ situacao_cadastral: 8, descricao_situacao_cadastral: 'BAIXADA' }), 'crit');
  assert.strictEqual(c({ situacao_cadastral: 1, descricao_situacao_cadastral: 'NULA' }), 'crit');
  // a Receita não registra a recuperação judicial: entram o nome e a CVM
  assert.strictEqual(c({ situacao_cadastral: 2, descricao_situacao_cadastral: 'ATIVA', razao_social: 'NORTE SUL S.A. - EM RECUPERACAO JUDICIAL' }), 'warn');
  assert.strictEqual(c({ situacao_cadastral: 2, descricao_situacao_cadastral: 'ATIVA', razao_social: 'MASSA FALIDA DE NORTE SUL LTDA' }), 'crit');
  assert.strictEqual(M.classificarSituacao({ situacao_cadastral: 2, descricao_situacao_cadastral: 'ATIVA', razao_social: 'NORTE SUL LTDA EPP EM RECUPERACAO JUDICIAL' }).rotulo, 'Recuperação judicial', 'com acento e sem Ativa');
  const cvm = { empresas: { 11222333: ['EM RECUPERAÇÃO JUDICIAL OU EQUIVALENTE', '2023-05-16', 'NORTE SUL S.A.'] } };
  const linha = M.cvmDe(cvm, '11.222.333/0002-62');
  assert.ok(linha, 'acha pela raiz, também na filial');
  const s = M.classificarSituacao({ situacao_cadastral: 2, descricao_situacao_cadastral: 'ATIVA', razao_social: 'NORTE SUL S.A.' }, linha);
  assert.strictEqual(s.tom, 'warn');
  assert.strictEqual(s.especial, 'Recuperação judicial');
  assert.strictEqual(s.rotulo, 'Recuperação judicial', 'o rótulo é a situação real, não Ativa');
  assert.strictEqual(s.receita, 'Ativa');
  assert.strictEqual(M.classificarSituacao({ situacao_cadastral: 2, descricao_situacao_cadastral: 'ATIVA', situacao_especial: 'RECUPERACAO JUDICIAL' }, linha).especial, 'Recuperação judicial', 'um alerta só');
  assert.strictEqual(M.classificarSituacao({ situacao_cadastral: 2, descricao_situacao_cadastral: 'ATIVA' }, ['FALIDA', '2020-01-01', 'X']).tom, 'crit');
  assert.strictEqual(M.classificarSituacao({ situacao_cadastral: 2, descricao_situacao_cadastral: 'ATIVA' }, null).tom, 'ok');
  // baixada com recuperação judicial: vermelho, e o rótulo é o que decide a cor (Baixada), não a recuperação
  const bx = M.classificarSituacao({ situacao_cadastral: 8, descricao_situacao_cadastral: 'BAIXADA', situacao_especial: 'RECUPERACAO JUDICIAL', razao_social: 'NORTE SUL LTDA EM RECUPERACAO JUDICIAL' });
  assert.strictEqual(bx.tom, 'crit');
  assert.strictEqual(bx.rotulo, 'Baixada');
  assert.strictEqual(M.classificarSituacao({ situacao_cadastral: 3, descricao_situacao_cadastral: 'SUSPENSA' }).rotulo, 'Suspensa');
});

t('dados financeiros: companhia aberta, banco e empresa fechada', () => {
  const rec = { atualizado: '2026-11-30', empresas: { 11222333000181: { n: 'NORTE SUL S.A.', r: { 2024: [1500000, 'https://exemplo/doc24'], 2025: [1800000, 'https://exemplo/doc25'] } } } };
  const bc = { atualizado: '2026-11-30', inst: { 99888777: { n: 'BANCO FICTICIO', r: { 2025: 9000000 } } } };
  const f = M.financeiroDe(rec, bc, '11.222.333/0002-62');
  assert.strictEqual(f.fonte, 'cvm', 'acha pela raiz, também na filial');
  assert.deepStrictEqual(Array.from(f.anos, (a) => a.ano), [2025, 2024]);
  assert.strictEqual(f.anos[0].link, 'https://exemplo/doc25');
  const b = M.financeiroDe(rec, bc, '99888777000100');
  assert.strictEqual(b.fonte, 'bcb'); assert.ok(b.banco);
  assert.strictEqual(M.financeiroDe(rec, bc, '12345678000100'), null);
  assert.strictEqual(M.financeiroDe(null, null, '11222333000181'), null, 'sem arquivos, sem dado');
  assert.strictEqual(M.fmtCompacto(497549000000), 'R$ 497,55 bi');
});

t('demonstrações completas e empregados da CVM', () => {
  const bloco = { empresas: {
    11222333000181: { n: 'NORTE SUL S.A.', con: 1, per: [['2026-09-30', 'ITR', 'https://exemplo/itr'], ['2025-12-31', 'DFP', 'https://exemplo/dfp']],
      bp: [['1', 'Ativo Total', 900, 800]], dre: [['3.01', 'Receita', 600, 750], ['3.04.01', 'Despesas com Vendas', -10, null]], dfc: [], emp: [1234, '2026-12-31', 56] },
    11999888000100: { n: '', emp: [10, '2025-12-31', 0] },
  } };
  const d = M.demonstracoesDe(bloco, '11.222.333/0002-62');
  assert.ok(d.con, 'acha pela raiz, também na filial');
  assert.deepStrictEqual(Array.from(d.periodos, (p) => p.rotulo), ['set/2026 (9 meses)', '2025']);
  assert.strictEqual(d.dre[1].nivel, 3);
  assert.deepStrictEqual(Array.from(d.dre[1].vs), [-10, null]);
  assert.deepStrictEqual({ ...d.empregados }, { total: 1234, ano: 2026, lideranca: 56 });
  const so = M.demonstracoesDe(bloco, '11999888000100');
  assert.strictEqual(so.periodos.length, 0, 'só empregados, sem demonstrações');
  assert.strictEqual(so.empregados.total, 10);
  assert.strictEqual(M.demonstracoesDe(bloco, '12345678000100'), null);
  assert.strictEqual(M.demonstracoesDe(null, '11222333000181'), null);
  assert.strictEqual(M.rotuloPeriodo('2026-03-31', 'ITR'), 'mar/2026 (3 meses)');
});

t('demonstrações das operadoras de saúde (ANS)', () => {
  const bloco = { empresas: { 11222333000181: { n: 'NORTE SUL SAUDE LTDA', reg: '999999', mod: 'Medicina de Grupo', ativa: 0, per: [['2026-06-30', 2], ['2025-12-31', 4]],
    bp: [['1', 'ATIVO', 500, 450], ['12', 'ATIVO CIRCULANTE', 200, 180]], dre: [['311', 'CONTRAPRESTAÇÕES', 300, 580]] } } };
  const d = M.demonstracoesDe(bloco, '11222333000181');
  assert.strictEqual(d.operadora.reg, '999999');
  assert.strictEqual(d.operadora.ativa, false);
  assert.deepStrictEqual(Array.from(d.periodos, (p) => p.rotulo), ['jun/2026 (6 meses)', '2025']);
  assert.strictEqual(d.periodos[0].tipo, 'ANS');
  assert.deepStrictEqual(Array.from(d.bp, (x) => x.nivel), [1, 2]);
  assert.strictEqual(d.dre[0].nivel, 3);
});

t('demonstrações das supervisionadas pela SUSEP', () => {
  const bloco = { empresas: { 11222333000181: { n: 'NORTE SUL SEGUROS S.A.', fip: '09999', mer: 'Seguros', per: [['2026-09-30', 'SUSEP'], ['2025-12-31', 'SUSEP']],
    bp: [['1', 'Circulante', 10, 9]], dre: [['31', 'Lucro líquido', 5, 7], ['31.2', 'Imposto', -1, -2]] } } };
  const d = M.demonstracoesDe(bloco, '11222333000181');
  assert.strictEqual(d.supervisionada.fip, '09999');
  assert.strictEqual(d.dre[0].nivel, 1, 'código 31 da SUSEP é o 31º item do primeiro nível');
  assert.strictEqual(d.dre[1].nivel, 2);
  assert.deepStrictEqual(Array.from(d.periodos, (p) => p.rotulo), ['set/2026 (9 meses)', '2025']);
});

t('Peru: RUC e padrón da SUNAT', () => {
  assert.ok(M.validarRUC('20100193117'));
  assert.ok(!M.validarRUC('20100193118'), 'dígito errado');
  assert.ok(!M.validarRUC('2010019311'), 'faltando dígito');
  const info = { atualizado: '2026-12-08', textos: ['ACTIVO', 'HABIDO', 'NO HABIDO', 'SUSPENSION TEMPORAL'] };
  const a = M.organizarRUC('20100193117', ['NORTE SUL S.A.C.', 0, 1, '150140', 'AV. FICTICIA NRO. 1'], info);
  assert.strictEqual(a.situacao.tom, 'ok');
  assert.strictEqual(a.campos.find((c) => c[0] === 'Departamento')[1], 'Lima');
  assert.strictEqual(M.organizarRUC('20100193117', ['X', 0, 2, '', ''], info).situacao.rotulo, 'Ativa, domicílio não habido');
  assert.strictEqual(M.organizarRUC('20100193117', ['X', 3, 1, '', ''], info).situacao.tom, 'warn');
});

t('Uruguai: RUT, RUPE e DEI', () => {
  const rut = '21999999001' + M.dvRUTUY('21999999001');
  assert.ok(M.validarRUTUY(rut));
  assert.ok(!M.validarRUTUY(rut.slice(0, 11) + ((+rut[11] + 1) % 10)), 'dígito errado');
  assert.ok(!M.validarRUTUY(rut.slice(0, 11)), 'faltando dígito');
  const info = { atualizado: '2026-11', textos: ['ACTIVO', 'Montevideo', 'BAJA DGI', 'Elaboración de bebidas', 'Vigente', 'EN INGRESO'] };
  const a = M.organizarRUTUY(rut, ['NORTE SUR S.A.', 0, 'RUA FICTICIA 1', 1, 1, ['11040', 3, 'NORTE', '', 1, '', '', '', 4]], info);
  assert.strictEqual(a.situacao.tom, 'ok');
  assert.ok(a.industria.find((c) => c[0] === 'Segmento')[1], 'a CIIU dá o segmento');
  assert.strictEqual(M.organizarRUTUY(rut, ['X', 2, '', -1, -1], info).situacao.tom, 'crit');
  assert.strictEqual(M.organizarRUTUY(rut, ['X', 5, '', -1, -1], info).situacao.tom, 'warn');
});

t('Paraguai: RUC, DNIT e DNCP', () => {
  assert.ok(M.validarRUCPY('80003400-7'));
  assert.ok(M.validarRUCPY('80003400'), 'sem o verificador');
  assert.ok(!M.validarRUCPY('80003400-8'), 'dígito errado');
  assert.ok(!M.validarRUCPY('1234567-9'), 'RUC de pessoa física');
  assert.strictEqual(M.formatarRUCPY('80003400'), '80003400-7');
  const info = { atualizado: '2026-12-02', textos: ['CANCELADO', 'ACTIVO'] };
  const f = M.organizarRUCPY('80003400', ['NORTE SUR S.A.', 1], info, { name: 'NORTE SUR', details: { sanctions: [{ type: 'AMONESTACION', period: { startDate: '2020-01-02T00:00:00-04:00' } }] } }, { total: 3, itens: [] });
  assert.strictEqual(f.situacao.tom, 'ok');
  assert.strictEqual(f.sancoes[0].inicio, '2020-01-02');
  assert.strictEqual(M.organizarRUCPY('80003400', ['X', 0], info, null).situacao.tom, 'crit');
  assert.strictEqual(M.organizarRUCPY('80003400', ['X', 0], info, null).fornecedor.length, 0);
});

t('Bolívia: NIT e GLEIF', () => {
  assert.ok(M.validarNITBO('1014517021'));
  assert.ok(!M.validarNITBO('12345'));
  const g = M.organizarLEI({ id: 'LEI1', attributes: { entity: { legalName: { name: 'NORTE SUR' }, status: 'ACTIVE', legalAddress: { addressLines: ['Calle 1'], city: 'La Paz', country: 'BO' } } } }, null, null);
  assert.strictEqual(M.organizarNITBO('1014517021', g).situacao.tom, 'ok');
  assert.strictEqual(g.endereco, 'Calle 1, La Paz, BO');
  assert.strictEqual(M.organizarLEI(undefined), null);
});

t('OpenCNPJ convertida para o formato da BrasilAPI', () => {
  const o = { cnpj: '11222333000181', razao_social: 'NORTE SUL S.A.', situacao_cadastral: 'Ativa', matriz_filial: 'Matriz', cnae_principal: '8230001', cnaes_secundarios: ['7319002'], capital_social: '1500000,50', telefones: [{ ddd: '11', numero: '30001000', is_fax: false }], opcao_simples: 'N', QSA: [{ nome_socio: 'ANA LIMA', qualificacao_socio: 'Diretor', cnpj_cpf_socio: '***123456**' }] };
  const f = M.organizarFicha(M.deOpenCNPJ(o));
  assert.strictEqual(f.situacao.tom, 'ok');
  assert.strictEqual(f.cnaes[0].codigo, '8230-0/01');
  assert.strictEqual(f.socios[0].nome, 'ANA LIMA');
  assert.ok(f.secoes.find((x) => x.id === 'identificacao').campos.find((c) => c.rotulo === 'Capital social').valor.includes('1.500.000,50'));
  assert.strictEqual(M.dominioDoEmail('contato@nortesul.com.br'), 'nortesul.com.br');
  assert.strictEqual(M.dominioDoEmail('fulano@gmail.com'), '', 'e-mail pessoal não é site');
});

t('Argentina: CUIT e Central de Deudores', () => {
  assert.ok(M.validarCUIT('30-50001091-2'));
  assert.ok(!M.validarCUIT('30-50001091-3'));
  assert.strictEqual(M.formatarCUIT('30500010912'), '30-50001091-2');
  const atual = { results: { denominacion: 'NORTE SUL S.A.', periodos: [{ periodo: '202610', entidades: [
    { entidad: 'BANCO UM', situacion: 1, monto: 1000, diasAtrasoPago: 0 },
    { entidad: 'BANCO DOIS', situacion: 3, monto: 50.5, diasAtrasoPago: 95, procesoJud: true }] }] } };
  const hist = { results: { periodos: [{ periodo: '202610', entidades: [{ situacion: 1, monto: 1000 }, { situacion: 3, monto: 50.5 }] }, { periodo: '202609', entidades: [{ situacion: 0, monto: 0 }] }] } };
  const f = M.organizarDeudas('30500010912', atual, hist, null);
  assert.strictEqual(f.razao, 'NORTE SUL S.A.');
  assert.strictEqual(f.dividas[0].entidade, 'BANCO DOIS', 'a pior situação primeiro');
  assert.strictEqual(f.dividas[1].valor, 1000000, 'milhares de pesos viram pesos');
  assert.strictEqual(f.situacao.rotulo, 'Normal · 1 dívida em situação 3', 'o rótulo é a situação da maior parte, com o aviso da pior');
  assert.strictEqual(f.situacao.tom, 'warn');
  assert.strictEqual(f.historico[1].pior, 0, 'mês sem dívida');
  assert.strictEqual(M.organizarDeudas('30500010912', null, null, null).situacao.rotulo, 'Sem dívida informada');
});

t('Colômbia: NIT, RUES e Supersociedades', () => {
  assert.strictEqual(M.dvNIT('890900050'), 1);
  assert.ok(M.validarNIT('890900050') && M.validarNIT('8909000501'));
  assert.ok(!M.validarNIT('8909000502'));
  assert.strictEqual(M.formatarNIT('8909000501'), '890.900.050-1');
  const rues = [
    { razon_social: 'NORTE SUL S.A.', estado_matricula: 'CANCELADA POR TRASLADO DE DOMICILIO', categoria_matricula: 'PRINCIPAL' },
    { razon_social: 'NORTE SUL S.A.', estado_matricula: 'ACTIVA', categoria_matricula: 'SOCIEDAD ó PERSONA JURIDICA PRINCIPAL ó ESAL', camara_comercio: 'BOGOTA', fecha_matricula: '20010315' }];
  const eri = [
    { fecha_corte: '2024-12-31T00:00:00.000', periodo: 'Periodo Actual', punto_entrada: '10 NIIF Plenas - Individuales', valor: '1000' },
    { fecha_corte: '2024-12-31T00:00:00.000', periodo: 'Periodo Actual', punto_entrada: '30 NIIF Plenas - Consolidado Grupo 1', valor: '1500' },
    { fecha_corte: '2024-06-30T00:00:00.000', periodo: 'Periodo Actual', punto_entrada: '30 NIIF Plenas - Consolidado', valor: '700' }];
  const f = M.organizarNIT('890900050', rues, eri, null);
  assert.strictEqual(f.situacao.tom, 'ok', 'a matrícula ativa vale mais que a cancelada por mudança de cidade');
  assert.strictEqual(JSON.stringify(f.receitas.map((x) => [x.ano, x.cons, x.ind])), '[[2024,1500000,1000000]]', 'consolidada e individual separadas, só 31/12, em pesos');
  assert.strictEqual(M.organizarNIT('1', [{ razon_social: 'X SAS EN LIQUIDACION', estado_matricula: 'ACTIVA' }], [], null).situacao.rotulo, 'Em liquidação');
});

t('sanções da CGU: vigente, encerrada e outro estabelecimento', () => {
  const base = { atualizado: '2026-12-04', empresas: {
    11222333000181: [{ c: 'CEIS', cat: 'Suspensão', ini: '2025-01-01', fim: '2027-01-01', org: 'Prefeitura' }],
    11222333000262: [{ c: 'CNEP', cat: 'Multa', ini: '2020-01-01', fim: '2021-01-01', org: 'CGU' }],
    99888777000100: [{ c: 'Leniência', cat: 'Acordo de leniência', sit: 'Cumprido', ini: '2017-01-01', fim: '2019-01-01', org: 'CGU' }] } };
  const s = M.sancoesDe(base, '11222333000181', '2026-12-05');
  assert.strictEqual(s.itens.length, 2, 'a filial entra pela raiz');
  assert.strictEqual(s.vigentes, 1);
  assert.strictEqual(s.selo.tom, 'crit');
  assert.strictEqual(M.sancoesDe(base, '99888777000100', '2026-12-05').selo.rotulo, 'Acordo de leniência');
  const multa = M.sancoesDe({ empresas: { 55666777000100: [{ c: 'CNEP', cat: 'Multa', ini: '2025-08-04', fim: '' }] } }, '55666777000100', '2026-12-05');
  assert.strictEqual(multa.vigentes, 0, 'multa sem data final não é impedimento vigente');
  assert.strictEqual(multa.selo.tom, 'warn');
  assert.strictEqual(M.sancoesDe(base, '12345678000100').selo.tom, 'ok');
  assert.strictEqual(M.sancoesDe(null, '12345678000100'), null);
});

t('Chile e México: RUT, RFC e listas do SAT', () => {
  assert.strictEqual(M.dvRUT('61704000'), 'K');
  assert.ok(M.validarRUT('61.704.000-K') && !M.validarRUT('61.704.000-1'));
  const info = { ano: 2025, textos: ['SOCIEDADES', 'COMERCIO', 'XIII REGION METROPOLITANA'] };
  const f = M.organizarRUT('76111222', ['NORTE SUL SPA', '1', 9, 120, '2010-01-01', '', -1, 0, -1, 0, 0, 1, -1, -1, 2, -1], info);
  assert.strictEqual(f.tramoTexto, 'Média 2: de 50.000 a 100.000 UF');
  assert.strictEqual(f.campos[0][1], '76.111.222-1', 'RUT formatado com o número inteiro');
  assert.strictEqual(f.situacao.tom, 'ok');
  assert.ok(M.validarRFC('ABC010203XY1') && !M.validarRFC('ABC0102XY1'));
  const d = M.organizarRFC('ABC010203XY1', { n: 'NORTE SUL SA DE CV', l: [{ a: '69', s: 'FIRMES', d: '2014-01-01' }, { a: '69-B', s: 'Definitivo', d: '2019-05-01' }] }, { atualizado: '2026-12-05' });
  assert.strictEqual(d.situacao.tom, 'crit');
  assert.strictEqual(d.listas[0].a, '69-B', 'o definitivo do 69-B primeiro');
  assert.strictEqual(M.organizarRFC('ABC010203XY1', null, null).situacao.rotulo, 'Fora das listas do SAT');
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
  assert.strictEqual(campo('identificacao', 'Segmento'), 'Cultura e Artes', 'CNAE 8230-0/01');
  assert.strictEqual(campo('identificacao', 'Subsegmento'), 'Serviços para Eventos');
});

t('segmento e subsegmento pela atividade', () => {
  assert.strictEqual(M.SEGMENTOS.length, 20);
  const seg = (o) => { const r = M.segmentoCNPJ(o); return r ? `${r.segmento} | ${r.subsegmento}` : null; };
  assert.strictEqual(seg({ cnae_fiscal: 600001, codigo_natureza_juridica: 2038, razao_social: 'ESTATAL FICTICIA' }), 'Óleo, Gás e Mineração | Extração de recursos não-renováveis', 'estatal fica pela CNAE');
  assert.strictEqual(seg({ cnae_fiscal: 6422100, codigo_natureza_juridica: 2046 }), 'Finanças | Bancos Tradicionais');
  assert.strictEqual(seg({ cnae_fiscal: 6462000 }), 'Administrativo | Holdings', 'prefixo mais longo vence');
  assert.strictEqual(seg({ cnae_fiscal: 5250802 }), 'Administrativo | Serviços Funerários / Despachantes Aduaneiros / Loterias', 'código de 7 dígitos');
  assert.strictEqual(seg({ cnae_fiscal: 8411600, codigo_natureza_juridica: 1244, razao_social: 'MUNICIPIO DE EXEMPLO' }), 'Administrativo | Gestão Administrativo');
  assert.strictEqual(seg({ cnae_fiscal: 8411600, codigo_natureza_juridica: 1066, razao_social: 'CAMARA MUNICIPAL DE EXEMPLO' }), 'Atividade Legislativa | Câmaras Municipais');
  assert.strictEqual(seg({ cnae_fiscal: 8411600, codigo_natureza_juridica: 1104, razao_social: 'TRIBUNAL DE CONTAS DO ESTADO FICTICIO' }), 'Atividade Legislativa | Tribunais de Contas', 'pelo nome');
  assert.strictEqual(seg({ cnae_fiscal: 8423000, codigo_natureza_juridica: 1074, razao_social: 'TRIBUNAL FICTICIO' }), 'Jurídico / Funções Essenciais à Justiça / Advocacias | Poder Judiciário');
  assert.strictEqual(seg({ cnae_fiscal: 8412400, codigo_natureza_juridica: 1104, razao_social: 'ORGAO FICTICIO' }), null, 'CNAE 84 sem regra: sem segmento');
  assert.strictEqual(seg({ cnae_fiscal: 9430800, codigo_natureza_juridica: 3999 }), null, 'terceiro setor sem segmento');
  assert.strictEqual(seg({ cnae_fiscal: null }), null);
  const co = M.segmentoCIIU('6201');
  assert.strictEqual(co.segmento, 'Tecnologia');
  assert.strictEqual(M.segmentoCIIU(''), null);
  assert.strictEqual(M.organizarNIT('890900050', [{ razon_social: 'X SAS', estado_matricula: 'ACTIVA', cod_ciiu_act_econ_pri: '4711' }], [], null).registro.find((r) => r[0] === 'Segmento')[1], 'Comércio');
});

t('LinkedIn: página pública', () => {
  const r = require('./dados/linkedin-publico.json');
  const f = M.organizarPerfil(r);
  assert.strictEqual(f.nome, 'Marina Teste');
  assert.strictEqual(f.headline, 'Diretora Financeira na Norte Sul Eventos');
  assert.strictEqual(f.atual.length, 2);
  assert.strictEqual(JSON.stringify([f.atual[0].cargo, f.atual[0].empresa, f.atual[0].inicio]), JSON.stringify(['Diretora Financeira', 'Norte Sul Eventos', '03/2022']), 'cargo atual na ordem de jobTitle');
  assert.strictEqual(f.atual[1].inicio, '2024');
  const ant = f.experiencia.find((x) => !x.atual);
  assert.strictEqual(JSON.stringify([ant.cargo, ant.empresa, M.liPeriodoTexto(ant)]), JSON.stringify(['', 'Banco Fictício', '01/2015 a 02/2022']), 'empresa anterior sem cargo');
  assert.strictEqual(f.formacao.length, 1, 'formação separada das empresas anteriores');
  assert.strictEqual(M.liPeriodoTexto(f.formacao[0]), '2008 a 2012');
  assert.strictEqual(f.posts[0].data, '2026-12-01', 'posts do mais novo ao mais antigo');
  assert.strictEqual(f.ultimoPost.data, '2026-12-01');
  assert.strictEqual(f.posts.find((x) => x.curtidas).curtidas, 42);
  assert.strictEqual(f.posts.find((x) => x.tipo === 'Post' && x.curtidas).texto, 'Resultado do trimestre publicado.');
  assert.strictEqual(f.seguidores, 1234);
  assert.strictEqual(f.sobre, 'Finanças\ne controladoria.');
  assert.strictEqual(f.contato, null, 'sem sessão, sem contato');
  assert.strictEqual(f.situacao.rotulo, 'Perfil público');
});

t('LinkedIn: perfil aberto no LinkedIn e falhas', () => {
  const r = JSON.parse(JSON.stringify(require('./dados/linkedin-publico.json')));
  r.pagina = require('./dados/linkedin-pagina.json');
  const f = M.organizarPerfil(r);
  const e = f.experiencia.map((x) => [x.cargo, x.empresa, x.inicio, x.fim, x.atual, x.local].join('|'));
  assert.strictEqual(JSON.stringify(e), JSON.stringify([
    'Diretora Financeira|Norte Sul Eventos|03/2024||true|São Paulo, Brasil',
    'Gerente Financeira|Norte Sul Eventos|03/2022|02/2024|false|',
    'Analista|Banco Fictício|01/2015|02/2022|false|Rio de Janeiro, Brasil',
  ]), 'empresa com vários cargos e cargo simples');
  assert.strictEqual(JSON.stringify([f.formacao[0].curso, f.formacao[0].inicio, f.formacao[0].fim]), JSON.stringify(['Bacharelado, Economia', '2008', '2012']));
  assert.strictEqual(JSON.stringify(f.habilidades), JSON.stringify(['Controladoria', 'Orçamento']), 'aptidões sem repetição');
  assert.strictEqual(f.certificacoes[0].emissor, 'Instituto Exemplo');
  assert.strictEqual(JSON.stringify(f.contato.emails), JSON.stringify(['marina@exemplo.invalid']));
  assert.strictEqual(JSON.stringify(f.contato.telefones[0]), JSON.stringify({ numero: '+55 11 0000-0000', tipo: 'Trabalho' }));
  assert.strictEqual(f.contato.sites[0].url, 'https://exemplo.invalid', 'o endereço do próprio perfil não entra como site');
  assert.strictEqual(f.contato.sites.length, 1);
  assert.strictEqual(f.posts.length, 3, 'posts continuam vindo da página pública');
  assert.strictEqual(f.situacao.rotulo, 'Perfil aberto no LinkedIn');
  // página pública bloqueada: fica o que a página aberta mostrava
  const g = M.organizarPerfil({ id: 'marina-teste-ficticia', publico: { erro: 'O LinkedIn pediu login.', bloqueado: true }, pagina: require('./dados/linkedin-pagina.json') });
  assert.ok(g.fontes.pagina && !g.fontes.publico && g.posts.length === 0);
  // nada: erro que indica o ícone no perfil aberto
  assert.throws(() => M.organizarPerfil({ id: 'x', publico: { erro: 'O LinkedIn pediu login.', bloqueado: true }, pagina: null }), /ícone do Webb/);
});

// PDF fictício no formato do "Salvar em PDF" do LinkedIn (Apache FOP): coluna da esquerda com contato, aptidões, idiomas
// e certificações; à direita nome, título, local, resumo, experiência e formação. Fonte Type0 com ToUnicode, conteúdo comprimido.
function pdfFicticio(paginas) {
  const zlib = require('zlib'), chars = [...new Set(paginas.flat().map((l) => l[4]).join(''))], cid = (ch) => chars.indexOf(ch) + 1;
  const hex = (n) => n.toString(16).padStart(4, '0');
  const cmap = `begincmap\n${chars.length} beginbfchar\n${chars.map((ch) => `<${hex(cid(ch))}> <${hex(ch.charCodeAt(0))}>`).join('\n')}\nendbfchar\nendcmap`;
  const conteudo = (linhas) => linhas.map(([x, y, tam, cor, txt, artefato]) => `${artefato ? '/Artifact BMC' : '/P <</MCID 0>> BDC'}\n${cor} rg\nBT\n/F15 ${tam} Tf\n1 0 0 1 ${x} ${y} Tm [<${[...txt].map((ch) => hex(cid(ch))).join('')}>] TJ\nET\nEMC`).join('\n');
  const objs = [], add = (dict, stream) => { objs.push({ dict, stream }); return objs.length; };
  const tu = add('<< /Filter /FlateDecode', zlib.deflateSync(Buffer.from(cmap, 'latin1')));
  const fonte = add(`<< /Type /Font /Subtype /Type0 /BaseFont /ArialUnicodeMS /Encoding /Identity-H /ToUnicode ${tu} 0 R >>`);
  const res = add(`<< /Font << /F15 ${fonte} 0 R >> >>`);
  const pags = paginas.map((ls) => add(`<< /Type /Page /Resources ${res} 0 R /Parent PAI /Contents ${add('<< /Filter /FlateDecode', zlib.deflateSync(Buffer.from(conteudo(ls), 'latin1')))} 0 R >>`));
  const pai = add(`<< /Type /Pages /Kids [${pags.map((n) => `${n} 0 R`).join(' ')}] /Count ${pags.length} >>`);
  let out = '%PDF-1.4\n';
  const partes = [Buffer.from(out, 'latin1')];
  objs.forEach((o, i) => {
    const d = o.dict.replace('PAI', `${pai} 0 R`);
    if (o.stream) partes.push(Buffer.from(`${i + 1} 0 obj\n${d} /Length ${o.stream.length} >>\nstream\n`, 'latin1'), o.stream, Buffer.from('\nendstream\nendobj\n', 'latin1'));
    else partes.push(Buffer.from(`${i + 1} 0 obj\n${d}\nendobj\n`, 'latin1'));
  });
  return new Uint8Array(Buffer.concat(partes));
}
t('LinkedIn: PDF do perfil', () => {
  const zlib = require('zlib');
  const B = '1 1 1', C = '0.66 0.69 0.71', H = '0.88 0.91 0.93', E = '0.098 0.098 0.098', G = '0.69 0.69 0.69';
  const u8 = pdfFicticio([[
    [21.6, 737, 13, H, 'Contact'], [21.6, 718, 10.5, B, 'ana.teste@exemplo.com'], [21.6, 694, 11, B, 'www.linkedin.com/in/ana-teste-'],
    [21.6, 680, 11, B, '0000'], [80, 680, 11, C, ' (LinkedIn)'], [21.6, 666, 11, B, '+55 41 90000-0000'], [120, 666, 11, C, ' (Mobile)'],
    [21.6, 631, 13, H, 'Top Skills'], [21.6, 611, 10.5, B, 'Análise de dados'], [21.6, 594, 10.5, B, 'SQL'],
    [21.6, 541, 13, H, 'Languages'], [21.6, 522, 10.5, B, 'Português'], [70, 522, 10.5, C, ' (Native or Bilingual)'],
    [21.6, 417, 13, H, 'Certifications'], [21.6, 397, 10.5, B, 'Curso Fictício de'], [21.6, 385, 10.5, B, 'Planilhas'], [21.6, 367, 10.5, B, 'Outro Certificado'],
    [223.6, 726, 26, E, 'Ana Teste'], [223.6, 705, 12, E, 'Analista de Dados | Pesquisa'], [223.6, 690, 12, G, 'Curitiba, Paraná, Brazil'],
    [223.6, 652, 15.75, E, 'Summary'], [223.6, 627, 12, E, 'Primeira linha do resumo'], [223.6, 609, 12, E, 'e a segunda.'],
    [223.6, 411, 15.75, E, 'Experience'], [223.6, 380, 12, E, 'Empresa Exemplo'], [223.6, 364, 11.5, E, 'Analista'],
    [223.6, 350, 10.5, E, 'September 2025 - Present '], [349, 350, 10.5, E, '(1 year)'], [223.6, 335, 10.5, G, 'Curitiba'],
    [223.6, 314, 10.5, E, 'Descrição do cargo em 2025.'], [300, 20, 9, G, 'Page 1 of 2', true],
  ], [
    [223.6, 428, 12, E, 'Outra Empresa'], [223.6, 412, 10.5, E, '2 years'], [223.6, 391, 11.5, E, 'Consultora'],
    [223.6, 376, 10.5, E, 'January 2024 - August 2025 '], [374, 376, 10.5, E, '(1 year 8 months)'], [223.6, 361, 10.5, E, 'Texto sem local.'],
    [223.6, 340, 11.5, E, 'Estagiária'], [223.6, 326, 10.5, E, 'March 2023 - December 2023 '],
    [223.6, 74, 15.75, E, 'Education'], [223.6, 48, 12, E, 'Universidade Fictícia'], [223.6, 31, 10.5, E, 'Bachelor\'s degree, Engineering'], [400, 31, 10.5, E, ' · (March 2018 - December 2022)'],
  ]]);
  const objs = M.objetosPDF(u8);
  const txt = (n) => { const o = objs[n]; return Buffer.from(o.flate ? zlib.inflateSync(o.bruto) : o.bruto).toString('latin1'); };
  const r = M.perfilDoPDF(M.itensPDF(objs, txt));
  assert.strictEqual(r.id, 'ana-teste-0000', 'endereço do perfil quebrado em duas linhas');
  const f = M.organizarPerfil({ ...r, pdf: true });
  assert.strictEqual(f.nome, 'Ana Teste');
  assert.strictEqual(f.headline, 'Analista de Dados | Pesquisa');
  assert.strictEqual(f.local, 'Curitiba, Paraná, Brazil');
  assert.strictEqual(f.sobre, 'Primeira linha do resumo e a segunda.');
  assert.deepStrictEqual(Array.from(f.habilidades), ['Análise de dados', 'SQL']);
  assert.deepStrictEqual(Array.from(f.idiomas), ['Português (Native or Bilingual)']);
  assert.deepStrictEqual(Array.from(f.certificacoes.map((c) => c.nome)), ['Curso Fictício de Planilhas', 'Outro Certificado']);
  assert.deepStrictEqual(Array.from(f.contato.emails), ['ana.teste@exemplo.com']);
  assert.deepStrictEqual(Array.from(f.contato.telefones.map((x) => [x.numero, x.tipo]).map((y) => Array.from(y))), [['+55 41 90000-0000', 'Mobile']]);
  assert.deepStrictEqual(Array.from(f.experiencia.map((x) => [x.cargo, x.empresa, x.local, x.inicio, x.fim, x.atual]).map((y) => Array.from(y))), [
    ['Analista', 'Empresa Exemplo', 'Curitiba', '09/2025', '', true],
    ['Consultora', 'Outra Empresa', '', '01/2024', '08/2025', false],
    ['Estagiária', 'Outra Empresa', '', '03/2023', '12/2023', false]]);
  assert.deepStrictEqual(Array.from(f.formacao.map((x) => [x.instituicao, x.curso, x.inicio, x.fim]).map((y) => Array.from(y))), [['Universidade Fictícia', "Bachelor's degree, Engineering", '03/2018', '12/2022']]);
  assert.strictEqual(f.experiencia[0].descricao, 'Descrição do cargo em 2025.');
  assert.strictEqual(f.experiencia[1].descricao, 'Texto sem local.', 'linha de texto não vira local');
  assert.strictEqual(f.experiencia[2].descricao, undefined);
  assert.strictEqual(f.situacao.rotulo, 'PDF do perfil');
  assert.ok(f.fontes.pdf);
  // outro PDF: erro claro
  assert.throws(() => M.objetosPDF(new Uint8Array(Buffer.from('não é pdf'))), /não é um PDF/);
});

t('pessoa pelo endereço: People Data Labs e resultado do Google viram a mesma ficha', () => {
  assert.strictEqual(M.idLinkedIn('https://br.linkedin.com/in/Ana-Exemplo/?x=1'), 'ana-exemplo');
  assert.strictEqual(M.idLinkedIn('https://www.linkedin.com/company/exemplo'), '');
  const f = M.organizarPDL({ full_name: 'ana de souza', job_last_verified: '2026-11-03', work_email: true, emails: true, location_name: 'são paulo, brazil', experience: [
    { title: { name: 'diretora de ti' }, company: { name: 'empresa exemplo', linkedin_url: 'linkedin.com/company/exemplo' }, start_date: '2023-03', end_date: null, is_primary: true },
    { title: { name: 'gerente' }, company: { name: 'outra' }, start_date: '2018', end_date: '2023-02', is_primary: false }] }, 'ana-exemplo');
  assert.strictEqual(f.nome, 'Ana de Souza'); assert.strictEqual(f.atual.length, 1);
  assert.strictEqual(f.atual[0].cargo, 'Diretora de TI'); assert.strictEqual(f.atual[0].inicio, '03/2023');
  assert.strictEqual(f.contato, null, 'contato oculto vem como true e não vira dado'); assert.strictEqual(f.fontes.contatoOculto, true);
  assert.strictEqual(f.situacao.rotulo, 'Cargo conferido em 11/2026');
  assert.strictEqual(M.organizarPDL({}, 'x').nome, 'x', 'resposta vazia não quebra');
  const r = { organic: [{ link: 'https://br.linkedin.com/in/outra-ana', title: 'Outra' }, { link: 'https://br.linkedin.com/in/ana-exemplo', title: 'Ana Souza - Diretora de TI - Empresa Exemplo | LinkedIn', snippet: 'Trecho' }] };
  const g = M.organizarSerper(r, 'ana-exemplo');
  assert.strictEqual(g.nome, 'Ana Souza'); assert.strictEqual(g.headline, 'Diretora de TI · Empresa Exemplo');
  assert.strictEqual(M.organizarSerper(r, 'ninguem'), null, 'perfil parecido não serve');
});

t('resultados do Google: só endereços http, com o PDF marcado', () => {
  const l = M.resultadosSerper({ organic: [{ link: 'https://www.exemplo.com.br/a/DF2024.pdf?x=1', title: 'Balanço' }, { link: 'javascript:alert(1)', title: 'x' }, { title: 'sem link' }] });
  assert.strictEqual(l.length, 1); assert.strictEqual(l[0].pdf, true); assert.strictEqual(l[0].dominio, 'exemplo.com.br');
  assert.strictEqual(M.resultadosSerper(null).length, 0);
});

console.log(`motor: ${n} testes ok`);
