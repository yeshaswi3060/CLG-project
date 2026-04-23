import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, ArrowRight, ShieldCheck } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';
import Tesseract from 'tesseract.js';
import { Groq } from 'groq-sdk';
import { useInterview } from '../context/InterviewContext';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;
const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;

export default function Home() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();
  const { updateAnalysis } = useInterview();

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError(null);
    }
  };

  const startAnalysis = async () => {
    if (!file) return;
    if (!GROQ_API_KEY) {
      setError("Infrastructure Error: API credentials missing.");
      return;
    }

    setLoading(true);
    setLoadingStep('Initializing processing engine...');
    setProgress(10);
    
    try {
      let extractedText = '';

      if (file.type === 'application/pdf') {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        setProgress(30);
        for (let i = 1; i <= pdf.numPages; i++) {
            setLoadingStep(`Deep scanning page ${i} of ${pdf.numPages}...`);
            const page = await pdf.getPage(i);
            const content = await page.getTextContent();
            extractedText += `\n--- PAGE ${i} START ---\n`;
            extractedText += content.items.map(item => item.str).join(' ');
            extractedText += `\n--- PAGE ${i} END ---\n`;
            setProgress(30 + ((i / pdf.numPages) * 40));
        }
      } else if (file.type.startsWith('image/')) {
        setLoadingStep('Running OCR text extraction...');
        const { data: { text } } = await Tesseract.recognize(file, 'eng', {
          logger: m => {
            if (m.status === 'recognizing text') {
              setProgress(30 + (m.progress * 40));
            }
          }
        });
        extractedText = text;
      }

      if (!extractedText || extractedText.trim().length < 10) {
        throw new Error("Quality check failed: Content extraction incomplete.");
      }

      setLoadingStep('Synthesizing EXHAUSTIVE professional profile...');
      setProgress(85);
      
      const groq = new Groq({ apiKey: GROQ_API_KEY, dangerouslyAllowBrowser: true });
      
      const completion = await groq.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: `You are an elite document analyst. Your goal is to EXHAUSTIVELY analyze the provided resume text. 
            Do NOT summarize. Do NOT omit any technical details, project bullets, or specific dates. 
            Capture every single accomplishment from every single page.
            
            Format as JSON with keys: 
            - name
            - email
            - summary: (A long, comprehensive narrative of their professional identity)
            - skills: (A complete array of every technical skill/tool mentioned)
            - experience: (Array of objects for every role, ensuring ALL bullet points from ALL pages are included)
            - education: (Array of all certifications and degrees)`
          },
          { role: 'user', content: `FULL RESUME SOURCE DATA:\n${extractedText}` },
        ],
        model: 'llama-3.3-70b-versatile',
        response_format: { type: 'json_object' },
      });

      const analysisResult = JSON.parse(completion.choices[0].message.content);
      updateAnalysis(analysisResult);
      setProgress(100);
      navigate('/analysis');
    } catch (err) {
      setError(err.message || "An unexpected error occurred during processing.");
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start' }}>
        <h2 style={{ marginBottom: '0.5rem' }}>Processing Report</h2>
        <p style={{ marginBottom: '2rem' }}>{loadingStep}</p>
        <div style={{ width: '100%', maxWidth: '400px', height: '4px', background: 'var(--muted)', borderRadius: '2px', overflow: 'hidden' }}>
          <div style={{ height: '100%', background: 'var(--foreground)', width: `${progress}%`, transition: 'width 0.3s ease' }}></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: '8rem' }}>
      <header style={{ marginBottom: '6rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', color: 'var(--muted-foreground)', fontSize: '0.875rem' }}>
          <ShieldCheck size={16} /> Enterprise Grade Analysis
        </div>
        <h1>Hire Smarter. <br /> AI Document Processing.</h1>
        <p style={{ fontSize: '1.125rem', maxWidth: '500px' }}>
          Professional-grade resume analysis and interview prep platform. Powered by state-of-the-art Large Language Models.
        </p>
      </header>

      <main style={{ maxWidth: '600px' }}>
        <div 
          className={`upload-area ${file ? 'active' : ''}`} 
          onClick={() => fileInputRef.current.click()} 
          style={{ marginBottom: '2rem' }}
        >
          {file ? (
            <div className="animate-fade">
              <p style={{ color: 'var(--foreground)', fontWeight: '500', marginBottom: '0.5rem' }}>{file.name}</p>
              <button className="btn-secondary" onClick={(e) => { e.stopPropagation(); setFile(null); }}>Remove file</button>
            </div>
          ) : (
            <div>
              <Upload style={{ margin: '0 auto 1.5rem', opacity: 0.5 }} />
              <p style={{ color: 'var(--foreground)', fontWeight: '500' }}>Drop resume file here</p>
              <p style={{ fontSize: '0.875rem' }}>Supports documents and images</p>
            </div>
          )}
          <input type="file" ref={fileInputRef} onChange={handleFileChange} accept=".pdf,image/*" style={{ display: 'none' }} />
        </div>
        <button className="btn-primary" disabled={!file} onClick={startAnalysis}>
          Start Analysis <ArrowRight size={16} />
        </button>
        {error && <p style={{ color: '#f87171', marginTop: '1.5rem', fontSize: '0.875rem' }}>{error}</p>}
      </main>
    </div>
  );
}
