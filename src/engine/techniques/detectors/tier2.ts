import type { Grid, Digit } from '../../types';
import type { TechniquePattern } from '../types';
import { getAllUnits } from '../../../utils/units';
import { getBox } from '../../validator';
import { getBoxCells, getRowCells, getColCells } from '../../../utils/units';

/** Naked Pair: 2 cells in a unit with the same 2 candidates → eliminate those digits from other cells */
export function detectNakedPair(
  _grid: Grid,
  candidates: Map<number, Set<Digit>>
): TechniquePattern[] {
  const patterns: TechniquePattern[] = [];
  const units = getAllUnits();

  for (const unit of units) {
    const emptyCells = unit.cells.filter((i) => candidates.has(i));

    for (let i = 0; i < emptyCells.length; i++) {
      const c1 = emptyCells[i];
      const cands1 = candidates.get(c1)!;
      if (cands1.size !== 2) continue;

      for (let j = i + 1; j < emptyCells.length; j++) {
        const c2 = emptyCells[j];
        const cands2 = candidates.get(c2)!;
        if (cands2.size !== 2) continue;

        // Check same candidates
        const digits1 = [...cands1];
        const digits2 = [...cands2];
        if (digits1[0] !== digits2[0] || digits1[1] !== digits2[1]) continue;

        // Find eliminations in other cells of this unit
        const eliminations = new Map<number, Set<Digit>>();
        for (const cell of emptyCells) {
          if (cell === c1 || cell === c2) continue;
          const cands = candidates.get(cell)!;
          const toElim = new Set<Digit>();
          for (const d of digits1) {
            if (cands.has(d)) toElim.add(d);
          }
          if (toElim.size > 0) eliminations.set(cell, toElim);
        }

        if (eliminations.size === 0) continue;

        const highlights = new Map<number, Set<Digit>>();
        highlights.set(c1, new Set(digits1 as Digit[]));
        highlights.set(c2, new Set(digits2 as Digit[]));

        patterns.push({
          highlightCells: [c1, c2],
          highlightCandidates: highlights,
          eliminations,
          placements: new Map(),
          description: `Naked Pair {${digits1.join(',')}} in ${unit.type} ${unit.index + 1} at R${Math.floor(c1 / 9) + 1}C${(c1 % 9) + 1} and R${Math.floor(c2 / 9) + 1}C${(c2 % 9) + 1}`,
        });
      }
    }
  }

  return patterns;
}

/** Naked Triple: 3 cells in a unit whose union of candidates has exactly 3 digits */
export function detectNakedTriple(
  _grid: Grid,
  candidates: Map<number, Set<Digit>>
): TechniquePattern[] {
  const patterns: TechniquePattern[] = [];
  const units = getAllUnits();

  for (const unit of units) {
    const emptyCells = unit.cells.filter(
      (i) => candidates.has(i) && candidates.get(i)!.size <= 3
    );
    if (emptyCells.length < 3) continue;

    for (let i = 0; i < emptyCells.length; i++) {
      for (let j = i + 1; j < emptyCells.length; j++) {
        for (let k = j + 1; k < emptyCells.length; k++) {
          const cells = [emptyCells[i], emptyCells[j], emptyCells[k]];
          const union = new Set<Digit>();
          for (const c of cells) {
            for (const d of candidates.get(c)!) union.add(d);
          }
          if (union.size !== 3) continue;

          const eliminations = new Map<number, Set<Digit>>();
          const allEmpty = unit.cells.filter((i) => candidates.has(i));
          for (const cell of allEmpty) {
            if (cells.includes(cell)) continue;
            const cands = candidates.get(cell)!;
            const toElim = new Set<Digit>();
            for (const d of union) {
              if (cands.has(d)) toElim.add(d);
            }
            if (toElim.size > 0) eliminations.set(cell, toElim);
          }

          if (eliminations.size === 0) continue;

          const highlights = new Map<number, Set<Digit>>();
          for (const c of cells) {
            highlights.set(c, new Set(candidates.get(c)!));
          }

          const digits = [...union].sort();
          patterns.push({
            highlightCells: cells,
            highlightCandidates: highlights,
            eliminations,
            placements: new Map(),
            description: `Naked Triple {${digits.join(',')}} in ${unit.type} ${unit.index + 1}`,
          });
        }
      }
    }
  }

  return patterns;
}

/** Hidden Pair: 2 digits confined to exactly 2 cells in a unit */
export function detectHiddenPair(
  _grid: Grid,
  candidates: Map<number, Set<Digit>>
): TechniquePattern[] {
  const patterns: TechniquePattern[] = [];
  const units = getAllUnits();

  for (const unit of units) {
    // Map each digit to cells where it appears
    const digitCells = new Map<Digit, number[]>();
    for (let d = 1; d <= 9; d++) {
      const digit = d as Digit;
      const cells: number[] = [];
      for (const cell of unit.cells) {
        const cands = candidates.get(cell);
        if (cands && cands.has(digit)) cells.push(cell);
      }
      if (cells.length === 2) digitCells.set(digit, cells);
    }

    const digits = [...digitCells.keys()];
    for (let i = 0; i < digits.length; i++) {
      for (let j = i + 1; j < digits.length; j++) {
        const d1 = digits[i];
        const d2 = digits[j];
        const cells1 = digitCells.get(d1)!;
        const cells2 = digitCells.get(d2)!;

        if (cells1[0] !== cells2[0] || cells1[1] !== cells2[1]) continue;

        // Found hidden pair — eliminate other candidates from these cells
        const pairDigits = new Set<Digit>([d1, d2]);
        const eliminations = new Map<number, Set<Digit>>();

        for (const cell of cells1) {
          const cands = candidates.get(cell)!;
          const toElim = new Set<Digit>();
          for (const d of cands) {
            if (!pairDigits.has(d)) toElim.add(d);
          }
          if (toElim.size > 0) eliminations.set(cell, toElim);
        }

        if (eliminations.size === 0) continue;

        const highlights = new Map<number, Set<Digit>>();
        for (const cell of cells1) {
          highlights.set(cell, new Set(pairDigits));
        }

        patterns.push({
          highlightCells: cells1,
          highlightCandidates: highlights,
          eliminations,
          placements: new Map(),
          description: `Hidden Pair {${d1},${d2}} in ${unit.type} ${unit.index + 1}`,
        });
      }
    }
  }

  return patterns;
}

/** Hidden Triple: 3 digits confined to exactly 3 cells in a unit */
export function detectHiddenTriple(
  _grid: Grid,
  candidates: Map<number, Set<Digit>>
): TechniquePattern[] {
  const patterns: TechniquePattern[] = [];
  const units = getAllUnits();

  for (const unit of units) {
    const digitCells = new Map<Digit, number[]>();
    for (let d = 1; d <= 9; d++) {
      const digit = d as Digit;
      const cells: number[] = [];
      for (const cell of unit.cells) {
        const cands = candidates.get(cell);
        if (cands && cands.has(digit)) cells.push(cell);
      }
      if (cells.length >= 2 && cells.length <= 3) digitCells.set(digit, cells);
    }

    const digits = [...digitCells.keys()];
    if (digits.length < 3) continue;

    for (let i = 0; i < digits.length; i++) {
      for (let j = i + 1; j < digits.length; j++) {
        for (let k = j + 1; k < digits.length; k++) {
          const d1 = digits[i], d2 = digits[j], d3 = digits[k];
          const cellUnion = new Set<number>();
          for (const c of digitCells.get(d1)!) cellUnion.add(c);
          for (const c of digitCells.get(d2)!) cellUnion.add(c);
          for (const c of digitCells.get(d3)!) cellUnion.add(c);

          if (cellUnion.size !== 3) continue;

          const tripleDigits = new Set<Digit>([d1, d2, d3]);
          const cells = [...cellUnion];
          const eliminations = new Map<number, Set<Digit>>();

          for (const cell of cells) {
            const cands = candidates.get(cell)!;
            const toElim = new Set<Digit>();
            for (const d of cands) {
              if (!tripleDigits.has(d)) toElim.add(d);
            }
            if (toElim.size > 0) eliminations.set(cell, toElim);
          }

          if (eliminations.size === 0) continue;

          const highlights = new Map<number, Set<Digit>>();
          for (const cell of cells) {
            highlights.set(cell, new Set(tripleDigits));
          }

          patterns.push({
            highlightCells: cells,
            highlightCandidates: highlights,
            eliminations,
            placements: new Map(),
            description: `Hidden Triple {${d1},${d2},${d3}} in ${unit.type} ${unit.index + 1}`,
          });
        }
      }
    }
  }

  return patterns;
}

/** Pointing Pair: candidates in a box aligned in one row/col → eliminate from rest of that row/col */
export function detectPointingPair(
  _grid: Grid,
  candidates: Map<number, Set<Digit>>
): TechniquePattern[] {
  const patterns: TechniquePattern[] = [];

  for (let box = 0; box < 9; box++) {
    const boxCells = getBoxCells(box);

    for (let d = 1; d <= 9; d++) {
      const digit = d as Digit;
      const cellsWithDigit = boxCells.filter((i) => {
        const cands = candidates.get(i);
        return cands && cands.has(digit);
      });

      if (cellsWithDigit.length < 2 || cellsWithDigit.length > 3) continue;

      // Check if all in same row
      const rows = new Set(cellsWithDigit.map((i) => Math.floor(i / 9)));
      if (rows.size === 1) {
        const row = [...rows][0];
        const rowCells = getRowCells(row);
        const eliminations = new Map<number, Set<Digit>>();

        for (const cell of rowCells) {
          if (getBox(cell) === box) continue;
          const cands = candidates.get(cell);
          if (cands && cands.has(digit)) {
            eliminations.set(cell, new Set([digit]));
          }
        }

        if (eliminations.size > 0) {
          const highlights = new Map<number, Set<Digit>>();
          for (const c of cellsWithDigit) highlights.set(c, new Set([digit]));

          patterns.push({
            highlightCells: cellsWithDigit,
            highlightCandidates: highlights,
            eliminations,
            placements: new Map(),
            description: `Pointing Pair: ${digit} in box ${box + 1} points along row ${row + 1}`,
          });
        }
      }

      // Check if all in same col
      const cols = new Set(cellsWithDigit.map((i) => i % 9));
      if (cols.size === 1) {
        const col = [...cols][0];
        const colCells = getColCells(col);
        const eliminations = new Map<number, Set<Digit>>();

        for (const cell of colCells) {
          if (getBox(cell) === box) continue;
          const cands = candidates.get(cell);
          if (cands && cands.has(digit)) {
            eliminations.set(cell, new Set([digit]));
          }
        }

        if (eliminations.size > 0) {
          const highlights = new Map<number, Set<Digit>>();
          for (const c of cellsWithDigit) highlights.set(c, new Set([digit]));

          patterns.push({
            highlightCells: cellsWithDigit,
            highlightCandidates: highlights,
            eliminations,
            placements: new Map(),
            description: `Pointing Pair: ${digit} in box ${box + 1} points along column ${col + 1}`,
          });
        }
      }
    }
  }

  return patterns;
}

/** Box/Line Reduction: candidates in a row/col confined to one box → eliminate from rest of box */
export function detectBoxLineReduction(
  _grid: Grid,
  candidates: Map<number, Set<Digit>>
): TechniquePattern[] {
  const patterns: TechniquePattern[] = [];
  const units = getAllUnits().filter((u) => u.type === 'row' || u.type === 'col');

  for (const unit of units) {
    for (let d = 1; d <= 9; d++) {
      const digit = d as Digit;
      const cellsWithDigit = unit.cells.filter((i) => {
        const cands = candidates.get(i);
        return cands && cands.has(digit);
      });

      if (cellsWithDigit.length < 2 || cellsWithDigit.length > 3) continue;

      const boxes = new Set(cellsWithDigit.map((i) => getBox(i)));
      if (boxes.size !== 1) continue;

      const box = [...boxes][0];
      const boxCells = getBoxCells(box);
      const eliminations = new Map<number, Set<Digit>>();

      for (const cell of boxCells) {
        if (cellsWithDigit.includes(cell)) continue;
        const cands = candidates.get(cell);
        if (cands && cands.has(digit)) {
          eliminations.set(cell, new Set([digit]));
        }
      }

      if (eliminations.size === 0) continue;

      const highlights = new Map<number, Set<Digit>>();
      for (const c of cellsWithDigit) highlights.set(c, new Set([digit]));

      patterns.push({
        highlightCells: cellsWithDigit,
        highlightCandidates: highlights,
        eliminations,
        placements: new Map(),
        description: `Box/Line Reduction: ${digit} in ${unit.type} ${unit.index + 1} is confined to box ${box + 1}`,
      });
    }
  }

  return patterns;
}
