export type Digit = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type CellValue = Digit | 0;

export type CellColor = 'gray' | 'red' | 'orange' | 'yellow' | 'green' | 'teal' | 'blue' | 'purple' | 'pink';

export const CELL_COLORS: CellColor[] = ['gray', 'red', 'orange', 'yellow', 'green', 'teal', 'blue', 'purple', 'pink'];

export interface Cell {
  value: CellValue;
  given: boolean;
  cornerMarks: Set<Digit>;
  centerMarks: Set<Digit>;
  /** Alias for cornerMarks (backward compat) */
  pencilMarks: Set<Digit>;
  color: CellColor | null;
}

export type Board = Cell[];

/** Flat 81-element grid of raw values (for engine operations) */
export type Grid = CellValue[];

export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert';

export interface DifficultyConfig {
  label: string;
  minGivens: number;
  maxGivens: number;
}

export interface Conflict {
  index: number;
  reason: 'row' | 'col' | 'box';
}

export type InputMode = 'digit' | 'corner' | 'center' | 'color';

export interface GameState {
  board: Board;
  solution: Grid;
  difficulty: Difficulty;
  selectedCells: Set<number>;
  lastSelectedCell: number | null;
  inputMode: InputMode;
  selectedColor: CellColor;
  conflicts: Set<number>;
  isComplete: boolean;
  history: Board[];
  historyIndex: number;
  timer: number;
  isRunning: boolean;
}
