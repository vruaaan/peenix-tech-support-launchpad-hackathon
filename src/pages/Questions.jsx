import React, { useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Header from '../components/Header';
import { practiceLevels, practiceQuestions } from '../challenges/challenges';

export default function Questions() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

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

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden font-mono bg-slate-950 text-slate-100">
      <Header
        title=""
        breadcrumbs={[
          { label: 'home', to: '/' },
          { label: 'practice', to: '/practice' },
          { label: (levelMeta?.title ?? level ?? 'level').toLowerCase() },
        ]}
      />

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

                  <button
                    onClick={() =>
                      navigate(
                        `/practice/editor/${encodeURIComponent(c.datasetName)}?challenge=${c.id}`,
                      )
                    }
                    className="shrink-0 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg shadow-sm shadow-indigo-900/20 transition-colors"
                  >
                    Attempt
                  </button>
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
