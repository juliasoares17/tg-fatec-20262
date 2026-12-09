import { useState } from "react";
import { Alert, KeyboardAvoidingView, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { botaoPrincipal, cartao, texto, textoAtividades, textoSecundario, textoSecundarioAtividades } from "@/constants/estilos";
import { textoDaPergunta } from "@/data/perguntas";
import { useReflexoes } from "@/store/reflexoes";
import { EscolhaDePergunta } from "./EscolhaDePergunta";
import { TelaAtividade } from "./TelaAtividade";

// Reflexão sendo escrita (id nulo) ou editada (id preenchido).
type Edicao = {
  id: string | null;
  perguntaId: string;
  texto: string;
};

export function Reflexoes({ onFechar }: { onFechar: () => void }) {
  const reflexoes = useReflexoes((estado) => estado.reflexoes);
  const salvar = useReflexoes((estado) => estado.salvar);
  const editar = useReflexoes((estado) => estado.editar);
  const remover = useReflexoes((estado) => estado.remover);

  const [escolhendo, setEscolhendo] = useState(false);
  const [edicao, setEdicao] = useState<Edicao | null>(null);

  function comecarReflexao(perguntaId: string) {
    setEscolhendo(false);
    setEdicao({ id: null, perguntaId, texto: "" });
  }

  function concluir() {
    if (!edicao) return;
    const conteudo = edicao.texto.trim();
    if (!conteudo) return;

    if (edicao.id) {
      editar(edicao.id, conteudo);
    } else {
      salvar(edicao.perguntaId, conteudo);
    }
    setEdicao(null);
  }

  // Pede confirmação antes de apagar, para evitar exclusões por engano.
  function confirmarRemocao(id: string) {
    Alert.alert("Apagar reflexão", "Essa reflexão será apagada. Deseja continuar?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Apagar",
        style: "destructive",
        onPress: () => {
          remover(id);
          setEdicao(null);
        },
      },
    ]);
  }

  // ---------- Escolha da pergunta ----------

  if (escolhendo) {
    return <EscolhaDePergunta aoEscolher={comecarReflexao} aoVoltar={() => setEscolhendo(false)} />;
  }

  // ---------- Escrita ou edição ----------

  if (edicao) {
    const idEmEdicao = edicao.id;
    const vazio = !edicao.texto.trim();

    return (
      <TelaAtividade titulo={idEmEdicao ? "Editar reflexão" : "Nova reflexão"} onFechar={() => setEdicao(null)}>
        <KeyboardAvoidingView className="flex-1" behavior="padding">
          <ScrollView contentContainerStyle={{ gap: 16 }} keyboardShouldPersistTaps="handled">
            <View className={cartao}>
              <Text className={`text-lg ${texto}`}>{textoDaPergunta(edicao.perguntaId)}</Text>
            </View>

            <TextInput
              value={edicao.texto}
              onChangeText={(novoTexto) => setEdicao({ ...edicao, texto: novoTexto })}
              multiline
              textAlignVertical="top"
              placeholder="Escreva com calma, do seu jeito..."
              placeholderTextColor="#9a91b3"
              className={`min-h-48 border border-neutral-300 rounded-2xl p-4 ${textoAtividades}`}
            />

            <Pressable
              onPress={concluir}
              disabled={vazio}
              className={`${botaoPrincipal} ${vazio ? "opacity-50" : ""}`}
            >
              <Text className="text-white font-bold">Salvar</Text>
            </Pressable>

            {idEmEdicao && (
              <Pressable onPress={() => confirmarRemocao(idEmEdicao)}>
                <Text className="text-red-500 text-center">Apagar reflexão</Text>
              </Pressable>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </TelaAtividade>
    );
  }

  // ---------- Lista de reflexões ----------

  return (
    <TelaAtividade titulo="Reflexões" onFechar={onFechar}>
      <ScrollView contentContainerStyle={{ gap: 12 }}>
        <Pressable onPress={() => setEscolhendo(true)} className={botaoPrincipal}>
          <Text className="text-white font-bold">Nova reflexão</Text>
        </Pressable>

        {reflexoes.length === 0 ? (
          <Text className={`text-center mt-6 ${textoSecundarioAtividades}`}>Suas reflexões vão aparecer aqui.</Text>
        ) : (
          [...reflexoes].reverse().map((reflexao) => (
            <Pressable
              key={reflexao.id}
              onPress={() =>
                setEdicao({ id: reflexao.id, perguntaId: reflexao.perguntaId, texto: reflexao.texto })
              }
              className={`${cartao} gap-1`}
            >
              <Text className="text-[#4f3e7a]">
                {new Date(reflexao.criadaEm).toLocaleDateString("pt-BR")} · {textoDaPergunta(reflexao.perguntaId)}
              </Text>
              <Text className={texto} numberOfLines={3}>
                {reflexao.texto}
              </Text>
            </Pressable>
          ))
        )}
      </ScrollView>
    </TelaAtividade>
  );
}