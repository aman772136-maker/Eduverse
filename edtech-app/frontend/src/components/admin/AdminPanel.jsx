import React, { useState } from 'react';
import { motion } from 'framer-motion';
import api from '../../api/axiosInstance';

const emptyVideo = { title: '', youtube_url: '' };

export default function AdminPanel() {
  const [form, setForm] = useState({ class_name: '10', subject: 'English', chapter_number: '', chapter_name: '' });
  const [videos, setVideos] = useState([{ ...emptyVideo }]);
  const [notesPdf, setNotesPdf] = useState(null);
  const [pyqPdf, setPyqPdf] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);

  const updateVideo = (index, field, value) => {
    setVideos((prev) => prev.map((v, i) => (i === index ? { ...v, [field]: value } : v)));
  };

  const addVideo = () => { if (videos.length < 4) setVideos((prev) => [...prev, { ...emptyVideo }]); };
  const removeVideo = (index) => { setVideos((prev) => prev.filter((_, i) => i !== index)); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);
    try {
      const formData = new FormData();
      formData.append('class_name', form.class_name);
      formData.append('subject', form.subject);
      formData.append('chapter_number', form.chapter_number);
      formData.append('chapter_name', form.chapter_name);
      formData.append('videos', JSON.stringify(videos.filter((v) => v.title && v.youtube_url)));
      if (notesPdf) formData.append('notes_pdf', notesPdf);
      if (pyqPdf) formData.append('pyq_pdf', pyqPdf);

      await api.post('/api/chapters', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setMessage({ type: 'success', text: 'Chapter created successfully!' });
      setForm({ class_name: '10', subject: 'English', chapter_number: '', chapter_name: '' });
      setVideos([{ ...emptyVideo }]);
      setNotesPdf(null);
      setPyqPdf(null);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to create chapter.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-md border border-white/30 dark:border-gray-700/50 rounded-3xl p-5 shadow-lg transition-colors">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-orange-400 to-pink-500 flex items-center justify-center text-white text-xl shadow-lg shadow-orange-200 dark:shadow-orange-900/30">
            ⚙️
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-gray-800 dark:text-gray-100">Admin Panel</h1>
            <p className="text-xs text-gray-400 dark:text-gray-500">Create and manage chapters</p>
          </div>
        </div>
      </motion.div>

      {/* Form */}
      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-md border border-white/30 dark:border-gray-700/50 rounded-2xl p-6 space-y-5 shadow-lg transition-colors"
      >
        <h2 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">Add New Chapter</h2>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 block">Class</label>
            <input type="text" value={form.class_name} onChange={(e) => setForm({ ...form, class_name: e.target.value })} className="w-full border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2 text-sm bg-white/50 dark:bg-gray-900/50 text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-colors" required />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 block">Subject</label>
            <input type="text" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="w-full border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2 text-sm bg-white/50 dark:bg-gray-900/50 text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-colors" required />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 block">Chapter Number</label>
            <input type="number" value={form.chapter_number} onChange={(e) => setForm({ ...form, chapter_number: e.target.value })} className="w-full border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2 text-sm bg-white/50 dark:bg-gray-900/50 text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-colors" required />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 block">Chapter Name</label>
            <input type="text" value={form.chapter_name} onChange={(e) => setForm({ ...form, chapter_name: e.target.value })} className="w-full border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2 text-sm bg-white/50 dark:bg-gray-900/50 text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-colors" required />
          </div>
        </div>

        {/* Videos */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wide">YouTube Videos (max 4)</p>
            {videos.length < 4 && (
              <button type="button" onClick={addVideo} className="text-xs text-indigo-500 dark:text-indigo-400 font-semibold hover:text-indigo-700 dark:hover:text-indigo-300">+ Add video</button>
            )}
          </div>
          <div className="space-y-2">
            {videos.map((video, idx) => (
              <motion.div key={idx} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="flex gap-2">
                <input type="text" placeholder="Title" value={video.title} onChange={(e) => updateVideo(idx, 'title', e.target.value)} className="border border-gray-200 dark:border-gray-600 rounded-xl px-2 py-1.5 text-sm w-1/3 bg-white/50 dark:bg-gray-900/50 text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-indigo-400 transition-colors" />
                <input type="url" placeholder="YouTube URL" value={video.youtube_url} onChange={(e) => updateVideo(idx, 'youtube_url', e.target.value)} className="border border-gray-200 dark:border-gray-600 rounded-xl px-2 py-1.5 text-sm flex-1 bg-white/50 dark:bg-gray-900/50 text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-indigo-400 transition-colors" />
                {videos.length > 1 && (
                  <button type="button" onClick={() => removeVideo(idx)} className="text-red-400 hover:text-red-600 dark:hover:text-red-300 text-sm px-2 transition-colors">✕</button>
                )}
              </motion.div>
            ))}
          </div>
        </div>

        {/* File Uploads */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wide block mb-1">Notes PDF</label>
            <input type="file" accept="application/pdf" onChange={(e) => setNotesPdf(e.target.files[0])} className="text-xs text-gray-500 dark:text-gray-400 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-gradient-to-r file:from-indigo-500 file:to-purple-500 file:text-white hover:file:shadow-lg file:cursor-pointer" />
          </div>
          <div>
            <label className="text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wide block mb-1">PYQ PDF</label>
            <input type="file" accept="application/pdf" onChange={(e) => setPyqPdf(e.target.files[0])} className="text-xs text-gray-500 dark:text-gray-400 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-gradient-to-r file:from-orange-400 file:to-pink-500 file:text-white hover:file:shadow-lg file:cursor-pointer" />
          </div>
        </div>

        {message && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`text-sm font-medium px-4 py-2 rounded-xl ${message.type === 'success' ? 'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800' : 'bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800'}`}>
            {message.text}
          </motion.p>
        )}

        <button type="submit" disabled={submitting} className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white py-3 rounded-xl font-bold text-sm hover:shadow-lg hover:shadow-indigo-200 dark:hover:shadow-indigo-900/30 disabled:opacity-50 transition-all">
          {submitting ? 'Creating...' : 'Create Chapter'}
        </button>
      </motion.form>
    </div>
  );
}
