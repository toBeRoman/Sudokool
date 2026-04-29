import type { Grid, CellValue } from './types';
import { GRID_SIZE, BOX_SIZE } from '../utils/constants';

/** Get row index from flat index */
export function getRow(index: number): number {
  return Math.floor(index / GRID_SIZE);
}

/** Get column index from flat index */
export function getCol(index: number): number {
  return index % GRID_SIZE;
}

/** Get box index (0-8) from flat index */
export function getBox(index: number): number {
  const row = getRow(index);
  const col = getCol(index);
  return Math.floor(row / BOX_SIZE) * BOX_SIZE + Math.floor(col / BOX_SIZE);
}

/** Check if placing value at index is valid (no row/col/box conflicts) */
export function isValidPlacement(grid: Grid, index: number, value: CellValue): boolean {
  if (value === 0) return true;
  const row = getRow(index);
  const col = getCol(index);
  const boxStartRow = Math.floor(row / BOX_SIZE) * BOX_SIZE;
  const boxStartCol = Math.floor(col / BOX_SIZE) * BOX_SIZE;

  for (let i = 0; i < GRID_SIZE; i++) {
    // Check row
    const rowIdx = row * GRID_SIZE + i;
    if (rowIdx !== index && grid[rowIdx] === value) return false;
    // Check column
    const colIdx = i * GRID_SIZE + col;
    if (colIdx !== index && grid[colIdx] === value) return false;
  }

  // Check box
  for (let r = boxStartRow; r < boxStartRow + BOX_SIZE; r++) {
    for (let c = boxStartCol; c < boxStartCol + BOX_SIZE; c++) {
      const boxIdx = r * GRID_SIZE + c;
      if (boxIdx !== index && grid[boxIdx] === value) return false;
    }
  }

  return true;
}

/** Find all cells that conflict with the given cell */
export function findConflicts(grid: Grid): Set<number> {
  const conflicts = new Set<number>();

  for (let i = 0; i < grid.length; i++) {
    if (grid[i] === 0) continue;
    if (!isValidPlacement(grid, i, grid[i])) {
      conflicts.add(i);
    }
  }

  return conflicts;
}
