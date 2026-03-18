require('dotenv').config();
const fetch = require('node-fetch');

(async () => {
  try {
    const res = await fetch('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemPrompt: 'Teste para ver se responde sem emoji.',
        messages: [{ role: 'user', parts: [{ text: 'Qual é a melhor ração para um cachorro idoso?' }] }]
      })
    });
    const body = await res.text();
    console.log('status', res.status);
    console.log('body', body);
  } catch (err) {
    console.error('err', err);
  }
})();
