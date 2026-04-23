import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Briefcase, Layers, GraduationCap, ArrowRight, User } from 'lucide-react';
import { useInterview } from '../context/InterviewContext';

export default function Analysis() {
  const { analysis, resetAll } = useInterview();
  const navigate = useNavigate();

  if (!analysis) {
    return (
      <div className="container" style={{ paddingTop: '8rem', textAlign: 'center' }}>
        <h2>No analysis found.</h2>
        <button className="btn-primary" onClick={() => navigate('/')} style={{ marginTop: '2rem' }}>Go to Upload</button>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '6rem 0' }}>
      <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4rem', paddingBottom: '2rem', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: '40px', height: '40px', background: 'var(--secondary)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <User size={20} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.25rem' }}>{analysis.name}</h2>
            <p style={{ fontSize: '0.875rem' }}>Professional Audit Report</p>
          </div>
        </div>
        <button className="btn-secondary" onClick={() => { resetAll(); navigate('/'); }}>New Upload</button>
      </nav>

      <div className="dashboard-grid animate-fade" style={{ alignItems: 'start' }}>
        <section className="span-8">
          {/* Detailed Summary Card */}
          <div className="card" style={{ marginBottom: '1.5rem', padding: '2.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', color: 'var(--muted-foreground)', fontSize: '0.875rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              <Search size={16} /> Professional Narrative
            </div>
            <p style={{ color: 'var(--foreground)', fontSize: '1.1rem', lineHeight: '1.8', whiteSpace: 'pre-wrap' }}>
              {analysis.summary}
            </p>
          </div>

          {/* Full Experience Timeline */}
          <div className="card" style={{ padding: '2.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2.5rem', color: 'var(--muted-foreground)', fontSize: '0.875rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              <Briefcase size={16} /> Detailed Experience Matrix
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
              {Array.isArray(analysis.experience) ? analysis.experience.map((exp, i) => (
                <div key={i} style={{ position: 'relative', paddingLeft: '1.5rem', borderLeft: '1px solid var(--border)' }}>
                  <div style={{ position: 'absolute', left: '-5px', top: '5px', width: '9px', height: '9px', background: 'var(--foreground)', borderRadius: '50%' }}></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: '600' }}>{exp?.title || 'Position'}</h3>
                    <span style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)', background: 'var(--secondary)', padding: '0.2rem 0.6rem', borderRadius: '4px' }}>{exp?.period}</span>
                  </div>
                  <p style={{ color: 'var(--foreground)', fontSize: '0.9rem', fontWeight: '500', marginBottom: '1rem' }}>{exp?.company}</p>
                  <p style={{ fontSize: '0.95rem', color: 'var(--muted-foreground)', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>{exp?.description}</p>
                </div>
              )) : (
                <p>No detailed experience history available.</p>
              )}
            </div>
          </div>
        </section>

        {/* Sticky Sidebar */}
        <aside className="span-4" style={{ position: 'sticky', top: '2rem' }}>
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', color: 'var(--muted-foreground)' }}>
              <Layers size={16} /> Core Competencies
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {Array.isArray(analysis.skills) ? analysis.skills.map((s, i) => <span key={i} className="badge" style={{ padding: '0.4rem 0.8rem' }}>{s}</span>) : null}
            </div>
          </div>

          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem', color: 'var(--muted-foreground)' }}>
              <GraduationCap size={16} /> Academic History
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {Array.isArray(analysis.education) ? analysis.education.map((e, i) => (
                <div key={i}>
                  <p style={{ color: 'var(--foreground)', fontSize: '0.9rem', fontWeight: '600' }}>{e?.degree || e?.certification || (typeof e === 'string' ? e : 'Academic Detail')}</p>
                  <p style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)' }}>{e?.school || e?.institution || ''}</p>
                </div>
              )) : null}
            </div>
          </div>

          <div className="card" style={{ background: 'var(--foreground)', color: 'var(--background)', border: 'none' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '0.75rem' }}>Assessment Ready</h3>
            <p style={{ fontSize: '0.875rem', marginBottom: '2rem', opacity: 0.8 }}>We've mapped your 100% document profile. Ready to begin simulation?</p>
            <button className="btn-primary" onClick={() => navigate('/selection')} style={{ width: '100%', background: 'var(--background)', color: 'var(--foreground)' }}>
              Begin Interview <ArrowRight size={14} />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
