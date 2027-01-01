// Gera dados/cvm/: as demonstrações financeiras completas de cada companhia aberta (balanço patrimonial, DRE e fluxo de
// caixa) dos 3 últimos anos fechados (DFP) e do último trimestre do ano corrente (ITR, acumulado no ano), e o número de
// empregados (Formulário de Referência, FRE). Dados abertos da CVM; o site não deixa o navegador baixá-los (sem CORS) e
// cada arquivo tem dezenas de MB, por isso a tarefa semanal (.github/workflows/dados.yml) roda este script.
// Saída em blocos pelos dois primeiros dígitos do CNPJ (dados/cvm/<00..99>.json): o navegador baixa só o bloco da empresa.
// dados/cvm/info.json traz a data e a contagem, para a Ajuda.
// Uso: node tools/demonstracoes-cvm.cjs [anos]   (padrão: 3 anos fechados). Precisa do comando unzip.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), os = require('os');
const { buscar } = require('./rede.cjs');
const { anosFechados } = require('./anos.cjs');
const CVM = 'https://dados.cvm.gov.br/dados/CIA_ABERTA/DOC/';
const nAnos = +process.argv[2] || 3, hoje = new Date(), anoAtual = hoje.getFullYear(), ultimo = anoAtual - 1;
const pasta = path.join(__dirname, '..', 'dados', 'cvm');

const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const soDig = (s) => String(s || '').replace(/\D/g, '');
function linhas(buf) {
  if (!buf) return [];
  const t = buf.toString('latin1').split(/\r?\n/).filter(Boolean), cab = t[0].split(';');
  return t.slice(1).map((l) => { const c = l.split(';'), o = {}; cab.forEach((k, i) => { o[k] = c[i]; }); return o; });
}
const lerDoZip = (zip, nome) => { try { return execFileSync('unzip', ['-p', zip, nome], { maxBuffer: 1 << 30 }); } catch (e) { return null; } };
async function baixar(url, dest) {
  const r = await buscar(url);
  if (r.status === 404) return false; // o ano ainda não saiu
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`); // servidor com falha: melhor manter o arquivo anterior que perder um ano
  fs.writeFileSync(dest, Buffer.from(await r.arrayBuffer()));
  return true;
}
const escala = (e) => (e === 'MIL' ? 1e3 : 1);
// contas até o terceiro nível (1.01.01): o resumo que a CVM padroniza para todas as companhias
const nivel = (cd) => String(cd).split('.').length;

// Lê um arquivo DFP ou ITR e devolve { cnpj: { ref, link, con, bp, dre, dfc } } com o período mais novo de cada companhia.
// Balanço na data do período; DRE e fluxo de caixa acumulados no ano (de 1º de janeiro até a data).
function lerPeriodo(zip, pre, ano, tipo) {
  const docs = {};
  for (const l of linhas(lerDoZip(zip, `${pre}_${ano}.csv`))) {
    const k = soDig(l.CNPJ_CIA), v = +l.VERSAO, ref = l.DT_REFER;
    if (k.length !== 14) continue;
    const d = docs[k];
    if (!d || ref > d.ref || (ref === d.ref && v > d.versao)) docs[k] = { ref, versao: v, link: l.LINK_DOC || '', nome: (l.DENOM_CIA || '').trim() };
  }
  const out = {};
  const dem = { bp: ['BPA', 'BPP'], dre: ['DRE'], dfc: ['DFC_MI', 'DFC_MD'] };
  for (const con of ['con', 'ind']) {
    const porCia = {};
    for (const [chave, arqs] of Object.entries(dem)) {
      for (const a of arqs) {
        for (const l of linhas(lerDoZip(zip, `${pre}_${a}_${con}_${ano}.csv`))) {
          const k = soDig(l.CNPJ_CIA), d = docs[k];
          if (!d || l.DT_REFER !== d.ref || +l.VERSAO !== d.versao || norm(l.ORDEM_EXERC) !== 'ultimo') continue;
          if (l.DT_FIM_EXERC !== d.ref) continue;
          if (chave !== 'bp' && l.DT_INI_EXERC && l.DT_INI_EXERC.slice(5) !== '01-01') continue; // só o acumulado no ano
          if (nivel(l.CD_CONTA) > 3) continue;
          const c = porCia[k] = porCia[k] || { bp: {}, dre: {}, dfc: {} };
          if (chave === 'dfc' && a === 'DFC_MD' && c.dfcMI) continue;
          if (chave === 'dfc' && a === 'DFC_MI') c.dfcMI = true;
          c[chave][l.CD_CONTA] = [l.DS_CONTA.trim(), +l.VL_CONTA * escala(l.ESCALA_MOEDA)];
        }
      }
    }
    for (const [k, c] of Object.entries(porCia)) {
      if (out[k] || !Object.keys(c.dre).length && !Object.keys(c.bp).length) continue;
      out[k] = { nome: docs[k].nome, ref: docs[k].ref, tipo, link: docs[k].link, con: con === 'con', bp: c.bp, dre: c.dre, dfc: c.dfc };
    }
  }
  return out;
}

// Empregados no FRE mais recente de cada companhia: a soma por região (liderança e não liderança)
function lerEmpregados(zip, ano, emp) {
  for (const l of linhas(lerDoZip(zip, `fre_cia_aberta_empregado_posicao_local_${ano}.csv`))) {
    const k = soDig(l.CNPJ_Companhia), ref = l.Data_Referencia, v = +l.Versao;
    if (k.length !== 14) continue;
    const n = ['Norte', 'Nordeste', 'Centro_Oeste', 'Sudeste', 'Sul', 'Exterior'].reduce((s, r) => s + (+l['Quantidade_' + r] || 0), 0);
    const e = emp[k];
    if (!e || ref > e.ref || (ref === e.ref && v > e.v)) emp[k] = { ref, v, n, lid: /^lideran/i.test(norm(l.Posicao)) ? n : 0, doc: l.ID_Documento };
    else if (ref === e.ref && v === e.v && l.ID_Documento === e.doc) { e.n += n; if (/^lideran/.test(norm(l.Posicao))) e.lid += n; }
  }
}

// Junta os períodos de uma companhia em linhas [código, descrição, valor do período 1, 2...] (do mais novo ao mais velho).
// Contas zeradas em todos os períodos saem: as companhias deixam muitas contas padrão sem uso.
function juntar(pers, chave) {
  const cds = new Set(); pers.forEach((p) => Object.keys(p[chave]).forEach((c) => cds.add(c)));
  const ord = [...cds].sort((a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < Math.max(x.length, y.length); i++) { if ((x[i] ?? -1) !== (y[i] ?? -1)) return (x[i] ?? -1) - (y[i] ?? -1); } return 0; });
  return ord.map((cd) => {
    const vs = pers.map((p) => (p[chave][cd] ? Math.round(p[chave][cd][1]) : null));
    const ds = (pers.find((p) => p[chave][cd]) || {})[chave][cd][0];
    return [cd, ds, ...vs];
  }).filter((l) => l.slice(2).some((v) => v));
}

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cvm-dem-')), porCia = {}, emp = {};
  try {
    for (const ano of anosFechados(nAnos, hoje)) {
      const zip = path.join(tmp, `dfp_${ano}.zip`);
      if (!(await baixar(`${CVM}DFP/DADOS/dfp_cia_aberta_${ano}.zip`, zip))) { console.log('DFP', ano, ': sem arquivo na CVM'); continue; }
      const p = lerPeriodo(zip, 'dfp_cia_aberta', ano, 'DFP');
      for (const [k, x] of Object.entries(p)) (porCia[k] = porCia[k] || []).push(x);
      console.log('DFP', ano, ':', Object.keys(p).length, 'companhias');
      fs.rmSync(zip);
    }
    // ITR do ano corrente (e do anterior no começo do ano): entra só se for mais novo que a última DFP da companhia
    for (const ano of [anoAtual, ultimo]) {
      const zip = path.join(tmp, `itr_${ano}.zip`);
      if (!(await baixar(`${CVM}ITR/DADOS/itr_cia_aberta_${ano}.zip`, zip))) { console.log('ITR', ano, ': sem arquivo na CVM'); continue; }
      const p = lerPeriodo(zip, 'itr_cia_aberta', ano, 'ITR');
      let n = 0;
      for (const [k, x] of Object.entries(p)) {
        const l = porCia[k] = porCia[k] || [];
        if (l.some((y) => y.ref >= x.ref)) continue;
        l.push(x); n++;
      }
      console.log('ITR', ano, ':', n, 'companhias com trimestre mais novo que a DFP');
      fs.rmSync(zip);
    }
    for (const ano of [anoAtual, ultimo]) {
      const zip = path.join(tmp, `fre_${ano}.zip`);
      if (!(await baixar(`${CVM}FRE/DADOS/fre_cia_aberta_${ano}.zip`, zip))) { console.log('FRE', ano, ': sem arquivo na CVM'); continue; }
      lerEmpregados(zip, ano, emp);
      fs.rmSync(zip);
    }
    console.log('FRE :', Object.keys(emp).length, 'companhias com empregados');
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }

  const blocos = {};
  for (const [k, pers] of Object.entries(porCia)) {
    pers.sort((a, b) => b.ref.localeCompare(a.ref));
    const anuais = pers.filter((p) => p.tipo === 'DFP').slice(nAnos); // além dos n anos mais novos da companhia
    // consolidado ou individual: o do período mais novo vale para todos (não se mistura)
    const con = pers[0].con, ps = pers.filter((p) => p.con === con && !anuais.includes(p));
    const e = { n: ps[0].nome, con: con ? 1 : 0, per: ps.map((p) => [p.ref, p.tipo, p.link]), bp: juntar(ps, 'bp'), dre: juntar(ps, 'dre'), dfc: juntar(ps, 'dfc') };
    if (emp[k]) e.emp = [emp[k].n, emp[k].ref, emp[k].lid];
    (blocos[k.slice(0, 2)] = blocos[k.slice(0, 2)] || {})[k] = e;
  }
  for (const [k, x] of Object.entries(emp)) {
    if (porCia[k]) continue;
    (blocos[k.slice(0, 2)] = blocos[k.slice(0, 2)] || {})[k] = { n: '', emp: [x.n, x.ref, x.lid] };
  }
  const total = Object.values(blocos).reduce((s, b) => s + Object.keys(b).length, 0);
  if (!Object.keys(porCia).length) { console.error('Nenhuma demonstração lida: os arquivos não foram alterados.'); process.exit(1); }

  // a data só muda quando algum bloco muda: assim a tarefa semanal não grava nada à toa
  fs.mkdirSync(pasta, { recursive: true });
  let info = null; try { info = JSON.parse(fs.readFileSync(path.join(pasta, 'info.json'), 'utf8')); } catch (e) { /* primeira vez */ }
  const nomes = new Set(Object.keys(blocos).map((b) => b + '.json'));
  let mudou = false;
  for (const [b, empresas] of Object.entries(blocos)) {
    const arq = path.join(pasta, b + '.json'), novo = JSON.stringify({ empresas }) + '\n';
    let antes = ''; try { antes = fs.readFileSync(arq, 'utf8'); } catch (e) { /* novo */ }
    if (antes !== novo) { fs.writeFileSync(arq, novo); mudou = true; }
  }
  for (const f of fs.readdirSync(pasta)) if (/^\d\d\.json$/.test(f) && !nomes.has(f)) { fs.rmSync(path.join(pasta, f)); mudou = true; }
  const atualizado = !mudou && info ? info.atualizado : hoje.toISOString().slice(0, 10);
  const comDem = Object.keys(porCia).length, comEmp = Object.keys(emp).length;
  fs.writeFileSync(path.join(pasta, 'info.json'), JSON.stringify({ fonte: 'CVM, dados abertos: DFP, ITR e FRE', atualizado, empresas: comDem, empregados: comEmp }) + '\n');
  const tam = fs.readdirSync(pasta).reduce((s, f) => s + fs.statSync(path.join(pasta, f)).size, 0);
  console.log('gravado:', comDem, 'companhias com demonstrações,', comEmp, 'com empregados,', total, 'no total,', (tam / 1048576).toFixed(1), 'MB em', nomes.size, 'blocos');
})().catch((e) => { console.error(e); process.exit(1); });
