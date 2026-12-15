// Download dos dados públicos com novas tentativas: os servidores do governo às vezes fecham a conexão ou demoram a
// responder. Até 4 tentativas, com espera de 15, 30 e 45 s. Uma resposta HTTP (mesmo de erro) volta na hora.
async function buscar(url, opts) {
  for (let i = 1; ; i++) {
    try { return await fetch(url, opts); }
    catch (e) {
      if (i >= 4) throw e;
      console.log(`${url}: ${e.cause ? e.cause.message : e.message}; nova tentativa ${i + 1} de 4`);
      await new Promise((ok) => setTimeout(ok, 15000 * i));
    }
  }
}
module.exports = { buscar };
