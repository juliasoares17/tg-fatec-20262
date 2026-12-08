import * as Crypto from "expo-crypto";
import { armazenamentoSeguro } from "@/persistencia/armazenamentoSeguro";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { Atividade } from "@/store/pet";
import { diaHoje, UM_DIA_EM_MS } from "@/utils/datas";

const DIAS_DE_HISTORICO = 30;

export type RegistroAtividade = {
  id: string;
  tipo: Atividade;
  concluidaEm: string;
};

export type AtividadeDeAutocuidado = Extract<Atividade, "foco" | "respiracao" | "reflexao" | "afirmacao">;

export type Sugestao = {
  atividade: AtividadeDeAutocuidado;
  mensagem: string;
};

const MENSAGENS: Record<AtividadeDeAutocuidado, string> = {
  foco: "Que tal uma sessão de foco para adiantar suas tarefas?",
  respiracao: "Que tal uma pausa para respirar com calma?",
  reflexao: "Que tal escrever uma reflexão sobre o seu dia?",
  afirmacao: "Que tal repetir uma afirmação positiva em voz alta?",
};

const MENSAGEM_DA_NOITE = "Que tal uma respiração para desacelerar antes de dormir?";
const MENSAGEM_DE_TUDO_FEITO = "Você cuidou muito bem de si hoje! 🌟 Que tal uma respiração tranquila, só para relaxar?";

type EstadoAtividades = {
  registros: RegistroAtividade[];
  registrar: (tipo: Atividade) => void;
  jaFeitaHoje: (tipo: Atividade) => boolean;
  excluirAntigos: () => void;
  sugerirAtividade: (agora?: Date) => Sugestao;
};

export const useAtividades = create<EstadoAtividades>()(
  persist(
    (set, get) => ({
      registros: [],

      // Acrescenta uma atividade ao histórico, com o momento atual.
      registrar: (tipo) =>
        set((estado) => ({
          registros: [
            ...estado.registros,
            { id: Crypto.randomUUID(), tipo, concluidaEm: new Date().toISOString() },
          ],
        })),

      // Diz se já existe uma atividade desse tipo registrada hoje.
      jaFeitaHoje: (tipo) =>
        get().registros.some((registro) => registro.tipo === tipo && diaHoje(registro.concluidaEm)),

      // Sugere a próxima atividade a partir do horário e do que já foi feito hoje.
      sugerirAtividade: (agora = new Date()) => {
        const hora = agora.getHours();
        const noite = hora >= 20 || hora < 6;

        const ordem: AtividadeDeAutocuidado[] = noite
          ? ["respiracao", "reflexao", "afirmacao"]
          : ["foco", "reflexao", "afirmacao", "respiracao"];

        const proxima = ordem.find((atividade) => !get().jaFeitaHoje(atividade));

        if (!proxima) {
          return { atividade: "respiracao", mensagem: MENSAGEM_DE_TUDO_FEITO };
        }
        if (noite && proxima === "respiracao") {
          return { atividade: proxima, mensagem: MENSAGEM_DA_NOITE };
        }
        return { atividade: proxima, mensagem: MENSAGENS[proxima] };
      },

      // Apaga os registros com mais de 30 dias.
      excluirAntigos: () => {
        const limite = Date.now() - DIAS_DE_HISTORICO * UM_DIA_EM_MS;
        set((estado) => ({
          registros: estado.registros.filter(
            (registro) => new Date(registro.concluidaEm).getTime() >= limite
          ),
        }));
      },
    }),
    {
      name: "atividades",
      storage: createJSONStorage(() => armazenamentoSeguro),
      onRehydrateStorage: () => (estado) => estado?.excluirAntigos(),
    }
  )
);