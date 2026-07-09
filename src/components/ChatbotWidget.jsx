import { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send, X, Minimize2, Sparkles, Bot, User, Loader2 } from 'lucide-react';

const STARTER_QUESTIONS = [
  "Why does the actual line dip at the throat?",
  "What's the difference between P1 total head and mean total head?",
  "Explain stagnation pressure",
  "What assumptions does Bernoulli's theorem make?"
];

/**
 * Simple markdown/formula text formatter that highlights code/numbers/formulas
 * in IBM Plex Mono and preserves paragraph breaks.
 */
function FormattedMessage({ text }) {
  if (!text) return null;

  // Split paragraphs by double newline
  const paragraphs = text.split(/\n\n+/);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {paragraphs.map((p, pIdx) => {
        // Parse backticks and numeric tokens for monospace styling
        const parts = p.split(/(`[^`]+`)/g);
        return (
          <p key={pIdx} style={{ margin: 0, lineHeight: 1.55 }}>
            {parts.map((part, i) => {
              if (part.startsWith('`') && part.endsWith('`')) {
                const inner = part.slice(1, -1);
                return (
                  <code key={i} style={{
                    fontFamily: "'IBM Plex Mono', monospace",
                    background: 'rgba(13,148,136,0.10)',
                    color: '#0D9488',
                    padding: '1px 5px',
                    borderRadius: 4,
                    fontSize: '0.92em',
                    fontWeight: 600,
                  }}>
                    {inner}
                  </code>
                );
              }
              return part;
            })}
          </p>
        );
      })}
    </div>
  );
}

export default function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      inputRef.current?.focus();
    }
  }, [isOpen, messages, isLoading]);

  const handleSend = async (textToSend) => {
    const query = textToSend || inputMessage;
    if (!query || !query.trim() || isLoading) return;

    const userMsg = { role: 'user', content: query.trim() };
    const updatedMessages = [...messages, userMsg];
    
    setMessages(updatedMessages);
    if (!textToSend) setInputMessage('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query.trim(),
          history: messages.map(m => ({ role: m.role, content: m.content }))
        })
      });

      const data = await res.json();
      if (res.ok && data.reply) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
      } else {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: data.reply || "⚠️ I encountered an error checking the lab database. Please verify your connection or check the Viva Q&A section on the Results page."
        }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "⚠️ Unable to connect to the lab assistant server (`POST /api/chat`). Make sure your dev server is running and `GEMINI_API_KEY` is configured."
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* ── Floating Bubble Button ── */}
      <button
        onClick={() => setIsOpen(prev => !prev)}
        style={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          zIndex: 1000,
          width: 54,
          height: 54,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #0D9488 0%, #0F172A 100%)',
          color: '#FFFFFF',
          border: 'none',
          boxShadow: '0 8px 20px rgba(13, 148, 136, 0.35), 0 2px 6px rgba(15, 23, 42, 0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
          transform: isOpen ? 'scale(0.92)' : 'scale(1)',
        }}
        title={isOpen ? "Close Lab Assistant" : "Ask AI Lab Assistant"}
        aria-label="AI Lab Assistant"
      >
        {isOpen ? <X size={24} /> : <MessageSquare size={24} />}
        {!isOpen && messages.length === 0 && (
          <span style={{
            position: 'absolute',
            top: 2,
            right: 2,
            width: 12,
            height: 12,
            borderRadius: '50%',
            background: '#F59E0B',
            border: '2px solid #FFFFFF',
          }} />
        )}
      </button>

      {/* ── Slide-up Panel ── */}
      {isOpen && (
        <div style={{
          position: 'fixed',
          bottom: 90,
          right: 24,
          zIndex: 1000,
          width: 380,
          height: 540,
          maxHeight: 'calc(100vh - 114px)',
          maxWidth: 'calc(100vw - 48px)',
          background: '#FFFFFF',
          borderRadius: 16,
          boxShadow: '0 20px 40px rgba(15, 23, 42, 0.22), 0 0 0 1px rgba(13, 148, 136, 0.25)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          animation: 'slideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
          fontFamily: "'IBM Plex Sans', sans-serif",
        }}>
          {/* Header */}
          <div style={{
            background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
            padding: '14px 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
            color: '#FFFFFF',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                background: 'rgba(13, 148, 136, 0.25)',
                border: '1px solid rgba(13, 148, 136, 0.5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#2DD4BF',
              }}>
                <Sparkles size={18} />
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14, letterSpacing: '0.01em' }}>
                  AI Lab Assistant
                </div>
                <div style={{ fontSize: 11, color: '#94A3B8', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    background: '#2DD4BF',
                    display: 'inline-block'
                  }} />
                  Experiment 8 — Venturimeter
                </div>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#94A3B8',
                cursor: 'pointer',
                padding: 4,
                borderRadius: 4,
                display: 'flex',
                alignItems: 'center',
              }}
              title="Minimize chat"
            >
              <Minimize2 size={16} />
            </button>
          </div>

          {/* Messages Body */}
          <div style={{
            flex: 1,
            overflowY: 'auto',
            padding: 16,
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            background: '#F8FAFC',
          }}>
            {messages.length === 0 ? (
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                flex: 1,
                textAlign: 'center',
                padding: '12px 6px',
              }}>
                <div style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  background: 'rgba(13, 148, 136, 0.1)',
                  color: '#0D9488',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 12,
                }}>
                  <Bot size={24} />
                </div>
                <div style={{ fontWeight: 600, fontSize: 14, color: '#0F172A', marginBottom: 6 }}>
                  Have a doubt about the experiment?
                </div>
                <div style={{ fontSize: 12, color: '#64748B', maxWidth: 280, marginBottom: 18, lineHeight: 1.4 }}>
                  Ask me about Bernoulli's principle, piezometer total head, stagnation pressure, or how to operate the virtual lab.
                </div>

                <div style={{ width: '100%', textAlign: 'left' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94A3B8', marginBottom: 8, paddingLeft: 2 }}>
                    Suggested Questions
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {STARTER_QUESTIONS.map((q, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSend(q)}
                        style={{
                          textAlign: 'left',
                          background: '#FFFFFF',
                          border: '1px solid #E2E8F0',
                          borderRadius: 8,
                          padding: '8px 12px',
                          fontSize: 12,
                          color: '#334155',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
                        }}
                        onMouseOver={e => {
                          e.currentTarget.style.borderColor = '#0D9488';
                          e.currentTarget.style.background = 'rgba(13,148,136,0.03)';
                        }}
                        onMouseOut={e => {
                          e.currentTarget.style.borderColor = '#E2E8F0';
                          e.currentTarget.style.background = '#FFFFFF';
                        }}
                      >
                        <span>{q}</span>
                        <span style={{ color: '#0D9488', fontWeight: 600 }}>→</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <>
                {messages.map((msg, index) => (
                  <div
                    key={index}
                    style={{
                      display: 'flex',
                      gap: 10,
                      alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                      maxWidth: '88%',
                    }}
                  >
                    {msg.role === 'assistant' && (
                      <div style={{
                        width: 26,
                        height: 26,
                        borderRadius: 6,
                        background: '#0D9488',
                        color: '#FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        marginTop: 2,
                      }}>
                        <Bot size={15} />
                      </div>
                    )}
                    <div style={{
                      background: msg.role === 'user' ? '#0F172A' : '#FFFFFF',
                      color: msg.role === 'user' ? '#FFFFFF' : '#1E293B',
                      padding: '10px 14px',
                      borderRadius: msg.role === 'user' ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
                      border: msg.role === 'user' ? 'none' : '1px solid #E2E8F0',
                      boxShadow: msg.role === 'user' ? '0 2px 6px rgba(15,23,42,0.15)' : '0 1px 3px rgba(0,0,0,0.04)',
                      fontSize: 13,
                    }}>
                      {msg.role === 'user' ? (
                        <div style={{ lineHeight: 1.5 }}>{msg.content}</div>
                      ) : (
                        <FormattedMessage text={msg.content} />
                      )}
                    </div>
                  </div>
                ))}

                {isLoading && (
                  <div style={{ display: 'flex', gap: 10, alignSelf: 'flex-start', maxWidth: '85%' }}>
                    <div style={{
                      width: 26,
                      height: 26,
                      borderRadius: 6,
                      background: '#0D9488',
                      color: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      marginTop: 2,
                    }}>
                      <Bot size={15} />
                    </div>
                    <div style={{
                      background: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      padding: '10px 16px',
                      borderRadius: '14px 14px 14px 4px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      color: '#64748B',
                      fontSize: 12.5,
                      boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                    }}>
                      <Loader2 size={15} className="spin-animation" style={{ color: '#0D9488' }} />
                      <span>Assistant is analyzing lab data...</span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {/* Input Footer */}
          <div style={{
            padding: '12px 14px',
            background: '#FFFFFF',
            borderTop: '1px solid #E2E8F0',
          }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <textarea
                ref={inputRef}
                value={inputMessage}
                onChange={e => setInputMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about Bernoulli's theorem or lab steps..."
                rows={1}
                disabled={isLoading}
                style={{
                  flex: 1,
                  resize: 'none',
                  border: '1px solid #CBD5E1',
                  borderRadius: 8,
                  padding: '9px 12px',
                  fontSize: 13,
                  fontFamily: "'IBM Plex Sans', sans-serif",
                  color: '#0F172A',
                  outline: 'none',
                  maxHeight: 80,
                  transition: 'border-color 0.15s ease',
                }}
                onFocus={e => e.target.style.borderColor = '#0D9488'}
                onBlur={e => e.target.style.borderColor = '#CBD5E1'}
              />
              <button
                onClick={() => handleSend()}
                disabled={!inputMessage.trim() || isLoading}
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 8,
                  background: !inputMessage.trim() || isLoading ? '#E2E8F0' : '#0D9488',
                  color: !inputMessage.trim() || isLoading ? '#94A3B8' : '#FFFFFF',
                  border: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: !inputMessage.trim() || isLoading ? 'not-allowed' : 'pointer',
                  transition: 'all 0.15s ease',
                  flexShrink: 0,
                }}
                title="Send message"
              >
                <Send size={16} />
              </button>
            </div>
            <div style={{
              fontSize: 10,
              color: '#94A3B8',
              marginTop: 6,
              textAlign: 'center',
              fontFamily: "'IBM Plex Sans', sans-serif",
            }}>
              Responses grounded in Exp 8 verified lab data • Supplements static Viva Q&A
            </div>
          </div>
        </div>
      )}

      {/* Animation styles */}
      <style>{`
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(15px) scale(0.96);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .spin-animation {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </>
  );
}
