
This project is a MERN-stack application with a clean frontend-backend separation:

- **Step-based audio workflow** (Upload, Choose Output, Generate)
- **Collapsible sidebar** with user info and actions
- **Audio upload** from the browser to an Express backend

## Project Structure

```
/
├── frontend/          # Vite + React frontend
├── backend/           # Node + Express backend
├── package.json       # Root scripts only
└── README.md
```

## Getting Started

### 1. Install Dependencies

Install dependencies for both frontend and backend:

```bash
npm run install-all
```

### 2. Run Development Servers

Start both frontend and backend:

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:5000

### 3. Build for Production

```bash
npm run build
```

## Features

- ✅ Clean frontend/backend separation
- ✅ Audio file upload to Express backend
- ✅ Flashcard generation with progress tracking
- ✅ Beautiful UI with faded purple gradient background
- ✅ Responsive flashcard stack view
- ✅ No authentication required

## How It Works

1. **Enter number of flashcards** - User inputs how many flashcards they want
2. **Upload audio file** - User selects an audio file
3. **Generate** - Progress bar shows generation status
4. **View flashcards** - Navigate through stacked flashcards with Previous/Next buttons
```

---

## Installation & Setup

1. **Create project folder**:
```bash
mkdir audio-flashcards
cd audio-flashcards
```

2. **Create all files** as shown in the structure above

3. **Install dependencies**:
```bash
npm run install-all
```

4. **Run the app**:
```bash
npm run dev
```

The app will run on:
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`
