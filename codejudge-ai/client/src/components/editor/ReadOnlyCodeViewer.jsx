import Editor from '@monaco-editor/react';

/**
 * A trimmed-down, non-editable Monaco instance for viewing past
 * submissions in History — no run/save keybindings, no onChange, just
 * syntax-highlighted code with a fixed height so it sits nicely inside
 * a modal/drawer instead of trying to fill the screen.
 */
export default function ReadOnlyCodeViewer({ language, value, theme = 'vs-dark', height = '320px' }) {
  return (
    <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
      <Editor
        height={height}
        language={language}
        value={value}
        theme={theme}
        options={{
          readOnly: true,
          domReadOnly: true,
          minimap: { enabled: false },
          automaticLayout: true,
          scrollBeyondLastLine: false,
          fontSize: 13,
          fontFamily: '"JetBrains Mono", monospace',
          wordWrap: 'on',
          renderLineHighlight: 'none',
        }}
      />
    </div>
  );
}
