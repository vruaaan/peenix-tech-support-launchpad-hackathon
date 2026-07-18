import React, { useMemo } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { practiceLevels, practiceQuestions } from '../challenges/challenges';
import { listStoredQueries } from '../db/queryStore';

export default function Header({ 
  title = "", 
  backText = "Exit to Home Page", 
  backTo = "/",
  breadcrumbs,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const [searchParams] = useSearchParams();

  const path = location.pathname;
  const isPracticeEditor = path.startsWith('/practice/editor/');
  const isPracticeDatabase = path.startsWith('/practice/database/') || path.startsWith('/practice/db/');
  const isSandboxEditor = path.startsWith('/sandbox/editor/') || path.startsWith('/editor/');
  const challengeId = searchParams.get('challenge');
  const challenge =
    challengeId ? practiceQuestions.find((c) => String(c.id) === String(challengeId)) : null;

  const questionNav = useMemo(() => {
    if (!challenge || (!isPracticeEditor && !isPracticeDatabase)) return null;

    const levelQuestions = practiceQuestions.filter(
      (q) => String(q.levelId) === String(challenge.levelId) && String(q.datasetName) === String(challenge.datasetName),
    );
    const idx = levelQuestions.findIndex((q) => String(q.id) === String(challenge.id));
    if (idx < 0) return null;

    return {
      prev: levelQuestions[idx - 1] ?? null,
      next: levelQuestions[idx + 1] ?? null,
      number: idx + 1,
      total: levelQuestions.length,
      datasetName: challenge.datasetName,
    };
  }, [challenge, isPracticeDatabase, isPracticeEditor]);

  const goToQuestion = (q) => {
    if (!q) return;
    const datasetName = q.datasetName ?? questionNav?.datasetName ?? params.dbName ?? '';
    const targetBase = isPracticeDatabase
      ? `/practice/database/${encodeURIComponent(datasetName)}`
      : `/practice/editor/${encodeURIComponent(datasetName)}`;
    navigate(`${targetBase}?challenge=${encodeURIComponent(q.id)}`);
  };

  const sandboxQueryNav = useMemo(() => {
    if (!isSandboxEditor) return null;

    const dbName = params.dbName ?? '';
    const currentId = searchParams.get('query');
    const currentNameFromUrl = searchParams.get('queryName');
    if (!dbName || !currentId) return null;

    const queries = listStoredQueries(dbName);
    if (!Array.isArray(queries) || queries.length === 0) return null;

    const idx = queries.findIndex((q) => String(q.id) === String(currentId));
    if (idx < 0) return null;

    return {
      prev: queries[idx - 1] ?? null,
      next: queries[idx + 1] ?? null,
      number: idx + 1,
      total: queries.length,
      dbName,
      currentName: String(currentNameFromUrl || queries[idx]?.name || 'query'),
    };
  }, [isSandboxEditor, params.dbName, searchParams]);

  const goToSandboxQuery = (q) => {
    if (!q || !sandboxQueryNav?.dbName) return;
    const nextParams = new URLSearchParams();
    nextParams.set('query', String(q.id));
    nextParams.set('queryName', String(q.name ?? ''));
    if (challengeId) nextParams.set('challenge', String(challengeId));
    navigate(`/sandbox/editor/${encodeURIComponent(sandboxQueryNav.dbName)}?${nextParams.toString()}`);
  };

  const autoBreadcrumbs = useMemo(() => {
    const isPracticeHome = path === '/practice';
    const isPracticeQuestions = path === '/practice/questions';

    const isSandboxHome = path === '/sandbox';
    const isSandboxUpload = path === '/sandbox/upload';
    const isSandboxQueries = path.startsWith('/sandbox/queries/');
    const isSandboxEditor = path.startsWith('/sandbox/editor/') || path.startsWith('/editor/');
    const isSandboxDatabase = path.startsWith('/sandbox/database/') || path.startsWith('/sandbox/db/');

    const dataset = searchParams.get('dataset');
    const levelId = searchParams.get('level');

    const dbNameParam = params.dbName ?? decodeURIComponent(path.split('/').filter(Boolean).at(-1) ?? '');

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

    if (isSandboxQueries) {
      return [
        { label: 'home', to: '/' },
        { label: 'sandbox', to: '/sandbox' },
        { label: `${String(dbNameParam || '').toLowerCase()} queries` },
      ];
    }

    if (isSandboxEditor || isSandboxDatabase) {
      const sandboxCrumb = { label: 'sandbox', to: '/sandbox' };
      const crumbs = [{ label: 'home', to: '/' }, sandboxCrumb];

      if (isSandboxDatabase) {
        const qid = searchParams.get('query');
        const qname = searchParams.get('queryName');
        const challenge = searchParams.get('challenge');

        if (qname) {
          crumbs.push({
            label: `${String(dbNameParam || '').toLowerCase()} queries`,
            to: `/sandbox/queries/${encodeURIComponent(dbNameParam)}`,
          });

          const backParams = new URLSearchParams();
          if (qid) backParams.set('query', qid);
          if (qname) backParams.set('queryName', qname);
          if (challenge) backParams.set('challenge', challenge);
          const backSuffix = backParams.toString();

          crumbs.push({
            label: String(qname).toLowerCase(),
            to: `/sandbox/editor/${encodeURIComponent(dbNameParam)}${backSuffix ? `?${backSuffix}` : ''}`,
          });
          crumbs.push({ label: `${String(dbNameParam || '').toLowerCase()} tables` });
        } else {
          // In the DB viewer, keep a final "database tables" crumb and make the DB name navigable so users can go back.
          crumbs.push({ label: String(dbNameParam || '').toLowerCase(), to: -1 });
          crumbs.push({ label: `${String(dbNameParam || '').toLowerCase()} tables` });
        }
      } else if (isSandboxEditor) {
        crumbs.push({
          label: `${String(dbNameParam || '').toLowerCase()} queries`,
          to: `/sandbox/queries/${encodeURIComponent(dbNameParam)}`,
        });
        crumbs.push({ label: String(searchParams.get('queryName') || 'block editor').toLowerCase() });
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

        {questionNav ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => goToQuestion(questionNav.prev)}
              disabled={!questionNav.prev}
              title={questionNav.prev ? 'Previous question' : 'No previous question'}
              className={[
                'w-8 h-8 flex items-center justify-center text-slate-200 transition-colors text-lg leading-none',
                questionNav.prev
                  ? 'hover:text-white'
                  : 'text-slate-500 opacity-60 cursor-not-allowed',
              ].join(' ')}
            >
              {'<'}
            </button>
            <span className="text-slate-300 text-xs font-bold tracking-widest select-none">
              {`Qn ${questionNav.number}`}
            </span>
            <button
              type="button"
              onClick={() => goToQuestion(questionNav.next)}
              disabled={!questionNav.next}
              title={questionNav.next ? 'Next question' : 'No next question'}
              className={[
                'w-8 h-8 flex items-center justify-center text-slate-200 transition-colors text-lg leading-none',
                questionNav.next
                  ? 'hover:text-white'
                  : 'text-slate-500 opacity-60 cursor-not-allowed',
              ].join(' ')}
            >
              {'>'}
            </button>
          </div>
        ) : sandboxQueryNav ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => goToSandboxQuery(sandboxQueryNav.prev)}
              disabled={!sandboxQueryNav.prev}
              title={sandboxQueryNav.prev ? 'Previous query' : 'No previous query'}
              className={[
                'w-8 h-8 flex items-center justify-center text-slate-200 transition-colors text-lg leading-none',
                sandboxQueryNav.prev
                  ? 'hover:text-white'
                  : 'text-slate-500 opacity-60 cursor-not-allowed',
              ].join(' ')}
            >
              {'<'}
            </button>
            <span className="text-slate-300 text-xs font-bold tracking-widest select-none">
              {`${String(sandboxQueryNav.currentName).toLowerCase()} (${sandboxQueryNav.number}/${sandboxQueryNav.total})`}
            </span>
            <button
              type="button"
              onClick={() => goToSandboxQuery(sandboxQueryNav.next)}
              disabled={!sandboxQueryNav.next}
              title={sandboxQueryNav.next ? 'Next query' : 'No next query'}
              className={[
                'w-8 h-8 flex items-center justify-center text-slate-200 transition-colors text-lg leading-none',
                sandboxQueryNav.next
                  ? 'hover:text-white'
                  : 'text-slate-500 opacity-60 cursor-not-allowed',
              ].join(' ')}
            >
              {'>'}
            </button>
          </div>
        ) : title ? (
          <div className="font-bold tracking-widest text-blue-400 uppercase">
            {title}
          </div>
        ) : (
          <div />
        )}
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
