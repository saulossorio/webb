# Webb

Ferramentas para levantar dados de empresas, num único arquivo HTML: https://saulossorio.github.io/webb/

- **APIs > Empresas.** Ficha de uma empresa por país e documento (Brasil, CNPJ; Argentina, CUIT; Chile e Uruguai, RUT; Colômbia e Bolívia, NIT; México, RFC; Peru e Paraguai, RUC), com cadastro, segmento e subsegmento (pela atividade principal), situação, receita, dívidas, sanções e grupo econômico, de APIs e bases públicas; lista de CNPJs; salva no navegador e exportável em Excel ou JSON.
- **Scraper.** Perfis do LinkedIn pela extensão Webb · LinkedIn (`extensao/`; instalação em Ajuda > Extensão do LinkedIn) ou pelo PDF do perfil (Mais > Salvar em PDF), lido no navegador.
- **Crawler.** Em breve.
- **Dork Builder.** Buscas do Google para achar demonstrações financeiras e a receita líquida de uma empresa, do dork mais preciso ao mais amplo, cada um com o link pronto.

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

Toda segunda às 6:00 (horário de Brasília), o GitHub roda a tarefa **Dados públicos** (`.github/workflows/dados.yml`) nos servidores dele: baixa as fontes (todas menos o padrón do Peru, que tem a tarefa mensal própria, e as empresas do Uruguai e do Paraguai, atualizadas à mão), grava os arquivos só quando algum número mudou e publica o site. Não depende de ninguém nem de computador ligado. Se uma fonte falhar, as outras seguem, o arquivo dela fica como estava e o GitHub manda um e-mail ao dono do repositório.

### Atualização à mão

**Pelo GitHub (sem instalar nada):**
1. Abrir https://github.com/saulossorio/webb/actions/workflows/dados.yml (é preciso estar logado na conta dona do repositório).
2. Clicar em **Run workflow** e de novo em **Run workflow** no quadro que abre.
3. Esperar o círculo ficar verde (uns 4 minutos). O site atualiza alguns minutos depois.

**No computador** (precisa do Node.js 20 ou mais novo, do `unzip` e de uma cópia do repositório com permissão de envio):
```sh
cd webb
node tools/receitas-cvm.cjs      # receita das companhias abertas (CVM); aceita o número de anos: node tools/receitas-cvm.cjs 5
node tools/receitas-ifdata.cjs   # receita dos bancos (Banco Central)
node tools/demonstracoes-cvm.cjs # demonstrações completas e empregados (CVM)
node tools/demonstracoes-ans.cjs # demonstrações das operadoras de saúde (ANS)
node tools/demonstracoes-susep.cjs # demonstrações das seguradoras (SUSEP; baixa ~580 MB)
node tools/situacao-cvm.cjs      # situação das companhias na CVM
node tools/sancoes-cgu.cjs       # sanções de empresas (CGU)
node tools/empresas-cl.cjs       # empresas do Chile (SII)
node tools/listas-sat-mx.cjs     # listas do SAT (México)
node tools/empresas-uy.cjs       # empresas do Uruguai (RUPE e DEI)
node tools/empresas-py.cjs       # empresas do Paraguai (DNIT)
git add dados && git commit -m "Dados públicos atualizados" && git push
```
Cada comando diz quantas empresas leu. Se uma fonte estiver fora do ar, o comando termina com erro e o arquivo antigo fica como está.

**Quando faz diferença:** as companhias abertas entregam as demonstrações anuais até 31 de março (algumas corrigem em abril e maio); o Banco Central publica cada semestre uns três meses depois do fechamento; a situação na CVM muda a qualquer momento.
