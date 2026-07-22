import React, { useEffect, useState } from 'react';
import api from '../api/axiosInstance';
import ChapterList from './ChapterList';
import QuizTab from './QuizTab';
import VisualNotes from './VisualNotes';
import { getYoutubeEmbedUrl } from '../utils/youtube';

const TABS = ['Videos', 'Notes', 'PYQs', 'Quiz', 'Visual Notes'];

export default function StudentDashboard() {
  const [className, setClassName] = useState('10');
  const [subject, setSubject] = useState('English');
  const [chapters, setChapters] = useState([]);
  const [selectedChapterId, setSelectedChapterId] = useState(null);
  const [activeTab, setActiveTab] = useState('Videos');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchChapters();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [className, subject]);

  const fetchChapters = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get('/chapters', {
        params: { class_name: className, subject }
      });
      setChapters(data.data);
      if (data.data.length > 0) {
        setSelectedChapterId(data.data[0]._id);
      } else {
        setSelectedChapterId(null);
      }
    } catch (err) {
      console.error(err);
      setError('Could not load chapters. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const selectedChapter = chapters.find((c) => c._id === selectedChapterId);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      {/* ─── Header ────────────────────────────────────────────── */}
      <header className="bg-indigo-600 dark:bg-indigo-700 text-white px-6 py-4 shadow-lg transition-colors duration-300">
        <h1 className="text-xl font-bold">Student Dashboard</h1>
        <div className="flex gap-3 mt-3">
          <select
            value={className}
            onChange={(e) => setClassName(e.target.value)}
            className="rounded px-2 py-1 text-sm text-gray-800 dark:text-gray-100 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          >
            {['9', '10', '11', '12'].map((c) => (
              <option key={c} value={c}>Class {c}</option>
            ))}
          </select>
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="rounded px-2 py-1 text-sm text-gray-800 dark:text-gray-100 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          >
            {['English', 'Science', 'Maths', 'Social Science'].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </header>

      {/* ─── Content grid ──────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 max-w-6xl mx-auto p-6">
        {/* Sidebar */}
        <aside className="md:col-span-1 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden transition-colors duration-300">
          {loading ? (
            <p className="p-4 text-sm text-gray-500 dark:text-gray-400">Loading chapters…</p>
          ) : (
            <ChapterList
              chapters={chapters}
              selectedChapterId={selectedChapterId}
              onSelect={(id) => {
                setSelectedChapterId(id);
                setActiveTab('Videos');
              }}
            />
          )}
        </aside>

        {/* Main content */}
        <main className="md:col-span-3 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 p-6 min-h-[400px] transition-colors duration-300">
          {error && (
            <p className="text-red-600 dark:text-red-400 text-sm mb-4">{error}</p>
          )}

          {!error && !selectedChapter && !loading && (
            <p className="text-gray-500 dark:text-gray-400">Select a chapter to begin.</p>
          )}

          {selectedChapter && (
            <>
              <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-1">
                Chapter {selectedChapter.chapter_number}: {selectedChapter.chapter_name}
              </h2>
              <p className="text-sm text-gray-400 dark:text-gray-500 mb-4">
                Class {selectedChapter.class_name} · {selectedChapter.subject}
              </p>

              {/* ─── Tabs ───────────────────────────────────────── */}
              <div className="flex gap-2 border-b border-gray-200 dark:border-gray-700 mb-5">
                {TABS.map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 py-2 text-sm font-medium -mb-px border-b-2 transition-colors ${
                      activeTab === tab
                        ? 'border-indigo-600 dark:border-indigo-400 text-indigo-600 dark:text-indigo-400'
                        : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {activeTab === 'Videos' && <VideosTab chapter={selectedChapter} />}
              {activeTab === 'Notes' && (
                <PdfTab
                  label="Notes"
                  url={selectedChapter.notes_pdf_url}
                  originalName={selectedChapter.notes_pdf_original_name}
                />
              )}
              {activeTab === 'PYQs' && (
                <PdfTab
                  label="Previous Year Questions"
                  url={selectedChapter.pyq_pdf_url}
                  originalName={selectedChapter.pyq_pdf_original_name}
                />
              )}
              {activeTab === 'Quiz' && <QuizTab chapter={selectedChapter} />}
              {activeTab === 'Visual Notes' && <VisualNotes />}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

/* ─── VideosTab ───────────────────────────────────────────────── */
function VideosTab({ chapter }) {
  if (!chapter.videos || chapter.videos.length === 0) {
    return (
      <p className="text-gray-500 dark:text-gray-400 text-sm">
        No videos added for this chapter yet.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {chapter.videos.map((video, idx) => {
        const embedUrl = getYoutubeEmbedUrl(video.youtube_url);
        return (
          <div key={idx} className="space-y-2">
            <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">
              {video.title}
            </p>
            {embedUrl ? (
              <div className="aspect-video w-full rounded-lg overflow-hidden shadow-sm border border-gray-200 dark:border-gray-600 bg-black">
                <iframe
                  className="w-full h-full"
                  src={embedUrl}
                  title={video.title}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <p className="text-xs text-red-500 dark:text-red-400">Invalid YouTube link.</p>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ─── PdfTab ──────────────────────────────────────────────────── */
function PdfTab({ label, url, originalName }) {
  if (!url) {
    return (
      <p className="text-gray-500 dark:text-gray-400 text-sm">
        No {label.toLowerCase()} uploaded for this chapter yet.
      </p>
    );
  }

  return (
    <div className="flex items-center justify-between bg-gray-50 dark:bg-gray-700/40 border border-gray-200 dark:border-gray-600 rounded-lg px-4 py-3 transition-colors duration-200">
      <div>
        <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{label}</p>
        <p className="text-xs text-gray-400 dark:text-gray-500">{originalName || 'document.pdf'}</p>
      </div>
      <div className="flex gap-2">
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm px-3 py-1.5 rounded bg-indigo-600 text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 transition-colors"
        >
          View
        </a>
        <a
          href={url}
          download
          className="text-sm px-3 py-1.5 rounded border border-indigo-600 dark:border-indigo-400 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors"
        >
          Download
        </a>
      </div>
    </div>
  );
}
