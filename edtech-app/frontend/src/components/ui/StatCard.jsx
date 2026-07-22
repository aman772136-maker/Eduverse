import React from 'react';
import { motion } from 'framer-motion';

export default function StatCard({ stat, index = 0 }) {
  const percentage = stat.total ? Math.round((stat.value / stat.total) * 100) : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.4 }}
      whileHover={{ y: -4, scale: 1.02 }}
      className="glass rounded-2xl p-5 shadow-lg hover:shadow-xl transition-all duration-300 cursor-default dark:bg-gray-800/70 dark:border-gray-700/50"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">{stat.label}</p>
          <p className="text-3xl font-extrabold mt-1 bg-gradient-to-r bg-clip-text text-transparent" style={{ backgroundImage: `linear-gradient(to right, var(--tw-gradient-stops))` }}>
            <span className={`bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`}>
              {stat.value}{stat.total && stat.total <= 100 ? '' : ''}
            </span>
          </p>
          {stat.total && (
            <div className="mt-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
              <div
                className={`bg-gradient-to-r ${stat.color} h-1.5 rounded-full transition-all duration-700`}
                style={{ width: `${percentage}%` }}
              />
            </div>
          )}
        </div>
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center text-xl shadow-md`}>
          {stat.icon}
        </div>
      </div>
      {stat.trend && (
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">{stat.trend}</p>
      )}
      {stat.change && (
        <p className={`text-xs mt-2 font-medium ${stat.change.startsWith('+') ? 'text-green-600 dark:text-green-400' : stat.change.startsWith('-') ? 'text-red-500 dark:text-red-400' : 'text-gray-500 dark:text-gray-400'}`}>
          {stat.change} from last month
        </p>
      )}
    </motion.div>
  );
}
