import type { Digit, Grid } from '../types';

export type TechniqueId =
  | 'full-house'
  | 'naked-single'
  | 'hidden-single'
  | 'snyder-notation'
  | 'naked-pair'
  | 'naked-triple'
  | 'hidden-pair'
  | 'hidden-triple'
  | 'pointing-pair'
  | 'box-line-reduction'
  | 'x-wing'
  | 'swordfish'
  | 'skyscraper'
  | 'xy-wing'
  | 'simple-coloring'
  | 'w-wing'
  | 'jellyfish'
  | 'xyz-wing'
  | 'unique-rectangle'
  | 'bug'
  | 'finned-x-wing'
  | 'forcing-chains';

export type Tier = 'beginner' | 'intermediate' | 'advanced' | 'expert';

export interface TechniquePattern {
  /** Cells that form the core pattern (highlighted blue) */
  highlightCells: number[];
  /** Specific candidates to highlight within cells: cellIndex → digits */
  highlightCandidates: Map<number, Set<Digit>>;
  /** Candidates that can be eliminated: cellIndex → digits to remove */
  eliminations: Map<number, Set<Digit>>;
  /** Values that can be placed: cellIndex → digit */
  placements: Map<number, Digit>;
  /** Human-readable description of this specific pattern instance */
  description: string;
}

export interface TechniqueStep {
  text: string;
  /** Optional cells to highlight for this step */
  cells?: number[];
}

export interface TechniqueDefinition {
  id: TechniqueId;
  name: string;
  tier: Tier;
  shortDescription: string;
  explanation: string;
  steps: TechniqueStep[];
}

export interface TechniqueExample {
  grid: Grid;
  description: string;
}

export type DetectorFn = (
  grid: Grid,
  candidates: Map<number, Set<Digit>>
) => TechniquePattern[];
