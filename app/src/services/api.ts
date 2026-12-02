import type { Mensagem } from "@/store/conversa";
import type { Traco } from "@/store/pet";

const SERVIDOR = process.env.EXPO_PUBLIC_API_URL;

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
  contexto: ContextoPet
): Promise<RespostaDoMascote> {
  const resposta = await fetch(`${SERVIDOR}/conversa`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      mensagem,
      historico: historico.map((item) => ({ autor: item.autor, texto: item.texto })),
      contexto,
    }),
  });

  if (!resposta.ok) {
    throw new Error(`Erro ${resposta.status}`);
  }

  const dados = await resposta.json();
  return { resposta: dados.resposta, memoria: dados.memoria ?? null };
}