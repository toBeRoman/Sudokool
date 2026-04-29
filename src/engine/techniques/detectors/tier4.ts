import type { Grid, Digit } from '../../types';
import type { TechniquePattern } from '../types';
import { getRowCells, getColCells, cellsSeeEachOther, getAllUnits, getCellPeers } from '../../../utils/units';
import { getRow, getCol, getBox } from '../../validator';

/** Jellyfish: digit in 2-4 positions in 4 rows, all within 4 columns (or vice versa) */
export function detectJellyfish(
  _grid: Grid,
  candidates: Map<number, Set<Digit>>
): TechniquePattern[] {
  const patterns: TechniquePattern[] = [];

  for (let d = 1; d <= 9; d++) {
    const digit = d as Digit;

    // Check rows
    const rowPositions: Map<number, number[]> = new Map();
    for (let r = 0; r < 9; r++) {
      const cells = getRowCells(r).filter((i) => candidates.get(i)?.has(digit));
      if (cells.length >= 2 && cells.length <= 4) rowPositions.set(r, cells);
    }

    const rows = [...rowPositions.keys()];
    for (let a = 0; a < rows.length; a++) {
      for (let b = a + 1; b < rows.length; b++) {
        for (let c = b + 1; c < rows.length; c++) {
          for (let dd = c + 1; dd < rows.length; dd++) {
            const allCells = [
              ...rowPositions.get(rows[a])!,
              ...rowPositions.get(rows[b])!,
              ...rowPositions.get(rows[c])!,
              ...rowPositions.get(rows[dd])!,
            ];
            const colSet = new Set(allCells.map((i) => getCol(i)));
            if (colSet.size !== 4) continue;

            const eliminations = new Map<number, Set<Digit>>();
            for (const col of colSet) {
              for (const cell of getColCells(col)) {
                if (allCells.includes(cell)) continue;
                if (candidates.get(cell)?.has(digit)) {
                  eliminations.set(cell, new Set([digit]));
                }
              }
            }

            if (eliminations.size === 0) continue;

            const highlights = new Map<number, Set<Digit>>();
            for (const cell of allCells) highlights.set(cell, new Set([digit]));

            patterns.push({
              highlightCells: allCells,
              highlightCandidates: highlights,
              eliminations,
              placements: new Map(),
              description: `Jellyfish on ${digit}: rows ${[rows[a], rows[b], rows[c], rows[dd]].map((r) => r + 1).join(',')}`,
            });
          }
        }
      }
    }

    // Check columns
    const colPositions: Map<number, number[]> = new Map();
    for (let c = 0; c < 9; c++) {
      const cells = getColCells(c).filter((i) => candidates.get(i)?.has(digit));
      if (cells.length >= 2 && cells.length <= 4) colPositions.set(c, cells);
    }

    const colKeys = [...colPositions.keys()];
    for (let a = 0; a < colKeys.length; a++) {
      for (let b = a + 1; b < colKeys.length; b++) {
        for (let c = b + 1; c < colKeys.length; c++) {
          for (let dd = c + 1; dd < colKeys.length; dd++) {
            const allCells = [
              ...colPositions.get(colKeys[a])!,
              ...colPositions.get(colKeys[b])!,
              ...colPositions.get(colKeys[c])!,
              ...colPositions.get(colKeys[dd])!,
            ];
            const rowSet = new Set(allCells.map((i) => getRow(i)));
            if (rowSet.size !== 4) continue;

            const eliminations = new Map<number, Set<Digit>>();
            for (const row of rowSet) {
              for (const cell of getRowCells(row)) {
                if (allCells.includes(cell)) continue;
                if (candidates.get(cell)?.has(digit)) {
                  eliminations.set(cell, new Set([digit]));
                }
              }
            }

            if (eliminations.size === 0) continue;

            const highlights = new Map<number, Set<Digit>>();
            for (const cell of allCells) highlights.set(cell, new Set([digit]));

            patterns.push({
              highlightCells: allCells,
              highlightCandidates: highlights,
              eliminations,
              placements: new Map(),
              description: `Jellyfish on ${digit}: columns ${[colKeys[a], colKeys[b], colKeys[c], colKeys[dd]].map((c) => c + 1).join(',')}`,
            });
          }
        }
      }
    }
  }

  return patterns;
}

/** XYZ-Wing: pivot {X,Y,Z} + wings {X,Z} and {Y,Z} → eliminate Z from cells seeing all three */
export function detectXYZWing(
  _grid: Grid,
  candidates: Map<number, Set<Digit>>
): TechniquePattern[] {
  const patterns: TechniquePattern[] = [];

  for (const [pivot, pivotCands] of candidates) {
    if (pivotCands.size !== 3) continue;
    const pivotDigits = [...pivotCands] as Digit[];

    // Find bivalue cells that see the pivot
    const wings: number[] = [];
    for (const [cell, cands] of candidates) {
      if (cell === pivot || cands.size !== 2) continue;
      if (!cellsSeeEachOther(cell, pivot)) continue;
      // Must be a subset of pivot's candidates
      let isSubset = true;
      for (const d of cands) {
        if (!pivotCands.has(d)) { isSubset = false; break; }
      }
      if (isSubset) wings.push(cell);
    }

    for (let i = 0; i < wings.length; i++) {
      for (let j = i + 1; j < wings.length; j++) {
        const w1 = wings[i], w2 = wings[j];
        const w1cands = candidates.get(w1)!;
        const w2cands = candidates.get(w2)!;

        // Union of wing candidates must equal pivot candidates
        const union = new Set([...w1cands, ...w2cands]);
        if (union.size !== 3) continue;
        for (const d of union) {
          if (!pivotCands.has(d)) continue;
        }

        // Find Z: the digit common to all three (pivot, wing1, wing2)
        const common: Digit[] = [];
        for (const d of pivotDigits) {
          if (w1cands.has(d) && w2cands.has(d)) common.push(d);
        }
        if (common.length !== 1) continue;
        const z = common[0];

        // Eliminate Z from cells that see all three
        const eliminations = new Map<number, Set<Digit>>();
        for (const [cell, cands] of candidates) {
          if (cell === pivot || cell === w1 || cell === w2) continue;
          if (!cands.has(z)) continue;
          if (cellsSeeEachOther(cell, pivot) && cellsSeeEachOther(cell, w1) && cellsSeeEachOther(cell, w2)) {
            eliminations.set(cell, new Set([z]));
          }
        }

        if (eliminations.size === 0) continue;

        const highlights = new Map<number, Set<Digit>>();
        highlights.set(pivot, new Set(pivotCands));
        highlights.set(w1, new Set(w1cands));
        highlights.set(w2, new Set(w2cands));

        patterns.push({
          highlightCells: [pivot, w1, w2],
          highlightCandidates: highlights,
          eliminations,
          placements: new Map(),
          description: `XYZ-Wing: pivot R${Math.floor(pivot / 9) + 1}C${(pivot % 9) + 1} {${pivotDigits.join(',')}} eliminates ${z}`,
        });
      }
    }
  }

  return patterns;
}

/** Unique Rectangle: 4 cells in 2 rows, 2 cols, 2 boxes; 3 have {A,B}, 4th has extras */
export function detectUniqueRectangle(
  _grid: Grid,
  candidates: Map<number, Set<Digit>>
): TechniquePattern[] {
  const patterns: TechniquePattern[] = [];

  // Find all bivalue cells
  const bivalueCells: number[] = [];
  for (const [cell, cands] of candidates) {
    if (cands.size === 2) bivalueCells.push(cell);
  }

  // Group bivalue cells by their candidate pair
  const pairGroups = new Map<string, number[]>();
  for (const cell of bivalueCells) {
    const key = [...candidates.get(cell)!].sort().join(',');
    if (!pairGroups.has(key)) pairGroups.set(key, []);
    pairGroups.get(key)!.push(cell);
  }

  for (const [key, cells] of pairGroups) {
    if (cells.length < 3) continue;
    const [a, b] = key.split(',').map(Number) as [Digit, Digit];

    // Find groups of 3 bivalue cells that form 3 corners of a rectangle
    for (let i = 0; i < cells.length; i++) {
      for (let j = i + 1; j < cells.length; j++) {
        for (let k = j + 1; k < cells.length; k++) {
          const trio = [cells[i], cells[j], cells[k]];
          const rows = new Set(trio.map((c) => getRow(c)));
          const cols = new Set(trio.map((c) => getCol(c)));

          if (rows.size !== 2 || cols.size !== 2) continue;

          // Find the 4th corner
          const rowArr = [...rows];
          const colArr = [...cols];
          const corners = [
            rowArr[0] * 9 + colArr[0],
            rowArr[0] * 9 + colArr[1],
            rowArr[1] * 9 + colArr[0],
            rowArr[1] * 9 + colArr[1],
          ];

          const fourth = corners.find((c) => !trio.includes(c))!;
          const fourthCands = candidates.get(fourth);
          if (!fourthCands || fourthCands.size <= 2) continue;
          if (!fourthCands.has(a) || !fourthCands.has(b)) continue;

          // Must span 2 boxes
          const boxes = new Set(corners.map((c) => getBox(c)));
          if (boxes.size < 2) continue;

          // Type 1: eliminate {A,B} from the 4th cell (the one with extras)
          const eliminations = new Map<number, Set<Digit>>();
          eliminations.set(fourth, new Set([a, b]));

          const highlights = new Map<number, Set<Digit>>();
          for (const c of trio) highlights.set(c, new Set([a, b]));
          highlights.set(fourth, new Set(fourthCands));

          patterns.push({
            highlightCells: corners,
            highlightCandidates: highlights,
            eliminations,
            placements: new Map(),
            description: `Unique Rectangle {${a},${b}}: eliminate from R${Math.floor(fourth / 9) + 1}C${(fourth % 9) + 1} to avoid deadly pattern`,
          });
        }
      }
    }
  }

  return patterns;
}

/** BUG (Bivalue Universal Grave): all cells bivalue except one → that cell's extra candidate is the answer */
export function detectBUG(
  _grid: Grid,
  candidates: Map<number, Set<Digit>>
): TechniquePattern[] {
  const patterns: TechniquePattern[] = [];

  let trivalueCell: number | null = null;
  let trivalueCount = 0;

  for (const [cell, cands] of candidates) {
    if (cands.size === 2) continue;
    if (cands.size === 3) {
      trivalueCell = cell;
      trivalueCount++;
    } else {
      // Not a BUG situation if any cell has more than 3 candidates
      return patterns;
    }
  }

  // BUG: exactly one cell with 3 candidates, all others bivalue
  if (trivalueCount !== 1 || trivalueCell === null) return patterns;

  const cands = candidates.get(trivalueCell)!;

  // The BUG+1 digit is the one that appears 3 times in its row/col/box
  // (all bivalue candidates appear exactly 2 times in each unit)
  const units = getAllUnits();
  for (const digit of cands) {
    let isExtra = false;
    for (const unit of units) {
      if (!unit.cells.includes(trivalueCell)) continue;
      let count = 0;
      for (const cell of unit.cells) {
        const c = candidates.get(cell);
        if (c && c.has(digit)) count++;
      }
      if (count % 2 === 1) { isExtra = true; break; }
    }

    if (isExtra) {
      const highlights = new Map<number, Set<Digit>>();
      highlights.set(trivalueCell, new Set([digit]));

      patterns.push({
        highlightCells: [trivalueCell],
        highlightCandidates: highlights,
        eliminations: new Map(),
        placements: new Map([[trivalueCell, digit]]),
        description: `BUG+1: R${Math.floor(trivalueCell / 9) + 1}C${(trivalueCell % 9) + 1} = ${digit} (all other cells are bivalue)`,
      });
      break;
    }
  }

  return patterns;
}

/** Finned X-Wing: X-Wing with extra candidate cells (fins) in one box */
export function detectFinnedXWing(
  _grid: Grid,
  candidates: Map<number, Set<Digit>>
): TechniquePattern[] {
  const patterns: TechniquePattern[] = [];

  for (let d = 1; d <= 9; d++) {
    const digit = d as Digit;

    // Check rows
    const rowPositions: Map<number, number[]> = new Map();
    for (let r = 0; r < 9; r++) {
      const cells = getRowCells(r).filter((i) => candidates.get(i)?.has(digit));
      if (cells.length >= 2 && cells.length <= 3) rowPositions.set(r, cells);
    }

    const rows = [...rowPositions.keys()];
    for (let i = 0; i < rows.length; i++) {
      for (let j = i + 1; j < rows.length; j++) {
        const r1 = rows[i], r2 = rows[j];
        const cells1 = rowPositions.get(r1)!;
        const cells2 = rowPositions.get(r2)!;

        // One row has exactly 2, other has 2-3
        for (const [baseRow, baseCells, finRow, finCells] of [
          [r1, cells1, r2, cells2],
          [r2, cells2, r1, cells1],
        ] as [number, number[], number, number[]][]) {
          if (baseCells.length !== 2) continue;
          if (finCells.length < 2 || finCells.length > 3) continue;

          const baseCols = new Set(baseCells.map((c) => getCol(c)));
          const finCols = finCells.map((c) => getCol(c));

          // Find the "base" columns that match and the "fin" columns that don't
          const matchingCols = finCols.filter((c) => baseCols.has(c));
          const finOnlyCols = finCols.filter((c) => !baseCols.has(c));

          if (matchingCols.length !== 2 || finOnlyCols.length === 0) continue;

          // Fin cells must all be in the same box
          const finCellIndices = finCells.filter((c) => !baseCols.has(getCol(c)));
          const finBoxes = new Set(finCellIndices.map((c) => getBox(c)));
          if (finBoxes.size !== 1) continue;

          const finBox = [...finBoxes][0];
          // One of the base pattern cells in the fin row must also be in the fin box
          const finRowBaseCells = finCells.filter((c) => baseCols.has(getCol(c)));
          const baseInFinBox = finRowBaseCells.filter((c) => getBox(c) === finBox);
          if (baseInFinBox.length === 0) continue;

          // Eliminations: cells that see both the base column AND are in the fin box
          const eliminations = new Map<number, Set<Digit>>();
          const elimCol = getCol(baseInFinBox[0]);

          for (const cell of getColCells(elimCol)) {
            if (baseCells.includes(cell) || finCells.includes(cell)) continue;
            if (getBox(cell) !== finBox) continue;
            if (candidates.get(cell)?.has(digit)) {
              eliminations.set(cell, new Set([digit]));
            }
          }

          if (eliminations.size === 0) continue;

          const allCells = [...baseCells, ...finCells];
          const highlights = new Map<number, Set<Digit>>();
          for (const c of allCells) highlights.set(c, new Set([digit]));

          patterns.push({
            highlightCells: allCells,
            highlightCandidates: highlights,
            eliminations,
            placements: new Map(),
            description: `Finned X-Wing on ${digit}: rows ${baseRow + 1},${finRow + 1} with fin in box ${finBox + 1}`,
          });
        }
      }
    }
  }

  return patterns;
}

/** Forcing Chains: for each value in a bivalue cell, trace implications; if both lead to same result, it holds */
export function detectForcingChains(
  grid: Grid,
  candidates: Map<number, Set<Digit>>
): TechniquePattern[] {
  const patterns: TechniquePattern[] = [];
  const units = getAllUnits();

  // Find bivalue cells to start chains from
  const bivalueCells: number[] = [];
  for (const [cell, cands] of candidates) {
    if (cands.size === 2) bivalueCells.push(cell);
  }

  for (const startCell of bivalueCells) {
    const [d1, d2] = [...candidates.get(startCell)!] as [Digit, Digit];

    // Trace implications for each assumption
    const result1 = traceImplications(startCell, d1, grid, candidates, units);
    const result2 = traceImplications(startCell, d2, grid, candidates, units);

    if (!result1 || !result2) continue;

    // Find common conclusions: same cell gets same value in both chains
    for (const [cell, value] of result1.placements) {
      if (result2.placements.get(cell) === value && cell !== startCell) {
        const highlights = new Map<number, Set<Digit>>();
        highlights.set(startCell, new Set([d1, d2]));
        highlights.set(cell, new Set([value]));

        patterns.push({
          highlightCells: [startCell, cell],
          highlightCandidates: highlights,
          eliminations: new Map(),
          placements: new Map([[cell, value]]),
          description: `Forcing Chain from R${Math.floor(startCell / 9) + 1}C${(startCell % 9) + 1}: both ${d1} and ${d2} lead to R${Math.floor(cell / 9) + 1}C${(cell % 9) + 1} = ${value}`,
        });
        return patterns; // Return first found
      }
    }

    // Find common eliminations
    for (const [cell, elims1] of result1.eliminations) {
      const elims2 = result2.eliminations.get(cell);
      if (!elims2) continue;
      const common = new Set<Digit>();
      for (const d of elims1) {
        if (elims2.has(d)) common.add(d);
      }
      if (common.size > 0 && cell !== startCell) {
        const highlights = new Map<number, Set<Digit>>();
        highlights.set(startCell, new Set([d1, d2]));

        patterns.push({
          highlightCells: [startCell, cell],
          highlightCandidates: highlights,
          eliminations: new Map([[cell, common]]),
          placements: new Map(),
          description: `Forcing Chain from R${Math.floor(startCell / 9) + 1}C${(startCell % 9) + 1}: both ${d1} and ${d2} eliminate ${[...common].join(',')} from R${Math.floor(cell / 9) + 1}C${(cell % 9) + 1}`,
        });
        return patterns;
      }
    }
  }

  return patterns;
}

interface ChainResult {
  placements: Map<number, Digit>;
  eliminations: Map<number, Set<Digit>>;
}

function traceImplications(
  startCell: number,
  startDigit: Digit,
  _grid: Grid,
  candidates: Map<number, Set<Digit>>,
  units: ReturnType<typeof getAllUnits>
): ChainResult | null {
  // Deep copy candidates
  const workCands = new Map<number, Set<Digit>>();
  for (const [cell, cands] of candidates) {
    workCands.set(cell, new Set(cands));
  }

  const placements = new Map<number, Digit>();
  const eliminations = new Map<number, Set<Digit>>();
  const queue: [number, Digit][] = [[startCell, startDigit]];
  const maxSteps = 20;
  let steps = 0;

  while (queue.length > 0 && steps < maxSteps) {
    const [cell, digit] = queue.shift()!;
    steps++;

    // Place digit in cell
    placements.set(cell, digit);
    workCands.delete(cell);

    // Eliminate digit from peers
    const peers = getCellPeers(cell);
    for (const peer of peers) {
      const peerCands = workCands.get(peer);
      if (!peerCands || !peerCands.has(digit)) continue;

      peerCands.delete(digit);
      if (!eliminations.has(peer)) eliminations.set(peer, new Set());
      eliminations.get(peer)!.add(digit);

      if (peerCands.size === 0) return null; // Contradiction
      if (peerCands.size === 1) {
        const forced = [...peerCands][0];
        if (!placements.has(peer)) queue.push([peer, forced]);
      }
    }

    // Check for hidden singles created in units
    for (const unit of units) {
      if (!unit.cells.includes(cell)) continue;
      for (let d = 1; d <= 9; d++) {
        const ud = d as Digit;
        const cellsWithD = unit.cells.filter((c) => workCands.get(c)?.has(ud));
        if (cellsWithD.length === 1 && !placements.has(cellsWithD[0])) {
          queue.push([cellsWithD[0], ud]);
        }
      }
    }
  }

  return { placements, eliminations };
}
