// import express from "express";
// import cors from "cors";
// import dotenv from "dotenv";
// import multer from "multer";
// import path from "path";
// import fs from "fs";
// import { exec } from "child_process";

// dotenv.config();

// const app = express();
// const PORT = process.env.PORT || 5000;

// app.use(cors());
// app.use(express.json());

// // 1. Setup Directories
// const uploadDir = path.resolve(process.cwd(), "uploads");
// const outputDir = path.resolve(process.cwd(), "outputs");

// if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
// if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

// // 2. Multer Config
// const storage = multer.diskStorage({
//   destination: function (req, file, cb) {
//     cb(null, uploadDir);
//   },
//   filename: function (req, file, cb) {
//     // We use the original name to make debugging easier for now
//     // (Be careful with duplicates in production, but fine for local)
//     cb(null, file.originalname); 
//   },
// });

// const upload = multer({
//   storage,
//   limits: { fileSize: 100 * 1024 * 1024 }, // 100MB
// });

// // --- ROUTES ---

// app.get("/", (req, res) => {
//   res.json({ status: "ok", message: "Audio Workspace API" });
// });

// app.post("/api/upload", upload.single("audio"), (req, res) => {
//   if (!req.file) {
//     return res.status(400).json({ error: "No audio file uploaded" });
//   }
//   return res.json({
//     message: "Audio uploaded successfully",
//     fileName: req.file.filename,
//     originalName: req.file.originalname,
//   });
// });

// // GENERATE ROUTE (Debug Version)
// app.post("/api/generate", (req, res) => {
//   const { fileName, option } = req.body;

//   if (!fileName || !option) {
//     return res.status(400).json({ error: "Missing filename or option" });
//   }

//   const inputFile = path.join(uploadDir, fileName);
//   // Whisper usually creates [filename].txt
//   // e.g. "mkbhd.mp3" -> "mkbhd.txt"
//   const baseName = path.parse(fileName).name; 
//   const expectedOutput = path.join(outputDir, `${baseName}.txt`);

//   // Force delete previous output to ensure we aren't reading old files
//   if (fs.existsSync(expectedOutput)) {
//     try { fs.unlinkSync(expectedOutput); } catch (e) {}
//   }

//   // COMMAND
//   // We use "python -m whisper" to ensure we use the python env we installed into.
//   // We wrap paths in quotes to handle spaces in "pc backup"
//   const command = `python -m whisper "${inputFile}" --model tiny --output_dir "${outputDir}" --output_format txt --verbose True`;

//   console.log(`\n=== RUNNING WHISPER ===`);
//   console.log(`Command: ${command}`);

//   exec(command, (error, stdout, stderr) => {
//     console.log("\n--- WHISPER LOGS (STDOUT) ---");
//     console.log(stdout);
//     console.log("\n--- WHISPER LOGS (STDERR) ---");
//     console.log(stderr);
//     console.log("-----------------------------");

//     if (error) {
//       console.error("Execution Error:", error.message);
//       return res.status(500).json({ error: "Whisper execution failed (Check server logs)" });
//     }

//     // Check if the expected file exists
//     if (fs.existsSync(expectedOutput)) {
//       console.log("✅ Success! Output file found.");
//       const transcriptText = fs.readFileSync(expectedOutput, "utf-8");
//       const finalOutput = processText(transcriptText, option);
//       return res.json({ success: true, result: finalOutput });
//     } 
    
//     // FALLBACK SEARCH: Maybe it named it something slightly different?
//     console.log("⚠️ Expected file not found. Scanning directory...");
//     const files = fs.readdirSync(outputDir);
//     const txtFiles = files.filter(f => f.endsWith(".txt"));
//     console.log("Files in output dir:", files);

//     // Try to find a file that starts with the base name
//     const foundFile = txtFiles.find(f => f.startsWith(baseName));
    
//     if (foundFile) {
//         console.log(`Found alternative file: ${foundFile}`);
//         const transcriptText = fs.readFileSync(path.join(outputDir, foundFile), "utf-8");
//         const finalOutput = processText(transcriptText, option);
//         return res.json({ success: true, result: finalOutput });
//     }

//     return res.status(500).json({ error: "Output file missing. Check server console for Whisper logs." });
//   });
// });

// function processText(text, option) {
//   if (!text || text.trim().length === 0) return "Transcript was empty.";
  
//   if (option === "TRANSCRIPTER") return text;

//   if (option === "SUMMARISER") {
//     const sentences = text.split('.');
//     return "SUMMARY:\n" + sentences.slice(0, Math.max(2, sentences.length / 3)).join('.') + ".";
//   }

//   if (option === "FLASHCARDS") {
//     return "FLASHCARDS:\n1. Q: What is the main topic?\n   A: " + text.substring(0, 50) + "...\n2. Q: Key Detail?\n   A: " + text.substring(50, 100) + "...";
//   }

//   if (option === "YOUTUBE LINK SUGGESTIONS") {
//     return "SUGGESTIONS:\n1. https://youtube.com/results?search_query=" + encodeURIComponent(text.substring(0, 20));
//   }

//   return text;
// }

// app.listen(PORT, () => {
//   console.log(`Server listening on port ${PORT}`);
// });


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

// Setup Directories
const uploadDir = path.resolve(process.cwd(), "uploads");
const outputDir = path.resolve(process.cwd(), "outputs");

if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

// Multer Config
const storage = multer.diskStorage({
  destination: function (req, file, cb) { cb(null, uploadDir); },
  filename: function (req, file, cb) { cb(null, file.originalname); },
});

const upload = multer({
  storage,
  limits: { fileSize: 200 * 1024 * 1024 }, // Increased limit to 200MB
});

// Routes
app.get("/", (req, res) => { res.json({ status: "ok" }); });

app.post("/api/upload", upload.single("audio"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file" });
  return res.json({
    message: "Audio uploaded",
    fileName: req.file.filename,
    originalName: req.file.originalname,
  });
});

app.post("/api/generate", (req, res) => {
  const { fileName, option } = req.body;
  if (!fileName || !option) return res.status(400).json({ error: "Missing data" });

  const inputFile = path.join(uploadDir, fileName);
  const baseName = path.parse(fileName).name; 
  const expectedOutput = path.join(outputDir, `${baseName}.txt`);

  // If cached file exists, return it immediately
  if (fs.existsSync(expectedOutput)) {
    console.log("Using cached transcript.");
    const text = fs.readFileSync(expectedOutput, "utf-8");
    return res.json({ success: true, result: processText(text, option) });
  }

  // --- NEW COMMAND LOGIC ---
  // Call the python script we just created
  const scriptPath = path.join(process.cwd(), "audio_processor.py");
  const command = `python "${scriptPath}" "${inputFile}" "${expectedOutput}"`;

  console.log(`\n=== PROCESSING AUDIO ===`);
  console.log(`Command: ${command}`);

  exec(command, (error, stdout, stderr) => {
    // Log Python output to Node console so you can see progress
    console.log(stdout);
    
    if (error) {
      console.error("Error Details:", stderr);
      return res.status(500).json({ error: "Processing failed. Check server logs." });
    }

    if (fs.existsSync(expectedOutput)) {
      const transcriptText = fs.readFileSync(expectedOutput, "utf-8");
      const finalOutput = processText(transcriptText, option);
      res.json({ success: true, result: finalOutput });
    } else {
      res.status(500).json({ error: "Output file not found." });
    }
  });
});

function processText(text, option) {
  if (!text) return "Empty transcript.";
  if (option === "TRANSCRIPTER") return text;
  
  // Logic for summarizer/flashcards (remains the same mock logic for now)
  if (option === "SUMMARISER") {
      const sentences = text.split('. ');
      return "SUMMARY:\n" + sentences.slice(0, 5).join('. ') + "...";
  }
  // ... add your other options here
  return text;
}

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});