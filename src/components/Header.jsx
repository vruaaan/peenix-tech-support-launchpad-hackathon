import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Header({ 
  title = "SQLEAZY", 
  backText = "Exit to Home Page", 
  backTo = "/" 
}) {
  const navigate = useNavigate();

  return (
    <header className="h-16 bg-slate-900 text-white flex items-center justify-between px-6 shrink-0 shadow-md z-20">
      <button 
        onClick={() => navigate(backTo)}
        className="flex items-center space-x-2 text-slate-300 hover:text-white transition-colors"
      >
        {/* Left Arrow Icon */}
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
        </svg>
        <span className="font-medium">{backText}</span>
      </button>
      
      <div className="font-bold tracking-widest text-blue-400 uppercase">
        {title}
      </div>
    </header>
  );
}