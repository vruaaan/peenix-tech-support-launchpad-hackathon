import { getSavedSuggestMode, SUGGEST_MODES } from './suggestMode';

const MODEL_CONFIG = {
  lstm: {
    label: 'LSTM',
    filename: 'lstm.onnx',
    maxLen: 64,
  },
  transformer: {
    label: 'Transformer',
    filename: 'transformer.onnx',
    maxLen: 64,
    optional: true,
  },
};

const LSTM_CONFIDENCE_MARGIN = 0.1;
const sessionPromises = new Map();
let tokensPromise = null;
let ortPromise = null;

async function getOrt() {
  if (!ortPromise) {
    ortPromise = (async () => {
      const globalOrt = globalThis?.ort;
      if (globalOrt) return globalOrt;

      try {
        // Avoid Vite/Rollup static resolution when `onnxruntime-web` is not installed.
        // This keeps the app running (sans suggestions) rather than failing at startup.
        const importer = new Function('spec', 'return import(spec)');
        return await importer('onnxruntime-web');
      } catch (err) {
        const msg = err?.message ?? String(err);
        throw new Error(
          `onnxruntime-web is not available. Run "npm install" to install dependencies, or bundle it via a global "ort" script.\n\nOriginal error: ${msg}`,
        );
      }
    })();
  }
  return ortPromise;
}

function modelUrl(filename) {
  return new URL(`../models/${filename}`, import.meta.url).toString();
}

export function getSuggestSession(modelName = 'lstm') {
  const config = MODEL_CONFIG[modelName] ?? MODEL_CONFIG.lstm;
  if (!sessionPromises.has(modelName)) {
    sessionPromises.set(modelName, (async () => {
      const ort = await getOrt();
      // The app expects a *single-file* ONNX (no external data .onnx.data) so it can run in onnxruntime-web.
      // Place models in src/models/, e.g. lstm.onnx and transformer.onnx.
      const url = modelUrl(config.filename);
      // Fetch ourselves so we can provide clearer errors than "protobuf parsing failed"
      // when the server returns HTML (404) or a Git LFS pointer file.
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`Failed to load ${config.label} model: ${url} returned ${res.status} ${res.statusText}`);
      }
      const buf = await res.arrayBuffer();
      if (buf.byteLength < 16) {
        throw new Error(`Failed to load ${config.label} model: ${url} is too small (${buf.byteLength} bytes).`);
      }

      const head = new TextDecoder().decode(new Uint8Array(buf, 0, Math.min(64, buf.byteLength)));
      if (head.startsWith('<!DOCTYPE') || head.startsWith('<html') || head.includes('<head')) {
        throw new Error(
          `Failed to load ${config.label} model: ${url} looks like HTML, not an .onnx file. Check the import path and that the file exists at src/models/${config.filename}.`,
        );
      }
      if (head.includes('version https://git-lfs.github.com/spec')) {
        throw new Error(
          `Failed to load ${config.label} model: ${url} looks like a Git LFS pointer, not the real .onnx. Download the actual model binary and place it at src/models/${config.filename}.`,
        );
      }
      return ort.InferenceSession.create(buf, { executionProviders: ['wasm'] });
    })());
  }
  return sessionPromises.get(modelName);
}

async function getTokens() {
  if (!tokensPromise) {
    tokensPromise = (async () => {
      const url = new URL('../models/tokens.json', import.meta.url).toString();
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Failed to load tokens.json: ${res.status} ${res.statusText}`);
      const data = await res.json();
      const list = Array.isArray(data) ? data : Array.isArray(data?.tokens) ? data.tokens : null;
      if (!Array.isArray(list) || list.length < 4) {
        throw new Error('tokens.json must be either an array of tokens or an object like { "tokens": [...] }.');
      }
      const tokens = list.map(String);
      if (
        tokens[0] !== '<PAD>' ||
        tokens[1] !== '<SOS>' ||
        tokens[2] !== '<EOS>' ||
        tokens[3] !== '<CURSOR>'
      ) {
        throw new Error(
          'tokens.json must start with ["<PAD>","<SOS>","<EOS>","<CURSOR>", ...] in that exact order (so <CURSOR> has ID 3).',
        );
      }
      return tokens;
    })();
  }
  return tokensPromise;
}

function buildVocab(tokens) {
  const tokenToId = new Map();
  tokens.forEach((t, i) => tokenToId.set(t, i));
  return {
    tokens,
    tokenToId,
    padId: tokenToId.get('<PAD>') ?? 0,
    sosId: tokenToId.get('<SOS>') ?? 1,
    eosId: tokenToId.get('<EOS>') ?? 2,
    cursorId: tokenToId.get('<CURSOR>') ?? 3,
  };
}

function pickSingleInput(session) {
  const name = session?.inputNames?.[0];
  const meta = session?.inputMetadata?.[name];
  return { name, meta };
}

function tokenPositions(sqlUpper) {
  const entries = [];
  const addAll = (re, token) => {
    const regex = new RegExp(re, 'g');
    let m;
    while ((m = regex.exec(sqlUpper))) {
      entries.push({ token, i: m.index });
    }
  };

  addAll('\\bSELECT\\b', 'SELECT');
  addAll('\\bDISTINCT\\b', 'DISTINCT');
  addAll('\\bFROM\\b', 'FROM');
  addAll('\\bJOIN\\b', 'JOIN');
  addAll('\\bON\\b', 'ON');
  addAll('\\bWHERE\\b', 'WHERE');
  addAll('\\bGROUP\\s+BY\\b', 'GROUP_BY');
  addAll('\\bHAVING\\b', 'HAVING');
  addAll('\\bORDER\\s+BY\\b', 'ORDER_BY');
  addAll('\\bLIMIT\\b', 'LIMIT');
  addAll('\\bOFFSET\\b', 'OFFSET');
  addAll('\\bAND\\b', 'AND');
  addAll('\\bOR\\b', 'OR');
  addAll('\\bLIKE\\b', 'LIKE');
  addAll('\\bIN\\b', 'IN');
  addAll('\\bBETWEEN\\b', 'BETWEEN');
  addAll('\\bEXISTS\\b', 'EXISTS');
  addAll('\\bIS\\s+NULL\\b', 'IS_NULL');
  addAll('\\bIS\\s+NOT\\s+NULL\\b', 'IS_NOT_NULL');

  return entries.sort((a, b) => a.i - b.i).map((e) => e.token);
}

function encodeSqlToTrainingTokens(sqlText) {
  const sql = String(sqlText ?? '');
  const trimmed = sql.trim();
  if (!trimmed) return [];

  const upper = trimmed.toUpperCase();
  const tokens = tokenPositions(upper);

  // Insert <CURSOR> for "obvious missing piece" patterns so the model can do insertion suggestions.
  // This expects tokens.json to assign <CURSOR> ID 3.
  if (!tokens.includes('<CURSOR>')) {
    if (/\bSELECT\b\s*\bFROM\b/.test(upper)) {
      const i = tokens.indexOf('SELECT');
      if (i !== -1) tokens.splice(i + 1, 0, '<CURSOR>');
    } else if (/\bFROM\b\s*(?:$|\bWHERE\b|\bJOIN\b|\bGROUP\b|\bORDER\b|\bLIMIT\b|\bOFFSET\b)/.test(upper)) {
      const i = tokens.indexOf('FROM');
      if (i !== -1) tokens.splice(i + 1, 0, '<CURSOR>');
    } else if (/\bWHERE\b\s*(?:$|\bGROUP\b|\bORDER\b|\bLIMIT\b|\bOFFSET\b)/.test(upper)) {
      const i = tokens.indexOf('WHERE');
      if (i !== -1) tokens.splice(i + 1, 0, '<CURSOR>');
    } else if (/\bON\b\s*(?:$|\bWHERE\b|\bGROUP\b|\bORDER\b|\bLIMIT\b|\bOFFSET\b)/.test(upper)) {
      const i = tokens.indexOf('ON');
      if (i !== -1) tokens.splice(i + 1, 0, '<CURSOR>');
    } else if (/\bGROUP\s+BY\b\s*(?:$|\bHAVING\b|\bORDER\b|\bLIMIT\b|\bOFFSET\b)/.test(upper)) {
      const i = tokens.indexOf('GROUP_BY');
      if (i !== -1) tokens.splice(i + 1, 0, '<CURSOR>');
    } else if (/\bORDER\s+BY\b\s*(?:$|\bLIMIT\b|\bOFFSET\b)/.test(upper)) {
      const i = tokens.indexOf('ORDER_BY');
      if (i !== -1) tokens.splice(i + 1, 0, '<CURSOR>');
    } else if (/\bLIMIT\b\s*(?:$|\bOFFSET\b)/.test(upper)) {
      const i = tokens.indexOf('LIMIT');
      if (i !== -1) tokens.splice(i + 1, 0, '<CURSOR>');
    }
  }

  // If we inserted a cursor, we want the model to predict the token *at the cursor*.
  // That means the prefix we feed should end with <CURSOR> (not with later clauses).
  const cursorIdx = tokens.indexOf('<CURSOR>');
  if (cursorIdx !== -1) {
    return tokens.slice(0, cursorIdx + 1);
  }

  // Non-positional hints (best-effort).
  if (/\*/.test(trimmed)) tokens.push('STAR');
  if (/[A-Za-z_][A-Za-z0-9_]*\s*\(/.test(trimmed)) tokens.push('AGG_FUNC');
  if (/\b(?:ABS|DATE)\s*\(/.test(upper)) tokens.push('ABS_DATE');
  if (/[+\-*/]/.test(trimmed.replace(/'[^']*'|"[^"]*"/g, ''))) tokens.push('MATH_OP');
  if (/[=<>!]=?|<>/.test(trimmed)) tokens.push('OPERATOR');
  if (/\bASC\b/.test(upper)) tokens.push('ASC');
  if (/\bDESC\b/.test(upper)) tokens.push('DESC');
  if (/\bNOT\b/.test(upper)) tokens.push('NOT');
  if (/\bAS\b/.test(upper)) tokens.push('AS');
  if (/\bFROM\s+[A-Za-z_][A-Za-z0-9_]*\b/i.test(trimmed)) tokens.push('TABLE');
  if (/[A-Za-z_][A-Za-z0-9_]*\.[A-Za-z_][A-Za-z0-9_]*/.test(trimmed)) tokens.push('COLUMN');
  if (/'[^']*'|"[^"]*"|\b\d+(\.\d+)?\b/.test(trimmed)) tokens.push('VALUE');

  return tokens;
}

function maxParenDepth(sqlText) {
  let depth = 0;
  let maxDepth = 0;
  for (const ch of String(sqlText ?? '')) {
    if (ch === '(') {
      depth += 1;
      maxDepth = Math.max(maxDepth, depth);
    } else if (ch === ')') {
      depth = Math.max(0, depth - 1);
    }
  }
  return maxDepth;
}

function countMatches(text, re) {
  return String(text ?? '').match(re)?.length ?? 0;
}

export function analyzeSqlComplexity(sqlText, prefixTokens = null) {
  const sql = String(sqlText ?? '');
  const upper = sql.toUpperCase();
  const tokens = Array.isArray(prefixTokens) ? prefixTokens : encodeSqlToTrainingTokens(sql);
  const tokenCount = tokens.length;
  const selectCount = countMatches(upper, /\bSELECT\b/g);
  const subqueryCount = Math.max(0, selectCount - 1);
  const parenDepth = maxParenDepth(sql);
  const joinCount = countMatches(upper, /\bJOIN\b/g);
  const hasDerivedTable = /\b(?:FROM|JOIN)\s*\(\s*SELECT\b/i.test(sql);
  const hasExists = /\bEXISTS\b/i.test(sql);
  const hasNestedAggregateSubquery =
    /\bHAVING\b[\s\S]*\(\s*SELECT[\s\S]*\(\s*SELECT/i.test(upper) ||
    /\b(?:AVG|MAX|MIN|COUNT|SUM)\s*\([^)]*\)\s*[<>=!]+\s*\(\s*SELECT/i.test(upper);
  const reasons = [];

  if (tokenCount > 40) reasons.push(`tokenCount=${tokenCount}`); // sequence longer than 40 
  if (subqueryCount >= 2) reasons.push(`subqueryCount=${subqueryCount}`); // subquery count larger than or equal 2
  if (parenDepth >= 4) reasons.push(`parenDepth=${parenDepth}`); // if paranthesis nested more than or equal 4
  if (joinCount >= 2) reasons.push(`joinCount=${joinCount}`); // if more than or equal to 2 joins
  if (hasDerivedTable) reasons.push('derivedTable'); // if there is a derived table used
  if (hasExists) reasons.push('exists'); // if exists is used
  if (hasNestedAggregateSubquery) reasons.push('nestedAggregateSubquery'); // 

  return {
    tokenCount,
    subqueryCount,
    parenDepth,
    joinCount,
    hasDerivedTable,
    hasExists,
    hasNestedAggregateSubquery,
    reasons,
    route: reasons.length > 0 ? 'transformer' : 'lstm', // CHOOSE THE MODEL HERE
  };
}

function getFixedSequenceLength(session) {
  const inputName = session?.inputNames?.includes('input_ids') ? 'input_ids' : session?.inputNames?.[0];
  const meta = session?.inputMetadata?.[inputName];
  const shape = Array.isArray(meta?.shape) ? meta.shape : [];
  const seq = shape[1];
  return Number.isInteger(seq) && seq > 0 ? seq : null;
}

function toInputIdsTensor({ prefixTokens, vocab, maxLen = 64, fixedLength = null }) {
  const ids = [vocab.sosId];
  for (const t of prefixTokens) {
    const id = vocab.tokenToId.get(t);
    if (typeof id === 'number') ids.push(id);
  }

  const effectiveMaxLen = fixedLength ?? maxLen;
  const sliced = ids.length > effectiveMaxLen ? ids.slice(ids.length - effectiveMaxLen) : ids;
  const actualLength = sliced.length;
  const padded = fixedLength
    ? [...sliced, ...Array.from({ length: Math.max(0, fixedLength - sliced.length) }, () => vocab.padId)]
    : sliced;
  const data = BigInt64Array.from(padded.map((n) => BigInt(n)));
  return {
    data,
    dims: [1, padded.length],
    lastTokenIndex: Math.max(0, actualLength - 1),
  };
}

function softmaxFromLogits(logits) {
  const max = Math.max(...logits);
  const exps = logits.map((v) => Math.exp(v - max));
  const sum = exps.reduce((acc, v) => acc + v, 0);
  return exps.map((v) => v / sum);
}

async function runModelInference({ modelName, prefixTokens, vocab, complexity }) {
  const ort = await getOrt();
  const session = await getSuggestSession(modelName);
  const { name: inputName, meta } = pickSingleInput(session);

  if (!inputName) {
    return { ok: false, message: `${MODEL_CONFIG[modelName]?.label ?? modelName} model has no inputs.` };
  }

  const metaType = String(meta?.type ?? '').toLowerCase();
  const expectsInt64 = metaType === 'int64' || metaType.includes('int64');
  const effectiveInputName =
    session?.inputNames?.includes('input_ids') ? 'input_ids' : inputName;

  // Some onnxruntime-web builds don't fully populate inputMetadata.type; treat missing type as "unknown"
  // and attempt int64 if the model's input name is input_ids.
  if (!expectsInt64 && effectiveInputName !== 'input_ids') {
    return {
      ok: false,
      message: `Model input "${inputName}" expects ${meta?.type ?? 'unknown'}; expected int64 input_ids.`,
      debug: { model: modelName, complexity, inputName, inputMeta: meta, inputNames: session.inputNames, outputNames: session.outputNames },
    };
  }

  const fixedLength = getFixedSequenceLength(session);
  const { data, dims, lastTokenIndex } = toInputIdsTensor({
    prefixTokens,
    vocab,
    maxLen: MODEL_CONFIG[modelName]?.maxLen ?? MODEL_CONFIG.lstm.maxLen,
    fixedLength,
  });
  const tensor = new ort.Tensor('int64', data, dims);

  const results = await session.run({ [effectiveInputName]: tensor });
  const logits = results?.logits ?? results?.[session.outputNames?.[0]];

  // Extract top-5 next-token suggestions (best effort).
  const suggestions = [];
  try {
    const data = logits?.data;
    const dims = logits?.dims;
    if (data && Array.isArray(dims) && dims.length === 3) {
      const vocabSize = dims[2];
      const time = dims[1];
      const outputIndex = Math.min(lastTokenIndex, time - 1);
      const base = outputIndex * vocabSize; // batch 0
      const rowLogits = Array.from({ length: vocabSize }, (_, i) => Number(data[base + i]));
      const probabilities = softmaxFromLogits(rowLogits);
      const arr = probabilities.map((probability, id) => ({
        id,
        token: vocab.tokens[id] ?? String(id),
        probability,
        logit: rowLogits[id],
      }));
      arr.sort((a, b) => b.probability - a.probability);
      for (const it of arr.slice(0, 5)) {
        suggestions.push({ id: it.id, token: it.token, score: it.probability, probability: it.probability, logit: it.logit });
      }
    }
  } catch {
    // ignore
  }

  return {
    ok: true,
    results,
    suggestions,
    debug: { model: modelName, complexity, fixedLength, lastTokenIndex, inputName, inputMeta: meta, inputNames: session.inputNames, outputNames: session.outputNames },
  };
}

function confidenceMargin(suggestions) {
  const first = suggestions?.[0]?.probability;
  const second = suggestions?.[1]?.probability;
  if (typeof first !== 'number' || typeof second !== 'number') return null;
  return first - second;
}

function grammarValiditySummary(suggestions, sqlText, limit = 3) {
  const top = (Array.isArray(suggestions) ? suggestions : []).slice(0, limit);
  const items = top.map((s) => {
    const token = s?.token;
    return {
      token,
      grammarValid: Boolean(token && isGrammarValidSuggestion({ sqlText, token })),
    };
  });

  return {
    inspectedCount: items.length,
    limit,
    items,
    allInvalid: items.length > 0 && items.every((it) => !it.grammarValid),
  };
}

export async function runSuggestInference({ sqlText }) {
  const mode = getSavedSuggestMode();
  const vocab = buildVocab(await getTokens());
  const prefixTokens = encodeSqlToTrainingTokens(sqlText);
  const complexity = analyzeSqlComplexity(sqlText, prefixTokens);

  if (mode === SUGGEST_MODES.lowEffort) {
    const out = await runModelInference({ modelName: 'lstm', prefixTokens, vocab, complexity });
    out.debug = { ...out.debug, preferenceMode: mode, routedModel: 'lstm' };
    return out;
  }

  if (mode === SUGGEST_MODES.highEffort) {
    try {
      const transformerOut = await runModelInference({ modelName: 'transformer', prefixTokens, vocab, complexity });
      transformerOut.debug = { ...transformerOut.debug, preferenceMode: mode, routedModel: 'transformer' };
      return transformerOut;
    } catch (err) {
      const out = await runModelInference({ modelName: 'lstm', prefixTokens, vocab, complexity });
      out.debug = {
        ...out.debug,
        preferenceMode: mode,
        routedModel: 'transformer',
        model: 'lstm',
        fallbackReason: err?.message ?? 'transformer unavailable',
      };
      return out;
    }
  }

  if (complexity.route === 'transformer') {
    try {
      const out = await runModelInference({ modelName: 'transformer', prefixTokens, vocab, complexity });
      out.debug = { ...out.debug, preferenceMode: mode };
      return out;
    } catch (err) {
      const out = await runModelInference({ modelName: 'lstm', prefixTokens, vocab, complexity });
      out.debug = {
        ...out.debug,
        preferenceMode: mode,
        routedModel: 'transformer',
        model: 'lstm',
        fallbackReason: err?.message ?? 'transformer unavailable',
      };
      return out;
    }
  }

  const lstmOut = await runModelInference({ modelName: 'lstm', prefixTokens, vocab, complexity });
  const margin = confidenceMargin(lstmOut.suggestions);
  const confidence = {
    threshold: LSTM_CONFIDENCE_MARGIN,
    margin,
    topProbability: lstmOut.suggestions?.[0]?.probability ?? null,
    secondProbability: lstmOut.suggestions?.[1]?.probability ?? null,
    confident: typeof margin === 'number' ? margin >= LSTM_CONFIDENCE_MARGIN : true,
  };

  if (confidence.confident) {
    lstmOut.debug = { ...lstmOut.debug, preferenceMode: mode, confidence, routedModel: 'lstm' };
    return lstmOut;
  }

  const grammar = grammarValiditySummary(lstmOut.suggestions, sqlText, 3);
  if (!grammar.allInvalid) {
    lstmOut.debug = { ...lstmOut.debug, preferenceMode: mode, confidence, grammar, routedModel: 'lstm' };
    return lstmOut;
  }

  try {
    const transformerOut = await runModelInference({ modelName: 'transformer', prefixTokens, vocab, complexity });
    transformerOut.debug = {
      ...transformerOut.debug,
      preferenceMode: mode,
      confidence,
      grammar,
      routedModel: 'lstm',
      model: 'transformer',
      rerouteReason: `lstmConfidenceMargin=${margin}; lstmTop3GrammarInvalid`,
    };
    return transformerOut;
  } catch (err) {
    lstmOut.debug = {
      ...lstmOut.debug,
      preferenceMode: mode,
      confidence,
      grammar,
      routedModel: 'lstm',
      fallbackReason: `transformer unavailable after low LSTM confidence and invalid LSTM grammar: ${err?.message ?? 'unknown error'}`,
    };
    return lstmOut;
  }
}

export function extractSuggestedBlocklyXml(ortResults) {
  const entries = Object.entries(ortResults ?? {});
  if (entries.length === 0) return null;

  for (const [, tensor] of entries) {
    if (!tensor) continue;
    if (tensor.type === 'string') {
      const first = Array.isArray(tensor.data) ? tensor.data[0] : null;
      if (typeof first === 'string' && first.trim().startsWith('<xml')) {
        return first.trim();
      }
    }
  }

  // Fallback: if any output value is a plain string.
  for (const [, value] of entries) {
    if (typeof value === 'string' && value.trim().startsWith('<xml')) return value.trim();
  }

  return null;
}

export function tokenToBlocklyBlockSuggestion(token) { // converting token to block generated
  switch (token) {
    case '<PAD>':
    case '<SOS>':
    case '<EOS>':
    case '<CURSOR>':
      return null;
    case 'SELECT':
      return { type: 'sql_select' };
    case 'FROM':
      return { type: 'sql_from' };
    case 'WHERE':
      return { type: 'sql_where' };
    case 'GROUP_BY':
      return { type: 'sql_group_by' };
    case 'HAVING':
      return { type: 'sql_having' };
    case 'ORDER_BY':
      return { type: 'sql_order_by' };
    case 'LIMIT':
      return { type: 'sql_limit' };
    case 'JOIN':
      return { type: 'sql_join' };
    case 'ON':
      return { type: 'sql_on' };
    case 'DISTINCT':
      return { type: 'sql_distinct' };
    case 'COLUMN':
      return { type: 'sql_column_name' };
    case 'STAR':
      return { type: 'sql_column_star' };
    case 'TABLE':
      return { type: 'sql_table_name' };
    case 'VALUE':
      return { type: 'sql_value' };
    case 'LIKE':
      return { type: 'sql_like' };
    case 'IN':
      return { type: 'sql_in' };
    case 'BETWEEN':
      return { type: 'sql_between' };
    case 'EXISTS':
      return { type: 'sql_exists' };
    case 'OPERATOR':
      return { type: 'sql_ops' };
    case 'ASC':
      return { type: 'sql_sort_dir', fields: { DIR: 'ASC' } };
    case 'DESC':
      return { type: 'sql_sort_dir', fields: { DIR: 'DESC' } };
    case 'AND':
      return { type: 'sql_bool_op', fields: { OP: 'AND' } };
    case 'OR':
      return { type: 'sql_bool_op', fields: { OP: 'OR' } };
    case 'IS_NULL':
      return { type: 'sql_null_check', fields: { NULL_CHECK: 'NULL' } };
    case 'IS_NOT_NULL':
      return { type: 'sql_null_check', fields: { NULL_CHECK: 'NOT NULL' } };
    case 'OFFSET':
      return { type: 'sql_offset' };
    case 'AGG_FUNC':
      return { type: 'sql_agg_func' };
    case 'AS':
      return { type: 'sql_alias' };
    case 'SELECT_ITEM':
      return { type: 'sql_select_item' };
    case 'MATH_OP':
      return { type: 'sql_math_expr' };
    case 'ABS_DATE':
      return { type: 'sql_func_expr' };
    default:
      return null;
  }
}

const CLAUSE_ORDER = ['SELECT', 'FROM', 'JOIN', 'WHERE', 'GROUP_BY', 'HAVING', 'ORDER_BY', 'LIMIT', 'OFFSET'];
const REPEATABLE_CLAUSES = new Set(['JOIN']);

function clauseIndex(token) {
  const idx = CLAUSE_ORDER.indexOf(token);
  return idx === -1 ? null : idx;
}

function lastClauseToken(tokens) {
  for (let i = tokens.length - 1; i >= 0; i--) {
    if (clauseIndex(tokens[i]) !== null) return tokens[i];
  }
  return null;
}

function lastGrammarContextToken(tokens) {
  for (let i = tokens.length - 1; i >= 0; i--) {
    if (tokens[i] === 'ON' || clauseIndex(tokens[i]) !== null) return tokens[i];
  }
  return null;
}

function hasClause(tokens, token) {
  return tokens.includes(token);
}

function hasTextAfterClause(sqlUpper, clausePattern) {
  const match = clausePattern.exec(sqlUpper);
  if (!match) return false;
  const rest = sqlUpper.slice(match.index + match[0].length);
  return !/^\s*(?:$|\bJOIN\b|\bWHERE\b|\bGROUP\s+BY\b|\bHAVING\b|\bORDER\s+BY\b|\bLIMIT\b|\bOFFSET\b)/.test(rest);
}

function clauseHasBody(sqlUpper, token) {
  switch (token) {
    case 'SELECT':
      return hasTextAfterClause(sqlUpper, /\bSELECT\b/);
    case 'FROM':
      return hasTextAfterClause(sqlUpper, /\bFROM\b/);
    case 'JOIN':
      return hasTextAfterClause(sqlUpper, /\bJOIN\b/);
    case 'WHERE':
      return hasTextAfterClause(sqlUpper, /\bWHERE\b/);
    case 'GROUP_BY':
      return hasTextAfterClause(sqlUpper, /\bGROUP\s+BY\b/);
    case 'HAVING':
      return hasTextAfterClause(sqlUpper, /\bHAVING\b/);
    case 'ORDER_BY':
      return hasTextAfterClause(sqlUpper, /\bORDER\s+BY\b/);
    case 'LIMIT':
      return hasTextAfterClause(sqlUpper, /\bLIMIT\b/);
    default:
      return false;
  }
}

function isClauseTokenGrammarValid({ token, tokens, sqlUpper }) {
  if (token === 'SELECT') return tokens.length === 0;
  if (!hasClause(tokens, 'SELECT')) return token === 'SELECT';
  if (token !== 'FROM' && !hasClause(tokens, 'FROM')) return false;
  if (hasClause(tokens, token) && !REPEATABLE_CLAUSES.has(token)) return false;
  if (token === 'ON') return hasClause(tokens, 'JOIN') && lastClauseToken(tokens) === 'JOIN';

  const prev = lastClauseToken(tokens);
  const prevIdx = clauseIndex(prev);
  const nextIdx = clauseIndex(token);
  if (nextIdx === null) return false;
  if (prevIdx !== null && nextIdx < prevIdx) return false;

  if (token === 'HAVING' && !hasClause(tokens, 'GROUP_BY')) return false;
  if (token === 'OFFSET' && !hasClause(tokens, 'LIMIT')) return false;
  if (token === 'JOIN' && !clauseHasBody(sqlUpper, 'FROM')) return false;
  return true;
}

function isExpressionTokenGrammarValid({ token, tokens, sqlUpper }) {
  const currentClause = lastGrammarContextToken(tokens);
  const selectReady = hasClause(tokens, 'SELECT');
  const fromReady = hasClause(tokens, 'FROM');
  const inSelectList = currentClause === 'SELECT' || (selectReady && !fromReady);
  const inTableSlot = currentClause === 'FROM' || currentClause === 'JOIN';
  const inConditionSlot = currentClause === 'WHERE' || currentClause === 'HAVING' || currentClause === 'ON';
  const inOrderSlot = currentClause === 'ORDER_BY';

  switch (token) {
    case 'COLUMN':
      return inSelectList || inConditionSlot || inOrderSlot || currentClause === 'GROUP_BY';
    case 'STAR':
    case 'DISTINCT':
    case 'AGG_FUNC':
    case 'SELECT_ITEM':
    case 'ABS_DATE':
      return inSelectList || inConditionSlot || currentClause === 'HAVING';
    case 'TABLE':
      return inTableSlot && !clauseHasBody(sqlUpper, currentClause);
    case 'VALUE':
      return inConditionSlot || /\b(?:=|!=|>=|<=|>|<|LIKE|NOT\s+LIKE|IN|NOT\s+IN)\s*$/i.test(sqlUpper);
    case 'OPERATOR':
    case 'LIKE':
    case 'IN':
    case 'BETWEEN':
    case 'IS_NULL':
    case 'IS_NOT_NULL':
      return inConditionSlot && /[A-Z_][A-Z0-9_.]*\s*$/i.test(sqlUpper);
    case 'AND':
    case 'OR':
      return inConditionSlot && clauseHasBody(sqlUpper, currentClause);
    case 'ASC':
    case 'DESC':
      return inOrderSlot && clauseHasBody(sqlUpper, 'ORDER_BY');
    case 'OFFSET':
      return currentClause === 'LIMIT' && clauseHasBody(sqlUpper, 'LIMIT') && !hasClause(tokens, 'OFFSET');
    case 'AS':
      return inSelectList || inTableSlot;
    case 'MATH_OP':
      return inSelectList || inConditionSlot;
    case 'EXISTS':
      return inConditionSlot;
    default:
      return false;
  }
}

export function isGrammarValidSuggestion({ sqlText, token }) {
  const mapped = tokenToBlocklyBlockSuggestion(token);
  if (!mapped) return false;

  const sqlUpper = String(sqlText ?? '').trim().toUpperCase();
  const tokens = encodeSqlToTrainingTokens(sqlText).filter((t) => t !== '<CURSOR>');
  if (!sqlUpper) return token === 'SELECT';
  if (clauseIndex(token) !== null || token === 'ON') {
    return isClauseTokenGrammarValid({ token, tokens, sqlUpper });
  }
  return isExpressionTokenGrammarValid({ token, tokens, sqlUpper });
}

export function pickFirstMappableSuggestion(suggestions, options = {}) {
  const list = Array.isArray(suggestions) ? suggestions : [];
  for (const s of list) {
    const tok = s?.token;
    if (!tok) continue;
    if (options.sqlText != null && !isGrammarValidSuggestion({ sqlText: options.sqlText, token: tok })) {
      continue;
    }
    const mapped = tokenToBlocklyBlockSuggestion(tok);
    if (mapped) return { token: tok, mapped };
  }
  return null;
}
