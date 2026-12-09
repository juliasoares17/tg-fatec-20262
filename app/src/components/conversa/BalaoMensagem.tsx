import { Text, View } from "react-native";

import type { Mensagem } from "@/store/conversa";

const texto = "text-neutral-900";

// Desenha uma mensagem: à direita e verde se for do usuário, à esquerda e cinza se for do mascote.
export function BalaoMensagem({ mensagem }: { mensagem: Mensagem }) {
  const doUsuario = mensagem.autor === "usuario";

  return (
    <View
      className={`max-w-[80%] rounded-2xl px-4 py-2 ${
        doUsuario ? "self-end bg-[#4f3e7a]" : "self-start bg-white"
      }`}
    >
      <Text className={doUsuario ? "text-white" : "text-[#4f3e7a]"}>{mensagem.texto}</Text>
    </View>
  );
}