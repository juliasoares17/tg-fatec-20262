import { vibrarSucesso, vibrarToque } from "@/services/vibracao";
import * as Speech from "expo-speech";
import { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from "expo-speech-recognition";
import { useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";

import { botaoPrincipal, texto, textoAtividades, textoSecundario, textoSecundarioAtividades } from "@/constants/estilos";
import { sortearAfirmacao } from "@/data/afirmacoes";
import { falar } from "@/services/voz";
import { usePet } from "@/store/pet";
import { mesmasPalavras } from "@/utils/textos";
import { TelaAtividade } from "./TelaAtividade";
import { confirmarInterrupcao } from "./confirmarInterrupcao";

const REPETICOES = 3;
const COMEMORACOES = [
  "Isso aí! Faltam duas vezes.",
  "Muito bem! Só mais uma vez.",
  "Você conseguiu! Que bom ouvir isso de você.",
];

// Guarda a última afirmação sorteada, para a próxima abertura mostrar uma diferente.
let ultimaAfirmacaoId: string | undefined;

export function Afirmacoes({ onFechar }: { onFechar: () => void }) {
  const [afirmacao] = useState(() => {
    const sorteada = sortearAfirmacao(ultimaAfirmacaoId);
    ultimaAfirmacaoId = sorteada.id;
    return sorteada;
  });
  const [repeticoes, setRepeticoes] = useState(0);
  const [ouvindo, setOuvindo] = useState(false);
  const [comemoracao, setComemoracao] = useState("");
  const [aviso, setAviso] = useState("");

  // Indica se foi esta tela que ligou o microfone, para ignorar o que for dito em outras telas.
  const escutandoAqui = useRef(false);

  const concluida = repeticoes >= REPETICOES;

  // ---------- Reconhecimento de voz ----------

  useSpeechRecognitionEvent("start", () => {
    if (escutandoAqui.current) setOuvindo(true);
  });

  useSpeechRecognitionEvent("end", () => {
    if (!escutandoAqui.current) return;
    escutandoAqui.current = false;
    setOuvindo(false);
  });

  useSpeechRecognitionEvent("error", () => {
    if (!escutandoAqui.current) return;
    escutandoAqui.current = false;
    setOuvindo(false);
    setAviso("Não consegui ouvir. Toque no microfone e tente de novo!");
  });

  useSpeechRecognitionEvent("result", (evento) => {
    if (!escutandoAqui.current || !evento.isFinal) return;
    conferir(evento.results[0]?.transcript ?? "");
  });

  // Compara o que foi dito com a afirmação e, se estiver igual, conta mais uma repetição.
  function conferir(fala: string) {
    if (!fala.trim()) {
      setAviso("Não consegui ouvir. Toque no microfone e tente de novo!");
      return;
    }

    if (!mesmasPalavras(fala, afirmacao.texto)) {
      setComemoracao("");
      setAviso(`Ouvi "${fala}". Tente de novo!`);
      return;
    }

    const total = repeticoes + 1;
    const mensagem = COMEMORACOES[total - 1];
    setRepeticoes(total);
    setAviso("");
    setComemoracao(mensagem);
    vibrarSucesso();
    falar(mensagem, usePet.getState().voz);

    if (total === REPETICOES) {
      usePet.getState().registrarAtividade("afirmacao");
    }
  }

  async function alternarMicrofone() {
    if (ouvindo) {
      ExpoSpeechRecognitionModule.stop();
      return;
    }

    const permissao = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    if (!permissao.granted) {
      setAviso("O app precisa de permissão para usar o microfone.");
      return;
    }

    Speech.stop(); // para o microfone não ouvir a comemoração do pet
    setAviso("");
    escutandoAqui.current = true;
    ExpoSpeechRecognitionModule.start({ lang: "pt-BR", interimResults: false });
  }

  function sair() {
    if (escutandoAqui.current) ExpoSpeechRecognitionModule.stop();
    Speech.stop();
    onFechar();
  }

  // Se o usuário já começou a repetir, mas não terminou, avisa que não haverá recompensa.
  function fechar() {
    const comecou = repeticoes > 0 && !concluida;
    if (!comecou) {
      sair();
      return;
    }
    confirmarInterrupcao("exercício", sair);
  }

  // ---------- Tela ----------

  return (
    <TelaAtividade titulo="Afirmações" onFechar={fechar}>
      <View className="flex-1 items-center justify-center gap-6">
        <Text className={`text-2xl font-bold text-center ${textoAtividades}`}>"{afirmacao.texto}"</Text>
        <Text className={textoSecundarioAtividades}>
          Repetições: {repeticoes} de {REPETICOES}
        </Text>

        {comemoracao ? (
          <View className="items-center gap-1">
            <Text className="text-5xl">🎉</Text>
            <Text className={`text-center ${textoAtividades}`}>{comemoracao}</Text>
          </View>
        ) : null}

        {aviso ? <Text className="text-center text-amber-600">{aviso}</Text> : null}

        {concluida ? (
          <Pressable onPress={fechar} className={botaoPrincipal}>
            <Text className="text-white font-bold">Concluir</Text>
          </Pressable>
        ) : (
          <View className="items-center gap-2">
            <Pressable
              onPress={alternarMicrofone}
              className={`w-20 h-20 rounded-full items-center justify-center ${
                ouvindo ? "bg-red-500" : "bg-[#c3aefc]"
              }`}
            >
              <Text className="text-3xl">{ouvindo ? "⏹️" : "🎤"}</Text>
            </Pressable>
            <Text className={textoSecundarioAtividades}>{ouvindo ? "Ouvindo..." : "Toque e fale a frase"}</Text>
          </View>
        )}
      </View>
    </TelaAtividade>
  );
}