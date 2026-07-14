import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Import Layouts
import SandboxLayout from './layouts/SandboxLayout';

// Import Pages
import Home from './pages/Home';
import Practice from './pages/Practice';
import Questions from './pages/Questions';
import DBSelection from './pages/DBSelection';
import Editor from './pages/Editor';
import PracticeEditor from './pages/PracticeEditor';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/practice" element={<Practice />} />
        <Route path="/practice/questions" element={<Questions />} />
        
        <Route element={<SandboxLayout />}>
          <Route path="/sandbox" element={<DBSelection />} />
          <Route path="/editor/:dbName" element={<Editor />} />
          <Route path="/practice/editor/:dbName" element={<PracticeEditor />} />
        </Route>
      </Routes>
    </Router>
  );
}
