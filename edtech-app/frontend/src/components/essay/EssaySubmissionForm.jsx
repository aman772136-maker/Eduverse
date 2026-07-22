import React, { useState } from 'react';
import { motion } from 'framer-motion';
import api from '../../api/axiosInstance';

export default function EssaySubmissionForm({ rubrics, selectedRubric, subject, className, onGraded }) {
  const [essayText, setEssayText] = useState('');
  const [studentName, setStudentName] = useState('');
  const [chapterTitle, setChapterTitle] = useState('');
  const [rubricId, setRubricId] = useState(selectedRubric?._id || '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState('');

  const handleSubmit = async () => {
    if (!essayText.trim()) {
      setError('Please enter the essay text.');
      return;
    }
    if (!rubricId) {
      setError('Please select a rubric.');
      return;
    }

    setSubmitting(true);
    setError(null);
    setProgress('Submitting essay for AI grading...');

    try {
      const { data } = await api.post('/api/essay-grading/grade', {
        essayText: essayText.trim(),
        studentName: studentName.trim() || 'Anonymous',
        className,
        subject,
        chapterTitle: chapterTitle.trim(),
        rubricId
      });

      setProgress('Grading complete!');
      setEssayText('');
      setStudentName('');
      setChapterTitle('');
      onGraded(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to grade essay. Please try again.');
      setProgress('');
    } finally {
      setSubmitting(false);
    }
  };

  const wordCount = essayText.trim().split(/\s+/).filter(Boolean).length;
  const charCount = essayText.length;

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">Submit Essay for Grading</h2>

      {error && (
        <p className="text-xs text-red-500 bg-red-50 dark:bg-red-900/30 dark:text-red-400 rounded-xl px-3 py-2">{error}</p>
      )}

      <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-md border border-white/30 dark:border-gray-700/50 rounded-2xl p-5 space-y-4 shadow-lg">
        {/* Student Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            type="text"
            placeholder="Student Name (optional)"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            className="text-sm border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2 bg-white/50 dark:bg-gray-800/50 text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-indigo-400 focus:border-transparent"
          />
          <input
            type="text"
            placeholder="Chapter / Topic (optional)"
            value={chapterTitle}
            onChange={(e) => setChapterTitle(e.target.value)}
            className="text-sm border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2 bg-white/50 dark:bg-gray-800/50 text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-indigo-400 focus:border-transparent"
          />
          <select
            value={rubricId}
            onChange={(e) => setRubricId(e.target.value)}
            className="text-sm border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2 bg-white/50 dark:bg-gray-800/50 text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-indigo-400 focus:border-transparent"
          >
            <option value="">Select Rubric</option>
            {rubrics.map(r => (
              <option key={r._id} value={r._id}>{r.title} ({r.maxScore} pts)</option>
            ))}
          </select>
        </div>

        {/* Essay Text */}
        <div className="space-y-1">
          <textarea
            placeholder="Paste or type the essay here..."
            value={essayText}
            onChange={(e) => setEssayText(e.target.value)}
            rows={16}
            className="w-full text-sm border border-gray-200 dark:border-gray-600 rounded-xl px-4 py-3 bg-white/50 dark:bg-gray-800/50 text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-indigo-400 focus:border-transparent resize-y font-serif leading-relaxed"
          />
          <div className="flex justify-between text-[11px] text-gray-400 dark:text-gray-500">
            <span>{wordCount} words</span>
            <span>{charCount} characters</span>
          </div>
        </div>

        {/* Selected Rubric Preview */}
        {rubricId && rubrics.find(r => r._id === rubricId) && (
          <div className="bg-indigo-50/50 dark:bg-indigo-900/20 rounded-xl p-3 border border-indigo-100 dark:border-indigo-800/30">
            <p className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-1">Rubric Criteria</p>
            <div className="flex flex-wrap gap-1">
              {rubrics.find(r => r._id === rubricId).criteria.map((c, i) => (
                <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-800/40 text-indigo-600 dark:text-indigo-300">
                  {c.name} ({c.weight}%)
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Submit */}
        <div className="flex items-center gap-3 pt-2">
          <button
            onClick={handleSubmit}
            disabled={submitting || !essayText.trim() || !rubricId}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 text-white text-sm font-semibold hover:shadow-lg disabled:opacity-50 transition-all"
          >
            {submitting ? 'Grading...' : 'Submit & Grade'}
          </button>
          {progress && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-xs text-indigo-500 dark:text-indigo-400 font-medium"
            >
              {progress}
            </motion.p>
          )}
        </div>
      </div>
    </div>
  );
}
