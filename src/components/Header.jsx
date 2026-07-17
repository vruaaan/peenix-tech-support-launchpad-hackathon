import React, { useMemo } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { practiceLevels, practiceQuestions } from '../challenges/challenges';

export default function Header({ 
  title = "SQLEAZY", 
  backText = "Exit to Home Page", 
  backTo = "/",
  breadcrumbs,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const [searchParams] = useSearchParams();

  const autoBreadcrumbs = useMemo(() => {
    const path = location.pathname;

    const isPracticeHome = path === '/practice';
    const isPracticeQuestions = path === '/practice/questions';
    const isPracticeEditor = path.startsWith('/practice/editor/');
    const isPracticeDatabase = path.startsWith('/practice/database/') || path.startsWith('/practice/db/');

    const isSandboxHome = path === '/sandbox';
    const isSandboxUpload = path === '/sandbox/upload';
    const isSandboxEditor = path.startsWith('/sandbox/editor/') || path.startsWith('/editor/');
    const isSandboxDatabase = path.startsWith('/sandbox/database/') || path.startsWith('/sandbox/db/');

    const challengeId = searchParams.get('challenge');
    const dataset = searchParams.get('dataset');
    const levelId = searchParams.get('level');

    const dbNameParam = params.dbName ?? decodeURIComponent(path.split('/').filter(Boolean).at(-1) ?? '');

    const challenge =
      challengeId ? practiceQuestions.find((c) => String(c.id) === String(challengeId)) : null;

    const level =
      (challenge?.levelId ?? levelId)
        ? practiceLevels.find((l) => String(l.id) === String(challenge?.levelId ?? levelId)) ?? null
        : null;

    if (isPracticeHome) {
      return [{ label: 'home', to: '/' }, { label: 'practice' }];
    }

    if (isPracticeQuestions) {
      return [
        { label: 'home', to: '/' },
        { label: 'practice', to: '/practice' },
        ...(level ? [{ label: level.title.toLowerCase() }] : [{ label: 'questions' }]),
      ];
    }

    if (isPracticeEditor || isPracticeDatabase) {
      const datasetName = challenge?.datasetName ?? dataset ?? dbNameParam;
      const levelLabel = level?.title?.toLowerCase() ?? String(challenge?.levelId ?? levelId ?? 'level').toLowerCase();

      const crumbs = [
        { label: 'home', to: '/' },
        { label: 'practice', to: '/practice' },
        {
          label: levelLabel,
          to: `/practice/questions?dataset=${encodeURIComponent(datasetName ?? '')}&level=${encodeURIComponent(level?.id ?? (challenge?.levelId ?? levelId ?? ''))}`,
        },
      ];

      if (challenge) {
        crumbs.push(
          isPracticeDatabase
            ? {
                label: challenge.title.toLowerCase(),
                to: `/practice/editor/${encodeURIComponent(datasetName ?? '')}?challenge=${encodeURIComponent(challengeId ?? '')}`,
              }
            : { label: challenge.title.toLowerCase() },
        );
      }

      if (isPracticeDatabase) {
        crumbs.push({ label: String(dbNameParam || '').toLowerCase() });
      }

      return crumbs;
    }

    if (isSandboxHome) {
      return [{ label: 'home', to: '/' }, { label: 'sandbox' }];
    }

    if (isSandboxUpload) {
      return [{ label: 'home', to: '/' }, { label: 'sandbox', to: '/sandbox' }, { label: 'upload' }];
    }

    if (isSandboxEditor || isSandboxDatabase) {
      const sandboxCrumb = isSandboxEditor ? { label: 'sandbox', to: -1 } : { label: 'sandbox', to: '/sandbox' };
      const crumbs = [{ label: 'home', to: '/' }, sandboxCrumb];

      if (isSandboxDatabase) {
        // In the DB viewer, keep a final "database tables" crumb and make the DB name navigable
        // so users can go back to the editor they came from.
        crumbs.push({ label: String(dbNameParam || '').toLowerCase(), to: -1 });
        crumbs.push({ label: `${String(dbNameParam || '').toLowerCase()} tables` });
      } else if (isSandboxEditor) {
        crumbs.push({ label: String(dbNameParam || '').toLowerCase() });
      }

      return crumbs;
    }

    return null;
  }, [location.pathname, params.dbName, searchParams]);

  const crumbsToRender =
    Array.isArray(breadcrumbs) && breadcrumbs.length > 0 ? breadcrumbs : autoBreadcrumbs;

  if (Array.isArray(crumbsToRender) && crumbsToRender.length > 0) {
    return (
      <header className="h-16 bg-slate-900 text-white flex items-center justify-between px-6 shrink-0 shadow-md z-20">
        <nav className="flex items-center gap-2 text-slate-300">
          {crumbsToRender.map((c, idx) => {
            const isLast = idx === crumbsToRender.length - 1;
            const isLink =
              !isLast &&
              ((typeof c?.to === 'string' && c.to.length > 0) || typeof c?.to === 'number');

            return (
              <React.Fragment key={`${c?.label ?? 'crumb'}-${idx}`}>
                {isLink ? (
                  <button
                    onClick={() => navigate(c.to)}
                    className="text-slate-300 hover:text-white transition-colors font-medium"
                  >
                    {c.label}
                  </button>
                ) : (
                  <span className={isLast ? 'text-white font-semibold' : 'text-slate-300 font-medium'}>
                    {c?.label}
                  </span>
                )}

                {!isLast && <span className="text-slate-500">{'>'}</span>}
              </React.Fragment>
            );
          })}
        </nav>

        <div className="font-bold tracking-widest text-blue-400 uppercase">
          {title}
        </div>
      </header>
    );
  }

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
