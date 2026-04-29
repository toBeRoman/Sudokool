import type { Grid, CellValue } from './types';
import { isValidPlacement } from './validator';
import { TOTAL_CELLS } from '../utils/constants';

/** Solve the grid in-place using backtracking. Returns true if solved. */
export function solve(grid: Grid): boolean {
  const emptyIdx = grid.indexOf(0);
  if (emptyIdx === -1) return true;

  for (let num = 1; num <= 9; num++) {
    const value = num as CellValue;
    if (isValidPlacement(grid, emptyIdx, value)) {
      grid[emptyIdx] = value;
      if (solve(grid)) return true;
      grid[emptyIdx] = 0;
    }
  }

  return false;
}

/**
 * Count solutions up to `limit`. Returns early once limit is reached.
 * Used to verify puzzle uniqueness (limit=2, check result === 1).
 */
export function countSolutions(grid: Grid, limit: number = 2): number {
  const copy = [...grid] as Grid;
  let count = 0;

  function backtrack(idx: number): boolean {
    // Find next empty cell from idx
    while (idx < TOTAL_CELLS && copy[idx] !== 0) idx++;
    if (idx === TOTAL_CELLS) {
      count++;
      return count >= limit;
    }

    for (let num = 1; num <= 9; num++) {
      const value = num as CellValue;
      if (isValidPlacement(copy, idx, value)) {
        copy[idx] = value;
        if (backtrack(idx + 1)) return true;
        copy[idx] = 0;
      }
    }

    return false;
  }

  backtrack(0);
  return count;
}
