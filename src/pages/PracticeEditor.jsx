import * as Blockly from 'blockly/core';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import BlockEditor from '../components/BlockEditor';
import { practiceQuestions } from '../challenges/challenges';
import { ensureCsvLoaded, ensureRelationalLoaded, getDuckDb } from '../db/duckdb';
import { getPracticeQuestionStatus, setPracticeQuestionStatus } from '../lib/practiceProgress';
import { pickFirstMappableSuggestion, runSuggestInference } from '../lib/onnxSuggest';

export default function PracticeEditor() {
  const { dbName } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const challengeId = searchParams.get('challenge');
  const challenge =
    challengeId ? practiceQuestions.find((c) => String(c.id) === String(challengeId)) : null;

  const [generatedSql, setGeneratedSql] = useState('');
  const [generatedParams, setGeneratedParams] = useState([]);
  const [executeSql, setExecuteSql] = useState('');
  const [queryError, setQueryError] = useState('');
  const [resultColumns, setResultColumns] = useState([]);
  const [resultRows, setResultRows] = useState([]);
  const [dbLoadError, setDbLoadError] = useState('');
  const [resultsSplitPct, setResultsSplitPct] = useState(50);
  const [executeCount, setExecuteCount] = useState(0);
  const [expectedRows, setExpectedRows] = useState([]);
  const [expectedColumns, setExpectedColumns] = useState([]);
  const [expectedError, setExpectedError] = useState('');
  const [isHintOpen, setIsHintOpen] = useState(false);
  const [isInfoCollapsed, setIsInfoCollapsed] = useState(false);
  const [isAnsOpen, setIsAnsOpen] = useState(false);
  const [isExpectedCached, setIsExpectedCached] = useState(false);
  const [answerStatusState, setAnswerStatusState] = useState({ state: 'no_query', label: 'NO QUERY' });
  const [suggestError, setSuggestError] = useState('');
  const [suggestResult, setSuggestResult] = useState(null);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [isSuggestPanelOpen, setIsSuggestPanelOpen] = useState(false);

  const panelRef = useRef(null);
  const isDraggingRef = useRef(false);

  const resultsContainerRef = useRef(null);
  const isResultsDraggingRef = useRef(false);
  const expectedCachePromiseRef = useRef(null);
  const answerCheckRunIdRef = useRef(0);
  const blocklyWorkspaceRef = useRef(null);
  const infoStackRef = useRef(null);

  const normalizeSql = (sql) =>
    String(sql ?? '')
      .replace(/;+\s*$/, '')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();

  const isQuestionCompleted = useMemo(() => {
    if (!challengeId) return false;
    // Recompute when the answer status changes (e.g. user just got it correct).
    void answerStatusState;
    return getPracticeQuestionStatus(challengeId) === 'completed';
  }, [answerStatusState, challengeId]);

  const isAnswerUnlocked = isQuestionCompleted || answerStatusState?.state === 'correct';

  const compareResults = (userCols, userRows, expCols, expRows) => {
    const colsMatch =
      userCols.length === expCols.length && userCols.every((c, i) => String(c) === String(expCols[i]));
    if (!colsMatch) return false;
    if (userRows.length !== expRows.length) return false;

    const rowKey = (row, cols) =>
      JSON.stringify(cols.map((c) => (row && Object.prototype.hasOwnProperty.call(row, c) ? row[c] : null)));

    for (let i = 0; i < userRows.length; i++) {
      if (rowKey(userRows[i], userCols) !== rowKey(expRows[i], expCols)) return false;
    }
    return true;
  };

  useEffect(() => {
    setExecuteCount(0);
    setExpectedRows([]);
    setExpectedColumns([]);
    setExpectedError('');
    setIsExpectedCached(false);
    expectedCachePromiseRef.current = null;
    setAnswerStatusState({ state: 'no_query', label: 'NO QUERY' });
    setQueryError('');
    setResultColumns([]);
    setResultRows([]);
    setDbLoadError('');
    setIsHintOpen(false);
    setIsAnsOpen(false);
    setSuggestError('');
    setSuggestResult(null);
    setIsSuggesting(false);
    setIsSuggestPanelOpen(false);
  }, [challengeId]);

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isDraggingRef.current) return;
      let newHeight = window.innerHeight - e.clientY;
      if (newHeight < 150) newHeight = 150;
      if (newHeight > window.innerHeight - 150) newHeight = window.innerHeight - 150;
      if (panelRef.current) panelRef.current.style.height = `${newHeight}px`;
    };

    const handleMouseUp = () => {
      isDraggingRef.current = false;
      isResultsDraggingRef.current = false;
      document.body.classList.remove('select-none');
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  useEffect(() => {
    const handleResultsMouseMove = (e) => {
      if (!isResultsDraggingRef.current) return;
      const el = resultsContainerRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const pct = (x / rect.width) * 100;

      const minPct = 20;
      const maxPct = 80;
      const clamped = Math.min(maxPct, Math.max(minPct, pct));
      setResultsSplitPct(clamped);
    };

    document.addEventListener('mousemove', handleResultsMouseMove);
    return () => document.removeEventListener('mousemove', handleResultsMouseMove);
  }, []);

  const answerStatus = useMemo(() => {
    return answerStatusState;
    if (!challenge) return { state: 'idle', label: '' };

    // Layer 1: SQL text match (normalized). If equal, mark correct immediately.

    if (dbLoadError) return { state: 'error', label: 'DB error' };

    const userSqlNorm = normalizeSql(generatedSql);
    const ansSqlNorm = normalizeSql(challenge.ans);
    if (userSqlNorm && ansSqlNorm && userSqlNorm === ansSqlNorm) {
      return { state: 'correct', label: 'Correct' };
    }

    // If the user query doesn't execute, it's incorrect (we don't fall back to result checking).
    if (queryError) return { state: 'incorrect', label: 'Incorrect' };

    // Layer 2: compare results to cached expected results (when ready).
    if (!isExpectedCached) return { state: 'pending', label: 'Checking…' };
    if (expectedError) return { state: 'error', label: 'Expected error' };

    if (expectedColumns.length === 0 && expectedRows.length === 0) {
      return { state: 'pending', label: 'Checking…' };
    }

    const colsMatch =
      resultColumns.length === expectedColumns.length &&
      resultColumns.every((c, i) => String(c) === String(expectedColumns[i]));

    if (!colsMatch) return { state: 'incorrect', label: 'Incorrect' };
    if (resultRows.length !== expectedRows.length) return { state: 'incorrect', label: 'Incorrect' };

    const rowKey = (row, cols) =>
      JSON.stringify(cols.map((c) => (row && Object.prototype.hasOwnProperty.call(row, c) ? row[c] : null)));

    for (let i = 0; i < resultRows.length; i++) {
      if (rowKey(resultRows[i], resultColumns) !== rowKey(expectedRows[i], expectedColumns)) {
        return { state: 'incorrect', label: 'Incorrect' };
      }
    }

    return { state: 'correct', label: 'Correct' };
  }, [
    challenge,
    dbLoadError,
    expectedColumns,
    expectedError,
    expectedRows,
    generatedSql,
    isExpectedCached,
    executeCount,
    queryError,
    resultColumns,
    resultRows,
  ]);

  const handleMouseDown = () => {
    isDraggingRef.current = true;
    document.body.classList.add('select-none');
  };

  const handleResultsDividerMouseDown = () => {
    isResultsDraggingRef.current = true;
    document.body.classList.add('select-none');
  };

  const handleSuggest = async () => {
    try {
      setSuggestError('');
      setSuggestResult(null);
      setIsSuggesting(true);

      const sqlText = String(generatedSql || '').trim();
      if (!sqlText) {
        setSuggestError('No query yet — build a query first so Suggest has something to read.');
        return;
      }
      const out = await runSuggestInference({ sqlText });
      if (!out?.ok) {
        setSuggestError(out?.message ?? 'Suggest failed.');
        return;
      }
      setSuggestResult(out);
      const ws = blocklyWorkspaceRef.current;
      if (!ws) {
        setSuggestError('Blockly workspace not ready yet.');
        return;
      }

      try {
        const picked = pickFirstMappableSuggestion(out?.suggestions);
        if (!picked) {
          const first = out?.suggestions?.[0]?.token;
          setSuggestError(`No UI mapping for suggested token: ${String(first)}`);
          return;
        }
        const block = ws.newBlock(picked.mapped.type);
        if (picked.mapped.fields) {
          for (const [k, v] of Object.entries(picked.mapped.fields)) {
            try {
              block.setFieldValue(String(v), String(k));
            } catch {
              // ignore field mismatch
            }
          }
        }
        block.initSvg();
        block.render();
        const m = ws.getMetrics();
        const x = (m?.viewLeft ?? 0) + 20;
        const infoH = infoStackRef.current?.offsetHeight ?? 120;
        const y = (m?.viewTop ?? 0) + infoH + 24;
        block.moveBy(x, y);
      } catch (e) {
        setSuggestError(e?.message ?? String(e));
      }
    } catch (e) {
      setSuggestError(e?.message ?? String(e));
    } finally {
      setIsSuggesting(false);
    }
  };

  const runExpectedQuery = async () => {
    if (!challenge?.ans) {
      const error = 'No answer key (ans) found for this question.';
      setExpectedError(error);
      return { columns: [], rows: [], error };
    }

    try {
      setExpectedError('');
      const db = await getDuckDb();
      if (String(dbName).toLowerCase().endsWith('.csv')) {
        await ensureCsvLoaded({ db, dbName, tableName: 'cefest' });
      } else {
        await ensureRelationalLoaded({ db, dbName });
      }

      const conn = await db.connect();
      try {
        const result = await conn.query(challenge.ans);

        const cols = result?.schema?.fields?.map((f) => f.name) ?? [];
        const rows = typeof result?.toArray === 'function' ? result.toArray() : [];

        setExpectedColumns(cols);
        setExpectedRows(rows);
        setIsExpectedCached(true);
        return { columns: cols, rows, error: '' };
      } finally {
        await conn.close();
      }
    } catch (e) {
      const error = e?.message ?? String(e);
      setExpectedColumns([]);
      setExpectedRows([]);
      setExpectedError(error);
      setIsExpectedCached(true);
      return { columns: [], rows: [], error };
    }
  };

  const ensureExpectedCached = async () => {
    if (isExpectedCached) {
      return { columns: expectedColumns, rows: expectedRows, error: expectedError };
    }
    if (expectedCachePromiseRef.current) return expectedCachePromiseRef.current;

    expectedCachePromiseRef.current = (async () => {
      return runExpectedQuery();
    })();

    return expectedCachePromiseRef.current;
  };

  const handleExecute = async () => {
    const runId = ++answerCheckRunIdRef.current;
    setAnswerStatusState({ state: 'pending', label: 'Checking…' });
    const generatedSqlSnapshot = generatedSql;
    if (challengeId) setPracticeQuestionStatus(challengeId, 'in_progress');
    try {
      setQueryError('');
      setResultColumns([]);
      setResultRows([]);
      setDbLoadError('');

      const sql = String(executeSql || '').trim();
      if (!sql) {
        setQueryError('No SQL to execute yet.');
        setAnswerStatusState({ state: 'no_query', label: 'NO QUERY' });
        return;
      }

      // Cache the expected query early (hidden until attempt 3), so we can check on every attempt.
      void ensureExpectedCached();

      const db = await getDuckDb();
      if (String(dbName).toLowerCase().endsWith('.csv')) {
        await ensureCsvLoaded({ db, dbName, tableName: 'cefest' });
      } else {
        await ensureRelationalLoaded({ db, dbName });
      }

      const conn = await db.connect();
      try {
        const params = Array.isArray(generatedParams) ? generatedParams : [];
        const res =
          params.length > 0
            ? await (async () => {
                const stmt = await conn.prepare(sql);
                try {
                  return await stmt.query(...params);
                } finally {
                  await stmt.close();
                }
              })()
            : await conn.query(sql);

        const cols = res?.schema?.fields?.map((f) => f.name) ?? [];
        const rows = typeof res?.toArray === 'function' ? res.toArray() : [];
        setResultColumns(cols);
        setResultRows(rows);

        // Layer 1: normalized SQL match.
        const userSqlNorm = normalizeSql(generatedSqlSnapshot);
        const ansSqlNorm = normalizeSql(challenge?.ans);
        if (userSqlNorm && ansSqlNorm && userSqlNorm === ansSqlNorm) {
          if (runId === answerCheckRunIdRef.current) {
            setAnswerStatusState({ state: 'correct', label: 'Correct' });
            if (challengeId) setPracticeQuestionStatus(challengeId, 'completed');
          }
          return;
        }

        // Layer 2: compare result sets against cached expected results.
        const finalizeWithExpected = ({ columns: expectedCols, rows: expectedResultRows, error: expectedResultError }) => {
          if (runId !== answerCheckRunIdRef.current) return;
          if (expectedResultError) {
            setAnswerStatusState({ state: 'error', label: 'Expected error' });
            return;
          }
          if (compareResults(cols, rows, expectedCols, expectedResultRows)) {
            setAnswerStatusState({ state: 'correct', label: 'Correct' });
            if (challengeId) setPracticeQuestionStatus(challengeId, 'completed');
          } else {
            setAnswerStatusState({ state: 'incorrect', label: 'Incorrect' });
          }
        };

        if (isExpectedCached) {
          finalizeWithExpected({ columns: expectedColumns, rows: expectedRows, error: expectedError });
        } else {
          void ensureExpectedCached().then(finalizeWithExpected);
        }
      } finally {
        await conn.close();
      }
    } catch (e) {
      const msg = e?.message ?? String(e);
      setResultColumns([]);
      setResultRows([]);
      setQueryError(msg);
      if (runId === answerCheckRunIdRef.current) {
        setAnswerStatusState({ state: 'incorrect', label: 'Incorrect' });
      }
    } finally {
      setExecuteCount((c) => c + 1);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-slate-950 text-slate-100">
      <div className="flex-1 flex min-h-0 relative">
        <div ref={infoStackRef} className="absolute top-4 left-4 z-10 flex flex-col gap-2">
          {isInfoCollapsed ? (
            <button
              type="button"
              onClick={() => setIsInfoCollapsed(false)}
              className="px-3 py-2 rounded-lg border border-slate-800 bg-slate-900/70 backdrop-blur text-xs font-bold uppercase tracking-widest text-slate-200 hover:bg-slate-900/85 transition-colors shadow-sm w-fit"
              title="Show info"
            >
              Info
            </button>
          ) : (
            <div className="bg-slate-900/80 backdrop-blur px-4 py-2 rounded-lg border border-slate-800 shadow-sm max-w-[48rem] relative max-h-28 overflow-auto">
            <button
              type="button"
              onClick={() => setIsInfoCollapsed(true)}
              className="absolute top-1.5 right-1.5 text-slate-400 hover:text-slate-200 transition-colors"
              title="Collapse"
              aria-label="Collapse info"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
              </svg>
            </button>

            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Active DB:{' '}
              <button
                type="button"
                onClick={() =>
                  navigate(
                    `${
                      String(dbName).toLowerCase().endsWith('.csv')
                        ? '/practice/database/'
                        : '/practice/db/'
                    }${encodeURIComponent(dbName)}?challenge=${encodeURIComponent(challengeId ?? '')}`,
                  )
                }
                className="text-blue-600 hover:text-blue-400 underline underline-offset-2 pointer-events-auto"
              >
                {dbName}
              </button>
            </span>
            {challenge ? (
              <div className="mt-1 text-xs text-slate-400">
                Qn:{' '}
                <span className="text-slate-200 whitespace-normal break-words">{challenge.prompt}</span>
                {challenge.hint || challenge.ans ? (
                  <div className="mt-1">
                    <div className="flex flex-col gap-1.5">
                      {challenge.hint ? (
                        <div className="flex items-start gap-2">
                          <button
                            type="button"
                            onClick={() => setIsHintOpen((v) => !v)}
                            className="shrink-0 text-[10px] font-bold uppercase tracking-widest text-white border border-indigo-400/30 rounded px-2 py-0.5 bg-indigo-600/80 hover:bg-indigo-500/80 shadow-sm shadow-indigo-900/20 transition-colors"
                          >
                            {isHintOpen ? 'Hint>' : 'Hint<'}
                          </button>
                          {isHintOpen ? (
                            <div className="text-xs text-slate-500 leading-snug">
                              <span className="text-slate-300">{challenge.hint}</span>
                            </div>
                          ) : null}
                        </div>
                      ) : null}

                      {challenge.ans ? (
                        <div className="flex items-start gap-2">
                          <span
                            title={
                              executeCount < 5 && !isAnswerUnlocked
                                ? `Attempt the question and press Execute ${5 - executeCount} more time(s) to unlock the answer.`
                                : 'Show suggested answer.'
                            }
                            className="shrink-0"
                          >
                            <button
                              type="button"
                              disabled={executeCount < 5 && !isAnswerUnlocked}
                              onClick={() => {
                                if (executeCount < 5 && !isAnswerUnlocked) return;
                                setIsAnsOpen((v) => !v);
                              }}
                              className={[
                                'text-[10px] font-bold uppercase tracking-widest text-white border rounded px-2 py-0.5 shadow-sm transition-colors',
                                executeCount < 5 && !isAnswerUnlocked
                                  ? 'border-slate-700 bg-slate-800/60 text-slate-300 opacity-60 cursor-not-allowed'
                                  : 'border-emerald-400/30 bg-emerald-600/80 hover:bg-emerald-500/80 shadow-emerald-900/20',
                              ].join(' ')}
                            >
                              {isAnsOpen ? 'Ans>' : 'Ans<'}
                            </button>
                          </span>
                          {isAnsOpen ? (
                            <div className="text-xs text-slate-500 leading-snug font-mono whitespace-pre-wrap break-words">
                              <span className="text-emerald-300">{challenge.ans}</span>
                            </div>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}
            </div>
          )}

          {isSuggestPanelOpen ? (
            <div className="bg-slate-900/80 backdrop-blur px-3 py-2 rounded-lg border border-slate-800 shadow-sm w-fit relative">
              <button
                type="button"
                onClick={() => setIsSuggestPanelOpen(false)}
                className="absolute top-1.5 right-1.5 text-slate-400 hover:text-slate-200 transition-colors"
                title="Collapse"
                aria-label="Collapse AI panel"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
                </svg>
              </button>

              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-200 select-none pr-5">
                <span>AI</span>
              </div>

              <div className="mt-2 flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={handleSuggest}
                  disabled={isSuggesting}
                  className="shrink-0 text-[10px] font-bold uppercase tracking-widest text-white border border-emerald-400/30 rounded px-2 py-0.5 bg-emerald-600/80 hover:bg-emerald-500/80 shadow-sm shadow-emerald-900/20 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                >
                  {isSuggesting ? 'Generating…' : 'Generate'}
                </button>
                {suggestError ? (
                  <span className="text-xs text-rose-300 max-w-[24rem] break-words">{suggestError}</span>
                ) : null}
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsSuggestPanelOpen(true)}
              className="px-3 py-2 rounded-lg border border-slate-800 bg-slate-900/70 backdrop-blur text-xs font-bold uppercase tracking-widest text-slate-200 hover:bg-slate-900/85 transition-colors shadow-sm w-fit"
              title="Show AI panel"
            >
              AI
            </button>
          )}
        </div>

        <BlockEditor
          cacheKey={`practice:${dbName}:${challengeId ?? 'free'}`}
          onWorkspaceReady={(ws) => {
            blocklyWorkspaceRef.current = ws;
          }}
          onQueryChange={({ sql, params, displaySql }) => {
            setExecuteSql(sql);
            setGeneratedSql(displaySql);
            setGeneratedParams(params);
          }}
        />
      </div>

      <div
        className="h-1.5 bg-slate-800 hover:bg-indigo-500 cursor-row-resize flex items-center justify-center transition-colors shrink-0 z-10 group"
        onMouseDown={handleMouseDown}
      >
        <div className="w-12 h-0.5 bg-slate-600 group-hover:bg-white rounded-full transition-colors pointer-events-none" />
      </div>

      <div ref={panelRef} style={{ height: '288px' }} className="flex flex-col shrink-0 shadow-2xl z-20">
        <div className="min-h-20 shrink-0 bg-slate-900 border-b border-slate-800 p-4 flex flex-col justify-between">
          <div className="flex items-start gap-4 min-w-0">
            <div className="flex-1 min-w-0 font-mono text-emerald-400 text-lg whitespace-pre-wrap break-words">
              {generatedSql || '-- Drag blocks to generate query --'}
            </div>
            <div className="flex flex-col items-end gap-2 shrink-0">
              <button
                onClick={handleExecute}
                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold rounded-md shadow-lg shadow-indigo-900/20 transition-all active:scale-95 flex items-center space-x-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2.5"
                    d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                  ></path>
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  ></path>
                </svg>
                <span>Execute</span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex-1 min-h-0 bg-slate-950 p-0 flex flex-col">
          <div className="bg-slate-900 px-4 py-2 border-b border-slate-800 shrink-0">
            <div className="flex items-center min-w-0">
              <div style={{ width: `${resultsSplitPct}%` }} className="min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                    Query Results
                  </span>
                  {answerStatus.state !== 'idle' ? (
                    <span
                      title={answerStatus.label}
                      className={[
                        'inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest select-none',
                        answerStatus.state === 'correct'
                          ? 'text-emerald-300'
                          : answerStatus.state === 'incorrect'
                            ? 'text-rose-300'
                            : answerStatus.state === 'no_query'
                              ? 'text-slate-500'
                            : answerStatus.state === 'locked'
                              ? 'text-slate-500'
                              : 'text-slate-400',
                      ].join(' ')}
                    >
                      <span
                        className={[
                          'w-1.5 h-1.5 rounded-full',
                          answerStatus.state === 'correct'
                            ? 'bg-emerald-400'
                            : answerStatus.state === 'incorrect'
                              ? 'bg-rose-400'
                              : answerStatus.state === 'no_query'
                                ? 'bg-slate-600'
                              : answerStatus.state === 'locked'
                                ? 'bg-slate-600'
                                : 'bg-slate-500',
                        ].join(' ')}
                      />
                      {answerStatus.state === 'locked'
                        ? 'Not checked'
                        : answerStatus.state === 'no_query'
                          ? 'NO QUERY'
                          : answerStatus.label}
                    </span>
                  ) : null}
                </div>
              </div>
              <div className="w-3 mx-2" aria-hidden="true" />
              <div className="flex-1 min-w-0">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                  Expected Result
                </span>
              </div>
            </div>
          </div>

          <div ref={resultsContainerRef} className="flex-1 min-h-0 bg-slate-950 overflow-hidden p-4">
            <div className="h-full flex min-h-0">
              <div
                className="h-full min-w-0 overflow-hidden"
                style={{ width: `${resultsSplitPct}%` }}
              >
                {dbLoadError ? (
                  <div className="w-full h-full p-4 rounded-lg border border-red-900/40 bg-red-950/20 text-xs text-red-300 font-mono whitespace-pre-wrap overflow-auto">
                    {dbLoadError}
                  </div>
                ) : queryError ? (
                  <div className="w-full h-full p-4 rounded-lg border border-red-900/40 bg-red-950/20 text-xs text-red-300 font-mono whitespace-pre-wrap overflow-auto">
                    {queryError}
                  </div>
                ) : resultRows.length === 0 ? (
                  <div className="w-full h-full border-2 border-dashed border-slate-800 rounded-lg flex items-center justify-center text-slate-400 bg-slate-900/40">
                    <p className="font-medium text-sm">Query results appear here</p>
                  </div>
                ) : (
                  <div className="w-full h-full overflow-auto p-2 rounded-lg border border-slate-800 bg-slate-900/20">
                    <table className="w-full text-xs text-left border-separate border-spacing-0">
                      <thead className="sticky top-0 bg-slate-950">
                        <tr>
                          {resultColumns.map((c) => (
                            <th key={c} className="px-2 py-1 border-b border-slate-800 text-slate-300">
                              {c}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {resultRows.map((row, idx) => (
                          <tr key={idx} className="odd:bg-slate-950 even:bg-slate-900/30">
                            {resultColumns.map((c) => (
                              <td key={c} className="px-2 py-1 border-b border-slate-900 text-slate-200">
                                {row?.[c] == null ? '' : String(row[c])}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div
                className="w-3 mx-2 cursor-col-resize flex items-center justify-center group"
                onMouseDown={handleResultsDividerMouseDown}
                role="separator"
                aria-orientation="vertical"
                aria-label="Resize results panes"
              >
                <div className="h-10 w-1 rounded-full bg-slate-800 group-hover:bg-indigo-500 transition-colors" />
              </div>

              <div className="flex-1 h-full min-w-0 border-2 border-dashed border-slate-800 rounded-lg flex items-center justify-center text-slate-400 bg-slate-900/40 overflow-auto">
                {executeCount < 3 && answerStatus.state !== 'correct' ? (
                  <p className="font-medium text-sm">
                    {`Expected results unlock after ${Math.max(0, 3 - executeCount)} more attempt(s)`}
                  </p>
                ) : !isExpectedCached ? (
                  <p className="font-medium text-sm">Loading expected results…</p>
                ) : expectedError ? (
                  <div className="w-full h-full p-4 text-xs text-red-300 font-mono whitespace-pre-wrap">
                    {expectedError}
                  </div>
                ) : expectedRows.length === 0 ? (
                  <p className="font-medium text-sm">Expected results will appear here</p>
                ) : (
                  <div className="w-full h-full overflow-auto p-2">
                    <table className="w-full text-xs text-left border-separate border-spacing-0">
                      <thead className="sticky top-0 bg-slate-950">
                        <tr>
                          {expectedColumns.map((c) => (
                            <th key={c} className="px-2 py-1 border-b border-slate-800 text-slate-300">
                              {c}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {expectedRows.map((row, idx) => (
                          <tr key={idx} className="odd:bg-slate-950 even:bg-slate-900/30">
                            {expectedColumns.map((c) => (
                              <td key={c} className="px-2 py-1 border-b border-slate-900 text-slate-200">
                                {row?.[c] == null ? '' : String(row[c])}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
