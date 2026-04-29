import { useTutorStore } from '../../store/tutorStore';
import { getTechnique } from '../../engine/techniques/catalog';
import type { Tier } from '../../engine/techniques/types';
import type { Digit } from '../../engine/types';
import { getRow, getCol } from '../../engine/validator';

const TIER_BADGE: Record<Tier, { label: string; className: string }> = {
  beginner: { label: 'Beginner', className: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
  intermediate: { label: 'Intermediate', className: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
  advanced: { label: 'Advanced', className: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' },
  expert: { label: 'Expert', className: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
};

function cellName(index: number): string {
  return `R${getRow(index) + 1}C${getCol(index) + 1}`;
}

function formatEliminations(eliminations: Map<number, Set<Digit>>): string {
  const parts: string[] = [];
  for (const [idx, digits] of eliminations) {
    const ds = [...digits].sort().join(',');
    parts.push(`${cellName(idx)}: ${ds}`);
  }
  return parts.join('; ');
}

function formatPlacements(placements: Map<number, Digit>): string {
  const parts: string[] = [];
  for (const [idx, digit] of placements) {
    parts.push(`${cellName(idx)} = ${digit}`);
  }
  return parts.join('; ');
}

export function TutorPanel() {
  const detections = useTutorStore((s) => s.detections);
  const selectedIndex = useTutorStore((s) => s.selectedIndex);
  const puzzleSolved = useTutorStore((s) => s.puzzleSolved);
  const showHighlights = useTutorStore((s) => s.showHighlights);
  const hintsRevealed = useTutorStore((s) => s.hintsRevealed);
  const toggleHighlights = useTutorStore((s) => s.toggleHighlights);
  const toggleHintsRevealed = useTutorStore((s) => s.toggleHintsRevealed);
  const setSelectedIndex = useTutorStore((s) => s.setSelectedIndex);

  return (
    <div className="rounded-lg border border-border-thin bg-surface-alt p-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-bold text-text-primary">Tutor</h2>
        {detections.length > 0 && !puzzleSolved && (
          <div className="flex gap-1.5">
            <button
              onClick={toggleHintsRevealed}
              className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                hintsRevealed
                  ? 'bg-cell-input text-white hover:opacity-90'
                  : 'bg-surface text-text-primary border border-border-thin hover:bg-cell-highlighted'
              }`}
            >
              {hintsRevealed ? 'Hide Hints' : 'Reveal Hints'}
            </button>
            <button
              onClick={toggleHighlights}
              className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                showHighlights
                  ? 'bg-cell-input text-white hover:opacity-90'
                  : 'bg-surface text-text-primary border border-border-thin hover:bg-cell-highlighted'
              }`}
            >
              {showHighlights ? 'Hide Board Highlights' : 'Show Board Highlights'}
            </button>
          </div>
        )}
      </div>

      {puzzleSolved && (
        <div className="text-center py-4">
          <p className="text-lg font-bold text-green-600 dark:text-green-400">
            Puzzle Complete!
          </p>
          <p className="text-sm text-text-secondary mt-1">
            Great job solving with technique guidance.
          </p>
        </div>
      )}

      {!puzzleSolved && detections.length === 0 && (
        <p className="text-sm text-text-secondary">
          No techniques detected — try placing candidates or check your marks.
        </p>
      )}

      {!puzzleSolved && detections.length > 0 && (
        <div className="space-y-2">
          {!hintsRevealed && (
            <p className="text-sm text-text-secondary">
              {detections.length} technique{detections.length !== 1 ? 's' : ''} found. Click "Reveal Hints" to see details.
            </p>
          )}

          {hintsRevealed && detections.map((detection, i) => {
            const technique = getTechnique(detection.techniqueId);
            if (!technique) return null;
            const isSelected = i === selectedIndex;
            const pattern = detection.pattern;

            return (
              <button
                key={`${detection.techniqueId}-${i}`}
                onClick={() => setSelectedIndex(i)}
                className={`w-full text-left rounded-lg p-3 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-cell-highlighted border border-cell-input/30'
                    : 'bg-surface border border-border-thin hover:bg-cell-highlighted/50'
                }`}
              >
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-text-primary text-sm">{technique.name}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${TIER_BADGE[technique.tier].className}`}>
                    {TIER_BADGE[technique.tier].label}
                  </span>
                </div>

                <p className="text-xs text-text-secondary mt-1">{technique.shortDescription}</p>

                {isSelected && (
                  <div className="mt-2 space-y-1.5">
                    <p className="text-sm text-text-primary">{pattern.description}</p>

                    {pattern.eliminations.size > 0 && (
                      <div className="text-xs">
                        <span className="font-medium text-red-600 dark:text-red-400">Eliminations: </span>
                        <span className="text-text-secondary">{formatEliminations(pattern.eliminations)}</span>
                      </div>
                    )}

                    {pattern.placements.size > 0 && (
                      <div className="text-xs">
                        <span className="font-medium text-green-600 dark:text-green-400">Placements: </span>
                        <span className="text-text-secondary">{formatPlacements(pattern.placements)}</span>
                      </div>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
