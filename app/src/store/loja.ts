import { armazenamentoSeguro } from "@/persistencia/armazenamentoSeguro";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { estaDisponivel, Item, ITENS } from "@/data/itens";
import { dataLocal } from "@/utils/datas";
import { usePet } from "@/store/pet";

//um registro por item comprado.
export type ItemDesbloqueado = { itemId: string; desbloqueadoEm: string };

export type ResultadoCompra = "comprado" | "jaDesbloqueado" | "saldoInsuficiente" | "itemInexistente";

// Diz se um item pode ser usado: os de preço zero sempre podem, os outros só depois de comprados.
export function estaDesbloqueado(item: Item, desbloqueados: ItemDesbloqueado[]) {
  return estaDisponivel(item, desbloqueados.map((registro) => registro.itemId));
}

// Temas de curiosidade que entram na seleção de um dia: os grátis e os comprados ANTES desse dia.
// Assim, comprar um tema não troca a curiosidade de hoje, que só muda à meia-noite.
export function temasDeCuriosidadeDoDia(desbloqueados: ItemDesbloqueado[], dia = dataLocal()) {
  return ITENS.filter((item) => item.categoria === "tema-curiosidade")
    .filter((item) => {
      if (item.preco === 0) return true;
      const registro = desbloqueados.find((compra) => compra.itemId === item.id);
      return !!registro && dataLocal(new Date(registro.desbloqueadoEm)) < dia;
    })
    .map((item) => item.id);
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
    { name: "loja", storage: createJSONStorage(() => armazenamentoSeguro) }
  )
);