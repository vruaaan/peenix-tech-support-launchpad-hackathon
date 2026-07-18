import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { practiceLevels, practiceQuestions } from '../challenges/challenges';
import { getPracticeProgress } from '../lib/practiceProgress';

export default function Practice() {
  const navigate = useNavigate();
  const [progress, setProgress] = useState({});

  useEffect(() => {
    const refresh = () => setProgress(getPracticeProgress());
    refresh();
    window.addEventListener('focus', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('focus', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const questionsByLevelId = useMemo(() => {
    const map = new Map();
    for (const q of practiceQuestions) {
      const id = String(q.levelId);
      if (!map.has(id)) map.set(id, []);
      map.get(id).push(q);
    }
    return map;
  }, []);

  const renderLevelStatus = (levelId) => {
    const list = questionsByLevelId.get(String(levelId)) ?? [];
    const statuses = list.map((q) => progress?.[String(q.id)]?.status ?? 'no_attempt');
    const hasAnyAttempt = statuses.some((s) => s === 'in_progress' || s === 'completed');
    const allCompleted = statuses.length > 0 && statuses.every((s) => s === 'completed');

    if (allCompleted) {
      return <span className="text-[11px] font-bold text-emerald-300">Completed</span>;
    }
    if (hasAnyAttempt) {
      return <span className="text-[11px] font-bold text-amber-300">In Progress</span>;
    }
    return <span className="text-[11px] font-bold text-slate-500">No Attempt</span>;
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden font-mono bg-slate-950 text-slate-100">
      <Header title="" />

      <main className="flex-1 p-6 overflow-auto">
        <div className="w-full space-y-6">
          <div className="space-y-0">
            <h2 className="text-3xl font-bold text-slate-100">Learn from Scratch</h2>
            <p className="text-slate-400">
              progress level by level 
            </p>
          </div>

          <div className="grid gap-4">
            {practiceLevels.map((c) => (
              <div
                key={c.id}
                className="p-5 bg-slate-900 border border-slate-800 rounded-xl hover:border-indigo-500 hover:shadow-md hover:shadow-black/30 transition-all"
              >
                <div className="flex items-start justify-between gap-6">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-semibold text-slate-100">{c.title}</h3>
                      <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
                        {c.difficulty}
                      </span>
                    </div>
                    <p className="text-sm text-slate-300">{c.prompt}</p>
                    <div className="text-xs text-slate-400">
                      Dataset: <span className="text-slate-200">{c.datasetName}</span>
                    </div>
                  </div>

                  <div className="shrink-0 flex flex-col items-end gap-1">
                    <button
                      onClick={() =>
                        navigate(
                          `/practice/questions?dataset=${encodeURIComponent(c.datasetName)}&level=${encodeURIComponent(c.id)}`,
                        )
                      }
                      className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg shadow-sm shadow-indigo-900/20 transition-colors"
                    >
                      Start
                    </button>
                    {renderLevelStatus(c.id)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
