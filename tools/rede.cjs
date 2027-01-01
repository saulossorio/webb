// Download dos dados públicos com novas tentativas: os servidores do governo às vezes fecham a conexão ou demoram a
// responder. Até 4 tentativas, com espera de 15, 30 e 45 s, quando não há conexão ou o servidor falha (HTTP 429 e 5xx).
// As outras respostas voltam na hora, mesmo as de erro: um 404 diz que o arquivo do ano não saiu.
async function buscar(url, opts) {
  for (let i = 1; ; i++) {
    let motivo;
    try {
      const r = await fetch(url, opts);
      if ((r.status !== 429 && r.status < 500) || i >= 4) return r;
      motivo = 'HTTP ' + r.status;
    } catch (e) {
      if (i >= 4) throw e;
      motivo = e.cause ? e.cause.message : e.message;
    }
    console.log(`${url}: ${motivo}; nova tentativa ${i + 1} de 4`);
    await new Promise((ok) => setTimeout(ok, 15000 * i));
  }
}
module.exports = { buscar };
