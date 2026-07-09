# WhisperLearn

**Turn any audio lecture into a comprehensive study guide in minutes.**

Reviewing recorded lectures is slow, you either re-listen at 1x speed or skim a flat transcript with no structure. WhisperLearn takes raw audio (lectures, meetings, podcasts) and turns it into transcripts, summaries, flashcards, and contextual video resources, organized into workspaces you can revisit.

It's a full-stack MERN application with a Python AI pipeline underneath, local transcription, multi-method keyword extraction, and LLM-based generation, wired together end to end.

Project Link: https://drive.google.com/drive/folders/1CeCo_LEYOSHQN5MIR3BpnHdr8Ysj2JO1?usp=sharing
---

## Key Features

- **Secure Authentication** : Local login & Google OAuth
- **Workspace Dashboard** : organize audio files into personal workspaces
- **Local AI Transcription** : OpenAI Whisper running locally, no per-minute API cost
- **Intelligent Summarization** : Groq / Llama 3 generates concise study notes from filtered context, not raw transcript dumps
- **Smart Flashcards** : auto-generated Q&A flashcards for active recall
- **Contextual Resources** : relevant YouTube video suggestions based on topics detected in the audio
- **PDF Export** : download the full study guide as a formatted PDF
- **Optimistic UI** : instant redirect with background processing

---

## How It Works

WhisperLearn isn't just "Whisper transcript → one LLM call." The transcript goes through a dedicated NLP preprocessing stage before it ever reaches the LLM, designed to filter noise and surface the concepts that actually matter.

### Request flow

```mermaid
sequenceDiagram
participant User
participant Frontend
participant Backend
participant MongoDB
participant Python
participant LLM

User->>Frontend: Upload audio / request processing
Frontend->>Backend: POST /api/upload
Backend->>MongoDB: Save workspace metadata
Backend->>Python: Run transcription script
Python->>Python: Whisper transcribes audio
Python->>Python: Extract keywords / concepts
Python->>LLM: Generate notes / flashcards
LLM-->>Python: Structured JSON
Python-->>Backend: Return generated content
Backend-->>Frontend: Send results
Frontend-->>User: Show transcript, notes, flashcards
```

1. User uploads audio → Express backend saves it and creates a workspace entry in MongoDB
2. Backend spawns a Python subprocess to run transcription
3. Whisper transcribes the audio locally (chunked via pydub + ffmpeg)
4. The raw transcript is passed through the NLP pipeline (below)
5. Structured JSON (notes, flashcards) is returned to the backend and rendered in the frontend

### NLP pipeline: transcript → structured study material

Raw lecture transcripts are noisy — filler words, repeated phrases, unstructured rambling. Feeding that directly to an LLM wastes context and produces vague, unfocused output. So before any LLM call, the transcript goes through:

1. **Text cleaning** : normalize casing, strip bracketed noise (`[applause]`, `[music]`), collapse whitespace

2. **Sentence segmentation** : split into individual sentences so the pipeline can reason over units smaller than "the whole transcript"

3. **Informative sentence filtering** : discard low-content filler (*"yeah so basically..."*) and keep substantive sentences

4. **Three-way keyword extraction (parallel voting)** : cleaned sentences are run through three independent extraction methods simultaneously:
- **TF-IDF** : surfaces statistically frequent, distinctive terms
- **KeyBERT** : surfaces semantically meaningful terms via embeddings, even if they're not frequent
- **spaCy noun-phrase extraction** : surfaces domain concepts and named entities

Each method has blind spots on its own: TF-IDF over-favors frequent-but-generic terms, KeyBERT alone can miss domain-specific vocabulary underrepresented in general embeddings, and noun-phrase extraction alone has no sense of importance. Running all three and **voting on cross-method agreement** : a term ranks higher if multiple methods independently surface it produces a shortlist none of the three would reliably produce alone.

5. **Normalization** : lemmatize and merge variants (*"model" / "models" / "modeling"* → one concept) before voting

6. **Semantic relevance filtering** : compare each candidate keyword's embedding against the transcript's dominant topic vector to drop terms that are frequent but off-topic (*"lecture," "today," "example"*)

7. **Context selection** : for each surviving keyword, pull the sentences most relevant to it

8. **Prompt construction** : build a constrained prompt per keyword (topic + supporting sentences + strict output format) and send to Groq/Llama 3

```mermaid
flowchart LR
    U["User"] --> F["React + Vite Frontend"]
    F --> B["Express.js Backend"]
    B --> D["MongoDB"]
    B --> S["File Storage<br/>uploads/"]
    B --> O["Output Files<br/>outputs/"]

    F --> A["Auth Pages<br/>Dashboard<br/>Workspace UI"]

    B --> R["REST API Routes"]
    R --> R1["POST /api/upload"]
    R --> R2["GET /api/workspaces"]
    R --> R3["GET /api/workspace/:id"]
    R --> R4["Auth routes"]

    B --> P["Python subprocess runner"]
    P --> PY["Whisper + NLP scripts"]

    PY --> O
    PY --> S
    PY --> B

    B --> F
```

This means the LLM never sees a raw transcript dump — it receives a pre-filtered, topic-scoped context per concept, which is why output quality holds up even on long, meandering lecture audio.

---

## System Architecture

```mermaid
flowchart LR
U[User] --> F[React + Vite Frontend]
F --> B[Express.js Backend]
B --> D[(MongoDB)]
B --> S[File Storage: uploads/]
B --> O[Output files: outputs/]

F --> A[Auth pages / dashboard / workspace UI]
B --> R[REST API routes]
R --> R1[/api/upload]
R --> R2[/api/workspaces]
R --> R3[/api/workspace/:id]
R --> R4[/auth/*]

B --> P[Python subprocess runner]
P --> PY[Whisper + NLP scripts]

PY --> O
PY --> S
PY --> B
B --> F
```

**Frontend** : React + Vite. Pages: landing, login, workspaces, content view, audio generation, flashcard viewer.

**Backend** : Node/Express (`backend/index.js`). Handles auth and sessions, file uploads, MongoDB persistence, spawning Python scripts, and serving API responses.

**Database** : MongoDB stores user accounts, workspace/audio metadata, and user-to-file relationships.

**AI processing** : Python scripts (`audio_processor.py`, `summarizer.py`, `flashcards.py`) handle transcription and the NLP pipeline described above.

---

## Tech Stack

**Frontend**
- React (Vite)
- React Router v6 (navigation & protected routes)
- CSS Modules & custom gradients

**Backend**
- Node.js & Express
- MongoDB & Mongoose
- Passport.js (authentication)
- Multer (file uploads)

**AI & Data Science (Python)**
- OpenAI Whisper — speech-to-text
- Groq API (Llama 3) — text generation
- KeyBERT, spaCy, TF-IDF — multi-method keyword extraction
- Sentence-transformers — semantic relevance filtering
- Pydub + FFmpeg — audio processing

---

## Known Limitations

- Workspaces are currently single-user; sharing/collaboration is not yet implemented
- Keyword voting weights are static; a learned or configurable weighting per method is a possible improvement
- YouTube video suggestions are keyword-matched, not yet re-ranked by transcript context


