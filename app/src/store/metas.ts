import * as Crypto from "expo-crypto";
import { armazenamentoSeguro } from "@/persistencia/armazenamentoSeguro";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { diaHoje } from "@/utils/datas";

export type Meta = {
  id: string;
  titulo: string;
  concluidaEm: string | null;
};

const METAS_INICIAIS = ["Beber água", "Escovar os dentes", "Fazer uma pausa para alongar", "Comer uma fruta"];

type EstadoMetas = {
  metas: Meta[];
  adicionarMeta: (titulo: string) => void;
  removerMeta: (id: string) => void;
  concluirMeta: (id: string) => boolean;
};

// MetasStore do documento: as metas diárias do usuário (RF03).
export const useMetas = create<EstadoMetas>()(
  persist(
    (set, get) => ({
      metas: METAS_INICIAIS.map((titulo) => ({ id: Crypto.randomUUID(), titulo, concluidaEm: null })),

      adicionarMeta: (titulo) =>
        set((estado) => ({
          metas: [...estado.metas, { id: Crypto.randomUUID(), titulo, concluidaEm: null }],
        })),

      removerMeta: (id) =>
        set((estado) => ({ metas: estado.metas.filter((meta) => meta.id !== id) })),

      // Retorna true só se a meta foi concluída AGORA (e não já estava concluída hoje).
      concluirMeta: (id) => {
        const meta = get().metas.find((item) => item.id === id);
        if (!meta || diaHoje(meta.concluidaEm)) return false;

        set((estado) => ({
          metas: estado.metas.map((item) =>
            item.id === id ? { ...item, concluidaEm: new Date().toISOString() } : item
          ),
        }));
        return true;
      },
    }),
    { name: "metas", storage: createJSONStorage(() => armazenamentoSeguro) }
  )
);