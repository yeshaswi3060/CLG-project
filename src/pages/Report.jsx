import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trophy, ArrowLeft, Loader2, Target, AlertCircle, TrendingUp, HelpCircle } from 'lucide-react';
import { Groq } from 'groq-sdk';
import { useInterview } from '../context/InterviewContext';

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;

export default function Report() {
  const navigate = useNavigate();
  const { analysis, mcqQuestions, userAnswers, score, detailedReport, setDetailedReport, sessionTranscript, setFinalScore } = useInterview();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const generateDetailedReport = async () => {
      // If report exists or we have no data, return
      if (detailedReport || (!sessionTranscript && (!mcqQuestions.length || userAnswers.length === 0))) return;
      
      setLoading(true);
      try {
        const groq = new Groq({ apiKey: GROQ_API_KEY, dangerouslyAllowBrowser: true });
        
        let prompt = "";
        
        if (sessionTranscript) {
          // VOICE OR CHAT EVALUATION
          prompt = `Act as an expert career auditor. Analyze the following interview dialogue transcript:
          Candidate Profile: ${JSON.stringify(analysis)}
          FULL TRANSCRIPT:
          ${sessionTranscript}
          
          Evaluate their performance and return a structured JSON report with these exact keys:
          - "pros": Array of 3 specific communication or technical strengths.
          - "cons": Array of 3 specific knowledge gaps or areas for improvement.
          - "focusAreas": Array of 3 actionable strategic topics.
          - "readinessSummary": A sophisticated 2-3 sentence professional conclusion.
          - "scorePercentage": int (0-100 based on their dialogue quality)`;
        } else {
          // MCQ EVALUATION
          const performanceData = mcqQuestions.map((q, i) => ({
            question: q.question,
            userAnswer: q.options[userAnswers[i]],
            correctAnswer: q.options[q.correctIndex],
            isCorrect: userAnswers[i] === q.correctIndex
          }));

          prompt = `Act as an expert career coach. Analyze the following MCQ interview performance:
          Candidate Profile: ${JSON.stringify(analysis)}
          Interview Performance: ${JSON.stringify(performanceData)}
          Overall Score: ${score}/100
          
          Generate a detailed JSON report with these exact keys:
          - "pros": Array of 3 specific strengths based on their answers and resume.
          - "cons": Array of 3 specific knowledge gaps or weaknesses identified.
          - "focusAreas": Array of 3 actionable topics they should study next.
          - "readinessSummary": A sophisticated 2-3 sentence professional conclusion.
          - "scorePercentage": int (the score already calculated)`;
        }

        const completion = await groq.chat.completions.create({
          messages: [{ role: 'user', content: prompt }],
          model: 'llama-3.3-70b-versatile',
          response_format: { type: 'json_object' },
        });

        const report = JSON.parse(completion.choices[0].message.content);
        setDetailedReport(report);
        if (sessionTranscript) {
          setFinalScore(report.scorePercentage);
        }
      } catch (err) {
        console.error("Failed to generate detailed report", err);
      } finally {
        setLoading(false);
      }
    };

    generateDetailedReport();
  }, [analysis, mcqQuestions, userAnswers, score, detailedReport, setDetailedReport, sessionTranscript, setFinalScore]);

  // If we have neither an MCQ score nor a transcript to analyze, something is wrong
  if (score === null && !sessionTranscript) {
    return (
      <div className="container" style={{ paddingTop: '8rem', textAlign: 'center' }}>
        <h2>No assessment data found.</h2>
        <button className="btn-primary" onClick={() => navigate('/')}>Return Home</button>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '6rem 0' }}>
      <header style={{ textAlign: 'center', marginBottom: '6rem' }}>
        <Trophy size={48} style={{ margin: '0 auto 2rem', opacity: 0.5 }} />
        <p style={{ color: 'var(--muted-foreground)', textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '0.875rem', marginBottom: '1rem' }}>Final Assessment Report</p>
        <div className="score-display">{score || (detailedReport && detailedReport.scorePercentage) || 0}</div>
        <p style={{ fontSize: '1.25rem', color: 'var(--muted-foreground)' }}>Document Index Score out of 100</p>
      </header>

      {loading ? (
        <div className="card" style={{ textAlign: 'center', padding: '4rem' }}>
          <Loader2 className="animate-spin" size={32} style={{ margin: '0 auto 1.5rem', opacity: 0.5 }} />
          <h3>AI Auditor is generating your detailed performance breakdown...</h3>
          <p>Analyzing technical gaps and cross-referencing with your profile matrix.</p>
        </div>
      ) : detailedReport ? (
        <main className="animate-fade">
          <div className="dashboard-grid">
            <section className="span-8">
              <div className="card" style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem', color: '#4ade80' }}>
                  <TrendingUp size={20} /> Identified Strengths (Pros)
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  {detailedReport.pros.map((pro, i) => (
                    <div key={i} style={{ paddingLeft: '1.5rem', borderLeft: '2px solid #4ade80' }}>
                      <p style={{ color: 'var(--foreground)' }}>{pro}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem', color: '#f87171' }}>
                  <AlertCircle size={20} /> Knowledge Gaps (Cons)
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  {detailedReport.cons.map((con, i) => (
                    <div key={i} style={{ paddingLeft: '1.5rem', borderLeft: '2px solid #f87171' }}>
                      <p style={{ color: 'var(--foreground)' }}>{con}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <aside className="span-4">
              <div className="card" style={{ marginBottom: '1.5rem', background: 'var(--secondary)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', color: 'var(--foreground)' }}>
                  <Target size={20} /> Strategic Focus Plan
                </div>
                <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {detailedReport.focusAreas.map((area, i) => (
                    <li key={i} style={{ display: 'flex', gap: '0.75rem', fontSize: '0.9rem' }}>
                      <div style={{ width: '6px', height: '6px', background: 'var(--ring)', borderRadius: '50%', marginTop: '6px' }}></div>
                      {area}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', color: 'var(--muted-foreground)' }}>
                  <HelpCircle size={20} /> Readiness Conclusion
                </div>
                <p style={{ fontSize: '0.9rem', lineHeight: '1.6', fontStyle: 'italic' }}>"{detailedReport.readinessSummary}"</p>
              </div>
              
              <button 
                className="btn-primary" 
                onClick={() => navigate('/')} 
                style={{ width: '100%', marginTop: '1rem' }}
              >
                Restart Session <ArrowLeft size={16} />
              </button>
            </aside>
          </div>
        </main>
      ) : null}
    </div>
  );
}
