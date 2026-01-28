
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

// Multer configuration for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit
  },
  fileFilter: function (req, file, cb) {
    const allowedTypes = /audio\/(mpeg|mp3|wav|ogg|m4a)/;
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype) {
      return cb(null, true);
    }
    cb(new Error('Only audio files are allowed!'));
  }
});

// Generate flashcards endpoint
app.post('/api/generate-flashcards', upload.single('audio'), async (req, res) => {
  try {
    const { numCards } = req.body;
    const audioFile = req.file;

    if (!audioFile) {
      return res.status(400).json({ error: 'No audio file uploaded' });
    }

    if (!numCards || numCards < 1) {
      return res.status(400).json({ error: 'Invalid number of flashcards' });
    }

    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 3000));

    // Generate mock flashcards
    const flashcards = [];
    for (let i = 0; i < parseInt(numCards); i++) {
      flashcards.push({
        id: i + 1,
        question: `Question ${i + 1}`,
        answer: `This is the answer to question ${i + 1}. It contains detailed information that would be extracted from the audio file.`
      });
    }

    // Clean up uploaded file (optional - keep if you want to store them)
    // fs.unlinkSync(audioFile.path);

    res.json({
      success: true,
      flashcards: flashcards,
      message: 'Flashcards generated successfully'
    });

  } catch (error) {
    console.error('Error generating flashcards:', error);
    res.status(500).json({ error: 'Failed to generate flashcards' });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
