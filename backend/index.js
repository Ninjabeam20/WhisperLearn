import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import path from "path";
import fs from "fs";
import mongoose from "mongoose";
import { exec } from "child_process";
import session from "express-session";
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import crypto from "crypto";

// Models
import AudioData from "./models/AudioFile.js";
import User from "./models/User.js"; 

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// --- 1. MIDDLEWARE ---
app.use(cors({
  origin: "http://localhost:5173", // Must match frontend URL exactly
  credentials: true // Allow cookies to pass between frontend/backend
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// --- 2. DATABASE ---
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/whisperlearn')
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ MongoDB Connection Error:", err));

// --- 3. PASSPORT & SESSION ---
app.use(session({
    secret: process.env.SESSION_SECRET || "dev_secret",
    resave: false,
    saveUninitialized: false,
    cookie: { 
        secure: false, // Set 'true' only if using https
        maxAge: 24 * 60 * 60 * 1000 // 1 day
    } 
}));
app.use(passport.initialize());
app.use(passport.session());

passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser(async (id, done) => {
    try {
        const user = await User.findById(id);
        done(null, user);
    } catch(err) { done(err, null); }
});

// Google Strategy
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    passport.use(new GoogleStrategy({
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: "http://localhost:5000/auth/google/callback"
    }, async (accessToken, refreshToken, profile, done) => {
        try {
            let user = await User.findOne({ email: profile.emails[0].value });
            if (user) {
                if (!user.googleId) { user.googleId = profile.id; await user.save(); }
                return done(null, user);
            }
            user = new User({
                googleId: profile.id,
                email: profile.emails[0].value,
                displayName: profile.displayName
            });
            await user.save();
            done(null, user);
        } catch (err) { done(err, null); }
    }));
}

function hashPassword(password, salt) {
    return crypto.pbkdf2Sync(password, salt, 1000, 64, `sha512`).toString(`hex`);
}

// --- SECURITY MIDDLEWARE ---
// Use this to protect routes!
const ensureAuth = (req, res, next) => {
    if (req.isAuthenticated()) {
        return next();
    }
    res.status(401).json({ error: "Unauthorized. Please login." });
};

// --- 4. ROUTES ---

// Auth Check
app.get('/auth/check', (req, res) => {
    res.json({ 
        authenticated: req.isAuthenticated(), 
        user: req.user ? { displayName: req.user.displayName, email: req.user.email } : null 
    });
});

// Manual Login/Signup
app.post('/auth/action', async (req, res) => {
    const { email, password, mode } = req.body;
    try {
        if (mode === 'signup') {
            const existing = await User.findOne({ email });
            if(existing) return res.status(400).json({ error: "User exists" });

            const salt = crypto.randomBytes(16).toString('hex');
            const user = new User({ email, salt, password: hashPassword(password, salt), displayName: email.split('@')[0] });
            await user.save();
            
            req.login(user, err => {
                if(err) return res.status(500).json({ error: "Login failed" });
                res.json({ success: true, user });
            });
        } else {
            const user = await User.findOne({ email });
            if (user && user.password === hashPassword(password, user.salt)) {
                req.login(user, err => {
                    if(err) return res.status(500).json({ error: "Login error" });
                    res.json({ success: true, user });
                });
            } else { res.status(401).json({ error: "Invalid credentials" }); }
        }
    } catch (e) { res.status(500).json({ error: "Server Error" }); }
});

// Google Auth
app.get('/auth/google', passport.authenticate('google', { scope: ['profile', 'email'] }));
app.get('/auth/google/callback', 
    passport.authenticate('google', { failureRedirect: 'http://localhost:5173/login' }),
    (req, res) => res.redirect('http://localhost:5173/workspaces')
);

// Logout
app.get('/auth/logout', (req, res) => {
    req.logout(() => res.json({ success: true }));
});


// --- FILE HANDLING ---
const uploadDir = path.resolve(process.cwd(), "uploads");
const outputDir = path.resolve(process.cwd(), "outputs");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => { 
    const timestamp = Date.now();
    const cleanName = file.originalname.replace(/\s+/g, '_');
    cb(null, `${timestamp}-${cleanName}`); 
  },
});
const upload = multer({ storage, limits: { fileSize: 500 * 1024 * 1024 } });

function getPythonCommand() {
  // ... (Your existing python finder logic remains same)
  const cwd = process.cwd();
  const isWindows = process.platform === "win32";
  const venvNames = ["venv", ".venv", "env"];
  for (const name of venvNames) {
    const venvPath = path.join(cwd, name);
    if (fs.existsSync(venvPath)) {
      const execPath = isWindows ? path.join(venvPath, "Scripts", "python.exe") : path.join(venvPath, "bin", "python");
      if (fs.existsSync(execPath)) return `"${execPath}"`; 
    }
  }
  return isWindows ? "python" : "python3";
}

// --- SECURE API ROUTES ---

// 1. Get Workspaces (FILTERED BY USER)
app.get('/api/workspaces', ensureAuth, async (req, res) => {
    try {
      // ONLY find files where userId == Logged In User's ID
      const rawData = await AudioData.find({ userId: req.user._id }).sort({ createdAt: -1 });
      
      const workspaces = rawData.map(doc => ({
        _id: doc._id,
        workspaceName: doc.workspaceName || doc.originalName || "Untitled",
        createdAt: doc.createdAt
      }));
      res.json(workspaces);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch workspaces' });
    }
});

// 2. Get Single Workspace (SECURITY CHECK)
app.get('/api/workspace/:id', ensureAuth, async (req, res) => {
    try {
      const workspace = await AudioData.findById(req.params.id);
      
      if (!workspace) return res.status(404).json({ error: 'Not found' });
      
      // Security: Ensure the user asking owns this file
      if (workspace.userId.toString() !== req.user._id.toString()) {
          return res.status(403).json({ error: "Access denied" });
      }

      res.json(workspace);
    } catch (error) {
      res.status(500).json({ error: 'Error fetching' });
    }
});

// 3. Upload (SAVE USER ID)
app.post("/api/upload", ensureAuth, upload.single("audio"), async (req, res) => {
    if (!req.file) return res.status(400).json({ error: "No file" });
  
    try {
      // Check existing ONLY for this user
      const existingFile = await AudioData.findOne({ 
          originalName: req.file.originalname,
          userId: req.user._id // Check if THIS user uploaded it before
      }).sort({ createdAt: -1 });
  
      if (existingFile) {
        fs.unlink(req.file.path, (err) => {});
        return res.json({
          message: "File exists",
          fileName: existingFile.fileName, 
          originalName: existingFile.originalName,
          workspaceId: existingFile._id,
          isCached: true
        });
      }
  
      const newAudio = new AudioData({
        userId: req.user._id, // <--- IMPORTANT: SAVE USER ID
        workspaceName: req.body.workspaceName || req.file.originalname, 
        audioFileName: req.file.originalname,
        audioFilePath: req.file.path,
        fileName: req.file.filename,
        originalName: req.file.originalname,
      });
      
      await newAudio.save();
      return res.json({
        message: "Audio uploaded",
        fileName: req.file.filename,
        originalName: req.file.originalname,
        workspaceId: newAudio._id 
      });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: "Database error" });
    }
});

// 4. Generate (Already Secure-ish via Filename, but good to add checks)
// app.post("/api/generate", async (req, res) => {
//     // Note: We don't strictly force ensureAuth here if you want background processing,
//     // but ideally, you should. 
//     // For now, it finds by unique filename, which is reasonably safe.
    
//     // ... [COPY YOUR GENERATE LOGIC FROM PREVIOUS ANSWER EXACTLY] ...
//     // ... (Transcript, Summary, Flashcards, Youtube) ...
//     // The python logic doesn't need changes.
//     // Just paste the 'app.post("/api/generate", ...)' block here.
    
//     // TO KEEP IT SHORT: Paste the generate code I gave you 2 messages ago here.
//     const { fileName, option } = req.body;
//     // ... (Rest of logic)
// });

app.post("/api/generate", async (req, res) => {
    const { fileName, option } = req.body;
    if (!fileName || !option) return res.status(400).json({ error: "Missing data" });
  
    const inputFile = path.join(uploadDir, fileName);
    const baseName = path.parse(fileName).name; 
    const transcriptFile = path.join(outputDir, `${baseName}.txt`);
    const pythonExec = getPythonCommand();
  
    try {
      let audioDoc = await AudioData.findOne({ fileName: fileName });
      if (!audioDoc) return res.status(404).json({ error: "Record not found" });
  
      if (option === "TRANSCRIPTER") {
          if (audioDoc.transcript && audioDoc.transcript.length > 5) {
              return res.json({ success: true, result: audioDoc.transcript });
          }
          const scriptPath = path.join(process.cwd(), "audio_processor.py");
          const command = `${pythonExec} "${scriptPath}" "${inputFile}" "${transcriptFile}"`;
          
          exec(command, async (error, stdout, stderr) => {
              if (error) return res.status(500).json({ error: "Transcription failed", details: stderr });
              if (fs.existsSync(transcriptFile)) {
                  const text = fs.readFileSync(transcriptFile, "utf-8");
                  audioDoc.transcript = text;
                  await audioDoc.save();
                  return res.json({ success: true, result: text });
              }
              return res.status(500).json({ error: "Output file missing" });
          });
      }
      else if (option === "SUMMARISER") {
          if (audioDoc.summary) return res.json({ success: true, result: audioDoc.summary });
          if (!fs.existsSync(transcriptFile)) {
               if (audioDoc.transcript) fs.writeFileSync(transcriptFile, audioDoc.transcript);
               else return res.status(400).json({ error: "Generate Transcript first." });
          }
          const scriptPath = path.join(process.cwd(), "summarizer.py");
          const command = `${pythonExec} "${scriptPath}" "${transcriptFile}"`;
          const env = { ...process.env };
  
          exec(command, { env }, async (error, stdout, stderr) => {
              if (error) return res.status(500).json({ error: "Summarization failed" });
              const summaryText = stdout;
              audioDoc.summary = summaryText;
              await audioDoc.save();
              res.json({ success: true, result: summaryText });
          });
      }
      else if (option === "FLASHCARDS") {
          if (audioDoc.flashcards && audioDoc.flashcards.length > 0) return res.json({ success: true, result: audioDoc.flashcards });
          if (!fs.existsSync(transcriptFile)) {
               if (audioDoc.transcript) fs.writeFileSync(transcriptFile, audioDoc.transcript);
               else return res.status(400).json({ error: "Generate Transcript first." });
          }
          const scriptPath = path.join(process.cwd(), "flashcards.py");
          const command = `${pythonExec} "${scriptPath}" "${transcriptFile}"`;
          const env = { ...process.env };
  
          exec(command, { env }, async (error, stdout, stderr) => {
              if (error) return res.status(500).json({ error: "Flashcard failed" });
              try {
                  const rawJson = stdout.trim();
                  const cardsArray = JSON.parse(rawJson);
                  const normalizedCards = cardsArray.map(c => ({
                      question: c.front || c.question,
                      answer: c.back || c.answer,
                      front: c.front || c.question,
                      back: c.back || c.answer
                  }));
                  audioDoc.flashcards = normalizedCards;
                  audioDoc.flashcardsRaw = rawJson;
                  await audioDoc.save();
                  res.json({ success: true, result: normalizedCards });
              } catch (e) { res.status(500).json({ error: "JSON Parse Error" }); }
          });
      }
      else if (option === "YOUTUBE LINK SUGGESTIONS") {
          if (audioDoc.youtubeLinks && audioDoc.youtubeLinks.length > 0) return res.json({ success: true, result: audioDoc.youtubeLinks });
          if (!fs.existsSync(transcriptFile)) {
               if (audioDoc.transcript) fs.writeFileSync(transcriptFile, audioDoc.transcript);
               else return res.status(400).json({ error: "Generate Transcript first." });
          }
          const scriptPath = path.join(process.cwd(), "youtubelinks.py");
          const command = `${pythonExec} "${scriptPath}" "${transcriptFile}"`;
          
          exec(command, async (error, stdout, stderr) => {
              if (error) return res.status(500).json({ error: "Search failed" });
              try {
                  const rawData = JSON.parse(stdout.trim());
                  let links = [];
                  if (Array.isArray(rawData)) {
                      rawData.forEach(topic => {
                          if (topic.videos) topic.videos.forEach(v => links.push(v.url));
                      });
                  }
                  audioDoc.youtubeLinks = links;
                  audioDoc.youtubeLinksRaw = stdout.trim();
                  await audioDoc.save();
                  res.json({ success: true, result: rawData });
              } catch (e) { res.status(500).json({ error: "JSON Parse Error" }); }
          });
      }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
