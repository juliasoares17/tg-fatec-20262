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

// Identificadores dos fundos da tela inicial; cada um é um item da loja.
export const FUNDOS = {
  quarto: "fundo-quarto",
  jardim: "fundo-jardim",
  praia: "fundo-praia",
  noite: "fundo-noite",
} as const;

// Identificadores dos temas de curiosidades; cada um é um item da loja.
export const TEMAS_DE_CURIOSIDADE = {
  variadas: "tema-curiosidades-variadas",
  espaco: "tema-curiosidades-espaco",
  mundo: "tema-curiosidades-mundo",
  corpo: "tema-curiosidades-corpo",
  brasil: "tema-curiosidades-brasil",
} as const;

// Identificadores dos sons ambientes; cada um é um item da loja.
export const SONS = {
  silencio: "som-silencio",
  chuva: "som-chuva",
  ondas: "som-ondas",
  passaros: "som-passaros",
  bolhas: "som-bolhas",
} as const;

// Catálogo fixo de itens. Um identificador publicado nunca deve ser alterado nem removido.
export const ITENS: Item[] = [
  { id: TEMAS_DE_REFLEXAO.basico, nome: "Pacote básico", categoria: "tema-reflexao", preco: 0 },
  { id: TEMAS_DE_REFLEXAO.gratidao, nome: "Gratidão", categoria: "tema-reflexao", preco: 40 },
  { id: TEMAS_DE_REFLEXAO.sonhos, nome: "Sonhos e planos", categoria: "tema-reflexao", preco: 40 },
  { id: TEMAS_DE_REFLEXAO.relacoes, nome: "Pessoas queridas", categoria: "tema-reflexao", preco: 40 },
  { id: FUNDOS.quarto, nome: "Quartinho", categoria: "fundo", preco: 0, arquivo: "quartinho.png" },
  { id: FUNDOS.jardim, nome: "Jardim", categoria: "fundo", preco: 60, arquivo: "jardim.png" },
  { id: FUNDOS.praia, nome: "Praia ao entardecer", categoria: "fundo", preco: 60, arquivo: "praia.png" },
  { id: FUNDOS.noite, nome: "Noite nas montanhas", categoria: "fundo", preco: 60, arquivo: "noite.png" },
  { id: TEMAS_DE_CURIOSIDADE.variadas, nome: "Variadas", categoria: "tema-curiosidade", preco: 0 },
  { id: TEMAS_DE_CURIOSIDADE.espaco, nome: "Espaço", categoria: "tema-curiosidade", preco: 40 },
  { id: TEMAS_DE_CURIOSIDADE.mundo, nome: "Pelo mundo", categoria: "tema-curiosidade", preco: 40 },
  { id: TEMAS_DE_CURIOSIDADE.corpo, nome: "Corpo humano", categoria: "tema-curiosidade", preco: 40 },
  { id: TEMAS_DE_CURIOSIDADE.brasil, nome: "Natureza do Brasil", categoria: "tema-curiosidade", preco: 40 },
  { id: SONS.silencio, nome: "Silêncio", categoria: "som", preco: 0 },
  { id: SONS.chuva, nome: "Chuva leve", categoria: "som", preco: 0, arquivo: "chuva.mp3" },
  { id: SONS.ondas, nome: "Ondas do mar", categoria: "som", preco: 60, arquivo: "ondas.mp3" },
  { id: SONS.passaros, nome: "Pássaros na floresta", categoria: "som", preco: 60, arquivo: "passaros.mp3" },
  { id: SONS.bolhas, nome: "Bolhas", categoria: "som", preco: 60, arquivo: "bolhas.mp3" },
];

// Itens com preço zero estão sempre disponíveis; os demais, só depois de desbloqueados.
export function estaDisponivel(item: Item, idsDesbloqueados: string[]) {
  return item.preco === 0 || idsDesbloqueados.includes(item.id);
}