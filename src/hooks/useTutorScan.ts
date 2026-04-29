import { useEffect } from 'react';
import { useGameStore } from '../store/gameStore';
import { useTutorStore } from '../store/tutorStore';
import type { TutorDetection } from '../store/tutorStore';
import { boardToGrid } from '../engine/board';
import { computeCandidates } from '../engine/candidates';
import { detectTechnique } from '../engine/techniques';
import { TECHNIQUE_CATALOG } from '../engine/techniques/catalog';
import type { Digit } from '../engine/types';

const MAX_DETECTIONS = 5;

export function useTutorScan() {
  const board = useGameStore((s) => s.board);
  const isComplete = useGameStore((s) => s.isComplete);
  const enabled = useTutorStore((s) => s.enabled);
  const setDetections = useTutorStore((s) => s.setDetections);
  const setPuzzleSolved = useTutorStore((s) => s.setPuzzleSolved);

  useEffect(() => {
    if (!enabled) return;

    if (isComplete) {
      setPuzzleSolved(true);
      setDetections([]);
      return;
    }

    const grid = boardToGrid(board);

    // Build candidates from corner marks if they exist, otherwise compute from grid
    const candidates = new Map<number, Set<Digit>>();
    let hasAnyMarks = false;
    for (let i = 0; i < 81; i++) {
      if (board[i].value === 0) {
        const marks = board[i].cornerMarks;
        if (marks.size > 0) hasAnyMarks = true;
        candidates.set(i, new Set(marks));
      }
    }

    // If no corner marks, fall back to computed candidates so detection still works
    if (!hasAnyMarks) {
      const computed = computeCandidates(grid);
      for (const [idx, cands] of computed) {
        candidates.set(idx, cands);
      }
    }

    // Collect up to MAX_DETECTIONS matches, one per technique, in catalog order (easiest first)
    const found: TutorDetection[] = [];
    for (const technique of TECHNIQUE_CATALOG) {
      if (technique.id === 'snyder-notation') continue;

      const patterns = detectTechnique(technique.id, grid, candidates);
      if (patterns.length > 0) {
        found.push({ techniqueId: technique.id, pattern: patterns[0] });
        if (found.length >= MAX_DETECTIONS) break;
      }
    }

    setDetections(found);
  }, [board, enabled, isComplete, setDetections, setPuzzleSolved]);
}
