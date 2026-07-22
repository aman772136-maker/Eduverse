const Chapter = require('../models/Chapter');
const fs = require('fs');
const path = require('path');

// Build a public URL for an uploaded file
const buildFileUrl = (req, folder, filename) =>
  `${req.protocol}://${req.get('host')}/uploads/${folder}/${filename}`;

// @desc    Create a new chapter (with optional Notes PDF + PYQ PDF upload)
// @route   POST /api/chapters
// @access  Admin
exports.createChapter = async (req, res) => {
  try {
    const { class_name, subject, chapter_number, chapter_name } = req.body;

    if (!class_name || !subject || !chapter_number || !chapter_name) {
      return res.status(400).json({
        success: false,
        message: 'class_name, subject, chapter_number and chapter_name are required.'
      });
    }

    // videos comes in as a JSON string from multipart/form-data, e.g.
    // '[{"title":"Summary","youtube_url":"https://youtu.be/..."}]'
    let videos = [];
    if (req.body.videos) {
      try {
        videos = JSON.parse(req.body.videos);
      } catch (err) {
        return res.status(400).json({ success: false, message: 'videos must be valid JSON.' });
      }
    }

    if (videos.length > 4) {
      return res.status(400).json({ success: false, message: 'A chapter can have a maximum of 4 videos.' });
    }

    const chapterData = {
      class_name,
      subject,
      chapter_number,
      chapter_name,
      videos
    };

    // req.files populated by multer's .fields() middleware
    if (req.files?.notes_pdf?.[0]) {
      const file = req.files.notes_pdf[0];
      chapterData.notes_pdf_url = buildFileUrl(req, 'notes', file.filename);
      chapterData.notes_pdf_original_name = file.originalname;
    }

    if (req.files?.pyq_pdf?.[0]) {
      const file = req.files.pyq_pdf[0];
      chapterData.pyq_pdf_url = buildFileUrl(req, 'pyqs', file.filename);
      chapterData.pyq_pdf_original_name = file.originalname;
    }

    const chapter = await Chapter.create(chapterData);
    return res.status(201).json({ success: true, data: chapter });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'A chapter with this class, subject and chapter number already exists.'
      });
    }
    console.error('createChapter error:', error);
    return res.status(500).json({ success: false, message: 'Server error while creating chapter.' });
  }
};

// @desc    Get all chapters, optional filters: class_name, subject
// @route   GET /api/chapters?class_name=10&subject=English
// @access  Public/Student
exports.getChapters = async (req, res) => {
  try {
    const filter = {};
    if (req.query.class_name) filter.class_name = req.query.class_name;
    if (req.query.subject) filter.subject = req.query.subject;

    const chapters = await Chapter.find(filter).sort({ chapter_number: 1 });
    return res.status(200).json({ success: true, count: chapters.length, data: chapters });
  } catch (error) {
    console.error('getChapters error:', error);
    return res.status(500).json({ success: false, message: 'Server error while fetching chapters.' });
  }
};

// @desc    Get a single chapter by ID
// @route   GET /api/chapters/:id
// @access  Public/Student
exports.getChapterById = async (req, res) => {
  try {
    const chapter = await Chapter.findById(req.params.id);
    if (!chapter) {
      return res.status(404).json({ success: false, message: 'Chapter not found.' });
    }
    return res.status(200).json({ success: true, data: chapter });
  } catch (error) {
    console.error('getChapterById error:', error);
    return res.status(500).json({ success: false, message: 'Server error while fetching chapter.' });
  }
};

// @desc    Update a chapter (text fields and/or replace PDFs)
// @route   PUT /api/chapters/:id
// @access  Admin
exports.updateChapter = async (req, res) => {
  try {
    const chapter = await Chapter.findById(req.params.id);
    if (!chapter) {
      return res.status(404).json({ success: false, message: 'Chapter not found.' });
    }

    const { class_name, subject, chapter_number, chapter_name } = req.body;
    if (class_name) chapter.class_name = class_name;
    if (subject) chapter.subject = subject;
    if (chapter_number) chapter.chapter_number = chapter_number;
    if (chapter_name) chapter.chapter_name = chapter_name;

    if (req.body.videos) {
      try {
        const videos = JSON.parse(req.body.videos);
        if (videos.length > 4) {
          return res.status(400).json({ success: false, message: 'Maximum 4 videos allowed.' });
        }
        chapter.videos = videos;
      } catch (err) {
        return res.status(400).json({ success: false, message: 'videos must be valid JSON.' });
      }
    }

    // Replace notes PDF if a new one is uploaded (delete old file from disk)
    if (req.files?.notes_pdf?.[0]) {
      deleteLocalFileFromUrl(chapter.notes_pdf_url, 'notes');
      const file = req.files.notes_pdf[0];
      chapter.notes_pdf_url = buildFileUrl(req, 'notes', file.filename);
      chapter.notes_pdf_original_name = file.originalname;
    }

    // Replace PYQ PDF if a new one is uploaded
    if (req.files?.pyq_pdf?.[0]) {
      deleteLocalFileFromUrl(chapter.pyq_pdf_url, 'pyqs');
      const file = req.files.pyq_pdf[0];
      chapter.pyq_pdf_url = buildFileUrl(req, 'pyqs', file.filename);
      chapter.pyq_pdf_original_name = file.originalname;
    }

    await chapter.save();
    return res.status(200).json({ success: true, data: chapter });
  } catch (error) {
    console.error('updateChapter error:', error);
    return res.status(500).json({ success: false, message: 'Server error while updating chapter.' });
  }
};

// @desc    Delete a chapter (and its PDF files from disk)
// @route   DELETE /api/chapters/:id
// @access  Admin
exports.deleteChapter = async (req, res) => {
  try {
    const chapter = await Chapter.findById(req.params.id);
    if (!chapter) {
      return res.status(404).json({ success: false, message: 'Chapter not found.' });
    }

    deleteLocalFileFromUrl(chapter.notes_pdf_url, 'notes');
    deleteLocalFileFromUrl(chapter.pyq_pdf_url, 'pyqs');

    await chapter.deleteOne();
    return res.status(200).json({ success: true, message: 'Chapter deleted.' });
  } catch (error) {
    console.error('deleteChapter error:', error);
    return res.status(500).json({ success: false, message: 'Server error while deleting chapter.' });
  }
};

// Helper: remove an old uploaded file from disk given its stored URL
function deleteLocalFileFromUrl(fileUrl, folder) {
  if (!fileUrl) return;
  const filename = fileUrl.split('/').pop();
  const filePath = path.join(__dirname, '..', 'uploads', folder, filename);
  fs.unlink(filePath, (err) => {
    if (err && err.code !== 'ENOENT') console.error('Failed to delete old file:', err);
  });
}
