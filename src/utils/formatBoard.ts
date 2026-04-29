import type { Board, Grid, Digit } from '../engine/types';
import { getRow, getCol } from '../engine/validator';
import { GRID_SIZE } from './constants';

/** Serialize the board + candidates as a text representation for the AI prompt */
export function formatBoardForAI(grid: Grid, candidates: Map<number, Set<Digit>>, board?: Board): string {
  let text = 'Current board state:\n';
  text += '    C1 C2 C3  C4 C5 C6  C7 C8 C9\n';
  text += '   ┌────────┬────────┬────────┐\n';

  for (let r = 0; r < GRID_SIZE; r++) {
    if (r > 0 && r % 3 === 0) {
      text += '   ├────────┼────────┼────────┤\n';
    }
    let line = `R${r + 1} │`;
    for (let c = 0; c < GRID_SIZE; c++) {
      if (c > 0 && c % 3 === 0) line += '│';
      const val = grid[r * GRID_SIZE + c];
      line += val === 0 ? ' . ' : ` ${val} `;
    }
    text += line + '│\n';
  }
  text += '   └────────┴────────┴────────┘\n';

  // Add candidates
  const candidateEntries: string[] = [];
  for (const [idx, cands] of candidates) {
    if (cands.size === 0) continue;
    const r = getRow(idx) + 1;
    const c = getCol(idx) + 1;
    candidateEntries.push(`R${r}C${c}: {${[...cands].sort().join(',')}}`);
  }

  if (candidateEntries.length > 0) {
    text += '\nCandidates for empty cells:\n';
    text += candidateEntries.join('\n');
  }

  // Add player's marks if board provided
  if (board) {
    const cornerEntries: string[] = [];
    const centerEntries: string[] = [];
    for (let i = 0; i < board.length; i++) {
      const cell = board[i];
      if (cell.cornerMarks.size > 0) {
        const r = getRow(i) + 1;
        const c = getCol(i) + 1;
        cornerEntries.push(`R${r}C${c}: {${[...cell.cornerMarks].sort().join(',')}}`);
      }
      if (cell.centerMarks.size > 0) {
        const r = getRow(i) + 1;
        const c = getCol(i) + 1;
        centerEntries.push(`R${r}C${c}: {${[...cell.centerMarks].sort().join(',')}}`);
      }
    }

    if (cornerEntries.length > 0) {
      text += '\n\nPlayer corner marks:\n';
      text += cornerEntries.join('\n');
    }
    if (centerEntries.length > 0) {
      text += '\n\nPlayer center marks:\n';
      text += centerEntries.join('\n');
    }
  }

  return text;
}
