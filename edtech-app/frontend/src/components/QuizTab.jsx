import React, { useState } from 'react';
import api from '../api/axiosInstance';
import { sampleQuestions } from '../data/sampleQuestions';

const DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced'];
const QUESTION_COUNTS = [3, 5, 7, 10];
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
      const { data } = await api.post('/quizzes/generate', {
        curriculum_context: context,
        subject: chapter.subject,
        difficulty,
        num_questions: numQuestions
      });
      setQuestions(data.data.questions);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to generate quiz. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (questionId, optionLabel) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionLabel }));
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

  const handleLoadSample = () => {
    setError(null);
    setQuestions(sampleQuestions);
    setAnswers({});
    setSubmitted(false);
  };

  const score = submitted
    ? questions.filter((q) => answers[q.id] === q.correct_option).length
    : 0;

  return (
    <div className="space-y-6">
      {/* Quiz Config Form */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-5 space-y-4">
        <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide">Generate Quiz</h3>

        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">Curriculum Context</label>
          <textarea
            rows={4}
            value={context}
            onChange={(e) => setContext(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
            placeholder="Paste or describe the curriculum content for quiz generation..."
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Difficulty</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500"
            >
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Questions</label>
            <select
              value={numQuestions}
              onChange={(e) => setNumQuestions(Number(e.target.value))}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500"
            >
              {QUESTION_COUNTS.map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>
        </div>

        <button
          onClick={handleGenerate}
          disabled={loading || !context.trim()}
          className="w-full bg-indigo-600 text-white py-2.5 rounded-lg font-medium text-sm hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Generating Quiz...
            </span>
          ) : (
            'Generate Quiz (AI)'
          )}
        </button>

        <button
          onClick={handleLoadSample}
          disabled={loading}
          className="w-full bg-white border border-indigo-600 text-indigo-600 py-2.5 rounded-lg font-medium text-sm hover:bg-indigo-50 disabled:opacity-50 transition-colors"
        >
          Load Sample Quiz
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Score Summary */}
      {submitted && (
        <div className={`rounded-lg px-5 py-4 text-center ${
          score === questions.length
            ? 'bg-green-50 border border-green-200'
            : score >= questions.length / 2
              ? 'bg-yellow-50 border border-yellow-200'
              : 'bg-red-50 border border-red-200'
        }`}>
          <p className="text-2xl font-bold text-gray-800">
            {score} / {questions.length}
          </p>
          <p className="text-sm text-gray-600 mt-1">
            {score === questions.length
              ? 'Perfect score! Excellent work!'
              : score >= questions.length / 2
                ? 'Good effort! Review the explanations below.'
                : 'Keep practicing! Review the explanations below.'}
          </p>
          <button
            onClick={handleReset}
            className="mt-3 text-sm text-indigo-600 font-medium hover:underline"
          >
            Generate Another Quiz
          </button>
        </div>
      )}

      {/* Questions */}
      {questions.length > 0 && (
        <div className="space-y-5">
          {questions.map((q) => {
            const selected = answers[q.id];
            const isCorrect = submitted && selected === q.correct_option;
            const isWrong = submitted && selected && selected !== q.correct_option;

            return (
              <div key={q.id} className="bg-white border border-gray-200 rounded-lg p-5 space-y-3">
                <p className="text-sm font-semibold text-gray-800">
                  <span className="text-indigo-600 mr-1">Q{q.id}.</span> {q.question}
                </p>

                <div className="grid grid-cols-1 gap-2">
                  {q.options.map((opt, idx) => {
                    const label = OPTION_LABELS[idx];
                    const isSelected = selected === label;
                    const isCorrectOption = q.correct_option === label;

                    let optStyle = 'border-gray-200 hover:border-indigo-300 hover:bg-indigo-50';
                    if (submitted && isCorrectOption) {
                      optStyle = 'border-green-400 bg-green-50';
                    } else if (submitted && isSelected && isWrong) {
                      optStyle = 'border-red-400 bg-red-50';
                    } else if (isSelected) {
                      optStyle = 'border-indigo-400 bg-indigo-50';
                    }

                    return (
                      <button
                        key={label}
                        onClick={() => handleSelect(q.id, label)}
                        disabled={submitted}
                        className={`text-left px-4 py-2.5 rounded-lg border text-sm transition-colors ${optStyle}`}
                      >
                        <span className="font-medium mr-2">{label}.</span>
                        {opt}
                        {submitted && isCorrectOption && (
                          <span className="ml-2 text-green-600 font-semibold">&#10003;</span>
                        )}
                        {submitted && isSelected && isWrong && (
                          <span className="ml-2 text-red-600 font-semibold">&#10007;</span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Explanation */}
                {submitted && q.explanation && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-xs text-blue-800">
                    <span className="font-semibold">Explanation:</span> {q.explanation}
                  </div>
                )}
              </div>
            );
          })}

          {/* Submit button */}
          {!submitted && (
            <button
              onClick={handleSubmit}
              disabled={Object.keys(answers).length < questions.length}
              className="w-full bg-green-600 text-white py-2.5 rounded-lg font-medium text-sm hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Check Answers ({Object.keys(answers).length}/{questions.length})
            </button>
          )}
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && questions.length === 0 && (
        <p className="text-center text-sm text-gray-400 py-8">
          Configure the quiz parameters and click "Generate Quiz (AI)", or try the "Load Sample Quiz" button above.
        </p>
      )}
    </div>
  );
}
