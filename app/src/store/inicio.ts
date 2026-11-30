import * as Crypto from "expo-crypto";
import Storage from "expo-sqlite/kv-store";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type Meta = {
  id: string;
  titulo: string;
  concluidaEm: string | null;
};

export function hoje(dataIso: string | null) {
  return !!dataIso && new Date(dataIso).toDateString() === new Date().toDateString();
}

const METAS_INICIAIS = ["Beber água", "Escovar os dentes", "Fazer uma pausa para alongar", "Comer uma fruta"];

type EstadoInicio = {
  metas: Meta[];
  curiosidadeLidaEm: string | null;
  adicionarMeta: (titulo: string) => void;
  removerMeta: (id: string) => void;
  concluirMeta: (id: string) => boolean;
  marcarCuriosidadeLida: () => boolean;
};

export const useInicio = create<EstadoInicio>()(
  persist(
    (set, get) => ({
      metas: METAS_INICIAIS.map((titulo) => ({ id: Crypto.randomUUID(), titulo, concluidaEm: null })),
      curiosidadeLidaEm: null,

      adicionarMeta: (titulo) =>
        set((estado) => ({
          metas: [...estado.metas, { id: Crypto.randomUUID(), titulo, concluidaEm: null }],
        })),

      removerMeta: (id) =>
        set((estado) => ({ metas: estado.metas.filter((meta) => meta.id !== id) })),

      // Retorna true só se a meta foi concluída AGORA (e não já estava concluída hoje)
      concluirMeta: (id) => {
        const meta = get().metas.find((item) => item.id === id);
        if (!meta || hoje(meta.concluidaEm)) return false;

        set((estado) => ({
          metas: estado.metas.map((item) =>
            item.id === id ? { ...item, concluidaEm: new Date().toISOString() } : item
          ),
        }));
        return true;
      },

      marcarCuriosidadeLida: () => {
        if (hoje(get().curiosidadeLidaEm)) return false;
        set({ curiosidadeLidaEm: new Date().toISOString() });
        return true;
      },
    }),
    { name: "inicio", storage: createJSONStorage(() => Storage) }
  )
);