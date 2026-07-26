import { useCallback } from 'react';
import useLocalStorage from './useLocalStorage.js';
import { STARTER_CODE } from '../utils/constants.js';

const MIN_FONT_SIZE = 12;
const MAX_FONT_SIZE = 22;

/**
 * Centralizes every piece of state the editor page needs that should
 * survive a refresh: theme, font size, last-used language, and the code
 * itself (kept per-language so switching languages never loses work).
 */
export default function useEditorSettings() {
  const [language, setLanguage] = useLocalStorage('cj_editor_language', 'javascript');
  const [theme, setTheme] = useLocalStorage('cj_editor_theme', 'vs-dark');
  const [fontSize, setFontSize] = useLocalStorage('cj_editor_font_size', 14);
  const [codeByLanguage, setCodeByLanguage] = useLocalStorage('cj_editor_code', STARTER_CODE);

  const code = codeByLanguage[language] ?? STARTER_CODE[language] ?? '';

  const setCode = useCallback(
    (newCode) => {
      setCodeByLanguage((prev) => ({ ...prev, [language]: newCode }));
    },
    [language, setCodeByLanguage]
  );

  const resetCode = useCallback(() => {
    setCodeByLanguage((prev) => ({ ...prev, [language]: STARTER_CODE[language] }));
  }, [language, setCodeByLanguage]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'vs-dark' ? 'light' : 'vs-dark'));
  }, [setTheme]);

  const increaseFontSize = useCallback(() => {
    setFontSize((prev) => Math.min(prev + 1, MAX_FONT_SIZE));
  }, [setFontSize]);

  const decreaseFontSize = useCallback(() => {
    setFontSize((prev) => Math.max(prev - 1, MIN_FONT_SIZE));
  }, [setFontSize]);

  return {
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
  };
}
