# Dockerfile para PetPal Chatbot
# O app precisa de um servidor Node.js (proxy) para esconder a chave Gemini.

FROM node:20-alpine

WORKDIR /app

# Copia package + lock antes pra aproveitar cache de layers
COPY package.json package-lock.json ./

RUN npm ci --no-audit --no-fund

# Copia o restante do código
COPY . .

# Usa porta configurada (padrão 3000)
EXPOSE 3000

CMD ["node", "server.js"]
