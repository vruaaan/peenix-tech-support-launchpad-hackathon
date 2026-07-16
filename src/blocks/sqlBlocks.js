import * as Blockly from 'blockly/core';

// 1. Initialize custom SQL Generator
export const sqlGenerator = new Blockly.Generator('SQL');

sqlGenerator.ORDER_ATOMIC = 0;
sqlGenerator.ORDER_NONE = 0;

// 2. Define Visual Blocks

// VERTICAL BLOCKS---------------------------

//SELECT
Blockly.Blocks['sql_select'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("SELECT");
    this.appendValueInput("COLUMNS") // socket for COL block
        .setCheck("Column");
    this.setNextStatement(true, ["FROM"]);   // only FROM may follow
    this.setColour(230);
  }
};

sqlGenerator.forBlock['sql_select'] = function(block) {
  const columns = sqlGenerator.valueToCode(block, 'COLUMNS', sqlGenerator.ORDER_ATOMIC) || '*';
  return `SELECT ${columns} `;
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
    this.setColour(120);
  }
};

sqlGenerator.forBlock['sql_from'] = function(block) {
  const table = sqlGenerator.valueToCode(block, 'TABLE', sqlGenerator.ORDER_ATOMIC) || 'table_name';
  return `FROM ${table} `;
};

//WHERE Block
Blockly.Blocks['sql_where'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("WHERE");
    this.appendValueInput("CONDITION")
        .setCheck("Condition");
    this.setPreviousStatement(true, "WHERE");
    this.setNextStatement(true, ["GROUPBY", "HAVING", "ORDERBY", "LIMIT"]);
    this.setColour(290);
  }
};

sqlGenerator.forBlock['sql_where'] = function(block) {
  const condition = sqlGenerator.valueToCode(block, 'CONDITION', sqlGenerator.ORDER_ATOMIC) || '1=1';
  return `WHERE ${condition} `;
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
    this.setColour(65);
  }
};

sqlGenerator.forBlock['sql_group_by'] = function(block) {
  const columns = sqlGenerator.valueToCode(block, 'COLUMNS', sqlGenerator.ORDER_ATOMIC) || '';
  return columns ? `GROUP BY ${columns} ` : '';
};

//HAVING Block
Blockly.Blocks['sql_having'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("HAVING");
    this.appendValueInput("CONDITION")
        .setCheck("Condition");
    this.setPreviousStatement(true, "HAVING");
    this.setNextStatement(true, ["ORDERBY", "LIMIT"]);
    this.setColour(75);
  }
};

sqlGenerator.forBlock['sql_having'] = function(block) {
  const condition = sqlGenerator.valueToCode(block, 'CONDITION', sqlGenerator.ORDER_ATOMIC) || '';
  return condition ? `HAVING ${condition} ` : '';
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
    this.setColour(20);
  }
};

sqlGenerator.forBlock['sql_order_by'] = function(block) {
  const columns = sqlGenerator.valueToCode(block, 'COLUMNS', sqlGenerator.ORDER_ATOMIC) || '';
  return columns ? `ORDER BY ${columns} ` : '';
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
    this.appendValueInput("TABLE") // socket for TABLE 
        .setCheck("Table");
    this.appendValueInput("ON")
        .setCheck("On")
        .appendField(" ");
    this.setPreviousStatement(true, "JOIN");
    this.setNextStatement(true, ["JOIN", "WHERE", "GROUPBY", "HAVING", "ORDERBY", "LIMIT"]);
    this.setColour(140);
  }
};

sqlGenerator.forBlock['sql_join'] = function(block) {
  const table = sqlGenerator.valueToCode(block, 'TABLE', sqlGenerator.ORDER_ATOMIC) || 'table_name';
  const on = sqlGenerator.valueToCode(block, 'ON', sqlGenerator.ORDER_ATOMIC) || '';
  const onSql = on ? ` ${on}` : '';
  return `JOIN ${table}${onSql} `;
};



// HORIZONTAL BLOCKS---------------------------

// DISTINCT
Blockly.Blocks['sql_distinct'] = {
  init: function() {
    this.appendValueInput("NEXT")
        .setCheck("Column")
        .appendField("DISTINCT");
    this.setOutput(true, "Column");
    this.setColour(230);
  }
};

sqlGenerator.forBlock['sql_distinct'] = function(block) {
  const next = sqlGenerator.valueToCode(block, 'NEXT', sqlGenerator.ORDER_ATOMIC) || '';
  return [`DISTINCT ${next}`.trim(), sqlGenerator.ORDER_ATOMIC];
};

// <COL>
Blockly.Blocks['sql_column_name'] = {
  init: function() {
    this.appendDummyInput()
        .appendField(new Blockly.FieldTextInput("column_name"), "NAME");
    this.setOutput(true, "Column");
    this.setColour(230);
  }
};

sqlGenerator.forBlock['sql_column_name'] = function(block) {
  const name = block.getFieldValue('NAME');
  return [name, sqlGenerator.ORDER_ATOMIC];
};

// (*)
Blockly.Blocks['sql_column_star'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("*");
    this.setOutput(true, "Column");
    this.setColour(230);
  }
};
sqlGenerator.forBlock['sql_column_star'] = function() {
  return ["*", sqlGenerator.ORDER_ATOMIC];
};

// <TABLE> 
Blockly.Blocks['sql_table_name'] = {
  init: function() {
    this.appendDummyInput()
        .appendField(new Blockly.FieldTextInput("table_name"), "NAME");

    this.appendValueInput("ALIAS")
        .setCheck("Alias")
        .appendField(" ");

    this.setOutput(true, "Table");
    this.setColour(120);
  }
};

sqlGenerator.forBlock['sql_table_name'] = function(block) {
  const name = block.getFieldValue('NAME');
  const alias = sqlGenerator.valueToCode(block, 'ALIAS', sqlGenerator.ORDER_ATOMIC) || '';
  return [`${name} ${alias}`.trim(), sqlGenerator.ORDER_ATOMIC];
};

// AS <alias>
Blockly.Blocks['sql_alias'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("AS")
        .appendField(new Blockly.FieldTextInput("t"), "ALIAS");
    this.setOutput(true, "Alias");
    this.setColour(160);
  }
};

sqlGenerator.forBlock['sql_alias'] = function(block) {
  const alias = block.getFieldValue('ALIAS');
  return [`AS ${alias}`, sqlGenerator.ORDER_ATOMIC];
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
    this.appendDummyInput()
        .appendField(new Blockly.FieldDropdown([
            ["=","="],
            ["!=","!="],
            [">=",">="],
            ["<=","<="],
            [">",">"],
            ["<","<"]
        ]), "OPERATOR")
        .appendField(new Blockly.FieldTextInput("value"), "VALUE");
    this.setOutput(true, "Modifier");
    this.setColour(120);
  }
};
sqlGenerator.forBlock['sql_ops'] = function(block) {
  const operator = block.getFieldValue('OPERATOR');
  const value = block.getFieldValue('VALUE');
  return [`${operator} ${value}`, sqlGenerator.ORDER_ATOMIC];
};

// <LIKE/NOT LIKE> <PATTERN> - e.g. LIKE '%john%'
Blockly.Blocks['sql_like'] = {
  init: function() {
    this.appendDummyInput()
        .appendField(new Blockly.FieldDropdown([
            ["LIKE","LIKE"],
            ["NOT LIKE","NOT LIKE"]
        ]), "LIKE_OP")
        .appendField(new Blockly.FieldTextInput("%pattern%"), "PATTERN");
    this.setOutput(true, "Modifier");
    this.setColour(120);
  }
};

sqlGenerator.forBlock['sql_like'] = function(block) {
  const op = block.getFieldValue('LIKE_OP');
  const pattern = block.getFieldValue('PATTERN');
  return [`${op} '${pattern}'`, sqlGenerator.ORDER_ATOMIC];
};

// IN (<list>)
Blockly.Blocks['sql_in'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("IN")
        .appendField(new Blockly.FieldTextInput("<list>"), "LIST");
    this.setOutput(true, "Modifier");
    this.setColour(120);
  }
};

sqlGenerator.forBlock['sql_in'] = function(block) {
  const list = block.getFieldValue('LIST');
  return [`IN (${list})`, sqlGenerator.ORDER_ATOMIC];
};

// <column> <modifier> -> Condition, the real bridge
Blockly.Blocks['sql_condition'] = {
  init: function() {
    this.appendValueInput("COLUMN")
        .setCheck("Column");
    this.appendValueInput("MODIFIER")
        .setCheck("Modifier")
        .appendField(" ");
    this.setOutput(true, "Condition");   // now correctly produces a Condition
    this.setColour(290);
  }
};

sqlGenerator.forBlock['sql_condition'] = function(block) {
  const column = sqlGenerator.valueToCode(block, 'COLUMN', sqlGenerator.ORDER_ATOMIC) || '';
  const mod = sqlGenerator.valueToCode(block, 'MODIFIER', sqlGenerator.ORDER_ATOMIC) || '';
  return [`${column} ${mod}`.trim(), sqlGenerator.ORDER_ATOMIC];
};



// AND/OR chaining wrapper: <cond> (AND|OR) <cond>
Blockly.Blocks['sql_bool_op'] = {
  init: function() {
    // First notch (Left condition)
    this.appendValueInput("LEFT") 
        .setCheck("Condition");
        
    // Second notch (The AND/OR dropdown + Right condition)
    this.appendValueInput("RIGHT")
        .setCheck("Condition")
        .appendField(new Blockly.FieldDropdown([
          ["AND", "AND"],
          ["OR", "OR"],
        ]), "OP");

    // FALSE removes the internal gaps and pushes notches to the outer edge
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

// VALUE literal (for conditions)
Blockly.Blocks['sql_value'] = {
  init: function() {
    this.appendDummyInput()
        .appendField(new Blockly.FieldTextInput("'value'"), "VALUE");
    this.setOutput(true, "Value");
    this.setColour(330);
  }
};

sqlGenerator.forBlock['sql_value'] = function(block) {
  const value = block.getFieldValue('VALUE');
  return [value, sqlGenerator.ORDER_ATOMIC];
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
        ]), "FUNC")
        .appendField("("); 
    this.setInputsInline(false);
    this.setOutput(true, "Column");
    this.setColour(230);
  }
};

sqlGenerator.forBlock['sql_agg_func'] = function(block) {
  const func = block.getFieldValue('FUNC');
  const arg = sqlGenerator.valueToCode(block, 'ARG', sqlGenerator.ORDER_ATOMIC) || '*';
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
    this.setOutput(true, "SortDir");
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
        .setCheck("Condition");
    this.setOutput(true, "On");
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
        .setCheck("Column");
    this.appendValueInput("DIR")
        .setCheck("SortDir")
        .appendField(" ");
    this.setOutput(true, "Column");   // outputs Column so it drops into ORDER BY's socket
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
