import { getRow, getCol, getBox } from '../engine/validator';
import { GRID_SIZE } from './constants';

/** Get all cell indices in a row (0-8) */
export function getRowCells(row: number): number[] {
  const cells: number[] = [];
  for (let c = 0; c < GRID_SIZE; c++) {
    cells.push(row * GRID_SIZE + c);
  }
  return cells;
}

/** Get all cell indices in a column (0-8) */
export function getColCells(col: number): number[] {
  const cells: number[] = [];
  for (let r = 0; r < GRID_SIZE; r++) {
    cells.push(r * GRID_SIZE + col);
  }
  return cells;
}

/** Get all cell indices in a box (0-8) */
export function getBoxCells(box: number): number[] {
  const cells: number[] = [];
  const startRow = Math.floor(box / 3) * 3;
  const startCol = (box % 3) * 3;
  for (let r = startRow; r < startRow + 3; r++) {
    for (let c = startCol; c < startCol + 3; c++) {
      cells.push(r * GRID_SIZE + c);
    }
  }
  return cells;
}

export type UnitType = 'row' | 'col' | 'box';

export interface Unit {
  type: UnitType;
  index: number;
  cells: number[];
}

/** Get all 27 units (9 rows + 9 cols + 9 boxes) */
export function getAllUnits(): Unit[] {
  const units: Unit[] = [];
  for (let i = 0; i < GRID_SIZE; i++) {
    units.push({ type: 'row', index: i, cells: getRowCells(i) });
    units.push({ type: 'col', index: i, cells: getColCells(i) });
    units.push({ type: 'box', index: i, cells: getBoxCells(i) });
  }
  return units;
}

/** Get the 3 units (row, col, box) that contain a given cell index */
export function getCellUnits(index: number): Unit[] {
  const row = getRow(index);
  const col = getCol(index);
  const box = getBox(index);
  return [
    { type: 'row', index: row, cells: getRowCells(row) },
    { type: 'col', index: col, cells: getColCells(col) },
    { type: 'box', index: box, cells: getBoxCells(box) },
  ];
}

/** Check if two cells see each other (share row, col, or box) */
export function cellsSeeEachOther(a: number, b: number): boolean {
  if (a === b) return false;
  return getRow(a) === getRow(b) || getCol(a) === getCol(b) || getBox(a) === getBox(b);
}

/** Get all cells that a given cell can see (same row, col, or box, excluding itself) */
export function getCellPeers(index: number): number[] {
  const peers = new Set<number>();
  const row = getRow(index);
  const col = getCol(index);
  const boxStartRow = Math.floor(row / 3) * 3;
  const boxStartCol = Math.floor(col / 3) * 3;

  for (let c = 0; c < GRID_SIZE; c++) {
    peers.add(row * GRID_SIZE + c);
  }
  for (let r = 0; r < GRID_SIZE; r++) {
    peers.add(r * GRID_SIZE + col);
  }
  for (let r = boxStartRow; r < boxStartRow + 3; r++) {
    for (let c = boxStartCol; c < boxStartCol + 3; c++) {
      peers.add(r * GRID_SIZE + c);
    }
  }
  peers.delete(index);
  return [...peers];
}
