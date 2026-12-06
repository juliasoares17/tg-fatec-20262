import Storage from "expo-sqlite/kv-store";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { estaDisponivel, Item, ITENS } from "@/data/itens";
import { usePet } from "@/store/pet";

//um registro por item comprado.
export type ItemDesbloqueado = { itemId: string; desbloqueadoEm: string };

export type ResultadoCompra = "comprado" | "jaDesbloqueado" | "saldoInsuficiente" | "itemInexistente";

// Diz se um item pode ser usado: os de preço zero sempre podem, os outros só depois de comprados.
export function estaDesbloqueado(item: Item, desbloqueados: ItemDesbloqueado[]) {
  return estaDisponivel(item, desbloqueados.map((registro) => registro.itemId));
}

type EstadoLoja = {
  desbloqueados: ItemDesbloqueado[];
  comprar: (itemId: string) => ResultadoCompra;
};

export const useLoja = create<EstadoLoja>()(
  persist(
    (set, get) => ({
      desbloqueados: [],

      // Compra um item: pede à PetStore que desconte o preço e, se der certo, registra o item.
      comprar: (itemId) => {
        const item = ITENS.find((candidato) => candidato.id === itemId);
        if (!item) return "itemInexistente";
        if (estaDesbloqueado(item, get().desbloqueados)) return "jaDesbloqueado";
        if (!usePet.getState().gastarDiamantes(item.preco)) return "saldoInsuficiente";

        set((estado) => ({
          desbloqueados: [...estado.desbloqueados, { itemId, desbloqueadoEm: new Date().toISOString() }],
        }));
        return "comprado";
      },
    }),
    { name: "loja", storage: createJSONStorage(() => Storage) }
  )
);