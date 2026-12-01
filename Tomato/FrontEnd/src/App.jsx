import React, { useEffect, useRef, useState } from 'react';
import './App.css';

function getTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function createWelcomeMessage() {
  return {
    id: `bot-${Date.now()}`,
    sender: 'bot',
    text: 'Hi! Welcome to Tomato Customer Care. How can I help you today?',
    time: getTime(),
  };
}

function getBotReply(userText) {
  const lower = userText.toLowerCase();

  if (lower.includes('hi') || lower.includes('hello') || lower.includes('hey')) {
    return 'Hello! How can I assist you with Tomato today?';
  }
  if (lower.includes('order') || lower.includes('delivery') || lower.includes('late')) {
    return 'Sure, please share your order ID or restaurant name and I will check the status for you.';
  }
  if (lower.includes('refund') || lower.includes('money') || lower.includes('payment')) {
    return 'I can help with refund or payment queries. Please tell me your order ID and what happened.';
  }
  if (lower.includes('cancel')) {
    return 'Please share your order ID so I can check if it can still be cancelled.';
  }
  if (lower.includes('missing') || lower.includes('wrong') || lower.includes('bad') || lower.includes('cold')) {
    return "I'm sorry to hear that! Please tell me your order ID and which item had an issue.";
  }
  if (lower.includes('thank')) {
    return "You're welcome! Let me know if you need anything else.";
  }
  if (lower.includes('bye')) {
    return 'Goodbye! Have a great day with Tomato.';
  }

  return "Thanks for reaching out! Could you share a few more details (like your order ID or issue) so I can help you better?";
}

export default function App() {
  const [messages, setMessages] = useState(() => [createWelcomeMessage()]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = async(e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isTyping) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      time: getTime(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    const replyfromAgent=await fetch('http://localhost:3000/tomato/chat',
      {method:'POST',
      body:JSON.stringify({message:trimmed})
      ,headers:{'Content-Type':'application/json'}
    });
    const res=await replyfromAgent.json();
    const text = res.message;
    
    
    setTimeout(() => {
      const botMsg = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: text,
        time: getTime(),
      };
      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, 450);
  };

  const handleReset = () => {
    setMessages([createWelcomeMessage()]);
    setInput('');
    setIsTyping(false);
  };

  return (
    <div className="chat-page">
      <div className="chat-container">
        <header className="chat-header">
          <div className="header-brand">
            <div className="bot-logo">T</div>
            <div>
              <h1 className="header-title">Tomato Customer Care</h1>
              <div className="header-status">
                <span className="status-dot" />
                <span>Online</span>
              </div>
            </div>
          </div>
          <button type="button" className="clear-btn" onClick={handleReset}>
            Clear Chat
          </button>
        </header>

        <div className="messages-list">
          {messages.map((msg) => (
            <div key={msg.id} className={`msg-row ${msg.sender}`}>
              <div className="msg-bubble">
                <span>{msg.text}</span>
                <span className="msg-time">{msg.time}</span>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="msg-row bot">
              <div className="typing-indicator" aria-label="Bot is typing">
                <span />
                <span />
                <span />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <form className="chat-input-bar" onSubmit={handleSend}>
          <input
            type="text"
            className="chat-input"
            placeholder="Type a message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button
            type="submit"
            className="send-btn"
            disabled={!input.trim() || isTyping}
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
