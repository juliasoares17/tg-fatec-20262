//Configuração dos testes unitários
module.exports = {
  preset: "jest-expo",
  // Roda antes de tudo: fixa o fuso de Brasília, para o T01 dar o mesmo resultado em qualquer computador.
  globalSetup: "<rootDir>/jest.globalSetup.js",
  // Roda antes de cada arquivo de teste - troca os recursos do celular por versões falsas.
  setupFiles: ["<rootDir>/jest.setup.js"],
  // Faz o "@/" dos imports funcionar nos testes, como no app
  moduleNameMapper: { "^@/(.*)$": "<rootDir>/src/$1" },
  testMatch: ["<rootDir>/src/**/*.test.ts"],
};