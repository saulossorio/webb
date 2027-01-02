# Fontes de dados de empresas: pesquisa e plano

Pesquisa feita em 05/12/2026 para o Webb (Uruguai em 18/12/2026; Uruguai, Paraguai e Bolívia em 01/01/2027): APIs e bases gratuitas ou abertas sobre empresas, primeiro do Brasil e depois da América Latina. O foco é dado financeiro (receita líquida, DRE, dívida), com outros dados úteis: sanções, contratos públicos, processos, domínio e notícias.

Cada fonte marcada como **testada** foi chamada daqui em 05/12/2026 com CNPJs de companhias abertas (Petrobras, Vale, Banco do Brasil). Nesses testes foram vistos:
- se a fonte responde;
- se o navegador consegue ler a resposta (CORS);
- se pede chave;
- que campos devolve.

O que não foi testado vem das fontes citadas e pode ter mudado.

## Controle de revisão

**Última atualização deste documento: 02/01/2027.** Cada pesquisa tem a data da última conferência na fonte. Ao revisar: abrir a fonte de novo, corrigir o texto e o código, trocar a data aqui e no código, e anotar no `CHANGELOG.md`. Não trocar a data sem ter aberto a fonte.

| Pesquisa | Última conferência | Rever | O que conferir | Onde está |
|---|---|---|---|---|
| APIs e bases do Brasil | 05/12/2026 | 06/2027 | Resposta, leitura pelo navegador, limites e chave | Brasil |
| América Latina e global | 05/12/2026 | 06/2027 | O mesmo | América Latina; Global |
| Uruguai, Paraguai e Bolívia: cadastro | 01/01/2027 | 06/2027 | Arquivos do RUPE, da DNIT e da DNCP; GLEIF; proteção do SEPREC | América Latina; Uruguai |
| LinkedIn: meios de ler um perfil | 05/12/2026; PDF em 10/12/2026 | 06/2027 | Extensão, PDF do perfil, termos de uso | O que falta |
| Serper e People Data Labs: cota grátis, preço e acesso pela página | 01/01/2027 | 04/2027 | Cota e preço no site oficial; leitura das respostas, se o formato mudar | Plano de 01/01/2027 |
| Termos contábeis por país | 02/01/2027 | 01/2028 | Demonstrações do último exercício; México, Paraguai, Bolívia e Uruguai têm poucas lidas | O que falta; `PAISES` no `index.html` |
| Leis de divulgação por país | 02/01/2027 | 01/2028, ou antes se a lei mudar | Texto da lei e endereços do alerta; na Argentina, as resoluções da IGJ mudam todo ano | O que a lei de cada país manda divulgar; `DIVULGACAO` no `index.html` |

## Como ler

- **No navegador**: o `index.html` do Webb lê direto (a resposta traz `Access-Control-Allow-Origin`).
- **Precisa de servidor**: o navegador é bloqueado (sem CORS) ou a fonte é um arquivo grande. Há dois caminhos: gerar um arquivo no repositório com um script (como `tools/situacao-cvm.cjs`, que roda na tarefa semanal) ou criar um servidor pequeno. As duas coisas só com o acordo do dono do produto, e nenhuma automação sem perguntar.
- **Chave grátis**: pede cadastro (e-mail) e uma chave, sem custo. Para usar no navegador, cada pessoa digita a própria chave, que fica guardada no navegador dela.

## Brasil

### Cadastro (CNPJ)

| Fonte | O que traz além do básico | Acesso | Navegador | Situação |
|---|---|---|---|---|
| [BrasilAPI](https://brasilapi.com.br/docs) | Ficha completa, regime tributário por ano | Livre | Sim | Em uso no Webb, testada |
| [Minha Receita](https://minhareceita.org) | Igual à BrasilAPI | Livre | Sim | Em uso (reserva), testada |
| [OpenCNPJ](https://opencnpj.com.br/documentacao/) | Ficha completa; até 30 consultas por segundo | Livre | Sim | Testada |
| [CNPJá aberta](https://cnpja.com/en/api/open) | E-mail da empresa com o **domínio** (pista do site), telefone | Livre, com limite | Sim | Testada |
| [CNPJ.ws pública](https://docs.cnpj.ws/referencia-de-api/api-publica/limitacoes) | **Inscrições estaduais** por UF, com ativa ou não | 3 consultas por minuto | Sim | Testada |
| ReceitaWS | Ficha básica | 3 consultas por minuto | Não | Testada |
| [Receita Federal, base completa](https://dados.gov.br) | Tudo acima, de todas as empresas, mensal | Arquivos de cerca de 7 GB | Precisa de servidor | Não testada (mudou de endereço) |

Todas saem da mesma base mensal da Receita, então trazem os mesmos dados de situação, sócios e atividades. Servem de reserva umas das outras. A CNPJá e a CNPJ.ws somam o domínio e as inscrições estaduais.

### Dados financeiros

| Fonte | O que traz | Acesso | Navegador | Situação |
|---|---|---|---|---|
| Método do Vezen (`tools/receitas-cvm.cjs`) | Receita líquida da DRE (conta 3.01) de cerca de 700 companhias abertas, por ano, com o link do documento na CVM | O Webb pode aplicar o mesmo método, com script e arquivo próprios | Arquivo do Webb: sim | Método testado no Vezen |
| Método do Vezen (`tools/receitas-ifdata.cjs`) | Receita de bancos e financeiras (IF.data do Banco Central) | Idem | Idem | Método testado no Vezen |
| [CVM, DFP e ITR](https://dados.cvm.gov.br/dataset/cia_aberta-doc-dfp) | DRE, balanço e fluxo de caixa completos, anual e trimestral, desde 2010 | Arquivos ZIP | Precisa de servidor | Testada (sem CORS) |
| [CVM, FRE](https://dados.cvm.gov.br/dataset/cia_aberta-doc-fre) | **Número de empregados**, controladores, remuneração, receita por segmento | Arquivos ZIP | Precisa de servidor | Não testada |
| [CVM, FCA](https://dados.cvm.gov.br/dataset/cia_aberta-doc-fca) | Site de RI, auditor, valores mobiliários | Arquivos ZIP | Precisa de servidor | Conjunto confirmado |
| [Banco Central, IF.data](https://dadosabertos.bcb.gov.br/dataset/ifdata---dados-selecionados-de-instituies-financeiras) | DRE e balanço de bancos | API livre | Sim | Testada (CORS sim) |
| [ANS, demonstrações contábeis](https://dadosabertos.ans.gov.br/FTP/PDA/demonstracoes_contabeis/) | Contabilidade trimestral de **todas as operadoras de planos de saúde**, desde 2001; o cadastro de operadoras liga o registro ao CNPJ | Arquivos ZIP e CSV | Precisa de servidor | Testada: arquivos de 2025 |
| [SUSEP, SES](https://www2.susep.gov.br/menuestatistica/SES/balanco.aspx?tipo=seg&id=14) | Prêmios, sinistros e balanço de **seguradoras** | Arquivo ZIP de ~580 MB (BaseCompleta.zip) | Arquivo gerado na tarefa semanal | Testada e integrada na 0.28.0 |
| [SEC, EDGAR](https://www.sec.gov/search-filings/edgar-application-programming-interfaces) | Receita oficial anual (20-F, IFRS) de brasileiras com ações nos EUA | API livre, pede identificação | Precisa de servidor | Testada: Petrobras, US$ 91,4 bi em 2024 |
| [brapi](https://brapi.dev/pricing) | Cotações da B3; balanço e DRE só nos planos pagos | Chave grátis, 15 mil consultas por mês | Sim | Não testada |

**Empresas fechadas (Ltda. e S.A. fechada) não têm base aberta de demonstrações.** As S.A. fechadas maiores publicam o balanço em jornal ou diário oficial. Para essas sobram os dorks, o Querido Diário e o arquivo do site da empresa (ver Outros dados). Quando a empresa for fechada e a pessoa quiser o dado financeiro, o Webb indica a busca direta pelos dorks, com o atalho para a Busca avançada.

### Riscos, sanções e dívidas

| Fonte | O que traz | Acesso | Navegador | Situação |
|---|---|---|---|---|
| [Portal da Transparência](https://portaldatransparencia.gov.br/api-de-dados) | Consulta `pessoa-juridica?cnpj=` que responde de uma vez se a empresa está no CEIS, no CNEP, no CEPIM ou no CEAF, se tem contratos e convênios federais e se tem renúncia fiscal. Mais: `ceis`, `cnep`, `acordos-leniencia`, `contratos/cpf-cnpj` | Chave grátis por e-mail; de 90 a 400 consultas por minuto, conforme a fonte | Sim | Testada (pede chave; CORS sim) |
| [PGFN, dívida ativa da União](https://dadosabertos.pgfn.gov.br/) | **Dívidas com a União, o FGTS e a Previdência por CNPJ**, com valor e situação (parcelada, garantida, suspensa) | Arquivos trimestrais (último: 3º tri de 2026) | Precisa de servidor | Testada |
| [Lista de trabalho escravo (MTE)](https://dados.gov.br/dados/conjuntos-dados/trabalho-analogo-ao-de-escravo) | Empregadores autuados, com CNPJ | CSV semestral | Precisa de servidor | Não testada |
| [IBAMA](https://dadosabertos.ibama.gov.br/dataset/fiscalizacao-termo-de-embargo) | Autos de infração e embargos ambientais, com CNPJ sem máscara | CSV, JSON; embargos diários | Precisa de servidor | Testada (catálogo) |
| [TCU, consulta consolidada](https://portal.tcu.gov.br/carta-de-servicos/certidoes/consulta-consolidada-de-pessoa-juridica) | Licitantes inidôneos, CNJ (improbidade) e CEIS/CNEP numa certidão | Página do TCU | Não | Endereço da API não respondeu |
| [DataJud (CNJ)](https://datajud-wiki.cnj.jus.br/) | Processos judiciais, **sem busca por CNPJ ou nome da parte** (proteção de dados) | Chave pública | — | Não serve para achar recuperação judicial |
| Escavador, Judit | Processos por CNPJ, incluindo recuperação judicial e falência | **Pagas** ([Judit](https://judit.io/planos-api/) a partir de R$ 0,50 por consulta) | — | Não testadas |

Recuperação judicial: hoje o Webb junta a Receita, o nome e a CVM. Para empresas fechadas que não trazem isso no nome, só uma base de processos paga resolve.

### Contratos públicos

| Fonte | O que traz | Acesso | Navegador | Situação |
|---|---|---|---|---|
| [Compras.gov.br, dados abertos](https://dadosabertos.compras.gov.br/swagger-ui/index.html) | Ficha de fornecedor do SICAF por CNPJ; contratos e itens por fornecedor (`niFornecedor`) | Livre | Não (bloqueia CORS) | Testada: Petrobras no SICAF |
| [PNCP](https://pncp.gov.br/api/consulta/swagger-ui/index.html) | Contratações de todos os entes (Lei 14.133) | Livre | Sim | Testada; **não filtra por fornecedor**, só por órgão e data |
| Portal da Transparência, `contratos/cpf-cnpj` | Contratos federais da empresa | Chave grátis | Sim | Ver acima |

### Outros dados úteis

| Fonte | Para quê | Acesso | Navegador | Situação |
|---|---|---|---|---|
| [Registro.br, RDAP](https://rdap.registro.br) | Dado um domínio `.br`, confirma o **CNPJ dono** e quantos domínios a empresa tem (Petrobras: 63). Serve para validar o site de RI antes de montar dorks | Livre | Sim | Testada; não lista os domínios |
| [Internet Archive, CDX](https://github.com/internetarchive/wayback/blob/master/wayback-cdx-server/README.md) | **Lista exata de todos os PDFs guardados de um domínio** (por exemplo, todos os PDFs de `ri.empresa.com.br`). É o que os dorks prometem e não entregam | Livre | Não (precisa de servidor) | Testada: PDFs da Petrobras |
| [Common Crawl, índice](https://index.commoncrawl.org/) | Igual, a partir do rastreamento aberto da web | Livre | Sim | Testada; instável (erros 502 e 504) |
| [Querido Diário](https://api.queridodiario.org.br/docs) | Busca de nome ou CNPJ nos **diários oficiais municipais**, onde saem balanços, contratos e licitações | Livre | Sim | Testada; cobre parte dos municípios |
| [Google Notícias, RSS](https://news.google.com/rss/search?q=Petrobras&hl=pt-BR&gl=BR&ceid=BR:pt-419) | Notícias recentes da empresa | Livre | Não | Testada |
| [GDELT](https://api.gdeltproject.org/api/v2/doc/doc) | Notícias do mundo, por empresa | Livre, 1 consulta a cada 5 segundos | — | Testada (limite atingido) |
| [IBGE, CNAE](https://servicodados.ibge.gov.br/api/docs/cnae) | Descrição completa da atividade | Livre | Sim | Testada |
| [Banco Central, SGS e PTAX](https://dadosabertos.bcb.gov.br) | Inflação (IPCA) e dólar, para corrigir valores | Livre | Sim | Testada |
| [Wikidata](https://www.wikidata.org) | Site, nomes, às vezes receita e empregados | Livre | Sim | Testada; dados velhos (Petrobras: receita de 2018) e sem o CNPJ |

### Buscadores com API (para rodar os dorks dentro do Webb)

| Serviço | Grátis | Observação |
|---|---|---|
| Google Custom Search | Fechado para novos clientes; acaba em 01/01/2027 ([fonte](https://brave.com/learn/google-api-shutdown/)) | Não usar |
| [Serper](https://serper.dev) | 2.500 buscas, uma vez só | Devolve o resultado do Google, com `site:` e `filetype:` |
| [SerpApi](https://serpapi.com/pricing) | 250 buscas por mês | Idem; não aceita pedidos do navegador (conferido em 01/01/2027) |
| [Brave Search](https://brave.com/search/api/) | US$ 5 de crédito por mês, com cartão | Índice próprio, não o do Google |

Todos precisam de chave, e a chave não pode ficar exposta no código público. Para usar no Webb, cada pessoa digita a sua.

## América Latina

| País | Fonte | O que traz | Acesso | Navegador | Situação |
|---|---|---|---|---|---|
| **Argentina** | [BCRA, Central de Deudores](https://www.bcra.gob.ar/archivos/Catalogo/Content/files/pdf/central-deudores-v1.pdf) | **Dívida da empresa em cada banco**, situação de 1 (normal) a 6, dias de atraso, histórico de 24 meses, cheques recusados | Livre, sem chave | **Sim** | Testada: YPF |
| Argentina | [IGJ](https://datos.jus.gob.ar/dataset/entidades-constituidas-en-la-inspeccion-general-de-justicia-igj) e [Registro Nacional de Sociedades](https://datos.jus.gob.ar/dataset/registro-nacional-de-sociedades) | Sociedades com CUIT, tipo, autoridades, domicílios e balanços apresentados | CSV semestral | Precisa de servidor | Testada (2º semestre de 2026) |
| Argentina | CNV, AIF | Balanços de companhias abertas | Só consulta na página | Não | Sem API aberta |
| **Colômbia** | [RUES](https://www.datos.gov.co/resource/c82u-588k.json) e [Supersociedades](https://www.supersociedades.gov.co/datos-abiertos) em datos.gov.co | Cadastro por NIT e **estado de resultados** das sociedades supervisionadas | Livre (Socrata) | Sim | Testada (já usada no Vezen) |
| Colômbia | [SECOP II](https://www.datos.gov.co/Estad-sticas-Nacionales/SECOP-II-Contratos-Electr-nicos/jbjy-vk9h) | Contratos públicos por NIT do fornecedor | Livre (Socrata) | Sim | Testada |
| **Chile** | [SII, nómina de empresas](https://www.sii.cl/estadisticas/nominas/) | Todas as pessoas jurídicas: região, atividade, **faixa de vendas e trabalhadores** | ZIP anual (49 MB) | Precisa de servidor | Testada (já usada no Vezen) |
| Chile | [CMF](https://api.cmfchile.cl/documentacion/Estado-de-Resultados-de-Bancos.html) | Balanço e estado de resultados de bancos | Chave grátis | Sim | Testada (pede chave) |
| Chile | [Registro de Empresas y Sociedades](https://datos.gob.cl) | Constituições de empresas por ano | CSV | Sim (catálogo) | Testada |
| Chile | [Mercado Público](https://api.mercadopublico.cl) | Licitações e compras públicas | Chave grátis | Sim | Testada (pede chave) |
| **México** | [INEGI, DENUE](https://www.inegi.org.mx/servicios/api_denue.html) | Estabelecimentos por nome: atividade, endereço, **faixa de pessoal ocupado**, site e telefone | Chave grátis | Sim | Testada (pede chave) |
| México | [SAT, lista 69-B](https://efoscheck.mx/lista-69-b) | Empresas que emitem notas de operações simuladas (EFOS) | CSV de 4,5 MB | Precisa de servidor | Testada |
| México | [Compras MX](https://upcp-compranet.buengobierno.gob.mx/) | Contratos públicos com RFC do fornecedor | CSV por ano | Precisa de servidor | Não testada |
| México | BMV, CNBV | Balanços de emissoras e de bancos | XBRL da BMV pago; CNBV só consulta | — | Sem opção grátis boa |
| **Peru** | [SUNAT, padrón reducido](https://www.sunat.gob.pe/descargaPRR/mrc137_padron_reducido.html) | Todos os RUC: razão social, estado, condição (habido), ubigeo | ZIP diário de 396 MB | Precisa de servidor | Testada (atualizado hoje) |
| Peru | [SMV](https://www.smv.gob.pe/SIMV/Default.aspx) | Demonstrações das empresas supervisionadas | Página e datos abiertos | Não | Sem API confirmada |
| Peru | [OECE (SEACE)](https://www.gob.pe/52005-acceder-al-portal-de-contrataciones-abiertas-de-la-compra-publica-ocds) | Contratos públicos (OCDS) | Arquivos e API | — | Não testada |
| **Uruguai** | [RUPE, Registro Único de Proveedores del Estado (ARCE)](https://catalogodatos.gub.uy/dataset/arce-registro-unico-de-proveedores-del-estado-rupe-2026) | Fornecedores do Estado (cerca de 118 mil linhas): RUT, razão social, domicílio fiscal, localidade, departamento e estado (Activo, En ingreso). CSV mensal de 13 MB; a API CKAN (`datastore_search`) filtra pelo RUT | Livre, sem chave | Não (sem CORS): arquivo no repositório | **Em uso desde a 0.39.0**, na tarefa semanal. Testada em 18/12/2026: ANTEL (211003420017), novembro de 2026 |
| Uruguai | [DEI, Directorio de Empresas Industriales (MIEM)](https://catalogodatos.gub.uy/dataset/miem-dei) | Empresas industriais (1.422): RUT, CIIU principal com descrição, nome comercial, endereço, departamento, telefone, e-mail, site e data de registro. A CIIU dá o segmento pela tabela da CNAE (mesmos 4 primeiros dígitos) | CSV de 278 KB | Não (sem CORS): arquivo no repositório | **Em uso desde a 0.39.0**, na tarefa semanal. Testada em 18/12/2026 (registros até 29/07/2026) |
| Uruguai | [Compras estatais (ARCE), OCDS](https://catalogodatos.gub.uy/dataset/arce-datos-historicos-de-compras) | Chamadas e adjudicações desde 2002, com o fornecedor. O [RSS de releases](https://www.comprasestatales.gub.uy/ocds/rss) tem CORS, mas não busca por fornecedor; a busca pelo RUT sai dos ZIP anuais (19 a 33 MB) | Livre | RSS sim; busca por RUT precisa de arquivo | Testada em 18/12/2026 |
| Uruguai | [BCU, ficha da instituição supervisionada](https://www.bcu.gub.uy/Servicios-Financieros-SSF/Paginas/InformacionInstitucion.aspx?nroinst=7200) | Bancos, seguradoras, emissores de valores e outras supervisionadas: razão social, estado, endereço, **acionistas com a participação**, diretoria, fatos relevantes e informação periódica (estados contábeis) | Página HTML por número de instituição | Precisa de servidor | Testada em 18/12/2026: AGOLÁN S.A. (nroinst 7200) |
| Uruguai | [BCU, Central de Riesgos Crediticios](https://www.gub.uy/tramites/consultas-central-riesgos-crediticios) | Categoria de risco de crédito em cada instituição | Login com usuário gub.uy | Não | Sem acesso aberto |
| Uruguai | DGI, consulta de RUT e [certificado único](https://www.gub.uy/direccion-general-impositiva/tematica/certificados) | Razão social e situação tributária | Só páginas com formulário; o [serviço de interoperabilidade (AGESIC)](https://www.gub.uy/agencia-gobierno-electronico-sociedad-informacion-conocimiento/sites/agencia-gobierno-electronico-sociedad-informacion-conocimiento/files/2020-08/Documentacion%20funcional_%20DNIC%20nombre%20ruc.pdf) que devolve a razão social pelo RUT é para órgãos do Estado | Não | Sem API aberta achada |
| Uruguai | [AIN, Registro de Estados Contables](https://www.gub.uy/tramites/registro-estados-contables) | Estados contábeis de todas as sociedades comerciais (Lei 16.060, Decreto 156/016) | Registro público, sem consulta online achada | — | Não testada |
| Uruguai | [UDECO, sanções a empresas](https://catalogodatos.gub.uy/dataset/defensa-del-consumidor-sanciones-a-empresas) | Multas e advertências de defesa do consumidor, 2017 a 2025 | CSV | Não (sem CORS) | Testada em 18/12/2026: o RUT vem em notação científica (2,17795E+11) e só serve a busca pelo nome |
| **Paraguai** | [DNIT, listado de RUC](https://www.dnit.gov.py/web/portal-institucional/listado-de-ruc-con-sus-equivalencias) | Todos os RUC: nome, verificador e situação. As empresas têm RUC começando com 8 | 10 arquivos ZIP, mensais | Não (sem CORS): arquivo no repositório | **Em uso desde a 0.39.0** (177.820 empresas) |
| Paraguai | [DNCP, API v3](https://www.contrataciones.gov.py/datos/api/v3/doc/) | Fornecedores do Estado, licitações e sanções, pelo RUC | Livre, sem chave | Sim | **Em uso desde a 0.39.0** |
| Paraguai | BCP, bancos e seguradoras | Boletins estatísticos | O site recusa a leitura automática (403) | Não | Sem acesso aberto |
| **Bolívia** | [SEPREC, registro de comércio](https://miempresa.seprec.gob.bo/) | Razão social, NIT, matrícula e situação | Consulta no site; a API está atrás da proteção contra robôs (403) | Não | Só o link |
| Bolívia | ASFI, APS e Bolsa Boliviana de Valores | Estados financeiros de bancos, seguradoras e emissores | Páginas e arquivos sem busca pelo NIT | Não | Sem acesso aberto pelo NIT |
| **Equador** | [Supercías](https://appscvsmovil.supercias.gob.ec/ranking/reporte.html) | Ranking com dados financeiros de todas as companhias ativas | CSV, atualizado a cada 24 h | — | Não testada |

## Global

| Fonte | O que traz | Acesso | Navegador | Situação |
|---|---|---|---|---|
| [GLEIF](https://www.gleif.org/en/lei-data/gleif-api) | Código LEI, **empresa mãe e filiais**. Com LEI: 696 empresas no Uruguai, 246 no Paraguai e 53 na Bolívia, buscadas pelo RUT, RUC ou NIT (`registeredAs`) | Livre, sem cadastro | Sim | Testada: Petrobras; ANTEL pelo RUT (18/12/2026) |
| [SEC, EDGAR](https://www.sec.gov/search-filings/edgar-application-programming-interfaces) | Receita oficial de latino-americanas com ADR | Livre | Precisa de servidor | Testada |
| [OpenSanctions](https://www.opensanctions.org/docs/commercial/exemption/) | Sanções e pessoas politicamente expostas, de muitos países | Grátis só para uso não comercial | — | Testada (pede chave) |
| [Banco Mundial, empresas impedidas](https://www.opensanctions.org/datasets/worldbank_debarred/) | Empresas impedidas pelo Banco Mundial e, por acordo, pelo BID | Arquivo | — | Não testada |
| OpenCorporates | Registro de empresas mundial | Grátis só para uso público ou acadêmico | — | Não testada |
| LinkedIn | Empregados e crescimento | Sem API aberta. O Proxycurl fechou em julho de 2025 após ação do LinkedIn ([fonte](https://apiserpent.com/blog/proxycurl-alternative-linkedin-api)); o que sobra é pago (NinjaPear, Coresignal) | — | Pendência já registrada |

## O que falta (em 05/12/2026)

Ordem combinada com o dono do produto: fechar o Brasil antes de outros países.

| Ordem | Item | País | Como | Situação |
|---|---|---|---|---|
| 1 | 13. Balanço, DRE e fluxo de caixa completos (CVM, DFP e ITR) e número de empregados (CVM, FRE) | Brasil | Arquivos na tarefa semanal (`tools/demonstracoes-cvm.cjs`) | Feito na 0.26.0 |
| 2 | 14. Demonstrações de operadoras de saúde (ANS) e seguradoras (SUSEP) | Brasil | Arquivos na tarefa semanal | Feito: ANS na 0.27.0 (`tools/demonstracoes-ans.cjs`) e SUSEP na 0.28.0 (`tools/demonstracoes-susep.cjs`) |
| 3 | 11. Lista dos PDFs publicados no site da empresa (Internet Archive) | Brasil e todos | Precisa de servidor ou de outra solução: o Internet Archive não aceita leitura pelo navegador | A decidir |
| 4 | 10. Rodar os dorks dentro do Webb com um buscador por API (Serper ou SerpApi) | Todos | Precisa de chave e tem custo | A decidir |
| 5 | 16. Padrón de RUC da SUNAT | Peru | ZIP diário de 396 MB, compilado em blocos como o Chile (`tools/padron-pe.cjs`), só empresas sem baixa | Feito na 0.29.0; desde a 0.29.1, na branch `padron-pe` (gzip, ~30 MB, sem histórico), atualizada no dia 1 de cada mês |
| 6 | 17. Uruguai: RUT no seletor de país, GLEIF pelo RUT, RUPE e DEI em arquivo no repositório, compras da ARCE (proposta na seção Uruguai do Plano) | Uruguai | Pesquisa de 18/12/2026; antes, aprofundar a pesquisa (lista na mesma seção) | Feito na 0.39.0 (01/01/2027), menos as compras da ARCE |

**Secundário, para depois** (decisão do dono do produto em 05/12/2026: dívidas e riscos não são prioridade agora):

| Item | País | Como | Para que serve |
|---|---|---|---|
| 12. Dívida ativa da União, do FGTS e da Previdência por CNPJ (PGFN), com valor e situação | Brasil | Arquivos trimestrais na tarefa semanal, como as sanções | Sinal de problema financeiro antes da recuperação judicial; equivale à Central de Deudores do BCRA da Argentina |
| 15. Trabalho escravo (MTE) e embargos ambientais (IBAMA) | Brasil | Arquivos na tarefa semanal | Riscos legais e de reputação, como as sanções |

Outras pendências:
- **Contratos federais por CNPJ:** só na API do Portal da Transparência (com chave) ou no Compras.gov.br (sem chave, sem CORS: precisa de servidor).
- **Receita dos bancos (Banco Central, IF.data):** o serviço do Banco Central respondeu erro 500 em 05/12/2026; desde 07/12/2026 a tarefa semanal gera `dados/receitas-ifdata.json`. Se o serviço voltar a falhar, o arquivo fica como estava e a tarefa termina sem erro.
- **Listas de CUIT, NIT, RUT, RFC e RUC:** hoje só um documento por vez; a lista existe só para CNPJ.
- **Busca avançada em outros países:** feito na 0.42.0 (`PAISES`); termos revistos na 0.42.1 com a contagem em demonstrações reais (02/01/2027, `pdftotext`):

  | País | Receita na busca | Conferido em | Observação |
  |---|---|---|---|
  | Argentina | ingresos por ventas; ingresos de actividades ordinarias | Molinos, Loma Negra, INVAP, MAV | O balanço é "estado de situación financiera"; o relatório, "memoria y balance". A MAV não usa nenhum dos dois: sai pela busca das demonstrações |
  | Bolívia | ventas netas; ingresos por ventas | SOBOCE, CRE; Cervecería Boliviana (trecho) | A CRE, cooperativa de energia, sai só pela busca das demonstrações |
  | Chile | ingresos de actividades ordinarias; ingresos ordinarios | Cencosud, Sodimac, El Colorado | |
  | Colômbia | ingresos de actividades ordinarias; ingresos operacionales | Juan Valdez, Idear, Grupo Argos, Metro de Medellín, Terminal de Transporte | |
  | México | ventas netas; ingresos totales | Herdez; Bimbo e Chedraui em notícias | O relatório sai como "informe anual" ou "reporte anual". Só uma demonstração lida por inteiro |
  | Paraguai | ventas netas; ingresos operativos | ANDE; Izaguirre Barrail (trecho) | Base pequena: poucas empresas publicam |
  | Peru | ventas netas; ingresos de actividades ordinarias | Aceros Arequipa, Petroperú, Austral, Ferreycorp | |
  | Uruguai | ingresos operativos; ingresos de actividades ordinarias | ANCAP; PAMER, Aluminios del Uruguay, Industria Sulfúrica (trechos) | Arquivos em `bvm.com.uy` |

  "Estados financieros" aparece em todas as demonstrações lidas: é a segunda busca da lista, para quando o termo da receita for outro.
- **LinkedIn (Pessoas).** Objetivo do dono do produto: colar o link de um perfil (primeiro profissionais, depois empresas) e o Webb trazer tudo o que der, organizado (contato, cargo atual ou último, empresa, data do último post, formação), **sem abrir o LinkedIn** e **para qualquer pessoa, em qualquer computador**. O que já foi visto em 05/12/2026:
  - Não há API oficial para perfis de terceiros.
  - A página pública do perfil, sem login, traz os dados em JSON-LD (schema.org Person e os posts com data): nome, foto, título, empresas atuais e anteriores com ano, formação com anos, local, idiomas, "Sobre", seguidores e posts recentes. Contato (e-mail, telefone) não vem sem login.
  - O LinkedIn entrega essa página a conexões residenciais, mas recusa servidores: um PHP no Hostinger do dono do produto recebeu a recusa (já removido). As ferramentas do mercado contornam com proxies residenciais e disfarce de navegador; isso é burlar um controle do LinkedIn e não será construído.
  - Recusado pelo dono do produto: copiar e colar a página, APIs pagas (Apollo, Lusha), botão nos favoritos e um ajudante local no computador (o Webb precisa funcionar para qualquer usuário). Extensão de navegador: permitida (decisão dele em 05/12/2026).
  - Recusado por segurança (não por ele): proxies residenciais, disfarce de navegador e resolução de CAPTCHA (o "método 4" das ferramentas do mercado). Ele não quer serviços de terceiros (Scrapingdog, ZenRows).
  - **Feito na 0.20.0: extensão Webb · LinkedIn**, pedida por ele: cola-se o endereço em Pessoas (antes Scraper > LinkedIn) e a extensão lê o perfil sem abrir o LinkedIn, da conexão de quem usa (página pública) ou, com o interruptor ligado, com a sessão já aberta no navegador (perfil completo e contato quando visível para a conta). O modo com sessão não foi testado com uma conta real: a primeira busca do dono do produto confirma ou mostra o que ajustar.
  - 0.21.2: com a sessão, o LinkedIn responde 403 aos pedidos da extensão. Rodar esses pedidos dentro de uma aba do linkedin.com para passar pela proteção foi bloqueado pelo sistema de permissões (burla de controle de acesso) e não será feito.
  - **Feito na 0.22.0:** no lugar da sessão, o perfil aberto no LinkedIn: o dono do produto abre o perfil e clica no ícone do Webb; a extensão lê o que a página mostra (cargos com datas, formação, aptidões, certificações, idiomas e, com a janela Informações de contato aberta, o contato) e junta a página pública. A leitura da página do LinkedIn com login foi testada só com uma página fictícia no mesmo formato: a primeira leitura real confirma ou mostra o que ajustar.
  - **Próxima sessão, começar por aqui (estado em 06/12/2026, Webb 0.23.1, extensão 0.3.1):**
    1. O dono do produto testa no Safari a extensão 0.3.1: desinstalar a velha, adicionar a pasta nova como temporária, dar as permissões (linkedin.com e saulossorio.github.io), abrir o próprio perfil no LinkedIn e clicar no ícone do Webb. Na 0.3.0 o ícone marcou "!" sem motivo; a 0.3.1 acha a aba do Webb filtrando todas as abas e mostra no Webb a etapa que falhou. Se falhar, ele traz a mensagem.
    2. Conferir com um perfil real (com login) se `lerPaginaDoPerfil` lê bem: cargos com datas, formação com curso, aptidões, certificações, idiomas e o contato (com a janela Informações de contato aberta). Só foi testada com página fictícia no mesmo formato; os seletores (âncoras com id das seções, `span[aria-hidden="true"]`, `.text-body-medium`) podem ter mudado no LinkedIn.
    3. A página pública do perfil do próprio dono do produto pede login (normal: perfis restritos); nesses casos o caminho é o ícone.
  - **Feito na 0.32.0: PDF do perfil**, pedido por ele em 10/12/2026 (antes recusado): Mais > Salvar em PDF no LinkedIn e o arquivo em Pessoas (antes Scraper > LinkedIn). Lido no navegador, sem servidor e sem biblioteca. Traz contato visível para a conta, cargos com datas e local, formação com curso, principais aptidões, idiomas e certificações; não traz foto, posts nem seguidores. Segundo blogs (não confirmado no LinkedIn), Salvar em PDF existe só no computador, com limite de cerca de 200 por mês.
  - Falta depois: publicar na Chrome Web Store (conta de desenvolvedor dele) e no Safari como app (Xcode e Apple Developer); empresas do LinkedIn; lista de perfis.
- **Com chave, para depois:** CMF e Mercado Público (Chile), DENUE do INEGI (México), API do Portal da Transparência.

## Plano

Em ordem de valor para o Webb, pelo custo de cada passo. Os itens que precisam de servidor ou de arquivo gerado no repositório só andam com o acordo do dono do produto. O plano é revisto item a item com o dono do produto; nenhuma fonte desta pesquisa está descartada.

**Ferramentas independentes.** O Webb, o Vezen e o Laika funcionam cada um por si: o Webb não consulta arquivos nem dados do Vezen ou do Laika. Pode aplicar o mesmo método, com código e arquivos próprios. Esta pesquisa pode servir depois ao Vezen e ao Laika.

### Agora (só navegador, sem chave)

1. **Feito na 0.10.0. Receita líquida exata das companhias abertas e dos bancos.** O Webb aplica o método do Vezen com script e arquivos próprios (CVM e IF.data), atualizados toda segunda pela tarefa do GitHub: cerca de 700 companhias e as instituições financeiras, por ano, com o link do documento na CVM. Na ficha, um cartão "Dados financeiros"; na lista, colunas de receita por ano. Empresa fechada sem dado aberto: o cartão indica a busca pelos dorks, com o atalho para a Busca avançada.
2. **Feito na 0.11.0. Mais reservas de CNPJ e dados novos:** OpenCNPJ como terceira reserva. A CNPJá traz o domínio do e-mail; a CNPJ.ws traz as inscrições estaduais.
3. **Feito na 0.11.0. Domínio confirmado.** Com o domínio da CNPJá, o Registro.br confirma se o site é da empresa. A Busca avançada recebe o `site:` certo sozinho.
4. **Feito na 0.12.0. Diários municipais.** O Querido Diário busca o nome ou o CNPJ nos diários oficiais, com o link do PDF.
5. **Feito na 0.13.0. Grupo econômico.** A GLEIF dá a empresa mãe e as filiais das que têm LEI.
6. **Antes: seletor de país (feito na 0.14.0).** **Feito na 0.15.0. Argentina:** BCRA Central de Deudores. É o único dado de crédito oficial e aberto da região.
7. **Feito na 0.16.0. Colômbia:** RUES, Supersociedades e SECOP, como no Vezen.

### Com chave grátis (cada pessoa digita a sua)

8. **Feito na 0.17.0, sem chave (arquivos de download livre). Portal da Transparência:** o cartão Sanções na ficha, com CEIS, CNEP, CEPIM e acordos de leniência. Ficaram de fora o CEAF e os contratos federais (os contratos estão em Outras pendências).
9. **Feito na 0.18.0, sem chave: Chile pela nómina do SII e México pelas listas do SAT. Com chave, para depois:** **Chile (CMF, Mercado Público) e México (DENUE):** cadastro, porte e compras públicas.
10. **Buscador com API (Serper; a SerpApi não aceita pedidos do navegador)** para rodar os dorks dentro do Webb e mostrar os resultados, em vez de só abrir o Google.

### Plano de 01/01/2027: busca e preenchimento com chave opcional

**Situação:** passos 1, 2 e 3 na 0.41.0, com a barra por utilidade (Pessoas, Empresas, Busca avançada) e a tela Chaves. Falta conferir com chaves reais e medir a cobertura de perfis brasileiros. Passos 4 e 5 pendentes; na ficha, Buscar balanços leva à Busca avançada preenchida. A chave é de cada pessoa, fica só no navegador dela e é opcional: sem chave, o Webb funciona como hoje.

**Acesso pelo navegador**, conferido em 01/01/2027 com pedidos sem chave e `Origin` de outra página. Falta conferir uma resposta 200 com chave válida.

| Serviço | Aceita pedido de uma página | Grátis | Uso |
|---|---|---|---|
| Serper | Sim | 2.500 buscas, uma vez só | Resultados do Google: escolhido para a busca |
| People Data Labs | Sim | Até 100 créditos por mês; e-mail, telefone e endereço ocultos | Pessoa pelo endereço do LinkedIn; empresa pelo site |
| Exa | Sim | Crédito mensal; as fontes divergem no valor | Reserva; índice próprio |
| Tavily | Em dúvida: a resposta de erro veio sem o cabeçalho | 1.000 créditos por mês | Reserva; índice próprio |
| SerpApi, Brave Search | Não | | Precisam de servidor: fora |

Critério do dono do produto (01/01/2027): o caminho principal é o de menos passos para quem usa. No LinkedIn, colar o endereço; baixar um PDF e enviar de novo não é.

1. **Chaves:** uma tela para colar, trocar e remover a chave de cada serviço, uma vez só, com o que ela libera. Nunca no endereço, na exportação nem nos salvos.
2. **LinkedIn pelo endereço, caminho principal:** colar e buscar. Primeiro a People Data Labs (ficha com a data do dado e a fonte); sem resultado, a Serper, com o que o Google mostra do perfil (em geral nome, cargo e empresa). Antes de construir, medir a cobertura com perfis brasileiros.
3. **Busca avançada (Serper):** resultados no Webb, com título, domínio, tipo (PDF ou página) e endereço. O botão que abre o Google continua.
4. **Da empresa para o resto:** na ficha, Buscar demonstrações (PDF) e Buscar pessoas por cargo, com os resultados no lugar. Só por clique, para não gastar a cota.
5. **Lista de empresas:** completar site e LinkedIn das que faltam, com o custo em buscas antes de começar e confirmação de cada sugestão.

O PDF do perfil e a extensão ficam em segundo plano, para quem não tem chave ou quer o perfil completo.

**Regras:** todo dado achado entra como sugestão, com fonte e data, e a pessoa confirma. Resultado de busca não prova que a pessoa continua no cargo. Contatos reais da empresa só depois da avaliação do jurídico (LGPD).

**1.0.0 publicada em 02/01/2027.** O dono do produto informou que as chaves reais foram testadas. Ele descartou a medição de cobertura de executivos brasileiros, a busca de balanços e de pessoas por cargo dentro da ficha e as fontes de dados novas que este documento lista como futuras. Nada disso é pendência; só volta a pedido dele.

**Outras ferramentas,** cada uma com código e chave próprios: a que estima gastos pode usar o número de funcionários da empresa e os PDF de demonstrações; a de limpeza de planilhas não deve enviar linhas reais a serviços de fora sem autorização da empresa; no sistema principal, só quando houver servidor, que guarda a chave.

### O que a lei de cada país manda divulgar (conferido em 02/01/2027)

Base do alerta da Busca avançada (`DIVULGACAO`). Companhias com valores registrados divulgam em todos. Não é parecer jurídico. "Texto lido" indica que o artigo foi lido; quando a cópia não é oficial, a tabela diz.

| País | Regra | O que foi lido | Confiança |
|---|---|---|---|
| Brasil | S.A. publica (Lei 6.404, art. 289); fechada com receita bruta de até R$ 78 milhões publica em meio eletrônico (art. 294). Ltda. não, nem a de grande porte | Planalto, texto lido; notícia do STJ sobre o REsp 1.824.891 | Alta |
| Argentina | Sociedades por ações e Ltda. acima do limite do art. 299 enviam o balanço ao órgão de controle (Lei 19.550, art. 67), em 15 dias da aprovação (Resolução General 9/2026, arts. 2 e 3). O arquivo de cada sociedade na IGJ é de consulta pública e fornece cópia, sem exigir interesse legítimo (Resolução General 15/2024, anexo A, art. 4). Há trâmite próprio de cópia de balance, com taxa. A IGJ cobre a cidade de Buenos Aires; cada província tem o próprio registro | Resoluções 4/2025 e 9/2026 no Boletín Oficial; 15/2024 no texto atualizado de argentina.gob.ar; página do serviço; lei em cópia não oficial | Alta |
| Bolívia | S.A. publica o relatório anual na Gaceta Electrónica em seis meses (Código de Comercio, art. 331, redação da Lei 779). Sociedades e empresas unipessoais anexam balanço e resultados na renovação anual da matrícula | Lei 779 em cópia não oficial; nota do SEPREC de 16/12/2025; guia de trâmites de 2026. A Gaceta abre e tem a busca Memorias | Alta |
| Chile | S.A. aberta publica no site e envia à CMF (Lei 18.046, art. 76). A fechada envia só aos acionistas que pedem (art. 75) | Cópia não oficial, texto lido. SpA e Ltda. não conferidas e fora do alerta | Alta |
| Colômbia | Depósito na Câmara de Comércio, com cópia paga (Lei 222, art. 41). Quem deposita na Supersociedades não deposita na Câmara, e a Supersociedades garante o acesso ao que não é reservado (Decreto 19 de 2012, art. 150) | Art. 150 lido na Función Pública e na Secretaría del Senado; busca por uma empresa no SIIS devolveu resultado sem login | Alta |
| México | Os acionistas podem pedir a publicação no sistema da Secretaría de Economía (LGSM, art. 177, redação de 13/06/2014). Emissoras informam à comissão, à bolsa e ao público (disposições gerais, art. 33). Há duas bolsas, BMV e BIVA | Art. 177 em cópia não oficial; art. 33 lido em arquivo do governo | Alta |
| Paraguai | A Lei 5.810 trata da oferta pública e dos emissores (arts. 1 e 4). A Bolsa de Valores de Asunción publica os balanços de cada emissor, por trimestre. Nas sociedades em geral, o balanço fica na sede, à disposição dos sócios (Lei 1.034, art. 88) | Leis em cópia não oficial, texto lido; páginas da bolsa abertas e um arquivo de balanço baixado. O portal de dados do Banco Central existe, mas recusa acesso automático e não é usado no alerta | Alta |
| Peru | Obrigação das empresas não supervisionadas anulada em 2016 (Expediente 00009-2014-PI/TC). Busca feita sem achar norma que a tenha restabelecido | Nota do Tribunal Constitucional; a consulta da SMV abre | Alta |
| Uruguai | Registro na AIN acima de 26.300.000 UI de receita, ou de 4.000.000 UI com 90% de fonte estrangeira (Lei 16.060, art. 97 bis; Decreto 156/016, art. 3). Arquivo público por três anos, 65 UI cada | Texto da lei no IMPO; perguntas frequentes da AIN; ficha do trâmite | Alta |

Endereços testados em 02/01/2027: todos responderam. O da Bolívia usado na 0.43.0 tinha saído do ar e foi trocado pelo da Gaceta. Na revisão, abrir cada endereço antes de trocar a data.

### Com arquivo gerado no repositório ou servidor (decidir antes)

11. **Lista de PDFs do site da empresa** pelo Internet Archive: a lista exata de demonstrações e releases publicados em `ri.empresa.com.br`.
12. **Dívida ativa da União (PGFN):** valor devido por CNPJ, por trimestre.
13. **Feito na 0.26.0. Demonstrações completas da CVM** (balanço, DRE e fluxo de caixa, 3 anos e o último trimestre) e **empregados do FRE**.
14. **Saúde e seguros:** ANS (operadoras, feito na 0.27.0) e SUSEP (seguradoras, feito na 0.28.0; o CNPJ vem da API de dados cadastrais da SUSEP, `dados.susep.gov.br/olinda`).
15. **Listas de risco:** trabalho escravo e embargos do IBAMA (a lista 69-B do SAT foi feita na 0.18.0).
16. **Feito na 0.29.0. Peru:** padrón de RUC da SUNAT, compilado em blocos gzip numa branch própria sem histórico, atualizada uma vez por mês.

### Uruguai (pesquisa de 18/12/2026): feito em parte

**Situação:** os itens 1 e 2 entraram na 0.39.0, a pedido do dono do produto em 01/01/2027. Os itens 3 e 4 ficam pendentes.

Não há API aberta de cadastro por RUT com leitura no navegador. Proposta de 18/12/2026, na ordem:

1. **Sem servidor:** documento RUT no seletor de país, com a conferência do dígito verificador, e a GLEIF pelo RUT (empresa mãe e filiais das que têm LEI).
2. **Arquivo no repositório (tarefa mensal, como o Chile):** RUPE compilado em blocos pelo RUT (cadastro básico, endereço e estado) e o DEI junto (atividade pela CIIU, que dá o segmento, e contato).
3. **Arquivo maior:** compras estatais por RUT a partir dos ZIP anuais da ARCE.
4. **Para depois:** fichas do BCU (acionistas e estados contábeis das supervisionadas), que precisam de servidor.

**Pendente: pesquisa mais profunda.** A primeira pesquisa achou só o que está na tabela da América Latina. Falta conferir, chamando cada fonte:
- DGI: se a consulta de dados registrais (por RUT ou por nome) e a consulta do certificado único abrem sem usuário, o que devolvem e se têm CAPTCHA.
- AIN, Registro de Estados Contables: se há consulta online dos estados contábeis de uma sociedade e em que formato.
- BCU: onde ficam os arquivos dos estados contábeis das supervisionadas (bancos, seguradoras, emissores), em que formato e com que frequência; se há série com a receita.
- Bolsa de Valores de Montevideo e BEVSA: estados contábeis dos emissores.
- Diário Oficial (IMPO) e Dirección General de Registros (Registro Nacional de Comercio): constituição de sociedades, administradores e alterações, por nome ou RUT.
- Outras bases do catálogo de dados abertos (catalogodatos.gub.uy) e das intendências com RUT: habilitações, licitações próprias, sanções de outros reguladores (URSEA e outros).
- RUPE: se os arquivos mensais trazem empresas com estado diferente de Activo e o que cada estado quer dizer (dicionário de dados).
- Validação do RUT: conferida em 01/01/2027 com o RUPE (107.447 de 107.451 RUT com o dígito certo).

### Para depois (não descartadas)

- Processos judiciais por CNPJ (Escavador, Judit): pagos. É o único jeito de achar recuperação judicial de empresa fechada.
- LinkedIn: sem API aberta. Pendência já registrada.
- BMV e CNV: sem acesso aberto bom.
