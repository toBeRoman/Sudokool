import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Theme = 'light' | 'dark' | 'system';
type AppMode = 'game' | 'training';

interface SettingsStore {
  apiKey: string;
  theme: Theme;
  highlightSameNumbers: boolean;
  showAPIKeyModal: boolean;
  appMode: AppMode;
  setApiKey: (key: string) => void;
  setTheme: (theme: Theme) => void;
  setHighlightSameNumbers: (on: boolean) => void;
  setShowAPIKeyModal: (show: boolean) => void;
  setAppMode: (mode: AppMode) => void;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      apiKey: '',
      theme: 'system',
      highlightSameNumbers: false,
      showAPIKeyModal: false,
      appMode: 'game',
      setApiKey: (apiKey) => set({ apiKey }),
      setTheme: (theme) => set({ theme }),
      setHighlightSameNumbers: (highlightSameNumbers) => set({ highlightSameNumbers }),
      setShowAPIKeyModal: (showAPIKeyModal) => set({ showAPIKeyModal }),
      setAppMode: (appMode) => set({ appMode }),
    }),
    {
      name: 'sudokool-settings',
      partialize: (state) => ({ apiKey: state.apiKey, theme: state.theme, highlightSameNumbers: state.highlightSameNumbers, appMode: state.appMode }),
    }
  )
);
