import type { Difficulty, DifficultyConfig } from '../engine/types';

export const GRID_SIZE = 9;
export const BOX_SIZE = 3;
export const TOTAL_CELLS = GRID_SIZE * GRID_SIZE;

export const DIFFICULTY_CONFIGS: Record<Difficulty, DifficultyConfig> = {
  easy: { label: 'Easy', minGivens: 36, maxGivens: 42 },
  medium: { label: 'Medium', minGivens: 28, maxGivens: 35 },
  hard: { label: 'Hard', minGivens: 22, maxGivens: 27 },
  expert: { label: 'Expert', minGivens: 17, maxGivens: 22 },
};
