import * as Crypto from "expo-crypto";
import Storage from "expo-sqlite/kv-store";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { Atividade } from "@/store/pet";
import { diaHoje } from "@/utils/datas";

const DIAS_DE_HISTORICO = 30;
const UM_DIA_EM_MS = 24 * 60 * 60 * 1000;

export type RegistroAtividade = {
  id: string;
  tipo: Atividade;
  concluidaEm: string;
};

type EstadoAtividades = {
  registros: RegistroAtividade[];
  registrar: (tipo: Atividade) => void;
  jaFeitaHoje: (tipo: Atividade) => boolean;
  excluirAntigos: () => void;
};

export const useAtividades = create<EstadoAtividades>()(
  persist(
    (set, get) => ({
      registros: [],

      // Acrescenta uma atividade ao histórico, com o momento atual.
      registrar: (tipo) =>
        set((estado) => ({
          registros: [
            ...estado.registros,
            { id: Crypto.randomUUID(), tipo, concluidaEm: new Date().toISOString() },
          ],
        })),

      // Diz se já existe uma atividade desse tipo registrada hoje.
      jaFeitaHoje: (tipo) =>
        get().registros.some((registro) => registro.tipo === tipo && diaHoje(registro.concluidaEm)),

      // Apaga os registros com mais de 30 dias.
      excluirAntigos: () => {
        const limite = Date.now() - DIAS_DE_HISTORICO * UM_DIA_EM_MS;
        set((estado) => ({
          registros: estado.registros.filter(
            (registro) => new Date(registro.concluidaEm).getTime() >= limite
          ),
        }));
      },
    }),
    {
      name: "atividades",
      storage: createJSONStorage(() => Storage),
      onRehydrateStorage: () => (estado) => estado?.excluirAntigos(),
    }
  )
);