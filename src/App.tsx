import { GameLayout } from './components/layout/GameLayout';
import { TrainingLayout } from './components/training/TrainingLayout';
import { APIKeyModal } from './components/settings/APIKeyModal';
import { ThemeToggle } from './components/settings/ThemeToggle';
import { useTheme } from './hooks/useTheme';
import { useKeyboardInput } from './hooks/useKeyboardInput';
import { useSettingsStore } from './store/settingsStore';

export default function App() {
  useTheme();
  useKeyboardInput();

  const appMode = useSettingsStore((s) => s.appMode);
  const setAppMode = useSettingsStore((s) => s.setAppMode);

  return (
    <>
      <div className="fixed top-3 right-3 z-50 flex items-center gap-2">
        <div className="flex rounded-lg overflow-hidden border border-border-thin card-shadow">
          <button
            onClick={() => setAppMode('game')}
            className={`px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              appMode === 'game'
                ? 'bg-cell-input text-white'
                : 'bg-surface text-text-secondary hover:bg-surface-alt'
            }`}
          >
            Play
          </button>
          <button
            onClick={() => setAppMode('training')}
            className={`px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              appMode === 'training'
                ? 'bg-cell-input text-white'
                : 'bg-surface text-text-secondary hover:bg-surface-alt'
            }`}
          >
            Learn
          </button>
        </div>
        <ThemeToggle />
      </div>
      {appMode === 'game' ? <GameLayout /> : <TrainingLayout />}
      <APIKeyModal />
    </>
  );
}
