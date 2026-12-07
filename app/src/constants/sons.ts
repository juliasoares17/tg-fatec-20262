import { SONS } from "@/data/itens";

// Arquivo de áudio de cada som. O Silêncio não tem arquivo (null).
const ARQUIVOS_DOS_SONS: Record<string, number | null> = {
  [SONS.silencio]: null,
  [SONS.chuva]: require("../../assets/sounds/chuva.mp3"),
  [SONS.ondas]: require("../../assets/sounds/ondas.mp3"),
  [SONS.passaros]: require("../../assets/sounds/passaros.mp3"),
  [SONS.bolhas]: require("../../assets/sounds/bolhas.mp3"),
};

// O app começa em silêncio: o som só toca se a pessoa escolher um.
export const SOM_PADRAO = SONS.silencio;

// Devolve o arquivo de um som, ou null (silêncio) se não houver.
export function arquivoDoSom(somId: string) {
  return ARQUIVOS_DOS_SONS[somId] ?? null;
}