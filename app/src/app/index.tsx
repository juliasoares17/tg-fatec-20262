import * as Haptics from "expo-haptics";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Alert, AppState, Image, Pressable, ScrollView, Text, TextInput, useWindowDimensions, View } from "react-native";

import { Aterramento } from "@/components/inicio/Aterramento";
import { JogoMemoria } from "@/components/inicio/JogoMemoria";
import { SugestoesDeMetas } from "@/components/inicio/SugestoesDeMetas";
import { ModalAtividade } from "@/components/autocuidado/ModalAtividade";
import { Expressao, PetDesenho } from "@/components/pet/PetDesenho";
import { Loja } from "@/components/loja/Loja";
import { botaoPrincipal, cartao, texto, textoSecundario } from "@/constants/estilos";
import { ALTURA_DO_CHAO, PROPORCAO_DO_FUNDO, visualDoFundo } from "@/constants/fundos";
import { curiosidadeDoDia } from "@/data/curiosidades";
import { useMetas } from "@/store/metas";
import { usePreferencias } from "@/store/preferencias";
import { temasDeCuriosidadeDoDia, useLoja } from "@/store/loja";
import { dataLocal, diaHoje } from "@/utils/datas";
import { calcularNivel, usePet } from "@/store/pet";

// Escolhe a expressão do pet pelo horário, pela atividade recente e pelo vínculo.
function expressaoDoPet(ultimaAtividadeEm: string, nivel: number, agora: number): { expressao: Expressao; frase: string } {
  const hora = new Date(agora).getHours();
  const minutosDesdeAtividade = ultimaAtividadeEm
    ? (agora - new Date(ultimaAtividadeEm).getTime()) / 60000
    : Infinity;

  if (hora >= 22 || hora < 6) return { expressao: "sono", frase: "está com sono" };
  if (minutosDesdeAtividade < 10) return { expressao: "feliz", frase: "está feliz com você" };
  if (nivel >= 5) return { expressao: "carinho", frase: "adora a sua companhia" };
  return { expressao: "paz", frase: "está em paz" };
}

export default function Inicio() {
  const pet = usePet();
  const { metas, adicionarMeta, removerMeta, concluirMeta } = useMetas();
  const curiosidadeLidaEm = usePreferencias((estado) => estado.curiosidadeLidaEm);
  const marcarCuriosidadeLida = usePreferencias((estado) => estado.marcarCuriosidadeLida);
  const fundoId = usePreferencias((estado) => estado.fundoId);
  const fundo = visualDoFundo(fundoId);
  const { width: largura } = useWindowDimensions();
  const alturaDoCenario = largura / PROPORCAO_DO_FUNDO;
  const TAMANHO_DO_PET = 180;
  const [novaMeta, setNovaMeta] = useState("");
  const [aterramentoAberto, setAterramentoAberto] = useState(false);
  const [jogoAberto, setJogoAberto] = useState(false);
  const [lojaAberta, setLojaAberta] = useState(false);
  const { nivel } = calcularNivel(pet.vinculo);

  // Atualiza o "agora" ao voltar para a aba e a cada minuto,
  // para o pet ficar com sono às 22h ou deixar de estar feliz depois de 10 minutos.
  const [agora, setAgora] = useState(Date.now());
  useFocusEffect(
    useCallback(() => {
      setAgora(Date.now());
      const relogio = setInterval(() => setAgora(Date.now()), 60 * 1000);
      return () => clearInterval(relogio);
    }, [])
  );

  // O mesmo quando o app volta a ficar ativo, por exemplo depois de a tela apagar.
  useEffect(() => {
    const assinatura = AppState.addEventListener("change", (situacao) => {
      if (situacao === "active") setAgora(Date.now());
    });
    return () => assinatura.remove();
  }, []);

  const { expressao, frase } = expressaoDoPet(pet.ultimaAtividadeEm, nivel, agora);
  // A curiosidade do dia usa o mesmo relógio do pet, então também troca à meia-noite com o app aberto
  const desbloqueados = useLoja((estado) => estado.desbloqueados);
  const diaAtual = dataLocal(new Date(agora));
  const curiosidade = curiosidadeDoDia(temasDeCuriosidadeDoDia(desbloqueados, diaAtual), diaAtual);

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
      {/* A cor do chão preenche a rolagem toda: ao descer, o chão "sobe" até ocupar a tela. */}
      <ScrollView style={{ backgroundColor: fundo.corDoChao }} contentContainerStyle={{ paddingBottom: 20 }}>
        {/* CENÁRIO + PET */}
        <View style={{ width: largura, height: alturaDoCenario }}>
          <Image source={fundo.imagem} style={{ position: "absolute", width: largura, height: alturaDoCenario }} />
          <View
            style={{
              position: "absolute",
              left: (largura - TAMANHO_DO_PET) / 2,
              // Coloca os pés do pet na linha do chão do cenário.
              top: alturaDoCenario * ALTURA_DO_CHAO - TAMANHO_DO_PET * 0.87,
            }}
          >
            <PetDesenho cor={pet.cor} expressao={expressao} tamanho={TAMANHO_DO_PET} />
          </View>
        </View>
        <View style={{ padding: 20, gap: 20 }}>
        {/* PET: nome e frase, já em cima do chão */}
        <View className="items-center gap-1">
          <Text className={`text-xl font-bold ${texto}`}>
            {pet.nome} {frase}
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

        {/* LOJA */}
        <Pressable onPress={() => setLojaAberta(true)} className={`${cartao} flex-row items-center gap-3`}>
          <Text className="text-3xl">🛍️</Text>
          <View className="flex-1">
            <Text className={`text-lg font-bold ${texto}`}>Loja</Text>
            <Text className={textoSecundario}>Troque seus diamantes por itens</Text>
          </View>
          <Text className={`font-bold ${texto}`}>💎 {pet.diamantes}</Text>
        </Pressable>

        {/* CURIOSIDADE DO DIA */}
        <View className={`${cartao} gap-3`}>
          <Text className={`text-lg font-bold ${texto}`}>💡 Curiosidade do dia</Text>
          <Text className={texto}>{curiosidade.texto}</Text>
          {diaHoje(curiosidadeLidaEm) ? (
            <Text className={textoSecundario}>Você já leu a curiosidade de hoje!</Text>
          ) : (
            <Pressable onPress={lerCuriosidade} className={`${botaoPrincipal} self-start`}>
              <Text className="text-white font-bold">Que legal!</Text>
            </Pressable>
          )}
        </View>

        </View>
      </ScrollView>

      <ModalAtividade visivel={aterramentoAberto}>
        <Aterramento onFechar={() => setAterramentoAberto(false)} />
      </ModalAtividade>

      <ModalAtividade visivel={jogoAberto}>
        <JogoMemoria onFechar={() => setJogoAberto(false)} />
      </ModalAtividade>

      <ModalAtividade visivel={lojaAberta}>
        <Loja onFechar={() => setLojaAberta(false)} />
      </ModalAtividade>
    </>
  );
}
