/* Webb · LinkedIn: busca os dados de um perfil do LinkedIn para o Webb.

   Sem sessão (padrão): pede a página pública do perfil, a mesma que qualquer pessoa vê sem login, sem enviar cookies,
   e devolve os dados estruturados que o LinkedIn publica nela (JSON-LD do schema.org: pessoa, cargos, formação, posts).
   O pedido sai do navegador e da conexão de quem usa o Webb, como uma visita normal; nada é disfarçado.

   Com sessão (só quando a pessoa liga "Usar minha sessão" no Webb): usa a sessão do LinkedIn já aberta neste navegador
   para ler o perfil completo e o contato, como o próprio site faz. A pessoa visitada vê a visita em "Quem viu seu perfil".

   Um pedido por vez e no mínimo 3 segundos entre visitas ao LinkedIn. Nada é guardado na extensão. */
const api = globalThis.browser || globalThis.chrome; // Safari e Firefox: browser.*; Chrome e derivados: chrome.*
const LI = 'https://www.linkedin.com';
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
  return {
    url, jsonld,
    titulo: meta(html, /<title>([\s\S]*?)<\/title>/),
    descricao: meta(html, /<meta name="description" content="([^"]*)"/),
  };
}

async function sessao(id) {
  const c = await api.cookies.get({ url: LI, name: 'JSESSIONID' });
  const logado = await api.cookies.get({ url: LI, name: 'li_at' });
  if (!c || !logado) return { erro: 'Não há sessão do LinkedIn aberta neste navegador. Entrar no LinkedIn e tentar de novo.' };
  const cabecalhos = {
    'csrf-token': c.value.replace(/"/g, ''),
    'x-restli-protocol-version': '2.0.0',
    accept: 'application/vnd.linkedin.normalized+json+2.1',
  };
  const ler = async (caminho) => {
    await vez();
    try {
      const r = await fetch(`${LI}/voyager/api${caminho}`, { credentials: 'include', headers: cabecalhos, cache: 'no-store' });
      return { status: r.status, json: r.ok ? await r.json() : null };
    } catch (e) { return { status: 0, json: null, falha: e && e.message ? e.message : String(e) }; }
  };
  const p = encodeURIComponent(id);
  const perfil = await ler(`/identity/profiles/${p}/profileView`);
  const contato = await ler(`/identity/profiles/${p}/profileContactInfo`);
  const habilidades = await ler(`/identity/profiles/${p}/skills?count=100`);
  const st = `perfil ${perfil.status || perfil.falha}, contato ${contato.status || contato.falha}, aptidões ${habilidades.status || habilidades.falha}`;
  if ([perfil, contato, habilidades].every((x) => !x.json)) return { erro: `O LinkedIn não entregou os dados com a sessão (${st}).`, status: { perfil: perfil.status, contato: contato.status, habilidades: habilidades.status } };
  return { status: { perfil: perfil.status, contato: contato.status, habilidades: habilidades.status }, perfil: perfil.json, contato: contato.json, habilidades: habilidades.json };
}

async function buscar({ url, sessao: comSessao }) {
  const id = idDoPerfil(url);
  const pub = await publico(id);
  const ses = comSessao ? await sessao(id) : null;
  return { id, publico: pub, sessao: ses, versao: api.runtime.getManifest().version, buscado: new Date().toISOString() };
}
