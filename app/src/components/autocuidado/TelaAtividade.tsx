import { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { COR_DE_FUNDO_ATIVIDADES, texto, textoAtividades } from "@/constants/estilos";
import { useBotaoVoltar } from "./ModalAtividade";

type Props = {
  titulo: string;
  onFechar: () => void;
  children: ReactNode;
};

export function TelaAtividade({ titulo, onFechar, children }: Props) {
  const insets = useSafeAreaInsets();

  // O botão voltar do Android faz o mesmo que o "Fechar" desta tela.
  useBotaoVoltar(onFechar);

  return (
    <View
      className="flex-1 px-5"
      // Todas as atividades usam a mesma cor de fundo do app.
      style={{ backgroundColor: COR_DE_FUNDO_ATIVIDADES, paddingTop: insets.top + 12, paddingBottom: insets.bottom + 12 }}
    >
      <View className="flex-row items-center justify-between mb-7 mt-7">
        <Text className={`text-2xl font-bold ${textoAtividades}`}>{titulo}</Text>
        <Pressable onPress={onFechar} className="px-3 py-1 bg-[#160347] rounded-full">
          <Text className="text-[#9a91b3] text-lg font-bold">X</Text>
        </Pressable>
      </View>
      {children}
    </View>
  );
}