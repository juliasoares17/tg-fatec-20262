import * as Haptics from "expo-haptics";
import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";
import { useEffect, useState } from "react";
import { Alert, AppState, Pressable, Text, View } from "react-native";

import { botaoPrincipal, opcao, texto, textoSecundario } from "@/constants/estilos";
import { useFoco } from "@/store/foco";
import { usePet } from "@/store/pet";
import { TelaAtividade } from "./TelaAtividade";

const DURACOES = [5, 15, 25]; // em minutos, como define o RF04
const ID_TELA_ACESA = "timer-de-foco";

function formatar(segundos: number) {
  const minutos = Math.floor(segundos / 60);
  const resto = segundos % 60;
  return `${String(minutos).padStart(2, "0")}:${String(resto).padStart(2, "0")}`;
}

export function TimerFoco({ onFechar }: { onFechar: () => void }) {
  const nomePet = usePet((estado) => estado.nome);
  const sessao = useFoco((estado) => estado.sessaoAtual);
  const iniciarSessao = useFoco((estado) => estado.iniciar);
  const concluirSessao = useFoco((estado) => estado.concluir);
  const cancelarSessao = useFoco((estado) => estado.cancelar);

  const [minutos, setMinutos] = useState(25);
  const [restante, setRestante] = useState(25 * 60);

  // Indica se uma sessão foi iniciada desde que a tela foi aberta, para mostrar o resultado dela.
  const [iniciouAqui, setIniciouAqui] = useState(false);

  const emAndamento = sessao?.status === "em andamento";
  const concluida = iniciouAqui && sessao?.status === "concluida";
  const cancelada = iniciouAqui && sessao?.status === "cancelada";

  // Enquanto a sessão está em andamento, atualiza o tempo restante e conclui quando ele chega a zero.
  useEffect(() => {
    if (!sessao || sessao.status !== "em andamento") return;
    const fim = new Date(sessao.terminaEm).getTime();

    const relogio = setInterval(() => {
      const faltam = fim - Date.now();
      setRestante(Math.max(0, Math.ceil(faltam / 1000)));
      if (faltam <= 0) {
        clearInterval(relogio);
        if (concluirSessao()) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
      }
    }, 250);

    return () => clearInterval(relogio);
  }, [sessao, concluirSessao]);

  // Mantém a tela acesa enquanto a sessão está em andamento, para ela não apagar sozinha.
  useEffect(() => {
    if (!emAndamento) return;
    activateKeepAwakeAsync(ID_TELA_ACESA);
    return () => {
      deactivateKeepAwake(ID_TELA_ACESA);
    };
  }, [emAndamento]);

  // Sair do aplicativo, minimizando-o ou trocando de app, cancela a sessão.
  useEffect(() => {
    const assinatura = AppState.addEventListener("change", (situacao) => {
      if (situacao === "background") cancelarSessao();
    });
    return () => assinatura.remove();
  }, [cancelarSessao]);

  function escolherDuracao(novosMinutos: number) {
    if (emAndamento) return;
    setMinutos(novosMinutos);
    setRestante(novosMinutos * 60);
    setIniciouAqui(false);
  }

  function iniciar() {
    iniciarSessao(minutos);
    setRestante(minutos * 60);
    setIniciouAqui(true);
  }

  // Pergunta antes de interromper, avisando que a sessão não dará recompensa.
  function confirmarInterrupcao(aoConfirmar: () => void) {
    Alert.alert(
      "Interromper sessão?",
      "Se você sair agora, a sessão será interrompida e você não receberá as recompensas.",
      [
        { text: "Continuar focando", style: "cancel" },
        { text: "Interromper", style: "destructive", onPress: aoConfirmar },
      ]
    );
  }

  function interromper() {
    confirmarInterrupcao(() => {
      cancelarSessao();
      setRestante(minutos * 60);
    });
  }

  // Fechar a tela durante uma sessão também a cancela, mas só depois da confirmação.
  function fechar() {
    if (!emAndamento) {
      onFechar();
      return;
    }
    confirmarInterrupcao(() => {
      cancelarSessao();
      onFechar();
    });
  }

  return (
    <TelaAtividade titulo="Timer de foco" onFechar={fechar}>
      <View className="flex-row gap-2 justify-center mb-10">
        {DURACOES.map((duracao) => {
          const selecionada = minutos === duracao;
          return (
            <Pressable
              key={duracao}
              onPress={() => escolherDuracao(duracao)}
              disabled={emAndamento}
              className={`${opcao} ${selecionada ? "bg-emerald-500 border-emerald-500" : "border-neutral-400"} ${
                emAndamento && !selecionada ? "opacity-40" : ""
              }`}
            >
              <Text className={selecionada ? "text-white font-bold" : texto}>{duracao} min</Text>
            </Pressable>
          );
        })}
      </View>

      <Text className={`text-7xl font-bold text-center ${texto}`}>{formatar(restante)}</Text>

      {concluida && (
        <Text className={`text-center mt-4 ${textoSecundario}`}>
          Foco concluído! {nomePet} está feliz com você.
        </Text>
      )}
      {cancelada && (
        <Text className={`text-center mt-4 ${textoSecundario}`}>
          A sessão foi interrompida. Tudo bem, você pode começar outra quando quiser.
        </Text>
      )}
      {emAndamento && (
        <Text className={`text-center mt-4 ${textoSecundario}`}>
          Fique no app até o fim para concluir a sessão.
        </Text>
      )}

      <View className="flex-row justify-center mt-10">
        {emAndamento ? (
          <Pressable onPress={interromper} className="rounded-full px-6 py-3 border border-neutral-400">
            <Text className={texto}>Interromper</Text>
          </Pressable>
        ) : (
          <Pressable onPress={iniciar} className={botaoPrincipal}>
            <Text className="text-white font-bold">Iniciar</Text>
          </Pressable>
        )}
      </View>
    </TelaAtividade>
  );
}