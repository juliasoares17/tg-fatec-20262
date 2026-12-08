// Nos testes não existe celular - o banco, o cofre e outros recursos nativos viram versões em memória

// Armazenamento - um "dicionário" em memória no lugar do SQLite criptografado
jest.mock("@/persistencia/armazenamentoSeguro", () => {
  const dados = new Map();
  return {
    armazenamentoSeguro: {
      getItem: (chave) => dados.get(chave) ?? null,
      setItem: (chave, valor) => {
        dados.set(chave, valor);
      },
      removeItem: (chave) => {
        dados.delete(chave);
      },
    },
  };
});

// Identificadores aleatórios sem depender do módulo nativo
jest.mock("expo-crypto", () => ({
  randomUUID: () => Math.random().toString(36).slice(2),
}));

// A voz do pet não é usada nas regras testadas
jest.mock("expo-speech", () => ({ speak: jest.fn(), stop: jest.fn() }));