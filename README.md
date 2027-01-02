# Webb

Ferramentas para levantar dados de empresas, num único arquivo HTML: https://saulossorio.github.io/webb/

- **Pessoas.** Ficha de um profissional pelo endereço do perfil no LinkedIn: People Data Labs (com chave), extensão Webb · LinkedIn (`extensao/`) ou Google, pela Serper (com chave). Aceita também o PDF do perfil, lido no navegador.
- **Empresas.** Ficha de uma empresa por país e documento (Brasil, CNPJ; Argentina, CUIT; Chile e Uruguai, RUT; Colômbia e Bolívia, NIT; México, RFC; Peru e Paraguai, RUC), com cadastro, segmento e subsegmento (pela atividade principal), situação, receita, dívidas, sanções e grupo econômico, de APIs e bases públicas; lista de CNPJs; salva no navegador e exportável em Excel ou JSON.
- **Busca avançada.** Buscas do Google para achar demonstrações financeiras e a receita líquida de uma empresa, da mais precisa à mais ampla. Abrem no Google; com a chave da Serper, os resultados aparecem também no Webb.
- **Chaves.** Opcionais, da conta de quem usa, guardadas só no navegador.

Abra o `index.html` no navegador; não precisa instalar nada. Testes: `npm test`.

Desenho: [Grin](https://saulossorio.github.io/grin/). Fontes Geist e Geist Mono sob a licença SIL Open Font License 1.1 (`assets/OFL.txt`).

## Segmentos

Os segmentos e subsegmentos, a relação atividade (CNAE) → subsegmento e a equivalência das categorias antigas ficam num lugar só: o bloco `<script id="segmentos">` do `index.html` (procurar por `SEGMENTOS`). O começo do bloco explica como mudar um nome, acrescentar ou tirar um segmento e mudar a tabela da CNAE. Depois de mudar, rodar `npm test`, que confere se toda linha aponta para um segmento que existe.

O mesmo bloco existe no Laika e no Canis, cada um com a sua cópia: para mudar em todas, mudar num e colar o bloco inteiro nas outras.

## Dados públicos (pasta `dados/`)

O Webb usa arquivos gerados a partir de dados abertos:

| Arquivo | O que tem | Fonte |
|---|---|---|
| `dados/receitas-cvm.json` | Receita líquida anual das companhias abertas, com o link do documento | CVM, demonstrações financeiras padronizadas (DFP) |
| `dados/cvm/` | Balanço, DRE e fluxo de caixa das companhias abertas (3 anos e o último trimestre) e número de empregados, em blocos pelos dois primeiros dígitos do CNPJ | CVM: DFP, ITR e Formulário de Referência |
| `dados/ans/` | Ativo, passivo, receitas e despesas das operadoras de planos de saúde (3 anos e o último trimestre), em blocos pelos dois primeiros dígitos do CNPJ | ANS: demonstrações contábeis e cadastro de operadoras |
| `dados/susep/` | Balanço e resultado das seguradoras, resseguradoras, previdência aberta e capitalização (3 anos e o último mês), em blocos pelos dois primeiros dígitos do CNPJ | SUSEP: SES (base completa) e dados cadastrais |
| branch `padron-pe` | Empresas do Peru sem baixa (RUC 20): razão social, estado, condição e endereço, em blocos gzip (~30 MB). Fora da main: a tarefa Padrón do Peru recria a branch sem histórico no dia 1 de cada mês | SUNAT, padrón reducido de RUC |
| `dados/receitas-ifdata.json` | Receita anual de bancos e financeiras | Banco Central, IF.data |
| `dados/situacao-cvm.json` | Companhias em recuperação judicial, falência ou liquidação | CVM, cadastro de companhias abertas |
| `dados/sancoes.json` | Empresas no CEIS, CNEP, CEPIM e acordos de leniência | CGU, Portal da Transparência (download de dados) |
| `dados/cl/` | Empresas do Chile (pessoas jurídicas): atividade, faixa de vendas e trabalhadores, em blocos pelo RUT | SII, nómina de empresas |
| `dados/uy/` | Empresas do Uruguai: fornecedores do Estado e indústrias, em blocos pelo RUT | ARCE (RUPE) e MIEM (DEI) |
| `dados/py/` | Empresas do Paraguai: nome e situação, em blocos pelo RUC | DNIT, listado de RUC |
| `dados/mx/` | Pessoas morais nas listas 69 e 69-B do SAT, em blocos pelas duas primeiras letras do RFC | SAT, listas públicas |

### Atualização automática

Toda segunda às 6:00 (horário de Brasília), o GitHub roda a tarefa **Dados públicos** (`.github/workflows/dados.yml`) nos servidores dele: baixa as fontes (todas menos o padrón do Peru, que tem a tarefa mensal própria), grava os arquivos só quando algum número mudou e publica o site. Não depende de ninguém nem de computador ligado. Se uma fonte falhar, as outras seguem, o arquivo dela fica como estava e a tarefa termina sem erro: a segunda seguinte tenta de novo. O padrón do Peru sai no dia 1 de cada mês; com a SUNAT fora do ar, a tarefa tenta todo dia até o dia 10.

Para desenvolver um script, rodar `node tools/<script>.cjs` na pasta do Webb (Node.js 20 ou mais novo e `unzip`).

**Quando faz diferença:** as companhias abertas entregam as demonstrações anuais até 31 de março (algumas corrigem em abril e maio); o Banco Central publica cada semestre uns três meses depois do fechamento; a situação na CVM muda a qualquer momento.
