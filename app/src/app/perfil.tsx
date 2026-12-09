import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Alert, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { ModalAtividade } from "@/components/autocuidado/ModalAtividade";
import { Configuracoes } from "@/components/configuracoes/Configuracoes";
import { PetDesenho } from "@/components/pet/PetDesenho";
import { useMemorias } from "@/store/memorias";
import { nivelDoTraco } from "@/utils/tracos";
import { calcularNivel, idadeEmDias, NOMES_TRACOS, Traco, usePet } from "@/store/pet";
import { textoSecundario } from "@/constants/estilos";

const campo = `border border-neutral-300 dark:border-neutral-600 rounded-lg p-3 `;
const TAMANHO_DA_FOTO = 110;

function Barra({ valor }: { valor: number }) {
  return (
    <View className="h-3 rounded-full bg-neutral-200 dark:bg-neutral-700 overflow-hidden">
      <View className="h-full bg-[#c3aefc]" style={{ width: `${Math.round(valor * 100)}%` }} />
    </View>
  );
}

// Uma linha da carteirinha: o rótulo em lilás e o valor em roxo-escuro.
function DadoDaCarteirinha({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <Text className="text-sm text-[#2A2540]" numberOfLines={1}>
      <Text className="text-[#9A91B3]">{rotulo}: </Text>
      {valor}
    </Text>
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
  const aniversario = pet.criadoEm
    ? new Date(pet.criadoEm).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })
    : "-";
  const dias = idadeEmDias(pet.criadoEm);
  const idade = `${dias} ${dias === 1 ? "dia" : "dias"}`;

  return (
    <>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 28 }}>
        <View className="flex-row items-center justify-between">
          <Text className="text-3xl font-bold text-[#2A2540]">Perfil</Text>
          <Pressable onPress={() => setConfiguracoesAbertas(true)} className="px-3 py-2 rounded-full bg-neutral-100">
            <Text className="text-black">⚙️ Configurações</Text>
          </Pressable>
        </View>

        {/* CARTEIRINHA DO PET */}
        <View className="flex-row items-center gap-4 p-4 rounded-3xl bg-white/70 border-2 border-white">
          {/* "Foto 3x4": o pet com a cor escolhida */}
          <View
            className="items-center justify-center rounded-2xl bg-[#9a91b3] border-2 border-white"
            style={{ width: TAMANHO_DA_FOTO, height: TAMANHO_DA_FOTO }}
          >
            <PetDesenho cor={pet.cor} tamanho={TAMANHO_DA_FOTO - 10} />
          </View>

          {/* Dados; o espaço à direita deixa lugar para o selo de diamantes */}
          <View className="flex-1 gap-1 pr-12">
            <Text className="text-2xl font-bold text-[#2A2540]" numberOfLines={1}>
              {pet.nome}
            </Text>
            <DadoDaCarteirinha rotulo="Aniversário" valor={aniversario} />
            <DadoDaCarteirinha rotulo="Idade" valor={idade} />
            <DadoDaCarteirinha rotulo="Pessoa favorita" valor={pet.nomeUsuario || "-"} />
          </View>

          {/* Selo de diamantes no canto da carteirinha */}
          <View className="absolute top-3 right-3 flex-row items-center gap-1 px-2 py-1 rounded-full bg-[#4f3e7a]">
            <Text className="text-white text-xs font-bold">💎 {pet.diamantes}</Text>
          </View>
        </View>

        {/* NOMES (editáveis, RF08) */}
        <View className="gap-3">
          <Text className={`text-2xl font-bold text-black`}>Nomes</Text>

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
        </View>

        {/* VÍNCULO */}
        <View className="gap-2">
          <Text className={`text-2xl font-bold text-black`}>Vínculo: nível {nivel}</Text>
          <Barra valor={progresso} />
          {/* PROVISÓRIO: mostra os pontos de vínculo (sai na limpeza) */}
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
                <Text className={`text-xs ${textoSecundario}`}>{Math.round(progresso * 100)}%</Text>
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
              <View key={memoria.id} className="flex-row items-center gap-3 p-4 rounded-3xl bg-neutral-100">
                <Text className="flex-1 text-black">{memoria.conteudo}</Text>
                <Pressable
                  onPress={() => confirmarRemocao(memoria.id)}
                  accessibilityLabel="Apagar memória"
                  hitSlop={10}
                  className="p-1"
                >
                  <Ionicons name="trash-outline" size={20} color="#ef4444" />
                </Pressable>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      <ModalAtividade visivel={configuracoesAbertas}>
        <Configuracoes onFechar={() => setConfiguracoesAbertas(false)} />
      </ModalAtividade>
    </>
  );
}