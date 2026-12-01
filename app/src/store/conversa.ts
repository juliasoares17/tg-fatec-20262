import * as Crypto from "expo-crypto";
import Storage from "expo-sqlite/kv-store";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { diaHoje } from "@/utils/datas";

export type Papel = "usuario" | "pet";

export type Mensagem = {
  id: string;
  papel: Papel;
  texto: string;
  criadaEm: string;
};

type EstadoConversa = {
  mensagens: Mensagem[];
  adicionarMensagem: (papel: Papel, texto: string) => void;
  descartarMensagensAntigas: () => void;
};

export const useConversa = create<EstadoConversa>()(
  persist(
    (set) => ({
      mensagens: [],

      adicionarMensagem: (papel, texto) =>
        set((estado) => ({
          mensagens: [
            ...estado.mensagens,
            { id: Crypto.randomUUID(), papel, texto, criadaEm: new Date().toISOString() },
          ],
        })),

      descartarMensagensAntigas: () =>
        set((estado) => ({
          mensagens: estado.mensagens.filter((mensagem) => diaHoje(mensagem.criadaEm)),
        })),
    }),
    {
      name: "conversa",
      storage: createJSONStorage(() => Storage),
      onRehydrateStorage: () => (estado) => estado?.descartarMensagensAntigas(),
    }
  )
);