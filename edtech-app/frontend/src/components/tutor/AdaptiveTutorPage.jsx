import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../api/axiosInstance';
import PhysicsCanvas from './PhysicsCanvas';
import PhysicsProblemCard from './PhysicsProblemCard';
import CognitiveGapAnalyzer from './CognitiveGapAnalyzer';
import CustomFeedback from './CustomFeedback';
import StudentAnalytics from './StudentAnalytics';

const PHYSICS_TOPICS = [
  { id: 'Classical Mechanics', icon: '🍎', color: 'from-blue-500 to-cyan-400', description: 'Motion, Forces, Energy' },
  { id: 'Thermodynamics', icon: '🔥', color: 'from-orange-400 to-red-500', description: 'Heat, Temperature, Entropy' },
  { id: 'Electromagnetism', icon: '⚡', color: 'from-yellow-400 to-amber-500', description: 'Charges, Current, Fields' },
  { id: 'Optics', icon: '🔍', color: 'from-purple-500 to-pink-400', description: 'Light, Lenses, Waves' },
  { id: 'Modern Physics', icon: '⚛️', color: 'from-green-400 to-emerald-500', description: 'Quantum, Nuclear, Atoms' }
];

const TABS = [
  { id: 'learn', label: 'Learn', icon: '🎓', color: 'from-indigo-500 to-purple-500' },
  { id: 'gaps', label: 'Gaps', icon: '🧠', color: 'from-pink-500 to-rose-400' },
  { id: 'analytics', label: 'Analytics', icon: '📊', color: 'from-green-400 to-emerald-400' }
];

const DEMO_STUDENT = { studentId: 'student_001', name: 'Physics Student', className: '12' };

export default function AdaptiveTutorPage() {
  const [activeTab, setActiveTab] = useState('learn');
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [problems, setProblems] = useState([]);
  const [sessionId, setSessionId] = useState(null);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [profile, setProfile] = useState(null);
  const [gaps, setGaps] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [sessionResults, setSessionResults] = useState(null);
  const [showHint, setShowHint] = useState({});
  const [numProblems, setNumProblems] = useState(5);
  const [elapsedTime, setElapsedTime] = useState({});
  const timerRef = useRef({});

  useEffect(() => {
    initProfile();
    return () => {
      Object.values(timerRef.current).forEach(t => clearInterval(t));
    };
  }, []);

  const initProfile = async () => {
    try {
      const { data } = await api.post('/api/adaptive/profile', DEMO_STUDENT);
      setProfile(data.data);
      loadGaps();
    } catch (err) {
      console.error('Profile init failed:', err);
    }
  };

  const loadGaps = async () => {
    try {
      const { data } = await api.get(`/api/adaptive/gaps/${DEMO_STUDENT.studentId}`);
      setGaps(data.data.gaps || []);
    } catch (err) {
      console.error('Gaps load failed:', err);
    }
  };

  const handleGenerateProblems = async () => {
    if (!selectedTopic) return;
    setLoading(true);
    setError(null);
    setProblems([]);
    setAnswers({});
    setSubmitted(false);
    setFeedback(null);
    setSessionResults(null);

    try {
      const { data } = await api.post('/api/adaptive/generate', {
        studentId: DEMO_STUDENT.studentId,
        topic: selectedTopic,
        numProblems
      });

      setProblems(data.data.problems);
      setSessionId(data.data.sessionId);

      data.data.problems.forEach(p => {
        timerRef.current[p.id] = Date.now();
        setElapsedTime(prev => ({ ...prev, [p.id]: 0 }));
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate problems.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAnswer = useCallback((problemId, label) => {
    if (submitted) return;
    const timeTaken = timerRef.current[problemId]
      ? (Date.now() - timerRef.current[problemId]) / 1000
      : 0;

    setAnswers(prev => ({
      ...prev,
      [problemId]: { label, timeTaken }
    }));
  }, [submitted]);

  const handleSubmit = async () => {
    if (Object.keys(answers).length < problems.length) return;

    const submitAnswers = problems.map(p => ({
      problemId: p.id,
      selectedOption: answers[p.id]?.label,
      correctOption: p.correct_option,
      topic: p.concept,
      subtopic: p.subtopic,
      difficulty: p.difficulty_score >= 0.7 ? 'Advanced' : p.difficulty_score >= 0.4 ? 'Intermediate' : 'Beginner',
      timeTaken: answers[p.id]?.timeTaken || 0
    }));

    try {
      const { data } = await api.post('/api/adaptive/submit', {
        studentId: DEMO_STUDENT.studentId,
        sessionId,
        answers: submitAnswers
      });

      setSubmitted(true);
      setFeedback(data.data.feedback);
      setSessionResults(data.data);
      setProfile(data.data.profile);

      loadGaps();
    } catch (err) {
      setError('Failed to submit answers. Please try again.');
    }
  };

  const handleReset = () => {
    setProblems([]);
    setAnswers({});
    setSubmitted(false);
    setFeedback(null);
    setSessionResults(null);
    setError(null);
    setElapsedTime({});
    Object.values(timerRef.current).forEach(t => clearInterval(t));
    timerRef.current = {};
  };

  const correctCount = submitted
    ? problems.filter(p => answers[p.id]?.label === p.correct_option).length
    : 0;

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-md border border-white/30 dark:border-gray-700/50 rounded-3xl p-5 shadow-lg transition-colors"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 flex items-center justify-center text-white text-xl shadow-lg shadow-indigo-200 dark:shadow-indigo-900/30">
              🤖
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-gray-800 dark:text-gray-100">Adaptive Physics Tutor</h2>
              <p className="text-xs text-gray-400 dark:text-gray-500">AI-powered personalized learning with real-time analysis</p>
            </div>
          </div>
          {profile && (
            <div className="hidden md:flex items-center gap-3">
              <div className="text-right">
                <p className="text-[10px] text-gray-400 dark:text-gray-500">Current Level</p>
                <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400">{profile.currentDifficulty}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-cyan-400 flex items-center justify-center text-white text-sm font-bold shadow">
                {profile.totalCorrect || 0}
              </div>
            </div>
          )}
        </div>
      </motion.div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((tab) => (
          <motion.button
            key={tab.id}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === tab.id
                ? `bg-gradient-to-r ${tab.color} text-white shadow-lg`
                : 'bg-white/50 dark:bg-gray-800/50 text-gray-500 dark:text-gray-400 hover:bg-white/80 dark:hover:bg-gray-700/50 border border-white/30 dark:border-gray-700/50'
            }`}
          >
            <span>{tab.icon}</span>
            {tab.label}
          </motion.button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'learn' && (
          <motion.div
            key="learn"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-5"
          >
            {!selectedTopic ? (
              <div className="space-y-5">
                <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-md border border-white/30 dark:border-gray-700/50 rounded-2xl p-5 shadow-lg transition-colors">
                  <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 mb-2">Select a Physics Topic</h3>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mb-4">Choose a topic to begin your adaptive learning session</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {PHYSICS_TOPICS.map((topic) => (
                      <motion.button
                        key={topic.id}
                        whileHover={{ scale: 1.02, y: -2 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setSelectedTopic(topic.id)}
                        className="text-left p-4 rounded-2xl border border-white/30 dark:border-gray-700/50 bg-white/50 dark:bg-gray-900/50 hover:bg-white/80 dark:hover:bg-gray-700/50 transition-all group"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-2xl group-hover:scale-110 transition-transform">{topic.icon}</span>
                          <div>
                            <p className="text-sm font-bold text-gray-800 dark:text-gray-200">{topic.id}</p>
                            <p className="text-[10px] text-gray-400 dark:text-gray-500">{topic.description}</p>
                          </div>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </div>

                {problems.length === 0 && (
                  <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-md border border-white/30 dark:border-gray-700/50 rounded-2xl p-5 shadow-lg transition-colors">
                    <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 mb-3">How It Works</h3>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                      {[
                        { step: '1', icon: '🎯', title: 'Select Topic', desc: 'Choose a physics topic' },
                        { step: '2', icon: '🤖', title: 'AI Generates', desc: 'Problems tailored to your level' },
                        { step: '3', icon: '🧠', title: 'Solve & Analyze', desc: 'Get real-time gap analysis' },
                        { step: '4', icon: '📈', title: 'Adapt & Improve', desc: 'Difficulty adjusts dynamically' }
                      ].map((item) => (
                        <div key={item.step} className="p-3 bg-gradient-to-br from-indigo-50/80 to-purple-50/80 dark:from-indigo-900/30 dark:to-purple-900/30 rounded-xl border border-indigo-100/50 dark:border-indigo-800/30">
                          <span className="text-lg">{item.icon}</span>
                          <p className="text-xs font-bold text-gray-800 dark:text-gray-200 mt-2">{item.title}</p>
                          <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-1">{item.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-5">
                <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-md border border-white/30 dark:border-gray-700/50 rounded-2xl p-5 shadow-lg transition-colors">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => { setSelectedTopic(null); handleReset(); }}
                        className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 flex items-center justify-center text-gray-600 dark:text-gray-400 text-sm transition-all"
                      >
                        ←
                      </button>
                      <div>
                        <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200">
                          {PHYSICS_TOPICS.find(t => t.id === selectedTopic)?.icon} {selectedTopic}
                        </h3>
                        <p className="text-[10px] text-gray-400 dark:text-gray-500">Adaptive problem set generation</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={numProblems}
                        onChange={(e) => setNumProblems(Number(e.target.value))}
                        className="text-xs border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2 bg-white/50 dark:bg-gray-900/50 text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-indigo-400 transition-colors"
                      >
                        {[3, 5, 7, 10].map(n => (
                          <option key={n} value={n}>{n} Problems</option>
                        ))}
                      </select>
                      <button
                        onClick={handleGenerateProblems}
                        disabled={loading}
                        className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-4 py-2 rounded-xl text-xs font-semibold hover:shadow-lg hover:shadow-indigo-200 dark:hover:shadow-indigo-900/30 disabled:opacity-50 transition-all"
                      >
                        {loading ? 'Generating...' : 'Generate (AI)'}
                      </button>
                    </div>
                  </div>

                  {selectedTopic && (
                    <div className="mb-4">
                      <PhysicsCanvas type="projectile" params={{ angle: 45, velocity: 50, g: 9.8 }} />
                    </div>
                  )}
                </div>

                {error && (
                  <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-2xl px-4 py-3 text-sm text-red-700 dark:text-red-400">{error}</div>
                )}

                {submitted && feedback && (
                  <CustomFeedback feedback={feedback} profile={profile} sessionResults={sessionResults} />
                )}

                {submitted && problems.length > 0 && (
                  <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-md border border-white/30 dark:border-gray-700/50 rounded-2xl p-5 shadow-lg transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-white text-xl font-extrabold shadow-lg ${
                          correctCount === problems.length
                            ? 'bg-gradient-to-br from-green-400 to-emerald-500'
                            : correctCount >= problems.length / 2
                            ? 'bg-gradient-to-br from-yellow-400 to-orange-400'
                            : 'bg-gradient-to-br from-red-400 to-pink-400'
                        }`}>
                          {correctCount}/{problems.length}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-800 dark:text-gray-200">
                            {correctCount === problems.length ? 'Perfect Score!' :
                             correctCount >= problems.length / 2 ? 'Good Progress!' : 'Keep Learning!'}
                          </p>
                          <p className="text-xs text-gray-400 dark:text-gray-500">
                            {feedback?.recommendations?.length || 0} recommendations generated
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => { handleReset(); }}
                        className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:shadow-lg hover:shadow-indigo-200 dark:hover:shadow-indigo-900/30 transition-all"
                      >
                        New Session
                      </button>
                    </div>
                  </div>
                )}

                {problems.length > 0 && (
                  <div className="space-y-4">
                    {problems.map((problem, idx) => (
                      <PhysicsProblemCard
                        key={problem.id}
                        problem={problem}
                        index={idx}
                        selectedOption={answers[problem.id]?.label}
                        onSelect={handleSelectAnswer}
                        submitted={submitted}
                        showHint={showHint[problem.id]}
                        onToggleHint={() => setShowHint(prev => ({ ...prev, [problem.id]: !prev[problem.id] }))}
                      />
                    ))}

                    {!submitted && (
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleSubmit}
                        disabled={Object.keys(answers).length < problems.length}
                        className="w-full bg-gradient-to-r from-green-400 to-emerald-500 text-white py-3 rounded-2xl font-bold text-sm hover:shadow-lg hover:shadow-green-200 dark:hover:shadow-green-900/30 disabled:opacity-50 transition-all"
                      >
                        Submit All ({Object.keys(answers).length}/{problems.length})
                      </motion.button>
                    )}
                  </div>
                )}

                {!loading && !error && problems.length === 0 && !submitted && (
                  <div className="text-center py-8">
                    <p className="text-3xl mb-2">🚀</p>
                    <p className="text-sm text-gray-400 dark:text-gray-500">Click "Generate (AI)" to start your adaptive session</p>
                    <p className="text-xs text-gray-300 dark:text-gray-600 mt-1">Problems will be tailored to your current level</p>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'gaps' && (
          <motion.div
            key="gaps"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <CognitiveGapAnalyzer
              gaps={gaps}
              totalAttempted={profile?.totalProblemsAttempted || 0}
              overallAccuracy={profile?.totalProblemsAttempted > 0
                ? ((profile.totalCorrect / profile.totalProblemsAttempted) * 100).toFixed(1)
                : 50}
            />
          </motion.div>
        )}

        {activeTab === 'analytics' && (
          <motion.div
            key="analytics"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <StudentAnalytics studentId={DEMO_STUDENT.studentId} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
