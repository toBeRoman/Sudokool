import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { useGameStore } from '../../store/gameStore';
import { useSettingsStore } from '../../store/settingsStore';
import { getRow, getCol, getBox } from '../../engine/validator';
import { SudokuCell } from './SudokuCell';
import type { TechniquePattern } from '../../engine/techniques/types';
import type { Digit } from '../../engine/types';

// 9 distinct text colors for digit-based coloring
const DIGIT_COLORS = [
  'var(--color-digit-1)',
  'var(--color-digit-2)',
  'var(--color-digit-3)',
  'var(--color-digit-4)',
  'var(--color-digit-5)',
  'var(--color-digit-6)',
  'var(--color-digit-7)',
  'var(--color-digit-8)',
  'var(--color-digit-9)',
];

interface SudokuBoardProps {
  techniquePattern?: TechniquePattern | null;
}

export function SudokuBoard({ techniquePattern }: SudokuBoardProps = {}) {
  const board = useGameStore((s) => s.board);
  const selectedCells = useGameStore((s) => s.selectedCells);
  const conflicts = useGameStore((s) => s.conflicts);
  const shakingCells = useGameStore((s) => s.shakingCells);
  const shakeTrigger = useGameStore((s) => s.shakeTrigger);
  const selectCell = useGameStore((s) => s.selectCell);
  const toggleCellSelection = useGameStore((s) => s.toggleCellSelection);
  const extendSelection = useGameStore((s) => s.extendSelection);
  const addToSelection = useGameStore((s) => s.addToSelection);

  const highlightSameNumbers = useSettingsStore((s) => s.highlightSameNumbers);
  const clearSelection = useGameStore((s) => s.clearSelection);
  const [isDragging, setIsDragging] = useState(false);
  const boardRef = useRef<HTMLDivElement>(null);

  // Compute highlighted cells as union of row/col/box for all selected cells
  const highlightedCells = useMemo(() => {
    const highlighted = new Set<number>();
    for (const idx of selectedCells) {
      const row = getRow(idx);
      const col = getCol(idx);
      const box = getBox(idx);
      for (let i = 0; i < 81; i++) {
        if (selectedCells.has(i)) continue;
        if (getRow(i) === row || getCol(i) === col || getBox(i) === box) {
          highlighted.add(i);
        }
      }
    }
    return highlighted;
  }, [selectedCells]);

  // Selected value for same-value highlighting (only when single cell selected)
  const selectedValue = useMemo(() => {
    if (selectedCells.size === 1) {
      const idx = [...selectedCells][0];
      return board[idx].value;
    }
    return 0;
  }, [selectedCells, board]);

  const handlePointerDown = useCallback(
    (index: number, e: React.PointerEvent) => {
      e.preventDefault();
      if (e.shiftKey) {
        extendSelection(index);
      } else if (e.ctrlKey || e.metaKey) {
        toggleCellSelection(index);
      } else {
        selectCell(index);
      }
      setIsDragging(true);
    },
    [selectCell, toggleCellSelection, extendSelection]
  );

  const handlePointerEnter = useCallback(
    (index: number, e: React.PointerEvent) => {
      if (isDragging && e.buttons > 0) {
        addToSelection(index);
      }
    },
    [isDragging, addToSelection]
  );

  useEffect(() => {
    const handlePointerUp = () => setIsDragging(false);
    window.addEventListener('pointerup', handlePointerUp);
    return () => window.removeEventListener('pointerup', handlePointerUp);
  }, []);

  // Compute per-cell technique highlight data
  const techniqueHighlightSet = useMemo(
    () => new Set(techniquePattern ? techniquePattern.highlightCells : []),
    [techniquePattern]
  );
  const techniqueEliminations = useMemo(
    () => techniquePattern?.eliminations ?? new Map<number, Set<Digit>>(),
    [techniquePattern]
  );
  const techniqueHighlightCandidates = useMemo(
    () => techniquePattern?.highlightCandidates ?? new Map<number, Set<Digit>>(),
    [techniquePattern]
  );
  const techniquePlacements = useMemo(
    () => techniquePattern?.placements ?? new Map<number, Digit>(),
    [techniquePattern]
  );

  // Clear selection when clicking outside the board (but not on buttons/controls)
  useEffect(() => {
    const handleClickOutside = (e: PointerEvent) => {
      if (boardRef.current && !boardRef.current.contains(e.target as Node)) {
        const target = e.target as HTMLElement;
        if (target.closest('button, select, input, [role="toolbar"]')) return;
        clearSelection();
      }
    };
    window.addEventListener('pointerdown', handleClickOutside);
    return () => window.removeEventListener('pointerdown', handleClickOutside);
  }, [clearSelection]);

  return (
    <div
      ref={boardRef}
      className="grid grid-cols-9 grid-rows-9 border-2 border-border-thick bg-board-bg w-full max-w-[480px] aspect-square touch-none board-shadow rounded-lg overflow-hidden"
      role="grid"
      aria-label="Sudoku board"
    >
      {board.map((cell, i) => {
        const isSelected = selectedCells.has(i);
        const isHighlighted = highlightedCells.has(i);
        const isSameValue =
          !isSelected && selectedValue !== 0 && cell.value === selectedValue;
        const isConflict = conflicts.has(i);
        const isShaking = shakingCells.has(i);
        const digitColor = highlightSameNumbers && cell.value !== 0
          ? DIGIT_COLORS[cell.value - 1]
          : undefined;

        // Technique highlight data
        const cellEliminations = techniqueEliminations.get(i);
        const techHighlight = techniqueHighlightSet.has(i)
          ? 'primary' as const
          : cellEliminations && cellEliminations.size > 0
            ? 'elimination' as const
            : null;

        return (
          <SudokuCell
            key={i}
            cell={cell}
            index={i}
            isSelected={isSelected}
            isHighlighted={isHighlighted}
            isConflict={isConflict}
            isSameValue={isSameValue}
            isShaking={isShaking}
            shakeTrigger={shakeTrigger}
            digitColor={digitColor}
            techniqueHighlight={techHighlight}
            highlightedCandidates={techniqueHighlightCandidates.get(i)}
            eliminatedCandidates={cellEliminations}
            selectedValue={selectedValue}
            placement={techniquePlacements.get(i)}
            onPointerDown={(e) => handlePointerDown(i, e)}
            onPointerEnter={(e) => handlePointerEnter(i, e)}
          />
        );
      })}
    </div>
  );
}
