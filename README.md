# 🎙️ WhisperLearn

**Turn any audio lecture into a comprehensive study guide in minutes.**

WhisperLearn is a **full-stack MERN application** integrated with powerful **Python AI models**.  
It takes audio inputs (lectures, meetings, podcasts) and automatically generates **Transcripts, Summaries, Flashcards, and YouTube Video Suggestions**, organizing them into neat **workspaces**.

Project Link: https://drive.google.com/drive/folders/1CeCo_LEYOSHQN5MIR3BpnHdr8Ysj2JO1?usp=sharing

---

## 🚀 Key Features

- 🔐 **Secure Authentication**  
  User accounts with **Local Login** & **Google OAuth** support.

- 📂 **Workspace Dashboard**  
  Organize your audio files into personal workspaces.

- 📝 **Local AI Transcription**  
  Uses **OpenAI Whisper (running locally)** to transcribe audio with high accuracy **without API costs**.

- 🧠 **Intelligent Summarization**  
  Uses **LLMs (via Groq / Llama 3)** to create concise study notes.

- 🃏 **Smart Flashcards**  
  Automatically generates **Q&A flashcards** from transcripts for active recall.

- 📺 **Contextual Resources**  
  Suggests relevant **YouTube videos** based on topics discussed in the audio.

- 📄 **PDF Export**  
  Download your entire study guide as a **formatted PDF**.

- ⚡ **Optimistic UI**  
  Instant redirects with background processing for a smooth user experience.

---

## 🛠️ Tech Stack

### Frontend
- React (Vite)
- React Router v6 (Navigation & Protected Routes)
- CSS Modules & Custom Gradients

### Backend
- Node.js & Express
- MongoDB & Mongoose
- Passport.js (Authentication)
- Multer (File Uploads)

### AI & Data Science (Python)
- OpenAI Whisper (Speech-to-Text)
- Groq API (Llama 3) – Text Generation
- KeyBERT & SpaCy – Keyword Extraction
- Pydub – Audio Processing

---

## ⚙️ Prerequisites

Ensure the following are installed:

- **Node.js** (v16+) & npm  
- **Python** (v3.10+)  
- **MongoDB Community Server** (running on port `27017`)  
- **FFmpeg** (**CRITICAL** for audio processing)

### FFmpeg Installation
- **Windows**: Download from https://www.gyan.dev/ffmpeg/builds/ and add `bin` to PATH  
- **Mac**:
```bash
brew install ffmpeg

📥 Installation Guide
1️⃣ Clone the Repository
git clone https://github.com/yourusername/whisperlearn.git
cd whisperlearn
2️⃣ Backend Setup
cd backend
npm install
Python Setup (Virtual Environment)
Mac / Linux
python3 -m venv venv
source venv/bin/activate
Windows
python -m venv venv
.\venv\Scripts\activate
Install Python Requirements
pip install openai-whisper pydub torch torchvision torchaudio keybert groq spacy scikit-learn sentence-transformers numpy requests yt-dlp
python -m spacy download en_core_web_sm
3️⃣ Frontend Setup
cd ../frontend
npm install
🔑 Configuration (.env)
Create a .env file inside the backend/ folder:
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/whisperlearn
SESSION_SECRET=your_random_secret_string

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Groq API (Llama 3)
GROQ_API_KEY=gsk_your_groq_api_key
📌 Google OAuth Redirect URI
http://localhost:5000/auth/google/callback
▶️ Running the Application
Terminal 1 — Backend
cd backend
node index.js
Ensure MongoDB is running first.
Terminal 2 — Frontend
cd frontend
npm run dev
🌐 Open: http://localhost:5173
🐛 Troubleshooting
1️⃣ FFmpeg Not Found
Ensure FFmpeg is installed and added to PATH
Restart terminal / IDE
2️⃣ Python Module Not Found
Ensure virtual environment is activated
Backend auto-detects backend/venv, but manual activation helps debugging
3️⃣ Google Login Error (redirect_uri_mismatch)
Ensure redirect URI matches exactly:
http://localhost:5000/auth/google/callback
🤝 Contributing
Contributions are welcome!
Feel free to submit a Pull Request.
📄 License
This project is licensed under the MIT License.u
