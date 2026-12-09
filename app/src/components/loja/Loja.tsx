import { vibrarSucesso, vibrarToque } from "@/services/vibracao";
import { useState } from "react";
import { Alert, Pressable, ScrollView, Text, View, Image } from "react-native";

import { TelaAtividade } from "@/components/autocuidado/TelaAtividade";
import { botaoPrincipal, cartao, texto, textoAtividades, textoSecundario, textoSecundarioAtividades } from "@/constants/estilos";
import { visualDoFundo } from "@/constants/fundos";
import { CategoriaItem, Item, ITENS } from "@/data/itens";
import { estaDesbloqueado, useLoja } from "@/store/loja";
import { SOM_PADRAO } from "@/constants/sons";
import { useSomAmbiente } from "@/services/somAmbiente";
import { usePet } from "@/store/pet";

const NOMES_CATEGORIAS: Record<CategoriaItem, string> = {
  som: "Sons ambientes",
  fundo: "Fundos",
  "tema-reflexao": "Temas de reflexão",
  "tema-curiosidade": "Temas de curiosidade",
};

const AVISO_SEM_SALDO = "Ainda não há diamantes suficientes. Eles vêm das atividades de autocuidado.";

export function Loja({ onFechar }: { onFechar: () => void }) {
  const diamantes = usePet((estado) => estado.diamantes);
  const desbloqueados = useLoja((estado) => estado.desbloqueados);
  const comprar = useLoja((estado) => estado.comprar);
  const [aviso, setAviso] = useState("");
  const [previaId, setPreviaId] = useState<string | null>(null);
  useSomAmbiente(previaId ?? SOM_PADRAO, previaId !== null);

  // Só mostra as categorias que já têm itens no catálogo.
  const categorias = (Object.keys(NOMES_CATEGORIAS) as CategoriaItem[]).filter((categoria) =>
    ITENS.some((item) => item.categoria === categoria)
  );

  // Pede confirmação antes de gastar, para evitar compras por engano.
  function confirmarCompra(item: Item) {
    if (diamantes < item.preco) {
      setAviso(AVISO_SEM_SALDO);
      return;
    }
    Alert.alert("Comprar item", `Trocar ${item.preco} 💎 por "${item.nome}"?`, [
      { text: "Cancelar", style: "cancel" },
      { text: "Comprar", onPress: () => finalizarCompra(item) },
    ]);
  }

  function finalizarCompra(item: Item) {
    const resultado = comprar(item.id);
    if (resultado === "comprado") {
      vibrarSucesso();
      setAviso(`"${item.nome}" agora é seu! 🎉`);
    } else if (resultado === "saldoInsuficiente") {
      setAviso(AVISO_SEM_SALDO);
    }
  }

  return (
    <TelaAtividade titulo="Loja" onFechar={onFechar}>
      <Text className={`text-lg mb-2 ${textoSecundarioAtividades}`}>💎 {diamantes} diamantes</Text>
      {aviso ? <Text className="text-[#9a91b3] mb-2">{aviso}</Text> : null}

      <ScrollView contentContainerStyle={{ gap: 20, paddingBottom: 20 }}>
        {categorias.map((categoria) => (
          <View key={categoria} className="gap-2">
            <Text className={`text-xl font-bold ${textoAtividades}`}>{NOMES_CATEGORIAS[categoria]}</Text>

            {ITENS.filter((item) => item.categoria === categoria).map((item) => {
              const desbloqueado = estaDesbloqueado(item, desbloqueados);
              const temSaldo = diamantes >= item.preco;
              return (
                <View key={item.id} className={cartao} style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                  {item.categoria === "fundo" && (
                    <Image
                      source={visualDoFundo(item.id).imagem}
                      style={{ width: 48, height: 60, borderRadius: 8 }}
                    />
                  )}
                  <Text className={`flex-1 text-base ${texto}`} style={{ includeFontPadding: false }}>
                    {item.nome}
                  </Text>
                  {item.categoria === "som" && item.arquivo && (
                    <Pressable onPress={() => setPreviaId(previaId === item.id ? null : item.id)} className="px-2 py-1">
                      <Text className="text-[#4f3e7a]" style={{ includeFontPadding: false }}>
                        {previaId === item.id ? "⏸" : "▶"}
                      </Text>
                    </Pressable>
                  )}
                  {desbloqueado ? (
                    <Text className="text-[#4f3e7a] font-bold" style={{ includeFontPadding: false }}>
                      {item.preco === 0 ? "Grátis" : "✓ Seu"}
                    </Text>
                  ) : (
                    <Pressable
                      onPress={() => confirmarCompra(item)}
                      className={`rounded-full bg-[#4f3e7a] ${temSaldo ? "" : "opacity-40"}`}
                      style={{
                        height: 40,
                        paddingHorizontal: 16,
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 4,
                      }}
                    >
                      <Text
                        className="text-white font-bold"
                        style={{ fontSize: 15, lineHeight: 18, includeFontPadding: false, textAlignVertical: "center" }}
                      >
                        {item.preco}
                      </Text>
                      <Text style={{ fontSize: 14, lineHeight: 18, includeFontPadding: false, textAlignVertical: "center" }}>
                        💎
                      </Text>
                    </Pressable>
                  )}
                </View>
              );
            })}
          </View>
        ))}
      </ScrollView>
    </TelaAtividade>
  );
}