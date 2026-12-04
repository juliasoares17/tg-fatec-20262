import { TEMAS_DE_REFLEXAO } from "@/data/itens";

export type PerguntaDeReflexao = {
  id: string;
  texto: string;
  temaId: string;
};

// Catálogo fixo de perguntas. Um identificador publicado nunca deve ser alterado nem removido.
export const PERGUNTAS: PerguntaDeReflexao[] = [
  // Pacote básico, gratuito
  { id: "basico-01", texto: "O que fez você sorrir hoje?", temaId: TEMAS_DE_REFLEXAO.basico },
  { id: "basico-02", texto: "Qual pequena conquista de hoje merece ser lembrada?", temaId: TEMAS_DE_REFLEXAO.basico },
  { id: "basico-03", texto: "O que está ocupando mais espaço nos seus pensamentos agora?", temaId: TEMAS_DE_REFLEXAO.basico },
  { id: "basico-04", texto: "Que sentimento apareceu mais vezes hoje?", temaId: TEMAS_DE_REFLEXAO.basico },
  { id: "basico-05", texto: "O que você gostaria de fazer diferente amanhã?", temaId: TEMAS_DE_REFLEXAO.basico },

  // Gratidão
  { id: "gratidao-01", texto: "Pelo que você tem gratidão hoje?", temaId: TEMAS_DE_REFLEXAO.gratidao },
  { id: "gratidao-02", texto: "Que gesto de alguém você gostaria de agradecer?", temaId: TEMAS_DE_REFLEXAO.gratidao },
  { id: "gratidao-03", texto: "Que coisa simples do seu dia passou despercebida, mas fez bem a você?", temaId: TEMAS_DE_REFLEXAO.gratidao },
  { id: "gratidao-04", texto: "Qual lugar faz você se sentir em casa, e por quê?", temaId: TEMAS_DE_REFLEXAO.gratidao },
  { id: "gratidao-05", texto: "O que você tem hoje que antes só desejava ter?", temaId: TEMAS_DE_REFLEXAO.gratidao },

  // Sonhos e planos
  { id: "sonhos-01", texto: "Onde você gostaria de estar daqui a um ano?", temaId: TEMAS_DE_REFLEXAO.sonhos },
  { id: "sonhos-02", texto: "Qual sonho antigo ainda vive em você?", temaId: TEMAS_DE_REFLEXAO.sonhos },
  { id: "sonhos-03", texto: "O que você tentaria se tivesse certeza de que daria certo?", temaId: TEMAS_DE_REFLEXAO.sonhos },
  { id: "sonhos-04", texto: "Qual pequeno passo de hoje aproxima você de um objetivo?", temaId: TEMAS_DE_REFLEXAO.sonhos },
  { id: "sonhos-05", texto: "Que habilidade você adoraria aprender, e por quê?", temaId: TEMAS_DE_REFLEXAO.sonhos },

  // Pessoas queridas
  { id: "relacoes-01", texto: "Quem fez diferença no seu dia, e por quê?", temaId: TEMAS_DE_REFLEXAO.relacoes },
  { id: "relacoes-02", texto: "Com quem você gostaria de conversar mais vezes?", temaId: TEMAS_DE_REFLEXAO.relacoes },
  { id: "relacoes-03", texto: "Que lembrança boa você guarda de alguém da sua família ou das suas amizades?", temaId: TEMAS_DE_REFLEXAO.relacoes },
  { id: "relacoes-04", texto: "O que você poderia fazer hoje para alegrar alguém?", temaId: TEMAS_DE_REFLEXAO.relacoes },
  { id: "relacoes-05", texto: "O que você diria a uma pessoa que ama, se ela estivesse vivendo o seu dia de hoje?", temaId: TEMAS_DE_REFLEXAO.relacoes },
];

// As perguntas de um pacote.
export function perguntasDoTema(temaId: string) {
  return PERGUNTAS.filter((pergunta) => pergunta.temaId === temaId);
}

// Texto de uma pergunta a partir do seu identificador.
export function textoDaPergunta(id: string) {
  return PERGUNTAS.find((pergunta) => pergunta.id === id)?.texto ?? "Pergunta indisponível";
}