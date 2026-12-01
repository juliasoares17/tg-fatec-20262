const CUSTO_INICIAL = 20; // pontos necessários para completar o nível 1
const AUMENTO_POR_NIVEL = 10; // quanto cada nível seguinte custa a mais

// Converte os pontos acumulados de um traço em nível e progresso da barra (de 0 a 1).
export function nivelDoTraco(pontos: number) {
  let nivel = 1;
  let custo = CUSTO_INICIAL;
  let restante = pontos;

  while (restante >= custo) {
    restante -= custo;
    nivel += 1;
    custo += AUMENTO_POR_NIVEL;
  }

  return { nivel, progresso: restante / custo };
}