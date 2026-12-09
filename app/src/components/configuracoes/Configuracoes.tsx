import { useState } from "react";
import { Image, Switch, Pressable, ScrollView, Text, useWindowDimensions, View } from "react-native";

import { TelaAtividade } from "@/components/autocuidado/TelaAtividade";
import { PROPORCAO_DO_FUNDO, visualDoFundo } from "@/constants/fundos";
import { SOM_PADRAO } from "@/constants/sons";
import { useSomAmbiente } from "@/services/somAmbiente";
import { texto, textoSecundario, cartao, textoAtividades, textoSecundarioAtividades } from "@/constants/estilos";
import { ITENS } from "@/data/itens";
import { somarMinutos } from "@/utils/datas";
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
  const lembretesAtivos = usePreferencias((estado) => estado.lembretesAtivos);
  const horarioLembrete = usePreferencias((estado) => estado.horarioLembrete);
  const ativarLembretes = usePreferencias((estado) => estado.ativarLembretes);
  const desativarLembretes = usePreferencias((estado) => estado.desativarLembretes);
  const alterarHorarioLembrete = usePreferencias((estado) => estado.alterarHorarioLembrete);
  const [avisoLembrete, setAvisoLembrete] = useState("");

  // Liga ou desliga o lembrete. Se a permissão for negada, explica como permitir.
  async function alternarLembretes(ligar: boolean) {
    setAvisoLembrete("");
    if (!ligar) {
      await desativarLembretes();
      return;
    }
    const permitido = await ativarLembretes();
    if (!permitido) {
      setAvisoLembrete("Para receber lembretes, permita as notificações do app nas configurações do celular.");
    }
  }

  const [hora, minuto] = horarioLembrete.split(":");

  return (
    <TelaAtividade titulo="Configurações" onFechar={onFechar}>
      <ScrollView contentContainerStyle={{ gap: 12, paddingBottom: 20 }}>
        {/* FUNDO */}
        <Text className={`text-xl font-bold ${textoAtividades}`}>Fundo da tela inicial</Text>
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
                    borderColor: "#c3aefc",
                  }}
                />
                <Text className={`text-center text-xs ${emUso ? "font-bold text-white" : textoSecundarioAtividades}`}>
                  {desbloqueado ? "" : "🔒 "}
                  {item.nome}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
        <Text className={`text-xs ${textoSecundarioAtividades}`}>Os fundos com 🔒 podem ser comprados na Loja, no Início.</Text>

        {/* SOM AMBIENTE */}
        <Text className={`text-xl font-bold mt-4 ${textoAtividades}`}>Som ambiente</Text>
        <Text className={`text-xs ${textoSecundarioAtividades}`}>Toca durante o timer de foco e os exercícios de respiração.</Text>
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
                  <Text className="text-[#4f3e7a]">{tocandoPrevia ? "⏸ Parar" : "▶ Ouvir"}</Text>
                </Pressable>
              )}
            </View>
          );
        })}

        {/* LEMBRETE DIÁRIO (RF18) */}
        <Text className={`text-xl font-bold mt-4 ${textoAtividades}`}>Lembrete diário</Text>
        <View className={`${cartao} gap-3`}>
          <View className="flex-row items-center gap-3">
            <Text className={`flex-1 ${texto}`}>Receber um lembrete gentil todos os dias</Text>
            <Switch value={lembretesAtivos} onValueChange={alternarLembretes}   trackColor={{ false: "#a79ebe", true: "#9A86D6" }} thumbColor={lembretesAtivos ? "#4f3e7a" : "#FFFFFF"}/>
          </View>

          {/* O horário só aparece com o lembrete ligado: hora em passos de 1h, minutos em passos de 5. */}
          {lembretesAtivos && (
            <View className="flex-row items-center justify-center gap-2">
              <Pressable onPress={() => alterarHorarioLembrete(somarMinutos(horarioLembrete, -60))} className="px-3 py-1">
                <Text className="text-[#302057] text-xl">−</Text>
              </Pressable>
              <Text className={`text-3xl font-bold ${texto}`}>{hora}</Text>
              <Pressable onPress={() => alterarHorarioLembrete(somarMinutos(horarioLembrete, 60))} className="px-3 py-1">
                <Text className="text-[#302057] text-xl">+</Text>
              </Pressable>

              <Text className={`text-3xl font-bold ${texto}`}>:</Text>

              <Pressable onPress={() => alterarHorarioLembrete(somarMinutos(horarioLembrete, -5))} className="px-3 py-1">
                <Text className="text-[#302057] text-xl">−</Text>
              </Pressable>
              <Text className={`text-3xl font-bold ${texto}`}>{minuto}</Text>
              <Pressable onPress={() => alterarHorarioLembrete(somarMinutos(horarioLembrete, 5))} className="px-3 py-1">
                <Text className="text-[#302057] text-xl">+</Text>
              </Pressable>
            </View>
          )}

          {avisoLembrete ? <Text className="text-amber-600">{avisoLembrete}</Text> : null}
        </View>
      </ScrollView>
    </TelaAtividade>
  );
}