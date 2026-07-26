import { useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';

/**
 * Wraps Monaco so the rest of the app never imports @monaco-editor/react
 * directly. Wires Ctrl/Cmd+S (save — a no-op beyond confirming autosave,
 * since there's nothing else to "save" to yet) and Ctrl/Cmd+Enter (run)
 * as editor-level keybindings so they work even while focus is inside
 * the editor itself.
 */
export default function CodeEditor({
  language,
  value,
  onChange,
  theme,
  fontSize,
  onRun,
  onSave,
  readOnly = false,
}) {
  const editorRef = useRef(null);

  // `addCommand` is only registered once, at mount — if it called
  // onRun/onSave directly it would forever use whatever function
  // reference existed on that first render (stale `code`/`language`
  // state). Routing through refs that get updated every render keeps
  // the keybindings always calling the *current* handlers instead.
  const onRunRef = useRef(onRun);
  const onSaveRef = useRef(onSave);
  useEffect(() => {
    onRunRef.current = onRun;
    onSaveRef.current = onSave;
  }, [onRun, onSave]);

  const handleMount = (editor, monaco) => {
    editorRef.current = editor;

    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
      onSaveRef.current?.();
    });

    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      onRunRef.current?.();
    });
  };

  return (
    <Editor
      height="100%"
      language={language}
      value={value}
      theme={theme}
      onChange={(val) => onChange(val ?? '')}
      onMount={handleMount}
      options={{
        fontSize,
        minimap: { enabled: true },
        automaticLayout: true,
        scrollBeyondLastLine: false,
        smoothScrolling: true,
        tabSize: 2,
        wordWrap: 'on',
        fontFamily: '"JetBrains Mono", monospace',
        readOnly,
        domReadOnly: readOnly,
      }}
    />
  );
}
