import type { Grid, Digit } from '../../types';
import type { TechniquePattern } from '../types';
import { getAllUnits } from '../../../utils/units';

/** Full House: a unit with 8 filled cells — the remaining cell's value is forced */
export function detectFullHouse(
  grid: Grid,
  candidates: Map<number, Set<Digit>>
): TechniquePattern[] {
  const patterns: TechniquePattern[] = [];
  const units = getAllUnits();

  for (const unit of units) {
    const emptyCells = unit.cells.filter((i) => grid[i] === 0);
    if (emptyCells.length !== 1) continue;

    const cell = emptyCells[0];
    const cands = candidates.get(cell);
    if (!cands || cands.size !== 1) continue;

    const digit = [...cands][0];
    const filledCells = unit.cells.filter((i) => grid[i] !== 0);

    patterns.push({
      highlightCells: [cell, ...filledCells],
      highlightCandidates: new Map([[cell, new Set([digit])]]),
      eliminations: new Map(),
      placements: new Map([[cell, digit]]),
      description: `Full House in ${unit.type} ${unit.index + 1}: R${Math.floor(cell / 9) + 1}C${(cell % 9) + 1} = ${digit}`,
    });
  }

  return patterns;
}

/** Naked Single: a cell with only one candidate */
export function detectNakedSingle(
  _grid: Grid,
  candidates: Map<number, Set<Digit>>
): TechniquePattern[] {
  const patterns: TechniquePattern[] = [];

  for (const [cell, cands] of candidates) {
    if (cands.size !== 1) continue;

    const digit = [...cands][0];
    patterns.push({
      highlightCells: [cell],
      highlightCandidates: new Map([[cell, new Set([digit])]]),
      eliminations: new Map(),
      placements: new Map([[cell, digit]]),
      description: `Naked Single at R${Math.floor(cell / 9) + 1}C${(cell % 9) + 1}: only candidate is ${digit}`,
    });
  }

  return patterns;
}

/** Hidden Single: a digit that appears as candidate in only one cell within a unit */
export function detectHiddenSingle(
  _grid: Grid,
  candidates: Map<number, Set<Digit>>
): TechniquePattern[] {
  const patterns: TechniquePattern[] = [];
  const units = getAllUnits();

  for (const unit of units) {
    for (let d = 1; d <= 9; d++) {
      const digit = d as Digit;
      const cellsWithDigit: number[] = [];

      for (const cell of unit.cells) {
        const cands = candidates.get(cell);
        if (cands && cands.has(digit)) {
          cellsWithDigit.push(cell);
        }
      }

      if (cellsWithDigit.length !== 1) continue;

      const cell = cellsWithDigit[0];
      const cands = candidates.get(cell)!;
      // Skip if it's also a naked single (avoid duplicate)
      if (cands.size === 1) continue;

      patterns.push({
        highlightCells: [cell],
        highlightCandidates: new Map([[cell, new Set([digit])]]),
        eliminations: new Map(),
        placements: new Map([[cell, digit]]),
        description: `Hidden Single in ${unit.type} ${unit.index + 1}: ${digit} can only go in R${Math.floor(cell / 9) + 1}C${(cell % 9) + 1}`,
      });
    }
  }

  return patterns;
}

/** Snyder Notation: digits that have exactly 2 possible locations within a box */
export function detectSnyderNotation(
  grid: Grid,
  candidates: Map<number, Set<Digit>>
): TechniquePattern[] {
  const patterns: TechniquePattern[] = [];
  const units = getAllUnits().filter((u) => u.type === 'box');

  for (const unit of units) {
    for (let d = 1; d <= 9; d++) {
      const digit = d as Digit;
      // Skip if digit already placed in this box
      if (unit.cells.some((i) => grid[i] === digit)) continue;

      const cellsWithDigit: number[] = [];
      for (const cell of unit.cells) {
        const cands = candidates.get(cell);
        if (cands && cands.has(digit)) {
          cellsWithDigit.push(cell);
        }
      }

      if (cellsWithDigit.length !== 2) continue;

      const highlights = new Map<number, Set<Digit>>();
      for (const cell of cellsWithDigit) {
        highlights.set(cell, new Set([digit]));
      }

      patterns.push({
        highlightCells: cellsWithDigit,
        highlightCandidates: highlights,
        eliminations: new Map(),
        placements: new Map(),
        description: `Snyder Notation: ${digit} has exactly 2 locations in box ${unit.index + 1}`,
      });
    }
  }

  return patterns;
}
