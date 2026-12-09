import { vibrarSucesso, vibrarToque } from "@/services/vibracao";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";

import { TelaAtividade } from "@/components/autocuidado/TelaAtividade";
import { texto, textoAtividades, textoSecundario, textoSecundarioAtividades } from "@/constants/estilos";
import { usePet } from "@/store/pet";

const CORES = [
  { nome: "Vermelho", hex: "#ef4444" },
  { nome: "Laranja", hex: "#f97316" },
  { nome: "Amarelo", hex: "#eab308" },
  { nome: "Verde", hex: "#22c55e" },
  { nome: "Azul", hex: "#3b82f6" },
  { nome: "Roxo", hex: "#a855f7" },
];

export function Aterramento({ onFechar }: { onFechar: () => void }) {
  const [encontradas, setEncontradas] = useState<string[]>([]);
  const [concluido, setConcluido] = useState(false);

  function marcar(nome: string) {
    if (concluido || encontradas.includes(nome)) return;

    const novas = [...encontradas, nome];
    setEncontradas(novas);

    if (novas.length === CORES.length) {
      setConcluido(true);
      usePet.getState().registrarAtividade("aterramento");
      vibrarSucesso();
    }
  }

  return (
    <TelaAtividade titulo="Arco-íris de aterramento" onFechar={onFechar}>
      <Text className={textoSecundarioAtividades}>
        Olhe ao seu redor e encontre um objeto de cada cor. Toque na cor quando encontrar.
      </Text>

      <View className="gap-3 mt-6">
        {CORES.map((cor) => {
          const encontrada = encontradas.includes(cor.nome);
          return (
            <Pressable
              key={cor.nome}
              onPress={() => marcar(cor.nome)}
              className={`flex-row items-center gap-4 p-4 rounded-2xl border ${
                encontrada ? "border-[#c3aefc]" : "border-[#9a91b3]/70"
              }`}
            >
              <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: cor.hex }} />
              <Text className={`text-lg flex-1 ${textoAtividades}`}>{cor.nome}</Text>
              <Text className="text-xl">{encontrada ? "✅" : ""}</Text>
            </Pressable>
          );
        })}
      </View>

      {concluido && (
        <Text className={`text-center mt-6 ${textoSecundarioAtividades}`}>
          Muito bem! Você voltou ao momento presente.
        </Text>
      )}
    </TelaAtividade>
  );
}