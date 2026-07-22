import * as Blockly from 'blockly/core';

// 1. Initialize custom SQL Generator
export const sqlGenerator = new Blockly.Generator('SQL');

sqlGenerator.ORDER_ATOMIC = 0;
sqlGenerator.ORDER_NONE = 0;

// Parameter collection for safe (non-interpolated) value substitution.
// Reset before every code generation pass — see generateParameterizedSQL below.
sqlGenerator.params = [];

// Adds a value to the params array and returns a DuckDB placeholder ("?").
sqlGenerator.addParam = function(value) {
  sqlGenerator.params.push(value);
  return '?';
};

function formatParamForSqlDisplay(value) {
  if (value == null) return 'NULL';
  const v = String(value);
  if (/^-?\d+(\.\d+)?$/.test(v)) return v;
  if (/^'.*'$/.test(v) || /^".*"$/.test(v)) return v;
  return `'${v.replaceAll("'", "''")}'`;
}

// Preview-only helper: replaces each "?" placeholder with a formatted literal.
// Do NOT execute this SQL; it is only for displaying to the user.
export function formatSqlForDisplay(sql, params) {
  let index = 0;
  return String(sql).replace(/\?/g, () => formatParamForSqlDisplay(params?.[index++]));
}

function hasOutputCheck(block, check) {
  return (block?.outputConnection?.getCheck?.() || []).includes(check);
}

function appendSqlList(block, inputName, headCode) {
  const nextBlock = block.getInputTargetBlock(inputName);
  const nextCode = sqlGenerator.valueToCode(block, inputName, sqlGenerator.ORDER_ATOMIC) || '';
  if (!nextBlock) return headCode;
  if (nextBlock.type === 'sql_math_expr') {
    return buildMathChain(headCode, nextBlock);
  }
  return hasOutputCheck(nextBlock, 'Modifier')
    ? `${headCode} ${nextCode}`.trim()
    : `${headCode}, ${nextCode}`.trim();
}

function buildMathChain(leftSql, mathBlock) {
  const op = mathBlock.getFieldValue('OP');
  const operand = sqlGenerator.valueToCode(mathBlock, 'RIGHT', sqlGenerator.ORDER_ATOMIC) || '';
  const expr = `(${leftSql} ${op} ${operand})`;
  const nextBlock = mathBlock.getInputTargetBlock('NEXT');

  if (!nextBlock) return expr;
  if (nextBlock.type === 'sql_math_expr') {
    return buildMathChain(expr, nextBlock);
  }

  const nextCode = sqlGenerator.valueToCode(mathBlock, 'NEXT', sqlGenerator.ORDER_ATOMIC) || '';
  return `${expr} ${nextCode}`.trim();
}

function normalizeParamInput(value) {
  const text = String(value ?? '').trim();
  if (
    (text.startsWith("'") && text.endsWith("'")) ||
    (text.startsWith('"') && text.endsWith('"'))
  ) {
    return text.slice(1, -1);
  }
  return text;
}

// 2. Define Visual Blocks

// VERTICAL BLOCKS---------------------------

//SELECT
Blockly.Blocks['sql_select'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("SELECT");
    this.appendValueInput("COLUMNS") // socket for COL block
        .setCheck("Column");
    // Only allow a SELECT to be placed "inside" a SUBQUERY statement input.
    // Top-level SELECTs can remain unconnected above.
    this.setPreviousStatement(true, ["SUBQUERY", "SELECT"]);
    this.setNextStatement(true, ["FROM"]);   // only FROM may follow
    this.setTooltip('start a query, connect column blocks horizontally then connect FROM block below');
    this.setColour(230);
  }
};

sqlGenerator.forBlock['sql_select'] = function(block) {
  const columns = sqlGenerator.valueToCode(block, 'COLUMNS', sqlGenerator.ORDER_ATOMIC) || '';
  return columns ? `SELECT ${columns} ` : 'SELECT ';
};

//FROM 
Blockly.Blocks['sql_from'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("FROM");
    this.appendValueInput("TABLE")// socket for TABLE block
        .setCheck("Table");
    this.setPreviousStatement(true, "FROM"); // can previous can only be FROM
    this.setNextStatement(true, ["JOIN", "WHERE", "GROUPBY", "HAVING", "ORDERBY", "LIMIT"]); // vertical socket accommodates all JOIN, WHERE, GROUP BY, HAVING, ORDERBY, LIMIT
    this.setTooltip('link under SELECT, connect table name (or SUBQUERY) horizontally to choose the data source.');
    this.setColour(120);
  }
};

sqlGenerator.forBlock['sql_from'] = function(block) {
  const table = sqlGenerator.valueToCode(block, 'TABLE', sqlGenerator.ORDER_ATOMIC) || '';
  return table ? `FROM ${table} ` : 'FROM ';
};

//WHERE Block
Blockly.Blocks['sql_where'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("WHERE");
    this.appendValueInput("CONDITION")
        .setCheck(["Column", "Condition"]);   // widened to accept a column or a condition
    this.setPreviousStatement(true, "WHERE");
    this.setNextStatement(true, ["GROUPBY", "HAVING", "ORDERBY", "LIMIT"]);
    this.setTooltip('filter rows, connecting a condition (e.g. column + =/LIKE/IN/IS NULL), or combine with AND/OR horizonally');
    this.setColour(290);
  }
};

sqlGenerator.forBlock['sql_where'] = function(block) {
  const condition = sqlGenerator.valueToCode(block, 'CONDITION', sqlGenerator.ORDER_ATOMIC) || '';
  return condition ? `WHERE ${condition} ` : 'WHERE ';
};

//GROUP BY Block
Blockly.Blocks['sql_group_by'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("GROUP BY");
    this.appendValueInput("COLUMNS")
        .setCheck("Column");
    this.setPreviousStatement(true, "GROUPBY");
    this.setNextStatement(true, ["HAVING", "ORDERBY", "LIMIT"]);
    this.setTooltip('group rows by one or more columns, chain columns to make a list.');
    this.setColour(65);
  }
};

sqlGenerator.forBlock['sql_group_by'] = function(block) {
  const columns = sqlGenerator.valueToCode(block, 'COLUMNS', sqlGenerator.ORDER_ATOMIC) || '';
  return columns ? `GROUP BY ${columns} ` : 'GROUP BY ';
};

//HAVING Block
Blockly.Blocks['sql_having'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("HAVING");
    this.appendValueInput("CONDITION")
        .setCheck(["Column", "Condition"]);
    this.setPreviousStatement(true, "HAVING");
    this.setNextStatement(true, ["ORDERBY", "LIMIT"]);
    this.setTooltip('filter groups after GROUP BY, using aggregate conditions (e.g. COUNT(*) > 1).');
    this.setColour(75);
  }
};

sqlGenerator.forBlock['sql_having'] = function(block) {
  const condition = sqlGenerator.valueToCode(block, 'CONDITION', sqlGenerator.ORDER_ATOMIC) || '';
  return condition ? `HAVING ${condition} ` : 'HAVING ';
};

//ORDER BY Block
Blockly.Blocks['sql_order_by'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("ORDER BY");
    this.appendValueInput("COLUMNS")
        .setCheck("Column");
    this.setPreviousStatement(true, "ORDERBY");
    this.setNextStatement(true, ["LIMIT"]);
    this.setTooltip('order results, pluging in a column list or SORT items (column + ASC/DESC), sorts by ASC by default');
    this.setColour(20);
  }
};

sqlGenerator.forBlock['sql_order_by'] = function(block) {
  const columns = sqlGenerator.valueToCode(block, 'COLUMNS', sqlGenerator.ORDER_ATOMIC) || '';
  return columns ? `ORDER BY ${columns} ` : 'ORDER BY ';
};

//LIMIT Block
Blockly.Blocks['sql_limit'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("LIMIT")
        .appendField(new Blockly.FieldNumber(10, 0, Infinity, 1), "LIMIT");
    this.appendValueInput("OFFSET")
        .setCheck("Offset")
        .appendField(" ");
    this.setTooltip('limit the number of returned rows, optionally plug in an OFFSET block to skip certain number of rows.');
    this.setPreviousStatement(true, "LIMIT");   // already had no next — stays terminal
    this.setColour(0);
  }
};
sqlGenerator.forBlock['sql_limit'] = function(block) {
  const limit = Number(block.getFieldValue('LIMIT'));
  const offset = sqlGenerator.valueToCode(block, 'OFFSET', sqlGenerator.ORDER_ATOMIC) || '';
  const offsetSql = offset ? ` ${offset}` : '';
  return `LIMIT ${limit}${offsetSql} `;
};

//JOIN Block
Blockly.Blocks['sql_join'] = {
  init: function() {
    this.appendDummyInput()
        .appendField(new Blockly.FieldDropdown([
          ["JOIN", "JOIN"],
          ["LEFT JOIN", "LEFT JOIN"],
          ["RIGHT JOIN", "RIGHT JOIN"],
          ["FULL JOIN", "FULL JOIN"],
          ["CROSS JOIN", "CROSS JOIN"]
        ]), "JOIN_TYPE");
    this.appendValueInput("TABLE")
        .setCheck("Table");
    this.setPreviousStatement(true, "JOIN");
    this.setNextStatement(true, ["JOIN", "WHERE", "GROUPBY", "HAVING", "ORDERBY", "LIMIT"]);
    this.setTooltip('Choose a JOIN type, plug in a table (or SUBQUERY), then chain AS and ON to add alias + join condition.');
    this.setColour(140);
  }
};

sqlGenerator.forBlock['sql_join'] = function(block) {
  const joinType = block.getFieldValue('JOIN_TYPE') || 'JOIN';
  const table = sqlGenerator.valueToCode(block, 'TABLE', sqlGenerator.ORDER_ATOMIC) || '';
  return table ? `${joinType} ${table} ` : `${joinType} `;
};



// HORIZONTAL BLOCKS---------------------------

// ( <query> ) [AS alias] - outputs a Table so it can plug into FROM/JOIN
Blockly.Blocks['sql_subquery'] = {
  init: function() {
    this.appendDummyInput().appendField('SUBQUERY');
    // Only allow a SELECT to start inside the subquery body.
    this.appendStatementInput('QUERY').setCheck("SUBQUERY");
    this.appendValueInput('ALIAS').setCheck('Alias').appendField(' ');
    this.setOutput(true, 'Table');
    this.setTooltip('wraps a query inside to generate a table. put a SELECT inside and plug this into FROM/JOIN.');
    this.setColour(120);
  },
};

sqlGenerator.forBlock['sql_subquery'] = function(block) {
  const raw = sqlGenerator.statementToCode(block, 'QUERY') || '';
  const inner = raw.replace(/\s+/g, ' ').trim().replace(/;$/, '');
  const alias = sqlGenerator.valueToCode(block, 'ALIAS', sqlGenerator.ORDER_ATOMIC) || '';
  const aliasSql = alias ? ` ${alias}` : '';
  return [`(${inner})${aliasSql}`.trim(), sqlGenerator.ORDER_ATOMIC];
};

// DISTINCT
Blockly.Blocks['sql_distinct'] = {
  init: function() {
    this.appendValueInput("NEXT")
        .setCheck("Column")
        .appendField("DISTINCT");
    this.setOutput(true, "Column");
    this.setTooltip('remove duplicates for selected columns, or plug into an aggregate to make COUNT(DISTINCT column).');
    this.setColour(230);
  }
};

sqlGenerator.forBlock['sql_distinct'] = function(block) {
  const next = sqlGenerator.valueToCode(block, 'NEXT', sqlGenerator.ORDER_ATOMIC) || '';
  return [next ? `DISTINCT ${next}`.trim() : 'DISTINCT', sqlGenerator.ORDER_ATOMIC];
};

// SELECT item wrapper: lets any column/expression chain AS or another SELECT item.
Blockly.Blocks['sql_select_item'] = {
  init: function() {
    this.appendValueInput("ITEM")
        .setCheck("Column")
        .appendField("util");
    this.appendValueInput("NEXT")
        .setCheck(["Column", "Modifier"])
        .appendField(" ");
    this.setOutput(true, "Column");
    this.setTooltip('wrap any column or expression so it can be aliased with AS or chained with another selected item.');
    this.setColour(230);
  }
};

sqlGenerator.forBlock['sql_select_item'] = function(block) {
  const item = sqlGenerator.valueToCode(block, 'ITEM', sqlGenerator.ORDER_ATOMIC) || '';
  return [appendSqlList(block, 'NEXT', item), sqlGenerator.ORDER_ATOMIC];
};

// <COL>
Blockly.Blocks['sql_column_name'] = {
  init: function() {
    this.appendValueInput("NEXT")
        .setCheck(["Column", "Modifier"])   // accepts either type
        .appendField(new Blockly.FieldTextInput("column_name"), "NAME");
    this.setOutput(true, "Column");
    this.setColour(230);
    this.setTooltip('block to indicate column, chain another column after make a comma list, or chain a modifier (=, LIKE, IN, IS NULL) to start a condition');
  }
};

sqlGenerator.forBlock['sql_column_name'] = function(block) {
  const name = block.getFieldValue('NAME');
  return [appendSqlList(block, 'NEXT', name), sqlGenerator.ORDER_ATOMIC];
};

// (*)
Blockly.Blocks['sql_column_star'] = {
  init: function() {
    this.appendValueInput("NEXT")
        .setCheck(["Column", "Modifier"])
        .appendField("*");
    this.setOutput(true, "Column");
    this.setTooltip('select all columns; chain another selected item after it when needed');
    this.setColour(230);
  }
};
sqlGenerator.forBlock['sql_column_star'] = function(block) {
  return [appendSqlList(block, 'NEXT', '*'), sqlGenerator.ORDER_ATOMIC];
};

// <TABLE> 
Blockly.Blocks['sql_table_name'] = {
  init: function() {
    this.appendValueInput("NEXT")
        .setCheck(["Alias", "On"])
        .appendField(new Blockly.FieldTextInput("table_name"), "NAME");
    this.setOutput(true, "Table");
    this.setTooltip('block to indicate table name for FROM/JOIN, optionally chain AS (alias) and then ON (join condition).');
    this.setColour(120);
  }
};

sqlGenerator.forBlock['sql_table_name'] = function(block) {
  const name = block.getFieldValue('NAME');
  const nextCode = sqlGenerator.valueToCode(block, 'NEXT', sqlGenerator.ORDER_ATOMIC) || '';
  return [`${name} ${nextCode}`.trim(), sqlGenerator.ORDER_ATOMIC];
};
// AS <alias>
Blockly.Blocks['sql_alias'] = {
  init: function() {
    this.appendValueInput("NEXT")
        .setCheck(["Column", "On"])
        .appendField("AS")
        .appendField(new Blockly.FieldTextInput("t"), "ALIAS");
    this.setOutput(true, ["Alias", "Modifier"]);
    this.setTooltip('add an alias (AS name) for a table, subquery, column, or expression. Chain a column after this for another SELECT item, or ON after a JOIN table alias.');
    this.setColour(160);
  }
};

sqlGenerator.forBlock['sql_alias'] = function(block) {
  const alias = block.getFieldValue('ALIAS');
  const nextBlock = block.getInputTargetBlock('NEXT');
  const nextCode = sqlGenerator.valueToCode(block, 'NEXT', sqlGenerator.ORDER_ATOMIC) || '';
  if (!nextBlock) return [`AS ${alias}`, sqlGenerator.ORDER_ATOMIC];
  return hasOutputCheck(nextBlock, 'On')
    ? [`AS ${alias} ${nextCode}`.trim(), sqlGenerator.ORDER_ATOMIC]
    : [`AS ${alias}, ${nextCode}`.trim(), sqlGenerator.ORDER_ATOMIC];
};

// <VALUE> — parameterized literal for comparisons/LIKE/etc.
Blockly.Blocks['sql_value'] = {
  init: function() {
    this.appendValueInput('NEXT')
      .setCheck('Value')
      .appendField(new Blockly.FieldTextInput('value'), 'VALUE');
    this.setOutput(true, 'Value');
    this.setTooltip('literal value for comparisons/LIKE/IN; chain another value after it to make a comma list');
    this.setColour(160);
  },
};

sqlGenerator.forBlock['sql_value'] = function(block) {
  const value = normalizeParamInput(block.getFieldValue('VALUE'));
  const placeholder = sqlGenerator.addParam(value);
  const next = sqlGenerator.valueToCode(block, 'NEXT', sqlGenerator.ORDER_ATOMIC) || '';
  return [next ? `${placeholder}, ${next}` : placeholder, sqlGenerator.ORDER_ATOMIC];
};

// IS NULL/NOT NULL - condition
Blockly.Blocks['sql_null_check'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("IS")
        .appendField(new Blockly.FieldDropdown([
            ["NULL","NULL"],
            ["NOT NULL","NOT NULL"]
        ]), "NULL_CHECK");
    this.setOutput(true, "Modifier");
    this.setTooltip('NULL check modifier (IS NULL / IS NOT NULL) to create conditions');
    this.setColour(120);
  }
};

sqlGenerator.forBlock['sql_null_check'] = function(block) {
  const check = block.getFieldValue('NULL_CHECK');
  return [`IS ${check}`, sqlGenerator.ORDER_ATOMIC];
};

// <OPERATOR> <value> —  Modifier
Blockly.Blocks['sql_ops'] = {
  init: function() {
    this.appendDummyInput().appendField(
      new Blockly.FieldDropdown([
        ['=', '='],
        ['!=', '!='],
        ['>=', '>='],
        ['<=', '<='],
        ['>', '>'],
        ['<', '<'],
      ]),
      'OPERATOR'
    );
    // Accept literal values, columns/expressions, and scalar subqueries.
    this.appendValueInput('RIGHT').setCheck(['Value', 'Column', 'Table']).appendField(' ');
    this.setOutput(true, "Modifier");
    this.setTooltip('Operators, plug a VALUE, COLUMN, expression, or SUBQUERY into the socket.');
    this.setColour(120);
  }
};
sqlGenerator.forBlock['sql_ops'] = function(block) {
  const operator = block.getFieldValue('OPERATOR');
  const right = sqlGenerator.valueToCode(block, 'RIGHT', sqlGenerator.ORDER_ATOMIC) || '';
  return [right ? `${operator} ${right}`.trim() : `${operator}`, sqlGenerator.ORDER_ATOMIC];
};

// <LIKE/NOT LIKE> <PATTERN> - e.g. LIKE '%john%'
Blockly.Blocks['sql_like'] = {
  init: function() {
    this.appendDummyInput().appendField(
      new Blockly.FieldDropdown([
        ['LIKE', 'LIKE'],
        ['NOT LIKE', 'NOT LIKE'],
      ]),
      'LIKE_OP'
    );
    // Accept either a literal value (parameterized) or a subquery block (currently outputs "Table").
    this.appendValueInput('PATTERN').setCheck(['Value', 'Table']).appendField(' ');
    this.setOutput(true, "Modifier");
    this.setTooltip("LIKE/NOT LIKE for pattern matching, plug in a VALUE or SUBQUERY");
    this.setColour(120);
  }
};

sqlGenerator.forBlock['sql_like'] = function(block) {
  const op = block.getFieldValue('LIKE_OP');
  const pattern = sqlGenerator.valueToCode(block, 'PATTERN', sqlGenerator.ORDER_ATOMIC) || '';
  return [pattern ? `${op} ${pattern}`.trim() : `${op}`, sqlGenerator.ORDER_ATOMIC];
};

// BETWEEN low AND high
Blockly.Blocks['sql_between'] = {
  init: function() {
    this.appendDummyInput()
        .appendField('BETWEEN')
        .appendField(new Blockly.FieldTextInput('low'), 'LOW')
        .appendField('AND')
        .appendField(new Blockly.FieldTextInput('high'), 'HIGH');
    this.setInputsInline(false);
    this.setOutput(true, 'Modifier');
    this.setTooltip('range test, e.g. year BETWEEN 2 AND 4.');
    this.setColour(120);
  }
};

sqlGenerator.forBlock['sql_between'] = function(block) {
  const low = sqlGenerator.addParam(normalizeParamInput(block.getFieldValue('LOW')));
  const high = sqlGenerator.addParam(normalizeParamInput(block.getFieldValue('HIGH')));
  return [`BETWEEN ${low} AND ${high}`.trim(), sqlGenerator.ORDER_ATOMIC];
};

// IN/NOT IN (<list or subquery>)
Blockly.Blocks['sql_in'] = {
  init: function() {
    this.appendValueInput('ITEMS')
        .setCheck(['Column', 'Value', 'Table'])
        .appendField(new Blockly.FieldDropdown([
          ['IN', 'IN'],
          ['NOT IN', 'NOT IN'],
        ]), 'IN_OP');
    this.setOutput(true, "Modifier");
    this.setTooltip("membership test against connected values, columns, or a subquery");
    this.setColour(120);
  }
};

sqlGenerator.forBlock['sql_in'] = function(block) {
  const op = block.getFieldValue('IN_OP') || 'IN';
  const itemsBlock = block.getInputTargetBlock('ITEMS');
  const items = sqlGenerator.valueToCode(block, 'ITEMS', sqlGenerator.ORDER_ATOMIC) || '';
  if (!items) return [op, sqlGenerator.ORDER_ATOMIC];
  if (hasOutputCheck(itemsBlock, 'Table')) return [`${op} ${items}`, sqlGenerator.ORDER_ATOMIC];
  return [`${op} (${items})`, sqlGenerator.ORDER_ATOMIC];
};

// EXISTS/NOT EXISTS (<subquery>)
Blockly.Blocks['sql_exists'] = {
  init: function() {
    this.appendValueInput('SUBQUERY')
        .setCheck('Table')
        .appendField(new Blockly.FieldDropdown([
          ['EXISTS', 'EXISTS'],
          ['NOT EXISTS', 'NOT EXISTS'],
        ]), 'EXISTS_OP');
    this.setOutput(true, 'Condition');
    this.setTooltip('test whether a connected subquery returns rows.');
    this.setColour(290);
  }
};

sqlGenerator.forBlock['sql_exists'] = function(block) {
  const op = block.getFieldValue('EXISTS_OP') || 'EXISTS';
  const subquery = sqlGenerator.valueToCode(block, 'SUBQUERY', sqlGenerator.ORDER_ATOMIC) || '';
  return [`${op} ${subquery}`.trim(), sqlGenerator.ORDER_ATOMIC];
};

// AND/OR chaining wrapper: <cond> (AND|OR) <cond>
Blockly.Blocks['sql_bool_op'] = {
  init: function() {
    this.appendValueInput("LEFT")
        .setCheck(["Column", "Condition"]);
    this.appendValueInput("RIGHT")
        .setCheck(["Column", "Condition"])
        .appendField(new Blockly.FieldDropdown([
          ["AND", "AND"],
          ["OR", "OR"],
        ]), "OP");
    this.setInputsInline(false);
    this.setOutput(true, "Condition");
    this.setTooltip('combine two conditions using AND / OR, can be chained with more AND/OR blocks to chain more conditions');
    this.setColour(290);
  }
};

sqlGenerator.forBlock['sql_bool_op'] = function(block) {
  const left = sqlGenerator.valueToCode(block, 'LEFT', sqlGenerator.ORDER_ATOMIC) || '';
  const right = sqlGenerator.valueToCode(block, 'RIGHT', sqlGenerator.ORDER_ATOMIC) || '';
  const op = block.getFieldValue('OP');
  return [`${left} ${op} ${right}`.trim(), sqlGenerator.ORDER_ATOMIC];
};

// AGG_FUNC(column|*)
Blockly.Blocks['sql_agg_func'] = {
  init: function() {
    this.appendValueInput("ARG")
        .setCheck("Column")
        .appendField(new Blockly.FieldDropdown([
          ["COUNT", "COUNT"],
          ["SUM", "SUM"],
          ["AVG", "AVG"],
          ["MIN", "MIN"],
          ["MAX", "MAX"]
        ]), "FUNC");
    this.setInputsInline(false);
    this.setOutput(true, "Column");
    this.setTooltip('aggregate function like COUNT(col), COUNT(DISTINCT col), or AVG(col). Plug a column or star into the socket.');
    this.setColour(230);
  }
};

sqlGenerator.forBlock['sql_agg_func'] = function(block) {
  const func = block.getFieldValue('FUNC');
  const arg = sqlGenerator.valueToCode(block, 'ARG', sqlGenerator.ORDER_ATOMIC) || '';
  const head = arg ? `${func}(${arg})` : `${func}()`;
  return [head, sqlGenerator.ORDER_ATOMIC];
};

// Chainable math operator: <previous expression> OP <connected operand>.
Blockly.Blocks['sql_math_expr'] = {
  init: function() {
    this.appendValueInput('RIGHT')
        .setCheck(['Column', 'Value'])
        .appendField(new Blockly.FieldDropdown([
          ['+', '+'],
          ['-', '-'],
          ['*', '*'],
          ['/', '/'],
        ]), 'OP');
    this.appendValueInput('NEXT')
        .setCheck('Modifier')
        .appendField(' ');
    this.setInputsInline(false);
    this.setOutput(true, 'Modifier');
    this.setTooltip('chain math behind a column/expression. Add another math block or AS behind it when needed.');
    this.setColour(230);
  }
};

sqlGenerator.forBlock['sql_math_expr'] = function(block) {
  const op = block.getFieldValue('OP');
  const operand = sqlGenerator.valueToCode(block, 'RIGHT', sqlGenerator.ORDER_ATOMIC) || '';
  const next = sqlGenerator.valueToCode(block, 'NEXT', sqlGenerator.ORDER_ATOMIC) || '';
  return [`${op} ${operand} ${next}`.trim(), sqlGenerator.ORDER_ATOMIC];
};

// General single-argument SQL function for ABS(), DATE(), etc.
Blockly.Blocks['sql_func_expr'] = {
  init: function() {
    this.appendValueInput('ARG')
        .setCheck(['Column', 'Value'])
        .appendField(new Blockly.FieldDropdown([
          ['ABS', 'ABS'],
          ['DATE', 'DATE'],
        ]), 'FUNC');
    this.setOutput(true, 'Column');
    this.setTooltip('single-argument function expression, e.g. ABS(x) or DATE(value). Wrap with ITEM to alias it.');
    this.setColour(230);
  }
};

sqlGenerator.forBlock['sql_func_expr'] = function(block) {
  const func = block.getFieldValue('FUNC');
  const arg = sqlGenerator.valueToCode(block, 'ARG', sqlGenerator.ORDER_ATOMIC) || '';
  return [`${func}(${arg})`, sqlGenerator.ORDER_ATOMIC];
};

// ASC / DESC (as column modifier)
Blockly.Blocks['sql_sort_dir'] = {
  init: function() {
    this.appendDummyInput()
        .appendField(new Blockly.FieldDropdown([
            ["ASC","ASC"],
            ["DESC","DESC"]
        ]), "DIR");
    // Output "Modifier" so it can plug into a column's NEXT socket
    // (e.g. column_name -> ASC) and render as "col ASC" instead of a comma list.
    this.setOutput(true, "Modifier");
    this.setTooltip('sort direction modifier (ASC/DESC). Connect to the back of a column block.');
    this.setColour(120);
  }
};

sqlGenerator.forBlock['sql_sort_dir'] = function(block) {
  const dir = block.getFieldValue('DIR');
  return [dir, sqlGenerator.ORDER_ATOMIC];
};

// OFFSET <int>
Blockly.Blocks['sql_offset'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("OFFSET")
        .appendField(new Blockly.FieldNumber(0, 0, Infinity, 1), "OFFSET");
    this.setOutput(true, "Offset");
    this.setTooltip('offset to chain horizontally with LIMIT, skippng N rows');
    this.setColour(0);
  }
};

sqlGenerator.forBlock['sql_offset'] = function(block) {
  const offset = Number(block.getFieldValue('OFFSET'));
  return [`OFFSET ${offset}`, sqlGenerator.ORDER_ATOMIC];
};

// ON <condition>
Blockly.Blocks['sql_on'] = {
  init: function() {
    this.appendDummyInput().appendField("ON");
    this.appendValueInput("CONDITION")
        .setCheck(["Column", "Condition"]);
    this.setOutput(true, "On");
    this.setTooltip('join condition for a JOIN (e.g. table1.id = table2.id).');
    this.setColour(140);
  }
};

sqlGenerator.forBlock['sql_on'] = function(block) {
  const cond = sqlGenerator.valueToCode(block, 'CONDITION', sqlGenerator.ORDER_ATOMIC) || '';
  return [`ON ${cond}`.trim(), sqlGenerator.ORDER_ATOMIC];
};


// <column> <ASC/DESC> -> Column — new bridge so ORDER BY can take sort direction
Blockly.Blocks['sql_order_item'] = {
  init: function() {
    this.appendValueInput("COLUMN")
        .setCheck("Column")
        .appendField("SORT");
    this.appendValueInput("DIR")
        .setCheck("Modifier")
        .appendField(" ");
    this.setOutput(true, "Column");   // outputs Column so it drops into ORDER BY's socket
    this.setTooltip('one ORDER BY item: plug in a column, then plug in ASC/DESC.');
    this.setColour(20);
  }
};

sqlGenerator.forBlock['sql_order_item'] = function(block) {
  const column = sqlGenerator.valueToCode(block, 'COLUMN', sqlGenerator.ORDER_ATOMIC) || '';
  const dir = sqlGenerator.valueToCode(block, 'DIR', sqlGenerator.ORDER_ATOMIC) || '';
  return [`${column} ${dir}`.trim(), sqlGenerator.ORDER_ATOMIC];
};

// 4. THE MAGIC GLUE: The scrub_ function
// This forces Blockly to read the next connected block and append its text.
sqlGenerator.scrub_ = function(block, code, thisOnly) {
  const nextBlock = block.nextConnection && block.nextConnection.targetBlock();
  let nextCode = '';
  
  if (nextBlock && !thisOnly) {
    nextCode = sqlGenerator.blockToCode(nextBlock);
  }
  
  return code + nextCode;
};

// Call this instead of sqlGenerator.workspaceToCode(workspace) directly.
// Resets the params array, generates code, and returns both together.
export function generateParameterizedSQL(workspace) {
  sqlGenerator.params = [];
  const sql = sqlGenerator.workspaceToCode(workspace).trim();
  return { sql, params: sqlGenerator.params };
}
