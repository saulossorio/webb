# Mudanças

Formato: [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/).

## [1.1.0] - 2027-01-02

### Mudado
- **Mudanças na mesma tela sem redesenho completo** (`Grin.morph`, Grin 3.40): as transições, o foco e a rolagem continuam.
- Valores em bilhões e milhões com duas casas (R$ 497,55 bi), como nas outras ferramentas.
- Busca avançada: legenda "* obrigatório".
- Escolha do país: a lista começa no alto, com as mesmas medidas do Vezen.

### Corrigido
- Escolha do país: Bolívia, Paraguai e Uruguai também acendem no mapa com o mouse ou o foco na lista. No Safari, nenhum país acendia.

## [1.0.2] - 2027-01-02

### Corrigido
- Listas salvas no celular: a página e as setas ficam juntas na mesma linha.

## [1.0.1] - 2027-01-02

### Corrigido
- Pessoas, Empresas e Listas salvas: Exportar e Excluir ficavam em duas linhas quando faltava largura. Os dois ficam lado a lado, na coluna fixa do Grin (`.sticky-end`), e o endereço longo é cortado com reticências.

## [1.0.0] - 2027-01-02

### Adicionado
- Pessoas, Empresas e Listas salvas: busca, filtros por campo (o componente do Grin), ordem pelas colunas e paginação, como nas listas do Canis e do Laika. A busca numa lista salva também procura nas empresas dela.
- Teste que recusa um nome declarado em dois blocos da página.

## [0.43.2] - 2027-01-02

### Adicionado
- Busca avançada do Paraguai: busca no site da Bolsa de Valores de Asunción, que publica os balanços de cada empresa registrada.

### Corrigido
- Divulgação de demonstrações: no Paraguai, o endereço passa a ser o dos balanços por empresa; na Argentina, o texto informa a consulta pública e a taxa.

## [0.43.1] - 2027-01-02

### Corrigido
- Divulgação de demonstrações: endereço da Bolívia, que estava fora do ar; dispensa de depósito na Colômbia; bolsas do México; regra das demais sociedades no Paraguai; origem do limite no Uruguai. No Peru, o endereço passa a ser o da consulta de demonstrações.

## [0.43.0] - 2027-01-02

### Adicionado
- Busca avançada: alerta com o que a legislação do país determina sobre a divulgação de demonstrações financeiras e o endereço oficial correspondente.
- `docs/fontes-de-dados.md`: controle de revisão, com a data da última conferência de cada pesquisa.

### Mudado
- Textos da Ajuda, de Chaves, da ficha de pessoas e da Busca avançada reescritos conforme as regras de escrita do Grin.

## [0.42.1] - 2027-01-02

### Mudado
- Busca avançada: termos de receita, balanço e relatório anual de cada país revistos com demonstrações reais de empresas de lá.

## [0.42.0] - 2027-01-01

### Corrigido
- Busca avançada aberta da ficha de uma empresa de fora do Brasil montava buscas com “receita líquida” e a CVM. Agora usa os termos contábeis, as formas societárias e o regulador do país da empresa.
- A sigla entre parênteses no nome da empresa entra na busca como outro nome, e não dentro da frase exata.

### Adicionado
- Escolha do país na Busca avançada, para os nove países do Webb, com a busca só em sites do país e, no Uruguai, na Bolsa de Valores de Montevideo.

## [0.41.0] - 2027-01-01

### Adicionado
- Pessoas pelo endereço do perfil no LinkedIn, com a chave da People Data Labs; sem resultado nela, o que o Google mostra, pela Serper.
- Busca avançada: com a chave da Serper, os resultados do Google aparecem no Webb.
- Tela Chaves: serviços que pedem uma conta própria. As chaves ficam só no navegador, fora dos salvos e da exportação.

### Mudado
- Barra lateral por utilidade: Pessoas, Empresas e Busca avançada, no lugar de APIs, Scraper, Crawler e Dork Builder. Os endereços antigos continuam valendo.
- Pessoas: um campo só; o envio do PDF fica no alto da tela.
- "Buscar balanços" no lugar de "Buscar nos dorks".

## [0.40.1] - 2027-01-01

### Mudado
- "Exportar" no lugar de "Baixar" no botão que gera Excel e JSON, o termo das outras ferramentas.
- Nas telas do grupo Salvo, a contagem diz "salva", como o título.

## [0.40.0] - 2027-01-01

### Mudado
- Tarefas do GitHub: uma fonte fora do ar não termina mais em erro. O arquivo dela fica como estava e a tarefa seguinte tenta de novo.
- Padrón do Peru: com a SUNAT fora do ar no dia 1, a tarefa tenta todo dia até o dia 10.

### Corrigido
- Sanções da CGU e listas do SAT: com uma das listas sem resposta, o arquivo era gravado sem ela. Agora fica o anterior inteiro.
- CVM e ANS: um ano com erro no servidor não sai mais do arquivo.
- `tools/conferir-dados.cjs`: antes de publicar, a base que encolheu mais de 30% ou ficou incompleta volta à versão publicada.

### Removido
- Ajuda › Dados públicos: seção Atualização manual. Tela do RUC: botão Atualizar padrón.

## [0.39.0] - 2027-01-01

### Adicionado
- Uruguai, RUT: cadastro dos fornecedores do Estado (RUPE), indústrias com atividade e contato (DEI) e grupo econômico (GLEIF). 36.873 empresas; o dígito do RUT é conferido.
- Paraguai, RUC: nome e situação na DNIT (177.820 empresas), cadastro de fornecedor do Estado, licitações e sanções na DNCP e grupo econômico (GLEIF). O dígito do RUC é conferido.
- Bolívia, NIT: grupo econômico e endereço na GLEIF, só para as empresas com LEI, e o link da consulta do SEPREC. A Bolívia não tem base aberta que o navegador possa ler.
- O mapa da escolha do país ganhou os três, e o glossário, os termos deles.
- `tools/empresas-uy.cjs` e `tools/empresas-py.cjs` geram `dados/uy/` e `dados/py/`, na tarefa semanal Dados públicos. Registros de pessoas físicas ficam fora.

## [0.38.0] - 2027-01-01

### Corrigido
- Dados públicos: na virada do ano, a tarefa semanal apagaria 2023 e, nas operadoras de saúde, também o último trimestre de 2026, porque as demonstrações de 2026 só saem a partir de março. Até maio a leitura volta um ano a mais, e cada empresa fica com os seus 3 anos mais novos (`tools/anos.cjs`).
- Dados públicos: a tarefa semanal tenta de novo quando o servidor responde com erro (HTTP 429 e 5xx) ou o IF.data devolve uma página em HTML. Com o cadastro da SUSEP fora do ar, valem as entidades já gravadas. Em 28/12/2026 a tarefa falhou por isso.
- Busca do CNPJ: quando a BrasilAPI não tem a empresa, a busca segue na Minha Receita e na OpenCNPJ. Um CNPJ recente pode faltar numa base e estar em outra.
- Dados buscados: um grupo de dados criado depois da escolha guardada aparece marcado. Quem tinha desmarcado sanções, dados financeiros, inscrições, grupo econômico ou diários antes desta versão precisa desmarcar de novo, uma vez.
- Abrir uma lista salva usa os grupos dela sem mudar a escolha geral, que volta com Nova lista.
- Resumo da lista: a insígnia de ativas não aparece com zero.
- Baixar: a descrição do Excel vale para todos os países.
- Densidade confortável: a página abre já no tamanho escolhido.

### Mudado
- Grin 3.39. `tools/atualizar-grin.cjs` copia também o verificador de tom.

## [0.37.1] - 2026-12-23

### Corrigido
- Barra lateral: a troca de tela não repete mais a entrada dos nomes dos itens. O menu é redesenhado no lugar, como no Laika e no Vezen, e com a barra recolhida as dicas dos itens ficam.
- Limpar cache: perfis salvos do LinkedIn contam como pessoas, não como empresas.
- Salvar um perfil do LinkedIn mostra "Pessoa salva."
- Resumo da lista: "1 ativa" e "1 encerrada", no singular.
- Pessoas salvas: o título e o nome lido pelo leitor de tela são "Pessoas salvas" (antes, "Empresas salvas").
- Glossário, Central de Deudores: a situação vai de 1 a 6, como no cartão.
- Ajuda › Extensão do LinkedIn: o selo citado tem a versão ("Extensão 0.3.1 instalada"), como na tela.
- Ajuda: linha da versão sob o título (Webb e Grin), como no Canis e no Laika.
- A descrição da página e do pacote não chama o Webb de scraper.
- `tools/situacao-cvm.cjs` e `tools/listas-sat-mx.cjs` mudam a data de atualização só quando os dados mudam, como as outras fontes; antes, toda tarefa semanal gravava a data nova.
- Saiu código sem uso (a assinatura antiga e duas ações de baixar salvos) e um espaçamento fixo em px em Ajuda › Sobre, igual ao do `.row` do Grin.
- Documentação alinhada ao código: rotas, nomes de funções, abas Empresa e Lista, grupos de dados, formato dos salvos, busca que não tenta as reservas depois de um 404 e o bloco de segmentos (`AGENTS.md`); IF.data, sanções, lista 69-B e tabela do plano (`docs/fontes-de-dados.md`).
- Ajuda › Extensão: para ver a versão nova da extensão basta recarregar a página; sai a indicação de Limpar cache, que apaga também os itens salvos. A atualização manual dos dados públicos leva uns 4 minutos (as últimas rodadas levaram de 3,4 a 3,8), não 2.

## [0.37.0] - 2026-12-20

### Adicionado
- **Células marcadas como numa planilha** na tabela da lista de CNPJs e nas demonstrações financeiras da ficha (CVM, ANS e SUSEP): um clique marca uma célula, arrastar ou Shift+clique marca um retângulo e o título marca a coluna inteira. Ctrl+C copia para o Excel, com os valores em reais, sem arredondar. Numa coluna de números, aparecem a soma e a média. O botão direito abre um menu com a cópia e, na lista, Abrir ficha; o clique duplo e Enter também abrem a ficha.

### Mudado
- Grin 3.35. Com a ficha aberta, os avisos aparecem por cima dela; antes, ficavam atrás.
- Na lista, as colunas de valores e contagens ficam alinhadas à direita.

### Corrigido
- Com a GLEIF fora do ar, a ficha aberta repetia sem parar a busca do site, das inscrições, dos diários e do grupo. Agora o cartão mostra o erro e o botão Tentar de novo.

## [0.36.0] - 2026-12-18

### Mudado
- **Grin 3.28.** Ajuda deixa de ser um painel e vira uma página (`#/ajuda`), último item do rodapé da barra lateral, depois de Aparência. Texto de documentação com o índice à esquerda: visão geral, APIs › Empresas, Scraper, Dork Builder, Salvos, Dados públicos, Extensão do LinkedIn, Glossário e Sobre (versão, autor, Grin, Código e documentação, Limpar cache). Dados públicos, Extensão do LinkedIn e Glossário continuam como páginas próprias, com a trilha de volta para Ajuda.

## [0.35.2] - 2026-12-18

### Mudado
- Bloco de segmentos igual, letra por letra, ao do Laika e ao `codigo/src/lib/segmentos.js` do Canis (ganha a equivalência das categorias antigas e a linha que entrega as tabelas no Node), para que mudar num e colar nos outros funcione.

## [0.35.1] - 2026-12-18

### Mudado
- Os segmentos ficam num bloco próprio do `index.html` (`<script id="segmentos">`), só com dados e com as instruções de como mudar no começo, igual ao do Laika e do Canis. README: seção Segmentos. Os testes conferem que toda linha das tabelas aponta para um segmento que existe.

## [0.35.0] - 2026-12-17

### Adicionado
- **Segmento e subsegmento** da empresa, nos 20 segmentos oficiais da família do Canis, numa cópia própria do Webb: pela CNAE principal (o prefixo mais longo da tabela); nos órgãos públicos, também pela natureza jurídica e pelo nome do órgão. Na Identificação da ficha do CNPJ, nas colunas da lista, no Excel e no JSON. A tabela de CNAEs da ficha não muda.
- Colômbia: segmento e subsegmento pela CIIU da atividade principal do RUES, no registro mercantil e no Excel.
- Glossário: Segmento.
- Empresas e listas salvas antes desta versão ganham o segmento ao abrir, pela resposta guardada da Receita.

## [0.34.3] - 2026-12-15

### Corrigido
- Todos os downloads da atualização dos dados públicos (CVM, ANS, SUSEP, Banco Central, CGU, Chile, México, Peru) tentam de novo até 4 vezes quando o servidor fecha a conexão ou não responde (`tools/rede.cjs`).

## [0.34.2] - 2026-12-15

### Corrigido
- Atualização semanal dos dados públicos: o download das demonstrações da ANS tenta de novo até 4 vezes quando o servidor fecha a conexão.

## [0.34.1] - 2026-12-14

### Alterado
- **Grin 3.26**: botões e campos `.sm` com a altura padrão da densidade (32 px na compacta), tabela com `position: relative` na área de rolagem, gaveta da barra lateral fechada sem a faixa na borda no celular, título da página sem reticências e contorno de foco só no botão dentro do campo.
- **Lista:** o estado da busca (Buscando, Concluído) muda com o movimento de valor do Grin (`Grin.updateValue`).

## [0.34.0] - 2026-12-14

### Alterado
- **Grin 3.25**, a mesma versão do Vezen e do Laika. A trilha acima do título não muda mais a posição do título.
- **Troca de tela pelo Grin** (`Grin.swapView` e `.view-swap`): sai a transição própria de 450 ms; o conteúdo entra em `--dur-slow` (320 ms) e o cabeçalho fica no lugar. Trocar país entra pela esquerda.
- **Campo de documento** (CNPJ, CUIT, NIT, RUT, RFC, RUC e perfil do LinkedIn) como no Vezen e no Grin: o botão de busca é um ícone dentro do campo, com spinner durante a busca; o campo deixa a fonte mono.
- **Ajuda:** Código e documentação antes de Limpar cache; Limpar cache sem a segunda linha.
- **Barra lateral:** o grupo dos salvos se chama Salvo, como no Vezen.
- **Textos:** descrições de tela sem explicar a fonte nem o método (APIs, CNPJ, CUIT, NIT, RUT, RFC, RUC, LinkedIn, Glossário); "Buscas do Google"; mensagens de campo sem imperativo ("CNPJ com 14 dígitos."); "Sem CNPJs.", "Sem arquivo", "Sem dorks", "Padrón do Peru não gerado.", "Atualização manual"; sem "sua conta"; Salvo mostra só a contagem.
- **Scraper > LinkedIn:** a tela fica com o endereço, uma linha sobre o ícone do Webb e a área do PDF; a explicação do perfil aberto e do PDF passa para Ajuda > Extensão do LinkedIn.

### Corrigido
- O aviso ao salvar apontava para "APIs > Listas salvas", que não existe; agora diz só "Lista salva." ou "Empresa salva.".
- `npm test` quebrava desde a 0.33.0 (o motor lia `Grin.version` no Node).

### Adicionado
- `tools/check-tone.cjs`, o verificador de tom do Grin 3.25, no `npm test`.

## [0.33.0] - 2026-12-13

### Alterado
- **Limpar cache apaga tudo** o que o Webb guardou neste navegador, inclusive as empresas e listas salvas, com confirmação quando há salvos. Grin 3.24, a mesma versão do Vezen e do Laika.

## [0.32.1] - 2026-12-10
### Adicionado
- PDF do perfil: a descrição de cada cargo, fechada embaixo do cargo na Experiência (abre ao clicar) e na coluna Descrição do Excel.
### Corrigido
- Excel do perfil lido do PDF: a fonte diz PDF do perfil.

## [0.32.0] - 2026-12-10
### Adicionado
- Scraper > LinkedIn: PDF do perfil. No LinkedIn, Mais > Salvar em PDF; o arquivo solto na área nova abre a mesma ficha, com contato, cargos com datas e local, formação com curso, principais aptidões, idiomas e certificações. Funciona sem a extensão e lê o arquivo neste navegador, sem enviar.
- Prêmios da coluna Honors-Awards do PDF em Outros dados.

## [0.31.3] - 2026-12-09
### Alterado
- README: a tabela de dados públicos inclui Chile (`dados/cl/`) e México (`dados/mx/`), os comandos à mão incluem os dois e a lista de documentos inclui o RUC; a tarefa semanal não diz mais "três fontes".
- `docs/fontes-de-dados.md`: a extensão de navegador aparece como permitida e o botão nos favoritos como recusado, como decidido em 05/12/2026.

## [0.31.2] - 2026-12-09
### Alterado
- Janelinha do termo do glossário: borde mais marcado, sombra maior e uma seta que aponta para o termo, para separar do cartão embaixo (continua o popover do Grin).
### Corrigido
- A janelinha do termo sumia quando a ficha terminava de carregar o grupo ou os diários; agora reabre no mesmo termo.
- Esc com a janelinha do termo aberta na ficha fecha só a janelinha, não a ficha.

## [0.31.1] - 2026-12-09
### Corrigido
- Glossário: o termo fica sublinhado uma vez por cartão, não em cada linha de uma lista (o CNPJ se repetia no grupo econômico).

## [0.31.0] - 2026-12-09
### Adicionado
- Ajuda > Glossário: siglas e termos do Webb (órgãos e fontes, cadastros, demonstrações, situação e sanções, busca), com busca e índice de letras do Grin.
- No texto das telas e da ficha, o primeiro termo do glossário em cada bloco fica sublinhado e abre a definição, com o link Ver no glossário.

## [0.30.3] - 2026-12-09
### Alterado
- Ficha do CNPJ: sai a nota embaixo de Situação geral; fica só o rótulo.

## [0.30.2] - 2026-12-09
### Alterado
- Ficha do CNPJ: sai o botão "?" da Situação geral; no lugar, uma nota curta embaixo do rótulo: "A mais grave entre Receita, nome e CVM".

## [0.30.1] - 2026-12-09
### Alterado
- Ficha do CNPJ: "Situação" passa a "Situação geral", com o botão "?" que explica que ela junta a Receita, a situação especial, o nome e a CVM e mostra a mais grave, e o que quer dizer cada cor. Na lista e no Excel da lista, a coluna também se chama Situação geral.

## [0.30.0] - 2026-12-09
### Alterado
- A ficha de uma empresa (CNPJ e outros países) abre numa janela grande no centro da tela (diálogo largo do Grin, 880 px, com a altura da tela), em vez da gaveta lateral.

## [0.29.1] - 2026-12-08
### Alterado
- Peru: o padrón sai da branch main e vai para a branch `padron-pe`, comprimido (de 104 MB para 31 MB) e sem histórico: cada atualização substitui a anterior, e o repositório não cresce. O Webb lê os blocos de lá e descompacta no navegador.
- A tarefa Padrón do Peru roda sozinha no dia 1 de cada mês (e à mão pelo botão Atualizar padrón). A tela do RUC marca Desatualizado com mais de 40 dias.

## [0.29.0] - 2026-12-08
### Adicionado
- APIs > Empresas > Peru > RUC: razão social, estado, condição do domicílio fiscal, departamento e endereço das empresas, pelo padrón reducido de RUC da SUNAT (cerca de 1 milhão de empresas sem baixa), com o dígito do RUC conferido.
- A tela do RUC mostra a data do padrón (marca Desatualizado com mais de 7 dias) e o botão Atualizar padrón, que abre a tarefa manual Padrón do Peru no GitHub. O padrón não entra na atualização semanal.
- `tools/padron-pe.cjs` gera `dados/pe/`; `.github/workflows/padron-pe.yml` roda só à mão. A Ajuda > Dados públicos mostra o arquivo novo.

## [0.28.0] - 2026-12-08
### Adicionado
- CNPJ, Dados financeiros: seguradoras, resseguradoras, previdência aberta e capitalização com o balanço e o resultado do SES da SUSEP (3 anos e o último mês), o mercado e o código FIP. Também no Excel de uma empresa.
- `tools/demonstracoes-susep.cjs` gera `dados/susep/` e entra na tarefa semanal Dados públicos. A Ajuda > Dados públicos mostra o arquivo novo.

## [0.27.0] - 2026-12-08
### Adicionado
- CNPJ, Dados financeiros: operadoras de planos de saúde com as demonstrações contábeis da ANS (balanço e receitas e despesas, 3 anos e o último trimestre), a modalidade e o registro na ANS. Também no Excel de uma empresa.
- `tools/demonstracoes-ans.cjs` gera `dados/ans/` e entra na tarefa semanal Dados públicos. A Ajuda > Dados públicos mostra o arquivo novo.
### Corrigido
- Demonstrações: valores muito pequenos aparecem como 0,0, não como -0,0.

## [0.26.0] - 2026-12-08
### Adicionado
- CNPJ, Dados financeiros: demonstrações completas das companhias abertas (balanço, DRE e fluxo de caixa, até o terceiro nível de conta), dos 3 últimos anos (DFP) e do último trimestre (ITR, acumulado no ano), em abas, com o link do documento na CVM em cada coluna. Consolidadas quando existem; senão, individuais.
- Número de empregados do último Formulário de Referência da CVM, com os em liderança.
- Excel de uma empresa: abas Balanço, DRE e Fluxo de caixa. Lista: coluna Empregados.
- `tools/demonstracoes-cvm.cjs` gera `dados/cvm/` (blocos pelos dois primeiros dígitos do CNPJ; o navegador baixa só o da empresa) e entra na tarefa semanal Dados públicos. A Ajuda > Dados públicos mostra o arquivo novo.

## [0.25.1] - 2026-12-06
### Alterado
- CNPJ: a aba "Um CNPJ" passa a se chamar "Empresa".
- Lista de CNPJs: andamento, resumo e ações numa linha só acima da tabela (andamento e resumo à esquerda, ações à direita), sem o espaço vazio que sobrava entre as abas e a lista. O resumo mostra só as situações que aparecem (sem "0 com restrição", "0 encerradas").

## [0.25.0] - 2026-12-06
### Alterado
- Página inicial no formato tela de opções do Grin 3.23: título e cards no centro da tela, cada card inteiro clicável, com ícone grande, nome e uma linha curta. Nenhum card vem destacado.

## [0.24.2] - 2026-12-06
### Alterado
- Grin 3.22: Limpar cache avisa a ferramenta antes de recarregar (evento para dados de exemplo). O Webb não tem dados de exemplo.

## [0.24.1] - 2026-12-06
### Corrigido
- Grin 3.21: os cards da página inicial não tremem mais ao passar o mouse, e o logo da barra lateral reage ao mouse como um link.

## [0.24.0] - 2026-12-06
### Adicionado
- Página inicial (`#/inicio`), aberta pelo logo da barra lateral e ao entrar: visão geral das opções da barra em cards clicáveis, na ordem da escada de busca (APIs, Scraper, Crawler em breve e desabilitado, Dork Builder).

## [0.23.2] - 2026-12-06
### Adicionado
- `docs/fontes-de-dados.md` e `AGENTS.md`: o que falta testar e fazer na extensão do LinkedIn, para a próxima sessão.

## [0.23.1] - 2026-12-06
### Corrigido
- Extensão 0.3.1: no Safari, o clique no ícone com o perfil aberto marcava erro ("!") sem dizer o motivo. A aba do Webb passa a ser achada filtrando todas as abas (o Safari não aceita a lista de endereços no `tabs.query`), e qualquer falha aparece no Webb e no texto do ícone, com a etapa que falhou.

## [0.23.0] - 2026-12-06
### Alterado
- Grin 3.15 → 3.20: barras de rolagem finas, em cinza de baixo contraste e sem trilho; Limpar cache passa a ser o do Grin (`data-clear-cache`, ícone `brush-cleaning`), no lugar do código próprio do Webb; diálogos e gavetas com movimento ao fechar quando fechados pelo Grin.

## [0.22.1] - 2026-12-05
### Adicionado
- Scraper > LinkedIn e a Ajuda mostram se a extensão instalada é velha e oferecem a nova para baixar ("Baixar extensão 0.3.0"); em dia, "Baixar de novo". A Ajuda explica como trocar a versão no Chrome, Arc, Edge, Brave e Safari. `EXT_ATUAL` no Webb, conferido com o manifest pelo teste.

## [0.22.0] - 2026-12-05
### Adicionado
- Extensão 0.3.0: com o perfil aberto no LinkedIn, um clique no ícone do Webb na barra do navegador lê o que a página mostra (cargos anteriores com datas, formação com curso, aptidões, certificações, idiomas e, com a janela Informações de contato aberta, o contato), junta a página pública (posts) e abre a ficha em Scraper > LinkedIn.
### Removido
- "Usar minha sessão do LinkedIn": o LinkedIn recusa (403) os pedidos com a sessão feitos pela extensão, e contornar essa proteção não será feito. Permissão cookies retirada.

## [0.21.2] - 2026-12-05
### Corrigido
- Extensão 0.1.3: a página pública falhava no Safari ("Load failed") porque o endereço com barra final faz o LinkedIn redirecionar; vai sem a barra.

## [0.21.1] - 2026-12-05
### Corrigido
- Barra lateral com os espaços do Grin, iguais aos do Canis: os itens ficavam dentro de um bloco que anulava o espaço entre eles e as margens do título Salvos.
### Alterado
- Limpar cache com ícone de vassoura.

## [0.21.0] - 2026-12-05
### Alterado
- Barra lateral: os salvos saem de baixo de APIs e de Scraper e vão para um grupo próprio no fim, com o título Salvos (como Gestão no Canis): Pessoas, Empresas e Listas. "Perfis salvos" passa a se chamar Pessoas salvas.

## [0.20.4] - 2026-12-05
### Alterado
- Ajuda: "Carregar versão nova" passa a se chamar "Limpar cache", e o aviso ao terminar diz "Cache limpo."

## [0.20.3] - 2026-12-05
### Adicionado
- Ajuda > Carregar versão nova: apaga o que a página pode apagar do cache e recarrega com um endereço que o navegador não tem guardado (o Safari segurava a versão velha). Os salvos e as preferências ficam.

## [0.20.2] - 2026-12-05
### Alterado
- Extensão 0.1.2: os erros dizem o motivo técnico (mensagem do navegador e código de cada resposta do LinkedIn), para achar por que a primeira busca do dono do produto falhou na página pública e com a sessão.

## [0.20.1] - 2026-12-05
### Adicionado
- Extensão Webb · LinkedIn 0.1.1 no Safari: o código usa `browser.*` quando existe (Safari) e `chrome.*` no resto. Ajuda > Extensão do LinkedIn com os passos do Safari (extensão temporária).

## [0.20.0] - 2026-12-05
### Adicionado
- Scraper > LinkedIn: cola-se o endereço de um perfil e a ficha traz cargo e empresa atuais, contato, último post e posts recentes, experiência, formação, sobre, seguidores, idiomas, aptidões e certificações. Salvar, baixar em Excel ou JSON e Perfis salvos, embaixo de Scraper.
- Extensão Webb · LinkedIn (`extensao/`, versão 0.1.0): lê o perfil sem abrir o LinkedIn. Sem sessão, a página pública; com "Usar minha sessão do LinkedIn" ligado, o perfil completo e o contato. `tools/empacotar-extensao.cjs` gera o `assets/webb-linkedin.zip`.
- Ajuda > Extensão do LinkedIn: o que faz, como instalar e o que acessa.
### Alterado
- Scraper deixa de ser "Em breve" na barra.

## [0.19.3] - 2026-12-05
### Alterado
- `AGENTS.md`: a ordem do que falta acompanha o plano (PGFN, trabalho escravo e IBAMA como secundários).

## [0.19.2] - 2026-12-05
### Alterado
- `docs/fontes-de-dados.md`: dívida ativa (PGFN), trabalho escravo e embargos do IBAMA passam para "Secundário, para depois".

## [0.19.1] - 2026-12-05
### Adicionado
- `docs/fontes-de-dados.md`: o estado do LinkedIn (o que foi tentado, recusado e descoberto) para a próxima sessão.

## [0.19.0] - 2026-12-05
### Mudado
- A seção Scraper passa a se chamar **APIs**, porque é isso que ela usa. Dentro dela, a pessoa escolhe a finalidade (hoje, Empresas), depois o país e o documento. Os endereços antigos continuam abrindo.
- A barra lateral segue a escada de busca: APIs, Scraper (em breve), Crawler (em breve) e Dork Builder. Empresas salvas e Listas salvas ficam embaixo de APIs.
### Removido
- LinkedIn da tela de fontes: não há API aberta. O caminho será conversado.

## [0.18.1] - 2026-12-05
### Adicionado
- `docs/fontes-de-dados.md`: o que falta fazer, em ordem, e as outras pendências.

## [0.18.0] - 2026-12-05
### Adicionado
- Chile, fonte RUT: cadastro, porte pelas vendas (faixa em UF) e pelos trabalhadores, atividade e região, pela nómina de empresas do SII, sem chave.
- México, fonte RFC: situação nas listas públicas do SAT (69-B, operações simuladas; 69, créditos fiscais e não localizados), sem chave.
- Os dois arquivos entram na tarefa semanal e na Ajuda > Dados públicos.

## [0.17.0] - 2026-12-05
### Adicionado
- Cartão Sanções: CEIS, CNEP, CEPIM e acordos de leniência da CGU, com o órgão, o período e se o impedimento ainda vale; selo e colunas na lista e no Excel. Os cadastros vêm dos arquivos de download livre do Portal da Transparência, sem chave, atualizados pela tarefa semanal.
- Ajuda > Dados públicos mostra também a data das sanções.

## [0.16.0] - 2026-12-05
### Adicionado
- Colômbia, fonte NIT: registro mercantil (RUES), receita das demonstrações entregues à Supersociedades, consolidada e separada em colunas próprias, e contratos públicos (SECOP II), pelos dados abertos do governo da Colômbia. Salvar em Empresas salvas e baixar em Excel ou JSON.
### Mudado
- As fichas de outros países (CUIT, NIT) usam uma estrutura comum: a mesma tela de busca, a gaveta, salvar e baixar.

## [0.15.0] - 2026-12-05
### Adicionado
- Argentina, fonte CUIT: dívida da empresa em cada banco e financeira, com a situação de crédito de 1 a 6, 24 meses de histórico e cheques recusados (Banco Central da Argentina, Central de Deudores). O rótulo da empresa é a situação da maior parte da dívida, com o aviso das dívidas em situação pior. Salvar em Empresas salvas e baixar em Excel ou JSON.

## [0.14.0] - 2026-12-05
### Adicionado
- Scraper começa pelo país da empresa, como no Vezen: lista de países e mapa das Américas; depois, o país num cartão com Trocar país e as fontes dele. Brasil tem o CNPJ; Argentina, Chile, Colômbia, México e Peru aparecem com as fontes em preparação.

## [0.13.0] - 2026-12-05
### Adicionado
- Cartão Grupo econômico (GLEIF): código LEI, empresa mãe direta e final e filhas diretas; o nome de uma empresa brasileira do grupo abre a ficha dela. Código LEI, mãe final e número de filhas no Excel.
### Mudado
- Grin 3.15, a mesma versão do Vezen. Pela regra nova do Grin, o ícone de proibição fica só para bloqueio: “Não encontrado” passa a usar o ícone de busca.

## [0.12.1] - 2026-12-05
### Corrigido
- A 0.12.0 não abria: um comentário cortou uma linha do código. O teste agora confere a sintaxe de todos os blocos da página.

## [0.12.0] - 2026-12-05
### Adicionado
- Cartão Diários oficiais municipais: os diários que citam o CNPJ (Querido Diário), do mais novo para o mais velho, com o trecho e o PDF; contagem no Excel.

## [0.11.0] - 2026-12-05
### Adicionado
- OpenCNPJ como terceira base de reserva do CNPJ.
- Site da empresa na ficha, pelo domínio do e-mail (CNPJá), com a confirmação do dono no Registro.br; Montar dorks já leva o site.
- Cartão Inscrições estaduais (CNPJ.ws), com a UF e se está ativa.
- Site e inscrições ativas no Excel da ficha.
### Mudado
- Dados financeiros logo depois da situação, na ficha.

## [0.10.1] - 2026-12-05
### Adicionado
- Ajuda > Dados públicos e atualização: a data de cada arquivo de dados, como funciona a atualização automática e o passo a passo para atualizar à mão, pelo GitHub ou no computador.

## [0.10.0] - 2026-12-05
### Adicionado
- Dados financeiros: a receita líquida por ano das companhias abertas (CVM) e dos bancos (Banco Central), com a fonte, a data e o link do documento, na ficha, na lista e no Excel. Empresa fechada sem dado aberto indica a busca pelos dorks.
- Tarefa do GitHub **Dados públicos**: atualiza toda segunda a receita da CVM, a dos bancos e a situação na CVM, sem depender de ninguém. O README explica como rodar à mão, pelo GitHub ou no computador.
### Corrigido
- Dork Builder: a situação que a Receita põe no nome (“EM RECUPERACAO JUDICIAL”, “MASSA FALIDA”) não vira mais um nome de busca.

## [0.9.2] - 2026-12-05
### Mudado
- Plano de fontes: o Webb não consulta o Vezen (as ferramentas são independentes) e aplica o mesmo método com arquivos próprios; empresa fechada sem dado aberto indica a busca pelos dorks; nenhuma fonte descartada.

## [0.9.1] - 2026-12-05
### Adicionado
- `docs/fontes-de-dados.md`: pesquisa de APIs e bases abertas de dados de empresas (Brasil, América Latina e global), com o teste de cada uma (resposta, chave, leitura pelo navegador) e o plano de integração em ordem.

## [0.9.0] - 2026-12-05
### Mudado
- Os salvos saíram da tela de busca: ficam em Empresas salvas e Listas salvas, subitens do Scraper na barra lateral, com a contagem.
- Aba Lista: duas abas, Arquivo e Digitar, uma entrada por vez, sem cartão nem título.

## [0.8.0] - 2026-12-05
### Mudado
- Aba Lista no desenho das Listas do Vezen: com listas salvas, mostra as salvas e o botão Nova lista; a importação é um cartão só, com o arquivo e os CNPJs colados lado a lado e a busca no rodapé.
- Um botão Baixar, com menu de Excel ou JSON, no lugar dos dois botões, na ficha, na lista e nas listas salvas.
- Dados buscados: ícone de filtro e a opção Todos.
### Adicionado
- Fonte de cada área da ficha, com link (Receita Federal pela base consultada; na situação, também a CVM).
- Endereço com link para o Google Maps.

## [0.7.1] - 2026-12-05
### Mudado
- A escolha dos dados buscados saiu da tela: fica numa janelinha aberta por um botão só com ícone, ao lado de Buscar.

## [0.7.0] - 2026-12-05
### Adicionado
- Dados: caixas para escolher os grupos de dados (situação, identificação, endereço, contato, Simples e MEI, regime tributário, atividades, sócios), todos marcados por padrão. Valem para a ficha, as colunas da lista e o Excel, e podem mudar depois da busca. A busca não fica mais rápida: a base devolve a ficha inteira numa consulta só.
- Lista: CNPJ que não existe na Receita aparece como “Não encontrado”, em cinza, separado dos erros, e não entra em “Tentar os erros de novo”.

## [0.6.0] - 2026-12-05
### Mudado
- A ficha de um CNPJ abre numa gaveta (painel lateral do Grin) por cima da tela, da busca, de uma linha da lista ou de uma empresa salva; nada se acumula embaixo do buscador.
- Lista: arquivo e CNPJs colados lado a lado, em duas colunas.
### Corrigido
- O rótulo da situação é o que decide a cor: uma empresa baixada que ainda tem “recuperação judicial” na Receita aparecia em vermelho com o rótulo “Recuperação judicial”; agora diz “Baixada”.
- Motivo e situação especial com acento e sem caixa alta.

## [0.5.1] - 2026-12-05
### Corrigido
- Situação escrita com acento quando vem da Receita ou do nome ("Recuperação judicial", não "Recuperacao judicial").

## [0.5.0] - 2026-12-05
### Mudado
- Movimento com as durações e curvas do Grin, como no Vezen: troca de tela e de aba com o conteúdo entrando pela direita; a ficha e a lista entram subindo; na busca da lista, a barra anda e só a linha que muda é redesenhada. Quem pede menos animação recebe tudo na hora.
- Lista: sem a coluna Porte (continua na ficha e no Excel), para a tabela caber na janela.
- Sem a tela Salvos: como no Vezen, o que é salvo fica na própria tela do CNPJ, em Empresas salvas (aba Um CNPJ) e Listas salvas (aba Lista).
### Corrigido
- Lista de CNPJs: com a barra de rolagem sempre visível (macOS com mouse), a barra horizontal tapava a linha da tabela. A tabela agora fica num bloco comum, que soma a barra à altura, e a razão social e a atividade quebram a linha, para a tabela caber sem rolagem na maior parte das janelas.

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
