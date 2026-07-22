import React from 'react';
import { motion } from 'framer-motion';

export default function SubmissionHistory({ submissions, loading, onSelect, onDelete, onRefresh }) {
  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-24 bg-gradient-to-r from-gray-100 to-gray-50 dark:from-gray-800 dark:to-gray-700 rounded-2xl animate-pulse" />
        ))}
      </div>
    );
  }

  if (submissions.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-4xl mb-2">📚</p>
        <p className="text-sm text-gray-400 dark:text-gray-500">No graded essays yet. Submit one to get started.</p>
      </div>
    );
  }

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">Submission History</h2>
        <button
          onClick={onRefresh}
          className="text-xs text-indigo-500 hover:text-indigo-600 font-semibold px-3 py-1.5 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors"
        >
          Refresh
        </button>
      </div>

      <div className="space-y-2">
        {submissions.map((sub, idx) => {
          const pct = sub.maxScore > 0 ? Math.round((sub.overallScore / sub.maxScore) * 100) : 0;
          const gradeColor = pct >= 75 ? 'text-green-600 dark:text-green-400' : pct >= 50 ? 'text-amber-600 dark:text-amber-400' : 'text-red-500 dark:text-red-400';

          return (
            <motion.div
              key={sub._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-md border border-white/30 dark:border-gray-700/50 rounded-2xl p-4 shadow-lg hover:shadow-xl transition-all cursor-pointer"
              onClick={() => onSelect(sub)}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100 truncate">
                      {sub.studentName || 'Anonymous'}
                    </h3>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 font-medium whitespace-nowrap">
                      {sub.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 dark:text-gray-500 truncate">
                    {sub.rubricTitle} · {sub.subject} · Class {sub.className}
                  </p>
                  <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 line-clamp-1">
                    {sub.essayText.slice(0, 120)}...
                  </p>
                </div>
                <div className="flex items-center gap-4 ml-4">
                  <div className="text-right">
                    <p className={`text-xl font-extrabold ${gradeColor}`}>
                      {sub.overallScore}
                      <span className="text-sm text-gray-400 dark:text-gray-500">/{sub.maxScore}</span>
                    </p>
                    <p className="text-[10px] text-gray-400 dark:text-gray-500">{formatDate(sub.createdAt)}</p>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); onDelete(sub._id); }}
                    className="text-xs text-red-400 hover:text-red-500 px-2 py-1 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* Mini criterion bars */}
              {sub.criterionScores && sub.criterionScores.length > 0 && (
                <div className="flex gap-3 mt-3">
                  {sub.criterionScores.map((cs, i) => {
                    const p = cs.maxScore > 0 ? (cs.score / cs.maxScore) * 100 : 0;
                    return (
                      <div key={i} className="flex-1">
                        <div className="flex items-center justify-between mb-0.5">
                          <span className="text-[9px] text-gray-400 dark:text-gray-500 truncate">{cs.criterionName}</span>
                          <span className="text-[9px] font-bold text-gray-500 dark:text-gray-400">{cs.score}/{cs.maxScore}</span>
                        </div>
                        <div className="h-1 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${p >= 75 ? 'bg-green-400' : p >= 50 ? 'bg-amber-400' : 'bg-red-400'}`}
                            style={{ width: `${p}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
