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

app.post('/api/chat', (req, res) => {
  console.log('Received request:', req.body);

  try {
    const fetch = await import('node-fetch');
    const response = await fetch.default(OPENROUTER_ENDPOINT, {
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
    const reply = data.choices && data.choices[0]?.message?.content;
    res.json({ reply: reply || "I'm not sure how to respond to that." });
  } catch (error) {
    console.error('Error processing request:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
}); 