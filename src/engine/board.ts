import type { Board, Grid, Digit } from './types';

/** Create a Board (Cell array) from a raw grid of values */
export function createBoard(puzzle: Grid): Board {
  return puzzle.map((value) => {
    const cornerMarks = new Set<Digit>();
    return {
      value,
      given: value !== 0,
      cornerMarks,
      centerMarks: new Set<Digit>(),
      pencilMarks: cornerMarks,
      color: null,
    };
  });
}

/** Deep clone a board */
export function cloneBoard(board: Board): Board {
  return board.map((cell) => {
    const cornerMarks = new Set(cell.cornerMarks);
    return {
      value: cell.value,
      given: cell.given,
      cornerMarks,
      centerMarks: new Set(cell.centerMarks),
      pencilMarks: cornerMarks,
      color: cell.color,
    };
  });
}

/** Extract raw grid values from a Board */
export function boardToGrid(board: Board): Grid {
  return board.map((cell) => cell.value);
}
