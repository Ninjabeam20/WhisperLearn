import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Dashboard from './components/Dashboard'; 
import FlashcardViewer from './components/FlashcardViewer';

function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <Routes>
          {/* Main Dashboard Page */}
          <Route path="/" element={<Dashboard />} />
          
          {/* New Flashcard Page with filename parameter */}
          <Route path="/flashcards/:fileName" element={<FlashcardViewer />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;