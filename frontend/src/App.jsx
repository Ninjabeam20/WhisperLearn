import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import FlashcardGenerator from './components/FlashcardGenerator';
import FlashcardViewer from './components/FlashcardViewer';
import Sidebar from './components/Sidebar';

function App() {
  return (
    <Router>
      <div className="app">
        <Sidebar />
        <div className="main-content">
          <Routes>
            <Route path="/" element={<Navigate to="/generate" replace />} />
            <Route path="/generate" element={<FlashcardGenerator />} />
            <Route path="/view" element={<FlashcardViewer />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;

