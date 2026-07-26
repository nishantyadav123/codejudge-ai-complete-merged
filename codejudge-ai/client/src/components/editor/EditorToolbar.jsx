import { useRef } from 'react';
import toast from 'react-hot-toast';
import {
  FiUpload,
  FiDownload,
  FiCopy,
  FiRotateCcw,
  FiSun,
  FiMoon,
  FiZoomIn,
  FiZoomOut,
  FiPlay,
  FiCpu,
} from 'react-icons/fi';
import LanguageSelector from './LanguageSelector.jsx';
import { getLanguage } from '../../utils/constants.js';

export default function EditorToolbar({
  language,
  onLanguageChange,
  code,
  onCodeChange,
  onReset,
  theme,
  onToggleTheme,
  onIncreaseFontSize,
  onDecreaseFontSize,
  onRun,
  onAnalyze,
  isRunning,
  isAnalyzing,
}) {
  const fileInputRef = useRef(null);
  const currentLang = getLanguage(language);

  const handleUploadClick = () => fileInputRef.current?.click();

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      onCodeChange(String(reader.result ?? ''));
      toast.success(`Loaded ${file.name}`);
    };
    reader.onerror = () => toast.error('Could not read that file');
    reader.readAsText(file);

    e.target.value = ''; // allow re-uploading the same filename later
  };

  const handleDownload = () => {
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `code.${currentLang.extension}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success('Code copied to clipboard');
    } catch {
      toast.error('Could not copy — your browser may have blocked it');
    }
  };

  const handleReset = () => {
    if (window.confirm('Reset to the starter snippet? This discards your current code.')) {
      onReset();
      toast.success('Editor reset');
    }
  };

  return (
    <div className="glass-card p-3 flex flex-wrap items-center gap-2">
      <LanguageSelector value={language} onChange={onLanguageChange} />

      <div className="h-6 w-px bg-slate-200 dark:bg-slate-700 mx-1 hidden sm:block" />

      <input
        ref={fileInputRef}
        type="file"
        accept=".js,.py,.java,.cpp,.txt"
        onChange={handleFileChange}
        className="hidden"
      />
      <ToolbarButton icon={FiUpload} label="Upload" onClick={handleUploadClick} />
      <ToolbarButton icon={FiDownload} label="Download" onClick={handleDownload} />
      <ToolbarButton icon={FiCopy} label="Copy" onClick={handleCopy} />
      <ToolbarButton icon={FiRotateCcw} label="Reset" onClick={handleReset} />

      <div className="h-6 w-px bg-slate-200 dark:bg-slate-700 mx-1 hidden sm:block" />

      <ToolbarButton
        icon={theme === 'vs-dark' ? FiSun : FiMoon}
        label={theme === 'vs-dark' ? 'Light' : 'Dark'}
        onClick={onToggleTheme}
      />
      <ToolbarButton icon={FiZoomOut} label="" title="Decrease font size" onClick={onDecreaseFontSize} />
      <ToolbarButton icon={FiZoomIn} label="" title="Increase font size" onClick={onIncreaseFontSize} />

      <div className="ml-auto flex items-center gap-2">
        <button
          onClick={onAnalyze}
          disabled={isAnalyzing}
          className="btn-secondary text-sm"
          title="Ctrl/Cmd + Enter runs code — Analyze is a separate action"
        >
          <FiCpu size={16} />
          {isAnalyzing ? 'Analyzing...' : 'Analyze Code'}
        </button>
        <button onClick={onRun} disabled={isRunning} className="btn-primary text-sm">
          <FiPlay size={16} />
          {isRunning ? 'Running...' : 'Run Code'}
        </button>
      </div>
    </div>
  );
}

function ToolbarButton({ icon: Icon, label, title, onClick }) {
  return (
    <button
      onClick={onClick}
      title={title || label}
      className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg px-2.5 py-2 transition-colors"
    >
      <Icon size={16} />
      {label && <span className="hidden md:inline">{label}</span>}
    </button>
  );
}
