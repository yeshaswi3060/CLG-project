import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useInterview } from '../context/InterviewContext';

export default function Interview() {
  const navigate = useNavigate();
  const { mcqQuestions, userAnswers, submitAnswer, setFinalScore } = useInterview();
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!mcqQuestions || mcqQuestions.length === 0) {
    return (
      <div className="container" style={{ paddingTop: '8rem', textAlign: 'center' }}>
        <h2>Invalid Session.</h2>
        <button className="btn-primary" onClick={() => navigate('/selection')}>Back to Selection</button>
      </div>
    );
  }

  const q = mcqQuestions[currentIndex];

  const handleNext = () => {
    if (currentIndex < 9) {
      setCurrentIndex(currentIndex + 1);
    } else {
      // Calculate final score
      let score = 0;
      userAnswers.forEach((ans, idx) => {
        if (ans === mcqQuestions[idx].correctIndex) score += 10;
      });
      setFinalScore(score);
      navigate('/report');
    }
  };

  return (
    <div className="container" style={{ paddingTop: '8rem', maxWidth: '800px' }}>
      <header style={{ marginBottom: '4rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <p style={{ fontSize: '0.875rem', color: 'var(--muted-foreground)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Technical Assessment</p>
          <h2 style={{ fontSize: '2rem' }}>Question {currentIndex + 1} of 10</h2>
        </div>
        <div style={{ fontSize: '0.875rem', color: 'var(--muted-foreground)' }}>
          Progress: {Math.round(((currentIndex) / 10) * 100)}%
        </div>
      </header>

      <main className="animate-fade">
        <div className="card" style={{ marginBottom: '2.5rem', padding: '2.5rem' }}>
          <p style={{ fontSize: '1.25rem', color: 'var(--foreground)', lineHeight: '1.6' }}>{q.question}</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '4rem' }}>
          {q.options.map((opt, i) => (
            <button 
              key={i} 
              className={`mcq-option ${userAnswers[currentIndex] === i ? 'selected' : ''}`}
              onClick={() => submitAnswer(currentIndex, i)}
            >
              <div className="mcq-option-letter">{String.fromCharCode(65 + i)}</div>
              {opt}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button 
            className="btn-primary" 
            disabled={userAnswers[currentIndex] === null}
            onClick={handleNext}
          >
            {currentIndex === 9 ? 'Finish Assessment' : 'Next Question'} <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
