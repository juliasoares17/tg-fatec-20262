import { useState } from "react";
import { Pressable, ScrollView, Text } from "react-native";

import { cartao, texto, textoSecundario, textoSecundarioAtividades } from "@/constants/estilos";
import { ITENS } from "@/data/itens";
import { perguntasDoTema } from "@/data/perguntas";
import { estaDesbloqueado, useLoja } from "@/store/loja";
import { TelaAtividade } from "./TelaAtividade";

const PACOTES = ITENS.filter((item) => item.categoria === "tema-reflexao");

type Props = {
  aoEscolher: (perguntaId: string) => void;
  aoVoltar: () => void;
};

// Escolha livre da pergunta: primeiro o pacote, depois a pergunta.
export function EscolhaDePergunta({ aoEscolher, aoVoltar }: Props) {
  const [pacoteId, setPacoteId] = useState<string | null>(null);
  const desbloqueados = useLoja((estado) => estado.desbloqueados);

  // ---------- Perguntas do pacote escolhido ----------

  if (pacoteId) {
    const pacote = PACOTES.find((item) => item.id === pacoteId);

    return (
      <TelaAtividade titulo={pacote?.nome ?? "Perguntas"} onFechar={() => setPacoteId(null)}>
        <ScrollView contentContainerStyle={{ gap: 12 }}>
          <Text className={textoSecundarioAtividades}>Escolha a pergunta que vai guiar sua reflexão.</Text>
          {perguntasDoTema(pacoteId).map((pergunta) => (
            <Pressable key={pergunta.id} onPress={() => aoEscolher(pergunta.id)} className={cartao}>
              <Text className={texto}>{pergunta.texto}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </TelaAtividade>
    );
  }

  // ---------- Lista de pacotes ----------

  return (
    <TelaAtividade titulo="Escolha um pacote" onFechar={aoVoltar}>
      <ScrollView contentContainerStyle={{ gap: 12 }}>
        {PACOTES.map((pacote) => {
          const disponivel = estaDesbloqueado(pacote, desbloqueados);

          return (
            <Pressable
              key={pacote.id}
              onPress={() => disponivel && setPacoteId(pacote.id)}
              className={`${cartao} gap-1 ${disponivel ? "" : "opacity-50"}`}
            >
              <Text className={`text-lg font-bold ${texto}`}>
                {disponivel ? "" : "🔒 "}
                {pacote.nome}
              </Text>
              <Text className={textoSecundario}>
                {disponivel
                  ? `${perguntasDoTema(pacote.id).length} perguntas`
                  : `Disponível na loja por ${pacote.preco} 💎`}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </TelaAtividade>
  );
}