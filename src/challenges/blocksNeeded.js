function hasWord(sql, word) {
  return new RegExp(`\\b${word}\\b`, 'i').test(sql);
}

function countSelects(sql) {
  return (sql.match(/\bSELECT\b/gi) ?? []).length;
}

export function inferBlocksNeeded(sqlText) {
  const sql = String(sqlText ?? '').trim();
  if (!sql) return [];

  const blocks = new Set();

  // Core skeleton
  blocks.add('sql_select');
  blocks.add('sql_from');
  blocks.add('sql_table_name');

  // Common building blocks used by most queries
  blocks.add('sql_select_item');
  blocks.add('sql_column_name');
  blocks.add('sql_value');
  blocks.add('sql_ops');

  if (hasWord(sql, 'DISTINCT')) blocks.add('sql_distinct');
  if (hasWord(sql, 'WHERE')) blocks.add('sql_where');
  if (hasWord(sql, 'GROUP') && hasWord(sql, 'BY')) blocks.add('sql_group_by');
  if (hasWord(sql, 'HAVING')) blocks.add('sql_having');
  if (hasWord(sql, 'ORDER') && hasWord(sql, 'BY')) blocks.add('sql_order_by');
  if (hasWord(sql, 'LIMIT')) blocks.add('sql_limit');
  if (hasWord(sql, 'OFFSET')) blocks.add('sql_offset');

  if (/\bJOIN\b/i.test(sql)) blocks.add('sql_join');
  if (/\bON\b/i.test(sql)) blocks.add('sql_on');

  if (/\bLIKE\b/i.test(sql)) blocks.add('sql_like');
  if (/\bBETWEEN\b/i.test(sql)) blocks.add('sql_between');
  if (/\bNOT\s+IN\b/i.test(sql) || /\bIN\s*\(/i.test(sql)) blocks.add('sql_in');
  if (/\bEXISTS\b/i.test(sql)) blocks.add('sql_exists');

  const selectCount = countSelects(sql);
  if (selectCount > 1 || /\(\s*SELECT\b/i.test(sql)) blocks.add('sql_subquery');

  if (/\bAS\b/i.test(sql) || /\bFROM\s+\w+\s+\w+\b/i.test(sql) || /\bJOIN\s+\w+\s+\w+\b/i.test(sql)) {
    blocks.add('sql_alias');
  }

  if (/\b(AVG|COUNT|SUM|MIN|MAX)\s*\(/i.test(sql)) blocks.add('sql_agg_func');
  if (/\b(ABS|DATE)\s*\(/i.test(sql)) blocks.add('sql_func_expr');

  if (/[+\-*/]/.test(sql.replace(/'[^']*'|"[^"]*"/g, ''))) blocks.add('sql_math_expr');
  if (/\b(AND|OR|NOT)\b/i.test(sql)) blocks.add('sql_bool_op');
  if (/\b(ASC|DESC)\b/i.test(sql)) blocks.add('sql_sort_dir');
  if (/\bORDER\s+BY\b[\s\S]*,/.test(sql)) blocks.add('sql_order_item');
  if (/\*/.test(sql)) blocks.add('sql_column_star');

  return Array.from(blocks);
}

export function withBlocksNeeded(questions) {
  const list = Array.isArray(questions) ? questions : [];
  return list.map((q) => ({
    ...q,
    blocksNeeded: inferBlocksNeeded(q?.ans),
  }));
}

