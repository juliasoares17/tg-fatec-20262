import { useEffect } from "react";
import { View } from "react-native";
import {
  Fit,
  RiveView,
  useRiveColor,
  useRiveFile,
  useRiveNumber,
  useViewModelInstance,
} from "@rive-app/react-native";

import { COR_PADRAO, CORES_PET, IdCor } from "@/constants/coresPet";

export type Expressao = "paz" | "sono" | "feliz" | "carinho";

// Os números que a State Machine "Expressoes" do pet.riv espera.
const NUMERO_DA_EXPRESSAO: Record<Expressao, number> = { paz: 0, sono: 1, feliz: 2, carinho: 3 };

type Props = { cor: IdCor; expressao?: Expressao; tamanho?: number };

// Mostra o pet animado do Rive, com a cor e a expressão recebidas.
export function PetDesenho({ cor, expressao = "paz", tamanho = 160 }: Props) {
  const { riveFile } = useRiveFile(require("../../../assets/rive/pet.riv"));
  const { instance } = useViewModelInstance(riveFile, { async: true });

  const { setValue: setCorCorpo } = useRiveColor("corCorpo", instance);
  const { setValue: setCorDetalhe } = useRiveColor("corDetalhe", instance);
  const { setValue: setCorBochecha } = useRiveColor("corBochecha", instance);
  const { setValue: setExpressao } = useRiveNumber("expressao", instance);

  // Sempre que a cor ou a expressão mudam, avisa o Rive.
  useEffect(() => {
    if (!instance) return;
    const tons = CORES_PET[cor] ?? CORES_PET[COR_PADRAO];
    setCorCorpo(tons.corpo);
    setCorDetalhe(tons.detalhe);
    setCorBochecha(tons.bochecha);
    setExpressao(NUMERO_DA_EXPRESSAO[expressao]);
  }, [instance, cor, expressao]);

  // Enquanto o arquivo carrega, reserva o espaço para a tela não "pular".
  if (!riveFile || !instance) return <View style={{ width: tamanho, height: tamanho }} />;

  return <RiveView file={riveFile} dataBind={instance} fit={Fit.Contain} style={{ width: tamanho, height: tamanho }} />;
}