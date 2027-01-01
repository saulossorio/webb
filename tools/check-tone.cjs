#!/usr/bin/env node
// Grin: verificador de tom dos textos de interface (regra dura). Toda ferramenta feita com o Grin leva uma cópia
// deste arquivo (vem em dist/check-tone.cjs de cada versão) e o roda antes de cada commit.
// Falha quando um texto da tela fala com a pessoa ("você", "seu dado", "sua conta"), dá ordem ("Confira", "Informe",
// "Use", "Clique"...), usa tom de conversa ("dá para", "ainda") ou explica o cálculo e o uso depois do dado
// ("Os valores podem ser corrigidos", "à mão", "estimada pela ferramenta", "só para comparação", "entra na conta").
// Fica de fora: o bloco do Grin embutido (linha "<style>" ou "<script>" seguida de "/* Grin "), comentários, o texto
// enviado à IA (entre os marcadores tom-ia:inicio e tom-ia:fim) e o quadro de ação do tour (action:, acao:).
// Uso: node check-tone.cjs [arquivo...]. Sem argumento, no repositório do Grin, confere os componentes (JS e
// exemplos em HTML), os exemplos e a página inicial; em outro projeto, confere index.html.
'use strict';
const fs = require('fs');
const path = require('path');
const raiz = path.join(__dirname, '..');
const noGrin = fs.existsSync(path.join(raiz, 'components')) && fs.existsSync(path.join(raiz, 'examples'));
const lista = process.argv.length > 2 ? process.argv.slice(2) : !noGrin ? [path.join(process.cwd(), 'index.html')] : [
  ...fs.readdirSync(path.join(raiz, 'components')).flatMap(d => fs.readdirSync(path.join(raiz, 'components', d)).filter(f => /\.(js|html)$/.test(f) && f !== 'tour.html').map(f => path.join(raiz, 'components', d, f))),
  ...fs.readdirSync(path.join(raiz, 'examples')).filter(f => f.endsWith('.html')).map(f => path.join(raiz, 'examples', f)),
  path.join(raiz, 'index.html'),
];
let total = 0;
for (const arq of lista) { total += checar(arq); }
if (total) process.exit(1);
console.log('Tom: todos os textos de interface impessoais.');
function checar(arq) {
const src = fs.readFileSync(arq, 'utf8');

// partes que não contam: os blocos do Grin embutidos (começam por "/* Grin "; o Grin tem a própria regra) e o texto
// para a IA (entre os marcadores tom-ia:inicio e tom-ia:fim)
const linhas = src.split('\n');
const pular = new Set();
for (let i = 0; i < linhas.length; i++) {
  if (/^<(script|style)\b/.test(linhas[i]) && /^\/\* Grin /.test(linhas[i + 1] || '')) {
    const fecha = linhas[i].startsWith('<script') ? '</script>' : '</style>';
    let j = i; while (j < linhas.length && !linhas[j].includes(fecha)) pular.add(j++); pular.add(j); i = j;
  }
}

const VERBOS = 'Confira|Corrija|Informe|Preencha|Digite|Use|Escolha|Clique|Abra|Salve|Exporte|Importe|Arraste|Tente|Copie|Cole|Volte|Selecione|Prefira|Marque|Troque|Exclua|Remova|Baixe|Veja|Busque|Mapeie|Mescle|Separe|Apague|Revise|Confirme|Adicione|Mude|Leia|Procure|Diga|Crie|Feche|Verifique|Aguarde|Recarregue|Evite|Lembre|Note|Considere|Toque|Pule|Siga|Faça|Calibre|Compare|Pesquise|Complete|Tire|Edite';
const REGRAS = [
  [new RegExp(`(^\s*|[>'"\`]\\s*|[.!?:;]\\s+)(${VERBOS})\\b`), 'ordem no imperativo'],
  [new RegExp(`[:;,]\\s+(${VERBOS.toLowerCase()})\\b`), 'ordem no imperativo'],
  [/(?<![\wà-ú])[Vv]ocês?(?![\wà-ú])/, 'fala com a pessoa ("você")'],
  [/\b(empresas? suas?|[Ss]eus? dados|[Ss]uas? empresas|[Ss]eu histórico|[Ss]eu gasto|[Ss]eu (computador|evento|navegador|arquivo))\b/, 'fala com a pessoa ("seu", "sua")'],
  [/\b[Dd]á para\b/, 'tom de conversa ("dá para")'],
  [/(?<![\wà-ú])[Aa]inda(?![\wà-ú])/, 'tom de conversa ("ainda")'],
  [/\b(se não achar|se não souber|se quiser|se precisar)\b/i, 'tom de conversa'],
  [/\b(Ops|Oba|Que bom)\b|!\s*['"`<]/, 'exclamação ou interjeição'],
  [/(?<![\wà-ú])[Ss]uas? contas?(?![\wà-ú])/, 'fala com a pessoa ("sua conta")'],
  [/\bpode(m)? ser (corrigid|preenchid|alterad|editad|ajustad|mudad)/i, 'explicação depois do dado ("podem ser corrigidos")'],
  [/(?<![\wà-ú])à mão(?![\wà-ú])/i, 'explicação depois do dado ("à mão")'],
  [/\bestimad[oa]s? pela ferramenta\b|\bcalculad[oa]s? pela ferramenta\b/i, 'explica o cálculo ("estimada pela ferramenta")'],
  [/\bsó para (comparação|comparar|referência)\b|\bentra(m)? na conta\b|\bnão entra(m)? no cálculo\b/i, 'explica o cálculo'],
];
// texto de interface: só o que está entre aspas, crases ou dentro de tags
const textos = l => [...l.matchAll(/'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"|`((?:[^`\\]|\\.)*)`|>([^<>{}]+)</g)].map(m => m[1] ?? m[2] ?? m[3] ?? m[4]).filter(t => t && /[a-zà-ú]{3,}\s+[a-zà-ú]/i.test(t));

let dentroIA = false;
const erros = [];
linhas.forEach((l, i) => {
  const n = i + 1, t = l.trim();
  if (/tom-ia:inicio/.test(l)) dentroIA = true;
  if (/tom-ia:fim/.test(l)) { dentroIA = false; return; }
  if (dentroIA || pular.has(i)) return;
  if (t.startsWith('//') || t.startsWith('/*') || t.startsWith('*') || t.startsWith('<!--')) return;
  if (/Informe de gestión/.test(l)) return; // nome de documento em espanhol, não é ordem
  const semAcao = l.replace(/\b(?:acao|action):\s*(['`])(?:[^\\]|\\.)*?\1/g, '').replace(/\/\/.*$/, '');
  for (const texto of textos(semAcao)) {
    for (const [re, motivo] of REGRAS) {
      const m = texto.match(re);
      if (m) { erros.push(`${path.basename(arq)}:${n}  ${motivo}  →  …${texto.slice(Math.max(0, m.index - 30), m.index + 60)}…`); break; }
    }
  }
});
if (erros.length) console.error(`Tom: ${erros.length} texto(s) fora da regra em ${path.basename(arq)}:\n` + erros.join('\n'));
return erros.length;
}
