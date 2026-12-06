/* Webb · LinkedIn: busca os dados de um perfil do LinkedIn para o Webb. Dois caminhos:

   1. Endereço colado no Webb: pede a página pública do perfil, a mesma que qualquer pessoa vê sem login, sem enviar
      cookies, e devolve os dados estruturados que o LinkedIn publica nela (JSON-LD do schema.org: pessoa, cargos,
      formação, posts). O pedido sai do navegador e da conexão de quem usa o Webb, como uma visita comum.

   2. Perfil aberto no LinkedIn: a pessoa abre o perfil no próprio LinkedIn e clica no ícone do Webb na barra do
      navegador. A extensão lê o que está na tela (cargos com datas, formação, aptidões, certificações, idiomas e, se a
      janela "Informações de contato" estiver aberta, o contato), junta a página pública (posts) e entrega ao Webb.
      Só lê a página que a pessoa abriu, quando ela clica; não faz pedidos escondidos ao LinkedIn com a sessão.

   Um pedido por vez e no mínimo 3 segundos entre leituras da página pública. Nada é guardado na extensão. */
const api = globalThis.browser || globalThis.chrome; // Safari e Firefox: browser.*; Chrome e derivados: chrome.*
const LI = 'https://www.linkedin.com';
const WEBB = 'https://saulossorio.github.io/webb/';
const ehWebb = (u) => /^https:\/\/saulossorio\.github\.io\/webb\/|^http:\/\/localhost:8765\//.test(String(u || ''));
const INTERVALO = 3000;
let ultimo = 0;
let fila = Promise.resolve();

api.runtime.onMessage.addListener((msg, sender, responder) => {
  if (!msg || msg.webb !== 'perfil') return false;
  fila = fila.then(() => buscar(msg)).then(responder, (e) => responder({ erro: e && e.message ? e.message : String(e) }));
  return true; // resposta assíncrona
});

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
async function vez() { const d = INTERVALO - (Date.now() - ultimo); if (d > 0) await esperar(d); ultimo = Date.now(); }

function idDoPerfil(url) {
  const m = String(url || '').trim().match(/^(?:https?:\/\/)?(?:[a-z]{2,3}\.|www\.)?linkedin\.com\/in\/([^/?#\s]+)/i);
  if (!m) throw new Error('Endereço inválido: precisa ser um perfil do LinkedIn (linkedin.com/in/...).');
  const id = decodeURIComponent(m[1]);
  if (!/^[\p{L}\p{N}\-_.%]{2,100}$/u.test(id)) throw new Error('Endereço inválido: o identificador do perfil tem caracteres inesperados.');
  return id;
}

const entidades = (s) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
function lerJSONLD(html) {
  const blocos = [];
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { blocos.push(JSON.parse(m[1])); } catch (e) { try { blocos.push(JSON.parse(entidades(m[1]))); } catch (e2) { /* bloco ilegível: ignora */ } }
  }
  return blocos;
}
const meta = (html, re) => { const m = html.match(re); return m ? entidades(m[1]).trim() : ''; };

async function publico(id) {
  await vez();
  const url = `${LI}/in/${encodeURIComponent(id)}`; // sem a barra final: com ela o LinkedIn redireciona, e o Safari falhava ("Load failed")
  let r;
  try { r = await fetch(url, { credentials: 'omit', redirect: 'follow', cache: 'no-store' }); }
  catch (e) { return { erro: `A leitura da página pública falhou (${e && e.message ? e.message : e}).` }; }
  if (r.status === 404) return { erro: 'Perfil não encontrado no LinkedIn.', status: 404 };
  if (r.status === 999 || /authwall|\/login|checkpoint/.test(r.url)) return { erro: 'O LinkedIn pediu login para mostrar este perfil a esta conexão.', status: r.status, bloqueado: true };
  if (!r.ok) return { erro: `O LinkedIn respondeu com erro ${r.status}.`, status: r.status };
  const html = await r.text();
  const jsonld = lerJSONLD(html);
  if (!jsonld.length) return { erro: 'A página pública do perfil veio sem dados estruturados. O perfil pode ser visível só para quem tem login.', status: r.status, bloqueado: true };
  return { url, jsonld, titulo: meta(html, /<title>([\s\S]*?)<\/title>/), descricao: meta(html, /<meta name="description" content="([^"]*)"/) };
}

async function buscar({ url }) {
  const id = idDoPerfil(url);
  return { id, publico: await publico(id), pagina: null, versao: api.runtime.getManifest().version, buscado: new Date().toISOString() };
}

/* 2. Perfil aberto no LinkedIn. Roda dentro da aba do perfil (scripting.executeScript, com a permissão dada pelo clique
   no ícone) e lê o que a página mostra. Cada seção do perfil tem uma âncora com id (experience, education, skills...);
   cada item da lista tem as linhas visíveis em span[aria-hidden="true"]. Um item com subitens é uma empresa com vários
   cargos. O Webb organiza as linhas (organizarPerfil). */
function lerPaginaDoPerfil() {
  const txt = (el) => (el ? el.innerText || el.textContent || '' : '').replace(/\s+/g, ' ').trim();
  const linhasDe = (li) => {
    const l = [...li.querySelectorAll('span[aria-hidden="true"]')].filter((sp) => sp.closest('li') === li).map(txt).filter(Boolean);
    return l.filter((x, i) => x !== l[i - 1]);
  };
  const secao = (id) => { const a = document.getElementById(id); return a ? a.closest('section') : null; };
  const itens = (id) => {
    const s = secao(id); if (!s) return [];
    return [...s.querySelectorAll('li')].filter((li) => !li.parentElement.closest('li') && linhasDe(li).length).map((li) => {
      const empresa = li.querySelector('a[href*="/company/"], a[href*="/school/"]');
      return { linhas: linhasDe(li), sub: [...li.querySelectorAll('li')].map(linhasDe).filter((x) => x.length), url: empresa ? empresa.href.split('?')[0] : '' };
    });
  };
  const topo = document.querySelector('main section');
  const contato = [];
  const dlg = document.querySelector('[role="dialog"]');
  if (dlg && (/contact-info/.test(location.pathname) || dlg.querySelector('a[href^="mailto:"]'))) {
    dlg.querySelectorAll('section').forEach((s) => {
      const tipo = txt(s.querySelector('h3, h2'));
      const valores = [...s.querySelectorAll('a, li span, li')].map((a) => (a.href && /^mailto:/.test(a.href) ? a.href.slice(7) : a.href && /^https?:/.test(a.href) ? a.href : txt(a))).filter(Boolean);
      if (tipo) contato.push({ tipo, valores: [...new Set(valores)] });
    });
  }
  const json = [];
  document.querySelectorAll('code[id^="bpr-guid"]').forEach((c) => { const t = c.textContent || ''; if (/Position|Education/.test(t)) { try { json.push(JSON.parse(t)); } catch (e) { /* ignora */ } } });
  return {
    url: location.href.split('?')[0],
    nome: txt(document.querySelector('main h1')),
    headline: txt(topo && topo.querySelector('.text-body-medium')),
    local: txt(topo && topo.querySelector('.text-body-small.inline')),
    sobre: secao('about') ? [...secao('about').querySelectorAll('span[aria-hidden="true"]')].map(txt).filter(Boolean).slice(1).join('\n') : '',
    experiencia: itens('experience'), formacao: itens('education'), habilidades: itens('skills'),
    certificacoes: itens('licenses_and_certifications'), idiomas: itens('languages'),
    contato, json,
  };
}

async function marcar(tabId, texto, cor) {
  try { await api.action.setBadgeBackgroundColor({ color: cor || '#5b8a1f', tabId }); await api.action.setBadgeText({ text: texto, tabId }); } catch (e) { /* sem marca */ }
}
async function entregarAoWebb(dados) {
  // todas as abas, filtradas aqui: o Safari não aceita a lista de endereços no tabs.query
  let aba = (await api.tabs.query({})).find((t) => ehWebb(t.url));
  if (aba) { await api.tabs.update(aba.id, { active: true }); try { await api.windows.update(aba.windowId, { focused: true }); } catch (e) { /* sem janelas */ } }
  else aba = await api.tabs.create({ url: WEBB + '#/scraper/linkedin' });
  for (let i = 0; i < 40; i++) {
    try { if (await api.tabs.sendMessage(aba.id, { webb: 'perfil-aberto', dados })) return; } catch (e) { /* a página ainda carrega */ }
    await esperar(500);
  }
  throw new Error('O Webb não respondeu.');
}
// Clique no ícone. Se algo falha, a extensão mostra o motivo no Webb (e no texto do ícone, ao passar o mouse).
api.action.onClicked.addListener(async (tab) => {
  const m = String(tab.url || '').match(/linkedin\.com\/in\/([^/?#]+)/);
  const msg = (e) => (e && e.message ? e.message : String(e));
  if (!m) {
    await marcar(tab.id, '?', '#b45309');
    try { await api.action.setTitle({ tabId: tab.id, title: 'Abrir um perfil do LinkedIn (linkedin.com/in/...) e clicar de novo' }); } catch (e) { /* sem título */ }
    return;
  }
  await marcar(tab.id, '…');
  const id = decodeURIComponent(m[1]);
  let etapa = 'ler a página do perfil', pagina = null;
  try {
    const [res] = await api.scripting.executeScript({ target: { tabId: tab.id }, func: lerPaginaDoPerfil });
    pagina = (res && res.result) || null;
    if (!pagina) throw new Error('a leitura não devolveu resultado');
    etapa = 'ler a página pública';
    const pub = await publico(id);
    etapa = 'abrir o Webb';
    await entregarAoWebb({ id, publico: pub, pagina, versao: api.runtime.getManifest().version, buscado: new Date().toISOString() });
    await marcar(tab.id, '');
    try { await api.action.setTitle({ tabId: tab.id, title: 'Levar este perfil ao Webb' }); } catch (e) { /* sem título */ }
  } catch (e) {
    const erro = `A extensão não conseguiu ${etapa} (${msg(e)}).`;
    await marcar(tab.id, '!', '#b91c1c');
    try { await api.action.setTitle({ tabId: tab.id, title: erro }); } catch (e2) { /* sem título */ }
    if (etapa !== 'abrir o Webb') { try { await entregarAoWebb({ id, erro, versao: api.runtime.getManifest().version }); } catch (e2) { /* sem Webb */ } }
  }
});
