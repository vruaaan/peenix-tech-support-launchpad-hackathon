import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Import Layouts
import Layout from './layouts/Layout';

// Import Pages
import Home from './pages/Home';
import Practice from './pages/Practice';
import Questions from './pages/Questions';
import Sandbox from './pages/Sandbox';
import Editor from './pages/Editor';
import PracticeEditor from './pages/PracticeEditor';
import CSVViewer from './pages/CSVViewer';
import DBViewer from './pages/DBViewer';
import UploadDB from './pages/UploadDB';
import DatabaseQueries from './pages/DatabaseQueries';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/practice" element={<Practice />} />
        <Route path="/practice/questions" element={<Questions />} />
        
        <Route element={<Layout />}>
          <Route path="/sandbox" element={<Sandbox />} />
          <Route path="/sandbox/upload" element={<UploadDB />} />
          <Route path="/sandbox/queries/:dbName" element={<DatabaseQueries />} />
          <Route path="/editor/:dbName" element={<Editor />} />
          <Route path="/sandbox/editor/:dbName" element={<Editor />} />
          <Route path="/practice/editor/:dbName" element={<PracticeEditor />} />
          <Route path="/practice/database/:dbName" element={<CSVViewer />} />
          <Route path="/practice/db/:dbName" element={<DBViewer />} />
          <Route path="/sandbox/database/:dbName" element={<CSVViewer />} />
          <Route path="/sandbox/db/:dbName" element={<DBViewer />} />
        </Route>
      </Routes>
    </Router>
  );
}
