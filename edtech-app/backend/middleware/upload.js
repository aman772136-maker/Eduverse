const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure upload folders exist
const notesDir = path.join(__dirname, '..', 'uploads', 'notes');
const pyqDir = path.join(__dirname, '..', 'uploads', 'pyqs');
[notesDir, pyqDir].forEach((dir) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

// Store notes and pyqs in separate folders based on fieldname
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === 'notes_pdf') return cb(null, notesDir);
    if (file.fieldname === 'pyq_pdf') return cb(null, pyqDir);
    return cb(new Error('Unexpected field'), null);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const safeName = file.originalname.replace(/\s+/g, '_');
    cb(null, `${file.fieldname}-${uniqueSuffix}-${safeName}`);
  }
});

// Only allow PDF files
const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only PDF files are allowed'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 15 * 1024 * 1024 } // 15 MB per PDF
});

// Use this in routes for creating/updating a chapter:
// upload.fields([{ name: 'notes_pdf', maxCount: 1 }, { name: 'pyq_pdf', maxCount: 1 }])
module.exports = upload;
