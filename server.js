require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Configure CORS to allow requests from your frontend
app.use(cors({
  origin: 'http://localhost:5173' // Ensure this matches your frontend's URL
}));

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions';
const MODEL = 'deepseek/deepseek-r1-zero:free';

// Load the system message from a file
const systemMessagePath = path.join(__dirname, 'prompts', 'systemMessage.txt');
let systemMessage = '';

try {
  systemMessage = fs.readFileSync(systemMessagePath, 'utf8');
  console.log('System message loaded:', systemMessage);
} catch (error) {
  console.error('Error loading system message:', error);
}

app.post('/api/chat', async (req, res) => {
  console.log('Received request:', req.body);

  const isSystemMessage = req.body.message === 'system';
  const messages = isSystemMessage
    ? [{ role: "system", content: systemMessage }]
    : [
        { role: "system", content: systemMessage },
        { role: "user", content: req.body.message }
      ];

  console.log('Sending messages:', JSON.stringify(messages, null, 2)); // Log the messages being sent

  // Log the system message specifically
  if (isSystemMessage) {
    console.log('System message being sent:', systemMessage);
  }

  try {
    const fetch = (await import('node-fetch')).default;
    const response = await fetch(OPENROUTER_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'HTTP-Referer': 'https://your-site-url.com', // Optional
        'X-Title': 'Your Site Name' // Optional
      },
      body: JSON.stringify({
        model: MODEL,
        messages: messages
      })
    });

    const data = await response.json();
    console.log('API Response:', JSON.stringify(data, null, 2)); // Log the full API response

    if (data.choices && data.choices[0]) {
      console.log('Message Object:', JSON.stringify(data.choices[0].message, null, 2));
    }

    if (isSystemMessage) {
      // Do not send the AI's response to the system message back to the client
      res.json({ reply: "System message processed." });
    } else {
      let reply = data.choices && data.choices[0]?.message?.content;

      if (reply) {
        reply = reply.replace(/\\boxed\{([^}]+)\}/g, '$1').replace(/\\text\{([^}]+)\}/g, '$1');
      }

      res.json({ reply: reply || "I'm not sure how to respond to that." });
    }
  } catch (error) {
    console.error('Error processing request:', error);
    res.status(503).json({ error: 'Service Unavailable. Please try again later.' });
  }
});

app.get('/api/example', (req, res) => {
  res.status(200).json({ key: 'value' });
});

app.get('/api/error', (req, res) => {
  res.status(500).json({ error: 'This is a simulated error.' });
});

app.post('/api/data', (req, res) => {
  const newData = req.body;
  res.status(201).json(newData);
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});

module.exports = app; // Export the app for testing