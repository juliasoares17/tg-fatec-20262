import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

// Vibração de "deu certo" - no Android usa a API própria do sistema, que respeita as configurações do celular.
export function vibrarSucesso() {
  if (Platform.OS === "android") {
    Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Confirm);
  } else {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }
}

// Toque leve, usado nas cores do jogo da memória.
export function vibrarToque() {
  if (Platform.OS === "android") {
    Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Virtual_Key);
  } else {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }
}