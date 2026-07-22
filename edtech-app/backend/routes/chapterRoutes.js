const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const {
  createChapter,
  getChapters,
  getChapterById,
  updateChapter,
  deleteChapter
} = require('../controllers/chapterController');

// Accept both PDF fields together (either can be omitted)
const pdfUpload = upload.fields([
  { name: 'notes_pdf', maxCount: 1 },
  { name: 'pyq_pdf', maxCount: 1 }
]);

// POST /api/chapters        -> create chapter (multipart/form-data)
// GET  /api/chapters        -> list chapters (optional ?class_name=&subject=)
router.route('/')
  .post(pdfUpload, createChapter)
  .get(getChapters);

// GET    /api/chapters/:id  -> single chapter
// PUT    /api/chapters/:id  -> update chapter (optionally replace PDFs)
// DELETE /api/chapters/:id  -> delete chapter
router.route('/:id')
  .get(getChapterById)
  .put(pdfUpload, updateChapter)
  .delete(deleteChapter);

module.exports = router;
