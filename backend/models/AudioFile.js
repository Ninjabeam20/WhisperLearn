import mongoose from "mongoose";

const AudioDataSchema = new mongoose.Schema({
  // --- NEW FIELD: OWNER ---
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true // Every file MUST have an owner
  },

  // ... (Rest is the same)
  workspaceName: { type: String, default: "" },
  audioFileName: String, 
  audioFilePath: String, 
  
  fileName: String, 
  originalName: String, 
  
  transcript: { type: String, default: "" },
  summary: { type: String, default: "" },
  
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

export default mongoose.model("AudioData", AudioDataSchema, "audiofiles");