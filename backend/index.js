import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import path from "path";
import fs from "fs";
import mongoose from "mongoose";
import { exec } from "child_process";
import AudioFile from "./models/AudioFile.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// --- DATABASE CONNECTION ---
// Check your Compass screenshot. The DB name on the left was 'whisperlearncompa'
// Ensure this matches!
mongoose.connect(process.env.MONGO_URI)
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
    // REPLACE SPACES WITH UNDERSCORES to avoid command line errors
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
      const execPath = isWindows 
        ? path.join(venvPath, "Scripts", "python.exe")
        : path.join(venvPath, "bin", "python");
      if (fs.existsSync(execPath)) return `"${execPath}"`; 
    }
  }
  return isWindows ? "python" : "python3";
}

// --- ROUTES ---

app.get("/", (req, res) => {
  res.json({ status: "ok", message: "WhisperLearn API" });
});

// UPLOAD ROUTE
app.post("/api/upload", upload.single("audio"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file" });

  try {
    console.log(`📂 File Uploaded: ${req.file.filename}`);
    
    // Create DB Entry
    const newAudio = new AudioFile({
      fileName: req.file.filename,       // e.g. 123456-File_Name.mp3
      originalName: req.file.originalname, 
    });
    
    await newAudio.save();
    console.log("✅ Saved to MongoDB");

    return res.json({
      message: "Audio uploaded",
      fileName: req.file.filename,
      originalName: req.file.originalname,
    });
  } catch (err) {
    console.error("Upload Error:", err);
    return res.status(500).json({ error: "Database error during upload" });
  }
});

// GENERATE ROUTE
app.post("/api/generate", async (req, res) => {
  const { fileName, option } = req.body; // fileName might be "brian.mp3"
  
  if (!fileName || !option) return res.status(400).json({ error: "Missing data" });

  try {
    // 1. FIND IN DB FIRST
    let audioDoc = await AudioFile.findOne({ fileName: fileName.trim() });
    
    if (!audioDoc) {
        // Loose search if frontend sent originalName instead of the timestamped fileName
        audioDoc = await AudioFile.findOne({ 
            $or: [
                { fileName: { $regex: fileName.trim(), $options: 'i' } },
                { originalName: { $regex: fileName.trim(), $options: 'i' } }
            ]
        });
    }

    if (!audioDoc) {
        return res.status(404).json({ error: `File record not found in DB` });
    }

    // 2. NOW CONSTRUCT PATHS USING THE ACTUAL FILENAME FROM DB
    const actualFileName = audioDoc.fileName; // This will be "1770314323452-brian.mp3"
    const inputFile = path.join(uploadDir, actualFileName);
    const baseName = path.parse(actualFileName).name; 
    const transcriptFile = path.join(outputDir, `${baseName}.txt`);
    
    const pythonExec = getPythonCommand();
    const scriptPath = path.join(process.cwd(), "audio_processor.py");

    console.log(`✅ Using actual file: ${actualFileName}`);

    // --- OPTION: TRANSCRIPTER ---
    if (option === "TRANSCRIPTER") {
        if (audioDoc.transcript && audioDoc.transcript.length > 5) {
            console.log("⚡ Returning Transcript from Cache");
            return res.json({ success: true, result: audioDoc.transcript });
        }

        const scriptPath = path.join(process.cwd(), "audio_processor.py");
        // We use the Python Finder helper from earlier in the file
        const command = `${pythonExec} "${scriptPath}" "${inputFile}" "${transcriptFile}"`;
        
        console.log(`\n=== RUNNING WHISPER ===`);
        console.log(`Command: ${command}`);

        exec(command, async (error, stdout, stderr) => {
            // LOG EVERYTHING to help debug
            if (stdout) console.log(`[Python Logs]:\n${stdout}`);
            if (stderr) console.error(`[Python Errors]:\n${stderr}`);

            // 1. Check for Execution Errors (Crash)
            if (error) {
                console.error("❌ Whisper Script Crashed");
                
                // Try to find a user-friendly error in the logs
                let clientError = "Transcription failed.";
                if (stdout.includes("Could not load audio")) clientError = "Error: Audio file is corrupt or format not supported.";
                if (stdout.includes("FFmpeg")) clientError = "Error: FFmpeg issue on server.";
                
                return res.status(500).json({ error: clientError, details: stderr });
            }

            // 2. Check for File Existence
            if (fs.existsSync(transcriptFile)) {
                const text = fs.readFileSync(transcriptFile, "utf-8");

                if (text.trim().length === 0) {
                     return res.status(500).json({ error: "Transcription generated empty text. Audio might be silent." });
                }

                // UPDATE DB
                audioDoc.transcript = text;
                await audioDoc.save();
                console.log("✅ Transcript saved to DB");
                return res.json({ success: true, result: text });
            } else {
                console.error("❌ Script finished but output file is missing.");
                return res.status(500).json({ error: "Output file missing. Check backend logs for Python errors." });
            }
        });
    }

    // --- OPTION: SUMMARISER ---
    else if (option === "SUMMARISER") {
        if (audioDoc.summary) {
             console.log("⚡ Returning Summary from Cache");
             return res.json({ success: true, result: audioDoc.summary });
        }

        // Ensure we have a transcript first
        if (!fs.existsSync(transcriptFile)) {
             if (audioDoc.transcript) {
                // If DB has it but file is missing, recreate file for Python script
                fs.writeFileSync(transcriptFile, audioDoc.transcript);
             } else {
                return res.status(400).json({ error: "Please generate a Transcript first." });
             }
        }

        const scriptPath = path.join(process.cwd(), "summarizer.py");
        const command = `${pythonExec} "${scriptPath}" "${transcriptFile}"`;
        const env = { ...process.env }; // Pass API keys

        console.log(`Running Summarizer...`);
        exec(command, { env }, async (error, stdout, stderr) => {
            if (error) {
                console.error("Summarizer Error:", stderr);
                return res.status(500).json({ error: "Summarization failed" });
            }
            const summaryText = stdout;
            // UPDATE DB
            audioDoc.summary = summaryText;
            await audioDoc.save();
            console.log("✅ Summary saved to DB");
            res.json({ success: true, result: summaryText });
        });
    }
    
  // --- OPTION: FLASHCARDS ---
    else if (option === "FLASHCARDS") {
        // 1. Check DB Cache
        if (audioDoc.flashcards && audioDoc.flashcards.length > 5) {
             console.log("⚡ Returning Flashcards from Cache");
             return res.json({ success: true, result: audioDoc.flashcards });
        }

        // 2. Ensure Transcript Exists
        if (!fs.existsSync(transcriptFile)) {
             if (audioDoc.transcript) {
                fs.writeFileSync(transcriptFile, audioDoc.transcript);
             } else {
                return res.status(400).json({ error: "Please generate a Transcript first." });
             }
        }

        // 3. Run Python Script
        const scriptPath = path.join(process.cwd(), "flashcards.py");
        const command = `${pythonExec} "${scriptPath}" "${transcriptFile}"`;
        const env = { ...process.env }; 

        console.log(`Running Flashcard Generator...`);
        exec(command, { env }, async (error, stdout, stderr) => {
            if (error) {
                console.error("Flashcards Error:", stderr);
                return res.status(500).json({ error: "Flashcard generation failed" });
            }
            
            const flashcardsJson = stdout.trim();

            // Validate it is actual JSON before saving
            try {
                JSON.parse(flashcardsJson); // Just to check validity
                
                // 4. Update DB
                audioDoc.flashcards = flashcardsJson; // Save as JSON string
                await audioDoc.save();
                
                console.log("✅ Flashcards saved to DB");
                res.json({ success: true, result: flashcardsJson });
            } catch (e) {
                console.error("Invalid JSON from Python:", flashcardsJson);
                res.status(500).json({ error: "Failed to parse flashcards" });
            }
        });
    }
    // --- OPTION: YOUTUBE LINK SUGGESTIONS ---
    else if (option === "YOUTUBE LINK SUGGESTIONS") {
        // 1. Check Cache
        if (audioDoc.youtubeLinks && audioDoc.youtubeLinks.length > 5) {
             console.log("⚡ Returning YouTube Links from Cache");
             return res.json({ success: true, result: audioDoc.youtubeLinks });
        }

        // 2. Ensure Transcript
        if (!fs.existsSync(transcriptFile)) {
             if (audioDoc.transcript) {
                fs.writeFileSync(transcriptFile, audioDoc.transcript);
             } else {
                return res.status(400).json({ error: "Please generate a Transcript first." });
             }
        }

        // 3. Run Python
        const scriptPath = path.join(process.cwd(), "youtubelinks.py");
        const command = `${pythonExec} "${scriptPath}" "${transcriptFile}"`;
        
        console.log(`Running YouTube Search...`);
        exec(command, async (error, stdout, stderr) => {
            if (error) {
                console.error("YouTube Script Error:", stderr);
                return res.status(500).json({ error: "YouTube search failed" });
            }

            const jsonOutput = stdout.trim();

            try {
                // Validate JSON
                JSON.parse(jsonOutput);

                // 4. Save to DB
                audioDoc.youtubeLinks = jsonOutput;
                await audioDoc.save();
                
                console.log("✅ YouTube Links saved to DB");
                res.json({ success: true, result: jsonOutput });
            } catch (e) {
                console.error("Invalid JSON from Python:", jsonOutput);
                res.status(500).json({ error: "Failed to parse YouTube results" });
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