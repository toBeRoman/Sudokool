import { useEffect } from 'react';
import { useGameStore } from '../store/gameStore';
import type { Digit, InputMode } from '../engine/types';
import { CELL_COLORS } from '../engine/types';
import { GRID_SIZE } from '../utils/constants';

const MODE_KEYS: Record<string, InputMode> = {
  q: 'digit',
  w: 'corner',
  e: 'center',
  r: 'color',
};

export function useKeyboardInput() {
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      // Ignore if typing in an input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      const state = useGameStore.getState();
      const {
        selectedCells,
        lastSelectedCell,
        inputMode,
        selectCell,
        extendSelection,
        selectAll,
        clearSelection,
        setInputMode,
        cycleInputMode,
        enterDigit,
        eraseCell,
        applyColor,
        undo,
        redo,
      } = state;

      // Ctrl+A → select all
      if ((e.ctrlKey || e.metaKey) && e.key === 'a') {
        e.preventDefault();
        selectAll();
        return;
      }

      // Undo/Redo
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
        e.preventDefault();
        redo();
        return;
      }

      // Don't intercept Ctrl+C/V/X (clipboard)
      if (e.ctrlKey || e.metaKey) return;

      // Escape → clear selection
      if (e.key === 'Escape') {
        e.preventDefault();
        clearSelection();
        return;
      }

      // Tab → cycle input modes
      if (e.key === 'Tab') {
        e.preventDefault();
        cycleInputMode();
        return;
      }

      // Z/X/C/V without modifiers → switch input mode
      if (MODE_KEYS[e.key.toLowerCase()] && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        setInputMode(MODE_KEYS[e.key.toLowerCase()]);
        return;
      }

      // Digits 1-9
      if (e.key >= '1' && e.key <= '9') {
        e.preventDefault();
        if (inputMode === 'color') {
          const color = CELL_COLORS[parseInt(e.key) - 1];
          applyColor(color);
        } else {
          enterDigit(parseInt(e.key) as Digit);
        }
        return;
      }

      // Erase
      if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        e.preventDefault();
        eraseCell();
        return;
      }

      // Arrow keys (with Shift for extend selection)
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        const anchor = lastSelectedCell ?? 0;
        if (selectedCells.size === 0) {
          selectCell(0);
          return;
        }

        const row = Math.floor(anchor / GRID_SIZE);
        const col = anchor % GRID_SIZE;
        let newRow = row;
        let newCol = col;

        switch (e.key) {
          case 'ArrowUp': newRow = Math.max(0, row - 1); break;
          case 'ArrowDown': newRow = Math.min(GRID_SIZE - 1, row + 1); break;
          case 'ArrowLeft': newCol = Math.max(0, col - 1); break;
          case 'ArrowRight': newCol = Math.min(GRID_SIZE - 1, col + 1); break;
        }

        const newIdx = newRow * GRID_SIZE + newCol;
        if (e.shiftKey) {
          extendSelection(newIdx);
        } else {
          selectCell(newIdx);
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
}
