import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col h-screen w-screen items-center justify-center bg-slate-950 text-slate-100 space-y-8 font-mono">
      <div className="text-center space-y-2">
        <h1 className="text-5xl font-extrabold text-slate-100 tracking-tight">SQLEAZY</h1>
        <p className="text-slate-400 text-lg">Learn SQL visually, one block at a time.</p>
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
    </div>
  );
}
