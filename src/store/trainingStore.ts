import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { TechniqueId, TechniquePattern } from '../engine/techniques/types';
import type { Grid } from '../engine/types';
import { useGameStore } from './gameStore';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface TechniqueProgress {
  completed: boolean;
  timestamp: number;
}

interface TrainingState {
  activeTechnique: TechniqueId | null;
  currentStep: number;
  showHighlights: boolean;
  detectedPattern: TechniquePattern | null;
  progress: Record<string, TechniqueProgress>;
  chatMessages: ChatMessage[];
  isChatLoading: boolean;
  chatError: string | null;
}

interface TrainingActions {
  startLesson: (id: TechniqueId, grid: Grid) => void;
  nextStep: () => void;
  prevStep: () => void;
  toggleHighlights: () => void;
  setDetectedPattern: (pattern: TechniquePattern | null) => void;
  completeLesson: () => void;
  exitLesson: () => void;
  resetProgress: () => void;
  addChatMessage: (msg: ChatMessage) => void;
  setChatLoading: (loading: boolean) => void;
  setChatError: (error: string | null) => void;
  clearChat: () => void;
}

export const useTrainingStore = create<TrainingState & TrainingActions>()(
  persist(
    (set) => ({
      activeTechnique: null,
      currentStep: 0,
      showHighlights: true,
      detectedPattern: null,
      progress: {},
      chatMessages: [],
      isChatLoading: false,
      chatError: null,

      startLesson: (id, grid) => {
        useGameStore.getState().loadTrainingPuzzle(grid);
        set({
          activeTechnique: id,
          currentStep: 0,
          showHighlights: true,
          detectedPattern: null,
          chatMessages: [],
          isChatLoading: false,
          chatError: null,
        });
      },

      nextStep: () => set((s) => ({ currentStep: s.currentStep + 1 })),

      prevStep: () =>
        set((s) => ({ currentStep: Math.max(0, s.currentStep - 1) })),

      toggleHighlights: () =>
        set((s) => ({ showHighlights: !s.showHighlights })),

      setDetectedPattern: (pattern) => set({ detectedPattern: pattern }),

      completeLesson: () =>
        set((s) => {
          if (!s.activeTechnique) return s;
          return {
            progress: {
              ...s.progress,
              [s.activeTechnique]: { completed: true, timestamp: Date.now() },
            },
          };
        }),

      exitLesson: () => {
        useGameStore.getState().exitTrainingMode();
        set({
          activeTechnique: null,
          currentStep: 0,
          detectedPattern: null,
          chatMessages: [],
          isChatLoading: false,
          chatError: null,
        });
      },

      resetProgress: () => set({ progress: {} }),

      addChatMessage: (msg) =>
        set((s) => ({ chatMessages: [...s.chatMessages, msg], chatError: null })),

      setChatLoading: (isChatLoading) => set({ isChatLoading }),

      setChatError: (chatError) => set({ chatError, isChatLoading: false }),

      clearChat: () => set({ chatMessages: [], chatError: null }),
    }),
    {
      name: 'sudokool-training',
      partialize: (state) => ({ progress: state.progress }),
    }
  )
);
