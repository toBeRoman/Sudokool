import { SudokuBoard } from '../board/SudokuBoard';
import { NumberPad } from '../controls/NumberPad';
import { GameControls } from '../controls/GameControls';
import { InputToolbar } from '../controls/InputToolbar';
import { Timer } from '../controls/Timer';
import { HintPanel } from '../hints/HintPanel';
import { TutorPanel } from '../tutor/TutorPanel';
import { useGameStore } from '../../store/gameStore';
import { useTutorStore } from '../../store/tutorStore';
import { useTutorScan } from '../../hooks/useTutorScan';
import { IconCheck, IconX } from '../icons';

export function GameLayout() {
  const isComplete = useGameStore((s) => s.isComplete);
  const isGameOver = useGameStore((s) => s.isGameOver);
  const mistakes = useGameStore((s) => s.mistakes);
  const difficulty = useGameStore((s) => s.difficulty);
  const newGame = useGameStore((s) => s.newGame);

  const tutorEnabled = useTutorStore((s) => s.enabled);
  const showHighlights = useTutorStore((s) => s.showHighlights);
  const hintsRevealed = useTutorStore((s) => s.hintsRevealed);
  const detections = useTutorStore((s) => s.detections);
  const selectedIndex = useTutorStore((s) => s.selectedIndex);

  useTutorScan();

  const selectedPattern = detections[selectedIndex]?.pattern ?? null;
  const techniquePattern = tutorEnabled && showHighlights && hintsRevealed ? selectedPattern : null;

  return (
    <div className="min-h-screen bg-surface p-4 sm:p-6 lg:p-8">
      <header className="text-center mb-4 sm:mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-text-primary">
          Sudokool
        </h1>
        <p className="text-sm text-text-secondary">AI-Coached Sudoku</p>
      </header>

      {isGameOver && (
        <div className="text-center mb-4 py-3 px-4 bg-cell-conflict border border-cell-conflict-text/30 rounded-lg max-w-lg mx-auto animate-fade-in">
          <span className="inline-flex items-center gap-2 text-lg font-bold text-cell-conflict-text">
            <IconX />
            Game Over — 3 mistakes!
          </span>
          <button
            onClick={() => newGame(difficulty)}
            className="ml-3 px-4 py-1.5 rounded-lg bg-cell-input text-white text-sm font-medium hover:opacity-90 cursor-pointer"
          >
            New Game
          </button>
        </div>
      )}

      {isComplete && (
        <div className="text-center mb-4 py-3 px-4 bg-hint-bg border border-hint-border rounded-lg max-w-lg mx-auto animate-celebrate">
          <span className="inline-flex items-center gap-2 text-lg font-bold text-text-primary">
            <IconCheck />
            Puzzle Complete!
          </span>
        </div>
      )}

      <div className="flex flex-col lg:flex-row items-center lg:items-start justify-center gap-6 lg:gap-8 max-w-5xl mx-auto">
        {/* Board column */}
        <div className="flex flex-col items-center gap-4 w-full max-w-[min(480px,calc(100vw-2rem))]">
          <div className="flex items-center justify-between w-full px-1">
            <GameControls />
            <Timer mistakes={mistakes} isGameOver={isGameOver} />
          </div>
          <SudokuBoard techniquePattern={techniquePattern} />
          <InputToolbar />
          <NumberPad />
        </div>

        {/* Right panel column */}
        <div className="w-full lg:w-80 xl:w-96 space-y-4">
          {tutorEnabled && <TutorPanel />}
          <HintPanel />
        </div>
      </div>
    </div>
  );
}
