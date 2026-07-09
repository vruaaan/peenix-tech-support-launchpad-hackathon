import * as Blockly from 'blockly/core';

// 1. Initialize custom SQL Generator
export const sqlGenerator = new Blockly.Generator('SQL');

// 2. Define Visual Blocks
Blockly.Blocks['sql_select'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("SELECT")
        .appendField(new Blockly.FieldDropdown([
          ["*", "*"], 
          ["count(*)", "COUNT(*)"]
        ]), "COLUMNS");
    
    // Removed the restrictive string. It will now accept ANY statement block below it.
    this.setNextStatement(true); 
    this.setColour(230);
  }
};

// 2. FROM Block
Blockly.Blocks['sql_from'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("FROM")
        .appendField(new Blockly.FieldTextInput("table_name"), "TABLE");
    
    // Accepts any statement block above it, and any statement block below it.
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setColour(120);
  }
};

// 3. WHERE Block
Blockly.Blocks['sql_where'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("WHERE")
        .appendField(new Blockly.FieldTextInput("condition = true"), "CONDITION");
    
    // Accepts any statement block above it.
    this.setPreviousStatement(true);
    this.setColour(290);
  }
};

// 3. Define Translation Logic
sqlGenerator.forBlock['sql_select'] = function(block) {
  const columns = block.getFieldValue('COLUMNS');
  return `SELECT ${columns} `;
};

sqlGenerator.forBlock['sql_from'] = function(block) {
  const table = block.getFieldValue('TABLE');
  return `FROM ${table} `;
};

sqlGenerator.forBlock['sql_where'] = function(block) {
  const condition = block.getFieldValue('CONDITION');
  return `WHERE ${condition} `;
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