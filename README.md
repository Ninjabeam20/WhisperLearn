🎙️ WhisperLearn
Turn any audio lecture into a comprehensive study guide in minutes.

WhisperLearn is a full-stack MERN application integrated with powerful Python AI models. It takes audio inputs (lectures, meetings, podcasts) and automatically generates Transcripts, Summaries, Flashcards, and YouTube Video Suggestions, organizing them into neat workspaces.

🚀 Key Features
🔐 Secure Authentication: User accounts with Local Login & Google OAuth support.

📂 Workspace Dashboard: Organize your audio files into personal workspaces.

📝 Local AI Transcription: Uses OpenAI Whisper (running locally) to transcribe audio with high accuracy without API costs.

🧠 Intelligent Summarization: Uses LLMs (via Groq/Llama 3) to create concise study notes.

🃏 Smart Flashcards: Automatically generates Q&A flashcards from the transcript for active recall study.

📺 Contextual Resources: Suggests relevant YouTube videos based on the topics discussed in the audio.

📄 PDF Export: Download your entire study guide as a formatted PDF.

⚡ Optimistic UI: Instant redirect logic with background processing for a snappy user experience.

🛠️ Tech Stack

Frontend
React (Vite)

React Router v6 (Navigation & Protected Routes)

CSS Modules & Custom Gradients (Modern UI)

Backend
Node.js & Express

MongoDB & Mongoose (Data Storage)

Passport.js (Authentication)

Multer (File Uploads)

AI & Data Science (Python)
OpenAI Whisper (Speech-to-Text)

Groq API (Llama 3) (Text Generation)

KeyBERT & SpaCy (Keyword Extraction)

Pydub (Audio Processing)

⚙️ Prerequisites
Before installing, ensure you have the following installed on your machine:

Node.js (v16+) & npm

Python (v3.10+)

MongoDB Community Server (Running locally on port 27017)

FFmpeg (CRITICAL for audio processing)

Windows: Download from gyan.dev, extract, and add bin to System PATH.

Mac: brew install ffmpeg

📥 Installation Guide

1. Clone the Repository
code
Bash

download

content_copy

expand_less
git clone https://github.com/yourusername/whisperlearn.git
cd whisperlearn
2. Backend Setup
Navigate to the backend folder and install Node dependencies.

code
Bash

download

content_copy

expand_less
cd backend
npm install
Python Setup (Virtual Environment):
To keep dependencies clean, we use a virtual environment.

Mac/Linux:

code
Bash

download

content_copy

expand_less
python3 -m venv venv
source venv/bin/activate
Windows:

code
Bash

download

content_copy

expand_less
python -m venv venv
.\venv\Scripts\activate
Install Python Requirements:

code
Bash

download

content_copy

expand_less
pip install openai-whisper pydub torch torchvision torchaudio keybert groq spacy scikit-learn sentence-transformers numpy requests yt-dlp
python -m spacy download en_core_web_sm
3. Frontend Setup
Navigate to the frontend folder and install dependencies.

code
Bash

download

content_copy

expand_less
cd ../frontend
npm install
🔑 Configuration (.env)
Create a .env file inside the backend/ folder with the following credentials:

code
Env

download

content_copy

expand_less
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/whisperlearn
SESSION_SECRET=your_random_secret_string

# Google OAuth (Get from Google Cloud Console)
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Groq API (For Summaries/Flashcards - Get free key from console.groq.com)
GROQ_API_KEY=gsk_your_groq_api_key
Note: For Google OAuth, ensure your Redirect URI in Google Cloud Console is set to http://localhost:5000/auth/google/callback.

▶️ Running the Application
You need to run the Backend and Frontend terminals simultaneously.

Terminal 1: Backend

code
Bash

download

content_copy

expand_less
cd backend
# Ensure MongoDB is running first!
node index.js
Terminal 2: Frontend

code
Bash

download

content_copy

expand_less
cd frontend
npm run dev
Open your browser and go to http://localhost:5173.

🐛 Troubleshooting
1. "FFmpeg not found" error:

Ensure FFmpeg is installed and added to your system's Environment Variables (PATH).

Restart your terminal/IDE after installing FFmpeg.

2. "Module not found" in Python:

Ensure your virtual environment is activated (source venv/bin/activate or .\venv\Scripts\activate) before running the backend.

The backend automatically tries to find the python executable in backend/venv, but manual activation helps debugging.

3. Google Login Error (redirect_uri_mismatch):

Check your Google Cloud Console. The Authorized Redirect URI must match http://localhost:5000/auth/google/callback exactly.

🤝 Contributing
Contributions are welcome! Please feel free to submit a Pull Request.

📄 License
This project is licensed under the MIT License.
