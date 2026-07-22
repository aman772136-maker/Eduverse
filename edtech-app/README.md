# EdTech Web App (MERN) — Chapter Videos, Notes & PYQs

Full-stack scaffold matching the master prompt: Admin creates chapters with up to 4
YouTube videos + Notes PDF + PYQ PDF; students browse by chapter with a
Videos / Notes / PYQs tabbed view.

## Structure
```
edtech-app/
├── backend/
│   ├── models/Chapter.js          # Mongoose schema
│   ├── middleware/upload.js       # Multer config (PDF-only, 15MB limit)
│   ├── controllers/chapterController.js
│   ├── routes/chapterRoutes.js
│   ├── server.js
│   └── uploads/{notes,pyqs}/      # PDF storage (served at /uploads/...)
└── frontend/
    └── src/
        ├── api/axiosInstance.js
        ├── components/
        │   ├── ChapterList.jsx        # sidebar
        │   ├── StudentDashboard.jsx   # Videos/Notes/PYQs tabs + iframe embeds
        │   └── AdminChapterForm.jsx   # create chapter + upload PDFs
        ├── utils/youtube.js       # any YouTube URL -> embed URL
        └── App.jsx                # toggle Student/Admin view
```

## Run the backend
```bash
cd backend
npm install
cp .env.example .env      # edit MONGO_URI if not using local MongoDB
npm run dev                # nodemon server.js -> http://localhost:5000
```

## Run the frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev                 # http://localhost:5173
```

## API quick reference
| Method | Route              | Purpose                                   |
|--------|---------------------|--------------------------------------------|
| POST   | /api/chapters        | Create chapter (multipart: text fields + `videos` JSON string + `notes_pdf` + `pyq_pdf` files) |
| GET    | /api/chapters        | List chapters, filter with `?class_name=&subject=` |
| GET    | /api/chapters/:id    | Single chapter                             |
| PUT    | /api/chapters/:id    | Update chapter / replace PDFs              |
| DELETE | /api/chapters/:id    | Delete chapter + its PDF files             |

### Example: creating a chapter (cURL)
```bash
curl -X POST http://localhost:5000/api/chapters \
  -F "class_name=10" \
  -F "subject=English" \
  -F "chapter_number=1" \
  -F "chapter_name=A Letter to God" \
  -F 'videos=[{"title":"Summary","youtube_url":"https://youtu.be/XXXX"},{"title":"Q&A","youtube_url":"https://youtu.be/YYYY"}]' \
  -F "notes_pdf=@./chapter1-notes.pdf" \
  -F "pyq_pdf=@./chapter1-pyq.pdf"
```

## Notes on production
- Swap local disk storage in `middleware/upload.js` for Cloudinary (or S3) if
  you don't want PDFs on the app server's filesystem — same controller code
  works, just replace the multer storage engine with a Cloudinary storage
  adapter and store the returned secure_url instead of a local path.
- Add an auth middleware (e.g., JWT + role check) in front of the admin
  routes (`POST`, `PUT`, `DELETE`) before deploying — this scaffold leaves
  routes open so you can wire in whatever auth system you're already using.
