import * as Crypto from "expo-crypto";
import { armazenamentoSeguro } from "@/persistencia/armazenamentoSeguro";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { mesmasPalavras, palavrasDe } from "@/utils/textos";

const MAXIMO_MEMORIAS_ENVIADAS = 20;
const MEMORIAS_RECENTES = 15;
const MEMORIAS_RELACIONADAS = 5;
const TAMANHO_DA_RAIZ = 4;
// Palavras comuns demais para indicar que uma memória tem relação com a mensagem.
const PALAVRAS_IGNORADAS = new Set([
  "que", "com", "uma", "uns", "umas", "nao", "sim", "para", "pra", "pro", "por",
  "dos", "das", "nos", "nas", "num", "numa", "ele", "ela", "eles", "elas", "voce",
  "meu", "minha", "meus", "minhas", "seu", "sua", "seus", "suas", "esse", "essa",
  "isso", "este", "esta", "isto", "aqui", "mas", "mais", "muito", "muita", "como",
  "quando", "onde", "porque", "tem", "tenho", "foi", "fui", "estou", "sou", "ser",
  "hoje", "ontem", "agora", "bem", "tudo", "nada", "tambem", "ate", "entao",
  "acho", "sobre", "depois", "antes",
]);

export type Memoria = {
  id: string;
  conteudo: string;
  criadaEm: string;
};

type EstadoMemorias = {
  memorias: Memoria[];
  adicionar: (conteudo: string) => boolean;
  remover: (id: string) => void;
};

export const useMemorias = create<EstadoMemorias>()(
  persist(
    (set, get) => ({
      memorias: [],

      // Guarda uma memória com o momento atual, a não ser que já exista uma igual.
      // Retorna true só se a memória foi realmente salva.
      adicionar: (conteudo) => {
        const jaExiste = get().memorias.some((memoria) => mesmasPalavras(memoria.conteudo, conteudo));
        if (jaExiste) return false;

        set((estado) => ({
          memorias: [
            ...estado.memorias,
            { id: Crypto.randomUUID(), conteudo, criadaEm: new Date().toISOString() },
          ],
        }));
        return true;
      },

      // Apaga uma memória escolhida pelo usuário.
      remover: (id) =>
        set((estado) => ({
          memorias: estado.memorias.filter((memoria) => memoria.id !== id),
        })),
    }),
    { name: "memorias", storage: createJSONStorage(() => armazenamentoSeguro) }
  )
);

// Transforma um texto no conjunto das raízes de suas palavras: minúsculas, sem acentos e com 4 letras.
function raizesDe(texto: string) {
  const palavras = palavrasDe(texto);
  return new Set(
    palavras
      .filter((palavra) => palavra.length >= 3 && !PALAVRAS_IGNORADAS.has(palavra))
      .map((palavra) => palavra.slice(0, TAMANHO_DA_RAIZ))
  );
}

// Escolhe as memórias enviadas ao servidor: as mais recentes e as antigas relacionadas à mensagem.
export function memoriasParaEnviar(memorias: Memoria[], mensagem: string) {
  const recentes = memorias.slice(-MEMORIAS_RECENTES);
  const antigas = memorias.slice(0, -MEMORIAS_RECENTES);
  const raizesDaMensagem = raizesDe(mensagem);

  // Memórias antigas com alguma palavra em comum com a mensagem.
  const relacionadas = antigas
    .filter((memoria) => [...raizesDe(memoria.conteudo)].some((raiz) => raizesDaMensagem.has(raiz)))
    .slice(-MEMORIAS_RELACIONADAS);

  // Se sobrarem vagas, elas são preenchidas com as memórias antigas mais recentes.
  const vagas = MAXIMO_MEMORIAS_ENVIADAS - recentes.length - relacionadas.length;
  const complemento =
    vagas > 0 ? antigas.filter((memoria) => !relacionadas.includes(memoria)).slice(-vagas) : [];

  const escolhidas = new Set([...complemento, ...relacionadas, ...recentes]);
  return memorias.filter((memoria) => escolhidas.has(memoria)).map((memoria) => memoria.conteudo);
}