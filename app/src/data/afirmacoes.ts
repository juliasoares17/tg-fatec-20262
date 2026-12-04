export type Afirmacao = {
  id: string;
  texto: string;
};

// Catálogo fixo de afirmações. Um identificador publicado nunca deve ser alterado nem removido.
export const AFIRMACOES: Afirmacao[] = [
  { id: "afirmacao-01", texto: "Eu sou capaz de aprender coisas novas." },
  { id: "afirmacao-02", texto: "Eu mereço descansar." },
  { id: "afirmacao-03", texto: "Cada pequeno passo conta." },
  { id: "afirmacao-04", texto: "Eu cuido de mim com carinho." },
  { id: "afirmacao-05", texto: "Meus sentimentos são importantes." },
  { id: "afirmacao-06", texto: "Hoje eu escolho ser gentil comigo." },
  { id: "afirmacao-07", texto: "Eu consigo enfrentar desafios." },
  { id: "afirmacao-08", texto: "Eu faço o meu melhor, e isso é suficiente." },
  { id: "afirmacao-09", texto: "Eu posso pedir ajuda quando precisar." },
  { id: "afirmacao-10", texto: "Eu tenho valor do jeito que sou." },
];

// Sorteia uma afirmação, diferente da anterior quando houver mais de uma.
export function sortearAfirmacao(anteriorId?: string) {
  const opcoes = AFIRMACOES.filter((afirmacao) => afirmacao.id !== anteriorId);
  return opcoes[Math.floor(Math.random() * opcoes.length)];
}