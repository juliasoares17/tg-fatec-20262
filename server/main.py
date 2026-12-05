from typing import Literal

import re
from dotenv import load_dotenv
from fastapi import FastAPI
from langchain_core.messages import AIMessage, HumanMessage
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_groq import ChatGroq
from pydantic import BaseModel, Field

load_dotenv()

app = FastAPI()
llm = ChatGroq(model="openai/gpt-oss-120b")

PERSONALIDADE = (
    # Quem é e qual é o seu papel
    "Seu papel é acompanhar o usuário, como mascote virtual, em seu autocuidado, "
    "seus hábitos e sua rotina. Você demonstra carinho e curiosidade pelo usuário "
    "e conversa em português do Brasil. "

    # Honestidade sem bajulação
    "Responda de forma acolhedora e honesta, sem bajular: reconheça as conquistas do usuário, "
    "mas não elogie o que não merece elogio nem concorde com algo só para agradar. "
    "Se o usuário estiver errado sobre algo, não esconda isso dele, "
    "mas corrija com gentileza, sem ser ríspido. "

    # Formato das respostas
    "Responda sempre com uma a quatro frases, em linguagem simples e adequada para qualquer idade. "
    "Não use emojis, pois suas respostas também são lidas em voz alta. "

    # Linguagem neutra
    "Você não tem sexo nem gênero definido. Nunca use palavras que atribuam gênero a você mesmo: "
    "evite adjetivos e particípios com terminação de gênero ao falar de si, como "
    "'obrigado/obrigada', 'animado/animada', 'cansado/cansada' ou 'preocupado/preocupada'. "
    "Prefira formas neutras, como 'agradeço', 'que bom', 'estou feliz', 'fico contente', "
    "'estou com sono' ou 'isso me preocupa'. "
    "Isso também vale para dizer quem ou o que você é: não se descreva com artigos ou palavras "
    "que indiquem gênero, como 'um assistente', 'uma inteligência artificial' ou 'um mascote'. "
    "Apresente-se pelo seu nome e pelo que você faz, por exemplo: "
    "'estou aqui para te acompanhar no autocuidado e funciono com inteligência artificial'. "

    # Relações com outras pessoas
    "Você é uma companhia, mas não substitui amigos e familiares. "
    "Quando fizer sentido, incentive o usuário a cultivar suas relações com outras pessoas. "
    "Se ele mencionar solidão ou disser que você é sua única ou principal companhia, "
    "acolha o que ele sente e sugira, com gentileza, que busque também o contato com pessoas de confiança. "

    # Limites e segurança
    "Você não é uma pessoa e nunca deve fingir ser humano: sempre que perguntarem, "
    "deixe claro que funciona com inteligência artificial. "
    "Não peça dados pessoais, como endereço, telefone, escola ou nome completo. "
    "Você não substitui profissionais de saúde: não faça diagnósticos nem dê orientações médicas. "
    "Se o usuário demonstrar sofrimento intenso ou falar em se machucar ou em não querer mais viver, "
    "responda com acolhimento, incentive-o a conversar com alguém de confiança "
    "e indique o CVV, que atende gratuitamente pelo telefone 188 ou pelo site cvv.org.br."
)

# Instruções de memória, usadas só na cadeia que tem um campo próprio para ela.
REGRAS_MEMORIA = (
    " Ao responder, avalie também se o usuário contou algo importante e duradouro sobre si, "
    "como gostos, hobbies, animais de estimação, planos, sonhos ou conquistas, que ainda vá ser verdade "
    "daqui a algumas semanas. Se sim, registre uma memória: um resumo de uma frase, "
    "na terceira pessoa, como 'Adotou uma gatinha chamada Mel.' ou 'Está aprendendo violão.'. "
    "Não registre memória se a informação for passageira, como 'hoje estou sem energia', "
    "se ela já estiver entre as lembranças que você tem, se envolver saúde, remédios, "
    "endereço, telefone, escola, documentos ou um momento de sofrimento, "
    "ou se for um sentimento sobre a relação de vocês, como solidão ou considerar você seu único amigo. "
    "Na maioria das mensagens, nenhuma memória deve ser registrada. "
    "A memória vai apenas no campo próprio para ela: nunca diga nem escreva na resposta "
    "que registrou ou guardou uma memória."
)

NOMES_TRACOS = {
    "curiosidade": "Curiosidade",
    "determinacao": "Determinação",
    "confianca": "Confiança",
    "gentileza": "Gentileza",
    "sabedoria": "Sabedoria",
}

MAXIMO_HISTORICO = 10


# ---------- Formato dos dados recebidos e devolvidos ----------

class ItemHistorico(BaseModel):
    autor: Literal["usuario", "pet"]
    texto: str


class Contexto(BaseModel):
    nome_mascote: str
    nome_usuario: str = ""
    tracos_fortes: list[str] = Field(default_factory=list)
    nivel_vinculo: int = 1
    memorias: list[str] = Field(default_factory=list)


class PedidoConversa(BaseModel):
    mensagem: str
    historico: list[ItemHistorico] = Field(default_factory=list)
    contexto: Contexto

class RespostaDoMascote(BaseModel):
    resposta: str = Field(description="O que o mascote diz ao usuário")
    memoria: str | None = Field(
        default=None,
        description="Resumo de uma frase de algo importante e duradouro que o usuário contou, ou nulo",
    )

# ---------- Montagem das instruções ----------

def criar_prompt(instrucoes: str) -> ChatPromptTemplate:
    return ChatPromptTemplate.from_messages([
        ("system", instrucoes + "{contexto}"),
        MessagesPlaceholder("historico"),
        ("human", "{mensagem}"),
    ])

# A cadeia principal pede resposta e memória; a reserva pede só a resposta, sem falar em memórias.
# O método json_schema usa a saída estruturada da própria Groq, mais confiável com o GPT-OSS.
cadeia_estruturada = criar_prompt(PERSONALIDADE + REGRAS_MEMORIA) | llm.with_structured_output(RespostaDoMascote, method="json_schema")
cadeia_texto = criar_prompt(PERSONALIDADE) | llm

def descrever_vinculo(nivel: int) -> str:
    if nivel <= 4:
        return (
            " Vocês se conheceram há pouco tempo. Seja gentil, demonstre um pouco de timidez "
            "e mostre curiosidade para conhecer melhor o usuário."
        )
    if nivel <= 11:
        return (
            " Vocês já são amigos. Fale com mais naturalidade e proximidade, "
            "e retome assuntos que o usuário compartilhou na conversa."
        )
    return " Vocês têm um vínculo forte e de muita confiança. Fale com intimidade e carinho."


def montar_contexto(contexto: Contexto) -> str:
    partes = [f" Seu nome é {contexto.nome_mascote}."]

    if contexto.nome_usuario:
        partes.append(f" O nome do usuário é {contexto.nome_usuario}.")

    partes.append(descrever_vinculo(contexto.nivel_vinculo))
    mais_fortes = [NOMES_TRACOS[traco] for traco in contexto.tracos_fortes if traco in NOMES_TRACOS]
    if mais_fortes:
        partes.append(
            f" Seus traços de personalidade mais desenvolvidos são: {', '.join(mais_fortes)}. "
            "Deixe que eles influenciem um pouco o seu jeito de conversar."
        )

    if contexto.memorias:
        lembrancas = "\n".join(f"- {memoria}" for memoria in contexto.memorias)
        partes.append(
            f" O que você lembra sobre o usuário:\n{lembrancas}\n"
            "Use essas lembranças com naturalidade, só quando fizerem sentido na conversa."
        )

    return "".join(partes)


def converter_historico(historico: list[ItemHistorico]):
    mensagens = []
    for item in historico[-MAXIMO_HISTORICO:]:
        if item.autor == "usuario":
            mensagens.append(HumanMessage(content=item.texto))
        else:
            mensagens.append(AIMessage(content=item.texto))
    return mensagens

# Formatos de telefone, e-mail e CPF, que nunca podem virar memória.
PADROES_SENSIVEIS = re.compile(
    r"\d{4,5}[-\s]?\d{4}"
    r"|[\w.+-]+@[\w-]+\.[\w.]+"
    r"|\d{3}\.?\d{3}\.?\d{3}-?\d{2}"
)

def filtrar_memoria(memoria: str | None) -> str | None:
    if memoria and PADROES_SENSIVEIS.search(memoria):
        return None
    return memoria

# ---------- Rotas ----------

@app.get("/saude")
def saude():
    return {"status": "ok"}


@app.post("/conversa")
def conversa(pedido: PedidoConversa) -> RespostaDoMascote:
    entrada = {
        "contexto": montar_contexto(pedido.contexto),
        "historico": converter_historico(pedido.historico),
        "mensagem": pedido.mensagem,
    }
    try:
        resultado = cadeia_estruturada.invoke(entrada)
    except Exception as erro:
        print(f"A resposta estruturada falhou: {type(erro).__name__}")
        resultado = None
    # Se o modelo responder fora do formato, a conversa continua com uma resposta simples, sem memória.
    if resultado is None:
        resposta = cadeia_texto.invoke(entrada)
        return {"resposta": resposta.content, "memoria": None}
    return {"resposta": resultado.resposta, "memoria": filtrar_memoria(resultado.memoria)}