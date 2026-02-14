// import React from 'react';
// import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// // Pages (Ensure these files exist in src/pages/)
// import Workspaces from './pages/Workspaces';
// import Content from './pages/Content';

// // Components (Ensure these files exist in src/components/)
// import AudioGenerator from './components/AudioGenerator';
// import FlashcardViewer from './components/FlashcardViewer';

// function App() {
//   return (
//     // CRITICAL: Everything must be inside BrowserRouter
//     <BrowserRouter>
//       <div className="app">
//         <Routes>
//           {/* 1. Default Route: Redirect to Workspaces */}
//           <Route path="/" element={<Navigate to="/workspaces" replace />} />
          
//           {/* 2. Main Dashboard (The Team's Code) */}
//           <Route path="/workspaces" element={<Workspaces />} />
          
//           {/* 3. Folder Content View */}
//           <Route path="/content/:folderName" element={<Content />} />

//           {/* 4. Audio Generator (Your Tool - Linked to the + Button) */}
//           <Route path="/create" element={<AudioGenerator />} />

//           {/* 5. Flashcard Viewer (Special Feature) */}
//           <Route path="/flashcards/:fileName" element={<FlashcardViewer />} />
//         </Routes>
//       </div>
//     </BrowserRouter>
//   );
// }

// export default App;

// import React from 'react';
// import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
// import Layout from './components/Layout'; // Import the new Layout
// import Workspaces from './pages/Workspaces';
// import Content from './pages/Content';
// import AudioGenerator from './components/AudioGenerator';
// import FlashcardViewer from './components/FlashcardViewer';

// function App() {
//   return (
//     <BrowserRouter>
//       <Routes>
//         {/* Wrap pages that need Sidebar in the Layout */}
//         <Route element={<Layout />}>
//           <Route path="/workspaces" element={<Workspaces />} />
//           <Route path="/content/:folderName" element={<Content />} />
//           <Route path="/create" element={<AudioGenerator />} />
//         </Route>

//         {/* Pages without Sidebar (or their own specific layout) */}
//         <Route path="/flashcards/:fileName" element={<FlashcardViewer />} />
        
//         <Route path="/" element={<Navigate to="/workspaces" replace />} />
//       </Routes>
//     </BrowserRouter>
//   );
// }

// export default App;


import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import Layout from './components/Layout';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Workspaces from './pages/Workspaces';
import Content from './pages/Content';
import AudioGenerator from './components/AudioGenerator';
import FlashcardViewer from './components/FlashcardViewer';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />

        {/* Protected Dashboard Routes */}
        <Route element={<Layout />}>
          <Route path="/workspaces" element={<Workspaces />} />
          <Route path="/content/:folderName" element={<Content />} />
          <Route path="/create" element={<AudioGenerator />} />
        </Route>

        {/* Standalone Pages */}
        <Route path="/flashcards/:fileName" element={<FlashcardViewer />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;