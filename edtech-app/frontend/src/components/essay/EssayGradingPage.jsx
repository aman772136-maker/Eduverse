import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../api/axiosInstance';
import RubricManager from './RubricManager';
import EssaySubmissionForm from './EssaySubmissionForm';
import GradingResult from './GradingResult';
import SubmissionHistory from './SubmissionHistory';

const TABS = [
  { id: 'rubrics', label: 'Rubrics', icon: '📋', color: 'from-indigo-500 to-purple-500' },
  { id: 'submit', label: 'Submit Essay', icon: '✍️', color: 'from-cyan-400 to-blue-500' },
  { id: 'results', label: 'Results', icon: '📊', color: 'from-green-400 to-emerald-500' },
  { id: 'history', label: 'History', icon: '📚', color: 'from-orange-400 to-pink-500' }
];

const SUBJECTS = ['English', 'Science', 'Maths', 'Social Science'];
const CLASSES = ['9', '10', '11', '12'];

export default function EssayGradingPage() {
  const [activeTab, setActiveTab] = useState('rubrics');
  const [rubrics, setRubrics] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [selectedRubric, setSelectedRubric] = useState(null);
  const [subject, setSubject] = useState('English');
  const [className, setClassName] = useState('10');
  const [loading, setLoading] = useState(false);

  const fetchRubrics = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/api/essay-grading/rubrics', {
        params: { subject, className }
      });
      setRubrics(data.data || []);
    } catch (err) {
      console.error('Failed to fetch rubrics:', err);
      setRubrics([]);
    } finally {
      setLoading(false);
    }
  }, [subject, className]);

  const fetchSubmissions = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/api/essay-grading/submissions', {
        params: { subject, className }
      });
      setSubmissions(data.data || []);
    } catch (err) {
      console.error('Failed to fetch submissions:', err);
      setSubmissions([]);
    } finally {
      setLoading(false);
    }
  }, [subject, className]);

  useEffect(() => {
    fetchRubrics();
  }, [fetchRubrics]);

  useEffect(() => {
    if (activeTab === 'history' || activeTab === 'results') {
      fetchSubmissions();
    }
  }, [activeTab, fetchSubmissions]);

  const handleGraded = (submission) => {
    setSelectedSubmission(submission);
    setActiveTab('results');
  };

  const handleSelectSubmission = (sub) => {
    setSelectedSubmission(sub);
    setActiveTab('results');
  };

  const handleDeleteSubmission = async (id) => {
    try {
      await api.delete(`/api/essay-grading/submissions/${id}`);
      setSubmissions(prev => prev.filter(s => s._id !== id));
      if (selectedSubmission?._id === id) {
        setSelectedSubmission(null);
        setActiveTab('history');
      }
    } catch (err) {
      console.error('Failed to delete submission:', err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-center space-y-2">
        <h1 className="text-3xl font-extrabold text-gray-800 dark:text-gray-100">
          Essay Grading Assistant
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
          Create rubrics, submit essays, and receive AI-powered constructive line-by-line feedback.
        </p>
      </motion.div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="text-xs border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2 bg-white/50 dark:bg-gray-800/50 text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-indigo-400 focus:border-transparent"
        >
          {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select
          value={className}
          onChange={(e) => setClassName(e.target.value)}
          className="text-xs border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2 bg-white/50 dark:bg-gray-800/50 text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-indigo-400 focus:border-transparent"
        >
          {CLASSES.map(c => <option key={c} value={c}>Class {c}</option>)}
        </select>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${
                isActive
                  ? `bg-gradient-to-r ${tab.color} text-white shadow-lg`
                  : 'bg-white/50 dark:bg-gray-800/50 text-gray-500 dark:text-gray-400 hover:bg-white/80 dark:hover:bg-gray-700/50'
              }`}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === 'rubrics' && (
            <RubricManager
              rubrics={rubrics}
              loading={loading}
              subject={subject}
              className={className}
              onRefresh={fetchRubrics}
              onSelectRubric={(r) => { setSelectedRubric(r); setActiveTab('submit'); }}
            />
          )}
          {activeTab === 'submit' && (
            <EssaySubmissionForm
              rubrics={rubrics}
              selectedRubric={selectedRubric}
              subject={subject}
              className={className}
              onGraded={handleGraded}
            />
          )}
          {activeTab === 'results' && (
            <GradingResult
              submission={selectedSubmission}
              onBack={() => setActiveTab('history')}
            />
          )}
          {activeTab === 'history' && (
            <SubmissionHistory
              submissions={submissions}
              loading={loading}
              onSelect={handleSelectSubmission}
              onDelete={handleDeleteSubmission}
              onRefresh={fetchSubmissions}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
