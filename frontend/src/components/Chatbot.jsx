import React, { useState, useEffect, useRef } from 'react';
import { useAuth, API_BASE_URL } from '../context/AuthContext';

export default function Chatbot() {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: 'Hello! I am the FoodBridge AI Assistant. I can help you with safety rules, donation procedures, NGO verification, or priority score calculations. What would you like to know?'
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const messageEndRef = useRef(null);

  useEffect(() => {
    if (messageEndRef.current) {
      messageEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userText = inputText;
    setInputText('');

    // Append user message
    setMessages((prev) => [...prev, { sender: 'user', text: userText }]);
    setIsTyping(true);

    try {
      const res = await fetch(`${API_BASE_URL}/chatbot/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: userText,
          userId: user ? user._id : null
        })
      });
      const data = await res.json();
      if (data.success) {
        setMessages((prev) => [...prev, { sender: 'bot', text: data.reply }]);
      } else {
        setMessages((prev) => [...prev, { sender: 'bot', text: 'Sorry, I am experiencing connection issues. Please try again.' }]);
      }
    } catch (err) {
      console.error('Chat error:', err);
      setMessages((prev) => [...prev, { sender: 'bot', text: 'Connection to server failed.' }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <>
      {/* Floating Chat Trigger Bubble */}
      <div className="chatbot-bubble" onClick={() => setIsOpen(!isOpen)} title="AI Support Chat">
        {isOpen ? '✖' : '💬'}
      </div>

      {/* Chat Window */}
      {isOpen && (
        <div className="chatbot-window fade-in">
          <div className="chat-header">
            <div>
              <h4 style={{ margin: 0, fontSize: '15px', color: 'white' }}>🤖 FoodBridge AI Assistant</h4>
              <span style={{ fontSize: '11px', opacity: 0.8 }}>Online Support</span>
            </div>
            <button 
              onClick={() => setIsOpen(false)} 
              style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', fontSize: '18px' }}
            >
              ×
            </button>
          </div>

          <div className="chat-messages">
            {messages.map((msg, index) => (
              <div key={index} className={`chat-bubble ${msg.sender}`}>
                {msg.text.split('\n').map((line, lidx) => (
                  <p key={lidx} style={{ margin: '4px 0' }}>{line}</p>
                ))}
              </div>
            ))}
            {isTyping && (
              <div className="chat-bubble bot" style={{ opacity: 0.7 }}>
                <span>AI is analyzing...</span>
              </div>
            )}
            <div ref={messageEndRef} />
          </div>

          <form className="chat-input-area" onSubmit={handleSendMessage}>
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Ask a question..."
              className="chat-input"
            />
            <button type="submit" className="btn btn-primary" style={{ padding: '6px 14px', borderRadius: '20px' }}>
              Send
            </button>
          </form>
        </div>
      )}
    </>
  );
}
