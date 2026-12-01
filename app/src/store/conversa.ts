import * as Crypto from "expo-crypto";
import Storage from "expo-sqlite/kv-store";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { dataLocal, UM_DIA_EM_MS } from "@/utils/datas";

const DIAS_DE_HISTORICO = 15;

export type Autor = "usuario" | "pet";

export type Mensagem = {
  id: string;
  autor: Autor;
  texto: string;
  criadaEm: string;
};

// Dia (AAAA-MM-DD) em que uma mensagem foi enviada, pelo fuso do celular.
export function diaDaMensagem(mensagem: Mensagem) {
  return dataLocal(new Date(mensagem.criadaEm));
}

// Mensagens enviadas em um dia específico.
export function mensagensDoDia(mensagens: Mensagem[], dia: string) {
  return mensagens.filter((mensagem) => diaDaMensagem(mensagem) === dia);
}

// Dias anteriores a hoje que têm mensagens, do mais recente para o mais antigo.
export function diasAnteriores(mensagens: Mensagem[]) {
  const dias = new Set(mensagens.map(diaDaMensagem));
  dias.delete(dataLocal());
  return [...dias].sort().reverse();
}

type EstadoConversa = {
  mensagens: Mensagem[];
  adicionarMensagem: (autor: Autor, texto: string) => void;
  excluirAntigas: () => void;
};

export const useConversa = create<EstadoConversa>()(
  persist(
    (set) => ({
      mensagens: [],

      adicionarMensagem: (autor, texto) =>
        set((estado) => ({
          mensagens: [
            ...estado.mensagens,
            { id: Crypto.randomUUID(), autor, texto, criadaEm: new Date().toISOString() },
          ],
        })),

      // Apaga as mensagens com mais de 15 dias.
      excluirAntigas: () => {
        const limite = Date.now() - DIAS_DE_HISTORICO * UM_DIA_EM_MS;
        set((estado) => ({
          mensagens: estado.mensagens.filter(
            (mensagem) => new Date(mensagem.criadaEm).getTime() >= limite
          ),
        }));
      },
    }),
    {
      name: "conversa",
      storage: createJSONStorage(() => Storage),
      onRehydrateStorage: () => (estado) => estado?.excluirAntigas(),
    }
  )
);