import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from 'recharts';
import api from '../../api/axiosInstance';

const COLORS = ['#748ffc', '#51cf66', '#ff922b', '#cc5de8', '#22b8cf', '#f06595', '#fcc419', '#20c997'];

export default function StudentAnalytics({ studentId }) {
  const [profile, setProfile] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, [studentId]);

  const fetchProfile = async () => {
    try {
      const { data } = await api.get(`/api/adaptive/profile/${studentId}`);
      setProfile(data.data.profile);
      setSessions(data.data.recentSessions);
    } catch (err) {
      console.error('Failed to load profile:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-32 bg-white/50 dark:bg-gray-800/50 rounded-2xl animate-pulse" />
        ))}
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="text-center py-12">
        <p className="text-3xl mb-2">📊</p>
        <p className="text-sm text-gray-400 dark:text-gray-500">No analytics data yet.</p>
        <p className="text-xs text-gray-300 dark:text-gray-600">Complete a learning session to see your analytics.</p>
      </div>
    );
  }

  const accuracy = profile.totalProblemsAttempted > 0
    ? ((profile.totalCorrect / profile.totalProblemsAttempted) * 100).toFixed(1)
    : 50;

  const gapData = (profile.cognitiveGaps || [])
    .filter(g => g.gapSeverity !== 'none')
    .slice(0, 8)
    .map(g => ({
      name: g.subtopic.length > 15 ? g.subtopic.slice(0, 15) + '...' : g.subtopic,
      confidence: (g.confidence * 100).toFixed(0),
      severity: g.gapSeverity
    }));

  const severityData = [
    { name: 'Severe', value: (profile.cognitiveGaps || []).filter(g => g.gapSeverity === 'severe').length, fill: '#f85149' },
    { name: 'Moderate', value: (profile.cognitiveGaps || []).filter(g => g.gapSeverity === 'moderate').length, fill: '#d29922' },
    { name: 'Mild', value: (profile.cognitiveGaps || []).filter(g => g.gapSeverity === 'mild').length, fill: '#e3b341' },
    { name: 'Mastered', value: (profile.cognitiveGaps || []).filter(g => g.gapSeverity === 'none').length, fill: '#3fb950' }
  ].filter(d => d.value > 0);

  const sessionHistory = sessions.slice().reverse().map((s, i) => ({
    session: i + 1,
    score: s.sessionScore || 0,
    questions: s.totalQuestions || 0
  }));

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Accuracy', value: `${accuracy}%`, color: 'from-blue-500 to-cyan-400', icon: '🎯' },
          { label: 'Total Solved', value: profile.totalProblemsAttempted || 0, color: 'from-purple-500 to-pink-400', icon: '📝' },
          { label: 'Current Streak', value: `${profile.currentStreak || 0}🔥`, color: 'from-orange-400 to-yellow-300', icon: '⚡' },
          { label: 'Difficulty', value: profile.currentDifficulty || 'Beginner', color: 'from-green-400 to-emerald-300', icon: '📈' }
        ].map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-md border border-white/30 dark:border-gray-700/50 rounded-2xl p-4 shadow-lg transition-colors"
          >
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">{stat.icon}</span>
              <span className="text-[10px] text-gray-400 dark:text-gray-500 font-medium">{stat.label}</span>
            </div>
            <p className={`text-xl font-extrabold bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`}>{stat.value}</p>
          </motion.div>
        ))}
      </div>

      {gapData.length > 0 && (
        <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-md border border-white/30 dark:border-gray-700/50 rounded-2xl p-5 shadow-lg transition-colors">
          <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 mb-4">Gap Confidence Levels</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={gapData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#9ca3af' }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#9ca3af' }} />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.2)', background: '#1f2937', color: '#e5e7eb' }}
                formatter={(value) => [`${value}%`, 'Confidence']}
              />
              <Bar dataKey="confidence" radius={[6, 6, 0, 0]}>
                {gapData.map((entry, i) => (
                  <Cell key={i} fill={entry.severity === 'severe' ? '#f85149' : entry.severity === 'moderate' ? '#d29922' : '#e3b341'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {severityData.length > 0 && (
        <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-md border border-white/30 dark:border-gray-700/50 rounded-2xl p-5 shadow-lg transition-colors">
          <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 mb-4">Gap Severity Distribution</h3>
          <div className="flex items-center justify-center">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={severityData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {severityData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.2)', background: '#1f2937', color: '#e5e7eb' }}
                />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: 11, color: '#9ca3af' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {sessionHistory.length > 0 && (
        <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-md border border-white/30 dark:border-gray-700/50 rounded-2xl p-5 shadow-lg transition-colors">
          <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 mb-4">Session Performance Trend</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={sessionHistory} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
              <XAxis dataKey="session" tick={{ fontSize: 10, fill: '#9ca3af' }} label={{ value: 'Session', position: 'bottom', fontSize: 10, fill: '#9ca3af' }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#9ca3af' }} />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.2)', background: '#1f2937', color: '#e5e7eb' }}
                formatter={(value) => [`${value}%`, 'Score']}
              />
              <Line
                type="monotone"
                dataKey="score"
                stroke="#748ffc"
                strokeWidth={3}
                dot={{ fill: '#748ffc', r: 5 }}
                activeDot={{ r: 7, fill: '#5c7cfa' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {profile.weakAreas && profile.weakAreas.length > 0 && (
        <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-md border border-white/30 dark:border-gray-700/50 rounded-2xl p-5 shadow-lg transition-colors">
          <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 mb-3">Focus Areas</h3>
          <div className="flex flex-wrap gap-2">
            {profile.weakAreas.map((area, i) => (
              <span key={i} className="text-xs bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400 px-3 py-1.5 rounded-full font-medium">
                🎯 {area}
              </span>
            ))}
          </div>
        </div>
      )}

      {profile.strengths && profile.strengths.length > 0 && (
        <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-md border border-white/30 dark:border-gray-700/50 rounded-2xl p-5 shadow-lg transition-colors">
          <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 mb-3">Your Strengths</h3>
          <div className="flex flex-wrap gap-2">
            {profile.strengths.map((s, i) => (
              <span key={i} className="text-xs bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400 px-3 py-1.5 rounded-full font-medium">
                ✅ {s}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
