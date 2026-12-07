import { TEMAS_DE_CURIOSIDADE } from "@/data/itens";
import { dataLocal, numeroDoDia } from "@/utils/datas";

export type Curiosidade = { id: string; texto: string; temaId: string };

const { variadas, espaco, mundo, corpo, brasil } = TEMAS_DE_CURIOSIDADE;

// Catálogo fixo de curiosidades (Tabela 11). Um identificador publicado nunca deve ser alterado nem removido.
export const CURIOSIDADES: Curiosidade[] = [
  // Variadas (tema grátis)
  { id: "variadas-01", temaId: variadas, texto: "Os polvos têm três corações." },
  { id: "variadas-02", temaId: variadas, texto: "As bananas são consideradas bagas pela botânica, mas os morangos não." },
  { id: "variadas-03", temaId: variadas, texto: "Em Vênus, um dia dura mais do que um ano inteiro." },
  { id: "variadas-04", temaId: variadas, texto: "Os golfinhos dormem com metade do cérebro de cada vez." },
  { id: "variadas-05", temaId: variadas, texto: "O coração humano bate cerca de 100 mil vezes por dia." },
  { id: "variadas-06", temaId: variadas, texto: "As formigas não têm pulmões: elas respiram por pequenos furos no corpo." },
  { id: "variadas-07", temaId: variadas, texto: "Os flamingos ficam cor-de-rosa por causa do que comem." },
  { id: "variadas-08", temaId: variadas, texto: "As lontras-marinhas costumam dar as mãos enquanto dormem para não se afastarem umas das outras." },
  { id: "variadas-09", temaId: variadas, texto: "Os coalas podem dormir até cerca de 20 horas por dia." },
  { id: "variadas-10", temaId: variadas, texto: "O mel pode durar muitos anos sem estragar, se for bem armazenado." },

  // Espaço
  { id: "espaco-01", temaId: espaco, texto: "A luz do Sol leva cerca de 8 minutos para chegar até a Terra." },
  { id: "espaco-02", temaId: espaco, texto: "Júpiter é tão grande que caberiam mais de mil Terras dentro dele." },
  { id: "espaco-03", temaId: espaco, texto: "Um dia em Marte dura um pouco mais que um dia na Terra: cerca de 24 horas e 37 minutos." },
  { id: "espaco-04", temaId: espaco, texto: "Como não há vento na Lua, as pegadas dos astronautas podem continuar lá por muito tempo." },
  { id: "espaco-05", temaId: espaco, texto: "Saturno é tão pouco denso que, em teoria, flutuaria em uma banheira gigante cheia de água." },

  // Pelo mundo
  { id: "mundo-01", temaId: mundo, texto: "No Japão, é costume tirar os sapatos antes de entrar em casa." },
  { id: "mundo-02", temaId: mundo, texto: "Na Índia, o Holi é uma festa em que as pessoas jogam pós coloridos umas nas outras para celebrar a chegada da primavera." },
  { id: "mundo-03", temaId: mundo, texto: "No México, o Dia dos Mortos é uma festa colorida para lembrar com carinho de quem já se foi." },
  { id: "mundo-04", temaId: mundo, texto: "Na Finlândia, existem cerca de 3 milhões de saunas, para uma população de pouco mais de 5,5 milhões de pessoas." },
  { id: "mundo-05", temaId: mundo, texto: "Na Islândia, é tradição dar livros de presente na véspera de Natal e passar a noite lendo." },

  // Corpo humano
  { id: "corpo-01", temaId: corpo, texto: "Os bebês nascem com cerca de 300 ossos, que vão se unindo até chegar a 206 na vida adulta." },
  { id: "corpo-02", temaId: corpo, texto: "O menor osso do corpo fica dentro do ouvido e tem só alguns milímetros." },
  { id: "corpo-03", temaId: corpo, texto: "As impressões digitais são únicas: nem gêmeos idênticos têm as mesmas." },
  { id: "corpo-04", temaId: corpo, texto: "O intestino delgado de um adulto mede cerca de 6 metros." },
  { id: "corpo-05", temaId: corpo, texto: "Em média, piscamos de 15 a 20 vezes por minuto." },

  // Natureza do Brasil
  { id: "brasil-01", temaId: brasil, texto: "A capivara, comum em várias regiões do Brasil, é o maior roedor do mundo." },
  { id: "brasil-02", temaId: brasil, texto: "O boto-cor-de-rosa, que vive nos rios da Amazônia, é o maior golfinho de rio do mundo." },
  { id: "brasil-03", temaId: brasil, texto: "A Amazônia é a maior floresta tropical do planeta." },
  { id: "brasil-04", temaId: brasil, texto: "O Pantanal é uma das maiores planícies alagáveis do mundo." },
  { id: "brasil-05", temaId: brasil, texto: "O Brasil é considerado um dos países com mais espécies de plantas e animais do planeta." },
];

// Curiosidade de um dia, escolhida entre os temas liberados. Muda uma vez por dia, à meia-noite (RF12).
export function curiosidadeDoDia(temasLiberados: string[], dia = dataLocal()) {
  const disponiveis = CURIOSIDADES.filter((curiosidade) => temasLiberados.includes(curiosidade.temaId));
  return disponiveis[numeroDoDia(dia) % disponiveis.length];
}