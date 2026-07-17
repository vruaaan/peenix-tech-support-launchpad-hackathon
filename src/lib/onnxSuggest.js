import * as ort from 'onnxruntime-web';

let sessionPromise = null;
let tokensPromise = null;

export function getSuggestSession() {
  if (!sessionPromise) {
    sessionPromise = (async () => {
      // The app expects a *single-file* ONNX (no external data .onnx.data) so it can run in onnxruntime-web.
      // Place it at src/models/lstm.onnx (or replace the existing file with your single-file export).
      const url = new URL('../models/lstm.onnx', import.meta.url).toString();

      // Fetch ourselves so we can provide clearer errors than "protobuf parsing failed"
      // when the server returns HTML (404) or a Git LFS pointer file.
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`Failed to load model: ${url} returned ${res.status} ${res.statusText}`);
      }

      const buf = await res.arrayBuffer();
      if (buf.byteLength < 16) {
        throw new Error(`Failed to load model: ${url} is too small (${buf.byteLength} bytes).`);
      }

      const head = new TextDecoder().decode(new Uint8Array(buf, 0, Math.min(64, buf.byteLength)));
      if (head.startsWith('<!DOCTYPE') || head.startsWith('<html') || head.includes('<head')) {
        throw new Error(
          `Failed to load model: ${url} looks like HTML, not an .onnx file. Check the file path and that the file is in public/models/.`,
        );
      }
      if (head.includes('version https://git-lfs.github.com/spec')) {
        throw new Error(
          `Failed to load model: ${url} looks like a Git LFS pointer, not the real .onnx. Download the actual model binary and place it in public/models/.`,
        );
      }

      return ort.InferenceSession.create(buf, { executionProviders: ['wasm'] });
    })();
  }
  return sessionPromise;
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
      if (tokens[0] !== '<PAD>' || tokens[1] !== '<SOS>' || tokens[2] !== '<EOS>') {
        throw new Error('tokens.json must start with ["<PAD>","<SOS>","<EOS>", ...] in that exact order.');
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
  };
}

function pickSingleInput(session) {
  const name = session?.inputNames?.[0];
  const meta = session?.inputMetadata?.[name];
  return { name, meta };
}

function encodeSqlToTrainingTokens(sqlText) {
  const sql = String(sqlText ?? '').trim();
  if (!sql) return [];

  const upper = sql.toUpperCase();
  const tokens = [];

  // Clause keywords (in likely appearance order)
  if (/\bSELECT\b/.test(upper)) tokens.push('SELECT');
  if (/\bDISTINCT\b/.test(upper)) tokens.push('DISTINCT');
  if (/\*/.test(sql)) tokens.push('STAR');
  if (/[A-Za-z_][A-Za-z0-9_]*\s*\(/.test(sql)) tokens.push('AGG_FUNC');
  if (/\bFROM\b/.test(upper)) tokens.push('FROM');
  if (/\bJOIN\b/.test(upper)) tokens.push('JOIN');
  if (/\bON\b/.test(upper)) tokens.push('ON');
  if (/\bWHERE\b/.test(upper)) tokens.push('WHERE');
  if (/\bGROUP\s+BY\b/.test(upper)) tokens.push('GROUP_BY');
  if (/\bHAVING\b/.test(upper)) tokens.push('HAVING');
  if (/\bORDER\s+BY\b/.test(upper)) tokens.push('ORDER_BY');
  if (/\bLIMIT\b/.test(upper)) tokens.push('LIMIT');
  if (/\bOFFSET\b/.test(upper)) tokens.push('OFFSET');

  // Condition-ish
  if (/\bAND\b/.test(upper)) tokens.push('AND');
  if (/\bOR\b/.test(upper)) tokens.push('OR');
  if (/\bLIKE\b/.test(upper)) tokens.push('LIKE');
  if (/\bIN\b/.test(upper)) tokens.push('IN');
  if (/\bIS\s+NULL\b/.test(upper)) tokens.push('IS_NULL');
  if (/\bIS\s+NOT\s+NULL\b/.test(upper)) tokens.push('IS_NOT_NULL');
  if (/[=<>!]=?|<>/.test(sql)) tokens.push('OPERATOR');

  // Ordering
  if (/\bASC\b/.test(upper)) tokens.push('ASC');
  if (/\bDESC\b/.test(upper)) tokens.push('DESC');

  // Basic placeholders to help the model when identifiers/literals exist.
  if (/\bAS\b/.test(upper)) tokens.push('AS');
  if (/[A-Za-z_][A-Za-z0-9_]*\.[A-Za-z_][A-Za-z0-9_]*/.test(sql)) tokens.push('COLUMN');
  if (/\bFROM\s+[A-Za-z_][A-Za-z0-9_]*\b/i.test(sql)) tokens.push('TABLE');
  if (/'[^']*'|\"[^\"]*\"|\b\d+(\.\d+)?\b/.test(sql)) tokens.push('VALUE');

  return tokens;
}

function toInputIdsTensor({ prefixTokens, vocab, maxLen = 64 }) {
  const ids = [vocab.sosId];
  for (const t of prefixTokens) {
    const id = vocab.tokenToId.get(t);
    if (typeof id === 'number') ids.push(id);
  }

  const sliced = ids.length > maxLen ? ids.slice(ids.length - maxLen) : ids;
  const data = BigInt64Array.from(sliced.map((n) => BigInt(n)));
  return new ort.Tensor('int64', data, [1, data.length]);
}

export async function runSuggestInference({ sqlText }) {
  const session = await getSuggestSession();
  const { name: inputName, meta } = pickSingleInput(session);

  if (!inputName) {
    return { ok: false, message: 'Model has no inputs.' };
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
      debug: { inputName, inputMeta: meta, inputNames: session.inputNames, outputNames: session.outputNames },
    };
  }

  const vocab = buildVocab(await getTokens());
  const prefixTokens = encodeSqlToTrainingTokens(sqlText);
  const tensor = toInputIdsTensor({ prefixTokens, vocab, maxLen: 64 });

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
      const base = (time - 1) * vocabSize; // batch 0
      const arr = Array.from({ length: vocabSize }, (_, i) => ({ id: i, v: data[base + i] }));
      arr.sort((a, b) => b.v - a.v);
      for (const it of arr.slice(0, 5)) {
        suggestions.push({ id: it.id, token: vocab.tokens[it.id] ?? String(it.id), score: it.v });
      }
    }
  } catch {
    // ignore
  }

  return {
    ok: true,
    results,
    suggestions,
    debug: { inputName, inputMeta: meta, inputNames: session.inputNames, outputNames: session.outputNames },
  };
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

export function tokenToBlocklyBlockSuggestion(token) {
  switch (token) {
    case '<PAD>':
    case '<SOS>':
    case '<EOS>':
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
    default:
      return null;
  }
}

export function pickFirstMappableSuggestion(suggestions) {
  const list = Array.isArray(suggestions) ? suggestions : [];
  for (const s of list) {
    const tok = s?.token;
    if (!tok) continue;
    const mapped = tokenToBlocklyBlockSuggestion(tok);
    if (mapped) return { token: tok, mapped };
  }
  return null;
}
