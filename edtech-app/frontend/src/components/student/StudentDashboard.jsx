import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { getYoutubeEmbedUrl } from '../../utils/youtube';
import QuizTab from './QuizTab';
import VisualNoteCard from '../ui/VisualNoteCard';

const TABS = [
  { id: 'videos', label: 'Videos', icon: '🎬', color: 'from-blue-500 to-cyan-400' },
  { id: 'notes', label: 'Notes', icon: '📝', color: 'from-purple-500 to-pink-400' },
  { id: 'pyqs', label: 'PYQs', icon: '📄', color: 'from-orange-400 to-yellow-300' },
  { id: 'visual', label: 'Visual Notes', icon: '🖼️', color: 'from-pink-500 to-rose-400' },
  { id: 'quiz', label: 'Quiz', icon: '🎯', color: 'from-green-400 to-emerald-300' }
];

const visualNotes = [
  {
    id: 1,
    image: '/Gemini_Generated_Image_la340dla340dla34.png',
    title: 'Chapter 1: The Last Lesson',
    description: 'A 4-panel comic strip summarizing "The Last Lesson" by Alphonse Daudet, featuring young Franz arriving to a quiet classroom and M. Hamel writing "Vive La France" on the chalkboard.',
    subject: 'English',
    alt: 'A 4-panel comic strip summarizing Chapter 1: The Last Lesson, featuring young Franz arriving to a quiet classroom and M. Hamel writing Vive La France on the chalkboard.'
  }
];

function VideosTab({ chapter }) {
  if (!chapter.videos || chapter.videos.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-4xl mb-2">🎬</p>
        <p className="text-sm text-gray-400 dark:text-gray-500">No videos added for this chapter yet.</p>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      {chapter.videos.map((video, idx) => {
        const embedUrl = getYoutubeEmbedUrl(video.youtube_url);
        return (
          <motion.div key={idx} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }} className="space-y-2">
            <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">{video.title}</p>
            {embedUrl ? (
              <div className="aspect-video w-full rounded-2xl overflow-hidden shadow-lg border border-white/30 dark:border-gray-700/50 bg-black">
                <iframe className="w-full h-full" src={embedUrl} title={video.title} frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
              </div>
            ) : (
              <p className="text-xs text-red-500 bg-red-50 dark:bg-red-900/30 dark:text-red-400 rounded-xl px-3 py-2">Invalid YouTube link.</p>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}

function PdfTab({ label, url, originalName, icon }) {
  if (!url) {
    return (
      <div className="text-center py-12">
        <p className="text-4xl mb-2">{icon}</p>
        <p className="text-sm text-gray-400 dark:text-gray-500">No {label.toLowerCase()} uploaded for this chapter yet.</p>
      </div>
    );
  }
  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-md border border-white/30 dark:border-gray-700/50 rounded-2xl px-5 py-4 flex items-center justify-between shadow-lg transition-colors">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-xl shadow-lg shadow-indigo-200 dark:shadow-indigo-900/30">
          {icon}
        </div>
        <div>
          <p className="text-sm font-bold text-gray-800 dark:text-gray-200">{label}</p>
          <p className="text-xs text-gray-400 dark:text-gray-500">{originalName || 'document.pdf'}</p>
        </div>
      </div>
      <div className="flex gap-2">
        <a href={url} target="_blank" rel="noopener noreferrer" className="text-sm px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-medium hover:shadow-lg hover:shadow-indigo-200 dark:hover:shadow-indigo-900/30 transition-all">
          View
        </a>
        <a href={url} download className="text-sm px-4 py-2 rounded-xl border-2 border-indigo-300 dark:border-indigo-600 text-indigo-600 dark:text-indigo-400 font-medium hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-all">
          Download
        </a>
      </div>
    </motion.div>
  );
}

export default function StudentDashboard({ selectedChapter }) {
  const [activeTab, setActiveTab] = useState('videos');

  if (!selectedChapter) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <motion.p animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 3 }} className="text-6xl mb-4">📚</motion.p>
          <p className="text-gray-400 dark:text-gray-500 text-sm">Select a chapter from the sidebar to begin.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-md border border-white/30 dark:border-gray-700/50 rounded-3xl p-5 shadow-lg transition-colors">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 flex items-center justify-center text-white text-xl shadow-lg shadow-indigo-200 dark:shadow-indigo-900/30">
            📖
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-gray-800 dark:text-gray-100">
              Chapter {selectedChapter.chapter_number}: {selectedChapter.chapter_name}
            </h2>
            <p className="text-xs text-gray-400 dark:text-gray-500">Class {selectedChapter.class_name} · {selectedChapter.subject}</p>
          </div>
        </div>
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((tab) => (
          <motion.button
            key={tab.id}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === tab.id
                ? `bg-gradient-to-r ${tab.color} text-white shadow-lg`
                : 'bg-white/50 dark:bg-gray-800/50 text-gray-500 dark:text-gray-400 hover:bg-white/80 dark:hover:bg-gray-700/50 border border-white/30 dark:border-gray-700/50'
            }`}
          >
            <span>{tab.icon}</span>
            {tab.label}
          </motion.button>
        ))}
      </div>

      {/* Tab Content */}
      <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
        {activeTab === 'videos' && <VideosTab chapter={selectedChapter} />}
        {activeTab === 'notes' && <PdfTab label="Notes" url={selectedChapter.notes_pdf_url} originalName={selectedChapter.notes_pdf_original_name} icon="📝" />}
        {activeTab === 'pyqs' && <PdfTab label="Previous Year Questions" url={selectedChapter.pyq_pdf_url} originalName={selectedChapter.pyq_pdf_original_name} icon="📄" />}
        {activeTab === 'visual' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {visualNotes.map((note) => <VisualNoteCard key={note.id} note={note} />)}
          </div>
        )}
        {activeTab === 'quiz' && <QuizTab chapter={selectedChapter} />}
      </motion.div>
    </div>
  );
}
