import "../global.css";
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ProcessoInicial } from "@/components/inicio/ProcessoInicial";
import { usePet } from "@/store/pet";
import { configurarNotificacoes } from "@/services/lembretes";
import { COR_DE_FUNDO } from "@/constants/estilos";


export default function Layout() {
  useEffect(() => {
    configurarNotificacoes();
  }, []);
  const configuracaoConcluida = usePet((estado) => estado.configuracaoConcluida);
  const insets = useSafeAreaInsets();
  const ESPACO_NO_TOPO = 22;
  const fundoComEspaco = { backgroundColor: COR_DE_FUNDO, paddingTop: insets.top + ESPACO_NO_TOPO };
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
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: COR_DE_FUNDO},
        tabBarActiveTintColor: "#4f3e7a",
        tabBarInactiveTintColor: "#9A91B3",
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Início",
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? "home" : "home-outline"} size={size} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="autocuidado"
        options={{
          title: "Autocuidado",
          sceneStyle: fundoComEspaco,
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? "leaf" : "leaf-outline"} size={size} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="conversa"
        options={{
          title: "Conversa",
          sceneStyle: fundoComEspaco,
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? "chatbubble-ellipses" : "chatbubble-ellipses-outline"} size={size} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{
          title: "Perfil",
          sceneStyle: fundoComEspaco,
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? "person" : "person-outline"} size={size} color={color as string} />
          ),
        }}
      />
    </Tabs>
  );
}