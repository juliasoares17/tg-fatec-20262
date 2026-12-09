import { useState } from "react";
import { FlatList, Modal, Pressable, Text, View } from "react-native";

import { BalaoMensagem } from "@/components/conversa/BalaoMensagem";
import { diasAnteriores, mensagensDoDia, useConversa } from "@/store/conversa";
import { diaPorExtenso } from "@/utils/datas";
import { textoAtividades } from "@/constants/estilos";

const texto = "text-neutral-900";
const textoSecundario = "text-neutral-500";

type Props = {
  visivel: boolean;
  aoFechar: () => void;
};

// Mostra as conversas dos últimos 15 dias, apenas para leitura.
export function ConversasAnteriores({ visivel, aoFechar }: Props) {
  const mensagens = useConversa((estado) => estado.mensagens);
  const [diaAberto, setDiaAberto] = useState<string | null>(null);

  function fechar() {
    setDiaAberto(null);
    aoFechar();
  }

  return (
    <Modal visible={visivel} animationType="slide" onRequestClose={fechar}>
      <View className="flex-row items-center justify-between p-4 mt-10 border-b border-neutral-300 dark:border-neutral-700">
        <Pressable onPress={diaAberto ? () => setDiaAberto(null) : fechar}>
          <Text className="text-[#4f3e7a] text-base font-semibold">{diaAberto ? "‹ Voltar" : "Fechar"}</Text>
        </Pressable>
        <Text className={`font-bold text-lg ${texto}`}>
          {diaAberto ? diaPorExtenso(diaAberto) : "Conversas anteriores"}
        </Text>
        <View className="w-14" />
      </View>

      {diaAberto ? (
        <FlatList
          data={mensagensDoDia(mensagens, diaAberto)}
          keyExtractor={(mensagem) => mensagem.id}
          contentContainerStyle={{ padding: 16, gap: 8 }}
          renderItem={({ item }) => <BalaoMensagem mensagem={item} />}
        />
      ) : (
        <FlatList
          data={diasAnteriores(mensagens)}
          keyExtractor={(dia) => dia}
          contentContainerStyle={{ padding: 16, gap: 8 }}
          ListEmptyComponent={
            <Text className={`text-center mt-10 ${textoSecundario}`}>
              Ainda não há conversas de outros dias.
            </Text>
          }
          renderItem={({ item: dia }) => (
            <Pressable
              onPress={() => setDiaAberto(dia)}
              className="p-4 rounded-2xl bg-[#E9E3F6]"
            >
              <Text className="text-[#302057]">{diaPorExtenso(dia)}</Text>
            </Pressable>
          )}
        />
      )}
    </Modal>
  );
}