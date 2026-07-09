import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col h-screen w-screen items-center justify-center bg-slate-50 space-y-8 font-sans">
      <div className="text-center space-y-2">
        <h1 className="text-5xl font-extrabold text-slate-900 tracking-tight">SQLEAZY</h1>
        <p className="text-slate-500 text-lg">Learn SQL visually, one block at a time.</p>
      </div>
      
      <div className="flex space-x-6">
        <button 
          className="px-8 py-4 w-64 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg transition-transform hover:scale-105"
        >
          Practice Mode
        </button>
        <button 
          onClick={() => navigate('/sandbox')}
          className="px-8 py-4 w-64 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl shadow-lg transition-transform hover:scale-105"
        >
          Sandbox Mode
        </button>
      </div>
    </div>
  );
}