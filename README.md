## Audio Workspace MERN App

This project is a MERN-stack application with a clean frontend-backend separation:

- **Step-based audio workflow** (Upload, Choose Output, Generate)
- **Collapsible sidebar** with user info and actions
- **Audio upload** from the browser to an Express backend

### Project Structure

```
/
├── frontend/          # Vite + React frontend
├── backend/            # Node + Express backend
├── package.json        # Root scripts only
└── README.md
```

### Getting Started

#### 1. Install Dependencies

Install dependencies for both frontend and backend:

```bash
npm run install-all
```

This installs dependencies in both `frontend/` and `backend/` directories.

#### 2. Running the Application

**Option A: Run both frontend and backend together (recommended for development)**

```bash
npm run dev
```

This starts both servers concurrently:
- Frontend: `http://localhost:5173` (Vite dev server)
- Backend: `http://localhost:5000` (Express API)

**Option B: Run frontend and backend separately**

Run the frontend only:
```bash
npm run frontend
# or
cd frontend && npm run dev
```

Run the backend only:
```bash
npm run backend
# or
cd backend && npm run dev
```

### Backend (Node + Express)

- **Entry Point**: `backend/index.js`
- **Port**: `5000` (configurable via `PORT` environment variable)
- **API Endpoints**:
  - `GET /` - Health check
  - `POST /api/upload` - Upload audio files
- **Uploads**: Files are stored in `backend/uploads/`
- **Dependencies**: Express, Multer, CORS, Mongoose (optional)
- To run the Whisper model with the backend
  1.Install Python 3.10.(Ps.dont use any version ahead of 3.10 ,it may not be stable)
  2.Install FFmpeg and add it to their System Path.
  3.Run pip install -r backend/requirements.txt.
  4.Run npm install in the backend folder.

### Frontend (React + Vite)

- **Entry Point**: `frontend/src/main.jsx`
- **Port**: `5173` (Vite default)
- **Features**:
  - Three-step workflow UI
  - Collapsible sidebar
  - Audio file upload with drag & drop
  - Smooth animations and transitions
- **Proxy**: API requests to `/api/*` are proxied to `http://localhost:5000`

### Development Workflow

1. Start both servers: `npm run dev`
2. Open `http://localhost:5173` in your browser
3. Upload an audio file to see the UI transition
4. Backend API is available at `http://localhost:5000`

### Environment Variables

Create a `.env` file in the `backend/` directory (optional):

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

### Notes

- The root `package.json` only contains convenience scripts
- Each folder (`frontend/`, `backend/`) has its own `package.json` with specific dependencies
- No shared code dependencies between frontend and backend (clean separation)


