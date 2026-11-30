export const CURIOSIDADES = [
  "Os polvos têm três corações.",
  "As bananas são consideradas bagas pela botânica, mas os morangos não.",
  "Em Vênus, um dia dura mais do que um ano inteiro.",
  "Os golfinhos dormem com metade do cérebro de cada vez.",
  "O coração humano bate cerca de 100 mil vezes por dia.",
  "As formigas não têm pulmões: elas respiram por pequenos furos no corpo.",
  "Os flamingos ficam cor-de-rosa por causa do que comem.",
  "As lontras-marinhas costumam dar as mãos enquanto dormem para não se afastarem umas das outras.",
  "Os coalas podem dormir até cerca de 20 horas por dia.",
  "O mel pode durar muitos anos sem estragar, se for bem armazenado.",
];

export function curiosidadeDoDia() {
  const inicioDoAno = new Date(new Date().getFullYear(), 0, 0);
  const diaDoAno = Math.floor((Date.now() - inicioDoAno.getTime()) / (1000 * 60 * 60 * 24));
  return CURIOSIDADES[diaDoAno % CURIOSIDADES.length];
}