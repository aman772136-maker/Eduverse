import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PhysicsCanvas from './PhysicsCanvas';

const OPTION_LABELS = ['A', 'B', 'C', 'D'];

export default function PhysicsProblemCard({
  problem,
  index,
  selectedOption,
  onSelect,
  submitted,
  showHint,
  onToggleHint
}) {
  const isCorrect = submitted && selectedOption === problem.correct_option;
  const isWrong = submitted && selectedOption && selectedOption !== problem.correct_option;
  const [showVisual, setShowVisual] = useState(false);

  const getVisualizationParams = () => {
    switch (problem.visualization_type) {
      case 'projectile':
        return { angle: 45, velocity: 50, g: 9.8 };
      case 'force':
        return { mass: 10, force: 20, friction: 0.3 };
      case 'circuit':
        return { voltage: 12, resistance: 4 };
      case 'wave':
        return { frequency: 2, amplitude: 40, wavelength: 100 };
      case 'spring':
        return { k: 50, mass: 2, damping: 0.1 };
      default:
        return {};
    }
  };

  const cardBg = isCorrect
    ? 'border-green-400 bg-green-50/80 dark:bg-green-900/30'
    : isWrong
    ? 'border-red-400 bg-red-50/80 dark:bg-red-900/30'
    : 'border-white/30 dark:border-gray-700/50 bg-white/70 dark:bg-gray-800/70';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
      className={`rounded-2xl border backdrop-blur-md p-5 space-y-4 shadow-lg transition-all ${cardBg}`}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${
            isCorrect ? 'bg-green-500 text-white' : isWrong ? 'bg-red-500 text-white' : 'bg-gradient-to-br from-indigo-500 to-purple-500 text-white'
          }`}>
            {index + 1}
          </span>
          <div>
            <span className="text-[10px] font-semibold text-indigo-500 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 px-2 py-0.5 rounded-full">
              {problem.concept}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {problem.difficulty_score && (
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
              problem.difficulty_score >= 0.7 ? 'bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400' :
              problem.difficulty_score >= 0.4 ? 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-600 dark:text-yellow-400' :
              'bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400'
            }`}>
              {problem.difficulty_score >= 0.7 ? 'Hard' : problem.difficulty_score >= 0.4 ? 'Medium' : 'Easy'}
            </span>
          )}
          <button
            onClick={() => setShowVisual(!showVisual)}
            className="w-7 h-7 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center text-white text-xs hover:shadow-lg transition-all"
            title="Toggle visual simulation"
          >
            {showVisual ? '📊' : '🎬'}
          </button>
        </div>
      </div>

      <p className="text-sm font-medium text-gray-800 dark:text-gray-200 leading-relaxed">{problem.question}</p>

      <AnimatePresence>
        {showVisual && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <PhysicsCanvas type={problem.visualization_type} params={getVisualizationParams()} />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 gap-2">
        {problem.options.map((opt, idx) => {
          const label = OPTION_LABELS[idx];
          const isSelected = selectedOption === label;
          const isCorrectOpt = problem.correct_option === label;

          let optStyle = 'border-gray-200 dark:border-gray-600 hover:border-indigo-300 dark:hover:border-indigo-500 hover:bg-indigo-50/50 dark:hover:bg-indigo-900/20';
          if (submitted && isCorrectOpt) optStyle = 'border-green-400 bg-green-50 dark:bg-green-900/30 ring-1 ring-green-200 dark:ring-green-800';
          else if (submitted && isSelected && isWrong) optStyle = 'border-red-400 bg-red-50 dark:bg-red-900/30 ring-1 ring-red-200 dark:ring-red-800';
          else if (isSelected) optStyle = 'border-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 ring-1 ring-indigo-200 dark:ring-indigo-800';

          return (
            <motion.button
              key={label}
              whileHover={!submitted ? { scale: 1.01 } : {}}
              whileTap={!submitted ? { scale: 0.99 } : {}}
              onClick={() => !submitted && onSelect(problem.id, label)}
              disabled={submitted}
              className={`text-left px-4 py-3 rounded-xl border text-sm transition-all ${optStyle}`}
            >
              <span className="font-bold mr-2 text-indigo-500 dark:text-indigo-400">{label}.</span>
              <span className="text-gray-700 dark:text-gray-300">{opt}</span>
              {submitted && isCorrectOpt && <span className="ml-2 text-green-600 dark:text-green-400 font-bold">✓</span>}
              {submitted && isSelected && isWrong && <span className="ml-2 text-red-600 dark:text-red-400 font-bold">✗</span>}
            </motion.button>
          );
        })}
      </div>

      {problem.formula_hint && (
        <button
          onClick={onToggleHint}
          className="w-full text-xs text-indigo-500 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-medium py-2 rounded-xl bg-indigo-50/50 dark:bg-indigo-900/20 hover:bg-indigo-100/50 dark:hover:bg-indigo-800/30 transition-all"
        >
          {showHint ? '💡 Hide Hint' : '💡 Show Formula Hint'}
        </button>
      )}

      <AnimatePresence>
        {showHint && problem.formula_hint && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-200 dark:border-indigo-800 rounded-xl px-4 py-3 text-xs text-indigo-800 dark:text-indigo-300">
              <span className="font-semibold">Formula:</span> {problem.formula_hint}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {submitted && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className={`rounded-xl px-4 py-3 text-xs ${
              isCorrect
                ? 'bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 text-green-800 dark:text-green-300'
                : 'bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-300'
            }`}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">{isCorrect ? '🎉' : '🤔'}</span>
                <span className="font-bold">{isCorrect ? 'Correct!' : 'Not quite right'}</span>
              </div>
              {problem.explanation && (
                <p className="leading-relaxed">
                  <span className="font-semibold">Solution: </span>{problem.explanation}
                </p>
              )}
              {problem.real_world_application && (
                <p className="mt-2 pt-2 border-t border-green-200/50 dark:border-green-800/50 text-[10px] text-green-600 dark:text-green-400">
                  🌍 <span className="font-semibold">Real-world:</span> {problem.real_world_application}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
