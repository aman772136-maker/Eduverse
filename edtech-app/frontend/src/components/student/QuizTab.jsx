import React, { useState } from 'react';
import { motion } from 'framer-motion';
import api from '../../api/axiosInstance';
import { sampleQuestions } from '../../data/sampleQuestions';

const OPTION_LABELS = ['A', 'B', 'C', 'D'];

export default function QuizTab({ chapter }) {
  const [context, setContext] = useState(
    `Chapter ${chapter.chapter_number}: ${chapter.chapter_name}\nSubject: ${chapter.subject}\nClass: ${chapter.class_name}`
  );
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [numQuestions, setNumQuestions] = useState(5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setQuestions([]);
    setAnswers({});
    setSubmitted(false);
    try {
      const { data } = await api.post('/api/quizzes/generate', {
        curriculum_context: context,
        subject: chapter.subject,
        difficulty,
        num_questions: numQuestions
      });
      setQuestions(data.data.questions);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate quiz.');
    } finally {
      setLoading(false);
    }
  };

  const handleLoadSample = () => {
    setError(null);
    setQuestions(sampleQuestions);
    setAnswers({});
    setSubmitted(false);
  };

  const handleSelect = (qId, label) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qId]: label }));
  };

  const handleSubmit = () => {
    if (Object.keys(answers).length < questions.length) return;
    setSubmitted(true);
  };

  const handleReset = () => {
    setQuestions([]);
    setAnswers({});
    setSubmitted(false);
    setError(null);
  };

  const score = submitted ? questions.filter((q) => answers[q.id] === q.correct_option).length : 0;

  return (
    <div className="space-y-6">
      {/* Config */}
      <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-md border border-white/30 dark:border-gray-700/50 rounded-2xl p-5 space-y-4 shadow-lg transition-colors">
        <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">Generate Quiz</h3>
        <textarea
          rows={3}
          value={context}
          onChange={(e) => setContext(e.target.value)}
          className="w-full border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-400 focus:border-transparent resize-none bg-white/50 dark:bg-gray-900/50 text-gray-700 dark:text-gray-300 transition-colors"
          placeholder="Describe the curriculum content..."
        />
        <div className="grid grid-cols-2 gap-3">
          <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="text-xs border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2 bg-white/50 dark:bg-gray-900/50 text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-indigo-400 transition-colors">
            <option>Beginner</option>
            <option>Intermediate</option>
            <option>Advanced</option>
          </select>
          <select value={numQuestions} onChange={(e) => setNumQuestions(Number(e.target.value))} className="text-xs border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2 bg-white/50 dark:bg-gray-900/50 text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-indigo-400 transition-colors">
            {[3, 5, 7, 10].map((n) => <option key={n} value={n}>{n} Questions</option>)}
          </select>
        </div>
        <div className="flex gap-2">
          <button onClick={handleGenerate} disabled={loading || !context.trim()} className="flex-1 bg-gradient-to-r from-indigo-500 to-purple-500 text-white py-2.5 rounded-xl font-medium text-sm hover:shadow-lg hover:shadow-indigo-200 dark:hover:shadow-indigo-900/30 disabled:opacity-50 transition-all">
            {loading ? 'Generating...' : 'Generate (AI)'}
          </button>
          <button onClick={handleLoadSample} disabled={loading} className="flex-1 border-2 border-indigo-300 dark:border-indigo-600 text-indigo-600 dark:text-indigo-400 py-2.5 rounded-xl font-medium text-sm hover:bg-indigo-50 dark:hover:bg-indigo-900/30 disabled:opacity-50 transition-all">
            Sample Quiz
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-2xl px-4 py-3 text-sm text-red-700 dark:text-red-400">{error}</div>
      )}

      {submitted && (
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className={`rounded-2xl px-5 py-4 text-center shadow-lg ${score === questions.length ? 'bg-gradient-to-r from-green-400 to-emerald-400 text-white' : score >= questions.length / 2 ? 'bg-gradient-to-r from-yellow-400 to-orange-400 text-white' : 'bg-gradient-to-r from-red-400 to-pink-400 text-white'}`}>
          <p className="text-2xl font-extrabold">{score} / {questions.length}</p>
          <p className="text-sm mt-1 opacity-90">{score === questions.length ? 'Perfect!' : score >= questions.length / 2 ? 'Good effort!' : 'Keep practicing!'}</p>
          <button onClick={handleReset} className="mt-2 text-sm font-semibold underline">Generate Another</button>
        </motion.div>
      )}

      {questions.length > 0 && (
        <div className="space-y-4">
          {questions.map((q) => {
            const selected = answers[q.id];
            const isCorrect = submitted && selected === q.correct_option;
            const isWrong = submitted && selected && selected !== q.correct_option;
            return (
              <motion.div key={q.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-md border border-white/30 dark:border-gray-700/50 rounded-2xl p-5 space-y-3 shadow-lg transition-colors">
                <p className="text-sm font-semibold text-gray-800 dark:text-gray-200"><span className="text-indigo-500 dark:text-indigo-400 mr-1">Q{q.id}.</span>{q.question}</p>
                <div className="grid grid-cols-1 gap-2">
                  {q.options.map((opt, idx) => {
                    const label = OPTION_LABELS[idx];
                    const isSelected = selected === label;
                    const isCorrectOpt = q.correct_option === label;
                    let s = 'border-gray-200 dark:border-gray-600 hover:border-indigo-300 dark:hover:border-indigo-500 hover:bg-indigo-50/50 dark:hover:bg-indigo-900/20';
                    if (submitted && isCorrectOpt) s = 'border-green-400 bg-green-50 dark:bg-green-900/30';
                    else if (submitted && isSelected && isWrong) s = 'border-red-400 bg-red-50 dark:bg-red-900/30';
                    else if (isSelected) s = 'border-indigo-400 bg-indigo-50 dark:bg-indigo-900/30';
                    return (
                      <button key={label} onClick={() => handleSelect(q.id, label)} disabled={submitted} className={`text-left px-4 py-2.5 rounded-xl border text-sm transition-all ${s}`}>
                        <span className="font-medium mr-2 text-gray-600 dark:text-gray-400">{label}.</span>
                        <span className="text-gray-700 dark:text-gray-300">{opt}</span>
                        {submitted && isCorrectOpt && <span className="ml-2 text-green-600 dark:text-green-400 font-bold">✓</span>}
                        {submitted && isSelected && isWrong && <span className="ml-2 text-red-600 dark:text-red-400 font-bold">✗</span>}
                      </button>
                    );
                  })}
                </div>
                {submitted && q.explanation && (
                  <div className="bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-xl px-4 py-3 text-xs text-blue-800 dark:text-blue-300">
                    <span className="font-semibold">Explanation:</span> {q.explanation}
                  </div>
                )}
              </motion.div>
            );
          })}
          {!submitted && (
            <button onClick={handleSubmit} disabled={Object.keys(answers).length < questions.length} className="w-full bg-gradient-to-r from-green-400 to-emerald-500 text-white py-2.5 rounded-xl font-medium text-sm hover:shadow-lg hover:shadow-green-200 dark:hover:shadow-green-900/30 disabled:opacity-50 transition-all">
              Check Answers ({Object.keys(answers).length}/{questions.length})
            </button>
          )}
        </div>
      )}

      {!loading && !error && questions.length === 0 && (
        <p className="text-center text-sm text-gray-400 dark:text-gray-500 py-8">Configure parameters and click Generate, or try Sample Quiz.</p>
      )}
    </div>
  );
}
