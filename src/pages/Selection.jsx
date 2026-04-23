import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, Mic, ShieldCheck, ArrowLeft, Send } from 'lucide-react';
import { Groq } from 'groq-sdk';
import { useInterview } from '../context/InterviewContext';

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;

export default function Selection() {
  const navigate = useNavigate();
  const { analysis, updateMCQ } = useInterview();
  const [loading, setLoading] = React.useState(false);

  const generateMCQ = async () => {
    if (!analysis) return;
    setLoading(true);

    try {
      const groq = new Groq({ apiKey: GROQ_API_KEY, dangerouslyAllowBrowser: true });
      const prompt = `Based on candidate: ${JSON.stringify(analysis)}, generate 10 moderate-difficulty technical MCQs. 
      Return JSON: {"questions": [{"question": string, "options": [string*4], "correctIndex": int}]}`;

      const completion = await groq.chat.completions.create({
        messages: [{ role: 'user', content: prompt }],
        model: 'llama-3.3-70b-versatile',
        response_format: { type: 'json_object' },
      });

      const data = JSON.parse(completion.choices[0].message.content);
      updateMCQ(data.questions);
      navigate('/interview');
    } catch (err) {
      alert("System Error: Failed to generate technical assessment.");
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start' }}>
        <h2 style={{ marginBottom: '0.5rem' }}>AI Synthesis</h2>
        <p>Generating 10 structured technical questions based on your profile...</p>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: '8rem' }}>
      <button className="btn-secondary" onClick={() => navigate('/analysis')} style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <ArrowLeft size={14} /> Back to Analysis
      </button>

      <section className="card" style={{ border: '1px solid var(--border)', padding: '4rem 2rem' }}>
        <div style={{ textAlign: 'center', maxWidth: '900px', margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '1.5rem', color: 'var(--muted-foreground)', fontSize: '0.875rem' }}>
            <ShieldCheck size={16} /> Secure Assessment Vault
          </div>
          <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Mode Selection</h2>
          <p style={{ marginBottom: '4rem' }}>Verify your expertise through our professional simulation suite.</p>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.5rem' }}>
            {/* Mode 1 */}
            <div className="card" style={{ cursor: 'pointer', textAlign: 'left', display: 'flex', flexDirection: 'column' }} onClick={generateMCQ}>
              <div style={{ width: '48px', height: '48px', bg: 'var(--secondary)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem', background: 'rgba(255,255,255,0.03)' }}>
                <MessageSquare size={24} />
              </div>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>Technical MCQ</h3>
              <p style={{ fontSize: '0.875rem', opacity: 0.7, marginBottom: '2rem' }}>10 structured questions tailored to your resume skills.</p>
              <div style={{ marginTop: 'auto', fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>Estimated: 8-10 mins</div>
            </div>
            
            {/* Mode 2 */}
            <div className="card" style={{ cursor: 'pointer', textAlign: 'left', display: 'flex', flexDirection: 'column' }} onClick={() => navigate('/voice-interview')}>
              <div style={{ width: '48px', height: '48px', bg: 'var(--secondary)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem', background: 'rgba(255,255,255,0.03)' }}>
                <Mic size={24} />
              </div>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>Voice Real-Life</h3>
              <p style={{ fontSize: '0.875rem', opacity: 0.7, marginBottom: '2rem' }}>Immersive meeting simulation with professional audio evaluation.</p>
              <div style={{ marginTop: 'auto', fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>Estimated: 12-15 mins</div>
            </div>

            {/* Mode 3 [NEW] */}
            <div className="card" style={{ cursor: 'pointer', textAlign: 'left', display: 'flex', flexDirection: 'column' }} onClick={() => navigate('/chat-interview')}>
              <div style={{ width: '48px', height: '48px', bg: 'var(--secondary)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem', background: 'rgba(255,255,255,0.03)' }}>
                <Send size={24} />
              </div>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>AI Chat Bot</h3>
              <p style={{ fontSize: '0.875rem', opacity: 0.7, marginBottom: '2rem' }}>Interactive text-based interview for deep technical depth.</p>
              <div style={{ marginTop: 'auto', fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>Estimated: 10-12 mins</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
