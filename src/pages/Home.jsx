import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="relative flex flex-col h-screen w-screen items-center justify-center bg-slate-950 text-slate-100 space-y-8 font-mono">
      <div className="text-center space-y-2">
        <h1 className="text-5xl font-extrabold text-slate-100 tracking-tight">SQLEAZY</h1>
        <p className="text-slate-400 text-lg">Learn SQL block by block.</p>
      </div>
      
      <div className="flex space-x-6">
        <button 
          onClick={() => navigate('/practice')}
          className="px-8 py-4 w-64 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-900/20 transition-transform hover:scale-105"
        >
          Practice Mode
        </button>

        <button 
          onClick={() => navigate('/sandbox')}
          className="px-8 py-4 w-64 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl shadow-lg shadow-black/30 transition-transform hover:scale-105"
        >
          Sandbox Mode
        </button>
      </div>

      <button
        type="button"
        onClick={() => navigate('/settings')}
        className="fixed bottom-5 right-5 w-11 h-11 rounded-full bg-slate-900 border border-slate-800 shadow-lg shadow-black/40 hover:border-indigo-500 hover:text-white text-slate-200 transition-colors flex items-center justify-center"
        title="Settings"
        aria-label="Settings"
      >
        <svg
          viewBox="0 0 24 24"
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.04.04a2 2 0 0 1-1.42 3.42 2 2 0 0 1-1.41-.58l-.04-.04A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1 1.56V21a2 2 0 0 1-4 0v-.04a1.7 1.7 0 0 0-1-1.56 1.7 1.7 0 0 0-1.87.34l-.04.04a2 2 0 0 1-2.83-2.83l.04-.04A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.56-1H3a2 2 0 0 1 0-4h.04A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.34-1.87l-.04-.04a2 2 0 0 1 2.83-2.83l.04.04A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.56V3a2 2 0 0 1 4 0v.04a1.7 1.7 0 0 0 1 1.56 1.7 1.7 0 0 0 1.87-.34l.04-.04a2 2 0 0 1 2.83 2.83l-.04.04A1.7 1.7 0 0 0 19.4 9a1.7 1.7 0 0 0 1.56 1H21a2 2 0 0 1 0 4h-.04A1.7 1.7 0 0 0 19.4 15Z" />
        </svg>
      </button>
    </div>
  );
}
