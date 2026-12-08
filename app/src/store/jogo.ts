import { armazenamentoSeguro } from "@/persistencia/armazenamentoSeguro";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { usePet } from "@/store/pet";

type EstadoJogo = {
  maiorSequencia: number;
  ultimaPartidaEm: string | null;
  registrarPartida: (sequencia: number) => boolean;
};

export const useJogo = create<EstadoJogo>()(
  persist(
    (set, get) => ({
      maiorSequencia: 0,
      ultimaPartidaEm: null,

      // Registra o fim de uma partida e diz se ela bateu o recorde.
      registrarPartida: (sequencia) => {
        const novoRecorde = sequencia > get().maiorSequencia;

        set({
          maiorSequencia: Math.max(sequencia, get().maiorSequencia),
          ultimaPartidaEm: new Date().toISOString(),
        });

        // Só recompensa partidas em que pelo menos uma sequência foi repetida.
        if (sequencia > 0) {
          usePet.getState().registrarAtividade("jogoMemoria");
        }

        return novoRecorde;
      },
    }),
    { name: "jogo", storage: createJSONStorage(() => armazenamentoSeguro) }
  )
);