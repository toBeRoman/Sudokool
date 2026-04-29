import { useGameStore } from '../../store/gameStore';
import type { Digit } from '../../engine/types';
import { CELL_COLORS } from '../../engine/types';
import { IconBackspace } from '../icons';

export function NumberPad() {
  const enterDigit = useGameStore((s) => s.enterDigit);
  const eraseCell = useGameStore((s) => s.eraseCell);
  const applyColor = useGameStore((s) => s.applyColor);
  const inputMode = useGameStore((s) => s.inputMode);
  const board = useGameStore((s) => s.board);

  // Count remaining for each digit
  const counts = new Map<Digit, number>();
  for (let d = 1; d <= 9; d++) {
    const placed = board.filter((c) => c.value === d).length;
    counts.set(d as Digit, 9 - placed);
  }

  const handleDigit = (d: Digit) => {
    if (inputMode === 'color') {
      applyColor(CELL_COLORS[d - 1]);
    } else {
      enterDigit(d);
    }
  };

  return (
    <div className="grid grid-cols-5 gap-2 sm:gap-2.5 w-full max-w-[320px]">
      {([1, 2, 3, 4, 5, 6, 7, 8, 9] as Digit[]).map((d) => {
        const remaining = counts.get(d)!;
        return (
          <button
            key={d}
            className={`
              flex flex-col items-center justify-center
              py-2.5 sm:py-3 rounded-lg
              font-semibold text-lg sm:text-xl
              transition-all cursor-pointer
              ${remaining === 0 && inputMode === 'digit'
                ? 'bg-surface-alt text-text-secondary/40'
                : 'bg-surface-alt text-text-primary hover:bg-cell-selected hover:shadow-sm active:scale-95'
              }
            `}
            onClick={() => handleDigit(d)}
          >
            <span>{d}</span>
            {inputMode === 'digit' && (
              <span className="text-[10px] sm:text-xs text-text-secondary font-normal mt-0.5">
                {remaining}
              </span>
            )}
          </button>
        );
      })}
      <button
        className="flex items-center justify-center gap-1.5 py-2.5 sm:py-3 rounded-lg bg-surface-alt text-text-secondary hover:bg-cell-conflict/30 hover:shadow-sm active:scale-95 transition-all cursor-pointer text-sm sm:text-base font-medium"
        onClick={eraseCell}
      >
        <IconBackspace />
        Erase
      </button>
    </div>
  );
}
