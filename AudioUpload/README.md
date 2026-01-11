## Audio Workspace MERN App

This project is a simple MERN-stack application that matches the UI shown in the screenshots:

- **Step-based audio workflow** (Upload, Choose Output, Generate)
- **Collapsible sidebar** with user info and actions
- **Audio upload** from the browser to an Express backend

### Structure

- `server` – Node/Express backend for handling audio uploads
- `client` – React frontend for the UI

### Getting Started

1. **Install dependencies**

```bash
npm run install-all
```

2. **Run both client and server in dev mode**

```bash
npm run dev
```

The React app will typically be available on `http://localhost:5173` or the next free Vite port, and the API will run on `http://localhost:5000`.

### Server (Express)

- Listens on port `5000` by default
- Accepts audio uploads at `POST /api/upload`
- Uses `multer` to store uploaded files in `server/uploads/`

### Client (React + Vite)

- Replicates the three-step card UI
- Sidebar can be toggled open/closed
- Uploading an audio file updates the UI to show the output-choice and generate sections


