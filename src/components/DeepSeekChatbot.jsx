import React, { useState, useRef, useEffect } from 'react';
import { FaRobot } from 'react-icons/fa';

const fetchChatResponse = async (message) => {
  try {
    const response = await fetch('http://localhost:5000/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message })
    });

    if (!response.ok) {
      throw new Error(`Server error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log('Client Received:', data);

    let cleanedReply = data.reply
      .replace(/\\boxed\{([^}]*)\}/g, '$1') // Extract content from boxed, even if empty
      .replace(/\\text\{([^}]+)\}/g, '$1')
      .replace(/\\n/g, ' ') // Replace newline characters with spaces
      .replace(/\s+/g, ' ') // Replace multiple spaces with a single space
      .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '$1/$2') // Convert fractions
      .replace(/\\sqrt\{([^}]+)\}/g, 'sqrt($1)') // Convert square roots
      .replace(/\$\$/g, '') // Remove LaTeX math delimiters
      .replace(/\$/g, '') // Remove single dollar signs
      .trim(); // Trim leading and trailing spaces

    if (!cleanedReply) {
      // If the cleaned reply is empty, use the reasoning or other content
      cleanedReply = data.choices[0]?.message?.reasoning || "No content available.";
    }

    if (cleanedReply.startsWith('"') && cleanedReply.endsWith('"')) {
      cleanedReply = cleanedReply.slice(1, -1);
    }
    return cleanedReply;
  } catch (error) {
    console.error("Error fetching chat response:", error);
    return "Error fetching response.";
  }
};

function DeepSeekChatbot() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatHistoryRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  const handleSend = async () => {
    if (!input.trim()) return;

    setLoading(true);
    setMessages([...messages, { sender: 'user', text: input }]);

    try {
      const reply = await fetchChatResponse(input);
      console.log('Reply:', reply);
      setMessages((prevMessages) => [...prevMessages, { sender: 'bot', text: reply }]);
    } catch (error) {
      console.error('Error querying OpenRouter:', error);
      setMessages((prevMessages) => [...prevMessages, { sender: 'bot', text: "Error fetching response." }]);
    }

    setInput('');
    setLoading(false);
  };

  const handleMouseDown = (e) => {
    setIsDragging(true);
    setStartX(e.pageX - chatHistoryRef.current.offsetLeft);
    setScrollLeft(chatHistoryRef.current.scrollLeft);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    e.preventDefault();
    const x = e.pageX - chatHistoryRef.current.offsetLeft;
    const walk = (x - startX) * 2; // Scroll-fast
    chatHistoryRef.current.scrollLeft = scrollLeft - walk;
  };

  // Auto-scroll to the bottom when new messages are added
  useEffect(() => {
    if (chatHistoryRef.current) {
      chatHistoryRef.current.scrollTop = chatHistoryRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div className="chatbot bg-gray-800 rounded-lg shadow-md p-6 w-full max-w-md mx-auto" style={{ height: '300px' }}>
      <div className="flex flex-col justify-between h-full">
        <div className={`flex items-center justify-center mb-4 transition-all duration-500 ${messages.length === 0 ? 'flex-grow' : ''}`}>
          <FaRobot className={`text-blue-500 ${messages.length === 0 ? 'text-9xl' : 'text-2xl'} mr-2 transition-all`} />
          <h2 className={`text-white ${messages.length === 0 ? 'text-6xl' : 'text-xl'} font-bold transition-all`}>Ask Chas</h2>
        </div>
        {messages.length > 0 && (
          <div
            className="chat-history overflow-y-auto max-h-32 mb-4 cursor-grab flex-grow"
            ref={chatHistoryRef}
            onMouseDown={handleMouseDown}
            onMouseLeave={handleMouseLeave}
            onMouseUp={handleMouseUp}
            onMouseMove={handleMouseMove}
          >
            {messages.map((msg, index) => (
              <div key={index} className={`message ${msg.sender} mb-2`}>
                <span className={`block p-2 rounded-lg text-sm ${msg.sender === 'user' ? 'bg-blue-500 text-white' : 'bg-gray-700 text-white'}`}>
                  {msg.text}
                </span>
              </div>
            ))}
          </div>
        )}
        <div className="flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            className="flex-grow p-2 rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Ask me anything..."
          />
          <button
            onClick={handleSend}
            className="ml-2 bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-600 transition-transform transform hover:scale-105"
            disabled={loading}
          >
            {loading ? "Thinking..." : "Submit"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default DeepSeekChatbot; 