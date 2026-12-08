import { armazenamentoSeguro } from "@/persistencia/armazenamentoSeguro";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { useAtividades } from "@/store/atividades";
import { COR_PADRAO, type IdCor } from "@/constants/coresPet";
import { VOZ_PADRAO, type IdVoz } from "@/services/voz";

export type Traco = "curiosidade" | "determinacao" | "confianca" | "gentileza" | "sabedoria";

export type Atividade =
  | "conversa"
  | "reflexao"
  | "respiracao"
  | "aterramento"
  | "foco"
  | "meta"
  | "afirmacao"
  | "curiosidade"
  | "jogoMemoria";

export const NOMES_TRACOS: Record<Traco, string> = {
  curiosidade: "Curiosidade",
  determinacao: "Determinação",
  confianca: "Confiança",
  gentileza: "Gentileza",
  sabedoria: "Sabedoria",
};

type Recompensa = {
  vinculo: number;
  diamantes: number;
  tracos: Partial<Record<Traco, number>>;
};

// Quanto cada atividade rende de vínculo, diamantes e traços
export const RECOMPENSAS: Record<Atividade, Recompensa> = {
  reflexao: { vinculo: 5, diamantes: 10, tracos: { sabedoria: 3 } },
  foco: { vinculo: 4, diamantes: 8, tracos: { determinacao: 2 } },
  aterramento: { vinculo: 4, diamantes: 7, tracos: { gentileza: 2 } },
  meta: { vinculo: 3, diamantes: 5, tracos: { determinacao: 2 } },
  respiracao: { vinculo: 3, diamantes: 5, tracos: { gentileza: 2 } },
  afirmacao: { vinculo: 3, diamantes: 4, tracos: { confianca: 2 } },
  jogoMemoria: { vinculo: 2, diamantes: 3, tracos: { curiosidade: 1 } },
  curiosidade: { vinculo: 1, diamantes: 1, tracos: { curiosidade: 1 } },
  conversa: { vinculo: 1, diamantes: 0, tracos: { confianca: 1 } },
};

const PONTOS_POR_NIVEL = 50;

type EscolhasIniciais = { nome: string; nomeUsuario: string; cor: IdCor; voz: IdVoz };

type EstadoPet = {
  nome: string;
  nomeUsuario: string;
  criadoEm: string;
  vinculo: number;
  diamantes: number;
  ultimaAtividadeEm: string;
  tracos: Record<Traco, number>;
  cor: IdCor;
  voz: IdVoz;
  configuracaoConcluida: boolean;
  concluirConfiguracao: (escolhas: EscolhasIniciais) => void;
  setNome: (nome: string) => void;
  setNomeUsuario: (nomeUsuario: string) => void;
  registrarAtividade: (atividade: Atividade) => void;
  gastarDiamantes: (valor: number) => boolean;
  garantirDataDeCriacao: () => void;
};

export const usePet = create<EstadoPet>()(
  persist(
    (set, get) => ({
      nome: "Pipoca",
      nomeUsuario: "",
      cor: COR_PADRAO,
      voz: VOZ_PADRAO,
      configuracaoConcluida: false,
      criadoEm: "",
      ultimaAtividadeEm: "",
      vinculo: 0,
      diamantes: 0,
      tracos: { curiosidade: 0, determinacao: 0, confianca: 0, gentileza: 0, sabedoria: 0 },

      setNome: (nome) => set({ nome }),
      setNomeUsuario: (nomeUsuario) => set({ nomeUsuario }),
      // Salva as escolhas do processo inicial e marca que ele não precisa aparecer de novo.
      concluirConfiguracao: (escolhas) => set({ ...escolhas, configuracaoConcluida: true }),
      registrarAtividade: (atividade) => {
        const agora = new Date();
        const { ultimaAtividadeEm } = get();
        const atividades = useAtividades.getState();

        // Sem recompensa se o relógio do celular voltou no tempo.
        const relogioAtrasado = !!ultimaAtividadeEm && agora < new Date(ultimaAtividadeEm);
        // ou se a conversa já foi recompensada hoje.
        const conversaRepetida = atividade === "conversa" && atividades.jaFeitaHoje("conversa");

        // O histórico registra a atividade em qualquer caso.
        atividades.registrar(atividade);
        if (relogioAtrasado || conversaRepetida) return;

        set((estado) => {
          const recompensa = RECOMPENSAS[atividade];
          const tracos = { ...estado.tracos };
          for (const [traco, pontos] of Object.entries(recompensa.tracos) as [Traco, number][]) {
            tracos[traco] = tracos[traco] + pontos;
          }
          return {
            vinculo: estado.vinculo + recompensa.vinculo,
            diamantes: estado.diamantes + recompensa.diamantes,
            tracos,
            ultimaAtividadeEm: agora.toISOString(),
          };
        });
      },

      // Desconta diamantes se houver saldo suficiente. Retorna true se o desconto foi feito.
      gastarDiamantes: (valor) => {
        if (valor < 0 || get().diamantes < valor) return false;
        set((estado) => ({ diamantes: estado.diamantes - valor }));
        return true;
      },

      // Grava a data de criação do pet só na primeira vez que o app é aberto
      garantirDataDeCriacao: () =>
        set((estado) => (estado.criadoEm ? {} : { criadoEm: new Date().toISOString() })),
    }),
    {
      name: "pet",
      storage: createJSONStorage(() => armazenamentoSeguro),
      onRehydrateStorage: () => (estado) => estado?.garantirDataDeCriacao(),
    }
  )
);

export function calcularNivel(vinculo: number) {
  return {
    nivel: Math.floor(vinculo / PONTOS_POR_NIVEL) + 1,
    progresso: (vinculo % PONTOS_POR_NIVEL) / PONTOS_POR_NIVEL,
  };
}

export function idadeEmDias(criadoEm: string) {
  if (!criadoEm) return 0;
  return Math.floor((Date.now() - new Date(criadoEm).getTime()) / (1000 * 60 * 60 * 24));
}