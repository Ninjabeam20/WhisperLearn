import mongoose from "mongoose";

const AudioDataSchema = new mongoose.Schema({
  // Team's Fields
  workspaceName: { type: String, default: "" }, // Removed default here to handle logic in index.js
  audioFileName: String, 
  audioFilePath: String, 
  
  // Your Fields
  fileName: String, 
  originalName: String, 
  
  // Shared Data
  transcript: { type: String, default: "" },
  summary: { type: String, default: "" },
  
  // Flashcards
  flashcards: [{
    question: String,
    answer: String,
    front: String,
    back: String
  }],
  flashcardsRaw: { type: String, default: "" },
  
  youtubeLinks: [String],
  youtubeLinksRaw: { type: String, default: "" },

  createdAt: { type: Date, default: Date.now }
});

// CHANGE "workspaces" TO "audiofiles" HERE
export default mongoose.model("AudioData", AudioDataSchema, "audiofiles");