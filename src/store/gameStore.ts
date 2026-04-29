import { create } from 'zustand';
import type { Board, Difficulty, InputMode, Digit, Grid, CellColor } from '../engine/types';
import { generatePuzzle } from '../engine/generator';
import { createBoard, cloneBoard, boardToGrid } from '../engine/board';
import { computeCandidates } from '../engine/candidates';
import { findConflicts, isValidPlacement, getRow, getCol } from '../engine/validator';
import { CELL_COLORS } from '../engine/types';
import { useTutorStore } from './tutorStore';
import { GRID_SIZE, BOX_SIZE } from '../utils/constants';

interface GameStore {
  board: Board;
  solution: Grid;
  difficulty: Difficulty;
  selectedCells: Set<number>;
  lastSelectedCell: number | null;
  inputMode: InputMode;
  selectedColor: CellColor;
  conflicts: Set<number>;
  shakingCells: Set<number>;
  shakeTrigger: number;
  mistakes: number;
  isGameOver: boolean;
  isComplete: boolean;
  history: Board[];
  historyIndex: number;
  timer: number;
  isRunning: boolean;
  isTrainingMode: boolean;

  newGame: (difficulty: Difficulty) => void;
  loadTrainingPuzzle: (grid: Grid) => void;
  fillTrainingCandidates: () => void;
  fillTutorCandidates: () => void;
  removeTrainingCandidates: (removals: { index: number; digits: Digit[] }[]) => void;
  exitTrainingMode: () => void;
  selectCell: (index: number | null) => void;
  toggleCellSelection: (index: number) => void;
  extendSelection: (index: number) => void;
  addToSelection: (index: number) => void;
  selectAll: () => void;
  clearSelection: () => void;
  setInputMode: (mode: InputMode) => void;
  cycleInputMode: () => void;
  enterDigit: (digit: Digit) => void;
  eraseCell: () => void;
  applyColor: (color: CellColor) => void;
  setSelectedColor: (color: CellColor) => void;
  undo: () => void;
  redo: () => void;
  tick: () => void;
  setIsRunning: (running: boolean) => void;
}

/** Find cells in the same row/col/box that already have the given digit */
function findViolatingCells(grid: Grid, index: number, digit: Digit): number[] {
  const violators: number[] = [];
  const row = getRow(index);
  const col = getCol(index);
  const boxStartRow = Math.floor(row / BOX_SIZE) * BOX_SIZE;
  const boxStartCol = Math.floor(col / BOX_SIZE) * BOX_SIZE;

  for (let i = 0; i < GRID_SIZE; i++) {
    const rowIdx = row * GRID_SIZE + i;
    if (rowIdx !== index && grid[rowIdx] === digit) violators.push(rowIdx);
    const colIdx = i * GRID_SIZE + col;
    if (colIdx !== index && grid[colIdx] === digit) violators.push(colIdx);
  }
  for (let r = boxStartRow; r < boxStartRow + BOX_SIZE; r++) {
    for (let c = boxStartCol; c < boxStartCol + BOX_SIZE; c++) {
      const boxIdx = r * GRID_SIZE + c;
      if (boxIdx !== index && grid[boxIdx] === digit && !violators.includes(boxIdx)) {
        violators.push(boxIdx);
      }
    }
  }
  return violators;
}

function pushHistory(state: { board: Board; history: Board[]; historyIndex: number }) {
  const newHistory = state.history.slice(0, state.historyIndex + 1);
  newHistory.push(cloneBoard(state.board));
  return { history: newHistory, historyIndex: newHistory.length - 1 };
}

function checkComplete(board: Board, solution: Grid): boolean {
  return board.every((cell, i) => cell.value !== 0 && cell.value === solution[i]);
}

function createInitialGame(difficulty: Difficulty) {
  const { puzzle, solution } = generatePuzzle(difficulty);
  const board = createBoard(puzzle);
  return {
    board,
    solution,
    difficulty,
    selectedCells: new Set<number>(),
    lastSelectedCell: null,
    inputMode: 'digit' as InputMode,
    selectedColor: 'blue' as CellColor,
    conflicts: new Set<number>(),
    shakingCells: new Set<number>(),
    shakeTrigger: 0,
    mistakes: 0,
    isGameOver: false,
    isComplete: false,
    history: [cloneBoard(board)],
    historyIndex: 0,
    timer: 0,
    isRunning: true,
    isTrainingMode: false,
  };
}

const INPUT_MODE_ORDER: InputMode[] = ['digit', 'corner', 'center', 'color'];

export const useGameStore = create<GameStore>((set) => ({
  ...createInitialGame('easy'),

  newGame: (difficulty) => set(createInitialGame(difficulty)),

  loadTrainingPuzzle: (grid) => {
    const board = createBoard(grid);
    set({
      board,
      solution: Array(81).fill(0) as Grid,
      selectedCells: new Set<number>(),
      lastSelectedCell: null,
      inputMode: 'corner' as InputMode,
      conflicts: new Set<number>(),
      shakingCells: new Set<number>(),
      shakeTrigger: 0,
      mistakes: 0,
      isGameOver: false,
      isComplete: false,
      history: [cloneBoard(board)],
      historyIndex: 0,
      timer: 0,
      isRunning: false,
      isTrainingMode: true,
    });
  },

  fillTrainingCandidates: () =>
    set((state) => {
      if (!state.isTrainingMode) return state;
      const newBoard = cloneBoard(state.board);
      const grid = boardToGrid(newBoard);
      const candidates = computeCandidates(grid);
      for (const [index, cands] of candidates) {
        for (const d of cands) {
          newBoard[index].cornerMarks.add(d);
        }
      }
      return {
        board: newBoard,
        ...pushHistory({ board: newBoard, history: state.history, historyIndex: state.historyIndex }),
      };
    }),

  fillTutorCandidates: () =>
    set((state) => {
      const newBoard = cloneBoard(state.board);
      const grid = boardToGrid(newBoard);
      const candidates = computeCandidates(grid);
      for (const [index, cands] of candidates) {
        for (const d of cands) {
          newBoard[index].cornerMarks.add(d);
        }
      }
      return {
        board: newBoard,
        ...pushHistory({ board: newBoard, history: state.history, historyIndex: state.historyIndex }),
      };
    }),

  removeTrainingCandidates: (removals) =>
    set((state) => {
      if (!state.isTrainingMode) return state;
      const newBoard = cloneBoard(state.board);
      let changed = false;
      for (const { index, digits } of removals) {
        const cell = newBoard[index];
        if (cell.given || cell.value !== 0) continue;
        for (const d of digits) {
          if (cell.cornerMarks.has(d)) {
            cell.cornerMarks.delete(d);
            changed = true;
          }
        }
      }
      if (!changed) return state;
      return {
        board: newBoard,
        ...pushHistory({ board: newBoard, history: state.history, historyIndex: state.historyIndex }),
      };
    }),

  exitTrainingMode: () => set({ isTrainingMode: false }),

  selectCell: (index) =>
    set((s) => {
      if (index === null) {
        return { selectedCells: new Set<number>(), lastSelectedCell: null };
      }
      // Toggle off if clicking the only selected cell
      if (s.selectedCells.size === 1 && s.selectedCells.has(index)) {
        return { selectedCells: new Set<number>(), lastSelectedCell: null };
      }
      return { selectedCells: new Set([index]), lastSelectedCell: index };
    }),

  toggleCellSelection: (index) =>
    set((s) => {
      const next = new Set(s.selectedCells);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return { selectedCells: next, lastSelectedCell: index };
    }),

  extendSelection: (index) =>
    set((s) => {
      const anchor = s.lastSelectedCell ?? index;
      const r1 = Math.floor(anchor / 9);
      const c1 = anchor % 9;
      const r2 = Math.floor(index / 9);
      const c2 = index % 9;
      const minR = Math.min(r1, r2);
      const maxR = Math.max(r1, r2);
      const minC = Math.min(c1, c2);
      const maxC = Math.max(c1, c2);
      const next = new Set<number>();
      for (let r = minR; r <= maxR; r++) {
        for (let c = minC; c <= maxC; c++) {
          next.add(r * 9 + c);
        }
      }
      return { selectedCells: next, lastSelectedCell: anchor };
    }),

  addToSelection: (index) =>
    set((s) => {
      if (s.selectedCells.has(index)) return s;
      const next = new Set(s.selectedCells);
      next.add(index);
      return { selectedCells: next, lastSelectedCell: index };
    }),

  selectAll: () =>
    set(() => {
      const all = new Set<number>();
      for (let i = 0; i < 81; i++) all.add(i);
      return { selectedCells: all };
    }),

  clearSelection: () =>
    set({ selectedCells: new Set<number>(), lastSelectedCell: null }),

  setInputMode: (mode) => set({ inputMode: mode }),

  cycleInputMode: () =>
    set((s) => {
      const idx = INPUT_MODE_ORDER.indexOf(s.inputMode);
      const next = INPUT_MODE_ORDER[(idx + 1) % INPUT_MODE_ORDER.length];
      return { inputMode: next };
    }),

  enterDigit: (digit) =>
    set((state) => {
      const { selectedCells, board, solution, inputMode, isTrainingMode } = state;
      if (selectedCells.size === 0 || state.isGameOver) return state;
      if (inputMode === 'color') {
        // In color mode, digits map to colors
        const color = CELL_COLORS[digit - 1];
        const newBoard = cloneBoard(board);
        for (const idx of selectedCells) {
          newBoard[idx].color = newBoard[idx].color === color ? null : color;
        }
        return {
          board: newBoard,
          ...pushHistory({ board: newBoard, history: state.history, historyIndex: state.historyIndex }),
        };
      }

      const newBoard = cloneBoard(board);
      const grid = boardToGrid(newBoard);
      let changed = false;
      let newMistakes = 0;
      const violators = new Set<number>();

      for (const idx of selectedCells) {
        const cell = newBoard[idx];
        if (cell.given) continue;

        if (inputMode === 'digit') {
          if (cell.value === digit) {
            cell.value = 0;
          } else {
            // In tutor mode, reject incorrect digits (shake but don't place)
            if (useTutorStore.getState().enabled && solution[idx] !== digit) {
              violators.add(idx);
              continue;
            }
            if (!isTrainingMode && solution[idx] !== digit) {
              newMistakes++;
            }
            cell.value = digit;
            cell.cornerMarks.clear();
            cell.centerMarks.clear();
            // If correct placement, remove this digit from marks in same row/col/box
            if (!isTrainingMode && solution[idx] === digit) {
              const row = getRow(idx);
              const col = getCol(idx);
              const boxStartRow = Math.floor(row / BOX_SIZE) * BOX_SIZE;
              const boxStartCol = Math.floor(col / BOX_SIZE) * BOX_SIZE;
              for (let i = 0; i < GRID_SIZE; i++) {
                newBoard[row * GRID_SIZE + i].cornerMarks.delete(digit);
                newBoard[row * GRID_SIZE + i].centerMarks.delete(digit);
                newBoard[i * GRID_SIZE + col].cornerMarks.delete(digit);
                newBoard[i * GRID_SIZE + col].centerMarks.delete(digit);
              }
              for (let r = boxStartRow; r < boxStartRow + BOX_SIZE; r++) {
                for (let c = boxStartCol; c < boxStartCol + BOX_SIZE; c++) {
                  newBoard[r * GRID_SIZE + c].cornerMarks.delete(digit);
                  newBoard[r * GRID_SIZE + c].centerMarks.delete(digit);
                }
              }
            }
          }
          changed = true;
        } else if (inputMode === 'corner') {
          if (cell.value !== 0) continue;
          if (cell.cornerMarks.has(digit)) {
            cell.cornerMarks.delete(digit);
            changed = true;
          } else if (isValidPlacement(grid, idx, digit)) {
            cell.cornerMarks.add(digit);
            changed = true;
          } else {
            for (const v of findViolatingCells(grid, idx, digit)) violators.add(v);
          }
        } else if (inputMode === 'center') {
          if (cell.value !== 0) continue;
          if (cell.centerMarks.has(digit)) {
            cell.centerMarks.delete(digit);
            changed = true;
          } else if (isValidPlacement(grid, idx, digit)) {
            cell.centerMarks.add(digit);
            changed = true;
          } else {
            for (const v of findViolatingCells(grid, idx, digit)) violators.add(v);
          }
        }
      }

      // Trigger shake on violating cells
      if (violators.size > 0) {
        setTimeout(() => useGameStore.setState({ shakingCells: new Set<number>(), shakeTrigger: 0 }), 400);
        if (!changed) return { shakingCells: violators, shakeTrigger: state.shakeTrigger + 1 };
      }

      if (!changed) return state;

      const updatedGrid = boardToGrid(newBoard);
      const conflicts = findConflicts(updatedGrid);
      const isComplete = isTrainingMode ? false : checkComplete(newBoard, solution);
      const totalMistakes = state.mistakes + newMistakes;
      const isGameOver = isTrainingMode ? false : totalMistakes >= 3;

      return {
        board: newBoard,
        conflicts,
        isComplete,
        mistakes: totalMistakes,
        isGameOver,
        isRunning: (isComplete || isGameOver) ? false : state.isRunning,
        ...(violators.size > 0 ? { shakingCells: violators, shakeTrigger: state.shakeTrigger + 1 } : {}),
        ...pushHistory({ board: newBoard, history: state.history, historyIndex: state.historyIndex }),
      };
    }),

  eraseCell: () =>
    set((state) => {
      const { selectedCells, board } = state;
      if (selectedCells.size === 0 || state.isGameOver) return state;

      const newBoard = cloneBoard(board);
      let changed = false;

      for (const idx of selectedCells) {
        const cell = newBoard[idx];
        if (cell.given) continue;
        if (cell.value === 0 && cell.cornerMarks.size === 0 && cell.centerMarks.size === 0) continue;
        cell.value = 0;
        cell.cornerMarks.clear();
        cell.centerMarks.clear();
        changed = true;
      }

      if (!changed) return state;

      const grid = boardToGrid(newBoard);
      const conflicts = findConflicts(grid);

      return {
        board: newBoard,
        conflicts,
        isComplete: false,
        ...pushHistory({ board: newBoard, history: state.history, historyIndex: state.historyIndex }),
      };
    }),

  applyColor: (color) =>
    set((state) => {
      const { selectedCells, board } = state;
      if (selectedCells.size === 0) return state;

      const newBoard = cloneBoard(board);
      // If all selected cells already have this color, toggle off
      const allHaveColor = [...selectedCells].every((idx) => newBoard[idx].color === color);
      for (const idx of selectedCells) {
        newBoard[idx].color = allHaveColor ? null : color;
      }

      return {
        board: newBoard,
        ...pushHistory({ board: newBoard, history: state.history, historyIndex: state.historyIndex }),
      };
    }),

  setSelectedColor: (color) => set({ selectedColor: color }),

  undo: () =>
    set((state) => {
      if (state.historyIndex <= 0) return state;
      const newIndex = state.historyIndex - 1;
      const board = cloneBoard(state.history[newIndex]);
      const grid = boardToGrid(board);
      return {
        board,
        historyIndex: newIndex,
        conflicts: findConflicts(grid),
        isComplete: checkComplete(board, state.solution),
      };
    }),

  redo: () =>
    set((state) => {
      if (state.historyIndex >= state.history.length - 1) return state;
      const newIndex = state.historyIndex + 1;
      const board = cloneBoard(state.history[newIndex]);
      const grid = boardToGrid(board);
      return {
        board,
        historyIndex: newIndex,
        conflicts: findConflicts(grid),
        isComplete: checkComplete(board, state.solution),
      };
    }),

  tick: () => set((s) => (s.isRunning ? { timer: s.timer + 1 } : s)),

  setIsRunning: (running) => set({ isRunning: running }),
}));
