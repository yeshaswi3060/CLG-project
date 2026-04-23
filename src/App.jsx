import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Analysis from './pages/Analysis';
import Selection from './pages/Selection';
import Interview from './pages/Interview';
import VoiceInterview from './pages/VoiceInterview';
import ChatInterview from './pages/ChatInterview';
import Report from './pages/Report';

// Simple Layout Wrapper
const Layout = ({ children }) => (
  <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
    {children}
  </div>
);

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/analysis" element={<Analysis />} />
        <Route path="/selection" element={<Selection />} />
        <Route path="/interview" element={<Interview />} />
        <Route path="/voice-interview" element={<VoiceInterview />} />
        <Route path="/chat-interview" element={<ChatInterview />} />
        <Route path="/report" element={<Report />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

export default App;
