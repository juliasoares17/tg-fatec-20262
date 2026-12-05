import { createContext, ReactNode, useContext, useEffect, useRef } from "react";
import { Modal } from "react-native";

type Fechamento = { current: (() => void) | null };

// Guarda o "Fechar" da tela visível, para o botão voltar do Android fazer o mesmo.
const FechamentoContext = createContext<Fechamento | null>(null);

export function ModalAtividade({ visivel, children }: { visivel: boolean; children: ReactNode }) {
  const fechamento = useRef<(() => void) | null>(null);

  return (
    <Modal visible={visivel} animationType="slide" onRequestClose={() => fechamento.current?.()}>
      <FechamentoContext.Provider value={fechamento}>{children}</FechamentoContext.Provider>
    </Modal>
  );
}

// Usado pela TelaAtividade: registra o seu "Fechar" como ação do botão voltar.
export function useBotaoVoltar(onFechar: () => void) {
  const fechamento = useContext(FechamentoContext);
  useEffect(() => {
    if (fechamento) fechamento.current = onFechar;
  });
}