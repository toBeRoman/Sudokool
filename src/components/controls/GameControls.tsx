import { useGameStore } from '../../store/gameStore';
import { useTutorStore } from '../../store/tutorStore';
import type { Difficulty } from '../../engine/types';
import { DIFFICULTY_CONFIGS } from '../../utils/constants';
import { IconRefresh, IconUndo, IconRedo } from '../icons';
import { TutorToggle } from '../tutor/TutorToggle';

export function GameControls() {
  const difficulty = useGameStore((s) => s.difficulty);
  const newGame = useGameStore((s) => s.newGame);
  const undo = useGameStore((s) => s.undo);
  const redo = useGameStore((s) => s.redo);
  const historyIndex = useGameStore((s) => s.historyIndex);
  const historyLength = useGameStore((s) => s.history.length);
  const tutorReset = useTutorStore((s) => s.reset);
  const fillCandidates = useGameStore((s) => s.fillTutorCandidates);

  const handleNewGame = (diff: Difficulty) => {
    tutorReset();
    newGame(diff);
  };

  return (
    <div className="flex flex-wrap items-center gap-2 sm:gap-3 bg-surface-alt rounded-lg border border-border-thin px-2 py-1.5">
      <select
        value={difficulty}
        onChange={(e) => handleNewGame(e.target.value as Difficulty)}
        className="px-3 py-2.5 rounded-lg bg-surface text-text-primary border border-border-thin cursor-pointer text-sm"
      >
        {(Object.entries(DIFFICULTY_CONFIGS) as [Difficulty, { label: string }][]).map(
          ([key, cfg]) => (
            <option key={key} value={key}>
              {cfg.label}
            </option>
          )
        )}
      </select>

      <button
        onClick={() => handleNewGame(difficulty)}
        className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-cell-input text-white font-medium text-sm hover:opacity-90 active:scale-95 transition-all cursor-pointer"
      >
        <IconRefresh />
        New Game
      </button>

      <div className="flex gap-1">
        <button
          onClick={undo}
          disabled={historyIndex <= 0}
          className="px-3 py-2.5 rounded-lg bg-surface text-text-primary text-sm disabled:opacity-30 hover:bg-cell-highlighted transition-colors cursor-pointer disabled:cursor-not-allowed"
          title="Undo (Ctrl+Z)"
        >
          <IconUndo />
        </button>
        <button
          onClick={redo}
          disabled={historyIndex >= historyLength - 1}
          className="px-3 py-2.5 rounded-lg bg-surface text-text-primary text-sm disabled:opacity-30 hover:bg-cell-highlighted transition-colors cursor-pointer disabled:cursor-not-allowed"
          title="Redo (Ctrl+Y)"
        >
          <IconRedo />
        </button>
      </div>

      <button
        onClick={fillCandidates}
        className="px-3 py-2.5 rounded-lg bg-surface text-text-primary text-sm hover:bg-cell-highlighted transition-colors cursor-pointer"
        title="Fill all valid candidates as corner marks"
      >
        Fill Marks
      </button>

      <TutorToggle />
    </div>
  );
}
