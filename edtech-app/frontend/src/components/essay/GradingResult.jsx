import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const FEEDBACK_COLORS = {
  praise: { bg: 'bg-green-50 dark:bg-green-900/20', border: 'border-green-200 dark:border-green-800/40', icon: '🌟', text: 'text-green-700 dark:text-green-300', label: 'Praise' },
  suggestion: { bg: 'bg-blue-50 dark:bg-blue-900/20', border: 'border-blue-200 dark:border-blue-800/40', icon: '💡', text: 'text-blue-700 dark:text-blue-300', label: 'Suggestion' },
  correction: { bg: 'bg-amber-50 dark:bg-amber-900/20', border: 'border-amber-200 dark:border-amber-800/40', icon: '✏️', text: 'text-amber-700 dark:text-amber-300', label: 'Correction' },
  question: { bg: 'bg-purple-50 dark:bg-purple-900/20', border: 'border-purple-200 dark:border-purple-800/40', icon: '❓', text: 'text-purple-700 dark:text-purple-300', label: 'Question' }
};

function ScoreBar({ score, maxScore, label, feedback }) {
  const pct = maxScore > 0 ? (score / maxScore) * 100 : 0;
  const color = pct >= 75 ? 'from-green-400 to-emerald-500' : pct >= 50 ? 'from-yellow-400 to-amber-500' : 'from-red-400 to-rose-500';
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">{label}</span>
        <span className="text-xs font-bold text-gray-800 dark:text-gray-200">{score}/{maxScore}</span>
      </div>
      <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className={`h-full bg-gradient-to-r ${color} rounded-full`}
        />
      </div>
      {feedback && (
        <p className="text-[11px] text-gray-500 dark:text-gray-400 italic">{feedback}</p>
      )}
    </div>
  );
}

export default function GradingResult({ submission, onBack }) {
  const [activeFeedbackType, setActiveFeedbackType] = useState('all');
  const [expandedLine, setExpandedLine] = useState(null);

  if (!submission) {
    return (
      <div className="text-center py-16">
        <p className="text-4xl mb-2">📊</p>
        <p className="text-sm text-gray-400 dark:text-gray-500">No essay selected. Submit one or pick from history.</p>
      </div>
    );
  }

  if (submission.status === 'pending') {
    return (
      <div className="text-center py-16">
        <div className="inline-block w-8 h-8 border-4 border-indigo-400 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-sm text-gray-500 dark:text-gray-400">Grading in progress...</p>
      </div>
    );
  }

  if (submission.status === 'error') {
    return (
      <div className="text-center py-16">
        <p className="text-4xl mb-2">⚠️</p>
        <p className="text-sm text-red-500 dark:text-red-400">Grading failed. Please try again.</p>
        <button onClick={onBack} className="mt-4 px-4 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all">
          Back to History
        </button>
      </div>
    );
  }

  const essayParagraphs = submission.essayText.split('\n').filter(p => p.trim().length > 0);
  const feedbackTypes = ['all', 'praise', 'suggestion', 'correction', 'question'];

  const filteredFeedbacks = activeFeedbackType === 'all'
    ? submission.lineFeedbacks
    : submission.lineFeedbacks.filter(lf => lf.type === activeFeedbackType);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <button onClick={onBack} className="text-xs text-indigo-500 hover:text-indigo-600 font-semibold mb-1">← Back to History</button>
          <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">
            Grading Result — {submission.studentName}
          </h2>
          <p className="text-xs text-gray-400 dark:text-gray-500">
            {submission.rubricTitle} · {submission.subject} · Class {submission.className}
          </p>
        </div>
        <div className="text-right">
          <div className="text-3xl font-extrabold text-gray-800 dark:text-gray-100">
            {submission.overallScore}
            <span className="text-lg text-gray-400 dark:text-gray-500">/{submission.maxScore}</span>
          </div>
          <p className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider">Overall Score</p>
        </div>
      </div>

      {/* Overall Feedback */}
      {submission.overallFeedback && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 border border-indigo-200 dark:border-indigo-800/30 rounded-2xl p-4">
          <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-1">Overall Feedback</p>
          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{submission.overallFeedback}</p>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Criterion Scores */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">Criterion Scores</h3>
          <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-md border border-white/30 dark:border-gray-700/50 rounded-2xl p-5 space-y-4 shadow-lg">
            {submission.criterionScores.map((cs, i) => (
              <ScoreBar key={i} score={cs.score} maxScore={cs.maxScore} label={cs.criterionName} feedback={cs.feedback} />
            ))}
          </div>
        </div>

        {/* Right: Line-by-Line Feedback */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">Line-by-Line Feedback</h3>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 font-medium">
              {filteredFeedbacks.length} items
            </span>
          </div>

          {/* Filter */}
          <div className="flex gap-1 flex-wrap">
            {feedbackTypes.map(type => (
              <button
                key={type}
                onClick={() => setActiveFeedbackType(type)}
                className={`text-[10px] px-2.5 py-1 rounded-full font-semibold transition-all ${
                  activeFeedbackType === type
                    ? 'bg-indigo-500 text-white'
                    : 'bg-white/50 dark:bg-gray-800/50 text-gray-400 dark:text-gray-500 hover:bg-white/80 dark:hover:bg-gray-700/50'
                }`}
              >
                {type === 'all' ? 'All' : FEEDBACK_COLORS[type].icon + ' ' + FEEDBACK_COLORS[type].label}
              </button>
            ))}
          </div>

          {/* Feedback Cards */}
          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
            {filteredFeedbacks.length === 0 ? (
              <p className="text-xs text-gray-400 dark:text-gray-500 text-center py-8">No feedback of this type.</p>
            ) : (
              filteredFeedbacks.map((lf, i) => {
                const colors = FEEDBACK_COLORS[lf.type] || FEEDBACK_COLORS.suggestion;
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className={`${colors.bg} border ${colors.border} rounded-xl p-3 cursor-pointer hover:shadow-sm transition-all`}
                    onClick={() => setExpandedLine(expandedLine === i ? null : i)}
                  >
                    <div className="flex items-start gap-2">
                      <span className="text-sm mt-0.5">{colors.icon}</span>
                      <div className="flex-1 min-w-0">
                        <p className={`text-[11px] font-semibold ${colors.text} mb-1`}>
                          {colors.label}
                          {lf.criterionName && <span className="font-normal opacity-70"> · {lf.criterionName}</span>}
                        </p>
                        <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed">{lf.feedback}</p>
                        <AnimatePresence>
                          {expandedLine === i && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              className="mt-2 pt-2 border-t border-gray-200/50 dark:border-gray-700/50"
                            >
                              <p className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-0.5">Original Text</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400 italic bg-white/30 dark:bg-gray-900/30 rounded-lg px-2 py-1">
                                "{lf.originalText}"
                              </p>
                              <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-1">Paragraph index: {lf.lineIndex}</p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Essay with Inline Highlights */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">Essay with Inline Feedback</h3>
        <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-md border border-white/30 dark:border-gray-700/50 rounded-2xl p-5 shadow-lg">
          {essayParagraphs.map((para, idx) => {
            const paraFeedbacks = submission.lineFeedbacks.filter(lf => lf.lineIndex === idx);
            return (
              <div key={idx} className="mb-4 last:mb-0">
                <p className="text-sm text-gray-700 dark:text-gray-300 font-serif leading-relaxed whitespace-pre-wrap">{para}</p>
                {paraFeedbacks.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {paraFeedbacks.map((lf, fi) => {
                      const colors = FEEDBACK_COLORS[lf.type] || FEEDBACK_COLORS.suggestion;
                      return (
                        <div key={fi} className={`flex items-start gap-2 text-xs ${colors.text} bg-white/30 dark:bg-gray-900/30 rounded-lg px-3 py-1.5`}>
                          <span>{colors.icon}</span>
                          <span>{lf.feedback}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
