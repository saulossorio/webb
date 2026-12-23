#!/usr/bin/env node
/* Gera dados/situacao-cvm.json: a situação do emissor das companhias registradas na CVM que não estão em fase
   operacional normal (recuperação judicial ou extrajudicial, falência, liquidação, paralisada).
   A Receita Federal quase nunca registra a recuperação judicial no CNPJ; a CVM registra. O site da CVM não aceita
   leitura direta pelo navegador (sem CORS), por isso o arquivo é gerado aqui e publicado junto com o Webb.
   Fonte: https://dados.cvm.gov.br/dados/CIA_ABERTA/CAD/DADOS/cad_cia_aberta.csv (dados abertos, latin1, separador ;).
   Uso: node tools/situacao-cvm.cjs   (roda toda segunda em .github/workflows/dados.yml; também à mão, depois commit e push) */
'use strict';
const fs = require('fs'), path = require('path');
const { buscar } = require('./rede.cjs');
const URL_CVM = 'https://dados.cvm.gov.br/dados/CIA_ABERTA/CAD/DADOS/cad_cia_aberta.csv';
const NORMAL = ['FASE OPERACIONAL', 'FASE PRÉ-OPERACIONAL', ''];

(async () => {
  const r = await buscar(URL_CVM);
  if (!r.ok) throw new Error(`CVM respondeu ${r.status}`);
  const texto = new TextDecoder('latin1').decode(await r.arrayBuffer());
  const linhas = texto.split(/\r?\n/).filter(Boolean);
  const cab = linhas[0].split(';');
  const col = (n) => { const i = cab.indexOf(n); if (i < 0) throw new Error(`Coluna ${n} sumiu do arquivo da CVM`); return i; };
  const C = { cnpj: col('CNPJ_CIA'), nome: col('DENOM_SOCIAL'), sit: col('SIT'), emissor: col('SIT_EMISSOR'), desde: col('DT_INI_SIT_EMISSOR') };
  const empresas = {};
  for (const l of linhas.slice(1)) {
    const c = l.split(';');
    const cnpj = (c[C.cnpj] || '').replace(/\D/g, '');
    const emissor = (c[C.emissor] || '').trim();
    if (cnpj.length !== 14 || NORMAL.includes(emissor) || c[C.sit] === 'CANCELADA') continue;
    // pela raiz do CNPJ (8 dígitos): vale para a matriz e as filiais, porque a CVM às vezes registra uma filial
    const raiz = cnpj.slice(0, 8), atual = empresas[raiz];
    if (!atual || (c[C.desde] || '') > atual[1]) empresas[raiz] = [emissor, c[C.desde] || '', (c[C.nome] || '').trim()];
  }
  // a data só muda quando as companhias mudam: assim a tarefa semanal não grava nada à toa
  const arq = path.join(__dirname, '..', 'dados', 'situacao-cvm.json');
  let antes = null; try { antes = JSON.parse(fs.readFileSync(arq, 'utf8')); } catch (e) { /* primeira vez */ }
  const igual = antes && JSON.stringify(antes.empresas) === JSON.stringify(empresas);
  const saida = { fonte: URL_CVM, atualizado: igual ? antes.atualizado : new Date().toISOString().slice(0, 10), formato: 'raiz do CNPJ (8 dígitos): [situação do emissor, desde (aaaa-mm-dd), razão social na CVM]', empresas };
  fs.writeFileSync(arq, JSON.stringify(saida) + '\n');
  console.log(`${Object.keys(empresas).length} companhias fora da fase operacional normal`);
})().catch((e) => { console.error(e.message); process.exit(1); });
