import type { Mensagem } from "@/store/conversa";
import type { Traco } from "@/store/pet";

const SERVIDOR = process.env.EXPO_PUBLIC_API_URL;
// O servidor gratuito pode levar cerca de um minuto para acordar.
const TEMPO_LIMITE_MS = 90 * 1000;

export type ContextoPet = {
  nome_mascote: string;
  nome_usuario: string;
  tracos_fortes: Traco[];
  nivel_vinculo: number;
  memorias: string[];
};

export type RespostaDoMascote = {
  resposta: string;
  memoria: string | null;
};

export async function enviarMensagem(
  mensagem: string,
  historico: Mensagem[],
  contexto: ContextoPet,
  controle = new AbortController()
): Promise<RespostaDoMascote> {
  // Desiste do pedido se o servidor não responder a tempo, para a tela não ficar esperando para sempre.
  const limite = setTimeout(() => controle.abort(), TEMPO_LIMITE_MS);

  try {
    const resposta = await fetch(`${SERVIDOR}/conversa`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mensagem,
        historico: historico.map((item) => ({ autor: item.autor, texto: item.texto })),
        contexto,
      }),
      signal: controle.signal,
    });

    if (!resposta.ok) {
      throw new Error(`Erro ${resposta.status}`);
    }

    const dados = await resposta.json();
    return { resposta: dados.resposta, memoria: dados.memoria ?? null };
  } finally {
    clearTimeout(limite);
  }
}