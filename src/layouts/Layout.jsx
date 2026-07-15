import { Outlet, useLocation, useSearchParams } from 'react-router-dom';
import Header from '../components/Header'; // Import the new component
import { practiceLevels, practiceQuestions } from '../challenges/challenges';

export default function Layout() {
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const isSandboxHome = location.pathname === '/sandbox';
  const isSandboxUpload = location.pathname === '/sandbox/upload';
  const isSandboxEditor =
    location.pathname.startsWith('/sandbox/editor/') || location.pathname.startsWith('/editor/');
  const isSandboxDatabase =
    location.pathname.startsWith('/sandbox/database/') || location.pathname.startsWith('/sandbox/db/');
  const showSandboxBreadcrumb = isSandboxHome || isSandboxUpload || isSandboxEditor || isSandboxDatabase;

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
      
      {showPracticeBreadcrumb || showSandboxBreadcrumb ? (
        <Header title="SQLEAZY" />
      ) : (
        <Header title="Sandbox" backText="Exit to Home Page" backTo="/" />
      )}
      
      {/* Renders nested routes (Sandbox or Editor) here */}
      <Outlet />
      
    </div>
  );
}
