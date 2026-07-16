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
    this.setPreviousStatement(true, "SUBQUERY");
    this.setNextStatement(true, ["FROM"]);   // only FROM may follow
    this.setTooltip('Start a query by selecting columns.');
    this.setColour(230);
  }
};

sqlGenerator.forBlock['sql_select'] = function(block) {
  const columns = sqlGenerator.valueToCode(block, 'COLUMNS', sqlGenerator.ORDER_ATOMIC) || '';
  return columns ? `SELECT ${columns} ` : 'SELECT ';
};

// ( <query> ) [AS alias] - outputs a Table so it can plug into FROM/JOIN
Blockly.Blocks['sql_subquery'] = {
  init: function() {
    this.appendDummyInput().appendField('SUBQUERY');
    // Only allow a SELECT to start inside the subquery body.
    this.appendStatementInput('QUERY').setCheck("SUBQUERY");
    this.appendValueInput('ALIAS').setCheck('Alias').appendField(' ');
    this.setOutput(true, 'Table');
    this.setTooltip('Wrap a nested SELECT ... query so it can be used as a table.');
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

//FROM 
Blockly.Blocks['sql_from'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("FROM");
    this.appendValueInput("TABLE")// socket for TABLE block
        .setCheck("Table");
    this.setPreviousStatement(true, "FROM"); // can previous can only be FROM
    this.setNextStatement(true, ["JOIN", "WHERE", "GROUPBY", "HAVING", "ORDERBY", "LIMIT"]); // vertical socket accommodates all JOIN, WHERE, GROUP BY, HAVING, ORDERBY, LIMIT
    this.setTooltip('Choose the table to query in the FROM clause.');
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
    this.setTooltip('Group rows by one or more columns.');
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
    this.setTooltip('Sort results by one or more columns.');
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
    this.setTooltip('Limit the number of returned rows (optionally with OFFSET).');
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
        .appendField("JOIN");
    this.appendValueInput("TABLE")
        .setCheck("Table");
    this.setPreviousStatement(true, "JOIN");
    this.setNextStatement(true, ["JOIN", "WHERE", "GROUPBY", "HAVING", "ORDERBY", "LIMIT"]);
    this.setTooltip('Join another table, optionally chaining AS alias and ON condition.');
    this.setColour(140);
  }
};

sqlGenerator.forBlock['sql_join'] = function(block) {
  const table = sqlGenerator.valueToCode(block, 'TABLE', sqlGenerator.ORDER_ATOMIC) || '';
  return table ? `JOIN ${table} ` : 'JOIN ';
};



// HORIZONTAL BLOCKS---------------------------

// DISTINCT
Blockly.Blocks['sql_distinct'] = {
  init: function() {
    this.appendValueInput("NEXT")
        .setCheck("Column")
        .appendField("DISTINCT");
    this.setOutput(true, "Column");
    this.setTooltip('Remove duplicate rows for the selected columns.');
    this.setColour(230);
  }
};

sqlGenerator.forBlock['sql_distinct'] = function(block) {
  const next = sqlGenerator.valueToCode(block, 'NEXT', sqlGenerator.ORDER_ATOMIC) || '';
  return [next ? `DISTINCT ${next}`.trim() : 'DISTINCT', sqlGenerator.ORDER_ATOMIC];
};

// <COL>
Blockly.Blocks['sql_column_name'] = {
  init: function() {
    this.appendValueInput("NEXT")
        .setCheck(["Column", "Modifier"])   // accepts either type
        .appendField(new Blockly.FieldTextInput("column_name"), "NAME");
    this.setOutput(true, "Column");
    this.setColour(230);
    this.setTooltip("A column name. Chain another column for a list, or a modifier to start a condition.");
  }
};

sqlGenerator.forBlock['sql_column_name'] = function(block) {
  const name = block.getFieldValue('NAME');
  const nextBlock = block.getInputTargetBlock('NEXT');
  const nextCode = sqlGenerator.valueToCode(block, 'NEXT', sqlGenerator.ORDER_ATOMIC) || '';
  if (!nextBlock) return [name, sqlGenerator.ORDER_ATOMIC];
  const isModifier = (nextBlock.outputConnection.getCheck() || []).includes('Modifier');
  const result = isModifier ? `${name} ${nextCode}`.trim() : `${name}, ${nextCode}`.trim();
  return [result, sqlGenerator.ORDER_ATOMIC];
};

// (*)
Blockly.Blocks['sql_column_star'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("*");
    this.setOutput(true, "Column");
    this.setTooltip('Select all columns (*).');
    this.setColour(230);
  }
};
sqlGenerator.forBlock['sql_column_star'] = function() {
  return ["*", sqlGenerator.ORDER_ATOMIC];
};

// <TABLE> 
Blockly.Blocks['sql_table_name'] = {
  init: function() {
    this.appendValueInput("NEXT")
        .setCheck(["Alias", "On"])
        .appendField(new Blockly.FieldTextInput("table_name"), "NAME");
    this.setOutput(true, "Table");
    this.setTooltip('A table name. Chain AS for an alias, or ON directly for a join condition.');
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
        .setCheck("On")
        .appendField("AS")
        .appendField(new Blockly.FieldTextInput("t"), "ALIAS");
    this.setOutput(true, "Alias");
    this.setTooltip('An alias. Optionally chain ON for a join condition.');
    this.setColour(160);
  }
};

sqlGenerator.forBlock['sql_alias'] = function(block) {
  const alias = block.getFieldValue('ALIAS');
  const nextCode = sqlGenerator.valueToCode(block, 'NEXT', sqlGenerator.ORDER_ATOMIC) || '';
  return [`AS ${alias} ${nextCode}`.trim(), sqlGenerator.ORDER_ATOMIC];
};

// <VALUE> — parameterized literal for comparisons/LIKE/etc.
Blockly.Blocks['sql_value'] = {
  init: function() {
    this.appendDummyInput()
      .appendField(new Blockly.FieldTextInput('value'), 'VALUE');
    this.setOutput(true, 'Value');
    this.setTooltip('A literal value (executed as a parameter, displayed as text).');
    this.setColour(160);
  },
};

sqlGenerator.forBlock['sql_value'] = function(block) {
  const value = block.getFieldValue('VALUE');
  const placeholder = sqlGenerator.addParam(value);
  return [placeholder, sqlGenerator.ORDER_ATOMIC];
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
    this.setTooltip('NULL check modifier (IS NULL / IS NOT NULL).');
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
    // Accept either a literal value (parameterized) or a subquery block (currently outputs "Table").
    this.appendValueInput('RIGHT').setCheck(['Value', 'Table']).appendField(' ');
    this.setOutput(true, "Modifier");
    this.setTooltip('Comparison modifier (e.g. = value, >= value, or = (subquery)).');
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
    this.setTooltip("Pattern match modifier (LIKE value or LIKE (subquery)).");
    this.setColour(120);
  }
};

sqlGenerator.forBlock['sql_like'] = function(block) {
  const op = block.getFieldValue('LIKE_OP');
  const pattern = sqlGenerator.valueToCode(block, 'PATTERN', sqlGenerator.ORDER_ATOMIC) || '';
  return [pattern ? `${op} ${pattern}`.trim() : `${op}`, sqlGenerator.ORDER_ATOMIC];
};

// IN (<list>)
Blockly.Blocks['sql_in'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("IN")
        .appendField(new Blockly.FieldTextInput("<list>"), "LIST");
    this.setOutput(true, "Modifier");
    this.setTooltip('IN list modifier (IN (...)).');
    this.setColour(120);
  }
};

sqlGenerator.forBlock['sql_in'] = function(block) {
  const list = block.getFieldValue('LIST');
  const values = list
    .split(',')
    .map((v) => v.trim())
    .filter((v) => v.length > 0);
  const placeholders = values.map((v) => sqlGenerator.addParam(v));
  return [`IN (${placeholders.join(', ')})`, sqlGenerator.ORDER_ATOMIC];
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
    this.setTooltip('Aggregate function (COUNT/SUM/AVG/MIN/MAX).');
    this.setColour(230);
  }
};

sqlGenerator.forBlock['sql_agg_func'] = function(block) {
  const func = block.getFieldValue('FUNC');
  const arg = sqlGenerator.valueToCode(block, 'ARG', sqlGenerator.ORDER_ATOMIC) || '';
  return [arg ? `${func}(${arg})` : `${func}()`, sqlGenerator.ORDER_ATOMIC];
};

// ASC / DESC (as column modifier)
Blockly.Blocks['sql_sort_dir'] = {
  init: function() {
    this.appendDummyInput()
        .appendField(new Blockly.FieldDropdown([
            ["ASC","ASC"],
            ["DESC","DESC"]
        ]), "DIR");
    this.setOutput(true, "SortDir");
    this.setTooltip('Sort direction (ASC or DESC).');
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
    this.setTooltip('Offset for LIMIT (skip N rows).');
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
    this.setTooltip('ON clause for a JOIN.');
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
        .setCheck("SortDir")
        .appendField(" ");
    this.setOutput(true, "Column");   // outputs Column so it drops into ORDER BY's socket
    this.setTooltip('Order-by item: <column> <ASC/DESC>.');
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
