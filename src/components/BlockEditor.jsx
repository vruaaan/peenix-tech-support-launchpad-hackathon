import React, { useEffect, useRef } from 'react';
import * as Blockly from 'blockly/core';
import 'blockly/blocks';
import * as En from 'blockly/msg/en'; 
import { sqlGenerator } from '../blocks/sqlBlocks';

Blockly.setLocale(En);

export default function BlockEditor({ onSqlChange }) {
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
          </xml>
        `,
        toolboxPosition: 'end',
        theme: Blockly.Theme.defineTheme('sqleazy_theme', {
          base: Blockly.Themes.Classic,
          componentStyles: {
            workspaceBackgroundColour: '#f8fafc', 
            toolboxBackgroundColour: '#ffffff',   
            toolboxForegroundColour: '#334155',   
            flyoutBackgroundColour: '#ffffff',    
            flyoutForegroundColour: '#334155',    
            scrollbarColour: '#cbd5e1',           
            insertionMarkerColour: '#4f46e5',     
          },
          fontStyle: {
            family: 'Inter, ui-sans-serif, system-ui, sans-serif',
            weight: '600',
            size: 14,
          }
        }),
        trashcan: true,
        grid: { spacing: 20, length: 3, colour: '#e5e7eb', snap: true },
        zoom: { controls: true, wheel: true, startScale: 1.0, maxScale: 3, minScale: 0.3 }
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
        if (event.isUiEvent) return; 
        const code = sqlGenerator.workspaceToCode(workspace.current);
        if (onSqlChange) {
          onSqlChange(code);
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