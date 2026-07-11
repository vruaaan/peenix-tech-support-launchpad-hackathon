import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Import Layouts
import SandboxLayout from './layouts/SandboxLayout';

// Import Pages
import Home from './pages/Home';
import DbSelection from './pages/DbSelection';
import Editor from './pages/Editor';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        
        <Route element={<SandboxLayout />}>
          <Route path="/sandbox" element={<DBSelection />} />
          <Route path="/editor/:dbName" element={<Editor />} />
        </Route>
      </Routes>
    </Router>
  );
}