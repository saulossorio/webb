/* Webb · LinkedIn: ponte entre a página do Webb e a extensão.
   Roda só nas páginas do Webb. Recebe o pedido da página (window.postMessage), passa para o background.js e devolve
   a resposta. Não lê nem muda nada da página além dessas mensagens. */
(() => {
  const origem = location.origin;
  const avisar = () => window.postMessage({ webbExt: 'presente', versao: chrome.runtime.getManifest().version }, origem);
  avisar();
  window.addEventListener('message', (ev) => {
    if (ev.source !== window || ev.origin !== origem || !ev.data) return;
    if (ev.data.webbExt === 'ping') { avisar(); return; }
    if (ev.data.webbExt !== 'pedido') return;
    const { id, url, sessao } = ev.data;
    try {
      chrome.runtime.sendMessage({ webb: 'perfil', url, sessao: !!sessao }, (resp) => {
        const erro = chrome.runtime.lastError;
        window.postMessage({ webbExt: 'resposta', id, resp: resp || { erro: erro ? 'A extensão não respondeu: ' + erro.message : 'A extensão não respondeu.' } }, origem);
      });
    } catch (e) {
      // extensão atualizada ou desligada com a página aberta: a ponte antiga perde a ligação
      window.postMessage({ webbExt: 'resposta', id, resp: { erro: 'A extensão foi atualizada ou desligada. Recarregar a página do Webb.' } }, origem);
    }
  });
})();
