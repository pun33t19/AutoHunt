import express from 'express';
import multer from 'multer';
import pdfParse from 'pdf-parse/lib/pdf-parse.js';
import mammoth from 'mammoth';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getResume, updateResume } from '../services/db.js';
import { extractKeywords } from '../services/matcher.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadDir = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const upload = multer({
  dest: uploadDir,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowed = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
    cb(null, allowed.includes(file.mimetype));
  },
});

const router = express.Router();

// GET /api/resume
router.get('/', (req, res) => {
  const resume = getResume();
  let keywords = [];
  try {
    keywords = JSON.parse(resume.keywords || '[]');
  } catch {
    keywords = [];
  }
  res.json({
    ...resume,
    keywords,
  });
});

// POST /api/resume/upload — file upload
router.post('/upload', upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file provided' });

    const filePath = req.file.path;
    const mime = req.file.mimetype;
    let rawText = '';

    if (mime === 'application/pdf') {
      const buffer = fs.readFileSync(filePath);
      const result = await pdfParse(buffer);
      rawText = result.text;
    } else if (mime.includes('wordprocessingml')) {
      const result = await mammoth.extractRawText({ path: filePath });
      rawText = result.value;
    } else {
      rawText = fs.readFileSync(filePath, 'utf-8');
    }

    fs.unlinkSync(filePath); // clean up temp file

    const keywords = extractKeywords(rawText);
    const updated = updateResume({
      filename: req.file.originalname,
      raw_text: rawText,
      keywords,
    });

    res.json({ ...updated, keywords });
  } catch (err) {
    console.error('[Resume] Upload error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/resume/text — paste text directly
router.post('/text', express.json(), (req, res) => {
  const { text } = req.body;
  if (!text) return res.status(400).json({ error: 'Text required' });

  const keywords = extractKeywords(text);
  const updated = updateResume({
    filename: 'pasted-resume.txt',
    raw_text: text,
    keywords,
  });

  res.json({ ...updated, keywords });
});

export default router;
