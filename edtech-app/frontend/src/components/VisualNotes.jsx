import React, { useState } from 'react';

const visualNotes = [
  {
    id: 1,
    image: '/Gemini_Generated_Image_la340dla340dla34.png',
    title: 'Chapter 1: The Last Lesson',
    description:
      'A 4-panel comic strip summarizing "The Last Lesson" by Alphonse Daudet, featuring young Franz arriving to a quiet classroom and M. Hamel writing "Vive La France" on the chalkboard.',
    alt: 'A 4-panel comic strip summarizing Chapter 1: The Last Lesson, featuring young Franz arriving to a quiet classroom and M. Hamel writing Vive La France on the chalkboard.'
  }
];

export default function VisualNotes() {
  const [lightbox, setLightbox] = useState(null);

  return (
    <div className="space-y-6">
      <p className="text-sm text-gray-500">
        Explore visual summaries, mind maps, and educational comic strips for each chapter.
      </p>

      {/* Gallery Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {visualNotes.map((note) => (
          <div
            key={note.id}
            className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer group"
            onClick={() => setLightbox(note)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && setLightbox(note)}
            aria-label={`View ${note.title}`}
          >
            {/* Image */}
            <div className="relative overflow-hidden">
              <img
                src={note.image}
                alt={note.alt}
                className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300 flex items-center justify-center">
                <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-white/90 rounded-full px-3 py-1.5 text-xs font-medium text-gray-700 shadow">
                  Click to expand
                </span>
              </div>
            </div>

            {/* Caption */}
            <div className="p-4">
              <h3 className="text-sm font-bold text-gray-800">{note.title}</h3>
              <p className="text-xs text-gray-500 mt-1 leading-relaxed">{note.description}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Lightbox / Modal */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 sm:p-8"
          onClick={() => setLightbox(null)}
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.title}
        >
          <div
            className="relative max-w-4xl w-full bg-white rounded-2xl shadow-2xl overflow-hidden animate-in"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              onClick={() => setLightbox(null)}
              className="absolute top-3 right-3 z-10 bg-white/90 hover:bg-white rounded-full p-2 shadow-md transition-colors"
              aria-label="Close lightbox"
            >
              <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Full image */}
            <img
              src={lightbox.image}
              alt={lightbox.alt}
              className="w-full max-h-[75vh] object-contain bg-gray-50"
            />

            {/* Caption below image */}
            <div className="p-5 border-t border-gray-100">
              <h3 className="text-base font-bold text-gray-800">{lightbox.title}</h3>
              <p className="text-sm text-gray-500 mt-1">{lightbox.description}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
