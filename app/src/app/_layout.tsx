import "../global.css";
import { Tabs } from "expo-router";
import { useEffect, useState } from "react";

import { ProcessoInicial } from "@/components/inicio/ProcessoInicial";
import { usePet } from "@/store/pet";
import { configurarNotificacoes } from "@/services/lembretes";

export default function Layout() {
  useEffect(() => {
    configurarNotificacoes();
  }, []);
  const configuracaoConcluida = usePet((estado) => estado.configuracaoConcluida);

  // Espera os dados salvos do pet carregarem antes de decidir qual tela mostrar,
  // para o processo inicial não "piscar" para quem já o concluiu.
  const [carregado, setCarregado] = useState(usePet.persist.hasHydrated());
  useEffect(() => {
    const pararDeEscutar = usePet.persist.onFinishHydration(() => setCarregado(true));
    setCarregado(usePet.persist.hasHydrated());
    return pararDeEscutar;
  }, []);

  if (!carregado) return null;
  if (!configuracaoConcluida) return <ProcessoInicial />;

  return (
    <Tabs>
      <Tabs.Screen name="index" options={{ title: "Início" }} />
      <Tabs.Screen name="autocuidado" options={{ title: "Autocuidado" }} />
      <Tabs.Screen name="conversa" options={{ title: "Conversa" }} />
      <Tabs.Screen name="perfil" options={{ title: "Perfil" }} />
    </Tabs>
  );
}