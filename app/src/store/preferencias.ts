import Storage from "expo-sqlite/kv-store";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { FUNDO_PADRAO } from "@/constants/fundos";
import { SOM_PADRAO } from "@/constants/sons";
import { ITENS, CategoriaItem } from "@/data/itens";
import { estaDesbloqueado, useLoja } from "@/store/loja";
import { diaHoje } from "@/utils/datas";

// Diz se um item existe, é da categoria certa e já foi desbloqueado na loja.
function podeUsar(itemId: string, categoria: CategoriaItem) {
  const item = ITENS.find((candidato) => candidato.id === itemId);
  return !!item && item.categoria === categoria && estaDesbloqueado(item, useLoja.getState().desbloqueados);
}

type EstadoPreferencias = {
  fundoId: string;
  somAmbienteId: string;
  curiosidadeLidaEm: string | null;
  usarSom: (itemId: string) => boolean;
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

      // Troca o fundo da tela inicial, só se for um fundo já desbloqueado na loja.
      usarFundo: (itemId) => {
        if (!podeUsar(itemId, "fundo")) return false;
        set({ fundoId: itemId });
        return true;
      },

      somAmbienteId: SOM_PADRAO,

      // Troca o som ambiente, só se for um som já desbloqueado na loja.
      usarSom: (itemId) => {
        if (!podeUsar(itemId, "som")) return false;
        set({ somAmbienteId: itemId });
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