import { useState } from "react";
import { KeyboardAvoidingView, Pressable, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PetDesenho } from "@/components/pet/PetDesenho";
import { CORES_PET, IdCor } from "@/constants/coresPet";
import { botaoPrincipal, texto, textoSecundario } from "@/constants/estilos";
import { falar, IdVoz, VOZES } from "@/services/voz";
import { usePet } from "@/store/pet";

const ETAPAS = ["boasVindas", "cor", "nome", "nomeUsuario", "voz"] as const;
const titulo = `text-2xl font-bold text-center ${texto}`;
const campo = "border border-neutral-300 rounded-lg p-3 text-lg text-black";

export function ProcessoInicial() {
  const insets = useSafeAreaInsets();

  // Começa com os valores atuais do pet (os padrões, na primeira abertura).
  const [inicial] = useState(() => usePet.getState());
  const [indice, setIndice] = useState(0);
  const [cor, setCor] = useState<IdCor>(inicial.cor);
  const [nome, setNome] = useState(inicial.configuracaoConcluida ? inicial.nome : "");
  const [nomeUsuario, setNomeUsuario] = useState(inicial.nomeUsuario);
  const [voz, setVoz] = useState<IdVoz>(inicial.voz);

  const etapa = ETAPAS[indice];
  const ultima = indice === ETAPAS.length - 1;
  const nomeDoPet = nome.trim();
  // O nome do pet é a única escolha obrigatória.
  const podeAvancar = etapa !== "nome" || nomeDoPet !== "";

  function avancar() {
    if (!podeAvancar) return;
    if (!ultima) {
      setIndice(indice + 1);
      return;
    }
    // Só salva no fim, tudo de uma vez.
    usePet.getState().concluirConfiguracao({
      cor,
      voz,
      nome: nomeDoPet,
      nomeUsuario: nomeUsuario.trim(),
    });
  }

  // Escolher uma voz já toca um exemplo dela.
  function escolherVoz(id: IdVoz) {
    setVoz(id);
    falar(`Oi! Sou ${nomeDoPet}. Eu falo assim!`, id);
  }

  return (
    <KeyboardAvoidingView
      behavior="padding"
      className="flex-1 bg-white px-6"
      style={{ paddingTop: insets.top + 24, paddingBottom: insets.bottom + 16 }}
    >
{/* Pontinhos que mostram em qual etapa o usuário está */}
      <View className="flex-row justify-center gap-2">
        {ETAPAS.map((item, posicao) => (
          <View
            key={item}
            className={`w-2 h-2 rounded-full ${posicao <= indice ? "bg-[#302057]" : "bg-neutral-300"}`}
          />
        ))}
      </View>

      {/* Pet e escolhas */}
      <View style={{ flex: 1, justifyContent: "center", gap: 24 }}>
        <View className="items-center">
          <PetDesenho cor={cor} />
        </View>

        <View className="gap-4">
          {etapa === "boasVindas" && (
            <>
              <Text className={titulo}>Olá!</Text>
              <Text className={`text-base text-center ${textoSecundario}`}>
                Vamos criar um pet para te acompanhar no autocuidado? São só alguns passos.
              </Text>
            </>
          )}

          {etapa === "cor" && (
            <>
              <Text className={titulo}>Escolha uma cor</Text>
              <View className="flex-row flex-wrap justify-center gap-3">
                {(Object.keys(CORES_PET) as IdCor[]).map((id) => {
                  const selecionada = id === cor;
                  return (
                    <Pressable key={id} onPress={() => setCor(id)} className="items-center gap-1 w-20">
                      <View
                        className={`w-12 h-12 rounded-full ${selecionada ? "border-4 border-emerald-500" : ""}`}
                        style={{ backgroundColor: CORES_PET[id].corpo }}
                      />
                      <Text className={selecionada ? "font-bold text-black" : textoSecundario}>
                        {CORES_PET[id].nome}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </>
          )}

          {etapa === "nome" && (
            <>
              <Text className={titulo}>Como seu pet vai se chamar?</Text>
              <TextInput
                value={nome}
                onChangeText={setNome}
                maxLength={20}
                placeholder="Escolha um nome legal!"
                placeholderTextColor="#999"
                className={campo}
              />
              <Text className={`text-center ${textoSecundario}`}>Você pode mudar depois, no Perfil.</Text>
            </>
          )}

          {etapa === "nomeUsuario" && (
            <>
              <Text className={titulo}>Como você prefere que {nomeDoPet} te chame?</Text>
              <TextInput
                value={nomeUsuario}
                onChangeText={setNomeUsuario}
                maxLength={30}
                placeholder="Seu nome ou apelido"
                placeholderTextColor="#999"
                className={campo}
              />
              <Text className={`text-center ${textoSecundario}`}>Opcional. Também dá para mudar depois, no Perfil.</Text>
            </>
          )}

          {etapa === "voz" && (
            <>
              <Text className={titulo}>Escolha a voz de {nomeDoPet}</Text>
              <Text className={`text-center ${textoSecundario}`}>Toque em uma opção para ouvir.</Text>
              {(Object.keys(VOZES) as IdVoz[]).map((id) => {
                const selecionada = id === voz;
                return (
                  <Pressable
                    key={id}
                    onPress={() => escolherVoz(id)}
                    className={`flex-row items-center gap-3 rounded-2xl p-4 border ${
                      selecionada ? "border-emerald-500 bg-emerald-50" : "border-neutral-300"
                    }`}
                  >
                    <Text className="text-2xl">🔊</Text>
                    <View className="flex-1">
                      <Text className={`font-bold ${texto}`}>{VOZES[id].nome}</Text>
                      <Text className={textoSecundario}>{VOZES[id].descricao}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </>
          )}
        </View>
      </View>

      {/* Botões */}
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 50 }}>
        {indice > 0 ? (
          <Pressable
            onPress={() => setIndice(indice - 1)}
            style={{ height: 48, justifyContent: "center", paddingHorizontal: 12 }}
          >
            <Text className="text-[#302057]" style={{ includeFontPadding: false }}>
              ‹ Voltar
            </Text>
          </Pressable>
        ) : (
          <View />
        )}
        <Pressable
          onPress={avancar}
          disabled={!podeAvancar}
          className={`rounded-full bg-[#302057] ${podeAvancar ? "" : "opacity-40"}`}
          style={{ height: 48, paddingHorizontal: 24, alignItems: "center", justifyContent: "center" }}
        >
          <Text className="text-white font-bold" style={{ includeFontPadding: false }}>
            {indice === 0 ? "Começar" : ultima ? "Concluir" : "Continuar"}
          </Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}