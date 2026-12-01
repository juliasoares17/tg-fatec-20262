// Diz se uma data (em texto ISO) é de hoje, pelo fuso do celular.
export function diaHoje(dataIso: string | null) {
  return !!dataIso && new Date(dataIso).toDateString() === new Date().toDateString();
}

// Devolve a data local no formato AAAA-MM-DD.
export function dataLocal(momento = new Date()) {
  const ano = momento.getFullYear();
  const mes = String(momento.getMonth() + 1).padStart(2, "0");
  const dia = String(momento.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}