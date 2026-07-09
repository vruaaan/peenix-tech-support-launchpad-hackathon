import React from 'react';
import { useNavigate } from 'react-router-dom';
import { mockDatabases } from '../data/mockData';

export default function DbSelection() {
  const navigate = useNavigate();

  return (
    <div className="flex-1 p-10 bg-slate-50 overflow-auto">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-slate-800">Your Databases</h2>
            <p className="text-slate-500 mt-1">Select a dataset to query or upload a new one.</p>
          </div>
          <button className="px-5 py-2.5 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg shadow-sm transition-colors">
            + Upload New Database
          </button>
        </div>

        <div className="grid gap-4">
          {mockDatabases.map((db) => (
            <div 
              key={db.id}
              onClick={() => navigate(`/editor/${db.name}`)}
              className="flex items-center justify-between p-5 bg-white border border-slate-200 rounded-xl hover:border-blue-400 hover:shadow-md cursor-pointer transition-all"
            >
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-700">{db.name}</h3>
                  <p className="text-sm text-slate-400">Uploaded {db.date}</p>
                </div>
              </div>
              <div className="text-sm font-medium text-slate-400">{db.size}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}