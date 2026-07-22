import React, { useState } from 'react';
import api from '../api/axiosInstance';

const emptyVideo = { title: '', youtube_url: '' };

export default function AdminChapterForm({ onCreated }) {
  const [form, setForm] = useState({
    class_name: '10',
    subject: 'English',
    chapter_number: '',
    chapter_name: ''
  });
  const [videos, setVideos] = useState([{ ...emptyVideo }]);
  const [notesPdf, setNotesPdf] = useState(null);
  const [pyqPdf, setPyqPdf] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);

  const updateVideo = (index, field, value) => {
    setVideos((prev) =>
      prev.map((v, i) => (i === index ? { ...v, [field]: value } : v))
    );
  };

  const addVideo = () => {
    if (videos.length >= 4) return;
    setVideos((prev) => [...prev, { ...emptyVideo }]);
  };

  const removeVideo = (index) => {
    setVideos((prev) => prev.filter((_, i) => i !== index));
  };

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

      const { data } = await api.post('/chapters', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setMessage({ type: 'success', text: 'Chapter created successfully.' });
      setForm({ class_name: '10', subject: 'English', chapter_number: '', chapter_name: '' });
      setVideos([{ ...emptyVideo }]);
      setNotesPdf(null);
      setPyqPdf(null);
      onCreated?.(data.data);
    } catch (err) {
      console.error(err);
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to create chapter.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-2xl mx-auto bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 space-y-5 transition-colors duration-300"
    >
      <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">Add New Chapter</h2>

      {/* ─── Basic fields ──────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-4">
        <input
          type="text"
          placeholder="Class (e.g. 10)"
          value={form.class_name}
          onChange={(e) => setForm({ ...form, class_name: e.target.value })}
          className="border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 transition-colors"
          required
        />
        <input
          type="text"
          placeholder="Subject (e.g. English)"
          value={form.subject}
          onChange={(e) => setForm({ ...form, subject: e.target.value })}
          className="border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 transition-colors"
          required
        />
        <input
          type="number"
          placeholder="Chapter Number"
          value={form.chapter_number}
          onChange={(e) => setForm({ ...form, chapter_number: e.target.value })}
          className="border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 transition-colors"
          required
        />
        <input
          type="text"
          placeholder="Chapter Name"
          value={form.chapter_name}
          onChange={(e) => setForm({ ...form, chapter_name: e.target.value })}
          className="border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 transition-colors"
          required
        />
      </div>

      {/* ─── YouTube Videos ────────────────────────────────────── */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
            YouTube Videos (max 4)
          </p>
          {videos.length < 4 && (
            <button
              type="button"
              onClick={addVideo}
              className="text-xs text-indigo-600 dark:text-indigo-400 font-medium hover:underline"
            >
              + Add video
            </button>
          )}
        </div>
        <div className="space-y-2">
          {videos.map((video, idx) => (
            <div key={idx} className="flex gap-2">
              <input
                type="text"
                placeholder="Title (e.g. Summary)"
                value={video.title}
                onChange={(e) => updateVideo(idx, 'title', e.target.value)}
                className="border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 rounded px-2 py-1.5 text-sm w-1/3 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 transition-colors"
              />
              <input
                type="url"
                placeholder="YouTube URL"
                value={video.youtube_url}
                onChange={(e) => updateVideo(idx, 'youtube_url', e.target.value)}
                className="border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 rounded px-2 py-1.5 text-sm flex-1 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 transition-colors"
              />
              {videos.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeVideo(idx)}
                  className="text-red-500 dark:text-red-400 text-xs px-2 hover:underline"
                >
                  ✕
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ─── File uploads ──────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-semibold text-gray-700 dark:text-gray-300 block mb-1">
            Notes PDF
          </label>
          <div className="relative">
            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => setNotesPdf(e.target.files[0])}
              className="text-sm text-gray-500 dark:text-gray-400 file:mr-3 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 dark:file:bg-indigo-900/40 file:text-indigo-700 dark:file:text-indigo-300 hover:file:bg-indigo-100 dark:hover:file:bg-indigo-800/50 file:cursor-pointer file:transition-colors"
            />
          </div>
        </div>
        <div>
          <label className="text-sm font-semibold text-gray-700 dark:text-gray-300 block mb-1">
            PYQ PDF
          </label>
          <div className="relative">
            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => setPyqPdf(e.target.files[0])}
              className="text-sm text-gray-500 dark:text-gray-400 file:mr-3 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 dark:file:bg-indigo-900/40 file:text-indigo-700 dark:file:text-indigo-300 hover:file:bg-indigo-100 dark:hover:file:bg-indigo-800/50 file:cursor-pointer file:transition-colors"
            />
          </div>
        </div>
      </div>

      {/* ─── Status message ────────────────────────────────────── */}
      {message && (
        <p
          className={`text-sm ${
            message.type === 'success'
              ? 'text-green-600 dark:text-green-400'
              : 'text-red-600 dark:text-red-400'
          }`}
        >
          {message.text}
        </p>
      )}

      {/* ─── Submit button ─────────────────────────────────────── */}
      <button
        type="submit"
        disabled={submitting}
        className="w-full bg-indigo-600 dark:bg-indigo-500 text-white py-2 rounded font-medium hover:bg-indigo-700 dark:hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
      >
        {submitting ? 'Creating…' : 'Create Chapter'}
      </button>
    </form>
  );
}
