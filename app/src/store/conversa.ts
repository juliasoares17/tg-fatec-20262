import * as Crypto from "expo-crypto";
import { armazenamentoSeguro } from "@/persistencia/armazenamentoSeguro";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { enviarMensagem } from "@/services/api";
import { memoriasParaEnviar, useMemorias } from "@/store/memorias";
import { calcularNivel, usePet } from "@/store/pet";
import { tracosFortes } from "@/utils/tracos";
import { dataLocal, UM_DIA_EM_MS } from "@/utils/datas";

const DIAS_DE_HISTORICO = 15;
// Quantas mensagens recentes vão junto, para o mascote não perder o fio da conversa.
const MENSAGENS_NO_HISTORICO = 10;

export type Autor = "usuario" | "pet";

export type Mensagem = {
  id: string;
  autor: Autor;
  texto: string;
  criadaEm: string;
};

// Dia (AAAA-MM-DD) em que uma mensagem foi enviada, pelo fuso do celular.
export function diaDaMensagem(mensagem: Mensagem) {
  return dataLocal(new Date(mensagem.criadaEm));
}

// Mensagens enviadas em um dia específico.
export function mensagensDoDia(mensagens: Mensagem[], dia: string) {
  return mensagens.filter((mensagem) => diaDaMensagem(mensagem) === dia);
}

// Dias anteriores a hoje que têm mensagens, do mais recente para o mais antigo.
export function diasAnteriores(mensagens: Mensagem[]) {
  const dias = new Set(mensagens.map(diaDaMensagem));
  dias.delete(dataLocal());
  return [...dias].sort().reverse();
}

export type RespostaDaConversa = { resposta: string; memoriaNova: string | null };

type EstadoConversa = {
  mensagens: Mensagem[];
  adicionarMensagem: (autor: Autor, texto: string) => void;
  enviar: (mensagem: string, controle?: AbortController) => Promise<RespostaDaConversa>;
  excluirAntigas: () => void;
};

export const useConversa = create<EstadoConversa>()(
  persist(
    (set, get) => ({
      mensagens: [],

      adicionarMensagem: (autor, texto) =>
        set((estado) => ({
          mensagens: [
            ...estado.mensagens,
            { id: Crypto.randomUUID(), autor, texto, criadaEm: new Date().toISOString() },
          ],
        })),

      // Envia uma mensagem ao servidor e guarda a conversa.
      // Se o servidor falhar, a mensagem do usuário continua salva e o erro segue para a tela.
      enviar: async (mensagem, controle) => {
        // O histórico é lido antes de salvar a mensagem nova, para ela não ir repetida.
        const historico = get().mensagens.slice(-MENSAGENS_NO_HISTORICO);
        get().adicionarMensagem("usuario", mensagem);

        const pet = usePet.getState();
        const retorno = await enviarMensagem(
          mensagem,
          historico,
          {
            nome_mascote: pet.nome,
            nome_usuario: pet.nomeUsuario,
            tracos_fortes: tracosFortes(pet.tracos),
            nivel_vinculo: calcularNivel(pet.vinculo).nivel,
            memorias: memoriasParaEnviar(useMemorias.getState().memorias, mensagem),
          },
          controle
        );

        get().adicionarMensagem("pet", retorno.resposta);
        pet.registrarAtividade("conversa");

        const memoriaSalva = !!retorno.memoria && useMemorias.getState().adicionar(retorno.memoria);
        return { resposta: retorno.resposta, memoriaNova: memoriaSalva ? retorno.memoria : null };
      },

      // Apaga as mensagens com mais de 15 dias.
      excluirAntigas: () => {
        const limite = Date.now() - DIAS_DE_HISTORICO * UM_DIA_EM_MS;
        set((estado) => ({
          mensagens: estado.mensagens.filter(
            (mensagem) => new Date(mensagem.criadaEm).getTime() >= limite
          ),
        }));
      },
    }),
    {
      name: "conversa",
      storage: createJSONStorage(() => armazenamentoSeguro),
      onRehydrateStorage: () => (estado) => estado?.excluirAntigas(),
    }
  )
);