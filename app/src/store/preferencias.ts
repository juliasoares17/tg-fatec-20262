import Storage from "expo-sqlite/kv-store";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { diaHoje } from "@/utils/datas";

type EstadoPreferencias = {
  curiosidadeLidaEm: string | null;
  marcarCuriosidadeLida: () => boolean;
};

// PreferenciasStore do documento (Tabela 9). Os campos de fundo, som e lembretes
// entram junto com as funcionalidades que os usam.
export const usePreferencias = create<EstadoPreferencias>()(
  persist(
    (set, get) => ({
      curiosidadeLidaEm: null,

      // Marca a curiosidade como lida hoje. Retorna true só na primeira leitura do dia (RF12).
      marcarCuriosidadeLida: () => {
        if (diaHoje(get().curiosidadeLidaEm)) return false;
        set({ curiosidadeLidaEm: new Date().toISOString() });
        return true;
      },
    }),
    { name: "preferencias", storage: createJSONStorage(() => Storage) }
  )
);