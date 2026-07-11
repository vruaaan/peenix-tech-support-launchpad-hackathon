import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from '../components/Header'; // Import the new component

export default function SandboxLayout() {
  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden font-mono bg-slate-950 text-slate-100">
      
      {/* Reusable Header configured for Sandbox Mode */}
      <Header 
        title="Sandbox" 
        backText="Exit to Home Page" 
        backTo="/" 
      />
      
      {/* Renders nested routes (DbSelection or Editor) here */}
      <Outlet />
      
    </div>
  );
}
