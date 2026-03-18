# 🐾 PetPal Chatbot — Gemini AI (Seguro)

Este projeto é um **chatbot full-stack** que usa o **Google Gemini** por trás de um proxy seguro (backend Node.js/Express). O frontend envia mensagens para o servidor, que por sua vez chama a API da Gemini com a chave armazenada em ambiente.

---

## ✅ O que já está implementado (e seguro)

- 🔐 **Chave Gemini nunca exposta** ao navegador (fica no servidor)
- 🛡️ **Proteção contra spam** com rate limit (20 msgs/min por IP)
- 🧱 **CORS restrito** (apenas a origem definida em `.env` pode falar com o backend)
- 🕒 **Timeout** de 15s por chamada à Gemini
- 📦 **Limite de tamanho** (32kb de payload e 2000 caracteres por mensagem)
- 🪟 **Headers seguros** via `helmet`

---

## 🚀 Rodando localmente (passo a passo)

1. Clone o repositório:
   ```bash
   git clone https://github.com/Juniorreizo/petpal-chatbot.git
   cd petpal-chatbot
   ```

2. Instale dependências:
   ```bash
   npm install
   ```

3. Configure a chave Gemini em `.env` (já existe um .env de exemplo):
   ```env
   GEMINI_API_KEY=Sua_Chave_Aqui
   PORT=3000
   ALLOWED_ORIGIN=http://localhost:3000
   GEMINI_MODEL=gemini-flash-lite-latest
   ```

4. Inicie o servidor:
   ```bash
   npm start
   ```

5. Abra no navegador:
   **http://localhost:3000**

---

## 🧠 Modelo Gemini utilizado

O backend usa a variável `GEMINI_MODEL` para escolher qual modelo usar. O padrão é:

```env
GEMINI_MODEL=gemini-flash-lite-latest
```

Se você quiser testar outro modelo, basta trocar essa variável e reiniciar o servidor.

---

## 📦 Publicando no GitHub (já feito)

Este repositório já está configurado e publicado em:

https://github.com/Juniorreizo/petpal-chatbot

---

## 🌐 Deploy (importante)

Este projeto precisa de um **backend Node.js** rodando (o `server.js`). Isso significa que **GitHub Pages não é suficiente**, pois ele só hospeda sites estáticos.

### Opções de deploy recomendadas

- **Vercel** (Serverless Functions)
- **Railway**
- **Render**
- **Heroku**
- **Docker (qualquer provedor que execute containers)**

### Deploy com Docker (rápido)

1. Instale o Docker (https://www.docker.com/get-started).
2. Na pasta do projeto, rode:
   ```bash
   docker build -t petpal-chatbot .
   docker run -p 3000:3000 --env-file .env petpal-chatbot
   ```
3. Acesse: **http://localhost:3000**

> O arquivo `Dockerfile` já está incluso neste repositório.

---

## 🔧 Como ajustar o código e publicar

1. Faça as alterações necessárias (frontend em `index.html` ou backend em `server.js`).
2. Verifique se está funcionando localmente: `npm start`.
3. Commit + push:
   ```bash
   git add .
   git commit -m "Descrição da mudança"
   git push
   ```

---

Se quiser, posso ajudar a configurar um deploy completo (por exemplo: Vercel + variável de ambiente) para deixar o chat rodando em um URL público.
