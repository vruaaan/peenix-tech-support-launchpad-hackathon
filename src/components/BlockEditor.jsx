import React, { useEffect, useRef } from 'react';
import * as Blockly from 'blockly/core';
import 'blockly/blocks';
import * as En from 'blockly/msg/en'; 
import { formatSqlForDisplay, generateParameterizedSQL, sqlGenerator } from '../blocks/sqlBlocks';

Blockly.setLocale(En);

export default function BlockEditor({ onSqlChange, onQueryChange }) {
  const blocklyDiv = useRef(null);
  const workspace = useRef(null);

  useEffect(() => {
    // 1. Define the observer so we can disconnect it later
    let resizeObserver = null;

    if (!workspace.current && blocklyDiv.current) {
      
      workspace.current = Blockly.inject(blocklyDiv.current, {
        toolbox: `
          <xml xmlns="https://developers.google.com/blockly/xml">
            <block type="sql_select"></block>
            <block type="sql_from"></block>
            <block type="sql_where"></block>
            <block type="sql_group_by"></block>
            <block type="sql_having"></block>
            <block type="sql_order_by"></block>
            <block type="sql_join"></block>
            <block type="sql_limit"></block>
            <block type="sql_distinct"></block>
            <block type="sql_column_name"></block>
            <block type="sql_column_star"></block>
            <block type="sql_table_name"></block>
            <block type="sql_null_check"></block>
            <block type="sql_ops"></block>
            <block type="sql_like"></block>
            <block type="sql_in"></block>
            <block type="sql_alias"></block>
            <block type="sql_sort_dir"></block>
            <block type="sql_offset"></block>
            <block type="sql_bool_op"></block>
            <block type="sql_agg_func"></block>
            <block type="sql_on"></block>
          </xml>
        `,
        toolboxPosition: 'end',
        theme: Blockly.Theme.defineTheme('sqleazy_theme', {
          base: Blockly.Themes.Classic,
          componentStyles: {
            workspaceBackgroundColour: '#020617',
            toolboxBackgroundColour: '#0f172a',
            toolboxForegroundColour: '#e2e8f0',
            flyoutBackgroundColour: '#0b1220',
            flyoutForegroundColour: '#e2e8f0',
            scrollbarColour: '#334155',
            insertionMarkerColour: '#a5b4fc',
          },
          fontStyle: {
            family: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
            weight: '600',
            size: 14,
          }
        }),
        trashcan: true,
        grid: { spacing: 20, length: 0, colour: '#0f172a', snap: true },
      });

      // 2. Attach the ResizeObserver to prevent white gaps
      resizeObserver = new ResizeObserver(() => {
        if (workspace.current) {
          Blockly.svgResize(workspace.current);
        }
      });
      resizeObserver.observe(blocklyDiv.current);

      // 3. Optimized Listener
      workspace.current.addChangeListener((event) => {
        
        // Ignore only pure UI events (click/scroll/selection). We still want
        // field edits (e.g. dropdown/value changes) to regenerate SQL.
        if (event.type !== Blockly.Events.UI) {
          const { sql, params } = generateParameterizedSQL(workspace.current);
          const cleanSql = sql.replace(/\n/g, ' ').trim();
          const displaySql = formatSqlForDisplay(cleanSql, params);

          if (onQueryChange) onQueryChange({ sql: cleanSql, params, displaySql });
          if (onSqlChange) onSqlChange(displaySql);
        }
      });
    }

    // 4. Proper Cleanup
    return () => {
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      if (workspace.current) {
        workspace.current.dispose();
        workspace.current = null;
      }
    };
  }, [onSqlChange]);

  return <div ref={blocklyDiv} className="w-full h-full absolute inset-0" />;
}
