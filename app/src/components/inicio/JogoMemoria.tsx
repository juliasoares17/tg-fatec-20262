import * as Haptics from "expo-haptics";
import { useEffect, useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";

import { TelaAtividade } from "@/components/autocuidado/TelaAtividade";
import { botaoPrincipal, texto, textoAtividades, textoSecundario, textoSecundarioAtividades } from "@/constants/estilos";
import { useJogo } from "@/store/jogo";
import { usePet } from "@/store/pet";

const CORES = ["#22c55e", "#ef4444", "#eab308", "#3b82f6"]; // verde, vermelho, amarelo e azul, como no Simon
const TEMPO_ACESA = 500; // em milissegundos
const TEMPO_APAGADA = 250;

type Fase = "inicio" | "mostrando" | "repetindo" | "fim";

// Espera alguns milissegundos antes de continuar.
function esperar(milissegundos: number) {
  return new Promise((resolver) => setTimeout(resolver, milissegundos));
}

function corAleatoria() {
  return Math.floor(Math.random() * CORES.length);
}

export function JogoMemoria({ onFechar }: { onFechar: () => void }) {
  const nomePet = usePet((estado) => estado.nome);
  const maiorSequencia = useJogo((estado) => estado.maiorSequencia);
  const registrarPartida = useJogo((estado) => estado.registrarPartida);

  const [fase, setFase] = useState<Fase>("inicio");
  const [sequencia, setSequencia] = useState<number[]>([]);
  const [posicao, setPosicao] = useState(0);
  const [acesa, setAcesa] = useState<number | null>(null);
  const [acertos, setAcertos] = useState(0);
  const [novoRecorde, setNovoRecorde] = useState(false);

  // Indica se a tela ainda está aberta, para a sequência parar de ser mostrada ao fechar.
  const aberta = useRef(true);
  useEffect(() => {
    return () => {
      aberta.current = false;
    };
  }, []);

  // Acende uma cor por um instante, com uma vibração leve.
  async function piscar(cor: number, duracao: number) {
    setAcesa(cor);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await esperar(duracao);
    setAcesa(null);
  }

  // Mostra a sequência inteira, uma cor por vez, e depois passa a vez ao usuário.
  async function mostrar(novaSequencia: number[]) {
    setFase("mostrando");
    await esperar(600);

    for (const cor of novaSequencia) {
      if (!aberta.current) return;
      await piscar(cor, TEMPO_ACESA);
      await esperar(TEMPO_APAGADA);
    }

    setPosicao(0);
    setFase("repetindo");
  }

  function iniciar() {
    const primeira = [corAleatoria()];
    setSequencia(primeira);
    setAcertos(0);
    setNovoRecorde(false);
    mostrar(primeira);
  }

  function tocar(cor: number) {
    if (fase !== "repetindo") return;
    piscar(cor, 200);

    // Errou: a partida termina, sem nenhuma penalidade.
    if (cor !== sequencia[posicao]) {
      setFase("fim");
      setNovoRecorde(registrarPartida(acertos));
      return;
    }

    // Acertou a sequência inteira: ela ganha mais uma cor.
    if (posicao + 1 === sequencia.length) {
      const proxima = [...sequencia, corAleatoria()];
      setAcertos(sequencia.length);
      setSequencia(proxima);
      mostrar(proxima);
      return;
    }

    // Acertou uma cor, mas a sequência ainda não acabou.
    setPosicao(posicao + 1);
  }

function mensagemFinal() {
    if (acertos === 0) return "Que tal tentar de novo? Sem pressa.";
    const plural = acertos === 1 ? "sequência" : "sequências";
    if (novoRecorde) return `Você acertou ${acertos} ${plural}! Este foi seu melhor resultado até agora!`;
    return `Você acertou ${acertos} ${plural}! Seu recorde é de ${maiorSequencia}. Quer jogar mais uma vez?`;
  }

  return (
    <TelaAtividade titulo="Jogo da memória" onFechar={onFechar}>
      <View className="flex-1 items-center justify-center gap-8">
        <Text className={`text-center ${textoSecundarioAtividades}`}>
          {fase === "inicio" && `${nomePet} vai mostrar uma sequência de cores. Repita na mesma ordem!`}
          {fase === "mostrando" && `Preste atenção à sequência...`}
          {fase === "repetindo" && "Sua vez! Toque nas cores na mesma ordem."}
          {fase === "fim" && mensagemFinal()}
        </Text>

        <View className="flex-row flex-wrap justify-center gap-4" style={{ width: 280 }}>
          {CORES.map((corHex, cor) => (
            <Pressable
              key={corHex}
              onPress={() => tocar(cor)}
              disabled={fase !== "repetindo"}
              style={{
                width: 128,
                height: 128,
                borderRadius: 24,
                backgroundColor: corHex,
                opacity: acesa === cor ? 1 : 0.35,
              }}
            />
          ))}
        </View>

        <Text className={textoAtividades}>
          Sequências: {acertos} · Recorde: {maiorSequencia}
        </Text>

        {fase === "fim" && novoRecorde && <Text className="text-xl">🏆 Novo recorde!</Text>}

        {(fase === "inicio" || fase === "fim") && (
          <Pressable onPress={iniciar} className={botaoPrincipal}>
            <Text className="text-white font-bold">{fase === "inicio" ? "Começar" : "Jogar de novo"}</Text>
          </Pressable>
        )}
      </View>
    </TelaAtividade>
  );
}