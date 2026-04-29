import type { Grid, Digit } from './types';
import { getRow, getCol } from './validator';
import { GRID_SIZE, BOX_SIZE, TOTAL_CELLS } from '../utils/constants';

/** Compute candidates for all empty cells based on row/col/box elimination */
export function computeCandidates(grid: Grid): Map<number, Set<Digit>> {
  const candidates = new Map<number, Set<Digit>>();

  for (let i = 0; i < TOTAL_CELLS; i++) {
    if (grid[i] !== 0) continue;

    const possible = new Set<Digit>([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const row = getRow(i);
    const col = getCol(i);
    const boxStartRow = Math.floor(row / BOX_SIZE) * BOX_SIZE;
    const boxStartCol = Math.floor(col / BOX_SIZE) * BOX_SIZE;

    // Eliminate by row
    for (let c = 0; c < GRID_SIZE; c++) {
      const val = grid[row * GRID_SIZE + c];
      if (val !== 0) possible.delete(val as Digit);
    }

    // Eliminate by column
    for (let r = 0; r < GRID_SIZE; r++) {
      const val = grid[r * GRID_SIZE + col];
      if (val !== 0) possible.delete(val as Digit);
    }

    // Eliminate by box
    for (let r = boxStartRow; r < boxStartRow + BOX_SIZE; r++) {
      for (let c = boxStartCol; c < boxStartCol + BOX_SIZE; c++) {
        const val = grid[r * GRID_SIZE + c];
        if (val !== 0) possible.delete(val as Digit);
      }
    }

    candidates.set(i, possible);
  }

  return candidates;
}
