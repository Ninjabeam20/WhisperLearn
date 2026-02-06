import mongoose from "mongoose";

const AudioFileSchema = new mongoose.Schema({
  fileName: { type: String, required: true, unique: true }, // The timestamped name
  originalName: { type: String, required: true },           // The user's filename
  uploadDate: { type: Date, default: Date.now },
  
  // We store the results here
  transcript: { type: String, default: "" },
  summary: { type: String, default: "" },
  flashcards: { type: String, default: "" }, 
  youtubeLinks: { type: String, default: "" }
});

export default mongoose.model("AudioFile", AudioFileSchema);