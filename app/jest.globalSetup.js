// Os testes rodam como se o computador estivesse no horário de Brasília
module.exports = async () => {
  process.env.TZ = "America/Sao_Paulo";
};