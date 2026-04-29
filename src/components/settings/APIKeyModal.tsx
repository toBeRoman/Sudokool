import { useState } from 'react';
import Anthropic from '@anthropic-ai/sdk';
import { useSettingsStore } from '../../store/settingsStore';
import { IconKey } from '../icons';

export function APIKeyModal() {
  const showModal = useSettingsStore((s) => s.showAPIKeyModal);
  const setShowModal = useSettingsStore((s) => s.setShowAPIKeyModal);
  const setApiKey = useSettingsStore((s) => s.setApiKey);
  const currentKey = useSettingsStore((s) => s.apiKey);
  const [key, setKey] = useState(currentKey);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<'success' | 'error' | null>(null);

  if (!showModal) return null;

  const handleSave = () => {
    setApiKey(key.trim());
    setShowModal(false);
    setTestResult(null);
  };

  const handleTest = async () => {
    if (!key.trim()) return;
    setTesting(true);
    setTestResult(null);
    try {
      const client = new Anthropic({
        apiKey: key.trim(),
        dangerouslyAllowBrowser: true,
      });
      await client.messages.create({
        model: 'claude-sonnet-4-5-20250929',
        max_tokens: 10,
        messages: [{ role: 'user', content: 'Hi' }],
      });
      setTestResult('success');
    } catch {
      setTestResult('error');
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="fixed inset-0 backdrop-blur-sm bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-surface rounded-xl shadow-2xl max-w-md w-full p-6 animate-fade-in">
        <div className="flex items-center gap-2 mb-1">
          <IconKey className="text-text-secondary" />
          <h2 className="text-lg font-bold text-text-primary">Anthropic API Key</h2>
        </div>
        <p className="text-sm text-text-secondary mb-4">
          Your key is stored locally in your browser and sent directly to Anthropic's API. It never touches any other server.
        </p>

        <input
          type="password"
          value={key}
          onChange={(e) => {
            setKey(e.target.value);
            setTestResult(null);
          }}
          placeholder="sk-ant-..."
          className="w-full px-3 py-2 rounded-lg border border-border-thin bg-surface-alt text-text-primary text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-cell-input"
        />

        {testResult === 'success' && (
          <p className="text-sm text-green-600 mb-3">Key is valid!</p>
        )}
        {testResult === 'error' && (
          <p className="text-sm text-cell-conflict-text mb-3">Invalid key or API error.</p>
        )}

        <div className="flex gap-2 justify-end">
          <button
            onClick={() => {
              setShowModal(false);
              setTestResult(null);
            }}
            className="px-4 py-2 rounded-lg text-sm text-text-secondary hover:bg-surface-alt transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleTest}
            disabled={!key.trim() || testing}
            className="px-4 py-2 rounded-lg text-sm border border-border-thin text-text-primary hover:bg-surface-alt disabled:opacity-50 transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            {testing ? 'Testing...' : 'Test'}
          </button>
          <button
            onClick={handleSave}
            disabled={!key.trim()}
            className="px-4 py-2 rounded-lg text-sm bg-cell-input text-white font-medium hover:opacity-90 disabled:opacity-50 transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
