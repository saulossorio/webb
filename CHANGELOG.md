# Mudanças

Formato: [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/).

## [0.4.1] - 2026-12-05
### Mudado
- A situação mostra o estado real: uma empresa em recuperação judicial aparece como “Recuperação judicial”, não “Ativa”. O “Ativa” da Receita fica na linha Situação na Receita (na ficha e no Excel).

## [0.4.0] - 2026-12-05
### Corrigido
- Empresas em recuperação judicial apareciam como ativas, em verde, porque a Receita quase nunca registra a recuperação. A cor agora junta a Receita, o nome da empresa e a situação na CVM (companhias abertas); a ficha ganhou a linha Situação na CVM.
### Adicionado
- `dados/situacao-cvm.json`, gerado à mão por `tools/situacao-cvm.cjs` a partir do cadastro de companhias abertas da CVM.

## [0.3.1] - 2026-12-05
### Mudado
- Ícone do Scraper: uma aranha no traço dos ícones do Grin, no lugar do banco de dados.

## [0.3.0] - 2026-12-05
### Adicionado
- Scraper CNPJ: lista de CNPJs por arquivo (CSV, TXT ou XLSX) ou colada, com progresso, parar e continuar.
- Situação com cor: verde para ativa, amarelo para suspensa, inapta ou recuperação judicial, vermelho para baixada, nula, falência ou liquidação.
- Salvar uma ficha ou uma lista neste navegador (tela Salvos) e baixar em Excel ou JSON.
### Mudado
- Dork Builder: dorks curtos, com um termo cada, para o Google respeitar `filetype:pdf`. O nome é partido na forma societária e no traço (“PETROLEO BRASILEIRO S A PETROBRAS” vira “PETROLEO BRASILEIRO” e “PETROBRAS”).

## [0.2.0] - 2026-12-05
### Mudado
- Logo: o triângulo do meio aponta para cima e os dos lados para baixo, unidos pelas pontas, no desenho do Laika.
### Removido
- Dork Builder: o dork pelo CNPJ e o campo CNPJ, porque essa busca não acha nada.

## [0.1.0] - 2026-12-05
### Adicionado
- Scraper com a fonte CNPJ: ficha da Receita Federal pela BrasilAPI, com a Minha Receita de reserva, organizada em identificação, situação, endereço, contato, Simples e MEI, regime tributário, atividades e sócios. Copiar texto, baixar JSON e montar dorks a partir da ficha.
- Dork Builder para o Brasil: sete buscas, do CNPJ às notícias de resultado, para receita líquida ou demonstrações financeiras, cada uma com o link do Google.
- Grin 3.14, a mesma versão do Laika e do Vezen.
