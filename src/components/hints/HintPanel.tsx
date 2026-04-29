import { HintMessage } from './HintMessage';
import { useClaudeHint } from '../../hooks/useClaudeHint';
import { useSettingsStore } from '../../store/settingsStore';
import { IconLightbulb } from '../icons';

export function HintPanel() {
  const { messages, isLoading, error, requestHint, requestMoreDetail, clearHints } =
    useClaudeHint();
  const apiKey = useSettingsStore((s) => s.apiKey);
  const setShowAPIKeyModal = useSettingsStore((s) => s.setShowAPIKeyModal);

  if (!apiKey) {
    return (
      <div className="bg-surface-alt rounded-lg p-4 border border-border-thin card-shadow">
        <h2 className="text-lg font-semibold text-text-primary mb-2">AI Coach</h2>
        <p className="text-sm text-text-secondary mb-3">
          Get technique-based hints from Claude without spoiling the answer.
        </p>
        <button
          onClick={() => setShowAPIKeyModal(true)}
          className="px-4 py-2 rounded-lg bg-cell-input text-white text-sm font-medium hover:opacity-90 transition-colors cursor-pointer"
        >
          Set API Key
        </button>
      </div>
    );
  }

  return (
    <div className="bg-surface-alt rounded-lg border border-border-thin flex flex-col h-[480px] lg:h-[560px] card-shadow">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border-thin">
        <h2 className="text-lg font-semibold text-text-primary">AI Coach</h2>
        {messages.length > 0 && (
          <button
            onClick={clearHints}
            className="text-xs text-text-secondary hover:text-text-primary cursor-pointer"
          >
            Clear
          </button>
        )}
      </div>

      <div className="relative flex-1 overflow-y-auto p-3 space-y-3">
        {messages.length === 0 && !isLoading && (
          <div className="flex flex-col items-center justify-center mt-12 text-text-secondary">
            <IconLightbulb className="mb-2 opacity-40" />
            <p className="text-sm text-center">
              Stuck? Ask for a hint!
            </p>
          </div>
        )}
        {messages.map((msg, i) => (
          <HintMessage key={i} role={msg.role} content={msg.content} />
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-hint-bg border border-hint-border rounded-lg px-3 py-2 text-sm text-text-secondary animate-pulse">
              Thinking...
            </div>
          </div>
        )}
        {error && (
          <div className="text-sm text-cell-conflict-text bg-cell-conflict/20 rounded-lg px-3 py-2">
            {error}
          </div>
        )}
      </div>

      <div className="px-3 py-3 border-t border-border-thin flex gap-2">
        <button
          onClick={requestHint}
          disabled={isLoading}
          className="flex-1 px-4 py-2 rounded-lg bg-cell-input text-white text-sm font-medium hover:opacity-90 disabled:opacity-50 transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          Get Hint
        </button>
        {messages.length > 0 && (
          <button
            onClick={requestMoreDetail}
            disabled={isLoading}
            className="flex-1 px-4 py-2 rounded-lg bg-surface text-text-primary border border-border-thin text-sm font-medium hover:bg-cell-highlighted disabled:opacity-50 transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            More Detail
          </button>
        )}
      </div>
    </div>
  );
}
