import React, { useState } from 'react';

const fetchChatResponse = async (message) => {
  try {
    const response = await fetch('http://localhost:5000/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message })
    });
    const data = await response.json();
    return data.reply;
  } catch (error) {
    console.error("Error fetching chat response:", error);
    return "Error fetching response.";
  }
};

function DeepSeekChatbot() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim()) return;

    setLoading(true);
    setMessages([...messages, { sender: 'user', text: input }]);

    try {
      const reply = await fetchChatResponse(input);
      setMessages((prevMessages) => [...prevMessages, { sender: 'bot', text: reply }]);
    } catch (error) {
      console.error('Error querying OpenRouter:', error);
    }

    setInput('');
    setLoading(false);
  };

  return (
    <div className="chatbot bg-gray-800 rounded-lg shadow-md p-6 w-full max-w-md mx-auto">
      <div className="chat-history overflow-y-auto max-h-64 mb-4">
        {messages.map((msg, index) => (
          <div key={index} className={`message ${msg.sender} mb-2`}>
            <span className={`block p-2 rounded-lg ${msg.sender === 'user' ? 'bg-blue-500 text-white' : 'bg-gray-700 text-white'}`}>
              {msg.text}
            </span>
          </div>
        ))}
      </div>
      <div className="flex items-center">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask me anything..."
          className="flex-grow p-2 rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          onClick={handleSend}
          className="ml-2 bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-600 transition-transform transform hover:scale-105"
          disabled={loading}
        >
          {loading ? "Thinking..." : "Send"}
        </button>
      </div>
    </div>
  );
}

export default DeepSeekChatbot; 