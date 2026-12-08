import * as Crypto from "expo-crypto";
import { armazenamentoSeguro } from "@/persistencia/armazenamentoSeguro";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { usePet } from "@/store/pet";

export type Reflexao = {
  id: string;
  perguntaId: string;
  texto: string;
  criadaEm: string;
  atualizadaEm: string;
};

type EstadoReflexoes = {
  reflexoes: Reflexao[];
  salvar: (perguntaId: string, texto: string) => void;
  editar: (id: string, texto: string) => void;
  remover: (id: string) => void;
};

export const useReflexoes = create<EstadoReflexoes>()(
  persist(
    (set) => ({
      reflexoes: [],

      // Guarda uma reflexão nova e registra a atividade, que gera as recompensas.
      salvar: (perguntaId, texto) => {
        const agora = new Date().toISOString();
        set((estado) => ({
          reflexoes: [
            ...estado.reflexoes,
            { id: Crypto.randomUUID(), perguntaId, texto, criadaEm: agora, atualizadaEm: agora },
          ],
        }));
        usePet.getState().registrarAtividade("reflexao");
      },

      // Altera o texto de uma reflexão; editar não gera recompensa.
      editar: (id, texto) =>
        set((estado) => ({
          reflexoes: estado.reflexoes.map((reflexao) =>
            reflexao.id === id ? { ...reflexao, texto, atualizadaEm: new Date().toISOString() } : reflexao
          ),
        })),

      // Apaga uma reflexão escolhida pelo usuário.
      remover: (id) =>
        set((estado) => ({
          reflexoes: estado.reflexoes.filter((reflexao) => reflexao.id !== id),
        })),
    }),
    { name: "reflexoes", storage: createJSONStorage(() => armazenamentoSeguro) }
  )
);