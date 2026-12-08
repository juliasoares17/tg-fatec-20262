import { beforeEach, describe, expect, test } from "@jest/globals";
import { TEMAS_DE_REFLEXAO } from "@/data/itens";
import { useAtividades } from "@/store/atividades";
import { useLoja } from "@/store/loja";
import { useMetas } from "@/store/metas";
import { calcularNivel, usePet } from "@/store/pet";
import { dataLocal, UM_DIA_EM_MS } from "@/utils/datas";
import { nivelDoTraco } from "@/utils/tracos";

// Antes de cada teste, as stores voltam ao estado inicial, para um teste não influenciar o outro.
beforeEach(() => {
  usePet.setState(usePet.getInitialState(), true);
  useAtividades.setState(useAtividades.getInitialState(), true);
  useLoja.setState(useLoja.getInitialState(), true);
  useMetas.setState(useMetas.getInitialState(), true);
});

describe("Tabela 13: testes unitários do Módulo Aplicativo", () => {
  test("T01 - dataLocal às 22h do dia 22/11/2026, no horário de Brasília", () => {
    // 22h em Brasília já é dia 23 em UTC: o resultado precisa seguir o fuso do celular.
    const momento = new Date("2026-11-22T22:00:00-03:00");
    expect(dataLocal(momento)).toBe("2026-11-22");
  });

  test("T02 - nivelDoTraco com 0 pontos", () => {
    const { nivel, progresso } = nivelDoTraco(0);
    expect(nivel).toBe(1);
    expect(Math.round(progresso * 100)).toBe(0);
  });

  test("T03 - nivelDoTraco com 63 pontos", () => {
    // 20 pontos para o nível 2 e 30 para o nível 3; sobram 13 dos 40 do nível seguinte (32,5%).
    const { nivel, progresso } = nivelDoTraco(63);
    expect(nivel).toBe(3);
    expect(Math.round(progresso * 100)).toBe(33);
  });

  test("T04 - Nível de vínculo com 0 e com 50 pontos", () => {
    expect(calcularNivel(0).nivel).toBe(1);
    expect(calcularNivel(50).nivel).toBe(2);
  });

  test("T05 - registrarAtividade de uma reflexão", () => {
    usePet.getState().registrarAtividade("reflexao");
    const pet = usePet.getState();
    expect(pet.vinculo).toBe(5);
    expect(pet.diamantes).toBe(10);
    expect(pet.tracos.sabedoria).toBe(3);
  });

  test("T06 - Segunda conversa no mesmo dia", () => {
    usePet.getState().registrarAtividade("conversa");
    usePet.getState().registrarAtividade("conversa");
    // As duas ficam no histórico, mas só a primeira dá recompensa.
    expect(useAtividades.getState().registros).toHaveLength(2);
    expect(usePet.getState().vinculo).toBe(1);
  });

  test("T07 - Atividade com o relógio atrasado", () => {
    // A última atividade está "no futuro": o relógio do celular voltou no tempo.
    usePet.setState({ ultimaAtividadeEm: new Date(Date.now() + UM_DIA_EM_MS).toISOString() });
    usePet.getState().registrarAtividade("meta");
    expect(useAtividades.getState().registros).toHaveLength(1);
    expect(usePet.getState().vinculo).toBe(0);
    expect(usePet.getState().diamantes).toBe(0);
  });

  test("T08 - Compra de item com saldo insuficiente", () => {
    usePet.setState({ diamantes: 10 }); // o pacote Gratidão custa 40
    const resultado = useLoja.getState().comprar(TEMAS_DE_REFLEXAO.gratidao);
    expect(resultado).toBe("saldoInsuficiente");
    expect(usePet.getState().diamantes).toBe(10);
    expect(useLoja.getState().desbloqueados).toHaveLength(0);
  });

  test("T09 - Meta concluída no dia anterior", () => {
    const ontem = new Date(Date.now() - UM_DIA_EM_MS).toISOString();
    useMetas.setState({ metas: [{ id: "meta-teste", titulo: "Beber água", concluidaEm: ontem }] });
    // Concluída ontem: hoje ela pode ser concluída de novo.
    expect(useMetas.getState().concluirMeta("meta-teste")).toBe(true);
  });
});