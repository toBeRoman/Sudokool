import type { Grid, Digit } from '../../types';
import type { TechniquePattern } from '../types';
import { getRowCells, getColCells, cellsSeeEachOther, getAllUnits } from '../../../utils/units';
import { getRow, getCol } from '../../validator';

/** X-Wing: digit in exactly 2 positions in 2 rows, same 2 columns (or vice versa) */
export function detectXWing(
  _grid: Grid,
  candidates: Map<number, Set<Digit>>
): TechniquePattern[] {
  const patterns: TechniquePattern[] = [];

  for (let d = 1; d <= 9; d++) {
    const digit = d as Digit;

    // Check rows
    const rowPositions: Map<number, number[]> = new Map();
    for (let r = 0; r < 9; r++) {
      const cells = getRowCells(r).filter((i) => {
        const cands = candidates.get(i);
        return cands && cands.has(digit);
      });
      if (cells.length === 2) rowPositions.set(r, cells);
    }

    const rows = [...rowPositions.keys()];
    for (let i = 0; i < rows.length; i++) {
      for (let j = i + 1; j < rows.length; j++) {
        const r1 = rows[i], r2 = rows[j];
        const cells1 = rowPositions.get(r1)!;
        const cells2 = rowPositions.get(r2)!;

        const col1 = getCol(cells1[0]), col2 = getCol(cells1[1]);
        if (getCol(cells2[0]) !== col1 || getCol(cells2[1]) !== col2) continue;

        const xwingCells = [...cells1, ...cells2];
        const eliminations = new Map<number, Set<Digit>>();

        for (const col of [col1, col2]) {
          for (const cell of getColCells(col)) {
            if (xwingCells.includes(cell)) continue;
            const cands = candidates.get(cell);
            if (cands && cands.has(digit)) {
              eliminations.set(cell, new Set([digit]));
            }
          }
        }

        if (eliminations.size === 0) continue;

        const highlights = new Map<number, Set<Digit>>();
        for (const c of xwingCells) highlights.set(c, new Set([digit]));

        patterns.push({
          highlightCells: xwingCells,
          highlightCandidates: highlights,
          eliminations,
          placements: new Map(),
          description: `X-Wing on ${digit}: rows ${r1 + 1},${r2 + 1} and columns ${col1 + 1},${col2 + 1}`,
        });
      }
    }

    // Check columns
    const colPositions: Map<number, number[]> = new Map();
    for (let c = 0; c < 9; c++) {
      const cells = getColCells(c).filter((i) => {
        const cands = candidates.get(i);
        return cands && cands.has(digit);
      });
      if (cells.length === 2) colPositions.set(c, cells);
    }

    const cols = [...colPositions.keys()];
    for (let i = 0; i < cols.length; i++) {
      for (let j = i + 1; j < cols.length; j++) {
        const c1 = cols[i], c2 = cols[j];
        const cells1 = colPositions.get(c1)!;
        const cells2 = colPositions.get(c2)!;

        const row1 = getRow(cells1[0]), row2 = getRow(cells1[1]);
        if (getRow(cells2[0]) !== row1 || getRow(cells2[1]) !== row2) continue;

        const xwingCells = [...cells1, ...cells2];
        const eliminations = new Map<number, Set<Digit>>();

        for (const row of [row1, row2]) {
          for (const cell of getRowCells(row)) {
            if (xwingCells.includes(cell)) continue;
            const cands = candidates.get(cell);
            if (cands && cands.has(digit)) {
              eliminations.set(cell, new Set([digit]));
            }
          }
        }

        if (eliminations.size === 0) continue;

        const highlights = new Map<number, Set<Digit>>();
        for (const c of xwingCells) highlights.set(c, new Set([digit]));

        patterns.push({
          highlightCells: xwingCells,
          highlightCandidates: highlights,
          eliminations,
          placements: new Map(),
          description: `X-Wing on ${digit}: columns ${c1 + 1},${c2 + 1} and rows ${row1 + 1},${row2 + 1}`,
        });
      }
    }
  }

  return patterns;
}

/** Swordfish: digit in 2-3 positions in 3 rows, all within 3 columns (or vice versa) */
export function detectSwordfish(
  _grid: Grid,
  candidates: Map<number, Set<Digit>>
): TechniquePattern[] {
  const patterns: TechniquePattern[] = [];

  for (let d = 1; d <= 9; d++) {
    const digit = d as Digit;

    // Check rows → eliminate from columns
    const rowPositions: Map<number, number[]> = new Map();
    for (let r = 0; r < 9; r++) {
      const cells = getRowCells(r).filter((i) => {
        const cands = candidates.get(i);
        return cands && cands.has(digit);
      });
      if (cells.length >= 2 && cells.length <= 3) rowPositions.set(r, cells);
    }

    const rows = [...rowPositions.keys()];
    for (let i = 0; i < rows.length; i++) {
      for (let j = i + 1; j < rows.length; j++) {
        for (let k = j + 1; k < rows.length; k++) {
          const r1 = rows[i], r2 = rows[j], r3 = rows[k];
          const allCells = [
            ...rowPositions.get(r1)!,
            ...rowPositions.get(r2)!,
            ...rowPositions.get(r3)!,
          ];
          const colSet = new Set(allCells.map((c) => getCol(c)));
          if (colSet.size !== 3) continue;

          const eliminations = new Map<number, Set<Digit>>();
          for (const col of colSet) {
            for (const cell of getColCells(col)) {
              if (allCells.includes(cell)) continue;
              const cands = candidates.get(cell);
              if (cands && cands.has(digit)) {
                eliminations.set(cell, new Set([digit]));
              }
            }
          }

          if (eliminations.size === 0) continue;

          const highlights = new Map<number, Set<Digit>>();
          for (const c of allCells) highlights.set(c, new Set([digit]));

          patterns.push({
            highlightCells: allCells,
            highlightCandidates: highlights,
            eliminations,
            placements: new Map(),
            description: `Swordfish on ${digit}: rows ${r1 + 1},${r2 + 1},${r3 + 1}`,
          });
        }
      }
    }

    // Check columns → eliminate from rows
    const colPositions: Map<number, number[]> = new Map();
    for (let c = 0; c < 9; c++) {
      const cells = getColCells(c).filter((i) => {
        const cands = candidates.get(i);
        return cands && cands.has(digit);
      });
      if (cells.length >= 2 && cells.length <= 3) colPositions.set(c, cells);
    }

    const colKeys = [...colPositions.keys()];
    for (let i = 0; i < colKeys.length; i++) {
      for (let j = i + 1; j < colKeys.length; j++) {
        for (let k = j + 1; k < colKeys.length; k++) {
          const c1 = colKeys[i], c2 = colKeys[j], c3 = colKeys[k];
          const allCells = [
            ...colPositions.get(c1)!,
            ...colPositions.get(c2)!,
            ...colPositions.get(c3)!,
          ];
          const rowSet = new Set(allCells.map((c) => getRow(c)));
          if (rowSet.size !== 3) continue;

          const eliminations = new Map<number, Set<Digit>>();
          for (const row of rowSet) {
            for (const cell of getRowCells(row)) {
              if (allCells.includes(cell)) continue;
              const cands = candidates.get(cell);
              if (cands && cands.has(digit)) {
                eliminations.set(cell, new Set([digit]));
              }
            }
          }

          if (eliminations.size === 0) continue;

          const highlights = new Map<number, Set<Digit>>();
          for (const c of allCells) highlights.set(c, new Set([digit]));

          patterns.push({
            highlightCells: allCells,
            highlightCandidates: highlights,
            eliminations,
            placements: new Map(),
            description: `Swordfish on ${digit}: columns ${c1 + 1},${c2 + 1},${c3 + 1}`,
          });
        }
      }
    }
  }

  return patterns;
}

/** Skyscraper: 2 conjugate pairs of a digit sharing one endpoint's row/col */
export function detectSkyscraper(
  _grid: Grid,
  candidates: Map<number, Set<Digit>>
): TechniquePattern[] {
  const patterns: TechniquePattern[] = [];

  for (let d = 1; d <= 9; d++) {
    const digit = d as Digit;

    // Find rows/cols with exactly 2 candidates for this digit
    const pairs: { cells: [number, number]; type: 'row' | 'col'; index: number }[] = [];

    for (let r = 0; r < 9; r++) {
      const cells = getRowCells(r).filter((i) => candidates.get(i)?.has(digit));
      if (cells.length === 2) pairs.push({ cells: [cells[0], cells[1]], type: 'row', index: r });
    }
    for (let c = 0; c < 9; c++) {
      const cells = getColCells(c).filter((i) => candidates.get(i)?.has(digit));
      if (cells.length === 2) pairs.push({ cells: [cells[0], cells[1]], type: 'col', index: c });
    }

    // Check pairs of same type for shared endpoint column/row
    for (let i = 0; i < pairs.length; i++) {
      for (let j = i + 1; j < pairs.length; j++) {
        if (pairs[i].type !== pairs[j].type) continue;

        const [a1, a2] = pairs[i].cells;
        const [b1, b2] = pairs[j].cells;

        // Try all 4 combinations of shared endpoints
        const combos: [number, number, number, number][] = [
          [a1, a2, b1, b2], // a1-b1 shared link
          [a1, a2, b2, b1], // a1-b2 shared link
          [a2, a1, b1, b2], // a2-b1 shared link
          [a2, a1, b2, b1], // a2-b2 shared link
        ];

        for (const [sharedA, freeA, sharedB, freeB] of combos) {
          // shared endpoints must be in same col (if pairs are rows) or same row (if pairs are cols)
          const sameLink = pairs[i].type === 'row'
            ? getCol(sharedA) === getCol(sharedB)
            : getRow(sharedA) === getRow(sharedB);
          if (!sameLink) continue;

          // Free endpoints must NOT be in the same col/row (otherwise it's an X-Wing)
          const freeLink = pairs[i].type === 'row'
            ? getCol(freeA) === getCol(freeB)
            : getRow(freeA) === getRow(freeB);
          if (freeLink) continue;

          // Eliminate digit from cells that see both free endpoints
          const eliminations = new Map<number, Set<Digit>>();
          for (const [cell] of candidates) {
            if (cell === freeA || cell === freeB || cell === sharedA || cell === sharedB) continue;
            if (!candidates.get(cell)!.has(digit)) continue;
            if (cellsSeeEachOther(cell, freeA) && cellsSeeEachOther(cell, freeB)) {
              eliminations.set(cell, new Set([digit]));
            }
          }

          if (eliminations.size === 0) continue;

          const allCells = [sharedA, freeA, sharedB, freeB];
          const highlights = new Map<number, Set<Digit>>();
          for (const c of allCells) highlights.set(c, new Set([digit]));

          patterns.push({
            highlightCells: allCells,
            highlightCandidates: highlights,
            eliminations,
            placements: new Map(),
            description: `Skyscraper on ${digit} in ${pairs[i].type}s ${pairs[i].index + 1} and ${pairs[j].index + 1}`,
          });
        }
      }
    }
  }

  return patterns;
}

/** XY-Wing: pivot with {X,Y} + wings {X,Z} and {Y,Z} → eliminate Z from cells seeing both wings */
export function detectXYWing(
  _grid: Grid,
  candidates: Map<number, Set<Digit>>
): TechniquePattern[] {
  const patterns: TechniquePattern[] = [];

  // Find all bivalue cells
  const bivalueCells: number[] = [];
  for (const [cell, cands] of candidates) {
    if (cands.size === 2) bivalueCells.push(cell);
  }

  for (const pivot of bivalueCells) {
    const pivotCands = [...candidates.get(pivot)!] as [Digit, Digit];
    const [x, y] = pivotCands;

    // Find wings that see the pivot
    const potentialWings = bivalueCells.filter(
      (c) => c !== pivot && cellsSeeEachOther(c, pivot)
    );

    for (let i = 0; i < potentialWings.length; i++) {
      for (let j = i + 1; j < potentialWings.length; j++) {
        const wing1 = potentialWings[i];
        const wing2 = potentialWings[j];
        const w1cands = candidates.get(wing1)!;
        const w2cands = candidates.get(wing2)!;

        // wing1 has {X,Z} and wing2 has {Y,Z} (or vice versa)
        let z: Digit | null = null;

        if (w1cands.has(x) && !w1cands.has(y) && w2cands.has(y) && !w2cands.has(x)) {
          // wing1 = {X,Z}, wing2 = {Y,Z}
          const z1 = [...w1cands].find((d) => d !== x) as Digit;
          const z2 = [...w2cands].find((d) => d !== y) as Digit;
          if (z1 === z2) z = z1;
        } else if (w1cands.has(y) && !w1cands.has(x) && w2cands.has(x) && !w2cands.has(y)) {
          // wing1 = {Y,Z}, wing2 = {X,Z}
          const z1 = [...w1cands].find((d) => d !== y) as Digit;
          const z2 = [...w2cands].find((d) => d !== x) as Digit;
          if (z1 === z2) z = z1;
        }

        if (z === null) continue;

        // Eliminate Z from cells that see both wings
        const eliminations = new Map<number, Set<Digit>>();
        for (const [cell, cands] of candidates) {
          if (cell === pivot || cell === wing1 || cell === wing2) continue;
          if (!cands.has(z)) continue;
          if (cellsSeeEachOther(cell, wing1) && cellsSeeEachOther(cell, wing2)) {
            eliminations.set(cell, new Set([z]));
          }
        }

        if (eliminations.size === 0) continue;

        const highlights = new Map<number, Set<Digit>>();
        highlights.set(pivot, new Set(pivotCands));
        highlights.set(wing1, new Set(w1cands));
        highlights.set(wing2, new Set(w2cands));

        patterns.push({
          highlightCells: [pivot, wing1, wing2],
          highlightCandidates: highlights,
          eliminations,
          placements: new Map(),
          description: `XY-Wing: pivot R${Math.floor(pivot / 9) + 1}C${(pivot % 9) + 1} {${x},${y}} eliminates ${z}`,
        });
      }
    }
  }

  return patterns;
}

/** Simple Coloring: alternating chain of conjugate pairs → color conflicts = eliminations */
export function detectSimpleColoring(
  _grid: Grid,
  candidates: Map<number, Set<Digit>>
): TechniquePattern[] {
  const patterns: TechniquePattern[] = [];
  const units = getAllUnits();

  for (let d = 1; d <= 9; d++) {
    const digit = d as Digit;

    // Build conjugate pair graph: edges between cells that are the only 2 in a unit with this digit
    const conjugates = new Map<number, Set<number>>();

    for (const unit of units) {
      const cellsWithDigit = unit.cells.filter((i) => candidates.get(i)?.has(digit));
      if (cellsWithDigit.length !== 2) continue;

      const [a, b] = cellsWithDigit;
      if (!conjugates.has(a)) conjugates.set(a, new Set());
      if (!conjugates.has(b)) conjugates.set(b, new Set());
      conjugates.get(a)!.add(b);
      conjugates.get(b)!.add(a);
    }

    // Find connected components and 2-color them
    const visited = new Set<number>();

    for (const start of conjugates.keys()) {
      if (visited.has(start)) continue;

      const color: Map<number, 0 | 1> = new Map();
      const queue: [number, 0 | 1][] = [[start, 0]];
      color.set(start, 0);
      let valid = true;

      while (queue.length > 0) {
        const [cell, c] = queue.shift()!;
        if (visited.has(cell) && color.get(cell) !== c) {
          valid = false;
          break;
        }
        if (visited.has(cell)) continue;
        visited.add(cell);

        const neighbors = conjugates.get(cell) || new Set();
        for (const nb of neighbors) {
          const nbColor = (1 - c) as 0 | 1;
          if (color.has(nb) && color.get(nb) !== nbColor) {
            valid = false;
            break;
          }
          color.set(nb, nbColor);
          if (!visited.has(nb)) queue.push([nb, nbColor]);
        }
        if (!valid) break;
      }

      if (!valid || color.size < 4) continue;

      const color0 = [...color.entries()].filter(([, c]) => c === 0).map(([cell]) => cell);
      const color1 = [...color.entries()].filter(([, c]) => c === 1).map(([cell]) => cell);

      // Type 2: if any two cells of the same color see each other, that color is false
      for (const group of [color0, color1]) {
        let sameColorConflict = false;
        for (let i = 0; i < group.length && !sameColorConflict; i++) {
          for (let j = i + 1; j < group.length; j++) {
            if (cellsSeeEachOther(group[i], group[j])) {
              sameColorConflict = true;
              break;
            }
          }
        }
        if (sameColorConflict) {
          const eliminations = new Map<number, Set<Digit>>();
          for (const cell of group) {
            eliminations.set(cell, new Set([digit]));
          }

          if (eliminations.size > 0) {
            const highlights = new Map<number, Set<Digit>>();
            for (const c of [...color.keys()]) highlights.set(c, new Set([digit]));

            patterns.push({
              highlightCells: [...color.keys()],
              highlightCandidates: highlights,
              eliminations,
              placements: new Map(),
              description: `Simple Coloring (type 2) on ${digit}: same-color cells see each other`,
            });
          }
        }
      }

      // Type 1: eliminate digit from cells that see both a color-0 and a color-1 cell
      const eliminations = new Map<number, Set<Digit>>();
      for (const [cell, cands] of candidates) {
        if (color.has(cell)) continue;
        if (!cands.has(digit)) continue;
        const seesColor0 = color0.some((c) => cellsSeeEachOther(cell, c));
        const seesColor1 = color1.some((c) => cellsSeeEachOther(cell, c));
        if (seesColor0 && seesColor1) {
          eliminations.set(cell, new Set([digit]));
        }
      }

      if (eliminations.size > 0) {
        const highlights = new Map<number, Set<Digit>>();
        for (const c of [...color.keys()]) highlights.set(c, new Set([digit]));

        patterns.push({
          highlightCells: [...color.keys()],
          highlightCandidates: highlights,
          eliminations,
          placements: new Map(),
          description: `Simple Coloring (type 1) on ${digit}: eliminate from cells seeing both colors`,
        });
      }
    }
  }

  return patterns;
}

/** W-Wing: 2 cells with {X,Y} connected by a strong link on X → eliminate Y from cells seeing both */
export function detectWWing(
  _grid: Grid,
  candidates: Map<number, Set<Digit>>
): TechniquePattern[] {
  const patterns: TechniquePattern[] = [];
  const units = getAllUnits();

  // Find all bivalue cells
  const bivalueCells: number[] = [];
  for (const [cell, cands] of candidates) {
    if (cands.size === 2) bivalueCells.push(cell);
  }

  // Find strong links (conjugate pairs) for each digit
  const strongLinks = new Map<Digit, [number, number][]>();
  for (let d = 1; d <= 9; d++) {
    const digit = d as Digit;
    const links: [number, number][] = [];
    for (const unit of units) {
      const cells = unit.cells.filter((i) => candidates.get(i)?.has(digit));
      if (cells.length === 2) links.push([cells[0], cells[1]]);
    }
    strongLinks.set(digit, links);
  }

  for (let i = 0; i < bivalueCells.length; i++) {
    for (let j = i + 1; j < bivalueCells.length; j++) {
      const c1 = bivalueCells[i];
      const c2 = bivalueCells[j];
      const cands1 = candidates.get(c1)!;
      const cands2 = candidates.get(c2)!;

      // Must have same candidates
      const d1 = [...cands1];
      const d2 = [...cands2];
      if (d1[0] !== d2[0] || d1[1] !== d2[1]) continue;

      // Must NOT see each other (otherwise it's a naked pair)
      if (cellsSeeEachOther(c1, c2)) continue;

      const [x, y] = d1 as [Digit, Digit];

      // Check if connected by a strong link on x or y
      for (const linkDigit of [x, y]) {
        const elimDigit = linkDigit === x ? y : x;
        const links = strongLinks.get(linkDigit) || [];

        for (const [la, lb] of links) {
          // One end sees c1, other sees c2 (and they're different from c1/c2)
          const connections: [number, number][] = [];
          if (cellsSeeEachOther(la, c1) && cellsSeeEachOther(lb, c2) && la !== c1 && lb !== c2) {
            connections.push([la, lb]);
          }
          if (cellsSeeEachOther(la, c2) && cellsSeeEachOther(lb, c1) && la !== c2 && lb !== c1) {
            connections.push([lb, la]);
          }

          for (const [linkEnd1, linkEnd2] of connections) {
            const eliminations = new Map<number, Set<Digit>>();
            for (const [cell, cands] of candidates) {
              if (cell === c1 || cell === c2 || cell === linkEnd1 || cell === linkEnd2) continue;
              if (!cands.has(elimDigit)) continue;
              if (cellsSeeEachOther(cell, c1) && cellsSeeEachOther(cell, c2)) {
                eliminations.set(cell, new Set([elimDigit]));
              }
            }

            if (eliminations.size === 0) continue;

            const highlights = new Map<number, Set<Digit>>();
            highlights.set(c1, new Set([x, y]));
            highlights.set(c2, new Set([x, y]));
            highlights.set(linkEnd1, new Set([linkDigit]));
            highlights.set(linkEnd2, new Set([linkDigit]));

            patterns.push({
              highlightCells: [c1, c2, linkEnd1, linkEnd2],
              highlightCandidates: highlights,
              eliminations,
              placements: new Map(),
              description: `W-Wing: {${x},${y}} cells linked by strong link on ${linkDigit} → eliminate ${elimDigit}`,
            });
          }
        }
      }
    }
  }

  return patterns;
}
