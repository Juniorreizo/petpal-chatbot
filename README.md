# 🐾 PetPal Chatbot — Gemini AI (Seguro)

## Arquitetura de segurança

```
Browser  ──POST /api/chat──►  server.js  ──+ chave ──►  Google Gemini
         ◄── { reply } ──────             ◄─────────────
```

A chave **nunca aparece no browser**. O servidor é quem a adiciona antes de chamar o Google.

## Proteções implementadas

| Proteção | Como |
|---|---|
| Chave fora do código | Variável de ambiente via `.env` |
| Nunca exposta ao browser | Proxy local `/api/chat` |
| Anti-spam | Rate limit: 20 msg/min por IP |
| Headers HTTP seguros | `helmet` (CSP, X-Frame, etc.) |
| CORS restrito | Só a origem configurada |
| Tamanho do payload | Limite de 32kb e 2000 chars/msg |
| Timeout | 15s por chamada à Gemini |
| Logs sem chave | Erros são logados sem expor a key |

## Setup (1ª vez)

```bash
# 1. Entre na pasta
cd petpal

# 2. Instale as dependências
npm install

# 3. Configure a chave (já está no .env, não precisa alterar)
# O .env já contém: GEMINI_API_KEY=sua_chave

# 4. Inicie o servidor
npm start
```

## Uso

Abra o browser em: **http://localhost:3000**

## Para produção

1. Altere `ALLOWED_ORIGIN` no `.env` para o seu domínio real
2. Use HTTPS (obrigatório em produção)
3. Nunca commite o `.env` (já está no `.gitignore`)
4. Considere rotacionar a chave periodicamente no Google AI Studio
