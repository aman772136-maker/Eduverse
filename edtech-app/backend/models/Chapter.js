const mongoose = require('mongoose');

const videoSchema = new mongoose.Schema({
  title: { type: String, required: true },       // e.g. "Line by Line Explanation", "Summary", "Q&A"
  youtube_url: { type: String, required: true }
}, { _id: false });

const chapterSchema = new mongoose.Schema({
  class_name: { type: String, required: true, trim: true },   // e.g. "10"
  subject: { type: String, required: true, trim: true },      // e.g. "English"
  chapter_number: { type: Number, required: true },
  chapter_name: { type: String, required: true, trim: true }, // e.g. "A Letter to God"

  // Feature 1: 3-4 YouTube Links
  videos: {
    type: [videoSchema],
    validate: {
      validator: (arr) => arr.length <= 4,
      message: 'A chapter can have a maximum of 4 videos.'
    },
    default: []
  },

  // Feature 2: Notes PDF
  notes_pdf_url: { type: String, required: false, default: null },
  notes_pdf_original_name: { type: String, required: false, default: null },

  // Feature 3: PYQ PDF
  pyq_pdf_url: { type: String, required: false, default: null },
  pyq_pdf_original_name: { type: String, required: false, default: null }

}, { timestamps: true });

// Helpful compound index: fast lookups by class + subject, ordered by chapter number
chapterSchema.index({ class_name: 1, subject: 1, chapter_number: 1 }, { unique: true });

module.exports = mongoose.model('Chapter', chapterSchema);
