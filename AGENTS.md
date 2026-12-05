# Instruções para agentes de IA

Vale para qualquer agente (Claude Code, Codex, Cursor e outros) que for ler ou mudar este repositório. Leia este arquivo inteiro antes de mexer em qualquer coisa.

## O que é

O Webb junta ferramentas para levantar dados de empresas. Tem duas:
- **Scraper:** escolhe a fonte e traz os dados organizados. Fonte em uso: **CNPJ** (ficha cadastral completa da Receita Federal). Pendente: **LinkedIn** (veja “Pendências”).
- **Dork Builder:** monta buscas do Google (dorks) para achar demonstrações financeiras, principalmente a receita líquida da DRE, com o link do Google pronto.

É um único arquivo, `index.html`, que funciona sem instalar nada. O nome vem do telescópio James Webb; o logo são três triângulos unidos pelas pontas, o do meio para cima e os dos lados para baixo, como uma aranha: o logo do Laika invertido (`assets/webb-logo.svg`).

Faz parte da família do Canis, ao lado do Laika e do Vezen.

Está publicado no GitHub Pages: https://saulossorio.github.io/webb/. O site é o `index.html` da raiz da branch `main`, e o `.nojekyll` faz o GitHub servir os arquivos como estão. **Cada push na `main` atualiza o site em poucos minutos.**

## Como o `index.html` está organizado

| Bloco | O que tem |
|---|---|
| `<script id="tema">` | Aplica tema, contraste, densidade e tamanho salvos pelo Grin antes de a página aparecer |
| `<style id="grin">` e `<script id="grin-js">` | O design system Grin 3.14, copiado de `dist/grin.inline.css` e `dist/grin.js` da release v3.14, com as fontes Geist e Geist Mono embutidas e a licença OFL no comentário acima. Não edite: para mudar de versão, rode `node tools/atualizar-grin.cjs X.Y` |
| `<style id="estilo">` | O CSS próprio do Webb, só com tokens do Grin |
| Símbolo `#i-marca` e casca | O logo, a casca `.app` do Grin com a barra lateral (conteúdo em `#nav`) e `#app` |
| `<script id="motor">` | Sem tela: `VERSAO_APP`, `PAISES` (termos e fontes por país), `TIPOS` (dado procurado), `montarDorks`, CNPJ (`validarCNPJ`, `formatarCNPJ`), `FONTES_CNPJ`, `organizarFicha` e `fichaTexto`. No fim, `module.exports` para os testes no Node |
| `<script id="ui">` | Rotas (`TELAS`: `#/scraper`, `#/scraper/cnpj`, `#/dorks`), desenho (`render`), as telas, `ACOES` (botões com `data-acao`) e o início |

## Como funciona

- **Dork Builder.** Entradas: empresa (razão social), outro nome (fantasia ou marca), ano do exercício, site da empresa ou de RI e o dado procurado (receita líquida ou demonstrações financeiras). `montarDorks` devolve a lista do mais preciso ao mais amplo: pelo nome em PDF, no site da empresa, arquivos do site, no site do regulador (CVM), publicação legal e releases. Cada item tem o dork e o link do Google. A forma societária sai do nome (`limparNome`). O que falta só tira o dork que depende dele. Não há dork pelo CNPJ: o dono do produto o tirou na 0.2.0 porque não acha nada. As entradas ficam no navegador (`webb.dorks` no `localStorage`). Digitar só redesenha a lista, para não perder o foco.
- **Por país.** Termos, sufixos societários, documento fiscal e regulador vêm de `PAISES[cod]`. Um país novo é uma entrada nova ali e a escolha na tela; `montarDorks` não muda. Hoje só `BR`.
- **Scraper CNPJ.** Busca na BrasilAPI e, se ela falhar, na Minha Receita (mesmo formato; as duas são abertas, sem chave, com CORS). `organizarFicha` transforma a resposta em seções (identificação, situação, endereço, contato, Simples e MEI) e tabelas (CNAEs, regime tributário por ano, sócios). Campo vazio aparece como “Sem dado”. Copiar texto, Baixar JSON (ficha organizada e resposta bruta) e Montar dorks (leva razão social e fantasia para o Dork Builder).
- **Fonte que precisa de servidor.** O navegador só lê APIs com CORS. Ler páginas ou PDFs de outros sites exige um servidor pequeno (por exemplo, uma função na Vercel); decida com o dono do produto antes de criar.

## Regras

- **Grin.** O Grin (https://saulossorio.github.io/grin/) é a fonte da verdade do desenho. Componente novo: procure primeiro no Grin. Necessidade genérica vai primeiro para o Grin. O Webb usa a mesma versão do Grin que o Laika e o Vezen. Use só tokens semânticos, nunca cor fixa.
- **Tom dos textos.** Seco e informativo: sem saudação, exclamação, adjetivos ou frase de efeito. A interface é em português.
- **Privacidade.** Nenhum dado real de empresa ou pessoa entra no repositório. Os testes usam só dados fictícios, em `tests/dados/`.
- **Testes.** `npm test` (roda o motor no Node). Rode antes e depois de mudar.

## Pendências

- **LinkedIn no Scraper.** O dono do produto quer a fonte. Antes de construir, pesquisar como as ferramentas do mercado fazem esse scraping (com fontes) e propor o caminho.
- **Outros países no Dork Builder.** Entram por `PAISES`.

## Ao terminar uma mudança

1. Rode `npm test`.
2. Toda mudança ganha uma versão: suba `VERSAO_APP` no `index.html` e `version` no `package.json` (os dois iguais; o teste confere) e registre no `CHANGELOG.md`, no formato Keep a Changelog e em português. Se mudar algo que este arquivo ou o README descreve, atualize no mesmo commit.
3. Faça commit e push na `main`. Mensagem em português, dizendo o que mudou e por quê.
4. Espere o GitHub Pages e abra https://saulossorio.github.io/webb/: confira que a versão nova está lá e que a página abre sem erro. Só então diga “publicado como X.Y.Z”.
