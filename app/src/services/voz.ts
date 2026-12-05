import * as Speech from "expo-speech";

export type IdVoz = "calma" | "doce" | "animada";

type Voz = { nome: string; descricao: string; tom: number; velocidade: number };

// A mesma voz do celular, com tom e velocidade diferentes, para funcionar em qualquer aparelho.
export const VOZES: Record<IdVoz, Voz> = {
  calma: { nome: "Calma", descricao: "Tranquila e aconchegante", tom: 0.85, velocidade: 0.9 },
  doce: { nome: "Doce", descricao: "Gentil e carinhosa", tom: 1.2, velocidade: 1 },
  animada: { nome: "Animada", descricao: "Divertida e cheia de energia", tom: 1.45, velocidade: 1.1 },
};

export const VOZ_PADRAO: IdVoz = "doce";

// Lê um texto em voz alta com a voz escolhida, interrompendo qualquer fala anterior.
export function falar(texto: string, voz: IdVoz) {
  const { tom, velocidade } = VOZES[voz] ?? VOZES[VOZ_PADRAO];
  Speech.stop();
  Speech.speak(texto, { language: "pt-BR", pitch: tom, rate: velocidade });
}