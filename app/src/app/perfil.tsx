import { useState } from "react";
import { Alert, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { ModalAtividade } from "@/components/autocuidado/ModalAtividade";
import { Configuracoes } from "@/components/configuracoes/Configuracoes";
import { useMemorias } from "@/store/memorias";
import { nivelDoTraco } from "@/utils/tracos";
import {calcularNivel,
  idadeEmDias,
  NOMES_TRACOS,
  Traco,
  usePet,
} from "@/store/pet";

const textoSecundario = "text-neutral-500 dark:text-neutral-400";
const campo = `border border-neutral-300 dark:border-neutral-600 rounded-lg p-3 `;

function Barra({ valor }: { valor: number }) {
  return (
    <View className="h-3 rounded-full bg-neutral-200 dark:bg-neutral-700 overflow-hidden">
      <View className="h-full bg-emerald-500" style={{ width: `${Math.round(valor * 100)}%` }} />
    </View>
  );
}

export default function Perfil() {
  const pet = usePet();
  const [configuracoesAbertas, setConfiguracoesAbertas] = useState(false);
  const memorias = useMemorias((estado) => estado.memorias);
  const removerMemoria = useMemorias((estado) => estado.remover);
  // Pede confirmação antes de apagar, para evitar exclusões por engano.
  function confirmarRemocao(id: string) {
    Alert.alert("Apagar memória", `${pet.nome} vai esquecer isso! Deseja continuar?`, [
      { text: "Cancelar", style: "cancel" },
      { text: "Apagar", style: "destructive", onPress: () => removerMemoria(id) },
    ]);
  }
  const { nivel, progresso } = calcularNivel(pet.vinculo);
  const aniversario = pet.criadoEm ? new Date(pet.criadoEm).toLocaleDateString("pt-BR", { day: "numeric", month: "long" }): "-";

  return (
    <>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 28 }}>
        <Pressable onPress={() => setConfiguracoesAbertas(true)} className="self-end px-3 py-2 rounded-full bg-neutral-100">
          <Text className="text-black">⚙️ Configurações</Text>
        </Pressable>
        {/* SOBRE */}
        <View className="gap-3">
          <Text className={`text-2xl font-bold text-black`}>Sobre</Text>

          <Text className={textoSecundario}>Nome do pet</Text>
          <TextInput value={pet.nome} onChangeText={pet.setNome} className={campo} />

          <Text className={textoSecundario}>Seu nome</Text>
          <TextInput
            value={pet.nomeUsuario}
            onChangeText={pet.setNomeUsuario}
            placeholder="Como o pet deve te chamar?"
            placeholderTextColor="#999"
            className={campo}
          />

          <Text>Idade: {idadeEmDias(pet.criadoEm)} dias</Text>
          <Text >Aniversário: {aniversario}</Text>
          <Text >💎 Diamantes: {pet.diamantes}</Text>

          <Text className={`mt-2 font-bold text-black `}>Vínculo: nível {nivel}</Text>
          <Barra valor={progresso} />
          {/* Provisório, para testes: mostra os pontos de vínculo */}
          <Text className={`text-xs ${textoSecundario}`}>
            {pet.vinculo} pontos ({pet.vinculo % 50}/50)
          </Text>
        </View>

        {/* PERSONALIDADE */}
        <View className="gap-3">
          <Text className={`text-2xl font-bold text-black `}>Personalidade</Text>
          {(Object.keys(NOMES_TRACOS) as Traco[]).map((traco) => {
            const { nivel, progresso } = nivelDoTraco(pet.tracos[traco]);
            return (
              <View key={traco} className="gap-1">
                <Text className="text-black">
                  {NOMES_TRACOS[traco]} — nível {nivel}
                </Text>
                <Barra valor={progresso} />
                <Text className={`text-xs ${textoSecundario}`}>
                  {Math.round(progresso * 100)}%
                </Text>
              </View>
            );
          })}
        </View>

        {/* MEMÓRIAS */}
        <View className="gap-3">
          <Text className="text-2xl font-bold">Memórias</Text>
          {memorias.length === 0 ? (
            <Text className={textoSecundario}>As memórias vão aparecer aqui depois das conversas.</Text>
          ) : (
            [...memorias].reverse().map((memoria) => (
              <View key={memoria.id} className="flex-row items-center gap-3 p-3 rounded-lg bg-neutral-100">
                <Text className="flex-1 text-black">{memoria.conteudo}</Text>
                <Pressable onPress={() => confirmarRemocao(memoria.id)}>
                  <Text className="text-red-500">Apagar</Text>
                </Pressable>
              </View>
            ))
          )}
        </View>

        {/* Botão provisório para testar a evolução */}
        <Pressable onPress={() => pet.registrarAtividade("reflexao")} className="p-3 rounded-lg bg-neutral-300">
          <Text className="text-center">Simular atividade (teste)</Text>
        </Pressable>
      </ScrollView>
      <ModalAtividade visivel={configuracoesAbertas}>
        <Configuracoes onFechar={() => setConfiguracoesAbertas(false)} />
      </ModalAtividade>
    </>
  );
}