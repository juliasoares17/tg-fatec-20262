import { armazenamentoSeguro } from "@/persistencia/armazenamentoSeguro";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { usePet } from "@/store/pet";

const UM_MINUTO_EM_MS = 60 * 1000;

export type StatusSessao = "em andamento" | "concluida" | "cancelada";

export type SessaoFoco = {
  duracaoMinutos: number;
  iniciadaEm: string;
  terminaEm: string;
  status: StatusSessao;
};

type EstadoFoco = {
  sessaoAtual: SessaoFoco | null;
  iniciar: (minutos: number) => void;
  concluir: () => boolean;
  cancelar: () => void;
};

export const useFoco = create<EstadoFoco>()(
  persist(
    (set, get) => ({
      sessaoAtual: null,

      // Começa uma sessão nova, guardando o horário previsto de término.
      iniciar: (minutos) => {
        const agora = Date.now();
        set({
          sessaoAtual: {
            duracaoMinutos: minutos,
            iniciadaEm: new Date(agora).toISOString(),
            terminaEm: new Date(agora + minutos * UM_MINUTO_EM_MS).toISOString(),
            status: "em andamento",
          },
        });
      },

      // Conclui a sessão e dá a recompensa, só se ela estiver em andamento e o tempo tiver acabado.
      concluir: () => {
        const sessao = get().sessaoAtual;
        if (!sessao || sessao.status !== "em andamento") return false;
        if (Date.now() < new Date(sessao.terminaEm).getTime()) return false;

        set({ sessaoAtual: { ...sessao, status: "concluida" } });
        usePet.getState().registrarAtividade("foco");
        return true;
      },

      // Cancela a sessão em andamento, sem recompensa.
      cancelar: () => {
        const sessao = get().sessaoAtual;
        if (!sessao || sessao.status !== "em andamento") return;
        set({ sessaoAtual: { ...sessao, status: "cancelada" } });
      },
    }),
    {
      name: "foco",
      storage: createJSONStorage(() => armazenamentoSeguro),
      // Se o app foi fechado com uma sessão em andamento, ela é cancelada quando ele abre de novo.
      onRehydrateStorage: () => (estado) => estado?.cancelar(),
    }
  )
);