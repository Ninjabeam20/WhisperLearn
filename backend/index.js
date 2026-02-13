import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import path from "path";
import fs from "fs";
import mongoose from "mongoose";
import { exec } from "child_process";

// Import the Unified Model
import AudioData from "./models/AudioFile.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
// Serve uploads folder so frontend can play audio if needed
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// --- DATABASE CONNECTION ---
// Using 127.0.0.1 to avoid Mac localhost issues
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/whisperlearn')
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ MongoDB Connection Error:", err));

// 1. Setup Directories
const uploadDir = path.resolve(process.cwd(), "uploads");
const outputDir = path.resolve(process.cwd(), "outputs");

if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

// 2. Multer Config
const storage = multer.diskStorage({
  destination: function (req, file, cb) { cb(null, uploadDir); },
  filename: function (req, file, cb) { 
    const timestamp = Date.now();
    const cleanName = file.originalname.replace(/\s+/g, '_');
    cb(null, `${timestamp}-${cleanName}`); 
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 500 * 1024 * 1024 }, 
});

// --- HELPER: Python Finder ---
function getPythonCommand() {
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

// ========================================
// API ROUTES
// ========================================

app.get("/", (req, res) => {
  res.json({ status: "ok", message: "WhisperLearn API" });
});

// --- TEAM'S ROUTES (For Dashboard) ---

// Get All Workspaces (Dashboard)
app.get('/api/workspaces', async (req, res) => {
  try {
    const rawData = await AudioData.find().sort({ createdAt: -1 });
    
    // Process data to ensure every workspace has a name
    const workspaces = rawData.map(doc => ({
      _id: doc._id,
      // If workspaceName is missing (old data), use originalName or fileName
      workspaceName: doc.workspaceName || doc.originalName || doc.fileName || "Untitled Workspace",
      createdAt: doc.createdAt
    }));

    res.json(workspaces);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch workspaces' });
  }
});

// Get Single Workspace Content
app.get('/api/workspace/:id', async (req, res) => {
  try {
    const workspace = await AudioData.findById(req.params.id);
    if (!workspace) return res.status(404).json({ error: 'Workspace not found' });
    res.json(workspace);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch workspace' });
  }
});

// --- YOUR ROUTES (For Generation) ---

// Upload Audio -> Create Workspace Entry
// ... imports

// Replace the existing app.post("/api/upload", ...) with this:

app.post("/api/upload", upload.single("audio"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file" });

  try {
    // 1. DEDUPLICATION CHECK
    // Check if we already have a file with this exact name size/details
    const existingFile = await AudioData.findOne({ 
      originalName: req.file.originalname 
    }).sort({ createdAt: -1 }); // Get the most recent one

    if (existingFile) {
      console.log(`⚡ Found existing file: ${existingFile.workspaceName}. Using cached entry.`);
      
      // Delete the temp file multer just uploaded since we don't need it
      fs.unlink(req.file.path, (err) => { 
        if (err) console.error("Error deleting duplicate temp file:", err); 
      });

      return res.json({
        message: "File already exists. Using cached version.",
        fileName: existingFile.fileName, // Send back the EXISTING timestamped name
        originalName: existingFile.originalName,
        workspaceId: existingFile._id,
        isCached: true
      });
    }

    // 2. IF NEW, CREATE WORKSPACE
    const newAudio = new AudioData({
      workspaceName: req.body.workspaceName || req.file.originalname, 
      audioFileName: req.file.originalname,
      audioFilePath: req.file.path,
      fileName: req.file.filename,
      originalName: req.file.originalname,
    });
    
    await newAudio.save();
    console.log(`✅ Created New Workspace: ${newAudio.workspaceName}`);

    return res.json({
      message: "Audio uploaded",
      fileName: req.file.filename,
      originalName: req.file.originalname,
      workspaceId: newAudio._id 
    });
  } catch (err) {
    console.error("Upload Error:", err);
    return res.status(500).json({ error: "Database error during upload" });
  }
});

// Generate Content (Transcript, Summary, Flashcards, Links)
app.post("/api/generate", async (req, res) => {
  const { fileName, option } = req.body;
  
  if (!fileName || !option) return res.status(400).json({ error: "Missing data" });

  const inputFile = path.join(uploadDir, fileName);
  const baseName = path.parse(fileName).name; 
  const transcriptFile = path.join(outputDir, `${baseName}.txt`);
  const pythonExec = getPythonCommand();

  try {
    // Find by the internal fileName we saved during upload
    let audioDoc = await AudioData.findOne({ fileName: fileName });
    if (!audioDoc) return res.status(404).json({ error: "Record not found" });

    // --- TRANSCRIPTER ---
    if (option === "TRANSCRIPTER") {
        if (audioDoc.transcript && audioDoc.transcript.length > 5) {
            return res.json({ success: true, result: audioDoc.transcript });
        }
        const scriptPath = path.join(process.cwd(), "audio_processor.py");
        const command = `${pythonExec} "${scriptPath}" "${inputFile}" "${transcriptFile}"`;
        
        console.log(`Running Whisper...`);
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

    // --- SUMMARISER ---
    else if (option === "SUMMARISER") {
        if (audioDoc.summary) return res.json({ success: true, result: audioDoc.summary });

        if (!fs.existsSync(transcriptFile)) {
             if (audioDoc.transcript) fs.writeFileSync(transcriptFile, audioDoc.transcript);
             else return res.status(400).json({ error: "Generate Transcript first." });
        }

        const scriptPath = path.join(process.cwd(), "summarizer.py");
        const command = `${pythonExec} "${scriptPath}" "${transcriptFile}"`;
        const env = { ...process.env };

        console.log(`Running Summarizer...`);
        exec(command, { env }, async (error, stdout, stderr) => {
            if (error) return res.status(500).json({ error: "Summarization failed" });
            
            const summaryText = stdout;
            audioDoc.summary = summaryText;
            await audioDoc.save();
            res.json({ success: true, result: summaryText });
        });
    }

    // --- FLASHCARDS ---
    else if (option === "FLASHCARDS") {
        // We handle the Raw JSON string -> Object Array conversion here
        if (audioDoc.flashcards && audioDoc.flashcards.length > 0) {
             return res.json({ success: true, result: audioDoc.flashcards });
        }

        if (!fs.existsSync(transcriptFile)) {
             if (audioDoc.transcript) fs.writeFileSync(transcriptFile, audioDoc.transcript);
             else return res.status(400).json({ error: "Generate Transcript first." });
        }

        const scriptPath = path.join(process.cwd(), "flashcards.py");
        const command = `${pythonExec} "${scriptPath}" "${transcriptFile}"`;
        const env = { ...process.env };

        console.log(`Running Flashcards...`);
        exec(command, { env }, async (error, stdout, stderr) => {
            if (error) return res.status(500).json({ error: "Flashcard generation failed" });
            
            try {
                const rawJson = stdout.trim();
                const cardsArray = JSON.parse(rawJson);
                
                // Map fields to match Schema (question/answer vs front/back)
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
            } catch (e) {
                res.status(500).json({ error: "Failed to parse flashcards JSON" });
            }
        });
    }

    // --- YOUTUBE LINKS ---
    else if (option === "YOUTUBE LINK SUGGESTIONS") {
        if (audioDoc.youtubeLinks && audioDoc.youtubeLinks.length > 0) {
             return res.json({ success: true, result: audioDoc.youtubeLinks });
        }

        if (!fs.existsSync(transcriptFile)) {
             if (audioDoc.transcript) fs.writeFileSync(transcriptFile, audioDoc.transcript);
             else return res.status(400).json({ error: "Generate Transcript first." });
        }

        const scriptPath = path.join(process.cwd(), "youtubelinks.py");
        const command = `${pythonExec} "${scriptPath}" "${transcriptFile}"`;
        
        console.log(`Running YouTube Search...`);
        exec(command, async (error, stdout, stderr) => {
            if (error) return res.status(500).json({ error: "Search failed" });

            try {
                // Parse the JSON output from python (likely array of objects)
                // The schema expects Array of Strings [String], so we might need to adjust
                // OR we store the full JSON in a 'raw' field if the team wants objects.
                // For now, let's just store the whole JSON string in a Raw field if needed,
                // But for the array, let's extract URLs.
                
                const rawData = JSON.parse(stdout.trim());
                
                // Extract just links for the simple array, or keep raw
                // Let's assume rawData is [ { keyword: "", videos: [ { url: "" } ] } ]
                let links = [];
                if (Array.isArray(rawData)) {
                    rawData.forEach(topic => {
                        if (topic.videos) {
                            topic.videos.forEach(v => links.push(v.url));
                        }
                    });
                }

                audioDoc.youtubeLinks = links; // Simple array
                audioDoc.youtubeLinksRaw = stdout.trim(); // Complex object
                await audioDoc.save();
                
                res.json({ success: true, result: rawData });
            } catch (e) {
                res.status(500).json({ error: "Failed to parse YouTube JSON" });
            }
        });
    }

  } catch (err) {
      console.error("Server Error:", err);
      res.status(500).json({ error: "Internal Server Error" });
  }
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});