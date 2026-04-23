import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, User, ChevronLeft, Loader2, Info } from 'lucide-react';
import { Groq } from 'groq-sdk';
import { useInterview } from '../context/InterviewContext';

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;

export default function ChatInterview() {
  const navigate = useNavigate();
  const { analysis, setSessionTranscript } = useInterview();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef(null);
  const groqRef = useRef(new Groq({ apiKey: GROQ_API_KEY, dangerouslyAllowBrowser: true }));

  // Initialize conversation
  const conversationHistory = useRef([
    { role: 'system', content: `You are a professional technical interviewer. 
    Review the candidate's profile: ${JSON.stringify(analysis)}. 
    Conduct a realistic text-based chat interview. 
    RULES:
    1. Ask one question at a time.
    2. Be professional and encouraging.
    3. If there are more than 5 exchanges, occasionally mention that the user can finish the interview whenever they feel ready.` }
  ]);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const getAIResponse = async (userText = '') => {
    setIsTyping(true);
    if (userText) {
      conversationHistory.current.push({ role: 'user', content: userText });
    }

    try {
      const completion = await groqRef.current.chat.completions.create({
        messages: conversationHistory.current,
        model: 'llama-3.3-70b-versatile',
      });

      const responseText = completion.choices[0].message.content;
      conversationHistory.current.push({ role: 'assistant', content: responseText });
      
      setMessages(prev => [...prev, { role: 'ai', content: responseText }]);
    } catch (err) {
      console.error("Groq Error:", err);
    } finally {
      setIsTyping(false);
    }
  };

  useEffect(() => {
    if (analysis && messages.length === 0) {
      getAIResponse();
    }
  }, [analysis]);

  const handleSend = () => {
    if (!input.trim() || isTyping) return;
    const userMessage = input.trim();
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setInput('');
    getAIResponse(userMessage);
  };

  const handleFinish = () => {
    // Save transcript to context
    const transcript = messages.map(m => `${m.role.toUpperCase()}: ${m.content}`).join('\n\n');
    setSessionTranscript(transcript);
    navigate('/report');
  };

  if (!analysis) {
    return (
      <div className="container" style={{ paddingTop: '8rem', textAlign: 'center' }}>
        <h2>Invalid Session.</h2>
        <button className="btn-primary" onClick={() => navigate('/')} style={{ marginTop: '1.5rem' }}>Return Home</button>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: '4rem', paddingBottom: '2rem' }}>
      <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button className="btn-secondary" onClick={() => navigate('/selection')} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem' }}>
          <ChevronLeft size={16} /> Exit
        </button>
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.25rem' }}>Technical Chat Lounge</h2>
          <p style={{ fontSize: '0.75rem' }}>Live Interview Session</p>
        </div>
        <button className="btn-primary" onClick={handleFinish} style={{ background: 'var(--foreground)', color: 'var(--background)' }}>
          Finish & Score
        </button>
      </header>

      <main className="chat-container">
        <div className="chat-messages">
          {messages.map((m, i) => (
            <div key={i} className={`message ${m.role}`}>
              <div className="message-label">{m.role === 'ai' ? 'Interviewer' : 'You'}</div>
              <div className="message-bubble">{m.content}</div>
            </div>
          ))}
          {isTyping && (
            <div className="message ai">
              <div className="message-label">Interviewer is typing...</div>
              <div className="message-bubble" style={{ display: 'flex', gap: '0.25rem', padding: '0.75rem 1rem' }}>
                <span className="dot animate-pulse">.</span>
                <span className="dot animate-pulse" style={{ animationDelay: '0.2s' }}>.</span>
                <span className="dot animate-pulse" style={{ animationDelay: '0.4s' }}>.</span>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        <div className="chat-input-area">
          <input 
            className="chat-input" 
            placeholder="Type your professional response..." 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          />
          <button className="btn-primary" onClick={handleSend} disabled={!input.trim() || isTyping}>
            <Send size={18} />
          </button>
        </div>
      </main>

      {messages.length > 8 && (
        <div style={{ marginTop: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', color: 'var(--muted-foreground)', fontSize: '0.8rem' }}>
          <Info size={14} /> You have provided enough information for an initial score. You can finish at any time.
        </div>
      )}
    </div>
  );
}
