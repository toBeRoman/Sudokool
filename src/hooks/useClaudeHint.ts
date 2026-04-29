import { useHintStore } from '../store/hintStore';
import { useSettingsStore } from '../store/settingsStore';
import { useGameStore } from '../store/gameStore';
import { boardToGrid } from '../engine/board';
import { computeCandidates } from '../engine/candidates';
import { formatBoardForAI } from '../utils/formatBoard';
import { requestHint as callClaude } from '../services/claudeService';

export function useClaudeHint() {
  const messages = useHintStore((s) => s.messages);
  const isLoading = useHintStore((s) => s.isLoading);
  const error = useHintStore((s) => s.error);
  const addMessage = useHintStore((s) => s.addMessage);
  const setLoading = useHintStore((s) => s.setLoading);
  const setError = useHintStore((s) => s.setError);
  const clearHints = useHintStore((s) => s.clear);
  const apiKey = useSettingsStore((s) => s.apiKey);
  const board = useGameStore((s) => s.board);

  const requestHint = async () => {
    if (!apiKey || isLoading) return;

    const grid = boardToGrid(board);
    const candidates = computeCandidates(grid);
    const boardText = formatBoardForAI(grid, candidates, board);

    const userMsg = 'Give me a hint for the next step.';
    addMessage({ role: 'user', content: userMsg });
    setLoading(true);

    try {
      const response = await callClaude(apiKey, boardText, [
        ...messages,
        { role: 'user', content: userMsg },
      ]);
      addMessage({ role: 'assistant', content: response });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to get hint');
    } finally {
      setLoading(false);
    }
  };

  const requestMoreDetail = async () => {
    if (!apiKey || isLoading || messages.length === 0) return;

    const grid = boardToGrid(board);
    const candidates = computeCandidates(grid);
    const boardText = formatBoardForAI(grid, candidates, board);

    const userMsg = 'Can you give me more detail about that technique?';
    addMessage({ role: 'user', content: userMsg });
    setLoading(true);

    try {
      const response = await callClaude(apiKey, boardText, [
        ...messages,
        { role: 'user', content: userMsg },
      ]);
      addMessage({ role: 'assistant', content: response });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to get hint');
    } finally {
      setLoading(false);
    }
  };

  return { messages, isLoading, error, requestHint, requestMoreDetail, clearHints };
}
