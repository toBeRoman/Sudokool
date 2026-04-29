import { useState, useRef, useEffect, useCallback } from 'react';
import { useTrainingStore } from '../../store/trainingStore';
import { useGameStore } from '../../store/gameStore';
import { useSettingsStore } from '../../store/settingsStore';
import { sendTrainingChat } from '../../services/trainingChatService';
import { getTechnique, TECHNIQUE_EXAMPLES } from '../../engine/techniques/catalog';
import { detectTechnique } from '../../engine/techniques';
import { computeCandidates } from '../../engine/candidates';
import { boardToGrid } from '../../engine/board';
import type { Digit } from '../../engine/types';
import { IconLightbulb } from '../icons';
import { renderMarkdown } from '../../utils/markdown';

export function LessonChat() {
  const activeTechnique = useTrainingStore((s) => s.activeTechnique);
  const chatMessages = useTrainingStore((s) => s.chatMessages);
  const isChatLoading = useTrainingStore((s) => s.isChatLoading);
  const chatError = useTrainingStore((s) => s.chatError);
  const addChatMessage = useTrainingStore((s) => s.addChatMessage);
  const setChatLoading = useTrainingStore((s) => s.setChatLoading);
  const setChatError = useTrainingStore((s) => s.setChatError);
  const clearChat = useTrainingStore((s) => s.clearChat);
  const setDetectedPattern = useTrainingStore((s) => s.setDetectedPattern);
  const apiKey = useSettingsStore((s) => s.apiKey);
  const setShowAPIKeyModal = useSettingsStore((s) => s.setShowAPIKeyModal);

  const board = useGameStore((s) => s.board);
  const loadTrainingPuzzle = useGameStore((s) => s.loadTrainingPuzzle);
  const fillTrainingCandidates = useGameStore((s) => s.fillTrainingCandidates);
  const removeTrainingCandidates = useGameStore((s) => s.removeTrainingCandidates);

  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const technique = activeTechnique ? getTechnique(activeTechnique) : null;

  // Auto-scroll on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatMessages, isChatLoading]);

  // Re-detect pattern when grid changes
  const redetect = useCallback((grid: ReturnType<typeof boardToGrid>) => {
    if (!activeTechnique || !grid) return;
    const candidates = computeCandidates(grid);
    const patterns = detectTechnique(activeTechnique, grid, candidates);
    setDetectedPattern(patterns.length > 0 ? patterns[0] : null);
  }, [activeTechnique, setDetectedPattern]);

  const handleSend = async (directMessage?: string) => {
    const msg = (directMessage ?? input).trim();
    const lessonGrid = boardToGrid(board);
    if (!msg || !apiKey || isChatLoading || !activeTechnique || !technique || !lessonGrid) return;

    if (!directMessage) setInput('');
    addChatMessage({ role: 'user', content: msg });
    setChatLoading(true);

    try {
      const result = await sendTrainingChat(
        apiKey,
        activeTechnique,
        technique.name,
        lessonGrid,
        chatMessages,
        msg
      );

      addChatMessage({ role: 'assistant', content: result.text });

      // If AI sent a new board, apply it
      if (result.newGrid) {
        loadTrainingPuzzle(result.newGrid);
        redetect(result.newGrid);
      }
      // Fill all candidates if requested
      if (result.fillCandidates) {
        fillTrainingCandidates();
      }
      // Remove specific candidates if requested
      if (result.candidateRemovals && result.candidateRemovals.length > 0) {
        removeTrainingCandidates(
          result.candidateRemovals.map((r) => ({
            index: r.index,
            digits: r.digits as Digit[],
          }))
        );
      }
    } catch (e) {
      setChatError(e instanceof Error ? e.message : 'Failed to send message');
    } finally {
      setChatLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleResetBoard = () => {
    if (!activeTechnique) return;
    const example = TECHNIQUE_EXAMPLES[activeTechnique];
    loadTrainingPuzzle([...example.grid]);
    redetect(example.grid);
  };

  if (!apiKey) {
    return (
      <div className="bg-surface-alt rounded-lg p-4 border border-border-thin card-shadow">
        <h3 className="text-sm font-semibold text-text-primary mb-2">AI Tutor</h3>
        <p className="text-xs text-text-secondary mb-3">
          Ask questions about this technique or have the AI create new examples.
        </p>
        <button
          onClick={() => setShowAPIKeyModal(true)}
          className="px-3 py-1.5 rounded-lg bg-cell-input text-white text-xs font-medium hover:opacity-90 transition-colors cursor-pointer"
        >
          Set API Key
        </button>
      </div>
    );
  }

  return (
    <div className="bg-surface-alt rounded-lg border border-border-thin flex flex-col card-shadow h-[320px] lg:h-[380px]">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-border-thin">
        <h3 className="text-sm font-semibold text-text-primary">AI Tutor</h3>
        <div className="flex items-center gap-2">
          <button
            onClick={handleResetBoard}
            className="text-[10px] text-text-secondary hover:text-text-primary cursor-pointer transition-colors"
            title="Reset board to original example"
          >
            Reset Board
          </button>
          {chatMessages.length > 0 && (
            <button
              onClick={clearChat}
              className="text-[10px] text-text-secondary hover:text-text-primary cursor-pointer transition-colors"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-2.5 space-y-2">
        {chatMessages.length === 0 && !isChatLoading && (
          <div className="flex flex-col items-center justify-center mt-6 text-text-secondary">
            <IconLightbulb className="mb-1.5 opacity-30 w-5 h-5" />
            <p className="text-xs text-center px-4">
              Ask about {technique?.name ?? 'this technique'}, request new examples, or get step-by-step guidance.
            </p>
          </div>
        )}

        {chatMessages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}
          >
            {msg.role === 'user' ? (
              <div className="max-w-[88%] px-2.5 py-1.5 rounded-lg text-xs leading-relaxed whitespace-pre-wrap bg-cell-input text-white rounded-br-sm">
                {msg.content}
              </div>
            ) : (
              <div
                className="max-w-[88%] px-2.5 py-1.5 rounded-lg text-xs leading-relaxed bg-hint-bg border border-hint-border text-text-primary rounded-bl-sm markdown-chat"
                dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.content) }}
              />
            )}
          </div>
        ))}

        {isChatLoading && (
          <div className="flex justify-start">
            <div className="bg-hint-bg border border-hint-border rounded-lg px-2.5 py-1.5 text-xs text-text-secondary animate-pulse">
              Thinking...
            </div>
          </div>
        )}

        {chatError && (
          <div className="text-xs text-cell-conflict-text bg-cell-conflict/20 rounded-lg px-2.5 py-1.5">
            {chatError}
          </div>
        )}
      </div>

      {/* Input */}
      <div className="px-2.5 py-2 border-t border-border-thin flex gap-1.5">
        <textarea
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask about this technique..."
          rows={1}
          className="flex-1 resize-none rounded-lg border border-border-thin bg-surface px-2.5 py-1.5 text-xs text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-cell-input transition-colors"
        />
        <button
          onClick={() => handleSend()}
          disabled={!input.trim() || isChatLoading}
          className="px-3 py-1.5 rounded-lg bg-cell-input text-white text-xs font-medium hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          Send
        </button>
      </div>

      {/* Quick action buttons */}
      <div className="px-2.5 pb-2 flex flex-wrap gap-1">
        {[
          'Explain this technique',
          'Show me another example',
          'Where does it apply here?',
        ].map((prompt) => (
          <button
            key={prompt}
            onClick={() => handleSend(prompt)}
            disabled={isChatLoading}
            className="text-[10px] px-2 py-0.5 rounded-full border border-border-thin text-text-secondary hover:bg-cell-highlighted hover:text-text-primary disabled:opacity-40 transition-colors cursor-pointer"
          >
            {prompt}
          </button>
        ))}
      </div>
    </div>
  );
}
