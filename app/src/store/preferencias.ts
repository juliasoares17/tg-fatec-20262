import Storage from "expo-sqlite/kv-store";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { FUNDO_PADRAO } from "@/constants/fundos";
import { ITENS } from "@/data/itens";
import { estaDesbloqueado, useLoja } from "@/store/loja";
import { diaHoje } from "@/utils/datas";

type EstadoPreferencias = {
  fundoId: string;
  curiosidadeLidaEm: string | null;
  marcarCuriosidadeLida: () => boolean;
  usarFundo: (itemId: string) => boolean;
};

// PreferenciasStore do documento (Tabela 9). Os campos de fundo, som e lembretes
// entram junto com as funcionalidades que os usam.
export const usePreferencias = create<EstadoPreferencias>()(
  persist(
    (set, get) => ({
      curiosidadeLidaEm: null,
      fundoId: FUNDO_PADRAO,

      // Troca o fundo da tela inicial, só se o item for um fundo já desbloqueado na loja.
      usarFundo: (itemId) => {
        const item = ITENS.find((candidato) => candidato.id === itemId);
        if (!item || item.categoria !== "fundo") return false;
        if (!estaDesbloqueado(item, useLoja.getState().desbloqueados)) return false;
        set({ fundoId: itemId });
        return true;
      },

      // Marca a curiosidade como lida hoje. Retorna true só na primeira leitura do dia.
      marcarCuriosidadeLida: () => {
        if (diaHoje(get().curiosidadeLidaEm)) return false;
        set({ curiosidadeLidaEm: new Date().toISOString() });
        return true;
      },
    }),
    { name: "preferencias", storage: createJSONStorage(() => Storage) }
  )
);