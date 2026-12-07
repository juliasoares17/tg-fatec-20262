import { Image, Pressable, ScrollView, Text, useWindowDimensions, View } from "react-native";

import { TelaAtividade } from "@/components/autocuidado/TelaAtividade";
import { PROPORCAO_DO_FUNDO, visualDoFundo } from "@/constants/fundos";
import { texto, textoSecundario } from "@/constants/estilos";
import { ITENS } from "@/data/itens";
import { estaDesbloqueado, useLoja } from "@/store/loja";
import { usePreferencias } from "@/store/preferencias";

const FUNDOS_DO_CATALOGO = ITENS.filter((item) => item.categoria === "fundo");

export function Configuracoes({ onFechar }: { onFechar: () => void }) {
  const { width: largura } = useWindowDimensions();
  const ladoDaMiniatura = (largura - 40) / 2.5;
  const fundoId = usePreferencias((estado) => estado.fundoId);
  const usarFundo = usePreferencias((estado) => estado.usarFundo);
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
      </ScrollView>
    </TelaAtividade>
  );
}