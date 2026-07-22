import React from 'react';

export default function ChapterList({ chapters, selectedChapterId, onSelect }) {
  if (!chapters.length) {
    return (
      <p className="text-sm text-gray-500 dark:text-gray-400 px-4 py-6">
        No chapters available yet.
      </p>
    );
  }

  return (
    <nav className="flex flex-col divide-y divide-gray-100 dark:divide-gray-700/50">
      {chapters.map((chapter) => {
        const isActive = chapter._id === selectedChapterId;
        return (
          <button
            key={chapter._id}
            onClick={() => onSelect(chapter._id)}
            className={`text-left px-4 py-3 transition-all duration-200 ${
              isActive
                ? 'bg-indigo-50 dark:bg-indigo-900/40 border-l-4 border-indigo-600 dark:border-indigo-400 text-indigo-700 dark:text-indigo-300 font-semibold'
                : 'hover:bg-gray-50 dark:hover:bg-gray-700/40 border-l-4 border-transparent text-gray-700 dark:text-gray-300'
            }`}
          >
            <span
              className={`block text-xs uppercase tracking-wide ${
                isActive
                  ? 'text-indigo-500 dark:text-indigo-400'
                  : 'text-gray-400 dark:text-gray-500'
              }`}
            >
              Chapter {chapter.chapter_number}
            </span>
            <span className="block text-sm">{chapter.chapter_name}</span>
          </button>
        );
      })}
    </nav>
  );
}
