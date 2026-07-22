import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function CustomFeedback({ feedback, profile, sessionResults }) {
  if (!feedback) return null;

  const getScoreColor = (accuracy) => {
    if (accuracy >= 90) return 'from-green-400 to-emerald-500';
    if (accuracy >= 75) return 'from-blue-400 to-indigo-500';
    if (accuracy >= 50) return 'from-yellow-400 to-orange-400';
    return 'from-red-400 to-pink-400';
  };

  const getScoreEmoji = (accuracy) => {
    if (accuracy >= 90) return '🏆';
    if (accuracy >= 75) return '⭐';
    if (accuracy >= 50) return '💪';
    return '🌱';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <div className={`bg-gradient-to-r ${getScoreColor(feedback.accuracy)} rounded-2xl p-6 text-white shadow-lg`}>
        <div className="flex items-center gap-4">
          <span className="text-4xl">{getScoreEmoji(feedback.accuracy)}</span>
          <div>
            <h3 className="text-2xl font-extrabold">{feedback.accuracy.toFixed(0)}% Accuracy</h3>
            <p className="text-sm opacity-90 mt-1">{feedback.overall}</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 mt-5">
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-3 text-center">
            <p className="text-2xl font-extrabold">{sessionResults?.correctAnswers || 0}</p>
            <p className="text-[10px] opacity-80">Correct</p>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-3 text-center">
            <p className="text-2xl font-extrabold">{sessionResults?.totalQuestions || 0}</p>
            <p className="text-[10px] opacity-80">Total</p>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-3 text-center">
            <p className="text-2xl font-extrabold">{sessionResults?.newDifficulty || 'Beginner'}</p>
            <p className="text-[10px] opacity-80">Level</p>
          </div>
        </div>
      </div>

      {feedback.recommendations && feedback.recommendations.length > 0 && (
        <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-md border border-white/30 dark:border-gray-700/50 rounded-2xl p-5 shadow-lg transition-colors">
          <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 mb-3">Personalized Recommendations</h3>
          <div className="space-y-2">
            {feedback.recommendations.map((rec, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.15 }}
                className="flex items-start gap-3 p-3 bg-gradient-to-r from-indigo-50/80 to-purple-50/80 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-xl border border-indigo-100 dark:border-indigo-800/50"
              >
                <span className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed">{rec}</p>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {feedback.severeGaps > 0 && (
        <motion.div
          initial={{ scale: 0.95 }}
          animate={{ scale: 1 }}
          className="bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-5 shadow-lg transition-colors"
        >
          <div className="flex items-center gap-3 mb-3">
            <span className="text-2xl">⚠️</span>
            <div>
              <h3 className="text-sm font-bold text-red-800 dark:text-red-300">Attention Needed</h3>
              <p className="text-xs text-red-600 dark:text-red-400">{feedback.severeGaps} critical gap(s) detected</p>
            </div>
          </div>
          <p className="text-xs text-red-700 dark:text-red-300 bg-red-100/50 dark:bg-red-900/20 rounded-xl p-3">
            We detected some areas where your understanding needs strengthening.
            We'll prioritize these topics in your next session to build a solid foundation.
          </p>
        </motion.div>
      )}

      {profile && (
        <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-md border border-white/30 dark:border-gray-700/50 rounded-2xl p-5 shadow-lg transition-colors">
          <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 mb-3">Your Learning Profile</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-indigo-50 dark:bg-indigo-900/30 rounded-xl transition-colors">
              <p className="text-[10px] text-indigo-500 dark:text-indigo-400 font-semibold">Total Problems</p>
              <p className="text-lg font-extrabold text-indigo-700 dark:text-indigo-300">{profile.totalAttempted}</p>
            </div>
            <div className="p-3 bg-green-50 dark:bg-green-900/30 rounded-xl transition-colors">
              <p className="text-[10px] text-green-500 dark:text-green-400 font-semibold">Correct Answers</p>
              <p className="text-lg font-extrabold text-green-700 dark:text-green-300">{profile.totalCorrect}</p>
            </div>
            <div className="p-3 bg-orange-50 dark:bg-orange-900/30 rounded-xl transition-colors">
              <p className="text-[10px] text-orange-500 dark:text-orange-400 font-semibold">Current Streak</p>
              <p className="text-lg font-extrabold text-orange-700 dark:text-orange-300">{profile.currentStreak} 🔥</p>
            </div>
            <div className="p-3 bg-purple-50 dark:bg-purple-900/30 rounded-xl transition-colors">
              <p className="text-[10px] text-purple-500 dark:text-purple-400 font-semibold">Best Streak</p>
              <p className="text-lg font-extrabold text-purple-700 dark:text-purple-300">{profile.bestStreak} ⭐</p>
            </div>
          </div>

          {profile.strengths && profile.strengths.length > 0 && (
            <div className="mt-4">
              <p className="text-[10px] text-green-600 dark:text-green-400 font-semibold mb-2">✅ Strengths</p>
              <div className="flex flex-wrap gap-1">
                {profile.strengths.map((s, i) => (
                  <span key={i} className="text-[10px] bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400 px-2 py-1 rounded-full">{s}</span>
                ))}
              </div>
            </div>
          )}

          {profile.weakAreas && profile.weakAreas.length > 0 && (
            <div className="mt-3">
              <p className="text-[10px] text-red-600 dark:text-red-400 font-semibold mb-2">🎯 Focus Areas</p>
              <div className="flex flex-wrap gap-1">
                {profile.weakAreas.map((w, i) => (
                  <span key={i} className="text-[10px] bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400 px-2 py-1 rounded-full">{w}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}
