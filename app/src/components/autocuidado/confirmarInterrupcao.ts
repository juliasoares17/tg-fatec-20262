import { Alert } from "react-native";

// Pergunta antes de interromper uma atividade, avisando que ela não dará recompensa.
export function confirmarInterrupcao(nome: string, aoConfirmar: () => void) {
  Alert.alert(
    `Interromper ${nome}?`,
    "Se você parar agora, a atividade não será concluída e você não receberá as recompensas.",
    [
      { text: "Continuar", style: "cancel" },
      { text: "Interromper", style: "destructive", onPress: aoConfirmar },
    ]
  );
}