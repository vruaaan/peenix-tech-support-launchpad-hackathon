export const BLOCK_TOOLTIPS = {
  sql_select: 'start a query, connect column blocks horizontally then connect FROM block below',
  sql_from: 'link under SELECT, connect table name (or SUBQUERY) horizontally to choose the data source.',
  sql_where:
    'filter rows, connecting a condition (e.g. column + =/LIKE/IN/IS NULL), or combine with AND/OR horizonally',
  sql_group_by: 'group rows by one or more columns, chain columns to make a list.',
  sql_having: 'filter groups after GROUP BY, using aggregate conditions (e.g. COUNT(*) > 1).',
  sql_order_by:
    'order results, pluging in a column list or SORT items (column + ASC/DESC), sorts by ASC by default',
  sql_limit:
    'limit the number of returned rows, optionally plug in an OFFSET block to skip certain number of rows.',
  sql_join:
    'Choose a JOIN type, plug in a table (or SUBQUERY), then chain AS and ON to add alias + join condition.',
  sql_subquery: 'wraps a query inside to generate a table. put a SELECT inside and plug this into FROM/JOIN.',
  sql_distinct:
    'remove duplicates for selected columns, or plug into an aggregate to make COUNT(DISTINCT column).',
  sql_select_item:
    'wrap any column or expression so it can be aliased with AS or chained with another selected item.',
  sql_column_name:
    'block to indicate column, chain another column after make a comma list, or chain a modifier (=, LIKE, IN, IS NULL) to start a condition',
  sql_column_star: 'select all columns; chain another selected item after it when needed',
  sql_table_name:
    'block to indicate table name for FROM/JOIN, optionally chain AS (alias) and then ON (join condition).',
  sql_alias:
    'add an alias (AS name) for a table, subquery, column, or expression. Chain a column after this for another SELECT item, or ON after a JOIN table alias.',
  sql_value: 'literal value for comparisons/LIKE/IN; chain another value after it to make a comma list',
  sql_null_check: 'NULL check modifier (IS NULL / IS NOT NULL) to create conditions',
  sql_ops: 'Operators, plug a VALUE, COLUMN, expression, or SUBQUERY into the socket.',
  sql_like: 'LIKE/NOT LIKE for pattern matching, plug in a VALUE or SUBQUERY',
  sql_between: 'range test, e.g. year BETWEEN 2 AND 4.',
  sql_in: 'membership test against connected values, columns, or a subquery',
  sql_exists: 'test whether a connected subquery returns rows.',
  sql_bool_op:
    'combine two conditions using AND / OR, can be chained with more AND/OR blocks to chain more conditions',
  sql_agg_func:
    'aggregate function like COUNT(col), COUNT(DISTINCT col), or AVG(col). Plug a column or star into the socket.',
  sql_math_expr: 'chain math behind a column/expression. Add another math block or AS behind it when needed.',
  sql_func_expr:
    'single-argument function expression, e.g. ABS(x) or DATE(value). Wrap with ITEM to alias it.',
  sql_sort_dir: 'sort direction modifier (ASC/DESC). Connect to the back of a column block.',
  sql_offset: 'offset to chain horizontally with LIMIT, skippng N rows',
  sql_on: 'join condition for a JOIN (e.g. table1.id = table2.id).',
  sql_order_item: 'one ORDER BY item: plug in a column, then plug in ASC/DESC.',
};

export const BLOCK_LABELS = {
  sql_select: 'SELECT',
  sql_from: 'FROM',
  sql_where: 'WHERE',
  sql_group_by: 'GROUP BY',
  sql_having: 'HAVING',
  sql_order_by: 'ORDER BY',
  sql_limit: 'LIMIT',
  sql_join: 'JOIN',
  sql_subquery: 'SUBQUERY',
  sql_distinct: 'DISTINCT',
  sql_select_item: 'ITEM',
  sql_column_name: 'COLUMN',
  sql_column_star: '*',
  sql_table_name: 'TABLE',
  sql_alias: 'AS',
  sql_value: 'VALUE',
  sql_null_check: 'IS NULL',
  sql_ops: 'OPERATOR',
  sql_like: 'LIKE',
  sql_between: 'BETWEEN',
  sql_in: 'IN',
  sql_exists: 'EXISTS',
  sql_bool_op: 'AND/OR',
  sql_agg_func: 'AGG',
  sql_math_expr: 'MATH',
  sql_func_expr: 'FUNC',
  sql_sort_dir: 'ASC/DESC',
  sql_offset: 'OFFSET',
  sql_on: 'ON',
  sql_order_item: 'ORDER ITEM',
};
