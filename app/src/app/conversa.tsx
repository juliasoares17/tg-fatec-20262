import * as Speech from "expo-speech";
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from "expo-speech-recognition";
import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { FlatList, KeyboardAvoidingView, Pressable, Text, TextInput, View, AppState } from "react-native";
import { tracosFortes } from "@/utils/tracos";
import { enviarMensagem } from "@/services/api";
import { falar } from "@/services/voz";
import { BalaoMensagem } from "@/components/conversa/BalaoMensagem";
import { ConversasAnteriores } from "@/components/conversa/ConversasAnteriores";
import { diaDaMensagem, useConversa } from "@/store/conversa";
import { memoriasParaEnviar, useMemorias } from "@/store/memorias";
import { dataLocal } from "@/utils/datas";
import { calcularNivel, usePet } from "@/store/pet";

const texto = "text-neutral-900 dark:text-neutral-100";
const textoSecundario = "text-neutral-500 dark:text-neutral-400";

export default function Conversa() {
  const mensagens = useConversa((estado) => estado.mensagens);
  const adicionarMensagem = useConversa((estado) => estado.adicionarMensagem);
  const pet = usePet();

  const [entrada, setEntrada] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [ouvindo, setOuvindo] = useState(false);
  const [erro, setErro] = useState("");
  const [memoriaNova, setMemoriaNova] = useState<string | null>(null);
  const [acordando, setAcordando] = useState(false);
  // Indica se a aba de conversa está visível, para o pet só falar quando o usuário estiver nela.
  const naTela = useRef(true);
  // Envio em andamento, para poder cancelá-lo se o usuário sair do app.
  const envioAtual = useRef<AbortController | null>(null);
  const saiuDoApp = useRef(false);
  const lista = useRef<FlatList>(null);
  // Indica se foi esta tela que ligou o microfone, para ignorar o que for dito em outras telas.
  const escutandoAqui = useRef(false);
  const [historicoAberto, setHistoricoAberto] = useState(false);
  // Dia em que o usuário abriu a conversa; a tela mostra as mensagens a partir dele.
  const [diaDaConversa, setDiaDaConversa] = useState(dataLocal);

  // Ao voltar para a aba, a conversa passa a começar no dia atual.
  useFocusEffect(
    useCallback(() => {
      setDiaDaConversa(dataLocal());
      naTela.current = true;
      return () => {
        naTela.current = false;
        Speech.stop();
      };
    }, [])
  );

  // O mesmo acontece quando o usuário volta ao aplicativo depois de sair dele.
  useEffect(() => {
    const assinatura = AppState.addEventListener("change", (situacao) => {
      if (situacao === "active") setDiaDaConversa(dataLocal());
      if (situacao === "background") {
        Speech.stop();
        // Sair do app interrompe o envio, como acontece com o timer de foco.
        if (envioAtual.current) {
          saiuDoApp.current = true;
          envioAtual.current.abort();
        }
      }
    });
    return () => assinatura.remove();
  }, []);

  const mensagensVisiveis = mensagens.filter(
    (mensagem) => diaDaMensagem(mensagem) >= diaDaConversa
  );

  // ---------- Envio de mensagens ----------

  async function enviar(conteudo: string) {
    const mensagem = conteudo.trim();
    if (!mensagem || carregando) return;

    setEntrada("");
    setErro("");
    setMemoriaNova(null);

    // As 10 mensagens mais recentes, de qualquer dia, para o mascote não perder o fio da conversa.
    const historico = useConversa.getState().mensagens.slice(-10);
    adicionarMensagem("usuario", mensagem);
    setCarregando(true);
    // Se a resposta demorar, provavelmente o servidor está acordando.
    const avisoAcordando = setTimeout(() => setAcordando(true), 10 * 1000);

    try {
      const controle = new AbortController();
      envioAtual.current = controle;
      const retorno = await enviarMensagem(mensagem, historico, {
        nome_mascote: pet.nome,
        nome_usuario: pet.nomeUsuario,
        tracos_fortes: tracosFortes(pet.tracos),
        nivel_vinculo: calcularNivel(pet.vinculo).nivel,
        memorias: memoriasParaEnviar(useMemorias.getState().memorias, mensagem),
      }, controle);
      adicionarMensagem("pet", retorno.resposta);
      pet.registrarAtividade("conversa");
      // Se o servidor sugeriu uma memória, o usuário é avisado se a memória foi realmente salva (repetidas são ignoradas).
      if (retorno.memoria && useMemorias.getState().adicionar(retorno.memoria)) {
        setMemoriaNova(retorno.memoria);
      }
      // Só lê em voz alta se o usuário ainda estiver na conversa.
      if (naTela.current && AppState.currentState === "active") {
        falar(retorno.resposta, pet.voz);
      }
    } catch {
      setErro(
        saiuDoApp.current
          ? "A conversa foi interrompida porque você saiu do app. Envie sua mensagem novamente quando quiser."
          : "Não foi possível falar com o servidor. Tente de novo em instantes."
      );
    } finally {
      envioAtual.current = null;
      saiuDoApp.current = false;
      clearTimeout(avisoAcordando);
      setAcordando(false);
      setCarregando(false);
    }
  }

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
  });
  useSpeechRecognitionEvent("result", (evento) => {
    if (!escutandoAqui.current) return;
    const transcricao = evento.results[0]?.transcript ?? "";
    setEntrada(transcricao);
    if (evento.isFinal) {
      enviar(transcricao);
    }
  });

  async function alternarMicrofone() {
    if (ouvindo) {
      ExpoSpeechRecognitionModule.stop();
      return;
    }

    const permissao = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    if (!permissao.granted) {
      setErro("O app precisa de permissão para usar o microfone.");
      return;
    }

    Speech.stop(); // para o pet não "ouvir a si mesmo"
    escutandoAqui.current = true;
    ExpoSpeechRecognitionModule.start({ lang: "pt-BR", interimResults: true });
  }

  // ---------- Tela ----------

  return (
    <KeyboardAvoidingView className="flex-1" behavior="padding" keyboardVerticalOffset={90}>
      <Pressable onPress={() => setHistoricoAberto(true)} className="px-4 pt-3">
        <Text className="text-emerald-600">🕘 Conversas anteriores</Text>
      </Pressable>
      <FlatList
        ref={lista}
        data={mensagensVisiveis}
        keyExtractor={(mensagem) => mensagem.id}
        contentContainerStyle={{ padding: 16, gap: 8 }}
        onContentSizeChange={() => lista.current?.scrollToEnd({ animated: true })}
        ListEmptyComponent={
          <Text className={`text-center mt-10 ${textoSecundario}`}>Diga oi para {pet.nome}!</Text>
        }
        renderItem={({ item }) => <BalaoMensagem mensagem={item} />}
      />
      {memoriaNova && (
        <Text className={`px-4 pb-1 ${textoSecundario}`}>
          📝 {pet.nome} guardou uma memória: "{memoriaNova}"
        </Text>
      )}
      {carregando && (
        <Text className={`px-4 pb-1 ${textoSecundario}`}>
          {acordando
            ? `${pet.nome} está acordando... isso pode levar até um minuto.`
            : `${pet.nome} está pensando...`}
        </Text>
      )}
      {erro ? <Text className="px-4 pb-1 text-red-500">{erro}</Text> : null}

      <View className="flex-row items-center gap-2 p-3 border-t border-neutral-300 dark:border-neutral-700">
        <Pressable
          onPress={alternarMicrofone}
          className={`w-12 h-12 rounded-full items-center justify-center ${
            ouvindo ? "bg-red-500" : "bg-neutral-300 dark:bg-neutral-600"
          }`}
        >
          <Text className="text-xl">{ouvindo ? "⏹️" : "🎤"}</Text>
        </Pressable>

        <TextInput
          value={entrada}
          onChangeText={setEntrada}
          onSubmitEditing={() => enviar(entrada)}
          returnKeyType="send"
          placeholder={ouvindo ? "Ouvindo..." : "Escreva uma mensagem..."}
          placeholderTextColor="#999"
          className={`flex-1 border border-neutral-300 dark:border-neutral-600 rounded-full px-4 py-2 ${texto}`}
        />

        <Pressable
          onPress={() => enviar(entrada)}
          disabled={carregando}
          className="w-12 h-12 rounded-full bg-emerald-500 items-center justify-center"
        >
          <Text className="text-white text-xl">➤</Text>
        </Pressable>
      </View>
      <ConversasAnteriores visivel={historicoAberto} aoFechar={() => setHistoricoAberto(false)} />
    </KeyboardAvoidingView>
  );
}