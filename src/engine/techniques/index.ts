import type { Grid, Digit } from '../types';
import type { TechniqueId, TechniquePattern, DetectorFn } from './types';

import { detectFullHouse, detectNakedSingle, detectHiddenSingle, detectSnyderNotation } from './detectors/tier1';
import { detectNakedPair, detectNakedTriple, detectHiddenPair, detectHiddenTriple, detectPointingPair, detectBoxLineReduction } from './detectors/tier2';
import { detectXWing, detectSwordfish, detectSkyscraper, detectXYWing, detectSimpleColoring, detectWWing } from './detectors/tier3';
import { detectJellyfish, detectXYZWing, detectUniqueRectangle, detectBUG, detectFinnedXWing, detectForcingChains } from './detectors/tier4';

const DETECTOR_REGISTRY: Record<TechniqueId, DetectorFn> = {
  'full-house': detectFullHouse,
  'naked-single': detectNakedSingle,
  'hidden-single': detectHiddenSingle,
  'snyder-notation': detectSnyderNotation,
  'naked-pair': detectNakedPair,
  'naked-triple': detectNakedTriple,
  'hidden-pair': detectHiddenPair,
  'hidden-triple': detectHiddenTriple,
  'pointing-pair': detectPointingPair,
  'box-line-reduction': detectBoxLineReduction,
  'x-wing': detectXWing,
  'swordfish': detectSwordfish,
  'skyscraper': detectSkyscraper,
  'xy-wing': detectXYWing,
  'simple-coloring': detectSimpleColoring,
  'w-wing': detectWWing,
  'jellyfish': detectJellyfish,
  'xyz-wing': detectXYZWing,
  'unique-rectangle': detectUniqueRectangle,
  'bug': detectBUG,
  'finned-x-wing': detectFinnedXWing,
  'forcing-chains': detectForcingChains,
};

/** Run a specific technique detector and return all found patterns */
export function detectTechnique(
  id: TechniqueId,
  grid: Grid,
  candidates: Map<number, Set<Digit>>
): TechniquePattern[] {
  const detector = DETECTOR_REGISTRY[id];
  return detector(grid, candidates);
}

/** Get the detector function for a technique */
export function getDetector(id: TechniqueId): DetectorFn {
  return DETECTOR_REGISTRY[id];
}
