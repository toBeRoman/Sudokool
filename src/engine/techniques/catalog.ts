import type { CellValue } from '../types';
import type { TechniqueId, TechniqueDefinition, TechniqueExample, Tier } from './types';

export const TECHNIQUE_CATALOG: TechniqueDefinition[] = [
  // ── Tier 1: Beginner ──
  {
    id: 'full-house',
    name: 'Full House',
    tier: 'beginner',
    shortDescription: 'Last empty cell in a unit',
    explanation:
      'When a row, column, or box has 8 of 9 cells filled, the remaining cell must contain the missing digit. This is the simplest technique — just scan for units that are almost complete.',
    steps: [
      { text: 'Look at each row, column, and box on the board.' },
      { text: 'Find a unit with only one empty cell.' },
      { text: 'Count which digit (1-9) is missing from that unit.' },
      { text: 'Place the missing digit in the empty cell.' },
    ],
  },
  {
    id: 'naked-single',
    name: 'Naked Single',
    tier: 'beginner',
    shortDescription: 'Cell with only one candidate',
    explanation:
      'After eliminating all digits that appear in the same row, column, and box, if a cell has only one possible candidate remaining, that must be its value. This is the foundation of all Sudoku solving.',
    steps: [
      { text: 'Pick an empty cell and list all digits 1-9.' },
      { text: 'Remove any digit already in the same row.' },
      { text: 'Remove any digit already in the same column.' },
      { text: 'Remove any digit already in the same box.' },
      { text: 'If only one digit remains, place it in the cell.' },
    ],
  },
  {
    id: 'hidden-single',
    name: 'Hidden Single',
    tier: 'beginner',
    shortDescription: 'Digit with only one possible cell in a unit',
    explanation:
      'If a digit can only go in one cell within a row, column, or box — even if that cell has other candidates — the digit must go there. The single is "hidden" among other candidates.',
    steps: [
      { text: 'Pick a unit (row, column, or box) and a digit.' },
      { text: 'Check how many cells in the unit can hold that digit.' },
      { text: 'If only one cell can hold it, place the digit there.' },
      { text: 'Repeat for all digits and all units.' },
    ],
  },
  {
    id: 'snyder-notation',
    name: 'Snyder Notation',
    tier: 'beginner',
    shortDescription: 'Corner marks for digits with 2 locations in a box',
    explanation:
      'Snyder Notation is a pencil-marking strategy where you only write corner marks for digits that have exactly 2 possible locations within a box. This keeps the board clean while capturing the most useful information.',
    steps: [
      { text: 'For each box, check each digit 1-9.' },
      { text: 'If a digit has exactly 2 possible cells in the box, mark both cells with that digit as a corner mark.' },
      { text: 'Skip digits with 3+ possibilities — they clutter the board.' },
      { text: 'When a Snyder pair resolves (one cell filled), the digit goes in the other cell.' },
    ],
  },

  // ── Tier 2: Intermediate ──
  {
    id: 'naked-pair',
    name: 'Naked Pair',
    tier: 'intermediate',
    shortDescription: 'Two cells in a unit sharing the same 2 candidates',
    explanation:
      'When two cells in the same unit each contain exactly the same two candidates, those two digits must go in those two cells (in some order). You can eliminate both digits from all other cells in that unit.',
    steps: [
      { text: 'Find two cells in a unit that both have exactly 2 candidates.' },
      { text: 'Check if they share the same two candidates, like {3,7} and {3,7}.' },
      { text: 'Since 3 and 7 must go in those two cells, eliminate 3 and 7 from all other cells in the unit.' },
    ],
  },
  {
    id: 'naked-triple',
    name: 'Naked Triple',
    tier: 'intermediate',
    shortDescription: 'Three cells whose union of candidates has exactly 3 digits',
    explanation:
      'When three cells in a unit have candidates that are all subsets of the same three digits, those three digits are locked to those cells. Eliminate them from elsewhere in the unit. Not all cells need all 3 digits.',
    steps: [
      { text: 'Find three cells in a unit with 2-3 candidates each.' },
      { text: 'Combine all candidates — if the union has exactly 3 digits, it\'s a naked triple.' },
      { text: 'Eliminate those 3 digits from all other cells in the unit.' },
    ],
  },
  {
    id: 'hidden-pair',
    name: 'Hidden Pair',
    tier: 'intermediate',
    shortDescription: 'Two digits confined to two cells in a unit',
    explanation:
      'If two digits can only appear in exactly the same two cells within a unit, those cells must contain those digits. Eliminate all other candidates from those two cells.',
    steps: [
      { text: 'For each unit, map each digit to its possible cells.' },
      { text: 'Find two digits that share the same two cells.' },
      { text: 'Those cells must contain those digits — remove all other candidates.' },
    ],
  },
  {
    id: 'hidden-triple',
    name: 'Hidden Triple',
    tier: 'intermediate',
    shortDescription: 'Three digits confined to three cells in a unit',
    explanation:
      'If three digits are only possible in the same three cells within a unit, those cells must contain those digits. Remove all other candidates from those cells.',
    steps: [
      { text: 'For each unit, find digits that appear in only 2-3 cells.' },
      { text: 'Look for three such digits whose combined cells total exactly 3.' },
      { text: 'Remove all other candidates from those 3 cells.' },
    ],
  },
  {
    id: 'pointing-pair',
    name: 'Pointing Pair',
    tier: 'intermediate',
    shortDescription: 'Box candidates aligned in one row or column',
    explanation:
      'When a digit\'s candidates within a box all fall in the same row or column, the digit must be in that row/column within the box. Eliminate it from other cells in that row/column outside the box.',
    steps: [
      { text: 'For each box, check where each digit can go.' },
      { text: 'If all locations for a digit are in the same row (or column), the digit "points" along that line.' },
      { text: 'Eliminate that digit from the rest of the row/column outside this box.' },
    ],
  },
  {
    id: 'box-line-reduction',
    name: 'Box/Line Reduction',
    tier: 'intermediate',
    shortDescription: 'Row/column candidates confined to one box',
    explanation:
      'The reverse of Pointing Pair. When all candidates for a digit in a row or column fall within a single box, eliminate that digit from other cells in that box.',
    steps: [
      { text: 'For each row/column, check where each digit can go.' },
      { text: 'If all candidates fall within a single box, the digit must be in that box\'s portion of the row/column.' },
      { text: 'Eliminate that digit from other cells in the box.' },
    ],
  },

  // ── Tier 3: Advanced ──
  {
    id: 'x-wing',
    name: 'X-Wing',
    tier: 'advanced',
    shortDescription: 'Digit in exactly 2 positions in 2 rows, same columns',
    explanation:
      'When a digit appears in exactly 2 cells in each of 2 rows, and those cells are in the same 2 columns, the digit forms an X pattern. It must occupy one of the two diagonals, so eliminate it from the rest of those columns.',
    steps: [
      { text: 'Pick a digit and find rows where it has exactly 2 candidates.' },
      { text: 'Look for two such rows where the candidates are in the same two columns.' },
      { text: 'The 4 cells form a rectangle — the digit must go in one diagonal.' },
      { text: 'Eliminate the digit from all other cells in those 2 columns.' },
    ],
  },
  {
    id: 'swordfish',
    name: 'Swordfish',
    tier: 'advanced',
    shortDescription: 'X-Wing extended to 3 rows and 3 columns',
    explanation:
      'A generalization of X-Wing. When a digit has 2-3 candidates in each of 3 rows, and all candidates fall within the same 3 columns, eliminate the digit from other cells in those columns.',
    steps: [
      { text: 'Find 3 rows where a digit has 2-3 candidates each.' },
      { text: 'Check if all candidates fall within exactly 3 columns.' },
      { text: 'If so, eliminate the digit from other cells in those 3 columns.' },
    ],
  },
  {
    id: 'skyscraper',
    name: 'Skyscraper',
    tier: 'advanced',
    shortDescription: 'Two conjugate pairs sharing one endpoint',
    explanation:
      'Two rows (or columns) each have a digit in exactly 2 cells (conjugate pairs). If one end of each pair shares the same column (or row), the other two ends define elimination targets. Any cell seeing both free ends can\'t contain the digit.',
    steps: [
      { text: 'Find two rows/columns with a digit in exactly 2 cells each.' },
      { text: 'Check if one endpoint from each pair aligns (same column/row).' },
      { text: 'The other two endpoints are the "free" ends.' },
      { text: 'Eliminate the digit from cells that can see both free ends.' },
    ],
  },
  {
    id: 'xy-wing',
    name: 'XY-Wing',
    tier: 'advanced',
    shortDescription: 'Pivot + two wings eliminating a shared digit',
    explanation:
      'Three bivalue cells form a wing pattern: a pivot with candidates {X,Y}, one wing with {X,Z}, and another with {Y,Z}. Each wing sees the pivot. One wing must have Z, so eliminate Z from cells that see both wings.',
    steps: [
      { text: 'Find a bivalue cell (the pivot) with candidates {X,Y}.' },
      { text: 'Find two bivalue cells that see the pivot: one with {X,Z} and one with {Y,Z}.' },
      { text: 'One wing must contain Z (by logic), so eliminate Z from cells seeing both wings.' },
    ],
  },
  {
    id: 'simple-coloring',
    name: 'Simple Coloring',
    tier: 'advanced',
    shortDescription: 'Conjugate pair chains with alternating colors',
    explanation:
      'Build chains of conjugate pairs for a digit and color them alternately. If same-colored cells see each other (contradiction), eliminate the digit from that color group. Or eliminate from uncolored cells that see both colors.',
    steps: [
      { text: 'For a digit, find all conjugate pairs (units with exactly 2 candidates).' },
      { text: 'Link pairs into chains and color them alternately (blue/green).' },
      { text: 'Type 1: If a cell sees both colors, eliminate the digit from it.' },
      { text: 'Type 2: If same-colored cells see each other, that color is false — eliminate all.' },
    ],
  },
  {
    id: 'w-wing',
    name: 'W-Wing',
    tier: 'advanced',
    shortDescription: 'Two bivalue cells connected by a strong link',
    explanation:
      'Two cells with the same pair of candidates {X,Y} (not seeing each other) are connected by a strong link on one of the digits. This means at least one cell has the other digit — eliminate it from cells seeing both.',
    steps: [
      { text: 'Find two cells with the same pair {X,Y} that don\'t see each other.' },
      { text: 'Find a strong link (conjugate pair) on X connecting a cell that sees one endpoint to a cell that sees the other.' },
      { text: 'Eliminate Y from any cell that can see both {X,Y} cells.' },
    ],
  },

  // ── Tier 4: Expert ──
  {
    id: 'jellyfish',
    name: 'Jellyfish',
    tier: 'expert',
    shortDescription: 'X-Wing extended to 4 rows and 4 columns',
    explanation:
      'The ultimate fish pattern. A digit has 2-4 candidates in each of 4 rows, and all fall within 4 columns. Eliminate the digit from other cells in those columns. Rare but powerful.',
    steps: [
      { text: 'Find 4 rows where a digit has 2-4 candidates each.' },
      { text: 'Check if all candidates fall within exactly 4 columns.' },
      { text: 'Eliminate the digit from other cells in those 4 columns.' },
    ],
  },
  {
    id: 'xyz-wing',
    name: 'XYZ-Wing',
    tier: 'expert',
    shortDescription: 'Pivot with 3 candidates + 2 bivalue wings',
    explanation:
      'Like XY-Wing but the pivot has 3 candidates {X,Y,Z}. Wings have {X,Z} and {Y,Z}. All three cells contain Z, so eliminate Z from cells seeing all three.',
    steps: [
      { text: 'Find a cell with 3 candidates {X,Y,Z} (the pivot).' },
      { text: 'Find bivalue wings: {X,Z} and {Y,Z}, both seeing the pivot.' },
      { text: 'Z must be in at least one of the three cells.' },
      { text: 'Eliminate Z from cells that see all three cells.' },
    ],
  },
  {
    id: 'unique-rectangle',
    name: 'Unique Rectangle',
    tier: 'expert',
    shortDescription: 'Avoid deadly patterns in 2 rows × 2 cols × 2 boxes',
    explanation:
      'A valid Sudoku has a unique solution. If 4 cells in 2 rows, 2 columns, and 2 boxes would create a "deadly pattern" (all having the same 2 candidates), the puzzle would have multiple solutions. Use this to eliminate candidates.',
    steps: [
      { text: 'Find 3 cells forming 3 corners of a rectangle, all with the same pair {A,B}.' },
      { text: 'The 4th corner must span a different box from at least one other corner.' },
      { text: 'If the 4th corner also had only {A,B}, the puzzle would have 2 solutions.' },
      { text: 'Therefore, eliminate {A,B} from the 4th corner (it must use one of its other candidates).' },
    ],
  },
  {
    id: 'bug',
    name: 'BUG (Bivalue Universal Grave)',
    tier: 'expert',
    shortDescription: 'All cells bivalue except one — the extra candidate is the answer',
    explanation:
      'If all unsolved cells have exactly 2 candidates except one cell with 3, the puzzle is in a BUG+1 state. The extra candidate (the one that appears an odd number of times in its units) must be the correct value — otherwise the puzzle would have multiple solutions.',
    steps: [
      { text: 'Check if every unsolved cell has exactly 2 candidates, except one with 3.' },
      { text: 'Find which candidate in the trivalue cell appears an odd number of times in its row, column, or box.' },
      { text: 'That digit must be the cell\'s value (to avoid the deadly BUG pattern).' },
    ],
  },
  {
    id: 'finned-x-wing',
    name: 'Finned X-Wing',
    tier: 'expert',
    shortDescription: 'X-Wing with extra candidates in one box',
    explanation:
      'An X-Wing where one row has extra candidates beyond the 2 base columns — these are "fins." The fins restrict eliminations to cells that see both the regular X-Wing column and the fin\'s box.',
    steps: [
      { text: 'Find an almost-X-Wing: 2 rows with a digit in 2 columns, but one row has extra cells.' },
      { text: 'The extra cells (fins) must be in the same box as one X-Wing corner.' },
      { text: 'Eliminate the digit from cells in that column that are also in the fin\'s box.' },
    ],
  },
  {
    id: 'forcing-chains',
    name: 'Forcing Chains',
    tier: 'expert',
    shortDescription: 'Both values in a bivalue cell lead to the same conclusion',
    explanation:
      'Start from a bivalue cell and assume each candidate separately. Follow the chain of forced implications for each assumption. If both chains lead to the same conclusion (a placement or elimination), that conclusion must be true.',
    steps: [
      { text: 'Pick a bivalue cell with candidates {A,B}.' },
      { text: 'Assume A is true — follow all forced implications (naked singles, hidden singles).' },
      { text: 'Assume B is true — follow the same process.' },
      { text: 'If both paths force the same value in another cell, that value is correct.' },
      { text: 'If both paths eliminate the same candidate somewhere, that elimination is valid.' },
    ],
  },
];

// ── Hardcoded example grids for each technique ──

// Helper: create a grid from a string (. = 0)
function parseGrid(s: string): CellValue[] {
  return s.split('').map((c) => (c === '.' ? 0 : parseInt(c, 10))) as CellValue[];
}

export const TECHNIQUE_EXAMPLES: Record<TechniqueId, TechniqueExample> = {
  'full-house': {
    grid: parseGrid(
      '534678912672195348198342567859761423426853791713924856961537284287419635345286.7.'
    ),
    description: 'Look for rows, columns, or boxes with only one empty cell.',
  },
  'naked-single': {
    grid: parseGrid(
      '..3.....6..6.9.....9..68.3.3...4.6...6.....2...4.7...9.2.81..5.....5.9..8.....3..'
    ),
    description: 'Find cells where all but one candidate has been eliminated.',
  },
  'hidden-single': {
    grid: parseGrid(
      '...8.1.....7...5...6.....3.8...6...4.........3...2...7.4.....8...2...6.....4.9...'
    ),
    description: 'Find a digit that can only go in one cell within a unit.',
  },
  'snyder-notation': {
    grid: parseGrid(
      '..9..4..7....7....4..1.6..2.8.....3...6...1...3.....9.1..6.3..8....2....3..8..5..'
    ),
    description: 'Mark corner pencils for digits with exactly 2 locations in each box.',
  },
  'naked-pair': {
    grid: parseGrid(
      '..47.13....1...7..7..4.8..1.7..5..8.4...1...3.8..3..6.1..8.4..9..8...1....93.65..'
    ),
    description: 'Find two cells in a unit sharing the same two candidates.',
  },
  'naked-triple': {
    grid: parseGrid(
      '294513...61.........3...1....6..1..71..6.7..44..3..2....2...6.........13...148572'
    ),
    description: 'Find three cells in a unit whose combined candidates total exactly 3 digits.',
  },
  'hidden-pair': {
    grid: parseGrid(
      '..9.7.....6.1..9....1.9.6..9..8.6..7.........6..7.2..8..6.8.1....8..1.4.....3.8..'
    ),
    description: 'Find two digits that can only go in the same two cells in a unit.',
  },
  'hidden-triple': {
    grid: parseGrid(
      '9..2.4..1..6...7...2.....8.2...8...5.........8...1...4.4.....6...5...3..3..6.5..9'
    ),
    description: 'Find three digits confined to three cells in a unit.',
  },
  'pointing-pair': {
    grid: parseGrid(
      '..613.2..732...4..1592...3....643...9137.....6...5..73.....6..5..7..5...36..92817'
    ),
    description: 'Find box candidates that align in a single row or column.',
  },
  'box-line-reduction': {
    grid: parseGrid(
      '...1.......2.8..6..5.264.3857864.1929.3...54...4951.7.2418.6...8.7...6.43..4....7'
    ),
    description: 'Find row/column candidates confined to a single box.',
  },
  'x-wing': {
    grid: parseGrid(
      '..6...25.73.58.46...9..473....6..1...137..5.6..49....32..87..958973.5.24365.928.7'
    ),
    description: 'Find a digit forming a rectangle pattern in 2 rows and 2 columns.',
  },
  'swordfish': {
    grid: parseGrid(
      '.8......97.25................8.4..92.1..28..6.2495.87.....76..5897315.243..4.2...'
    ),
    description: 'Find a digit with 2-3 candidates across 3 rows, within 3 columns.',
  },
  'skyscraper': {
    grid: parseGrid(
      '4861...59.3.58.46115926..3.578.4.192.1.7.8.466..9.....2..8.63..897.15.24.6.4928..'
    ),
    description: 'Find two conjugate pairs sharing one aligned endpoint.',
  },
  'xy-wing': {
    grid: parseGrid(
      '.8......9....8.4611592.473.5786431.2.1...8.4.6249...73...8.6.95.973..624..54.2817'
    ),
    description: 'Find a pivot cell with two bivalue wings forming an XY pattern.',
  },
  'simple-coloring': {
    grid: parseGrid(
      '..6....5.7.2..9....59.6....5.8.43.9291..2.....24.51.7.24...6...8...1...4.65.9.8..'
    ),
    description: 'Build chains of conjugate pairs and color them alternately.',
  },
  'w-wing': {
    grid: parseGrid(
      '48.1...5.7..58.46....2....8..8..31....37.85.6...9.....2.187....8.73.5624365.9....'
    ),
    description: 'Find two bivalue cells with the same pair connected by a strong link.',
  },
  'jellyfish': {
    grid: parseGrid(
      '4861....9..25894.115.264.385786.3...9.372.5466.495.87....876395.9.3...2.3.54.2.1.'
    ),
    description: 'Find a digit across 4 rows confined to 4 columns.',
  },
  'xyz-wing': {
    grid: parseGrid(
      '4..1..2.97...8.46.1.9.6473..7.6.3.9291.7285..6249518.32418763..8...1......54.....'
    ),
    description: 'Find a trivalue pivot with two bivalue wings sharing a common digit.',
  },
  'unique-rectangle': {
    grid: parseGrid(
      '.8613.2597325.94611.9....3857864..9291372854.6.49518.32418.6..58.731.62.365.9..17'
    ),
    description: 'Find 3 corners of a rectangle with the same bivalue pair to avoid a deadly pattern.',
  },
  'bug': {
    grid: parseGrid(
      '.258467911987235466475913825764329182391.846748196723575468912381237465996321587.'
    ),
    description: 'BUG+1 states require advanced candidate reduction beyond basic elimination. Ask the AI tutor to walk you through an example.',
  },
  'finned-x-wing': {
    grid: parseGrid(
      '4.61372..732...4..1.9.6.7.85786..1.29......4.62.95.8....18.639..97..56..36.492..7'
    ),
    description: 'Find an X-Wing pattern with extra candidates (fins) in one box.',
  },
  'forcing-chains': {
    grid: parseGrid(
      '486..7..973..8......9......5..6...92....28.466.4.51...2.1.76..5.9..1.6.43.54....7'
    ),
    description: 'Both values in a bivalue cell lead to the same conclusion. Try tracing implications from cells with 2 candidates.',
  },
};

/** Get all technique definitions grouped by tier */
export function getTechniquesByTier(): Record<Tier, TechniqueDefinition[]> {
  return {
    beginner: TECHNIQUE_CATALOG.filter((t) => t.tier === 'beginner'),
    intermediate: TECHNIQUE_CATALOG.filter((t) => t.tier === 'intermediate'),
    advanced: TECHNIQUE_CATALOG.filter((t) => t.tier === 'advanced'),
    expert: TECHNIQUE_CATALOG.filter((t) => t.tier === 'expert'),
  };
}

/** Get a technique definition by ID */
export function getTechnique(id: TechniqueId): TechniqueDefinition | undefined {
  return TECHNIQUE_CATALOG.find((t) => t.id === id);
}
