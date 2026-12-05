export type IdCor = "menta" | "pessego" | "lavanda" | "ceu" | "manteiga" | "rosa";

type CorPet = {
  nome: string;
  corpo: string;
  detalhe: string; // antenas e pés, um tom mais escuro
  bochecha: string;
};

const BOCHECHA = "#F7A8B8";

export const CORES_PET: Record<IdCor, CorPet> = {
  menta: { nome: "Menta", corpo: "#9FE2BF", detalhe: "#7FCFA6", bochecha: BOCHECHA },
  pessego: { nome: "Pêssego", corpo: "#FFD1A9", detalhe: "#F2B784", bochecha: BOCHECHA },
  lavanda: { nome: "Lavanda", corpo: "#C9B6F2", detalhe: "#AE98DE", bochecha: BOCHECHA },
  ceu: { nome: "Céu", corpo: "#BFE3FF", detalhe: "#9CCDF2", bochecha: BOCHECHA },
  manteiga: { nome: "Manteiga", corpo: "#FFE58F", detalhe: "#F2CC5C", bochecha: BOCHECHA },
  // No rosa, a bochecha precisa ser mais forte para não sumir no corpo.
  rosa: { nome: "Rosa", corpo: "#F9C6D3", detalhe: "#EDA3B6", bochecha: "#EF8FA9" },
};

export const COR_PADRAO: IdCor = "menta";