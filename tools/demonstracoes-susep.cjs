// Gera dados/susep/: balanço e demonstração de resultado das seguradoras, resseguradoras, entidades de previdência aberta e
// de capitalização, pelo CNPJ, no fim dos 3 últimos anos e no último mês publicado (resultado acumulado no ano).
// Fontes da SUSEP, sem chave: o SES (base completa, um ZIP de ~580 MB com o balanço mensal de cada entidade pelo código FIP)
// e a API de dados cadastrais (liga o código FIP ao CNPJ). O ZIP é grande demais para o navegador, por isso a tarefa
// semanal (.github/workflows/dados.yml) roda este script.
// Saída em blocos pelos dois primeiros dígitos do CNPJ (dados/susep/<00..99>.json) e dados/susep/info.json para a Ajuda.
// Uso: node tools/demonstracoes-susep.cjs [anos]   (padrão: 3 anos fechados). Precisa do comando unzip.
const fs = require('fs'), path = require('path'), { spawn } = require('child_process'), os = require('os'), readline = require('readline');
const { buscar } = require('./rede.cjs');
const SES = 'https://www2.susep.gov.br/download/estatisticas/BaseCompleta.zip';
const CADASTRO = 'https://dados.susep.gov.br/olinda/servico/empresas/versao/v1/odata/DadosCadastrais?$format=json';
const MERCADOS = { 1: 'Previdência', 2: 'Seguros', 3: 'Resseguradora local', 4: 'Resseguradora admitida', 5: 'Autorreguladora', 6: 'Capitalização', 7: 'Resseguradora eventual', 8: 'Corretora de resseguro', 99: 'Sandbox' };
const nAnos = +process.argv[2] || 3, hoje = new Date();
const pasta = path.join(__dirname, '..', 'dados', 'susep');
const NIVEL_MAX = 2; // o SES desce a muitos níveis; até o segundo a tabela cabe na ficha

// linhas de um arquivo do ZIP, uma a uma (o balanço tem ~750 MB descompactado), em latin1
async function* linhasDoZip(zip, nome) {
  const p = spawn('unzip', ['-p', zip, nome]);
  p.stdout.setEncoding('latin1');
  yield* readline.createInterface({ input: p.stdout, crlfDelay: Infinity });
}
const num = (s) => +String(s || '0').replace(',', '.');
// nível pela indentação do nome no SES (0-1 espaços: 1; 2-4: 2; 5-7: 3; mais: 4); patrimônio líquido e totais sobem a 1
function nivelDe(t) {
  if (/PATRIM[OÔ]NIO L[IÍ]QUIDO|TOTAL DO/i.test(t)) return 1;
  const n = t.length - t.trimStart().length;
  return n <= 1 ? 1 : n <= 4 ? 2 : n <= 7 ? 3 : 4;
}
// o SES escreve os grupos em maiúsculas: só a primeira letra fica maiúscula (e as siglas)
const limpa = (t) => { const x = t.replace(/\*+/g, '').replace(/\s+/g, ' ').trim().toLowerCase().replace(/\b(ibnr|ibner|psl|ppng|rvne|vgbl|vrgp|pgbl|cdb|ir|csll|pis|cofins)\b/g, (m) => m.toUpperCase()); const i = x.search(/\p{L}/u); return i < 0 ? x : x.slice(0, i) + x[i].toUpperCase() + x.slice(i + 1); };

async function baixar(url, dest) {
  const r = await buscar(url);
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  const { Readable } = require('stream'), { pipeline } = require('stream/promises');
  await pipeline(Readable.fromWeb(r.body), fs.createWriteStream(dest));
}

// código FIP -> { cnpj, nome, mercado }, pela API de dados cadastrais. Ela sai do ar por dias (dezembro de 2026); nesse caso
// valem as entidades dos blocos já gravados, e uma entidade nova só entra quando a API voltar.
async function entidades() {
  const ents = {};
  let motivo;
  try {
    const r = await buscar(CADASTRO);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    for (const x of (await r.json()).value) {
      const cnpj = String(x.entcgc || '').replace(/\D/g, '').padStart(14, '0');
      if (x.entcodigofip && cnpj !== '00000000000000') ents[String(x.entcodigofip).trim().padStart(5, '0')] = { cnpj, n: (x.entnome || '').trim(), mer: MERCADOS[x.mercodigo] || '' };
    }
    if (Object.keys(ents).length) return ents;
    motivo = 'resposta vazia';
  } catch (e) { motivo = e.cause ? e.cause.message : e.message; }
  for (const arq of fs.existsSync(pasta) ? fs.readdirSync(pasta).filter((a) => /^\d\d\.json$/.test(a)) : []) {
    for (const [cnpj, x] of Object.entries(JSON.parse(fs.readFileSync(path.join(pasta, arq), 'utf8')).empresas)) ents[x.fip] = { cnpj, n: x.n, mer: x.mer };
  }
  if (!Object.keys(ents).length) throw new Error('cadastro da SUSEP: ' + motivo);
  console.log(`::warning::Cadastro da SUSEP fora do ar (${motivo}); usadas as entidades já gravadas.`);
  return ents;
}

(async () => {
  const ents = await entidades();
  console.log('cadastro :', Object.keys(ents).length, 'entidades');

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'susep-')), zip = path.join(tmp, 'ses.zip');
  const dados = {}; // entidade -> mês -> quadro -> item -> [seq, valor]
  let meses = [], campos = [];
  try {
    await baixar(SES, zip);
    // nomes dos itens, com a vigência (o mesmo número pode mudar de nome com o tempo)
    for await (const l of linhasDoZip(zip, 'Ses_campos.csv')) {
      const [nuitem, noitem, nuquad, , ini, fim] = l.split(';');
      if (nuitem === 'nuitem') continue;
      campos.push({ item: nuitem.trim(), nome: noitem, quadro: (nuquad || '').trim(), ini, fim });
    }
    // primeira passada: o mês mais novo; segunda: só os meses usados (dezembro dos anos fechados e o mais novo)
    let max = '';
    for await (const l of linhasDoZip(zip, 'SES_Balanco.csv')) { const m = l.slice(l.indexOf(';') + 1, l.indexOf(';') + 7); if (/^\d{6}$/.test(m) && m > max) max = m; }
    const ultimoAno = max.slice(4) === '12' ? +max.slice(0, 4) : +max.slice(0, 4) - 1;
    meses = [...(max.slice(4) === '12' ? [] : [max]), ...Array.from({ length: nAnos }, (_, i) => `${ultimoAno - i}12`)];
    const quer = new Set(meses);
    for await (const l of linhasDoZip(zip, 'SES_Balanco.csv')) {
      const [coenti, mes, item, valor, seq, quadro] = l.split(';');
      if (!quer.has(mes)) continue;
      const e = coenti.trim().padStart(5, '0');
      if (!ents[e]) continue;
      const q = quadro.trim(), d = ((dados[e] = dados[e] || {})[mes] = dados[e][mes] || {});
      (d[q] = d[q] || {})[item.trim()] = [+seq, num(valor)];
    }
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  console.log('meses :', meses.join(', '), '·', Object.keys(dados).length, 'entidades com balanço');
  if (!Object.keys(dados).length) { console.error('Nenhum balanço lido: os arquivos não foram alterados.'); process.exit(1); }

  const nomeDe = (item, quadro, mes) => (campos.find((c) => c.item === item && c.quadro === quadro && c.ini <= mes && c.fim >= mes) || campos.find((c) => c.item === item && c.quadro === quadro) || {}).nome;
  // linhas [código, conta, valor em cada mês], na ordem do SES (seq) do mês mais novo; código montado pelos níveis (1, 1.2)
  function linhas(e, quadros, ms) {
    const out = [];
    let topo = 0;
    for (const q of quadros) {
      const itens = new Map();
      for (const m of ms) for (const [item, [seq]] of Object.entries((dados[e][m] || {})[q] || {})) if (!itens.has(item)) itens.set(item, { seq, m });
      const ord = [...itens.entries()].sort((a, b) => a[1].seq - b[1].seq);
      let fora = 0, cont = [topo, 0, 0, 0];
      for (const [item, { m }] of ord) {
        const nome = nomeDe(item, q, m); if (!nome) continue;
        const nv = nivelDe(nome);
        if (fora && nv > fora) continue; // dentro de um bloco excluído
        fora = 0;
        if (/COMPENSA[CÇ][AÃ]O|QUANTIDADE DE A[CÇ][OÕ]ES|POR A[CÇ][AÃ]O/i.test(nome)) { fora = nv; continue; }
        cont[nv - 1]++; for (let i = nv; i < cont.length; i++) cont[i] = 0;
        if (nv > NIVEL_MAX) continue;
        const vs = ms.map((mm) => { const x = ((dados[e][mm] || {})[q] || {})[item]; return x ? Math.round(x[1]) : null; });
        if (vs.some((v) => v)) out.push([cont.slice(0, nv).join('.'), limpa(nome), ...vs]);
      }
      topo = cont[0];
    }
    return out;
  }

  const blocos = {};
  let n = 0;
  for (const [e, porMes] of Object.entries(dados)) {
    const ent = ents[e], ms = meses.filter((m) => porMes[m]);
    if (!ms.length) continue;
    const x = { n: ent.n, fip: e, mer: ent.mer, per: ms.map((m) => [`${m.slice(0, 4)}-${m.slice(4)}-${new Date(+m.slice(0, 4), +m.slice(4), 0).getDate()}`, 'SUSEP']), bp: linhas(e, ['22A', '22P'], ms), dre: linhas(e, ['23'], ms) };
    if (!x.bp.length && !x.dre.length) continue;
    const b = ent.cnpj.slice(0, 2), bl = blocos[b] = blocos[b] || {};
    if (!bl[ent.cnpj]) n++;
    bl[ent.cnpj] = x;
  }

  fs.mkdirSync(pasta, { recursive: true });
  let info = null; try { info = JSON.parse(fs.readFileSync(path.join(pasta, 'info.json'), 'utf8')); } catch (er) { /* primeira vez */ }
  const nomes = new Set(Object.keys(blocos).map((b) => b + '.json'));
  let mudou = false;
  for (const [b, empresas] of Object.entries(blocos)) {
    const arq = path.join(pasta, b + '.json'), novo = JSON.stringify({ empresas }) + '\n';
    let antes = ''; try { antes = fs.readFileSync(arq, 'utf8'); } catch (er) { /* novo */ }
    if (antes !== novo) { fs.writeFileSync(arq, novo); mudou = true; }
  }
  for (const f of fs.readdirSync(pasta)) if (/^\d\d\.json$/.test(f) && !nomes.has(f)) { fs.rmSync(path.join(pasta, f)); mudou = true; }
  const atualizado = !mudou && info ? info.atualizado : hoje.toISOString().slice(0, 10);
  fs.writeFileSync(path.join(pasta, 'info.json'), JSON.stringify({ fonte: 'SUSEP: SES e dados cadastrais', atualizado, empresas: n, meses }) + '\n');
  const tam = fs.readdirSync(pasta).reduce((s, f) => s + fs.statSync(path.join(pasta, f)).size, 0);
  console.log('gravado:', n, 'entidades,', (tam / 1048576).toFixed(1), 'MB em', nomes.size, 'blocos');
})().catch((e) => { console.error(e); process.exit(1); });
