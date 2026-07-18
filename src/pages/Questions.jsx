import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Header from '../components/Header';
import { practiceLevels, practiceQuestions } from '../challenges/challenges';
import { getPracticeProgress, hasPracticeWorkspaceCache, setPracticeQuestionStatus } from '../lib/practiceProgress';

export default function Questions() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [progress, setProgress] = useState({});

  const dataset = searchParams.get('dataset');
  const level = searchParams.get('level');

  const levelMeta = useMemo(() => {
    if (!level) return null;
    return practiceLevels.find((l) => String(l.id) === String(level)) ?? null;
  }, [level]);

  const filteredChallenges = useMemo(() => {
    let list = practiceQuestions;
    if (dataset) {
      list = list.filter((c) => String(c.datasetName) === String(dataset));
    }
    if (level) {
      list = list.filter((c) => String(c.levelId) === String(level));
    }
    return list;
  }, [dataset, level]);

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

  const renderStatus = (q) => {
    const status = progress?.[String(q.id)]?.status;
    if (status === 'completed') {
      return <span className="text-[11px] font-bold text-emerald-300">Completed</span>;
    }
    const hasCache = hasPracticeWorkspaceCache({ datasetName: q.datasetName, questionId: q.id });
    if (status === 'in_progress' || hasCache) {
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
            <h2 className="text-3xl font-bold text-slate-100">Questions</h2>
            <p className="text-slate-400">
              Choose a question to attempt{level ? ` for ${levelMeta?.title ?? level}` : ''}.
            </p>
          </div>

          <div className="grid gap-4">
            {filteredChallenges.map((c) => (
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
                      onClick={() => {
                        // Opening a question counts as "in progress" unless already completed.
                        setPracticeQuestionStatus(c.id, 'in_progress');
                        setProgress(getPracticeProgress());
                        navigate(`/practice/editor/${encodeURIComponent(c.datasetName)}?challenge=${c.id}`);
                      }}
                      className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg shadow-sm shadow-indigo-900/20 transition-colors"
                    >
                      Attempt
                    </button>
                    {renderStatus(c)}
                  </div>
                </div>
              </div>
            ))}

            {filteredChallenges.length === 0 ? (
              <div className="text-slate-400 text-sm">
                No questions found for dataset: <span className="text-slate-200">{dataset}</span>
              </div>
            ) : null}
          </div>
        </div>
      </main>
    </div>
  );
}
