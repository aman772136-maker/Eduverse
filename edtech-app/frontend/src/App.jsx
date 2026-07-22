import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import Sidebar from './components/layout/Sidebar';
import StudentDashboard from './components/student/StudentDashboard';
import AdminPanel from './components/admin/AdminPanel';
import AdaptiveTutorPage from './components/tutor/AdaptiveTutorPage';
import EssayGradingPage from './components/essay/EssayGradingPage';

export default function App() {
  const [className, setClass] = useState('10');
  const [subject, setSubject] = useState('English');
  const [selectedChapterId, setSelectedChapterId] = useState(null);
  const [selectedChapter, setSelectedChapter] = useState(null);

  const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  const handleSelectChapter = (id) => {
    setSelectedChapterId(id);
    fetch(`${API_BASE}/api/chapters/${id}`)
      .then((r) => r.json())
      .then((d) => setSelectedChapter(d.data))
      .catch(() => {});
  };

  return (
    <ThemeProvider>
      <BrowserRouter>
        <div className="flex min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100 dark:from-gray-900 dark:via-slate-900 dark:to-gray-900 transition-colors duration-300">
          <Sidebar
            className={className}
            setClass={setClass}
            subject={subject}
            setSubject={setSubject}
            selectedChapterId={selectedChapterId}
            onSelectChapter={handleSelectChapter}
          />
          <main className="flex-1 p-6 overflow-y-auto">
            <Routes>
              <Route path="/student" element={<StudentDashboard selectedChapter={selectedChapter} />} />
              <Route path="/admin" element={<AdminPanel />} />
              <Route path="/tutor" element={<AdaptiveTutorPage />} />
              <Route path="/essay-grading" element={<EssayGradingPage />} />
              <Route path="*" element={<Navigate to="/student" replace />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </ThemeProvider>
  );
}
