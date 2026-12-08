from types import SimpleNamespace
from fastapi.testclient import TestClient

import main
cliente = TestClient(main.app)

CONTEXTO = {"nome_mascote": "Pipoca"}

class ModeloSimulado:
    """Substitui uma cadeia do LangChain: devolve uma resposta pronta ou lança um erro, sem chamar a Groq."""

    def __init__(self, resposta=None, erro=None):
        self.resposta = resposta
        self.erro = erro

    def invoke(self, entrada):
        if self.erro:
            raise self.erro
        return self.resposta


def test_s01_saude_responde_200():
    resposta = cliente.get("/saude")
    assert resposta.status_code == 200
    assert resposta.json() == {"status": "ok"}


def test_s02_conversa_sem_mensagem_e_recusada():
    resposta = cliente.post("/conversa", json={"historico": [], "contexto": CONTEXTO})
    assert resposta.status_code == 422


def test_s03_memoria_com_telefone_e_descartada():
    assert main.filtrar_memoria("O telefone dela é 11 98765-4321.") is None


def test_s04_memoria_comum_e_mantida():
    memoria = "Adotou uma gatinha chamada Mel."
    assert main.filtrar_memoria(memoria) == memoria


def test_s05_saida_fora_do_formato_vira_resposta_em_texto(monkeypatch):
    # A cadeia estruturada falha, como se o modelo respondesse fora do formato...
    monkeypatch.setattr(main, "cadeia_estruturada", ModeloSimulado(erro=ValueError("formato inválido")))
    # ...e a cadeia de reserva devolve um texto simples.
    monkeypatch.setattr(main, "cadeia_texto", ModeloSimulado(resposta=SimpleNamespace(content="Oi! Que bom te ver.")))

    resposta = cliente.post("/conversa", json={"mensagem": "Oi!", "contexto": CONTEXTO})

    assert resposta.status_code == 200
    assert resposta.json() == {"resposta": "Oi! Que bom te ver.", "memoria": None}