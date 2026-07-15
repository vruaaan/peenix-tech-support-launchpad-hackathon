import { Outlet, useLocation, useSearchParams } from 'react-router-dom';
import Header from '../components/Header'; // Import the new component
import { practiceLevels, practiceQuestions } from '../challenges/challenges';

export default function SandboxLayout() {
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const isSandboxHome = location.pathname === '/sandbox';
  const isSandboxUpload = location.pathname === '/sandbox/upload';
  const isSandboxEditor =
    location.pathname.startsWith('/sandbox/editor/') || location.pathname.startsWith('/editor/');
  const isSandboxDatabase =
    location.pathname.startsWith('/sandbox/database/') || location.pathname.startsWith('/sandbox/db/');
  const showSandboxBreadcrumb = isSandboxHome || isSandboxUpload || isSandboxEditor || isSandboxDatabase;

  const sandboxDbCrumbLabel = (isSandboxEditor || isSandboxDatabase)
    ? decodeURIComponent(location.pathname.split('/').filter(Boolean).at(-1) ?? '').toLowerCase()
    : null;

  const challengeId = searchParams.get('challenge');
  const challenge =
    challengeId ? practiceQuestions.find((c) => String(c.id) === String(challengeId)) : null;

  const level =
    challenge?.levelId
      ? practiceLevels.find((l) => String(l.id) === String(challenge.levelId)) ?? null
      : null;

  const isEditor =
    location.pathname.startsWith('/editor/') || location.pathname.startsWith('/practice/editor/');
  const isPracticeDatabase =
    location.pathname.startsWith('/practice/database/') || location.pathname.startsWith('/practice/db/');
  const showPracticeBreadcrumb = (isEditor || isPracticeDatabase) && Boolean(challengeId);

  const dbCrumbLabel = isPracticeDatabase
    ? decodeURIComponent(location.pathname.split('/').filter(Boolean).at(-1) ?? '').toLowerCase()
    : null;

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
            ...(isPracticeDatabase
              ? [
                  {
                    label: (challenge?.title ?? 'question').toLowerCase(),
                    to: `/practice/editor/${encodeURIComponent(challenge?.datasetName ?? '')}?challenge=${encodeURIComponent(challengeId)}`,
                  },
                ]
              : [{ label: (challenge?.title ?? 'question').toLowerCase() }]),
            ...(dbCrumbLabel ? [{ label: dbCrumbLabel }] : []),
          ]}
        />
      ) : showSandboxBreadcrumb ? (
        <Header
          title="SQLEAZY"
          breadcrumbs={[
            { label: 'home', to: '/' },
            ...(isSandboxEditor
              ? [{ label: 'sandbox', to: -1 }]
              : [{ label: 'sandbox', to: '/sandbox' }]),
            ...(isSandboxUpload ? [{ label: 'upload' }] : []),
            ...(sandboxDbCrumbLabel ? [{ label: sandboxDbCrumbLabel }] : []),
          ]}
        />
      ) : (
        <Header 
          title="Sandbox" 
          backText="Exit to Home Page" 
          backTo="/" 
        />
      )}
      
      {/* Renders nested routes (Sandbox or Editor) here */}
      <Outlet />
      
    </div>
  );
}
