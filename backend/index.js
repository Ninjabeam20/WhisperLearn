import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import path from "path";
import fs from "fs";
import { exec } from "child_process";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// 1. Setup Directories
const uploadDir = path.resolve(process.cwd(), "uploads");
const outputDir = path.resolve(process.cwd(), "outputs");

if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

// 2. Multer Config
const storage = multer.diskStorage({
  destination: function (req, file, cb) { cb(null, uploadDir); },
  filename: function (req, file, cb) { cb(null, file.originalname); },
});

const upload = multer({
  storage,
  limits: { fileSize: 500 * 1024 * 1024 }, // 500MB limit
});

// --- HELPER: Universal Python Finder ---
function getPythonCommand() {
  const cwd = process.cwd();
  const isWindows = process.platform === "win32";

  // Check common virtual environment names
  const venvNames = ["venv", ".venv", "env"];
  
  for (const name of venvNames) {
    const venvPath = path.join(cwd, name);
    
    if (fs.existsSync(venvPath)) {
      // Construct path to executable inside venv
      const execPath = isWindows 
        ? path.join(venvPath, "Scripts", "python.exe")
        : path.join(venvPath, "bin", "python");

      if (fs.existsSync(execPath)) {
        console.log(`✅ Detected virtual environment: ${name}`);
        // Wrap in quotes to handle spaces in paths (e.g., "C:\My Project\...")
        return `"${execPath}"`; 
      }
    }
  }

  // Fallback: Use system global command
  console.log("⚠️ No virtual environment found. Using system Python.");
  // On Windows 'python' is standard. On Mac/Linux 'python3' is safer (python often refers to 2.x or doesn't exist)
  return isWindows ? "python" : "python3";
}

// --- ROUTES ---

app.get("/", (req, res) => {
  res.json({ status: "ok", message: "Audio Workspace API" });
});

app.post("/api/upload", upload.single("audio"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file" });
  return res.json({
    message: "Audio uploaded",
    fileName: req.file.filename,
    originalName: req.file.originalname,
  });
});

// app.post("/api/generate", (req, res) => {
//   const { fileName, option } = req.body;
//   if (!fileName || !option) return res.status(400).json({ error: "Missing data" });

//   const inputFile = path.join(uploadDir, fileName);
//   const baseName = path.parse(fileName).name; 
//   const expectedOutput = path.join(outputDir, `${baseName}.txt`);

//   // Cache Check
//   if (fs.existsSync(expectedOutput)) {
//     console.log("Using cached transcript.");
//     const text = fs.readFileSync(expectedOutput, "utf-8");
//     return res.json({ success: true, result: processText(text, option) });
//   }

//   // Use the universal finder
//   const pythonExec = getPythonCommand();
//   const scriptPath = path.join(process.cwd(), "audio_processor.py");

//   // Construct command: python "script.py" "input" "output"
//   const command = `${pythonExec} "${scriptPath}" "${inputFile}" "${expectedOutput}"`;

//   console.log(`\n=== PROCESSING AUDIO ===`);
//   console.log(`Command: ${command}`);

//   exec(command, { maxBuffer: 1024 * 1024 * 10 }, (error, stdout, stderr) => { 

//     // Log output to help debugging
//     if (stdout) console.log(`[Python Stdout]: ${stdout.substring(0, 200)}...`); 
    
//     if (error) {
//       console.error("Execution Error:", stderr);
      
//       // Helpful error messages for your colleagues
//       let userMessage = "Processing failed.";
//       if (stderr.includes("ModuleNotFoundError")) {
//         userMessage = "Missing Python libraries. Run: pip install openai-whisper pydub torch";
//       } else if (stderr.includes("ffmpeg")) {
//         userMessage = "FFmpeg is missing. Please install FFmpeg.";
//       }

//       return res.status(500).json({ error: userMessage, details: stderr });
//     }

//     if (fs.existsSync(expectedOutput)) {
//       const transcriptText = fs.readFileSync(expectedOutput, "utf-8");
//       const finalOutput = processText(transcriptText, option);
//       res.json({ success: true, result: finalOutput });
//     } else {
//       res.status(500).json({ error: "Output file not found." });
//     }
//   });
// });

app.post("/api/generate", (req, res) => {
  const { fileName, option } = req.body;
  if (!fileName || !option) return res.status(400).json({ error: "Missing data" });

  const inputFile = path.join(uploadDir, fileName);
  const baseName = path.parse(fileName).name; 
  // This is the transcript text file created by Whisper in the previous step
  const transcriptFile = path.join(outputDir, `${baseName}.txt`);

  // 1. GENERATE TRANSCRIPT IF MISSING (Fallback)
  // If the user skipped "Transcriptor" and went straight to "Summarizer",
  // we might need to run Whisper first to get the text file.
  if (!fs.existsSync(transcriptFile)) {
     // ... logic to run audio_processor.py first ...
     // For now, let's assume they ran Whisper or we trigger it.
     // To keep it simple: We assume the text file exists.
     return res.status(400).json({ error: "Please generate a Transcript first." });
  }

  // 2. HANDLE OPTIONS
  if (option === "TRANSCRIPTER") {
      const text = fs.readFileSync(transcriptFile, "utf-8");
      return res.json({ success: true, result: text });
  }

  if (option === "SUMMARISER") {
      const pythonExec = getPythonCommand(); // Uses our helper to find venv
      const scriptPath = path.join(process.cwd(), "summarizer.py");
      
      // Command: python summarizer.py "outputs/mkbhd.txt"
      const command = `${pythonExec} "${scriptPath}" "${transcriptFile}"`;
      
      console.log(`\n=== RUNNING SUMMARISER ===`);
      console.log(`Command: ${command}`);

      // We need to pass the ENV variables (like GROQ_API_KEY) to the child process
      const env = { ...process.env }; 

      exec(command, { env }, (error, stdout, stderr) => {
          if (error) {
              console.error("Summarizer Error:", stderr);
              return res.status(500).json({ error: "Summarization failed. Check server logs." });
          }
          // Send the output (Markdown) back to frontend
          res.json({ success: true, result: stdout });
      });
      return; // Stop here, don't run the old mock logic
  }

  // ... (Keep existing logic for Flashcards/Youtube if you haven't built those scripts yet)
});

function processText(text, option) {
  if (!text) return "Empty transcript.";
  if (option === "TRANSCRIPTER") return text;
  
  // Mock logic for other options
  if (option === "SUMMARISER") {
      const sentences = text.split('. ');
      return "SUMMARY:\n" + sentences.slice(0, 5).join('. ') + "...";
  }
  if (option === "FLASHCARDS") {
      return "FLASHCARDS:\n1. Q: What is the main idea?\n   A: " + text.substring(0, 50) + "...";
  }
  if (option === "YOUTUBE LINK SUGGESTIONS") {
      return "SEARCH QUERY: " + text.substring(0, 30);
  }
  return text;
}

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});