import { useState } from 'react';
import toast from 'react-hot-toast';
import EditorToolbar from '../components/editor/EditorToolbar.jsx';
import CodeEditor from '../components/editor/CodeEditor.jsx';
import OutputPanel from '../components/editor/OutputPanel.jsx';
import ReviewPanel from '../components/editor/ReviewPanel.jsx';
import useEditorSettings from '../hooks/useEditorSettings.js';
import executionService from '../services/executionService.js';
import analysisService from '../services/analysisService.js';

export default function EditorPage() {
  const {
    language,
    setLanguage,
    theme,
    toggleTheme,
    fontSize,
    increaseFontSize,
    decreaseFontSize,
    code,
    setCode,
    resetCode,
  } = useEditorSettings();

  const [stdin, setStdin] = useState('');
  const [result, setResult] = useState(null);
  const [review, setReview] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleRun = async () => {
    if (isRunning) return;
    setIsRunning(true);

    try {
      const { result: execResult } = await executionService.runCode({ language, code, stdin });
      setResult(execResult);

      if (execResult.isAccepted) {
        toast.success(`Ran successfully — ${execResult.status}`);
      } else {
        toast(execResult.status, { icon: '⚠️' });
      }
    } catch (error) {
      const message =
        error.response?.data?.message || error.message || 'Could not run code. Please try again.';
      toast.error(message);
    } finally {
      setIsRunning(false);
    }
  };

  const handleAnalyze = async () => {
    if (isAnalyzing) return;
    setIsAnalyzing(true);

    try {
      // Pass along the last Judge0 run (if any) so Gemini's review has
      // real stdout/stderr to reason about, not just static code.
      const { review: aiReview } = await analysisService.analyzeCode({
        language,
        code,
        executionResult: result,
      });
      setReview(aiReview);
      toast.success(`Review ready — scored ${aiReview.score}/100`);
    } catch (error) {
      const message =
        error.response?.data?.message || error.message || 'Could not analyze code. Please try again.';
      toast.error(message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSave = () => {
    toast.success('Saved locally — auto-saves as you type', { id: 'editor-save' });
  };

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-bold font-display">Code Editor</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Write, run, and get AI feedback on your code. Auto-saves as you type.
        </p>
      </div>

      <div className="flex flex-col gap-4 h-[calc(100vh-14rem)] lg:h-[calc(100vh-10rem)]">
        <EditorToolbar
          language={language}
          onLanguageChange={setLanguage}
          code={code}
          onCodeChange={setCode}
          onReset={resetCode}
          theme={theme}
          onToggleTheme={toggleTheme}
          onIncreaseFontSize={increaseFontSize}
          onDecreaseFontSize={decreaseFontSize}
          onRun={handleRun}
          onAnalyze={handleAnalyze}
          isRunning={isRunning}
          isAnalyzing={isAnalyzing}
        />

        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 glass-card p-1 min-h-[320px] overflow-hidden">
            <CodeEditor
              language={language}
              value={code}
              onChange={setCode}
              theme={theme}
              fontSize={fontSize}
              onRun={handleRun}
              onSave={handleSave}
            />
          </div>

          <OutputPanel stdin={stdin} onStdinChange={setStdin} result={result} />
        </div>
      </div>

      {(review || isAnalyzing) && <ReviewPanel review={review} isAnalyzing={isAnalyzing} />}
    </div>
  );
}
