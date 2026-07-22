import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../api/axiosInstance';

const DEFAULT_CRITERIA = [
  { name: 'Thesis & Argument', description: 'Clear thesis statement and logical argumentation', weight: 25, levels: [
    { label: 'Excellent', score: 10, description: 'Clear, compelling thesis with well-developed argument' },
    { label: 'Good', score: 7, description: 'Clear thesis with adequate argumentation' },
    { label: 'Developing', score: 4, description: 'Thesis present but unclear or underdeveloped' },
    { label: 'Needs Work', score: 1, description: 'No clear thesis or argument' }
  ]},
  { name: 'Evidence & Support', description: 'Use of evidence, examples, and textual references', weight: 25, levels: [
    { label: 'Excellent', score: 10, description: 'Strong, relevant evidence with detailed analysis' },
    { label: 'Good', score: 7, description: 'Adequate evidence with some analysis' },
    { label: 'Developing', score: 4, description: 'Limited evidence or weak analysis' },
    { label: 'Needs Work', score: 1, description: 'Little to no evidence' }
  ]},
  { name: 'Organization & Structure', description: 'Essay flow, paragraph transitions, and logical structure', weight: 20, levels: [
    { label: 'Excellent', score: 10, description: 'Well-organized with smooth transitions' },
    { label: 'Good', score: 7, description: 'Generally organized with some transitions' },
    { label: 'Developing', score: 4, description: 'Some organizational issues' },
    { label: 'Needs Work', score: 1, description: 'Disorganized, no clear structure' }
  ]},
  { name: 'Language & Grammar', description: 'Grammar, vocabulary, sentence variety, and style', weight: 20, levels: [
    { label: 'Excellent', score: 10, description: 'Error-free with varied, precise language' },
    { label: 'Good', score: 7, description: 'Minor errors, good vocabulary' },
    { label: 'Developing', score: 4, description: 'Frequent errors that impede clarity' },
    { label: 'Needs Work', score: 1, description: 'Severe errors throughout' }
  ]},
  { name: 'Critical Thinking', description: 'Depth of analysis, original thinking, and insight', weight: 10, levels: [
    { label: 'Excellent', score: 10, description: 'Insightful analysis with original perspectives' },
    { label: 'Good', score: 7, description: 'Solid analysis with some insight' },
    { label: 'Developing', score: 4, description: 'Surface-level analysis' },
    { label: 'Needs Work', score: 1, description: 'No evidence of critical thinking' }
  ]}
];

export default function RubricManager({ rubrics, loading, subject, className, onRefresh, onSelectRubric }) {
  const [showForm, setShowForm] = useState(false);
  const [editingRubric, setEditingRubric] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    subject: subject,
    className: className,
    maxScore: 100,
    criteria: DEFAULT_CRITERIA.map(c => ({ ...c, levels: [...c.levels.map(l => ({ ...l }))] }))
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      subject: subject,
      className: className,
      maxScore: 100,
      criteria: DEFAULT_CRITERIA.map(c => ({ ...c, levels: [...c.levels.map(l => ({ ...l }))] }))
    });
    setEditingRubric(null);
    setShowForm(false);
    setError(null);
  };

  const handleEdit = (rubric) => {
    setFormData({
      title: rubric.title,
      description: rubric.description || '',
      subject: rubric.subject,
      className: rubric.className,
      maxScore: rubric.maxScore,
      criteria: rubric.criteria.map(c => ({
        ...c,
        levels: c.levels.map(l => ({ ...l }))
      }))
    });
    setEditingRubric(rubric);
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!formData.title.trim()) {
      setError('Title is required.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      if (editingRubric) {
        await api.put(`/api/essay-grading/rubrics/${editingRubric._id}`, formData);
      } else {
        await api.post('/api/essay-grading/rubrics', formData);
      }
      resetForm();
      onRefresh();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save rubric.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this rubric?')) return;
    try {
      await api.delete(`/api/essay-grading/rubrics/${id}`);
      onRefresh();
    } catch (err) {
      console.error('Failed to delete rubric:', err);
    }
  };

  const addCriterion = () => {
    setFormData(prev => ({
      ...prev,
      criteria: [...prev.criteria, {
        name: '',
        description: '',
        weight: 10,
        levels: [
          { label: 'Excellent', score: 10, description: '' },
          { label: 'Good', score: 7, description: '' },
          { label: 'Developing', score: 4, description: '' },
          { label: 'Needs Work', score: 1, description: '' }
        ]
      }]
    }));
  };

  const updateCriterion = (idx, field, value) => {
    setFormData(prev => {
      const criteria = [...prev.criteria];
      criteria[idx] = { ...criteria[idx], [field]: value };
      return { ...prev, criteria };
    });
  };

  const removeCriterion = (idx) => {
    setFormData(prev => ({
      ...prev,
      criteria: prev.criteria.filter((_, i) => i !== idx)
    }));
  };

  const updateLevel = (critIdx, levelIdx, field, value) => {
    setFormData(prev => {
      const criteria = [...prev.criteria];
      const levels = [...criteria[critIdx].levels];
      levels[levelIdx] = { ...levels[levelIdx], [field]: field === 'score' ? Number(value) : value };
      criteria[critIdx] = { ...criteria[critIdx], levels };
      return { ...prev, criteria };
    });
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">Rubrics</h2>
        <button
          onClick={() => { resetForm(); setShowForm(true); }}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-sm font-semibold hover:shadow-lg transition-all"
        >
          + New Rubric
        </button>
      </div>

      {/* Rubric Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-md border border-white/30 dark:border-gray-700/50 rounded-2xl p-5 space-y-4 shadow-lg overflow-hidden"
          >
            <h3 className="text-sm font-bold text-gray-700 dark:text-gray-200">
              {editingRubric ? 'Edit Rubric' : 'Create Rubric'}
            </h3>

            {error && (
              <p className="text-xs text-red-500 bg-red-50 dark:bg-red-900/30 dark:text-red-400 rounded-xl px-3 py-2">{error}</p>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Rubric Title"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                className="text-sm border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2 bg-white/50 dark:bg-gray-800/50 text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-indigo-400 focus:border-transparent"
              />
              <input
                type="text"
                placeholder="Description (optional)"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                className="text-sm border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2 bg-white/50 dark:bg-gray-800/50 text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-indigo-400 focus:border-transparent"
              />
              <select
                value={formData.subject}
                onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                className="text-sm border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2 bg-white/50 dark:bg-gray-800/50 text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-indigo-400 focus:border-transparent"
              >
                <option value="English">English</option>
                <option value="Science">Science</option>
                <option value="Maths">Maths</option>
                <option value="Social Science">Social Science</option>
              </select>
              <div className="flex gap-2">
                <select
                  value={formData.className}
                  onChange={(e) => setFormData(prev => ({ ...prev, className: e.target.value }))}
                  className="flex-1 text-sm border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2 bg-white/50 dark:bg-gray-800/50 text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-indigo-400 focus:border-transparent"
                >
                  {[9, 10, 11, 12].map(c => <option key={c} value={String(c)}>Class {c}</option>)}
                </select>
                <input
                  type="number"
                  placeholder="Max Score"
                  value={formData.maxScore}
                  onChange={(e) => setFormData(prev => ({ ...prev, maxScore: Number(e.target.value) }))}
                  className="w-24 text-sm border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2 bg-white/50 dark:bg-gray-800/50 text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-indigo-400 focus:border-transparent"
                />
              </div>
            </div>

            {/* Criteria */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Criteria</p>
                <button onClick={addCriterion} className="text-xs text-indigo-500 hover:text-indigo-600 font-semibold">+ Add Criterion</button>
              </div>
              {formData.criteria.map((criterion, ci) => (
                <div key={ci} className="bg-white/40 dark:bg-gray-900/40 rounded-xl p-3 space-y-2 border border-gray-100 dark:border-gray-700/30">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Criterion Name"
                      value={criterion.name}
                      onChange={(e) => updateCriterion(ci, 'name', e.target.value)}
                      className="flex-1 text-sm border border-gray-200 dark:border-gray-600 rounded-lg px-2 py-1.5 bg-white/50 dark:bg-gray-800/50 text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-indigo-400"
                    />
                    <input
                      type="number"
                      placeholder="Weight %"
                      value={criterion.weight}
                      onChange={(e) => updateCriterion(ci, 'weight', Number(e.target.value))}
                      className="w-20 text-sm border border-gray-200 dark:border-gray-600 rounded-lg px-2 py-1.5 bg-white/50 dark:bg-gray-800/50 text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-indigo-400"
                    />
                    <button onClick={() => removeCriterion(ci)} className="text-red-400 hover:text-red-500 text-xs font-bold">✕</button>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {criterion.levels.map((level, li) => (
                      <div key={li} className="space-y-1">
                        <input
                          type="text"
                          value={level.label}
                          onChange={(e) => updateLevel(ci, li, 'label', e.target.value)}
                          className="w-full text-[11px] border border-gray-200 dark:border-gray-600 rounded-lg px-2 py-1 bg-white/50 dark:bg-gray-800/50 text-gray-600 dark:text-gray-400"
                          placeholder="Label"
                        />
                        <input
                          type="number"
                          value={level.score}
                          onChange={(e) => updateLevel(ci, li, 'score', e.target.value)}
                          className="w-full text-[11px] border border-gray-200 dark:border-gray-600 rounded-lg px-2 py-1 bg-white/50 dark:bg-gray-800/50 text-gray-600 dark:text-gray-400"
                          placeholder="Score"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-2">
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-sm font-semibold hover:shadow-lg disabled:opacity-50 transition-all"
              >
                {saving ? 'Saving...' : editingRubric ? 'Update' : 'Create'}
              </button>
              <button
                onClick={resetForm}
                className="px-4 py-2 rounded-xl border-2 border-gray-200 dark:border-gray-600 text-gray-500 dark:text-gray-400 text-sm font-semibold hover:bg-gray-50 dark:hover:bg-gray-800 transition-all"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Rubric List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-24 bg-gradient-to-r from-gray-100 to-gray-50 dark:from-gray-800 dark:to-gray-700 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : rubrics.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-4xl mb-2">📋</p>
          <p className="text-sm text-gray-400 dark:text-gray-500">No rubrics yet. Create one to get started.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rubrics.map((rubric) => (
            <motion.div
              key={rubric._id}
              whileHover={{ y: -2 }}
              className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-md border border-white/30 dark:border-gray-700/50 rounded-2xl p-4 shadow-lg hover:shadow-xl transition-all cursor-pointer"
              onClick={() => onSelectRubric(rubric)}
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100">{rubric.title}</h3>
                  <p className="text-[11px] text-gray-400 dark:text-gray-500">
                    {rubric.subject} · Class {rubric.className} · {rubric.maxScore} pts
                  </p>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={(e) => { e.stopPropagation(); handleEdit(rubric); }}
                    className="text-xs text-indigo-500 hover:text-indigo-600 px-2 py-1 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDelete(rubric._id); }}
                    className="text-xs text-red-400 hover:text-red-500 px-2 py-1 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
                  >
                    Del
                  </button>
                </div>
              </div>
              {rubric.description && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-2 line-clamp-2">{rubric.description}</p>
              )}
              <div className="flex flex-wrap gap-1">
                {rubric.criteria.map((c, i) => (
                  <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 font-medium">
                    {c.name} ({c.weight}%)
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
