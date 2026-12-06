/* Webb · LinkedIn: ponte entre a página do Webb e a extensão.
   Roda só nas páginas do Webb. Recebe o pedido da página (window.postMessage), passa para o background.js e devolve
   a resposta. Não lê nem muda nada da página além dessas mensagens. */
(() => {
  const api = globalThis.browser || globalThis.chrome; // Safari e Firefox: browser.*; Chrome e derivados: chrome.*
  const origem = location.origin;
  const avisar = () => window.postMessage({ webbExt: 'presente', versao: api.runtime.getManifest().version }, origem);
  avisar();
  // perfil lido no LinkedIn (clique no ícone): o background.js entrega aqui e a ponte passa para a página
  api.runtime.onMessage.addListener((msg, remetente, responder) => {
    if (!msg || msg.webb !== 'perfil-aberto') return false;
    window.postMessage({ webbExt: 'perfil-aberto', dados: msg.dados }, origem);
    responder(true);
    return false;
  });
  window.addEventListener('message', (ev) => {
    if (ev.source !== window || ev.origin !== origem || !ev.data) return;
    if (ev.data.webbExt === 'ping') { avisar(); return; }
    if (ev.data.webbExt !== 'pedido') return;
    const { id, url } = ev.data;
    const responder = (resp) => window.postMessage({ webbExt: 'resposta', id, resp }, origem);
    try {
      Promise.resolve(api.runtime.sendMessage({ webb: 'perfil', url }))
        .then((resp) => responder(resp || { erro: 'A extensão não respondeu.' }), (e) => responder({ erro: 'A extensão não respondeu: ' + (e && e.message ? e.message : e) }));
    } catch (e) {
      // extensão atualizada ou desligada com a página aberta: a ponte antiga perde a ligação
      window.postMessage({ webbExt: 'resposta', id, resp: { erro: 'A extensão foi atualizada ou desligada. Recarregar a página do Webb.' } }, origem);
    }
  });
})();
