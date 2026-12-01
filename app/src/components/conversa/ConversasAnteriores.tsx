import { useState } from "react";
import { FlatList, Modal, Pressable, Text, View } from "react-native";

import { BalaoMensagem } from "@/components/conversa/BalaoMensagem";
import { diasAnteriores, mensagensDoDia, useConversa } from "@/store/conversa";
import { diaPorExtenso } from "@/utils/datas";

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
      <View className="flex-row items-center justify-between p-4 border-b border-neutral-300 dark:border-neutral-700">
        <Pressable onPress={diaAberto ? () => setDiaAberto(null) : fechar}>
          <Text className="text-emerald-600 text-base">{diaAberto ? "‹ Voltar" : "Fechar"}</Text>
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
              className="p-4 rounded-2xl bg-neutral-100 dark:bg-neutral-800"
            >
              <Text className={texto}>{diaPorExtenso(dia)}</Text>
            </Pressable>
          )}
        />
      )}
    </Modal>
  );
}