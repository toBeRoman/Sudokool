import { useEffect, useRef } from 'react';
import type { Cell, CellColor, Digit } from '../../engine/types';

interface SudokuCellProps {
  cell: Cell;
  index: number;
  isSelected: boolean;
  isHighlighted: boolean;
  isConflict: boolean;
  isSameValue: boolean;
  isShaking: boolean;
  shakeTrigger: number;
  digitColor?: string;
  techniqueHighlight?: 'primary' | 'elimination' | null;
  highlightedCandidates?: Set<Digit>;
  eliminatedCandidates?: Set<Digit>;
  selectedValue: number;
  placement?: Digit;
  onPointerDown: (e: React.PointerEvent) => void;
  onPointerEnter: (e: React.PointerEvent) => void;
}

const COLOR_VAR_MAP: Record<CellColor, string> = {
  gray: 'var(--color-cell-color-gray)',
  red: 'var(--color-cell-color-red)',
  orange: 'var(--color-cell-color-orange)',
  yellow: 'var(--color-cell-color-yellow)',
  green: 'var(--color-cell-color-green)',
  teal: 'var(--color-cell-color-teal)',
  blue: 'var(--color-cell-color-blue)',
  purple: 'var(--color-cell-color-purple)',
  pink: 'var(--color-cell-color-pink)',
};

// Corner positions: digits 1-9 placed in a 3x3 grid
// Layout: 1 2 3 / 4 5 6 / 7 8 9
const CORNER_POSITIONS: Record<number, string> = {
  1: 'top-0 left-0.5',
  2: 'top-0 left-1/2 -translate-x-1/2',
  3: 'top-0 right-0.5',
  4: 'top-1/2 -translate-y-1/2 left-0.5',
  5: 'top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2',
  6: 'top-1/2 -translate-y-1/2 right-0.5',
  7: 'bottom-0 left-0.5',
  8: 'bottom-0 left-1/2 -translate-x-1/2',
  9: 'bottom-0 right-0.5',
};

export function SudokuCell({
  cell,
  index,
  isSelected,
  isHighlighted,
  isConflict,
  isSameValue,
  isShaking,
  shakeTrigger,
  digitColor,
  techniqueHighlight,
  highlightedCandidates,
  eliminatedCandidates,
  selectedValue,
  placement,
  onPointerDown,
  onPointerEnter,
}: SudokuCellProps) {
  const row = Math.floor(index / 9);
  const col = index % 9;
  const cellRef = useRef<HTMLDivElement>(null);
  const spanRef = useRef<HTMLSpanElement>(null);
  const prevValue = useRef(cell.value);

  // Animate on value change
  useEffect(() => {
    if (cell.value !== prevValue.current && cell.value !== 0 && spanRef.current) {
      spanRef.current.classList.remove('cell-enter');
      void spanRef.current.offsetWidth;
      spanRef.current.classList.add('cell-enter');
    }
    prevValue.current = cell.value;
  }, [cell.value]);

  // Shake animation on violation
  useEffect(() => {
    if (isShaking && cellRef.current) {
      cellRef.current.classList.remove('cell-error');
      void cellRef.current.offsetWidth;
      cellRef.current.classList.add('cell-error');
    }
  }, [isShaking, shakeTrigger]);

  // Thick borders at box boundaries
  const borderClasses = [
    col % 3 === 0 && col !== 0 ? 'border-l-2 border-l-border-thick' : 'border-l border-l-border-thin',
    row % 3 === 0 && row !== 0 ? 'border-t-2 border-t-border-thick' : 'border-t border-t-border-thin',
  ].join(' ');

  let bgClass = 'bg-surface';
  if (isSelected) bgClass = 'bg-cell-selected';
  else if (techniqueHighlight === 'primary') bgClass = 'highlight-primary';
  else if (techniqueHighlight === 'elimination') bgClass = 'highlight-elimination';
  else if (isConflict) bgClass = 'bg-cell-conflict';
  else if (isSameValue) bgClass = 'bg-cell-highlighted';
  else if (isHighlighted) bgClass = 'bg-cell-highlighted/50';

  // Cell color as inline style (user-applied background color)
  const cellBgStyle: React.CSSProperties = {};
  const useInlineBg = !isSelected && !isConflict;
  if (useInlineBg && cell.color) {
    cellBgStyle.backgroundColor = COLOR_VAR_MAP[cell.color];
  }

  const textColor = isConflict && !cell.given
    ? 'text-cell-conflict-text'
    : cell.given
      ? 'text-cell-given font-bold'
      : 'text-cell-input';

  const animClass = isConflict && !cell.given ? 'cell-error' : '';

  return (
    <div
      ref={cellRef}
      className={`
        relative flex items-center justify-center
        aspect-square cursor-pointer select-none touch-none
        transition-colors duration-100
        ${borderClasses} ${cell.color && useInlineBg ? '' : bgClass} ${digitColor && !isConflict ? '' : textColor} ${animClass}
      `}
      style={cellBgStyle}
      onPointerDown={onPointerDown}
      onPointerEnter={onPointerEnter}
      role="gridcell"
      aria-label={`Row ${row + 1}, Column ${col + 1}${cell.value ? `, value ${cell.value}` : ', empty'}`}
    >
      {cell.value !== 0 ? (
        <span
          ref={spanRef}
          className={`leading-none transition-transform duration-150 ${cell.given ? 'font-bold' : ''} ${
            isSameValue || isSelected
              ? 'text-xl sm:text-2xl md:text-3xl scale-110'
              : 'text-lg sm:text-xl md:text-2xl'
          }`}
          style={digitColor && !isConflict ? { color: digitColor } : undefined}
        >
          {cell.value}
        </span>
      ) : placement ? (
        <span className="text-lg sm:text-xl md:text-2xl leading-none font-bold text-green-600 dark:text-green-400">
          {placement}
        </span>
      ) : (
        <>
          {/* Corner marks */}
          {cell.cornerMarks.size > 0 && (
            <div className="absolute inset-0 pointer-events-none">
              {([1, 2, 3, 4, 5, 6, 7, 8, 9] as Digit[]).map((d) => {
                if (!cell.cornerMarks.has(d)) return null;
                const isEliminated = eliminatedCandidates?.has(d);
                const isCandHighlighted = highlightedCandidates?.has(d);
                const isEnlarged = isSelected || d === selectedValue;
                const sizeClass = isEnlarged
                  ? 'text-[9px] sm:text-[10px] md:text-[11px] font-bold'
                  : 'text-[7px] sm:text-[8px] md:text-[9px]';
                let candClass = `absolute ${sizeClass} leading-none font-medium transition-all duration-150 ${CORNER_POSITIONS[d]}`;
                if (isEliminated) {
                  candClass += ' candidate-eliminated';
                } else if (isCandHighlighted) {
                  candClass += ' candidate-highlight';
                } else {
                  candClass += ' text-pencil';
                }
                return (
                  <span key={d} className={candClass}>
                    {d}
                  </span>
                );
              })}
            </div>
          )}
          {/* Center marks */}
          {cell.centerMarks.size > 0 && (
            <span className="text-cell-input leading-none font-medium pointer-events-none flex items-center">
              {[...cell.centerMarks].sort().map((d) => {
                const isEnlarged = isSelected || d === selectedValue;
                return (
                  <span
                    key={d}
                    className={`transition-all duration-150 ${
                      isEnlarged
                        ? 'text-[10px] sm:text-[11px] md:text-[12px] font-bold'
                        : 'text-[8px] sm:text-[9px] md:text-[10px]'
                    }`}
                  >
                    {d}
                  </span>
                );
              })}
            </span>
          )}
        </>
      )}
    </div>
  );
}
