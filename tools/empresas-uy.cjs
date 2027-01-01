#!/usr/bin/env node
/* Gera dados/uy/<bloco>.json: as empresas do Uruguai por RUT, de duas bases do catálogo de dados abertos (catalogodatos.gub.uy):
   o RUPE (fornecedores do Estado, ARCE, um CSV por mês) e o DEI (empresas industriais, MIEM). O catálogo não libera a
   leitura pelo navegador (CORS).
   As duas bases misturam empresas com pessoas físicas de empresa unipessoal, que têm o mesmo formato de RUT. Só entram os
   nomes com forma jurídica ou de instituição (FORMA); na dúvida, o registro fica de fora.
   Cada bloco guarda um prefixo de 5 dígitos do RUT, e o navegador baixa só o bloco do RUT buscado. Os textos repetidos
   (estado, localidade, departamento, atividade) ficam numa lista só em dados/uy/info.json.
   Uso: node tools/empresas-uy.cjs [rupe.csv dei.csv]   (sem os arquivos: baixa os mais novos). */
'use strict';
const fs = require('fs'), path = require('path');
const { buscar } = require('./rede.cjs');
const CKAN = 'https://catalogodatos.gub.uy/api/3/action/';
const saida = path.join(__dirname, '..', 'dados', 'uy');
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'setiembre', 'octubre', 'noviembre', 'diciembre'];

// Siglas só no fim do nome ou antes de pontuação: "DE SA PEREIRA JUAN" é uma pessoa, "SINDATEL SA" é uma empresa.
// Sociedade de fato (S.H.) leva o nome dos sócios e fica de fora.
const SIGLA = /(?:^|[\s.,])(?:S\.?\s?A\.?\s?S?|S\.?\s?R\.?\s?L|S\.?\s?C|LTDA|INC|LLC|CORP|GMBH|LTD|CIA|S\.?\s?A\.?\s?D)\.?(?=$|\s*[-,(/"]|\s+SUC)/;
const PALAVRA = /\b(SOCIEDAD|LIMITADA|COOPERATIVA|COOP|ASOCIACION|FUNDACION|CONSORCIO|SUCURSAL|FIDEICOMISO|CLUB|INSTITUTO|UNIVERSIDAD|COMPANIA|INTENDENCIA|ADMINISTRACION NACIONAL|COOPERADORA)\b|^(BANCO|CAMARA|FEDERACION|SINDICATO|MINISTERIO)\b/; // as do fim também são sobrenomes: só no começo
const semAcento = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().trim();
const empresa = (nome) => { const n = semAcento(nome); return !/SOCIEDAD DE HECHO|\bS\.?\s?H\.?$|SUCESORES|SUCESION/.test(n) && (SIGLA.test(n) || PALAVRA.test(n)); };

// RUT: 12 dígitos; o último confere com os pesos 4 3 2 9 8 7 6 5 4 3 2 (conferido em 107 mil RUT do RUPE, com 4 exceções)
const dv = (d) => (11 - [4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2].reduce((a, p, i) => a + p * +d[i], 0) % 11) % 11;
const valido = (d) => /^\d{12}$/.test(d) && dv(d) === +d[11];

// CSV com aspas e quebras de linha dentro do campo
function lerCSV(txt, sep) {
  const linhas = []; let campo = '', linha = [], aspas = false;
  for (let i = 0; i < txt.length; i++) {
    const ch = txt[i];
    if (aspas) { if (ch === '"') { if (txt[i + 1] === '"') { campo += '"'; i++; } else aspas = false; } else campo += ch; }
    else if (ch === '"' && campo === '') aspas = true;
    else if (ch === sep) { linha.push(campo); campo = ''; }
    else if (ch === '\n') { linha.push(campo.replace(/\r$/, '')); linhas.push(linha); linha = []; campo = ''; }
    else campo += ch;
  }
  if (campo || linha.length) { linha.push(campo); linhas.push(linha); }
  const cab = linhas.shift().map((x) => x.replace(/^\ufeff/, '').trim());
  return linhas.map((l) => Object.fromEntries(cab.map((c, i) => [c, (l[i] || '').replace(/\s+/g, ' ').trim()])));
}
// conjunto que não existe: o catálogo responde HTTP 200 com uma página HTML
const pacote = async (id) => { const r = await buscar(CKAN + 'package_show?id=' + id); return r.ok && /json/.test(r.headers.get('content-type') || '') ? (await r.json()).result.resources.filter((x) => /csv/i.test(x.format)) : null; };
const texto = async (url) => { const r = await buscar(url); if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`); return r.text(); };

// o CSV do mês mais novo; em janeiro o conjunto do ano pode não existir ainda e vale o do ano anterior
async function rupeMaisNovo() {
  for (let ano = new Date().getFullYear(), i = 0; i < 2; i++, ano--) {
    const achados = (await pacote(`arce-registro-unico-de-proveedores-del-estado-rupe-${ano}`) || [])
      .map((r) => ({ url: r.url, mes: MESES.findIndex((m) => r.url.toLowerCase().includes(m)) })).filter((r) => r.mes >= 0).sort((a, b) => b.mes - a.mes);
    if (achados.length) return { texto: await texto(achados[0].url), mes: `${ano}-${String(achados[0].mes + 1).padStart(2, '0')}` };
  }
  throw new Error('ARCE: nenhum CSV do RUPE no catálogo');
}

(async () => {
  const [arqRupe, arqDei] = process.argv.slice(2);
  const rupe = arqRupe ? { texto: fs.readFileSync(arqRupe, 'utf8'), mes: new Date().toISOString().slice(0, 7) } : await rupeMaisNovo();
  let dei, deiData = '';
  if (arqDei) dei = fs.readFileSync(arqDei, 'utf8');
  else { const r = (await pacote('miem-dei') || []).filter((x) => /empresasdei/i.test(x.url))[0]; if (!r) throw new Error('MIEM: nenhum CSV do DEI no catálogo'); dei = await texto(r.url); deiData = String(r.last_modified || '').slice(0, 10); }
  const textos = [], idx = new Map();
  const t = (s) => { s = String(s || '').trim(); if (!s || /^(S\/D|SIN DATO)$/i.test(s)) return -1; if (!idx.has(s)) { idx.set(s, textos.length); textos.push(s); } return idx.get(s); };
  const v = (s) => (/^(S\/D|SIN DATO|-)?$/i.test(s || '') ? '' : s);
  const emp = {}; let nRupe = 0, nDei = 0;
  // [razão social, estado no RUPE, domicílio, localidade, departamento, dados do DEI ou nada]
  for (const r of lerCSV(rupe.texto, ';')) {
    const rut = r.identificacion_prov;
    if (!valido(rut) || !empresa(r.denominacion_social_prov)) continue;
    emp[rut] = [r.denominacion_social_prov, t(r.estado_prov), v(r.domicilio_fiscal), t(r.localidad_prov), t(r.departamento_prov)]; nRupe++;
  }
  // DEI: [CIIU, descrição, nome comercial, endereço, departamento, telefone, e-mail, site, estado]
  for (const r of lerCSV(dei, ',')) {
    const rut = r.RUT, nome = r['Denominación Social'];
    if (!valido(rut) || !(emp[rut] || empresa(nome))) continue;
    const e = emp[rut] = emp[rut] || [nome, -1, '', -1, -1];
    e[5] = [v(r['Código CIIU principal']), t(r['Descripción Código CIIU principal']), v(r['Nombre comercial']), v(r['Dirección Estab. Principal']), t(r['Departamento Estab. Principal']), v(r['Número de teléfono']), v(r['Email público']), v(r['Sitio web']), t(r['Estado de la empresa'])]; nDei++;
  }
  if (nRupe < 20000 || nDei < 500) { console.error(`Poucas empresas lidas (RUPE ${nRupe}, DEI ${nDei}): os arquivos não foram alterados.`); process.exit(1); }
  const blocos = {};
  for (const [rut, r] of Object.entries(emp)) (blocos[rut.slice(0, 5)] = blocos[rut.slice(0, 5)] || {})[rut] = r;
  fs.rmSync(saida, { recursive: true, force: true });
  fs.mkdirSync(saida, { recursive: true });
  for (const [b, x] of Object.entries(blocos)) fs.writeFileSync(path.join(saida, b + '.json'), JSON.stringify(x));
  fs.writeFileSync(path.join(saida, 'info.json'), JSON.stringify({ atualizado: rupe.mes, dei: deiData, empresas: Object.keys(emp).length, industriais: nDei, blocos: Object.keys(blocos).length, fonte: 'https://catalogodatos.gub.uy/', textos }) + '\n');
  console.log('RUPE de', rupe.mes, ':', nRupe, 'empresas; DEI:', nDei, '; total', Object.keys(emp).length, 'em', Object.keys(blocos).length, 'blocos');
})().catch((e) => { console.error(e); process.exit(1); });
