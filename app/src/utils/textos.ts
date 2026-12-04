// Separa as palavras de um texto, em minúsculas, sem acentos e sem pontuação.
export function palavrasDe(texto: string) {
  const semAcentos = texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return semAcentos.match(/[a-z0-9]+/g) ?? [];
}

// Diz se dois textos têm as mesmas palavras, na mesma ordem, ignorando acentos, maiúsculas e pontuação.
export function mesmasPalavras(textoA: string, textoB: string) {
  return palavrasDe(textoA).join(" ") === palavrasDe(textoB).join(" ");
}