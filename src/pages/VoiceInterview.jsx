import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Mic, MicOff, Volume2, User, PhoneOff, Settings, MoreVertical } from 'lucide-react';
import { Groq } from 'groq-sdk';
import { useInterview } from '../context/InterviewContext';

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;

export default function VoiceInterview() {
  const navigate = useNavigate();
  const { analysis, setSessionTranscript } = useInterview();
  
  // States: idle, speaking, listening, thinking
  const [status, setStatus] = useState('idle');
  const [isStarted, setIsStarted] = useState(false);
  const [isMicActive, setIsMicActive] = useState(false);
  const [exchangeCount, setExchangeCount] = useState(0);
  
  const recognitionRef = useRef(null);
  const transcriptRef = useRef('');
  const manualStopRef = useRef(false); // tracks whether user clicked Stop vs browser auto-stopped
  const synthesisRef = useRef(window.speechSynthesis);
  const groqRef = useRef(new Groq({ apiKey: GROQ_API_KEY, dangerouslyAllowBrowser: true }));
  const conversationRef = useRef([
    { role: 'system', content: `You are a professional executive interviewer. 
    Review the candidate's profile: ${JSON.stringify(analysis)}. 
    Conduct a realistic verbal interview. 
    RULES:
    1. Speak naturally and concisely.
    2. Ask exactly ONE question at a time.
    3. Do NOT use markdown. ONLY plain text.
    4. Start by greeting the candidate and asking the first question.` }
  ]);

  // --- Speech Synthesis (AI Voice) ---
  const speak = useCallback((text) => {
    return new Promise((resolve) => {
      synthesisRef.current.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      
      const voices = synthesisRef.current.getVoices();
      const femaleVoice = voices.find(v => (v.name.includes('Female') || v.name.includes('Google US English') || v.name.includes('Samantha') || v.name.includes('Microsoft Zira')) && v.lang.startsWith('en'));
      if (femaleVoice) utterance.voice = femaleVoice;
      
      utterance.rate = 1.0;
      utterance.onstart = () => setStatus('speaking');
      utterance.onend = () => {
        setStatus('idle');
        resolve();
      };
      
      synthesisRef.current.speak(utterance);
    });
  }, []);

  // --- AI Logic (Groq) ---
  const getAIResponse = async (userInput = '') => {
    setStatus('thinking');
    if (userInput) {
      conversationRef.current.push({ role: 'user', content: userInput });
      setExchangeCount(prev => prev + 1);
    }

    try {
      const completion = await groqRef.current.chat.completions.create({
        messages: conversationRef.current,
        model: 'llama-3.3-70b-versatile',
      });

      const responseText = completion.choices[0].message.content;
      conversationRef.current.push({ role: 'assistant', content: responseText });
      
      await speak(responseText);
    } catch (err) {
      console.error("Groq Error:", err);
      setStatus('idle');
    }
  };

  const handleFinish = () => {
    const transcript = conversationRef.current
      .filter(m => m.role !== 'system')
      .map(m => `${m.role.toUpperCase()}: ${m.content}`)
      .join('\n\n');
    setSessionTranscript(transcript);
    navigate('/report');
  };

  // --- Speech Recognition Toggle ---
  const toggleMic = () => {
    if (!recognitionRef.current) return;

    if (isMicActive) {
      // User manually clicked Stop
      manualStopRef.current = true;
      recognitionRef.current.stop();
      setIsMicActive(false);
      // onend will fire next; submit happens there
    } else {
      if (status === 'speaking' || status === 'thinking') return;
      try {
        transcriptRef.current = '';
        manualStopRef.current = false;
        recognitionRef.current.start();
        setIsMicActive(true);
      } catch (e) {
        console.log("Mic start error:", e);
        setIsMicActive(false);
      }
    }
  };

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
           transcriptRef.current += finalTranscript + ' ';
        }
      };

      recognition.onend = () => {
        setIsMicActive(false);
        // If mic ended (manually OR browser auto-stop), submit whatever was captured
        const captured = transcriptRef.current.trim();
        if (captured) {
          transcriptRef.current = '';
          getAIResponse(captured);
        }
        manualStopRef.current = false;
      };

      recognition.onerror = (e) => {
        console.warn('Speech recognition error:', e.error);
        setIsMicActive(false);
        manualStopRef.current = false;
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (recognitionRef.current) recognitionRef.current.stop();
      synthesisRef.current.cancel();
    };
  }, []);

  if (!analysis) {
    return (
      <div className="meeting-container" style={{ alignItems: 'center', justifyContent: 'center' }}>
        <p>No analysis data found.</p>
        <button className="btn-secondary" onClick={() => navigate('/')} style={{ marginTop: '2rem' }}>Go Back</button>
      </div>
    );
  }

  return (
    <div className="meeting-container">
      {/* Simulation Setup Overlay */}
      {!isStarted && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(9,9,11,0.95)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="card" style={{ maxWidth: '450px', width: '90%', textAlign: 'center', padding: '3rem' }}>
            <div style={{ width: '80px', height: '80px', background: 'var(--secondary)', borderRadius: '50%', margin: '0 auto 2rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Volume2 size={32} />
            </div>
            <h2 style={{ marginBottom: '1rem' }}>Enter Private Meeting</h2>
            <p style={{ marginBottom: '2.5rem', fontSize: '0.9rem' }}>You are about to start a professional behavioral simulation. Ensure your environment is quiet.</p>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button className="btn-secondary" onClick={() => navigate('/selection')} style={{ flex: 1 }}>Cancel</button>
              <button className="btn-primary" onClick={() => { setIsStarted(true); getAIResponse(); }} style={{ flex: 1 }}>Join Now</button>
            </div>
          </div>
        </div>
      )}

      {/* Main Grid */}
      <div className="meeting-grid">
        {/* Interviewer Tile */}
        <div className="meeting-tile">
          <div className={`aura-orb ${status}`}></div>
          <div className="tile-label">
            <Volume2 size={14} color={status === 'speaking' ? '#a855f7' : '#fff'} />
            AI Interviewer (Interviewer)
          </div>
          {status === 'thinking' && (
            <div style={{ position: 'absolute', top: '50%', transform: 'translateY(100px)', fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>
               Thinking...
            </div>
          )}
        </div>

        {/* Candidate Tile */}
        <div className="meeting-tile">
          <div className="candidate-avatar">
            <User size={48} color="#fff" style={{ opacity: 0.5 }} />
            <div className={`pulse-ring ${isMicActive ? 'active' : ''}`}></div>
          </div>
          <div className="tile-label">
            <Mic size={14} color={isMicActive ? '#4285f4' : '#fff'} />
            {analysis.name} (You)
          </div>
        </div>
      </div>

      {/* Status Label */}
      <div style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--muted-foreground)', marginBottom: '0.5rem', minHeight: '1.2rem' }}>
        {isMicActive && <span style={{ color: '#4285f4' }}>🎤 Listening... click mic again to submit your answer</span>}
        {status === 'thinking' && <span style={{ color: '#6366f1' }}>⏳ Processing your response...</span>}
        {status === 'speaking' && <span style={{ color: '#a855f7' }}>🔊 Interviewer is speaking...</span>}
        {status === 'idle' && !isMicActive && isStarted && <span>Press the mic to start your answer</span>}
      </div>

      {/* Control Bar */}
      <div className="control-bar">
        <button className={`control-btn ${isMicActive ? 'speaking' : ''}`} onClick={toggleMic} title={isMicActive ? "Submit Answer" : "Start Speaking"} disabled={status === 'speaking' || status === 'thinking'}>
          {isMicActive ? <MicOff size={24} /> : <Mic size={24} />}
        </button>
        <button className="control-btn" style={{ background: '#3c4043' }}><Settings size={22} /></button>
        <button className="control-btn" style={{ background: '#3c4043' }}><MoreVertical size={22} /></button>
        <button className="btn-primary" onClick={handleFinish} style={{ borderRadius: '2rem', padding: '0.5rem 1.5rem', fontSize: '0.8rem' }} title="Finish and get your score">
          Finish &amp; Score
        </button>
        <button className="control-btn active" onClick={() => navigate('/selection')} title="End Simulation">
          <PhoneOff size={24} />
        </button>
      </div>
    </div>
  );
}
