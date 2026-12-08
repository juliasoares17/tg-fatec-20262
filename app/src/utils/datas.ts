export const UM_DIA_EM_MS = 24 * 60 * 60 * 1000;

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

// Transforma um dia no formato AAAA-MM-DD em um texto como "segunda-feira, 30 de novembro".
export function diaPorExtenso(dia: string) {
  const [ano, mes, numero] = dia.split("-").map(Number);
  return new Date(ano, mes - 1, numero).toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

// Cumprimento de acordo com o horário: "Bom dia!", "Boa tarde!" ou "Boa noite!".
export function cumprimentoDoHorario(momento = new Date()) {
  const hora = momento.getHours();
  if (hora >= 5 && hora < 12) return "Bom dia!";
  if (hora >= 12 && hora < 18) return "Boa tarde!";
  return "Boa noite!";
}

// Transforma um dia ("AAAA-MM-DD") num número que aumenta 1 a cada dia.
// Serve para escolher conteúdos que mudam à meia-noite, sem precisar guardar nada.
export function numeroDoDia(dia = dataLocal()) {
  const [ano, mes, numero] = dia.split("-").map(Number);
  return Date.UTC(ano, mes - 1, numero) / UM_DIA_EM_MS;
}

// Soma minutos a um horário "HH:MM", dando a volta no relógio (23:30 + 60 = 00:30).
export function somarMinutos(horario: string, minutos: number) {
  const [hora, minuto] = horario.split(":").map(Number);
  const umDia = 24 * 60;
  const total = (((hora * 60 + minuto + minutos) % umDia) + umDia) % umDia;
  const novaHora = String(Math.floor(total / 60)).padStart(2, "0");
  const novoMinuto = String(total % 60).padStart(2, "0");
  return `${novaHora}:${novoMinuto}`;
}