import { useEffect } from 'react';
import { useTrainingStore } from '../../store/trainingStore';
import { useGameStore } from '../../store/gameStore';
import { getTechnique, TECHNIQUE_EXAMPLES } from '../../engine/techniques/catalog';
import { detectTechnique } from '../../engine/techniques';
import { computeCandidates } from '../../engine/candidates';
import { boardToGrid } from '../../engine/board';
import { SudokuBoard } from '../board/SudokuBoard';
import { InputToolbar } from '../controls/InputToolbar';
import { NumberPad } from '../controls/NumberPad';
import { LessonChat } from './LessonChat';
import type { Tier } from '../../engine/techniques/types';

const TIER_BADGE: Record<Tier, { label: string; className: string }> = {
  beginner: { label: 'Beginner', className: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
  intermediate: { label: 'Intermediate', className: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
  advanced: { label: 'Advanced', className: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' },
  expert: { label: 'Expert', className: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
};

export function LessonView() {
  const activeTechnique = useTrainingStore((s) => s.activeTechnique);
  const currentStep = useTrainingStore((s) => s.currentStep);
  const showHighlights = useTrainingStore((s) => s.showHighlights);
  const detectedPattern = useTrainingStore((s) => s.detectedPattern);
  const nextStep = useTrainingStore((s) => s.nextStep);
  const prevStep = useTrainingStore((s) => s.prevStep);
  const toggleHighlights = useTrainingStore((s) => s.toggleHighlights);
  const setDetectedPattern = useTrainingStore((s) => s.setDetectedPattern);
  const completeLesson = useTrainingStore((s) => s.completeLesson);
  const exitLesson = useTrainingStore((s) => s.exitLesson);
  const progress = useTrainingStore((s) => s.progress);

  const board = useGameStore((s) => s.board);
  const undo = useGameStore((s) => s.undo);
  const redo = useGameStore((s) => s.redo);
  const loadTrainingPuzzle = useGameStore((s) => s.loadTrainingPuzzle);

  const technique = activeTechnique ? getTechnique(activeTechnique) : null;
  const example = activeTechnique ? TECHNIQUE_EXAMPLES[activeTechnique] : null;

  const totalSteps = technique ? technique.steps.length + 1 : 0; // +1 for explanation

  // Detect pattern when the board changes
  useEffect(() => {
    if (!activeTechnique || !board) return;

    const grid = boardToGrid(board);
    const candidates = computeCandidates(grid);
    const patterns = detectTechnique(activeTechnique, grid, candidates);

    if (patterns.length > 0) {
      setDetectedPattern(patterns[0]);
    } else {
      setDetectedPattern(null);
    }
  }, [activeTechnique, board, setDetectedPattern]);

  if (!technique || !example) return null;

  const isCompleted = progress[technique.id]?.completed;
  const badge = TIER_BADGE[technique.tier];

  const handleComplete = () => {
    completeLesson();
    exitLesson();
  };

  const handleResetBoard = () => {
    if (!activeTechnique) return;
    const ex = TECHNIQUE_EXAMPLES[activeTechnique];
    loadTrainingPuzzle(ex.grid);
  };

  const isLastStep = currentStep >= totalSteps - 1;

  return (
    <div className="max-w-6xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <button
          onClick={exitLesson}
          className="flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Back
        </button>
        <h2 className="text-xl font-bold text-text-primary">{technique.name}</h2>
        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${badge.className}`}>
          {badge.label}
        </span>
        {isCompleted && (
          <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
            Completed
          </span>
        )}
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Board column */}
        <div className="flex flex-col items-center gap-3 w-full max-w-[min(480px,calc(100vw-2rem))] mx-auto lg:mx-0 flex-shrink-0">
          <SudokuBoard techniquePattern={showHighlights ? detectedPattern : null} />

          {/* Board controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={undo}
              className="text-xs px-3 py-1.5 rounded-lg border border-border-thin bg-surface-alt text-text-secondary hover:bg-cell-highlighted transition-colors cursor-pointer"
              title="Undo"
            >
              Undo
            </button>
            <button
              onClick={redo}
              className="text-xs px-3 py-1.5 rounded-lg border border-border-thin bg-surface-alt text-text-secondary hover:bg-cell-highlighted transition-colors cursor-pointer"
              title="Redo"
            >
              Redo
            </button>
            <button
              onClick={handleResetBoard}
              className="text-xs px-3 py-1.5 rounded-lg border border-border-thin bg-surface-alt text-text-secondary hover:bg-cell-highlighted transition-colors cursor-pointer"
              title="Reset board to original example"
            >
              Reset Board
            </button>
            <button
              onClick={toggleHighlights}
              className={`text-xs px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                showHighlights
                  ? 'bg-cell-input text-white border-cell-input'
                  : 'bg-surface-alt text-text-secondary border-border-thin hover:bg-cell-highlighted'
              }`}
            >
              {showHighlights ? 'Highlights On' : 'Highlights Off'}
            </button>
          </div>

          {/* Input toolbar & number pad */}
          <InputToolbar />
          <NumberPad />

          <p className="text-xs text-text-secondary text-center">
            {example.description}
          </p>
        </div>

        {/* Right column: explanation + chat */}
        <div className="flex-1 min-w-0 flex flex-col gap-4">
          {/* Explanation panel */}
          <div className="bg-surface-alt rounded-lg p-4 card-shadow">
            {/* Step indicator */}
            <div className="flex items-center gap-1 mb-3">
              {Array.from({ length: totalSteps }, (_, i) => (
                <div
                  key={i}
                  className={`h-1.5 flex-1 rounded-full transition-colors ${
                    i <= currentStep ? 'bg-cell-input' : 'bg-border-thin'
                  }`}
                />
              ))}
            </div>

            <div className="mb-4">
              {currentStep === 0 ? (
                <div>
                  <h3 className="text-sm font-semibold text-text-primary mb-2">Overview</h3>
                  <p className="text-sm text-text-secondary leading-relaxed whitespace-pre-line">
                    {technique.explanation}
                  </p>
                </div>
              ) : (
                <div>
                  <h3 className="text-sm font-semibold text-text-primary mb-2">
                    Step {currentStep} of {technique.steps.length}
                  </h3>
                  <p className="text-sm text-text-secondary leading-relaxed">
                    {technique.steps[currentStep - 1].text}
                  </p>
                </div>
              )}
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between pt-3 border-t border-border-thin">
              <button
                onClick={prevStep}
                disabled={currentStep === 0}
                className="text-sm px-4 py-2 rounded-lg bg-surface text-text-secondary hover:bg-cell-highlighted disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                Previous
              </button>

              {isLastStep ? (
                <button
                  onClick={handleComplete}
                  className="text-sm px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 transition-colors cursor-pointer font-medium"
                >
                  {isCompleted ? 'Review Complete' : 'Mark Complete'}
                </button>
              ) : (
                <button
                  onClick={nextStep}
                  className="text-sm px-4 py-2 rounded-lg bg-cell-input text-white hover:opacity-90 transition-colors cursor-pointer"
                >
                  Next
                </button>
              )}
            </div>
          </div>

          {/* Pattern info */}
          {detectedPattern && showHighlights && (
            <div className="bg-hint-bg border border-hint-border rounded-lg p-3">
              <h4 className="text-xs font-semibold text-text-primary mb-1">Detected Pattern</h4>
              <p className="text-xs text-text-secondary">{detectedPattern.description}</p>
              {detectedPattern.eliminations.size > 0 && (
                <p className="text-xs text-cell-conflict-text mt-1">
                  Eliminations: {[...detectedPattern.eliminations.entries()]
                    .map(([cell, digits]) => `R${Math.floor(cell / 9) + 1}C${(cell % 9) + 1}≠{${[...digits].join(',')}}`)
                    .join(', ')}
                </p>
              )}
              {detectedPattern.placements.size > 0 && (
                <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                  Placements: {[...detectedPattern.placements.entries()]
                    .map(([cell, digit]) => `R${Math.floor(cell / 9) + 1}C${(cell % 9) + 1}=${digit}`)
                    .join(', ')}
                </p>
              )}
            </div>
          )}

          {/* AI Chat */}
          <LessonChat />
        </div>
      </div>
    </div>
  );
}
