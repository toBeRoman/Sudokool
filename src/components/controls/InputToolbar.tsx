import { useGameStore } from '../../store/gameStore';
import { useSettingsStore } from '../../store/settingsStore';
import type { InputMode, CellColor } from '../../engine/types';
import { CELL_COLORS } from '../../engine/types';

const MODE_BUTTONS: { mode: InputMode; label: string; key: string }[] = [
  { mode: 'digit', label: 'Digit', key: 'Q' },
  { mode: 'corner', label: 'Corner', key: 'W' },
  { mode: 'center', label: 'Center', key: 'E' },
  { mode: 'color', label: 'Color', key: 'R' },
];

const COLOR_DISPLAY: Record<CellColor, string> = {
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

export function InputToolbar() {
  const inputMode = useGameStore((s) => s.inputMode);
  const setInputMode = useGameStore((s) => s.setInputMode);
  const selectedColor = useGameStore((s) => s.selectedColor);
  const setSelectedColor = useGameStore((s) => s.setSelectedColor);
  const applyColor = useGameStore((s) => s.applyColor);
  const highlightSameNumbers = useSettingsStore((s) => s.highlightSameNumbers);
  const setHighlightSameNumbers = useSettingsStore((s) => s.setHighlightSameNumbers);

  return (
    <div className="flex flex-col items-center gap-2 w-full">
      {/* Mode buttons + highlight toggle */}
      <div className="flex gap-1.5 items-center">
        {MODE_BUTTONS.map(({ mode, label, key }) => (
          <button
            key={mode}
            onClick={() => setInputMode(mode)}
            className={`
              relative px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer
              ${inputMode === mode
                ? 'bg-cell-input text-white'
                : 'bg-surface-alt text-text-primary hover:bg-cell-highlighted'
              }
            `}
            title={`${label} mode (${key})`}
          >
            {label}
            <span className={`ml-1.5 text-[10px] font-normal ${inputMode === mode ? 'text-white/50' : 'text-text-secondary/50'}`}>
              {key}
            </span>
          </button>
        ))}
        <span className="w-px h-6 bg-border-thin mx-1" />
        <button
          onClick={() => setHighlightSameNumbers(!highlightSameNumbers)}
          className={`
            px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer
            ${highlightSameNumbers
              ? 'bg-cell-input text-white'
              : 'bg-surface-alt text-text-primary hover:bg-cell-highlighted'
            }
          `}
          title="Color cells by digit"
        >
          #=Color
        </button>
      </div>

      {/* Color palette (only in color mode) */}
      {inputMode === 'color' && (
        <div className="flex gap-2">
          {CELL_COLORS.map((color) => (
            <button
              key={color}
              onClick={() => {
                setSelectedColor(color);
                applyColor(color);
              }}
              className={`
                w-8 h-8 sm:w-9 sm:h-9 rounded-md cursor-pointer transition-transform
                ${selectedColor === color ? 'ring-2 ring-cell-input scale-110' : 'hover:scale-105'}
              `}
              style={{ backgroundColor: COLOR_DISPLAY[color] }}
              title={color}
              aria-label={`Color: ${color}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
