import { useAudioPlayer } from "expo-audio";
import { useEffect } from "react";

import { arquivoDoSom } from "@/constants/sons";

const VOLUME = 0.6;

// Toca o som ambiente escolhido, em loop, enquanto "tocando" for verdadeiro.
export function useSomAmbiente(somId: string, tocando: boolean) {
  const arquivo = arquivoDoSom(somId);
  const player = useAudioPlayer(arquivo);

  useEffect(() => {
    player.loop = true;
    player.volume = VOLUME;
    if (tocando && arquivo !== null) {
      player.play();
    } else {
      player.pause();
    }
  }, [player, tocando, arquivo]);
}