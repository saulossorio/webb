# Instruções para agentes de IA

Vale para qualquer agente (Claude Code, Codex, Cursor e outros) que for ler ou mudar este repositório. Leia este arquivo inteiro antes de mexer em qualquer coisa.

## O que é

O Webb junta ferramentas para levantar dados de empresas. Tem duas:
- **Scraper:** escolhe a fonte e traz os dados organizados. Fonte em uso: **CNPJ** (ficha cadastral completa da Receita Federal). Pendente: **LinkedIn** (veja “Pendências”).
- **Dork Builder:** monta buscas do Google (dorks) para achar demonstrações financeiras, principalmente a receita líquida da DRE, com o link do Google pronto.

É um único arquivo, `index.html`, que funciona sem instalar nada. O nome vem do telescópio James Webb; o logo são três triângulos unidos pelas pontas, o do meio para cima e os dos lados para baixo, como uma aranha: o logo do Laika invertido (`assets/webb-logo.svg`).

Faz parte da família do Canis, ao lado do Laika e do Vezen. **As três ferramentas são independentes:** o Webb não consulta arquivos, dados nem código publicado do Vezen ou do Laika. Pode aplicar o mesmo método, com código e arquivos próprios.

Está publicado no GitHub Pages: https://saulossorio.github.io/webb/. O site é o `index.html` da raiz da branch `main`, e o `.nojekyll` faz o GitHub servir os arquivos como estão. **Cada push na `main` atualiza o site em poucos minutos.**

## Como o `index.html` está organizado

| Bloco | O que tem |
|---|---|
| `<script id="tema">` | Aplica tema, contraste, densidade e tamanho salvos pelo Grin antes de a página aparecer |
| `<style id="grin">` e `<script id="grin-js">` | O design system Grin 3.14, copiado de `dist/grin.inline.css` e `dist/grin.js` da release v3.14, com as fontes Geist e Geist Mono embutidas e a licença OFL no comentário acima. Não edite: para mudar de versão, rode `node tools/atualizar-grin.cjs X.Y` |
| `<style id="estilo">` | O CSS próprio do Webb, só com tokens do Grin |
| Símbolo `#i-marca` e casca | O logo, a casca `.app` do Grin com a barra lateral (conteúdo em `#nav`) e `#app` |
| `<script id="motor">` | Sem tela: `VERSAO_APP`, `PAISES` (formas societárias, termos e regulador por país), `TIPOS` (dado procurado), nomes de busca (`partesNome`, `nomesBusca`), `montarDorks`, CNPJ (`validarCNPJ`, `formatarCNPJ`, `extrairCNPJs`), `FONTES_CNPJ`, `classificarSituacao`, `organizarFicha` e `fichaTexto`. No fim, `module.exports` para os testes no Node |
| `<script id="ui-excel">` | Gera .xlsx sem biblioteca (`baixarExcel(nome, abas)`), copiado do Vezen |
| `<script id="ui">` | Rotas (`TELAS`: `#/scraper`, `#/scraper/cnpj`, `#/scraper/empresas`, `#/scraper/listas`, `#/dorks`; `#/salvos`, da 0.3.0 à 0.4.2, cai em Empresas salvas), desenho (`render`), consulta (`consultarCNPJ`), leitura de arquivos (`textoDoArquivo`), consultas salvas (`BANCO`), exportação (`abasExcel`, `jsonItens`), as telas, `ACOES` (botões com `data-acao`) e o início |

## Como funciona

- **Dork Builder.** Entradas: empresa (razão social), outro nome (fantasia ou marca), ano do exercício, site da empresa ou de RI e o dado procurado (receita líquida ou demonstrações financeiras). `montarDorks` devolve a lista do mais preciso ao mais amplo: PDF com o dado, PDF das demonstrações (ou do balanço), PDFs e páginas do site da empresa, site do regulador (CVM), publicação legal e releases. **Cada dork é curto: os nomes, um termo e um operador.** Com muitos OR o Google afrouxa os operadores e deixa de respeitar `filetype:pdf` (o dono do produto viu isso na 0.2.0). **Nomes de busca:** o nome da Receita quase nunca aparece igual nos documentos; `nomesBusca` tira a forma societária e parte o nome nela e no traço (“PETROLEO BRASILEIRO S A PETROBRAS” vira “PETROLEO BRASILEIRO” e “PETROBRAS”), e do outro nome usa só a primeira parte (“PETROBRAS - EDISE” vira “PETROBRAS”), no máximo três nomes. Cada item tem o dork e o link do Google. A forma societária sai do nome (`limparNome`). O que falta só tira o dork que depende dele. Não há dork pelo CNPJ: o dono do produto o tirou na 0.2.0 porque não acha nada. As entradas ficam no navegador (`webb.dorks` no `localStorage`). Digitar só redesenha a lista, para não perder o foco.
- **Por país.** Termos, sufixos societários, documento fiscal e regulador vêm de `PAISES[cod]`. Um país novo é uma entrada nova ali e a escolha na tela; `montarDorks` não muda. Hoje só `BR`.
- **Scraper CNPJ.** Abas Um CNPJ e Lista. Busca na BrasilAPI e, se ela falhar, na Minha Receita (mesmo formato; as duas são abertas, sem chave, com CORS); com limite de consultas (HTTP 429), espera e tenta de novo. `organizarFicha` transforma a resposta em seções (identificação, situação, endereço, contato, Simples e MEI) e tabelas (CNAEs, regime tributário por ano, sócios). Campo vazio aparece como “Sem dado”. **Situação com cor** (`classificarSituacao`, badge do Grin com ícone e texto): verde (`ok`) para ativa; amarelo (`warn`) para suspensa, inapta, recuperação judicial ou extrajudicial, paralisada ou outra situação especial; vermelho (`crit`) para baixada, nula, falência ou liquidação. **A Receita quase nunca registra a recuperação judicial** (Light, Americanas e Casas Bahia aparecem só como ativas; o dono do produto viu o erro na 0.3.1). Por isso a cor junta três fontes: a situação especial da Receita, o nome (“EM RECUPERACAO JUDICIAL”, “MASSA FALIDA”) e a situação do emissor na CVM (`dados/situacao-cvm.json`, pela raiz do CNPJ, só companhias abertas). Vale a pior. O rótulo do badge é a situação que decide a cor: ativa com recuperação judicial é “Recuperação judicial” (amarelo, nunca “Ativa”); baixada com recuperação é “Baixada” (vermelho). O texto da Receita fica na linha Situação na Receita. Empresa fechada em recuperação judicial que não tem isso no nome nem na Receita sai verde: não há base aberta nacional de processos de recuperação.
- **Situação na CVM.** `dados/situacao-cvm.json` é gerado por `tools/situacao-cvm.cjs` (cadastro de companhias abertas da CVM, `SIT_EMISSOR`) e atualizado à mão (`node tools/situacao-cvm.cjs`, depois commit); não edite o arquivo. Não há tarefa automática: o dono do produto não quer automação sem ser consultado antes. Só entram as que não estão em fase operacional normal, pela raiz do CNPJ. O site da CVM não aceita leitura pelo navegador (sem CORS); aberto como arquivo local, o Webb lê o arquivo publicado no GitHub Pages (`baseCVM`).
- **Dados buscados.** `GRUPOS` (situação, identificação, endereço, contato, Simples e MEI, regime, atividades, sócios), escolhidos numa janelinha do Grin (`#painel-dados`) aberta por um botão só com ícone ao lado de Buscar (o dono do produto não quer as caixas soltas na tela), todos marcados por padrão (`UI.grupos`, `webb.grupos` no `localStorage`; a lista salva guarda os seus). `COLUNAS` é a fonte única das colunas da tabela da lista (`h`) e do Excel (`v`), cada uma com o grupo (`g`); CNPJ e razão social sempre entram. A ficha mostra só os cartões marcados. Desmarcar não acelera a busca (a base devolve a ficha inteira numa consulta só); o dono do produto sabe disso.
- **Lista.** Arquivo CSV, TXT ou XLSX, ao lado dos CNPJs colados, em duas colunas (o XLSX é lido pelo zip, com o `DecompressionStream` do navegador) ou CNPJs colados. `extrairCNPJs` acha os CNPJs em qualquer coluna, com ou sem pontuação, e aceita 12 ou 13 dígitos (zeros da frente perdidos pelo Excel); inválidos ficam de fora e repetidos contam uma vez. CNPJ que a base não tem (HTTP 404 nas duas) é “Não encontrado”, em cinza, separado dos erros. A busca é um CNPJ por vez, com pausa, e pode parar e continuar; a tabela mostra a situação de cada um, e o nome abre a ficha.
- **Fonte de cada área.** Cada cartão da ficha diz de onde veio, com link: a Receita Federal pela base consultada (o link é a resposta da API para o CNPJ) e, na situação, também a CVM. O endereço traz o link Ver no Google Maps.
- **Baixar.** Um botão só (`botaoBaixar(alvo)`), que abre um menu do Grin com Excel e JSON; vale na ficha, na lista e em cada lista salva. Não volte a pôr dois botões.
- **Aba Lista.** Só para buscar: duas abas do Grin, Arquivo e Digitar, uma entrada por vez (`UI.entrada`; o texto do arquivo e o digitado ficam separados, `textoLista()`), e embaixo a contagem, o filtro dos dados buscados (ícone `filter`, com Todos) e Buscar. Nada de cartão, título ou salvos nessa tela (o dono do produto recusou).
- **Salvar e exportar.** Uma ficha ou uma lista é salva no IndexedDB do navegador, banco `webb`, loja `consultas`: `{ id, tipo: 'cnpj' | 'lista', nome, criada, itens: [{ cnpj, ficha, bruto, fonte, erro }] }`). **Os salvos nunca ficam na tela onde se carregam os CNPJs** (o dono do produto recusou duas vezes). Ficam em telas próprias, Empresas salvas (`#/scraper/empresas`) e Listas salvas (`#/scraper/listas`), abertas por subitens do Scraper na barra lateral (`SUB_SCRAPER`, `.nav-sub`, com a contagem), como a análise aberta embaixo de Empresas no Vezen. Abrir uma empresa salva abre a gaveta ali mesmo; abrir uma lista leva à aba Lista com o resultado. Fica só neste navegador; para levar a outro lugar, Excel (abas Empresas, Sócios e Atividades, com a cor da situação) ou JSON (ficha organizada e resposta bruta). Copiar texto, Baixar JSON (ficha organizada e resposta bruta) e Montar dorks (leva razão social e fantasia para o Dork Builder).
- **Fonte que precisa de servidor.** O navegador só lê APIs com CORS. Ler páginas ou PDFs de outros sites exige um servidor pequeno (por exemplo, uma função na Vercel); decida com o dono do produto antes de criar.

## Regras

- **Movimento.** Como no Vezen, com as durações e curvas do Grin (`--dur`, `--dur-slow`, `--ease`). As abas Um CNPJ e Lista são as do Grin: os dois painéis (`.tab-panel`) ficam desenhados, e o tabs.js do Grin troca a aba, mostra o painel com `grin-fade` e desliza o indicador; o Webb só guarda `UI.modo`, sem redesenhar. Troca de tela (e a aba trocada pelo código, como Voltar à lista) passa por `trocarSuave(fn)`: com View Transitions, o `#app` velho sai para a esquerda e o novo entra pela direita (`sai-esq`, `entra-dir`); sem a API, só `#app.entra`. A ficha abre na gaveta do Grin (`#gaveta-ficha`, `.drawer`, que entra deslizando; `abrirFicha()`), da busca, de uma linha da lista ou de uma empresa salva: nada se acumula embaixo do buscador. Conteúdo novo na mesma tela entra com `.surge` (`grin-rise`): a lista ao começar, a situação de cada linha da lista quando muda (`UI.surgir`, só no desenho em que aparece). Durante a busca da lista, `atualizarLista(i)` troca só a linha, a barra (com transição de largura) e o resumo; não chame `render()` dentro do laço. `prefers-reduced-motion` desliga tudo (`reduzMov()` e o CSS). Toda mudança de estado nova precisa de movimento assim.

- **Ícone próprio.** O Grin não tem aranha: o ícone do Scraper (`aranha`) é desenhado no traço do Lucide e entra no `Grin.ICONS` no começo do bloco `ui`. Outro ícone próprio só para conceito que o Grin não tem.
- **Grin.** O Grin (https://saulossorio.github.io/grin/) é a fonte da verdade do desenho. Componente novo: procure primeiro no Grin. Necessidade genérica vai primeiro para o Grin. O Webb usa a mesma versão do Grin que o Laika e o Vezen. Use só tokens semânticos, nunca cor fixa.
- **Tom dos textos.** Seco e informativo: sem saudação, exclamação, adjetivos ou frase de efeito. A interface é em português.
- **Privacidade.** Nenhum dado real de empresa ou pessoa entra no repositório. Os testes usam só dados fictícios, em `tests/dados/`.
- **Testes.** `npm test` (roda o motor no Node). Rode antes e depois de mudar.

## Pendências

- **LinkedIn no Scraper.** O dono do produto quer a fonte. Antes de construir, pesquisar como as ferramentas do mercado fazem esse scraping (com fontes) e propor o caminho.
- **Outros países no Dork Builder.** Entram por `PAISES`.
- **Fontes de dados novas.** A pesquisa de APIs e bases abertas (Brasil, América Latina e global), com o que foi testado e o plano em ordem, está em `docs/fontes-de-dados.md`. Antes de integrar uma fonte, confira ali o acesso (chave, CORS) e o que pede servidor ou arquivo gerado, e pergunte ao dono do produto.

## Ao terminar uma mudança

1. Rode `npm test`.
2. Toda mudança ganha uma versão: suba `VERSAO_APP` no `index.html` e `version` no `package.json` (os dois iguais; o teste confere) e registre no `CHANGELOG.md`, no formato Keep a Changelog e em português. Se mudar algo que este arquivo ou o README descreve, atualize no mesmo commit.
3. Faça commit e push na `main`. Mensagem em português, dizendo o que mudou e por quê.
4. Espere o GitHub Pages e abra https://saulossorio.github.io/webb/: confira que a versão nova está lá e que a página abre sem erro. Só então diga “publicado como X.Y.Z”.
