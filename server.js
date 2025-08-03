// Simple proxy server to keep your OpenAI API key secret.
//
// This server exposes a POST endpoint at `/api/chatgpt` that forwards
// requests to OpenAI's Chat Completion API. The API key is read from
// an environment variable (OPENAI_API_KEY), so it never appears in
// client‑side code. To use this server:
// 1. Install dependencies: npm install express
// 2. Set your OpenAI API key in a .env file or environment variable.
//    For example, create a file named `.env` with the line:
//      OPENAI_API_KEY=sk-...
// 3. Start the server: node server.js
// 4. Update your front‑end code to send requests to `/api/chatgpt`.

const express = require('express');

// Check that the API key exists
if (!process.env.OPENAI_API_KEY) {
  console.warn(
    'Warning: OPENAI_API_KEY is not set. Set it in your environment (e.g. via .env) before starting the server.'
  );
}

const app = express();
app.use(express.json());

// Proxy endpoint
app.post('/api/chatgpt', async (req, res) => {
  const { messages, model = 'gpt-3.5-turbo', temperature = 0.7, max_tokens = 500 } = req.body;
  if (!Array.isArray(messages)) {
    return res.status(400).json({ error: 'Messages array is required' });
  }
  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + process.env.OPENAI_API_KEY
      },
      body: JSON.stringify({ model, messages, temperature, max_tokens })
    });
    if (!response.ok) {
      const text = await response.text();
      return res.status(response.status).send(text);
    }
    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error('Error forwarding request to OpenAI:', error);
    res.status(500).json({ error: 'Error calling OpenAI API' });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Proxy server listening on port ${port}`);
});