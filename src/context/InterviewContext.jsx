import React, { createContext, useContext, useState, useEffect } from 'react';

const InterviewContext = createContext();

export const useInterview = () => {
  const context = useContext(InterviewContext);
  if (!context) throw new Error('useInterview must be used within an InterviewProvider');
  return context;
};

export const InterviewProvider = ({ children }) => {
  // Load state from localStorage on init
  const [data, setData] = useState(() => {
    const saved = localStorage.getItem('interview_data');
    return saved ? JSON.parse(saved) : {
      analysis: null,
      mcqQuestions: [],
      userAnswers: [],
      score: null,
      detailedReport: null,
      sessionTranscript: null // New: Unified transcript for Voice/Chat
    };
  });

  // Persist state whenever it changes
  useEffect(() => {
    localStorage.setItem('interview_data', JSON.stringify(data));
  }, [data]);

  const updateAnalysis = (analysis) => {
    setData(prev => ({ 
      ...prev, 
      analysis, 
      mcqQuestions: [], 
      userAnswers: [], 
      score: null, 
      detailedReport: null,
      sessionTranscript: null 
    }));
  };

  const updateMCQ = (questions) => {
    setData(prev => ({ 
      ...prev, 
      mcqQuestions: questions, 
      userAnswers: new Array(questions.length).fill(null), 
      score: null, 
      detailedReport: null,
      sessionTranscript: null
    }));
  };

  const submitAnswer = (index, answerIndex) => {
    setData(prev => {
      const newAnswers = [...prev.userAnswers];
      newAnswers[index] = answerIndex;
      return { ...prev, userAnswers: newAnswers };
    });
  };

  const setFinalScore = (score) => {
    setData(prev => ({ ...prev, score }));
  };

  const setDetailedReport = (report) => {
    setData(prev => ({ ...prev, detailedReport: report }));
  };

  const setSessionTranscript = (transcript) => {
    setData(prev => ({ ...prev, sessionTranscript: transcript }));
  };

  const resetAll = () => {
    setData({
      analysis: null,
      mcqQuestions: [],
      userAnswers: [],
      score: null,
      detailedReport: null,
      sessionTranscript: null
    });
    localStorage.removeItem('interview_data');
  };

  return (
    <InterviewContext.Provider value={{ 
      ...data, 
      updateAnalysis, 
      updateMCQ, 
      submitAnswer, 
      setFinalScore, 
      setDetailedReport, 
      setSessionTranscript,
      resetAll 
    }}>
      {children}
    </InterviewContext.Provider>
  );
};
