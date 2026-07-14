import React from 'react';
import { Outlet, useLocation, useSearchParams } from 'react-router-dom';
import Header from '../components/Header'; // Import the new component
import { practiceLevels, practiceQuestions } from '../challenges/challenges';

export default function SandboxLayout() {
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const challengeId = searchParams.get('challenge');
  const challenge =
    challengeId ? practiceQuestions.find((c) => String(c.id) === String(challengeId)) : null;

  const level =
    challenge?.levelId
      ? practiceLevels.find((l) => String(l.id) === String(challenge.levelId)) ?? null
      : null;

  const isEditor =
    location.pathname.startsWith('/editor/') || location.pathname.startsWith('/practice/editor/');
  const showPracticeBreadcrumb = isEditor && Boolean(challengeId);

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden font-mono bg-slate-950 text-slate-100">
      
      {showPracticeBreadcrumb ? (
        <Header
          title="SQLEAZY"
          breadcrumbs={[
            { label: 'home', to: '/' },
            { label: 'practice', to: '/practice' },
            level
              ? {
                  label: level.title.toLowerCase(),
                  to: `/practice/questions?dataset=${encodeURIComponent(challenge?.datasetName ?? '')}&level=${encodeURIComponent(level.id)}`,
                }
              : { label: (challenge?.levelId ?? 'level').toLowerCase(), to: '/practice' },
            { label: (challenge?.title ?? 'question').toLowerCase() },
          ]}
        />
      ) : (
        <Header 
          title="Sandbox" 
          backText="Exit to Home Page" 
          backTo="/" 
        />
      )}
      
      {/* Renders nested routes (DbSelection or Editor) here */}
      <Outlet />
      
    </div>
  );
}
