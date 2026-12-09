import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

const CANAL = "lembretes";

// Mostra o lembrete mesmo se o app estiver aberto na hora. Chamada uma vez, quando o app abre.
export function configurarNotificacoes() {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

// Pede permissão para notificações. Retorna true se o usuário permitiu.
export async function pedirPermissaoDeNotificacao() {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(CANAL, {
      name: "Lembretes diários",
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  const atual = await Notifications.getPermissionsAsync();
  if (atual.granted) return true;
  const resposta = await Notifications.requestPermissionsAsync();
  return resposta.granted;
}

// Agenda um lembrete que se repete todo dia no horário "HH:MM". Retorna o id do agendamento.
export async function agendarLembreteDiario(horario: string, nomePet: string) {
  const [hora, minuto] = horario.split(":").map(Number);
  return Notifications.scheduleNotificationAsync({
    content: {
      title: `${nomePet} está por aqui 💜`,
      body: "Que tal um momentinho de autocuidado hoje? Seu pet adoraria sua companhia😊.",
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: hora,
      minute: minuto,
      channelId: CANAL,
    },
  });
}

// Cancela um lembrete agendado.
export async function cancelarLembrete(id: string) {
  await Notifications.cancelScheduledNotificationAsync(id);
}