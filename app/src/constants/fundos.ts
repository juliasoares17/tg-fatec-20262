import { ImageSourcePropType } from "react-native";

import { FUNDOS } from "@/data/itens";

type VisualDoFundo = {
  imagem: ImageSourcePropType;
  corDoChao: string; // a mesma cor da faixa de baixo da imagem, para o chão continuar ao rolar
};

// Aparência de cada fundo
export const VISUAL_DOS_FUNDOS: Record<string, VisualDoFundo> = {
  [FUNDOS.quarto]: { imagem: require("../../assets/images/fundos/quarto.png"), corDoChao: "#EBD5B5" },
  [FUNDOS.jardim]: { imagem: require("../../assets/images/fundos/jardim.png"), corDoChao: "#B6E2A8" },
  [FUNDOS.praia]: { imagem: require("../../assets/images/fundos/praia.png"), corDoChao: "#D8B88B" },
  [FUNDOS.noite]: { imagem: require("../../assets/images/fundos/noite.png"), corDoChao: "#C7CFE6" },
};

export const FUNDO_PADRAO = FUNDOS.quarto;

// Proporção das imagens (largura ÷ altura) e onde fica o chão nelas, de 0 (topo) a 1 (base).
export const PROPORCAO_DO_FUNDO = 1080 / 1350;
export const ALTURA_DO_CHAO = 0.86;

// Devolve a aparência de um fundo, ou a do padrão se o id não existir
export function visualDoFundo(fundoId: string) {
  return VISUAL_DOS_FUNDOS[fundoId] ?? VISUAL_DOS_FUNDOS[FUNDO_PADRAO];
}