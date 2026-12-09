import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, Text, View } from "react-native";

import { opcao, texto, textoSecundario } from "@/constants/estilos";
import { dataLocal, numeroDoDia } from "@/utils/datas";
import { mesmasPalavras } from "@/utils/textos";

// Textos de interface: ao serem tocados, viram metas comuns, criadas pelo usuário.
const SUGESTOES = [
  "Beber água",
  "Escovar os dentes",
  "Fazer uma pausa para alongar",
  "Comer uma fruta",
  "Caminhar por 10 minutos",
  "Tomar um pouco de sol",
  "Arrumar a cama",
  "Mandar mensagem para alguém querido",
  "Ouvir uma música de que gosto",
  "Ler algumas páginas de um livro",
  "Organizar um cantinho da casa",
  "Ficar 30 minutos longe das telas",
  "Tomar um banho relaxante",
  "Preparar uma refeição com calma",
  "Dormir um pouco mais cedo",
];

const QUANTIDADE = 3;

// Escolhe as sugestões do dia, pulando as que o usuário já tem como meta.
function sugestoesDoDia(dia: string, titulosExistentes: string[]) {
  const inicio = (numeroDoDia(dia) * QUANTIDADE) % SUGESTOES.length;
  const emOrdem = [...SUGESTOES.slice(inicio), ...SUGESTOES.slice(0, inicio)];

  return emOrdem
    .filter((sugestao) => !titulosExistentes.some((titulo) => mesmasPalavras(titulo, sugestao)))
    .slice(0, QUANTIDADE);
}

type Props = {
  titulosExistentes: string[];
  onEscolher: (titulo: string) => void;
};

export function SugestoesDeMetas({ titulosExistentes, onEscolher }: Props) {
  // Atualiza o dia sempre que a aba volta a ficar visível, para as sugestões mudarem após a meia-noite.
  const [dia, setDia] = useState(dataLocal());
  useFocusEffect(
    useCallback(() => {
      setDia(dataLocal());
    }, [])
  );

  const sugestoes = sugestoesDoDia(dia, titulosExistentes);
  if (sugestoes.length === 0) return null;

  return (
    <View className="gap-2">
      <Text className={`text-xs ${textoSecundario}`}>Sugestões de hoje:</Text>
      <View className="flex-row flex-wrap gap-2">
        {sugestoes.map((sugestao) => (
          <Pressable key={sugestao} onPress={() => onEscolher(sugestao)} className={`${opcao} border-2 border-[#987ddb]/30 bg-white/30`}>
            <Text className={texto}>+ {sugestao}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}