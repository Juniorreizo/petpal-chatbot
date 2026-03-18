/**
 * PetPal — Proxy Seguro para Gemini API
 */

require('dotenv').config();
const fs        = require('fs');
const path      = require('path');
const express   = require('express');
const helmet    = require('helmet');
const cors      = require('cors');
const rateLimit = require('express-rate-limit');
const fetch     = require('node-fetch');

// ── Verificação da chave ──────────────────────────────────────────────
if (!process.env.GEMINI_API_KEY) {
  console.error('❌  GEMINI_API_KEY não encontrada no .env — encerrando.');
  process.exit(1);
}

const app  = express();
const PORT = process.env.PORT || 3000;
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || `http://localhost:${PORT}`;
const GEMINI_MODEL   = process.env.GEMINI_MODEL || 'gemini-3.1-pro-preview';
const GEMINI_URL     = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

// ── Pasta estática ────────────────────────────────────────────────────
const publicDir = fs.existsSync(path.join(__dirname, 'public'))
  ? path.join(__dirname, 'public')
  : __dirname;

// ── Helmet ────────────────────────────────────────────────────────────
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc:  ["'self'", "'unsafe-inline'"],
      styleSrc:   ["'self'", "'unsafe-inline'", "fonts.googleapis.com", "fonts.gstatic.com"],
      fontSrc:    ["'self'", "fonts.gstatic.com"],
      connectSrc: ["'self'"],
      imgSrc:     ["'self'", "data:"],
    }
  }
}));

// ── CORS ──────────────────────────────────────────────────────────────
app.use(cors({
  origin: ALLOWED_ORIGIN,
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type']
}));

app.use(express.json({ limit: '32kb' }));

// ── Rate limiting ─────────────────────────────────────────────────────
const generalLimiter = rateLimit({
  windowMs: 60 * 1000, max: 60,
  standardHeaders: true, legacyHeaders: false,
  message: { error: 'Muitas requisições. Aguarde um momento.' }
});
const chatLimiter = rateLimit({
  windowMs: 60 * 1000, max: 20,
  standardHeaders: true, legacyHeaders: false,
  message: { error: 'Limite de mensagens atingido. Aguarde um minuto.' }
});
app.use(generalLimiter);

// ── Estáticos ─────────────────────────────────────────────────────────
app.use(express.static(publicDir));

// ── Proxy Gemini ──────────────────────────────────────────────────────
app.post('/api/chat', chatLimiter, async (req, res) => {
  try {
    const { messages, systemPrompt } = req.body;

    if (!Array.isArray(messages) || messages.length === 0)
      return res.status(400).json({ error: 'Payload inválido.' });
    if (messages.length > 60)
      return res.status(400).json({ error: 'Histórico muito longo.' });

    const sanitized = messages.map(m => ({
      role: m.role === 'model' ? 'model' : 'user',
      parts: [{ text: String(m.parts?.[0]?.text || '').slice(0, 2000) }]
    }));

    const body = {
      system_instruction: systemPrompt
        ? { parts: [{ text: String(systemPrompt).slice(0, 8000) }] }
        : undefined,
      contents: sanitized,
      generationConfig: { temperature: 0.8, topK: 40, topP: 0.95, maxOutputTokens: 512 }
    };

    // Timeout via Promise.race (compatível com node-fetch v2 + Node 18+)
    const fetchPromise = fetch(`${GEMINI_URL}?key=${process.env.GEMINI_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('timeout')), 15000)
    );

    const geminiRes = await Promise.race([fetchPromise, timeoutPromise]);

    // ── Tratamento específico por status code ──────────────────────────
    if (!geminiRes.ok) {
      const errData = await geminiRes.json().catch(() => ({}));
      const msg = errData?.error?.message || '';
      console.error(`[Gemini Error] status=${geminiRes.status} msg=${msg}`);

      // 429 — cota ou rate limit
      if (geminiRes.status === 429) {
        // Tenta extrair o tempo de espera da mensagem da API
        const retryMatch = msg.match(/retry in ([\d.]+)s/i);
        const retrySecs  = retryMatch ? Math.ceil(parseFloat(retryMatch[1])) : 60;
        return res.status(429).json({
          error: `Limite de requisições atingido. Aguarde ${retrySecs} segundo${retrySecs !== 1 ? 's' : ''} e tente novamente.`,
          retryAfter: retrySecs
        });
      }

      // 401 / 403 — chave inválida
      if (geminiRes.status === 401 || geminiRes.status === 403) {
        return res.status(502).json({ error: 'API Key inválida ou sem permissão. Verifique o arquivo .env.' });
      }

      return res.status(502).json({ error: 'Erro ao chamar a IA. Tente novamente.' });
    }

    const data = await geminiRes.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return res.status(502).json({ error: 'Resposta vazia da IA.' });

    return res.json({ reply: text });

  } catch (err) {
    if (err.message === 'timeout')
      return res.status(504).json({ error: 'A IA demorou demais. Tente novamente.' });
    console.error('[Proxy Error]', err.message);
    return res.status(500).json({ error: 'Erro interno do servidor.' });
  }
});

// ── Fallback SPA ──────────────────────────────────────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

// ── Start com tratamento de porta ocupada ─────────────────────────────
const server = app.listen(PORT, () => {
  console.log(`\n🐾 PetPal Proxy rodando em http://localhost:${PORT}`);
  console.log(`🔒 Chave Gemini: protegida no servidor (nunca exposta ao browser)`);
  console.log(`✨ Modelo Gemini em uso: ${GEMINI_MODEL}`);
  console.log(`🌐 CORS permitido para: ${ALLOWED_ORIGIN}\n`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n❌  Porta ${PORT} já está em uso!`);
    console.error(`   Execute este comando para liberar a porta e reinicie:\n`);
    console.error(`   Windows:  npx kill-port ${PORT}`);
    console.error(`   Mac/Linux: lsof -ti:${PORT} | xargs kill\n`);
  } else {
    console.error('Erro no servidor:', err.message);
  }
  process.exit(1);
});