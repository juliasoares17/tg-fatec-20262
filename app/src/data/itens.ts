export type CategoriaItem = "som" | "fundo" | "tema-reflexao" | "tema-curiosidade";

export type Item = {
  id: string;
  nome: string;
  categoria: CategoriaItem;
  preco: number;
  arquivo?: string;
};

// Identificadores dos pacotes de perguntas; cada um é um item da loja.
export const TEMAS_DE_REFLEXAO = {
  basico: "tema-reflexoes-basico",
  gratidao: "tema-reflexoes-gratidao",
  sonhos: "tema-reflexoes-sonhos",
  relacoes: "tema-reflexoes-relacoes",
} as const;

// Catálogo fixo de itens. Um identificador publicado nunca deve ser alterado nem removido.
export const ITENS: Item[] = [
  { id: TEMAS_DE_REFLEXAO.basico, nome: "Pacote básico", categoria: "tema-reflexao", preco: 0 },
  { id: TEMAS_DE_REFLEXAO.gratidao, nome: "Gratidão", categoria: "tema-reflexao", preco: 40 },
  { id: TEMAS_DE_REFLEXAO.sonhos, nome: "Sonhos e planos", categoria: "tema-reflexao", preco: 40 },
  { id: TEMAS_DE_REFLEXAO.relacoes, nome: "Pessoas queridas", categoria: "tema-reflexao", preco: 40 },
];

// Itens com preço zero estão sempre disponíveis; os demais, só depois de desbloqueados.
export function estaDisponivel(item: Item, idsDesbloqueados: string[]) {
  return item.preco === 0 || idsDesbloqueados.includes(item.id);
}