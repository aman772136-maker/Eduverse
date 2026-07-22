import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const SEVERITY_CONFIG = {
  severe: { color: 'from-red-500 to-rose-500', bg: 'bg-red-50 dark:bg-red-900/30', border: 'border-red-300 dark:border-red-800', text: 'text-red-700 dark:text-red-400', label: 'Critical Gap', icon: '🔴' },
  moderate: { color: 'from-orange-400 to-amber-400', bg: 'bg-orange-50 dark:bg-orange-900/30', border: 'border-orange-300 dark:border-orange-800', text: 'text-orange-700 dark:text-orange-400', label: 'Needs Work', icon: '🟠' },
  mild: { color: 'from-yellow-400 to-lime-400', bg: 'bg-yellow-50 dark:bg-yellow-900/30', border: 'border-yellow-300 dark:border-yellow-800', text: 'text-yellow-700 dark:text-yellow-400', label: 'Minor Gap', icon: '🟡' },
  none: { color: 'from-green-400 to-emerald-400', bg: 'bg-green-50 dark:bg-green-900/30', border: 'border-green-300 dark:border-green-800', text: 'text-green-700 dark:text-green-400', label: 'Mastered', icon: '🟢' }
};

function ConfidenceBar({ confidence, severity }) {
  const config = SEVERITY_CONFIG[severity] || SEVERITY_CONFIG.none;
  const percentage = (confidence * 100).toFixed(0);

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-1">
        <span className={`text-[10px] font-semibold ${config.text}`}>{config.icon} {config.label}</span>
        <span className="text-[10px] font-bold text-gray-600 dark:text-gray-400">{percentage}%</span>
      </div>
      <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className={`h-full bg-gradient-to-r ${config.color} rounded-full`}
        />
      </div>
    </div>
  );
}

function TopicCard({ gap, index }) {
  const config = SEVERITY_CONFIG[gap.gapSeverity] || SEVERITY_CONFIG.none;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
      className={`rounded-2xl border ${config.border} ${config.bg} p-4 space-y-3 transition-colors`}
    >
      <div className="flex items-start justify-between">
        <div>
          <h4 className={`text-sm font-bold ${config.text}`}>{gap.topic}</h4>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{gap.subtopic}</p>
        </div>
        <span className="text-lg">{config.icon}</span>
      </div>

      <ConfidenceBar confidence={gap.confidence} severity={gap.gapSeverity} />

      <div className="flex justify-between text-[10px] text-gray-400 dark:text-gray-500">
        <span>Attempts: {gap.attempts}</span>
        <span>Correct: {gap.correct}</span>
      </div>
    </motion.div>
  );
}

export default function CognitiveGapAnalyzer({ gaps = [], totalAttempted = 0, overallAccuracy = 50 }) {
  const severeGaps = gaps.filter(g => g.gapSeverity === 'severe');
  const moderateGaps = gaps.filter(g => g.gapSeverity === 'moderate');
  const mildGaps = gaps.filter(g => g.gapSeverity === 'mild');
  const mastered = gaps.filter(g => g.gapSeverity === 'none');

  const radarData = gaps.slice(0, 8).map(g => ({
    topic: g.subtopic.length > 12 ? g.subtopic.slice(0, 12) + '...' : g.subtopic,
    confidence: g.confidence * 100
  }));

  return (
    <div className="space-y-5">
      <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-md border border-white/30 dark:border-gray-700/50 rounded-2xl p-5 shadow-lg transition-colors">
        <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 mb-4">Cognitive Gap Analysis</h3>

        <div className="grid grid-cols-4 gap-3 mb-5">
          {[
            { label: 'Critical', count: severeGaps.length, color: 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400', icon: '🔴' },
            { label: 'Moderate', count: moderateGaps.length, color: 'bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-400', icon: '🟠' },
            { label: 'Mild', count: mildGaps.length, color: 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-400', icon: '🟡' },
            { label: 'Mastered', count: mastered.length, color: 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400', icon: '🟢' }
          ].map(item => (
            <div key={item.label} className={`${item.color} rounded-xl p-3 text-center transition-colors`}>
              <p className="text-lg font-extrabold">{item.count}</p>
              <p className="text-[10px] font-medium">{item.icon} {item.label}</p>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-4 p-3 bg-gray-50 dark:bg-gray-900/50 rounded-xl transition-colors">
          <div className="flex-1">
            <p className="text-xs text-gray-500 dark:text-gray-400">Overall Progress</p>
            <div className="mt-1 h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${overallAccuracy}%` }}
                transition={{ duration: 1 }}
                className={`h-full rounded-full ${
                  overallAccuracy >= 80 ? 'bg-gradient-to-r from-green-400 to-emerald-500' :
                  overallAccuracy >= 60 ? 'bg-gradient-to-r from-yellow-400 to-orange-400' :
                  'bg-gradient-to-r from-red-400 to-pink-400'
                }`}
              />
            </div>
          </div>
          <div className="text-right">
            <p className="text-lg font-extrabold text-gray-800 dark:text-gray-200">{overallAccuracy}%</p>
            <p className="text-[10px] text-gray-400 dark:text-gray-500">{totalAttempted} attempted</p>
          </div>
        </div>
      </div>

      {radarData.length > 0 && (
        <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-md border border-white/30 dark:border-gray-700/50 rounded-2xl p-5 shadow-lg transition-colors">
          <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 mb-3">Topic Confidence Map</h3>
          <div className="space-y-2">
            {radarData.map((item, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <span className="text-[10px] text-gray-500 dark:text-gray-400 w-24 truncate">{item.topic}</span>
                <div className="flex-1 h-4 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${item.confidence}%` }}
                    transition={{ duration: 0.6, delay: idx * 0.1 }}
                    className={`h-full rounded-full ${
                      item.confidence >= 80 ? 'bg-gradient-to-r from-green-400 to-emerald-400' :
                      item.confidence >= 50 ? 'bg-gradient-to-r from-yellow-400 to-orange-400' :
                      'bg-gradient-to-r from-red-400 to-pink-400'
                    }`}
                  />
                </div>
                <span className="text-[10px] font-bold text-gray-600 dark:text-gray-400 w-10 text-right">{item.confidence.toFixed(0)}%</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {gaps.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 px-1">Detailed Gap Analysis</h3>
          <AnimatePresence>
            {gaps.slice(0, 10).map((gap, idx) => (
              <TopicCard key={`${gap.topic}-${gap.subtopic}`} gap={gap} index={idx} />
            ))}
          </AnimatePresence>
        </div>
      )}

      {gaps.length === 0 && (
        <div className="text-center py-8">
          <p className="text-3xl mb-2">🧠</p>
          <p className="text-sm text-gray-400 dark:text-gray-500">No cognitive gaps identified yet.</p>
          <p className="text-xs text-gray-300 dark:text-gray-600 mt-1">Start a learning session to begin analysis.</p>
        </div>
      )}
    </div>
  );
}
