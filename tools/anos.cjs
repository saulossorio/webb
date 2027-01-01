// Anos das demonstrações anuais. De janeiro a maio, o último ano fechado ainda não saiu para a maior parte das empresas (a CVM
// recebe as demonstrações até 31 de março, e a ANS publica o 4º trimestre depois). Nesses meses a leitura volta um ano a mais,
// e cada empresa fica com os seus n anos mais novos: a virada do ano não apaga o ano mais antigo de quem não publicou o novo.
function anosFechados(n, hoje = new Date()) {
  const ultimo = hoje.getFullYear() - 1;
  return Array.from({ length: n + (hoje.getMonth() < 5 ? 1 : 0) }, (_, i) => ultimo - i);
}
// { ano: valor } só com os n anos mais novos
const maisNovos = (porAno, n) => Object.fromEntries(Object.entries(porAno).sort((a, b) => b[0] - a[0]).slice(0, n));
module.exports = { anosFechados, maisNovos };
