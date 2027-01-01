// Gera dados/ans/: as demonstrações contábeis das operadoras de planos de saúde (ANS, dados abertos), por CNPJ: ativo,
// passivo e patrimônio, receitas e despesas, até o terceiro dígito do plano de contas padrão da ANS, no fim dos 3 últimos
// anos e no último trimestre publicado depois deles. O cadastro de operadoras (ativas e canceladas) liga o registro na
// ANS ao CNPJ. Os arquivos têm uns 80 MB por trimestre, por isso a tarefa semanal (.github/workflows/dados.yml) roda este script.
// Saída em blocos pelos dois primeiros dígitos do CNPJ (dados/ans/<00..99>.json) e dados/ans/info.json para a Ajuda.
// Uso: node tools/demonstracoes-ans.cjs [anos]   (padrão: 3 anos fechados). Precisa do comando unzip.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), os = require('os');
const { buscar } = require('./rede.cjs');
const { anosFechados } = require('./anos.cjs');
const PDA = 'https://dadosabertos.ans.gov.br/FTP/PDA/';
const nAnos = +process.argv[2] || 3, hoje = new Date(), anoAtual = hoje.getFullYear(), ultimo = anoAtual - 1;
const pasta = path.join(__dirname, '..', 'dados', 'ans');
const FIM_TRI = { 1: '03-31', 2: '06-30', 3: '09-30', 4: '12-31' };

// CSV da ANS: ponto e vírgula, aspas, UTF-8, decimal com vírgula
function csv(texto) {
  const t = texto.replace(/^﻿/, '').split(/\r?\n/).filter(Boolean);
  const campos = (l) => l.split(';').map((c) => c.replace(/^"|"$/g, ''));
  const cab = campos(t[0]);
  return t.slice(1).map((l) => { const c = campos(l), o = {}; cab.forEach((k, i) => { o[k] = c[i]; }); return o; });
}
const num = (s) => +String(s || '0').replace(/\./g, '').replace(',', '.');
async function baixar(url, dest) {
  const r = await buscar(url);
  if (r.status === 404) return false; // o ano ainda não saiu
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`); // servidor com falha: melhor manter o arquivo anterior que perder um ano
  fs.writeFileSync(dest, Buffer.from(await r.arrayBuffer()));
  return true;
}
// a ANS escreve as contas em maiúsculas: só a primeira letra fica maiúscula (e as siglas)
const frase = (t) => { const x = String(t || '').trim().toLowerCase().replace(/\b(sus|pis|cofins|ir|csll|iss)\b/g, (m) => m.toUpperCase()); const i = x.search(/\p{L}/u); return i < 0 ? x : x.slice(0, i) + x[i].toUpperCase() + x.slice(i + 1); };
async function texto(url) { const r = await buscar(url); if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`); return r.text(); }

// um trimestre: { registro: { conta: [descrição, saldo final] } }, só contas de até 3 dígitos, sem as de compensação
function lerTrimestre(zip) {
  const out = {};
  const t = execFileSync('unzip', ['-p', zip], { maxBuffer: 1 << 30 }).toString('utf8');
  for (const l of csv(t)) {
    const cd = l.CD_CONTA_CONTABIL;
    if (!cd || cd.length > 3 || /^(19|29)/.test(cd)) continue;
    (out[l.REG_ANS] = out[l.REG_ANS] || {})[cd] = [frase(l.DESCRICAO), num(l.VL_SALDO_FINAL)];
  }
  return out;
}

(async () => {
  const ops = {};
  for (const [arq, ativa] of [['operadoras_de_plano_de_saude_canceladas/Relatorio_cadop_canceladas.csv', false], ['operadoras_de_plano_de_saude_ativas/Relatorio_cadop.csv', true]]) {
    for (const l of csv(await texto(PDA + arq))) {
      const cnpj = String(l.CNPJ || '').replace(/\D/g, '').padStart(14, '0');
      if (l.REGISTRO_OPERADORA && cnpj !== '00000000000000') ops[l.REGISTRO_OPERADORA] = { cnpj, n: (l.RAZAO_SOCIAL || '').trim(), mod: l.MODALIDADE || '', ativa };
    }
  }
  console.log('cadastro :', Object.keys(ops).length, 'operadoras');

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ans-')), periodos = [];
  try {
    // último trimestre publicado: do ano corrente ou, no começo do ano, do anterior (o 4º trimestre entra com os anos fechados)
    for (const [ano, q] of [anoAtual, ultimo].flatMap((a) => [4, 3, 2, 1].map((t) => [a, t]))) {
      const zip = path.join(tmp, `${q}T${ano}.zip`);
      if (!(await baixar(`${PDA}demonstracoes_contabeis/${ano}/${q}T${ano}.zip`, zip))) continue;
      if (q < 4) periodos.push({ ref: `${ano}-${FIM_TRI[q]}`, tri: q, dados: lerTrimestre(zip) });
      fs.rmSync(zip);
      break;
    }
    for (const ano of anosFechados(nAnos, hoje)) {
      const zip = path.join(tmp, `4T${ano}.zip`);
      if (!(await baixar(`${PDA}demonstracoes_contabeis/${ano}/4T${ano}.zip`, zip))) { console.log(ano, ': sem o 4º trimestre na ANS'); continue; }
      periodos.push({ ref: `${ano}-12-31`, tri: 4, dados: lerTrimestre(zip) });
      fs.rmSync(zip);
    }
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  for (const p of periodos) console.log(p.ref, ':', Object.keys(p.dados).length, 'operadoras');
  if (!periodos.length) { console.error('Nenhum trimestre lido: os arquivos não foram alterados.'); process.exit(1); }

  // linhas [conta, descrição, valor em cada período] (do mais novo ao mais velho); contas zeradas em todos saem
  const blocos = {};
  let n = 0;
  for (const [reg, op] of Object.entries(ops)) {
    const todos = periodos.filter((p) => p.dados[reg]), fora = todos.filter((p) => p.tri === 4).slice(nAnos), ps = todos.filter((p) => !fora.includes(p));
    if (!ps.length) continue;
    const linhas = (ini) => {
      const cds = [...new Set(ps.flatMap((p) => Object.keys(p.dados[reg])))].filter((c) => ini.includes(c[0])).sort();
      return cds.map((cd) => [cd, (ps.find((p) => p.dados[reg][cd]) || {}).dados[reg][cd][0], ...ps.map((p) => (p.dados[reg][cd] ? Math.round(p.dados[reg][cd][1]) : null))]).filter((l) => l.slice(2).some((v) => v));
    };
    const e = { n: op.n, reg, mod: op.mod, ativa: op.ativa ? 1 : 0, per: ps.map((p) => [p.ref, p.tri]), bp: linhas('12'), dre: linhas('34') };
    const b = op.cnpj.slice(0, 2), x = blocos[b] = blocos[b] || {};
    // uma operadora por CNPJ: se o CNPJ teve mais de um registro, fica o que tem o período mais novo
    if (!x[op.cnpj] || x[op.cnpj].per[0][0] < e.per[0][0]) { if (!x[op.cnpj]) n++; x[op.cnpj] = e; }
  }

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
  fs.writeFileSync(path.join(pasta, 'info.json'), JSON.stringify({ fonte: 'ANS, dados abertos: demonstrações contábeis e cadastro de operadoras', atualizado, empresas: n, periodos: periodos.map((p) => p.ref) }) + '\n');
  const tam = fs.readdirSync(pasta).reduce((s, f) => s + fs.statSync(path.join(pasta, f)).size, 0);
  console.log('gravado:', n, 'operadoras,', (tam / 1048576).toFixed(1), 'MB em', nomes.size, 'blocos');
})().catch((e) => { console.error(e); process.exit(1); });
