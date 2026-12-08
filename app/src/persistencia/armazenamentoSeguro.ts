import * as Crypto from "expo-crypto";
import * as SecureStore from "expo-secure-store";
import * as SQLite from "expo-sqlite";
import type { StateStorage } from "zustand/middleware";

const NOME_DA_CHAVE = "chave-do-banco";

// Busca a chave do banco no cofre do celular - na primeira vez, cria uma aleatória e a guarda.
function obterChave() {
  let chave = SecureStore.getItem(NOME_DA_CHAVE);
  if (!chave) {
    chave = Crypto.randomUUID() + Crypto.randomUUID();
    SecureStore.setItem(NOME_DA_CHAVE, chave);
  }
  return chave;
}

// Abre o banco criptografado (SQLCipher) e garante a tabela de armazenamento.
const banco = SQLite.openDatabaseSync("pipoca.db");
banco.execSync(`PRAGMA key = '${obterChave()}'`);
banco.execSync("CREATE TABLE IF NOT EXISTS armazenamento (chave TEXT PRIMARY KEY NOT NULL, valor TEXT NOT NULL)");

// Camada de persistência usada pelas stores do Zustand - tudo é gravado no banco criptografado.
export const armazenamentoSeguro: StateStorage = {
  getItem: (chave) =>
    banco.getFirstSync<{ valor: string }>("SELECT valor FROM armazenamento WHERE chave = ?", [chave])?.valor ?? null,
  setItem: (chave, valor) => {
    banco.runSync("INSERT OR REPLACE INTO armazenamento (chave, valor) VALUES (?, ?)", [chave, valor]);
  },
  removeItem: (chave) => {
    banco.runSync("DELETE FROM armazenamento WHERE chave = ?", [chave]);
  },
};