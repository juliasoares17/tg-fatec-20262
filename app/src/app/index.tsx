import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { useState } from "react";
import { Alert, Modal, Pressable, ScrollView, Text, TextInput, View } from "react-native";

import { Aterramento } from "@/components/inicio/Aterramento";
import { JogoMemoria } from "@/components/inicio/JogoMemoria";
import { SugestoesDeMetas } from "@/components/inicio/SugestoesDeMetas";
import { botaoPrincipal, cartao, texto, textoSecundario } from "@/constants/estilos";
import { curiosidadeDoDia } from "@/data/curiosidades";
import { useInicio } from "@/store/inicio";
import { diaHoje } from "@/utils/datas";
import { calcularNivel, usePet } from "@/store/pet";

// Máquina de estados simples da expressão do pet
function expressaoDoPet(ultimaAtividadeEm: string, nivel: number) {
  const hora = new Date().getHours();
  const minutosDesdeAtividade = ultimaAtividadeEm
    ? (Date.now() - new Date(ultimaAtividadeEm).getTime()) / 60000
    : Infinity;

  if (hora >= 22 || hora < 6) return { emoji: "😴", frase: "está com sono" };
  if (minutosDesdeAtividade < 10) return { emoji: "😄", frase: "está feliz com você" };
  if (nivel >= 5) return { emoji: "🥰", frase: "adora a sua companhia" };
  return { emoji: "🙂", frase: "está em paz" };
}

export default function Inicio() {
  const pet = usePet();
  const { metas, curiosidadeLidaEm, adicionarMeta, removerMeta, concluirMeta, marcarCuriosidadeLida } =
    useInicio();

  const [novaMeta, setNovaMeta] = useState("");
  const [aterramentoAberto, setAterramentoAberto] = useState(false);
  const [jogoAberto, setJogoAberto] = useState(false);
  const { nivel } = calcularNivel(pet.vinculo);
  const expressao = expressaoDoPet(pet.ultimaAtividadeEm, nivel);

  function concluir(id: string) {
    if (concluirMeta(id)) {
      pet.registrarAtividade("meta");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }

  function confirmarRemocao(id: string, titulo: string) {
    Alert.alert("Remover meta", `Deseja remover "${titulo}"?`, [
      { text: "Cancelar", style: "cancel" },
      { text: "Remover", style: "destructive", onPress: () => removerMeta(id) },
    ]);
  }

  function adicionar() {
    const titulo = novaMeta.trim();
    if (!titulo) return;
    adicionarMeta(titulo);
    setNovaMeta("");
  }

  function lerCuriosidade() {
    if (marcarCuriosidadeLida()) {
      pet.registrarAtividade("curiosidade");
    }
  }

  return (
    <>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 20 }}>
        {/* PET */}
        <View className={`${cartao} items-center gap-1 py-6`}>
          <Text style={{ fontSize: 96 }}>{expressao.emoji}</Text>
          <Text className={`text-xl font-bold ${texto}`}>
            {pet.nome} {expressao.frase}
          </Text>
          <Text className={textoSecundario}>Vínculo: nível {nivel}</Text>
        </View>

        {/* ATALHOS */}
        <View className="flex-row gap-3">
          <Pressable onPress={() => router.navigate("/conversa")} className={`${cartao} flex-1 items-center`}>
            <Text className="text-3xl">💬</Text>
            <Text className={`text-center ${texto}`}>Conversar</Text>
          </Pressable>
          <Pressable onPress={() => setAterramentoAberto(true)} className={`${cartao} flex-1 items-center`}>
            <Text className="text-3xl">🌈</Text>
            <Text className={`text-center ${texto}`}>Aterramento</Text>
          </Pressable>
          <Pressable onPress={() => setJogoAberto(true)} className={`${cartao} flex-1 items-center`}>
            <Text className="text-3xl">🧠</Text>
            <Text className={`text-center ${texto}`}>Memória</Text>
          </Pressable>
        </View>

        {/* METAS */}
        <View className="gap-3">
          <Text className={`text-2xl font-bold ${texto}`}>Metas de hoje</Text>
          {metas.map((meta) => {
            const concluida = diaHoje(meta.concluidaEm);
            return (
              <Pressable
                key={meta.id}
                onPress={() => concluir(meta.id)}
                onLongPress={() => confirmarRemocao(meta.id, meta.titulo)}
                className={`${cartao} flex-row items-center gap-3`}
              >
                <Text className="text-2xl">{concluida ? "✅" : "⬜"}</Text>
                <Text className={`flex-1 text-base ${texto} ${concluida ? "line-through opacity-60" : ""}`}>
                  {meta.titulo}
                </Text>
              </Pressable>
            );
          })}

          <View className="flex-row gap-2">
            <TextInput
              value={novaMeta}
              onChangeText={setNovaMeta}
              onSubmitEditing={adicionar}
              placeholder="Nova meta..."
              placeholderTextColor="#999"
              className={`flex-1 border border-neutral-300 dark:border-neutral-600 rounded-full px-4 py-2 ${texto}`}
            />
            <Pressable onPress={adicionar} className={botaoPrincipal}>
              <Text className="text-white font-bold">Adicionar</Text>
            </Pressable>
          </View>
          <SugestoesDeMetas titulosExistentes={metas.map((meta) => meta.titulo)} onEscolher={adicionarMeta} />
          <Text className={`text-xs ${textoSecundario}`}>Toque para concluir. Segure para remover.</Text>
        </View>

        {/* CURIOSIDADE DO DIA */}
        <View className={`${cartao} gap-3`}>
          <Text className={`text-lg font-bold ${texto}`}>💡 Curiosidade do dia</Text>
          <Text className={texto}>{curiosidadeDoDia()}</Text>
          {diaHoje(curiosidadeLidaEm) ? (
            <Text className={textoSecundario}>Você já leu a curiosidade de hoje!</Text>
          ) : (
            <Pressable onPress={lerCuriosidade} className={`${botaoPrincipal} self-start`}>
              <Text className="text-white font-bold">Que legal!</Text>
            </Pressable>
          )}
        </View>
      </ScrollView>

      <Modal visible={aterramentoAberto} animationType="slide" onRequestClose={() => setAterramentoAberto(false)}>
        <Aterramento onFechar={() => setAterramentoAberto(false)} />
      </Modal>

      <Modal visible={jogoAberto} animationType="slide" onRequestClose={() => setJogoAberto(false)}>
        <JogoMemoria onFechar={() => setJogoAberto(false)} />
      </Modal>
    </>
  );
}
