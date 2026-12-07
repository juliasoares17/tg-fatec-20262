import { useState } from "react";
import { Image, Pressable, ScrollView, Text, useWindowDimensions, View } from "react-native";

import { TelaAtividade } from "@/components/autocuidado/TelaAtividade";
import { PROPORCAO_DO_FUNDO, visualDoFundo } from "@/constants/fundos";
import { SOM_PADRAO } from "@/constants/sons";
import { useSomAmbiente } from "@/services/somAmbiente";
import { texto, textoSecundario, cartao } from "@/constants/estilos";
import { ITENS } from "@/data/itens";
import { estaDesbloqueado, useLoja } from "@/store/loja";
import { usePreferencias } from "@/store/preferencias";

const FUNDOS_DO_CATALOGO = ITENS.filter((item) => item.categoria === "fundo");
const SONS_DO_CATALOGO = ITENS.filter((item) => item.categoria === "som");

export function Configuracoes({ onFechar }: { onFechar: () => void }) {
  const { width: largura } = useWindowDimensions();
  const ladoDaMiniatura = (largura - 40) / 2.5;
  const fundoId = usePreferencias((estado) => estado.fundoId);
  const usarFundo = usePreferencias((estado) => estado.usarFundo);
  const somAmbienteId = usePreferencias((estado) => estado.somAmbienteId);
  const usarSom = usePreferencias((estado) => estado.usarSom);
  // Som que está tocando como prévia (ou null, se nenhum).
  const [previaId, setPreviaId] = useState<string | null>(null);
  useSomAmbiente(previaId ?? SOM_PADRAO, previaId !== null);
  const desbloqueados = useLoja((estado) => estado.desbloqueados);

  return (
    <TelaAtividade titulo="Configurações" onFechar={onFechar}>
      <ScrollView contentContainerStyle={{ gap: 12, paddingBottom: 20 }}>
        <Text className={`text-xl font-bold ${texto}`}>Fundo da tela inicial</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
          {FUNDOS_DO_CATALOGO.map((item) => {
            const desbloqueado = estaDesbloqueado(item, desbloqueados);
            const emUso = item.id === fundoId;
            return (
              <Pressable
                key={item.id}
                onPress={() => desbloqueado && usarFundo(item.id)}
                style={{ width: ladoDaMiniatura }}
                className={`items-center gap-1 ${desbloqueado ? "" : "opacity-50"}`}
              >
                <Image
                  source={visualDoFundo(item.id).imagem}
                  style={{
                    width: ladoDaMiniatura,
                    height: ladoDaMiniatura / PROPORCAO_DO_FUNDO,
                    borderRadius: 12,
                    borderWidth: emUso ? 4 : 0,
                    borderColor: "#10b981",
                  }}
                />
                <Text className={`text-center text-xs ${emUso ? "font-bold text-black" : textoSecundario}`}>
                  {desbloqueado ? "" : "🔒 "}
                  {item.nome}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
        <Text className={`text-xs ${textoSecundario}`}>Os fundos com 🔒 podem ser comprados na Loja, no Início.</Text>
        <Text className={`text-xl font-bold mt-4 ${texto}`}>Som ambiente</Text>
        <Text className={`text-xs ${textoSecundario}`}>Toca durante o timer de foco e os exercícios de respiração.</Text>
        {SONS_DO_CATALOGO.map((item) => {
          const desbloqueado = estaDesbloqueado(item, desbloqueados);
          const emUso = item.id === somAmbienteId;
          const tocandoPrevia = previaId === item.id;
          return (
            <View key={item.id} className={`${cartao} flex-row items-center gap-3 ${desbloqueado ? "" : "opacity-50"}`}>
              <Pressable className="flex-1" onPress={() => desbloqueado && usarSom(item.id)}>
                <Text className={emUso ? "font-bold text-black" : texto}>
                  {desbloqueado ? "" : "🔒 "}
                  {item.nome}
                  {emUso ? "  ✓" : ""}
                </Text>
              </Pressable>
              {item.arquivo && (
                <Pressable onPress={() => setPreviaId(tocandoPrevia ? null : item.id)} className="px-3 py-1">
                  <Text className="text-emerald-600">{tocandoPrevia ? "⏸ Parar" : "▶ Ouvir"}</Text>
                </Pressable>
              )}
            </View>
          );
        })}
      </ScrollView>
    </TelaAtividade>
  );
}