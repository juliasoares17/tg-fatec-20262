import os

# Os testes não usam a Groq - uma chave falsa basta para o servidor carregar.
os.environ.setdefault("GROQ_API_KEY", "chave-de-teste")