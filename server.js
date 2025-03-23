require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
const port = 5000;

app.use(cors());
app.use(express.json());

// Configure CORS to allow requests from your frontend
app.use(cors({
  origin: 'http://localhost:5173' // Ensure this matches your frontend's URL
}));

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions';
const MODEL = 'deepseek/deepseek-r1-zero:free';

async function fetchWithRetry(url, options, retries = 3, delay = 1000) {
  for (let i = 0; i < retries; i++) {
    try {
      const fetch = (await import('node-fetch')).default;
      const response = await fetch(url, options);
      if (response.ok) {
        return response;
      }
      console.log(`Attempt ${i + 1} failed: ${response.statusText}`);
    } catch (error) {
      console.log(`Attempt ${i + 1} failed: ${error.message}`);
    }
    await new Promise(res => setTimeout(res, delay));
  }
  throw new Error('All retry attempts failed');
}

app.post('/api/chat', async (req, res) => {
  console.log('Received request:', req.body);

  try {
    const response = await fetchWithRetry(OPENROUTER_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'HTTP-Referer': 'https://your-site-url.com', // Optional
        'X-Title': 'Your Site Name' // Optional
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "user", content: req.body.message }
        ]
      })
    });

    const data = await response.json();
    console.log('API Response:', JSON.stringify(data, null, 2)); // Log the full API response

    // Log the message object
    if (data.choices && data.choices[0]) {
      console.log('Message Object:', JSON.stringify(data.choices[0].message, null, 2));
    }

    // Extract the message content
    let reply = data.choices && data.choices[0]?.message?.content;

    if (reply) {
      reply = reply.replace(/\\boxed\{([^}]+)\}/g, '$1').replace(/\\text\{([^}]+)\}/g, '$1');
    }

    res.json({ reply: reply || "I'm not sure how to respond to that." });
  } catch (error) {
    console.error('Error processing request:', error);
    res.status(503).json({ error: 'Service Unavailable. Please try again later.' });
  }
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
}); 