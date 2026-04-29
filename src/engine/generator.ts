import type { Grid, CellValue, Difficulty } from './types';
import { isValidPlacement } from './validator';
import { countSolutions } from './solver';
import { TOTAL_CELLS, DIFFICULTY_CONFIGS } from '../utils/constants';

/** Shuffle an array in-place (Fisher-Yates) */
function shuffle<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Generate a fully solved Sudoku grid */
export function generateFullBoard(): Grid {
  const grid: Grid = new Array(TOTAL_CELLS).fill(0) as Grid;

  function fillBoard(idx: number): boolean {
    while (idx < TOTAL_CELLS && grid[idx] !== 0) idx++;
    if (idx === TOTAL_CELLS) return true;

    const digits = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    for (const num of digits) {
      const value = num as CellValue;
      if (isValidPlacement(grid, idx, value)) {
        grid[idx] = value;
        if (fillBoard(idx + 1)) return true;
        grid[idx] = 0;
      }
    }
    return false;
  }

  fillBoard(0);
  return grid;
}

/** Generate a puzzle by removing cells from a full board. Returns [puzzle, solution]. */
export function generatePuzzle(difficulty: Difficulty): { puzzle: Grid; solution: Grid } {
  const solution = generateFullBoard();
  const puzzle = [...solution] as Grid;
  const config = DIFFICULTY_CONFIGS[difficulty];
  const targetGivens = config.minGivens + Math.floor(Math.random() * (config.maxGivens - config.minGivens + 1));
  let currentGivens = TOTAL_CELLS;

  // Random order of cell indices to try removing
  const indices = shuffle(Array.from({ length: TOTAL_CELLS }, (_, i) => i));

  for (const idx of indices) {
    if (currentGivens <= targetGivens) break;
    if (puzzle[idx] === 0) continue;

    const backup = puzzle[idx];
    puzzle[idx] = 0;

    if (countSolutions(puzzle, 2) === 1) {
      currentGivens--;
    } else {
      puzzle[idx] = backup;
    }
  }

  return { puzzle, solution };
}
