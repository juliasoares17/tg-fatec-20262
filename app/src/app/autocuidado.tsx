import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";

import { Respiracao } from "@/components/autocuidado/Respiracao";
import { TimerFoco } from "@/components/autocuidado/TimerFoco";
import { Afirmacoes } from "@/components/autocuidado/Afirmacoes";
import { Reflexoes } from "@/components/autocuidado/Reflexoes";
import { cartao, texto, textoSecundario } from "@/constants/estilos";
import { type AtividadeDeAutocuidado, useAtividades } from "@/store/atividades";
import { cumprimentoDoHorario } from "@/utils/datas";

type IdAtividade = AtividadeDeAutocuidado;

const ATIVIDADES: { id: IdAtividade; emoji: string; titulo: string; descricao: string; emBreve?: boolean }[] = [
  { id: "foco", emoji: "⏱️", titulo: "Timer de foco", descricao: "Concentre-se por alguns minutos." },
  { id: "respiracao", emoji: "🌬️", titulo: "Respiração", descricao: "Três exercícios para acalmar a mente." },
  { id: "reflexao", emoji: "📝", titulo: "Reflexões", descricao: "Escreva o que está pensando." },
  { id: "afirmacao", emoji: "🗣️", titulo: "Afirmações", descricao: "Repita frases positivas em voz alta." },
];

export default function Autocuidado() {
  const [aberta, setAberta] = useState<IdAtividade | null>(null);
  const fechar = () => setAberta(null);
  // O momento usado na sugestão, atualizado sempre que o usuário volta para a aba.
  const [momento, setMomento] = useState(() => new Date());
  useFocusEffect(
    useCallback(() => {
      setMomento(new Date());
    }, [])
  );
  // A tela acompanha o histórico e recalcula a sugestão a cada atividade concluída.
  useAtividades((estado) => estado.registros);
  const sugestao = useAtividades.getState().sugerirAtividade(momento);

  return (
    <>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 12 }}>
        <Pressable onPress={() => setAberta(sugestao.atividade)} className="rounded-2xl p-4 bg-emerald-100 gap-1">
          <Text className="font-bold text-emerald-800">{cumprimentoDoHorario(momento)}</Text>
          <Text className="text-emerald-900">{sugestao.mensagem}</Text>
        </Pressable>
        {ATIVIDADES.map((atividade) => (
          <Pressable
            key={atividade.id}
            onPress={() => !atividade.emBreve && setAberta(atividade.id)}
            className={`${cartao} flex-row items-center gap-4 ${atividade.emBreve ? "opacity-50" : ""}`}
          >
            <Text className="text-4xl">{atividade.emoji}</Text>
            <View className="flex-1">
              <Text className={`text-lg font-bold ${texto}`}>{atividade.titulo}</Text>
              <Text className={textoSecundario}>
                {atividade.emBreve ? "Em breve" : atividade.descricao}
              </Text>
            </View>
          </Pressable>
        ))}
      </ScrollView>

      <Modal visible={aberta === "foco"} animationType="slide" onRequestClose={fechar}>
        <TimerFoco onFechar={fechar} />
      </Modal>

      <Modal visible={aberta === "respiracao"} animationType="slide" onRequestClose={fechar}>
        <Respiracao onFechar={fechar} />
      </Modal>

      <Modal visible={aberta === "reflexao"} animationType="slide" onRequestClose={fechar}>
        <Reflexoes onFechar={fechar} />
      </Modal>

      <Modal visible={aberta === "afirmacao"} animationType="slide" onRequestClose={fechar}>
        <Afirmacoes onFechar={fechar} />
      </Modal>
    </>
  );
}