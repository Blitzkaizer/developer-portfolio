import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { MessageSquare, X, Send, Sparkles, Plus, Check, Settings } from 'lucide-react';

export const Chatbot: React.FC = () => {
  const { 
    chatMessages, 
    isChatLoading,
    isChatOpen, 
    toggleChat, 
    sendChatMessage, 
    addToCart,
    cart,
    thangamApiKey,
    setThangamApiKey
  } = useApp();
  
  const [input, setInput] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [tempKey, setTempKey] = useState(thangamApiKey || '');

  useEffect(() => {
    setTempKey(thangamApiKey || '');
  }, [thangamApiKey]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isChatOpen, isChatLoading]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    
    sendChatMessage(input);
    setInput('');
  };

  const handleQuickPrompt = (prompt: string) => {
    sendChatMessage(prompt);
  };

  // Check if a product is already in cart to display "Added" state
  const getProductQuantity = (productId: string) => {
    const item = cart.find(i => i.product.id === productId);
    return item ? item.quantity : 0;
  };

  return (
    <>
      {!isChatOpen ? (
        <button 
          onClick={() => toggleChat(true)} 
          className="chatbot-fab animate-float"
          title="Ask Uncle AI"
        >
          <Sparkles size={22} className="fab-sparkle" />
          <MessageSquare size={20} className="fab-icon" />
          <span className="fab-tooltip">Ask AI</span>
        </button>
      ) : (
        <div className="chatbot-window glass animate-slide-up">
      {/* Header */}
      <div className="chatbot-header">
        <div className="bot-avatar">
          <Sparkles size={16} className="avatar-sparkle" />
          T
        </div>
        <div className="bot-info">
          <h3>Thangam AI Assistant</h3>
          <span className="bot-status"><span className="status-dot"></span>Online | Mylapore Desk</span>
        </div>
        <button onClick={() => setShowSettings(!showSettings)} className={`settings-btn ${showSettings ? 'active' : ''}`} style={{ marginRight: '8px' }} title="AI settings">
          <Settings size={18} />
        </button>
        <button onClick={() => toggleChat(false)} className="close-btn">
          <X size={18} />
        </button>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="chatbot-settings-panel animate-slide-down">
          <div className="settings-panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
            <h4 style={{ margin: 0 }}>Thangam AI Settings</h4>
            <button 
              onClick={() => setShowSettings(false)} 
              style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 2, display: 'flex', alignItems: 'center' }}
              title="Close Settings"
            >
              <X size={14} />
            </button>
          </div>
          <p>Provide a Thangam API Key to enable live AI conversation. You can get a free key from <a href="https://aistudio.google.com/" target="_blank" rel="noopener noreferrer">Google AI Studio</a>.</p>
          <div className="settings-input-group">
            <input
              type="password"
              placeholder="Enter Thangam API Key..."
              value={tempKey}
              onChange={(e) => setTempKey(e.target.value)}
              className="settings-input"
            />
            <button 
              onClick={() => {
                setThangamApiKey(tempKey.trim() || null);
                setShowSettings(false);
              }}
              className="settings-save-btn"
            >
              Save
            </button>
          </div>
          {thangamApiKey && (
            <button 
              onClick={() => {
                setTempKey('');
                setThangamApiKey(null);
                setShowSettings(false);
              }}
              className="settings-clear-btn"
            >
              Disconnect Key
            </button>
          )}
        </div>
      )}

      {/* Messages */}
      <div className="chatbot-messages no-scrollbar">
        {chatMessages.map((msg) => (
          <div key={msg.id} className={`chat-bubble-wrapper ${msg.sender}`}>
            {msg.sender === 'bot' && (
              <div className="chat-avatar-mini">T</div>
            )}
            <div className="chat-bubble-content">
              <div className="chat-bubble">
                <p>{msg.text}</p>
              </div>

              {/* In-chat Product Cards Carousel */}
              {msg.products && msg.products.length > 0 && (
                <div className="chat-products-carousel no-scrollbar">
                  {msg.products.map((prod) => {
                    const quantity = getProductQuantity(prod.id);
                    return (
                      <div key={prod.id} className="chat-prod-card animate-scale-in">
                        <img src={prod.image} alt={prod.name} className="chat-prod-img" />
                        <div className="chat-prod-details">
                          <h4 className="chat-prod-name">{prod.name}</h4>
                          <span className="chat-prod-weight">{prod.weight}</span>
                          <div className="chat-prod-bottom">
                            <span className="chat-prod-price">₹{prod.price}</span>
                            {quantity > 0 ? (
                              <button 
                                onClick={() => addToCart(prod.id)}
                                className="chat-add-btn added"
                              >
                                <Check size={12} /> {quantity}
                              </button>
                            ) : (
                              <button 
                                onClick={() => addToCart(prod.id)}
                                className="chat-add-btn"
                              >
                                <Plus size={12} /> ADD
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Typing Indicator Bubble */}
        {isChatLoading && (
          <div className="chat-bubble-wrapper bot animate-fade-in">
            <div className="chat-avatar-mini">T</div>
            <div className="chat-bubble-content">
              <div className="chat-bubble typing-bubble">
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts */}
      <div className="quick-prompts-bar no-scrollbar">
        <button onClick={() => handleQuickPrompt("💪 I'm building muscle, show protein")} className="quick-tag">
          Muscle Food
        </button>
        <button onClick={() => handleQuickPrompt("🎉 Show snacks for late night IPL match")} className="quick-tag">
          IPL Snacks
        </button>
        <button onClick={() => handleQuickPrompt("🥗 Healthy weight loss diet food")} className="quick-tag">
          Diet Essentials
        </button>
        <button onClick={() => handleQuickPrompt("☕ Sourdough & filter coffee for Sunday Brunch")} className="quick-tag">
          Brunch Special
        </button>
      </div>

      {/* Input Form */}
      <form onSubmit={handleSend} className="chatbot-input-form">
        <input
          type="text"
          placeholder="Ask e.g. 'high protein snacks'..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="chat-input"
        />
        <button type="submit" className="chat-send-btn">
          <Send size={16} />
        </button>
      </form>

      <style>{`
        .chatbot-fab {
          position: absolute;
          bottom: 92px;
          right: 20px;
          width: 54px;
          height: 54px;
          border-radius: 50%;
          background: var(--primary-color);
          border: 2px solid var(--accent-color);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 8px 24px rgba(13, 92, 58, 0.25);
          z-index: 998;
          transition: all var(--transition-fast);
        }

        .chatbot-fab:active {
          transform: scale(0.92);
          background: var(--primary-light);
        }

        .fab-sparkle {
          position: absolute;
          top: -4px;
          right: -4px;
          color: var(--accent-color);
          fill: var(--accent-color);
          animation: pulse-gold 2s infinite;
          background: white;
          border-radius: 50%;
          padding: 2px;
        }

        .fab-tooltip {
          position: absolute;
          right: 64px;
          background: var(--text-dark);
          color: white;
          padding: 6px 12px;
          border-radius: var(--radius-sm);
          font-size: 11px;
          font-weight: 700;
          font-family: var(--font-title);
          letter-spacing: 0.5px;
          text-transform: uppercase;
          pointer-events: none;
          box-shadow: var(--shadow-sm);
          white-space: nowrap;
          border: 1.5px solid rgba(255, 255, 255, 0.1);
        }

        .chatbot-window {
          position: absolute;
          bottom: 92px;
          right: 16px;
          left: 16px;
          height: 520px;
          border-radius: var(--radius-lg);
          z-index: 1001;
          display: flex;
          flex-direction: column;
          box-shadow: var(--shadow-lg);
          border: 1px solid var(--primary-color);
          overflow: hidden;
          background: #ffffff;
        }

        .chatbot-header {
          padding: 14px 18px;
          background: linear-gradient(135deg, var(--primary-color) 0%, #063c23 100%);
          color: white;
          display: flex;
          align-items: center;
          position: relative;
        }

        .bot-avatar {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: var(--accent-color);
          border: 1.5px solid rgba(255, 255, 255, 0.3);
          color: var(--text-dark);
          font-family: var(--font-title);
          font-weight: 800;
          font-size: 18px;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          margin-right: 12px;
        }

        .avatar-sparkle {
          position: absolute;
          top: -6px;
          right: -6px;
          color: white;
          fill: var(--accent-color);
        }

        .bot-info {
          flex: 1;
        }

        .bot-info h3 {
          font-family: var(--font-title);
          font-size: 14px;
          font-weight: 600;
        }

        .bot-status {
          font-size: 10px;
          opacity: 0.8;
          display: flex;
          align-items: center;
          gap: 4px;
          margin-top: 1px;
        }

        .status-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #2dd4bf;
          display: inline-block;
        }

        .close-btn {
          background: transparent;
          border: none;
          color: white;
          opacity: 0.8;
          cursor: pointer;
          padding: 4px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background var(--transition-fast);
        }

        .close-btn:active {
          background: rgba(255, 255, 255, 0.15);
        }

        .chatbot-messages {
          flex: 1;
          overflow-y: auto;
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 16px;
          background: #fafaf9;
        }

        .chat-bubble-wrapper {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          max-width: 85%;
        }

        .chat-bubble-wrapper.user {
          align-self: flex-end;
          flex-direction: row-reverse;
        }

        .chat-bubble-wrapper.bot {
          align-self: flex-start;
        }

        .chat-avatar-mini {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: var(--primary-color);
          color: white;
          font-size: 12px;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
          user-select: none;
          margin-top: 2px;
          border: 1px solid var(--accent-color);
        }

        .chat-bubble-content {
          display: flex;
          flex-direction: column;
          gap: 8px;
          max-width: 100%;
        }

        .chat-bubble {
          padding: 10px 14px;
          border-radius: var(--radius-md);
          font-size: 13px;
          line-height: 1.4;
          box-shadow: var(--shadow-sm);
        }

        .user .chat-bubble {
          background: var(--text-dark);
          color: white;
          border-bottom-right-radius: 2px;
        }

        .bot .chat-bubble {
          background: white;
          color: var(--text-dark);
          border-bottom-left-radius: 2px;
          border: 1px solid var(--border-light);
        }

        /* Typing indicator dots styling */
        .typing-bubble {
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 12px 18px;
          background: white;
          border: 1.5px solid var(--border-medium);
        }

        .typing-dot {
          width: 6px;
          height: 6px;
          background: var(--text-muted);
          border-radius: 50%;
          animation: float 1s infinite ease-in-out;
        }

        .typing-dot:nth-child(2) {
          animation-delay: 0.2s;
        }

        .typing-dot:nth-child(3) {
          animation-delay: 0.4s;
        }

        .chat-products-carousel {
          display: flex;
          gap: 10px;
          overflow-x: auto;
          padding: 4px 0 10px 0;
          width: 100%;
          max-width: 280px;
        }

        .chat-prod-card {
          flex-shrink: 0;
          width: 130px;
          background: white;
          border-radius: var(--radius-md);
          border: 1px solid var(--border-medium);
          overflow: hidden;
          box-shadow: var(--shadow-sm);
          display: flex;
          flex-direction: column;
        }

        .chat-prod-img {
          width: 100%;
          height: 76px;
          object-fit: cover;
        }

        .chat-prod-details {
          padding: 8px;
          display: flex;
          flex-direction: column;
          gap: 2px;
          flex: 1;
          justify-content: space-between;
        }

        .chat-prod-name {
          font-size: 11px;
          font-weight: 600;
          color: var(--text-dark);
          line-height: 1.2;
          height: 26px;
          overflow: hidden;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
        }

        .chat-prod-weight {
          font-size: 9px;
          color: var(--text-muted);
        }

        .chat-prod-bottom {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 4px;
        }

        .chat-prod-price {
          font-size: 11px;
          font-weight: 700;
          color: var(--text-dark);
        }

        .chat-add-btn {
          border: none;
          background: var(--accent-light);
          color: var(--accent-dark);
          font-size: 9px;
          font-weight: 700;
          padding: 4px 8px;
          border-radius: var(--radius-xs);
          cursor: pointer;
          transition: all var(--transition-fast);
          display: flex;
          align-items: center;
          gap: 2px;
        }

        .chat-add-btn:active {
          transform: scale(0.92);
        }

        .chat-add-btn.added {
          background: var(--primary-color);
          color: white;
        }

        .quick-prompts-bar {
          display: flex;
          gap: 8px;
          padding: 8px 16px;
          background: white;
          border-top: 1px solid var(--border-light);
          overflow-x: auto;
          flex-shrink: 0;
        }

        .quick-tag {
          flex-shrink: 0;
          background: #f4f6f4;
          border: 1px solid var(--border-light);
          color: var(--text-muted);
          font-size: 11px;
          font-weight: 600;
          padding: 6px 12px;
          border-radius: 100px;
          cursor: pointer;
          transition: all var(--transition-fast);
        }

        .quick-tag:active {
          transform: scale(0.95);
          background: var(--accent-light);
          color: var(--accent-dark);
          border-color: var(--accent-color);
        }

        .chatbot-input-form {
          padding: 12px 16px;
          background: white;
          border-top: 1px solid var(--border-light);
          display: flex;
          gap: 8px;
          align-items: center;
          flex-shrink: 0;
        }

        .chat-input {
          flex: 1;
          padding: 10px 14px;
          border-radius: var(--radius-md);
          border: 1.5px solid var(--border-medium);
          outline: none;
          font-size: 13px;
          font-family: var(--font-body);
          transition: border var(--transition-fast);
        }

        .chat-input:focus {
          border-color: var(--primary-color);
        }

        .chat-send-btn {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: var(--primary-color);
          color: white;
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: transform var(--transition-fast);
        }

        .chat-send-btn:active {
          transform: scale(0.92);
        }

        .settings-btn {
          background: transparent;
          border: none;
          color: white;
          opacity: 0.8;
          cursor: pointer;
          padding: 4px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all var(--transition-fast);
        }

        .settings-btn:active, .settings-btn.active {
          background: rgba(255, 255, 255, 0.15);
          opacity: 1;
        }

        .chatbot-settings-panel {
          padding: 12px 16px;
          background: #fdfdfd;
          border-bottom: 1.5px solid var(--border-light);
          display: flex;
          flex-direction: column;
          gap: 8px;
          flex-shrink: 0;
        }

        .chatbot-settings-panel h4 {
          font-size: 12px;
          font-weight: 700;
          color: var(--text-dark);
          margin: 0;
        }

        .chatbot-settings-panel p {
          font-size: 10px;
          color: var(--text-muted);
          line-height: 1.3;
          margin: 0;
        }

        .chatbot-settings-panel a {
          color: var(--primary-color);
          text-decoration: underline;
        }

        .settings-input-group {
          display: flex;
          gap: 8px;
          align-items: center;
        }

        .settings-input {
          flex: 1;
          padding: 6px 10px;
          border: 1.5px solid var(--border-medium);
          border-radius: var(--radius-sm);
          font-size: 11px;
          outline: none;
          background: white;
          color: var(--text-dark);
        }

        .settings-input:focus {
          border-color: var(--primary-color);
        }

        .settings-save-btn {
          border: none;
          background: var(--primary-color);
          color: white;
          font-size: 11px;
          font-weight: 700;
          padding: 6px 12px;
          border-radius: var(--radius-sm);
          cursor: pointer;
        }

        .settings-clear-btn {
          border: none;
          background: #fee2e2;
          color: #b91c1c;
          font-size: 10px;
          font-weight: 700;
          padding: 4px 8px;
          border-radius: var(--radius-sm);
          cursor: pointer;
          align-self: flex-start;
          margin-top: 2px;
        }
      `}</style>
        </div>
      )}
    </>
  );
};
