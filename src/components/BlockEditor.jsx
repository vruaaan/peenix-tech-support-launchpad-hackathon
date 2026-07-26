import { useEffect, useMemo, useRef } from 'react';
import * as Blockly from 'blockly/core';
import 'blockly/blocks';
import * as En from 'blockly/msg/en'; 
import { formatSqlForDisplay, generateParameterizedSQL } from '../blocks/sqlBlocks';

Blockly.setLocale(En);
Blockly.Tooltip.HOVER_MS = 0;

export default function BlockEditor({ onSqlChange, onQueryChange, cacheKey, onWorkspaceReady }) {
  const blocklyDiv = useRef(null);
  const workspace = useRef(null);
  const saveTimerRef = useRef(null);
  const isRestoringRef = useRef(false);
  const callbacksRef = useRef({ onSqlChange: null, onQueryChange: null, onWorkspaceReady: null });
  const storageKeyRef = useRef(null);

  const storageKey = useMemo(() => {
    if (!cacheKey) return null;
    return `sqleazy:blockly:${cacheKey}`;
  }, [cacheKey]);

  useEffect(() => {
    callbacksRef.current = { onSqlChange, onQueryChange, onWorkspaceReady };
  }, [onSqlChange, onQueryChange, onWorkspaceReady]);

  useEffect(() => {
    storageKeyRef.current = storageKey;
  }, [storageKey]);

  const scheduleSave = () => {
    const key = storageKeyRef.current;
    if (!key) return;
    if (!workspace.current) return;
    if (isRestoringRef.current) return;

    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => {
      try {
        const hasRealBlocks =
          workspace.current.getAllBlocks(false).filter((b) => b && !b.isShadow()).length > 0;
        if (!hasRealBlocks) {
          window.localStorage.removeItem(key);
          return;
        }
        const dom = Blockly.Xml.workspaceToDom(workspace.current);
        const xmlText = Blockly.Xml.domToText(dom);
        window.localStorage.setItem(key, xmlText);
      } catch {
        // Ignore storage/quota errors.
      }
    }, 250);
  };

  const normalizeFlyoutScale = (ws) => {
    try {
      const flyout = ws?.getFlyout?.();
      const flyoutWs = flyout?.getWorkspace?.() ?? flyout?.workspace_;
      if (!flyoutWs) return;

      // Keep toolbox/flyout block sizing stable even as the main workspace zoom changes.
      // (Also helps flyout scroll metrics stay sane at extreme zoom levels.)
      if (typeof flyoutWs.setScale === 'function') flyoutWs.setScale(1);
      else flyoutWs.scale = 1;

      if (typeof flyout?.reflow === 'function') flyout.reflow();
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    // 1. Define the observer so we can disconnect it later
    let resizeObserver = null;

    if (!workspace.current && blocklyDiv.current) {
      workspace.current = Blockly.inject(blocklyDiv.current, {
        renderer : "geras",
        toolbox: `
          <xml xmlns="https://developers.google.com/blockly/xml">
            <label text="VERTICAL BLOCKS" web-class="sqleazy-toolbox-label"></label>
            <block type="sql_select"></block>
            <block type="sql_from"></block>
            <block type="sql_where"></block>
            <block type="sql_group_by"></block>
            <block type="sql_having"></block>
            <block type="sql_order_by"></block>
            <block type="sql_join"></block>
            <block type="sql_limit"></block>

            <sep gap="24"></sep>
            <label text="HORIZONTAL BLOCKS" web-class="sqleazy-toolbox-label"></label>
            <block type="sql_distinct"></block>
            <block type="sql_select_item"></block>
            <block type="sql_column_name"></block>
            <block type="sql_column_star"></block>
            <block type="sql_table_name"></block>
            <block type="sql_subquery"></block>
            <block type="sql_alias"></block>
            <block type="sql_null_check"></block>
            <block type="sql_ops"></block>
            <block type="sql_between"></block>
            <block type="sql_like"></block>
            <block type="sql_value"></block>
            <block type="sql_in"></block>
            <block type="sql_exists"></block>
            <block type="sql_sort_dir"></block>
            <block type="sql_offset"></block>
            <block type="sql_bool_op"></block>
            <block type="sql_agg_func"></block>
            <block type="sql_math_expr"></block>
            <block type="sql_func_expr"></block>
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
        move: { scrollbars: true, drag: true, wheel: true },
        zoom: { controls: false, wheel: false, startScale: 1, maxScale: 2, minScale: 0.3, scaleSpeed: 1.1 }, // zoom disabled
      });

      if (typeof callbacksRef.current.onWorkspaceReady === 'function') {
        try {
          callbacksRef.current.onWorkspaceReady(workspace.current);
        } catch {
          // ignore
        }
      }

      // 2. Attach the ResizeObserver to prevent white gaps
      resizeObserver = new ResizeObserver(() => {
        if (workspace.current) {
          Blockly.svgResize(workspace.current);
        }
      });
      resizeObserver.observe(blocklyDiv.current);

      // 3. Optimized Listener
      workspace.current.addChangeListener((event) => {
        // Ignore only pure UI events (click/scroll/selection). We still want field edits (e.g. dropdown/value changes) to regenerate SQL.
        if (event.type !== Blockly.Events.UI) {
          const { sql, params } = generateParameterizedSQL(workspace.current);
          const cleanSql = sql.replace(/\n/g, ' ').trim();
          const displaySql = formatSqlForDisplay(cleanSql, params);

          const cb = callbacksRef.current;
          if (cb.onQueryChange) cb.onQueryChange({ sql: cleanSql, params, displaySql });
          if (cb.onSqlChange) cb.onSqlChange(displaySql);
          scheduleSave();
        }
        // Keep the toolbox/flyout scroll + sizing consistent as the viewport changes.
        if (event.type === Blockly.Events.VIEWPORT_CHANGE) {
          normalizeFlyoutScale(workspace.current);
        }
      });

      normalizeFlyoutScale(workspace.current);
    }

    // 4. Proper Cleanup
    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      if (workspace.current) {
        workspace.current.dispose();
        workspace.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const ws = workspace.current;
    if (!ws) return;

    // When the cacheKey changes (switching practice questions), restore that question's workspace.
    if (!storageKey) return;
    try {
      const xmlText = window.localStorage.getItem(storageKey);
      isRestoringRef.current = true;
      ws.clear();
      if (xmlText) {
        const dom = Blockly.utils.xml.textToDom(xmlText);
        Blockly.Xml.domToWorkspace(dom, ws);
      }
    } catch {
      // Ignore invalid/corrupt cached XML.
    } finally {
      isRestoringRef.current = false;
    }
  }, [storageKey]);

  return <div ref={blocklyDiv} className="w-full h-full absolute inset-0" />;
}
