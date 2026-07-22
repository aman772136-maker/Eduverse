import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../../api/axiosInstance';
import ThemeToggle from '../ui/ThemeToggle';

const CLASSES = ['9', '10', '11', '12'];
const SUBJECTS = ['English', 'Science', 'Maths', 'Social Science'];

export default function Sidebar({ className, setClass, subject, setSubject, selectedChapterId, onSelectChapter }) {
  const [chapters, setChapters] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchChapters();
  }, [className, subject]);

  const fetchChapters = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/api/chapters', {
        params: { class_name: className, subject }
      });
      setChapters(data.data);
      if (data.data.length > 0 && !selectedChapterId) {
        onSelectChapter(data.data[0]._id);
      }
    } catch (err) {
      console.error(err);
      setChapters([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.aside
      initial={{ x: -80, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="w-72 min-h-screen bg-white/70 dark:bg-gray-900/80 backdrop-blur-md border-r border-white/30 dark:border-gray-700/50 flex flex-col transition-colors duration-300"
    >
      {/* Logo */}
      <div className="p-5 border-b border-white/20 dark:border-gray-700/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-lg shadow-lg shadow-indigo-200 dark:shadow-indigo-900/30">
              📚
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-gray-800 dark:text-gray-100">EdTech</h1>
              <p className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-widest">Learning Hub</p>
            </div>
          </div>
          <ThemeToggle />
        </div>
      </div>

      {/* Navigation */}
      <div className="px-3 py-3 flex gap-1">
        <NavLink
          to="/student"
          className={({ isActive }) =>
            `flex-1 text-center text-xs font-semibold py-2 rounded-xl transition-all ${
              isActive
                ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg shadow-indigo-200 dark:shadow-indigo-900/30'
                : 'bg-white/50 dark:bg-gray-800/50 text-gray-500 dark:text-gray-400 hover:bg-white/80 dark:hover:bg-gray-700/50'
            }`
          }
        >
          🎓 Student
        </NavLink>
        <NavLink
          to="/tutor"
          className={({ isActive }) =>
            `flex-1 text-center text-xs font-semibold py-2 rounded-xl transition-all ${
              isActive
                ? 'bg-gradient-to-r from-cyan-400 to-blue-500 text-white shadow-lg shadow-cyan-200 dark:shadow-cyan-900/30'
                : 'bg-white/50 dark:bg-gray-800/50 text-gray-500 dark:text-gray-400 hover:bg-white/80 dark:hover:bg-gray-700/50'
            }`
          }
        >
          🤖 Tutor
        </NavLink>
        <NavLink
          to="/essay-grading"
          className={({ isActive }) =>
            `flex-1 text-center text-xs font-semibold py-2 rounded-xl transition-all ${
              isActive
                ? 'bg-gradient-to-r from-pink-400 to-rose-500 text-white shadow-lg shadow-pink-200 dark:shadow-pink-900/30'
                : 'bg-white/50 dark:bg-gray-800/50 text-gray-500 dark:text-gray-400 hover:bg-white/80 dark:hover:bg-gray-700/50'
            }`
          }
        >
          ✍️ Grade
        </NavLink>
        <NavLink
          to="/admin"
          className={({ isActive }) =>
            `flex-1 text-center text-xs font-semibold py-2 rounded-xl transition-all ${
              isActive
                ? 'bg-gradient-to-r from-orange-400 to-pink-500 text-white shadow-lg shadow-orange-200 dark:shadow-orange-900/30'
                : 'bg-white/50 dark:bg-gray-800/50 text-gray-500 dark:text-gray-400 hover:bg-white/80 dark:hover:bg-gray-700/50'
            }`
          }
        >
          ⚙️ Admin
        </NavLink>
      </div>

      {/* Filters */}
      <div className="px-4 py-3 space-y-2 border-b border-white/20 dark:border-gray-700/50">
        <select
          value={className}
          onChange={(e) => setClass(e.target.value)}
          className="w-full text-xs border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2 bg-white/50 dark:bg-gray-800/50 text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-colors"
        >
          {CLASSES.map((c) => (
            <option key={c} value={c}>Class {c}</option>
          ))}
        </select>
        <select
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="w-full text-xs border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2 bg-white/50 dark:bg-gray-800/50 text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-colors"
        >
          {SUBJECTS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {/* Chapter List */}
      <div className="flex-1 overflow-y-auto py-2 px-2">
        {loading ? (
          <div className="space-y-2 px-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-14 bg-gradient-to-r from-gray-100 to-gray-50 dark:from-gray-800 dark:to-gray-700 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : chapters.length === 0 ? (
          <p className="text-xs text-gray-400 dark:text-gray-500 text-center py-8">No chapters found.</p>
        ) : (
          <div className="space-y-1">
            {chapters.map((ch) => {
              const isActive = ch._id === selectedChapterId;
              return (
                <motion.button
                  key={ch._id}
                  whileHover={{ x: 2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onSelectChapter(ch._id)}
                  className={`w-full text-left px-3 py-3 rounded-xl text-xs transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg shadow-indigo-200 dark:shadow-indigo-900/30'
                      : 'hover:bg-white/60 dark:hover:bg-gray-800/60 text-gray-600 dark:text-gray-400'
                  }`}
                >
                  <span className={`block text-[10px] font-bold uppercase tracking-wider mb-0.5 ${isActive ? 'text-white/70' : 'text-gray-400 dark:text-gray-500'}`}>
                    Chapter {ch.chapter_number}
                  </span>
                  <span className="block font-semibold truncate">{ch.chapter_name}</span>
                </motion.button>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-white/20 dark:border-gray-700/50">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-green-400 to-cyan-400 flex items-center justify-center text-white text-sm font-bold shadow">
            A
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">Admin User</p>
            <p className="text-[10px] text-gray-400 dark:text-gray-500">admin@edtech.com</p>
          </div>
        </div>
      </div>
    </motion.aside>
  );
}
