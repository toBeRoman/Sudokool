import { create } from 'zustand';
import type { TechniqueId, TechniquePattern } from '../engine/techniques/types';
export interface TutorDetection {
  techniqueId: TechniqueId;
  pattern: TechniquePattern;
}

interface TutorStore {
  enabled: boolean;
  showHighlights: boolean;
  hintsRevealed: boolean;
  detections: TutorDetection[];
  selectedIndex: number;
  puzzleSolved: boolean;

  enable: () => void;
  disable: () => void;
  toggle: () => void;
  toggleHighlights: () => void;
  toggleHintsRevealed: () => void;
  setDetections: (detections: TutorDetection[]) => void;
  setSelectedIndex: (index: number) => void;
  setPuzzleSolved: (solved: boolean) => void;
  reset: () => void;
}

export const useTutorStore = create<TutorStore>((set, get) => ({
  enabled: false,
  showHighlights: true,
  hintsRevealed: false,
  detections: [],
  selectedIndex: 0,
  puzzleSolved: false,

  enable: () => {
    set({ enabled: true });
  },

  disable: () => {
    set({ enabled: false });
  },

  toggle: () => {
    if (get().enabled) {
      get().disable();
    } else {
      get().enable();
    }
  },

  toggleHighlights: () => set((s) => ({ showHighlights: !s.showHighlights })),

  toggleHintsRevealed: () => set((s) => ({ hintsRevealed: !s.hintsRevealed })),

  setDetections: (detections) => set({ detections, selectedIndex: 0, hintsRevealed: false }),

  setSelectedIndex: (index) => set({ selectedIndex: index }),

  setPuzzleSolved: (solved) => set({ puzzleSolved: solved }),

  reset: () =>
    set({
      detections: [],
      selectedIndex: 0,
      hintsRevealed: false,
      puzzleSolved: false,
    }),
}));
