# Sudokool — Complete Technical Documentation

> Everything a developer needs to replicate the Sudokool app in any tech stack.

---

## Table of Contents

1. [Overview & Architecture](#1-overview--architecture)
2. [Data Structures & Types](#2-data-structures--types)
3. [Engine — Core Algorithms](#3-engine--core-algorithms)
4. [State Management — All 4 Stores](#4-state-management--all-4-stores)
5. [Technique Catalog — All 21 Techniques](#5-technique-catalog--all-21-techniques)
6. [Technique Detection — Algorithms](#6-technique-detection--algorithms)
7. [AI Integration](#7-ai-integration)
8. [UI — Screens & Components](#8-ui--screens--components)
9. [User Interactions](#9-user-interactions)
10. [Theming & Visual Design](#10-theming--visual-design)
11. [Persistence](#11-persistence)

---

## 1. Overview & Architecture

### App Purpose

Sudokool is a Sudoku puzzle app with two modes:

- **Play** — Generate and solve Sudoku puzzles of 4 difficulty levels with AI-powered hints
- **Learn** — Interactive training module teaching 21 solving techniques with example boards, step-by-step walkthroughs, live pattern detection, and an AI tutor

### Tech Stack

| Layer | Technology |
|-------|-----------|
| UI Framework | React 19 |
| Language | TypeScript (strict) |
| Build | Vite 8 |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite` plugin) |
| State | Zustand 5 (with `zustand/persist`) |
| AI | `@anthropic-ai/sdk` (browser mode) |

### Layered Architecture

```
┌─────────────────────────────────────────┐
│  UI Layer (React Components)            │
│  components/, hooks/                    │
├─────────────────────────────────────────┤
│  State Layer (Zustand Stores)           │
│  store/gameStore, settingsStore,        │
│  hintStore, trainingStore               │
├─────────────────────────────────────────┤
│  Service Layer (AI)                     │
│  services/claudeService,               │
│  trainingChatService                    │
├─────────────────────────────────────────┤
│  Engine Layer (Pure Logic)              │
│  engine/types, board, validator,        │
│  candidates, solver, generator,         │
│  techniques/                            │
├─────────────────────────────────────────┤
│  Utilities                              │
│  utils/constants, units, formatBoard,   │
│  markdown                               │
└─────────────────────────────────────────┘
```

### File Tree

```
src/
├── App.tsx                     # Root: mode toggle (Play/Learn), theme, keyboard
├── main.tsx                    # React entry point
├── index.css                   # Theme variables, dark mode, animations
├── engine/
│   ├── types.ts                # Core types: Digit, Cell, Board, Grid, etc.
│   ├── board.ts                # createBoard, cloneBoard, boardToGrid
│   ├── validator.ts            # getRow/Col/Box, isValidPlacement, findConflicts
│   ├── candidates.ts           # computeCandidates
│   ├── solver.ts               # solve, countSolutions
│   ├── generator.ts            # generateFullBoard, generatePuzzle
│   └── techniques/
│       ├── types.ts            # TechniqueId, TechniquePattern, DetectorFn, etc.
│       ├── catalog.ts          # 21 technique definitions + example grids
│       ├── index.ts            # Detector registry, detectTechnique()
│       └── detectors/
│           ├── tier1.ts        # Full House, Naked Single, Hidden Single, Snyder
│           ├── tier2.ts        # Naked/Hidden Pair/Triple, Pointing, Box/Line
│           ├── tier3.ts        # X-Wing, Swordfish, Skyscraper, XY-Wing, Coloring, W-Wing
│           └── tier4.ts        # Jellyfish, XYZ-Wing, Unique Rectangle, BUG, Finned X-Wing, Forcing Chains
├── store/
│   ├── gameStore.ts            # Board state, selection, input, undo/redo, training
│   ├── settingsStore.ts        # Theme, API key, highlight, app mode
│   ├── hintStore.ts            # AI hint messages
│   └── trainingStore.ts        # Active technique, steps, chat, progress
├── services/
│   ├── claudeService.ts        # Game hint AI integration
│   └── trainingChatService.ts  # Training tutor AI with tool use
├── hooks/
│   ├── useKeyboardInput.ts     # Global keyboard handler
│   ├── useTheme.ts             # Dark/light/system theme
│   └── useClaudeHint.ts        # Hint request orchestration
├── utils/
│   ├── constants.ts            # GRID_SIZE, BOX_SIZE, TOTAL_CELLS, DIFFICULTY_CONFIGS
│   ├── units.ts                # getRowCells, getColCells, getBoxCells, getAllUnits, peers
│   ├── formatBoard.ts          # Board → text serialization for AI
│   └── markdown.ts             # Lightweight markdown → HTML renderer
└── components/
    ├── board/
    │   ├── SudokuBoard.tsx      # 9x9 grid with selection, highlights, technique overlays
    │   └── SudokuCell.tsx       # Individual cell: value, marks, colors, animations
    ├── controls/
    │   ├── InputToolbar.tsx     # Mode selector (digit/corner/center/color)
    │   ├── NumberPad.tsx        # 1-9 buttons + erase
    │   ├── DifficultySelector.tsx
    │   └── GameControls.tsx     # Timer, mistakes, undo/redo, hint, new game
    ├── layout/
    │   └── GameLayout.tsx       # Game screen composition
    ├── settings/
    │   ├── ThemeToggle.tsx      # Light/dark/system toggle
    │   └── APIKeyModal.tsx      # API key entry modal
    ├── training/
    │   ├── TrainingLayout.tsx   # Training screen: catalog or lesson
    │   ├── TechniqueCatalog.tsx # Technique list grouped by tier
    │   ├── LessonView.tsx       # Lesson: board + steps + pattern display
    │   └── LessonChat.tsx       # AI tutor chat within lessons
    ├── hints/
    │   └── HintPanel.tsx        # AI hint conversation panel
    └── icons.tsx                # SVG icon components
```

---

## 2. Data Structures & Types

### Core Types

```
Digit = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9
CellValue = Digit | 0                          // 0 = empty
CellColor = 'gray' | 'red' | 'orange' | 'yellow' | 'green' | 'teal' | 'blue' | 'purple' | 'pink'
InputMode = 'digit' | 'corner' | 'center' | 'color'
Difficulty = 'easy' | 'medium' | 'hard' | 'expert'
```

### Cell

```
Cell {
  value: CellValue          // Current digit (0 if empty)
  given: boolean            // true if part of the original puzzle (immutable)
  cornerMarks: Set<Digit>   // Corner pencil marks (candidates)
  centerMarks: Set<Digit>   // Center pencil marks
  pencilMarks: Set<Digit>   // Alias → same reference as cornerMarks
  color: CellColor | null   // Cell background color highlight
}
```

### Board & Grid

```
Board = Cell[]    // Flat 81-element array of Cell objects (rich state)
Grid  = CellValue[]  // Flat 81-element array of raw values (for engine ops)
```

**Indexing:** `index = row * 9 + col` (0-based, row-major)

### Coordinate Conversions

```
getRow(index) = floor(index / 9)          // 0-8
getCol(index) = index % 9                 // 0-8
getBox(index) = floor(row/3)*3 + floor(col/3)  // 0-8
flatIndex(row, col) = row * 9 + col
```

Box numbering (left-to-right, top-to-bottom):
```
0 1 2
3 4 5
6 7 8
```

### Unit Types

A **unit** is a group of 9 cells that must contain digits 1-9 exactly once.

```
UnitType = 'row' | 'col' | 'box'

Unit {
  type: UnitType
  index: number     // 0-8
  cells: number[]   // 9 flat indices
}
```

There are **27 units** total: 9 rows + 9 columns + 9 boxes.

### Peer Cells

A cell's **peers** are all cells sharing a row, column, or box (excluding itself). Each cell has exactly **20 peers**.

### Constants

| Constant | Value |
|----------|-------|
| `GRID_SIZE` | 9 |
| `BOX_SIZE` | 3 |
| `TOTAL_CELLS` | 81 |

### Difficulty Configurations

| Difficulty | Label | Min Givens | Max Givens |
|-----------|-------|-----------|-----------|
| `easy` | Easy | 36 | 42 |
| `medium` | Medium | 28 | 35 |
| `hard` | Hard | 22 | 27 |
| `expert` | Expert | 17 | 22 |

### Other Types

```
Conflict {
  index: number
  reason: 'row' | 'col' | 'box'
}

DifficultyConfig {
  label: string
  minGivens: number
  maxGivens: number
}
```

### Color Array Order

`CELL_COLORS = ['gray', 'red', 'orange', 'yellow', 'green', 'teal', 'blue', 'purple', 'pink']`

When in color mode, pressing digit `d` maps to `CELL_COLORS[d - 1]`.

---

## 3. Engine — Core Algorithms

### 3.1 Board Operations

#### `createBoard(puzzle: Grid) → Board`
Creates a Board from a raw Grid. Each cell gets:
- `value` = grid value
- `given` = true if value ≠ 0
- `cornerMarks`, `centerMarks` = empty Sets
- `pencilMarks` = same reference as `cornerMarks`
- `color` = null

#### `cloneBoard(board: Board) → Board`
Deep clones every cell, creating new Set instances for marks. The `pencilMarks` reference is set to the new `cornerMarks` clone.

#### `boardToGrid(board: Board) → Grid`
Maps each cell to its `.value`.

### 3.2 Validation

#### `isValidPlacement(grid, index, value) → boolean`
Returns true if placing `value` at `index` doesn't violate any constraint.

```
function isValidPlacement(grid, index, value):
  if value == 0: return true
  row = getRow(index)
  col = getCol(index)
  boxStartRow = floor(row/3) * 3
  boxStartCol = floor(col/3) * 3

  for i in 0..8:
    if grid[row*9 + i] == value and (row*9 + i) != index: return false   // row check
    if grid[i*9 + col] == value and (i*9 + col) != index: return false   // col check

  for r in boxStartRow..boxStartRow+2:
    for c in boxStartCol..boxStartCol+2:
      if grid[r*9 + c] == value and (r*9 + c) != index: return false     // box check

  return true
```

#### `findConflicts(grid) → Set<number>`
Returns indices of all cells whose current value conflicts with another cell in the same unit.

```
function findConflicts(grid):
  conflicts = {}
  for each cell i with grid[i] != 0:
    if not isValidPlacement(grid, i, grid[i]):
      conflicts.add(i)
  return conflicts
```

### 3.3 Candidate Computation

#### `computeCandidates(grid) → Map<number, Set<Digit>>`
For each empty cell, starts with {1..9} and eliminates digits already present in the same row, column, and box.

```
function computeCandidates(grid):
  result = Map()
  for i in 0..80:
    if grid[i] != 0: continue
    possible = {1,2,3,4,5,6,7,8,9}
    row = getRow(i), col = getCol(i)
    boxStartRow = floor(row/3)*3, boxStartCol = floor(col/3)*3

    for c in 0..8: remove grid[row*9+c] from possible     // row
    for r in 0..8: remove grid[r*9+col] from possible     // col
    for r,c in box: remove grid[r*9+c] from possible      // box

    result.set(i, possible)
  return result
```

### 3.4 Solver

#### `solve(grid) → boolean`
Backtracking solver that modifies `grid` in-place. Finds the first empty cell and tries digits 1-9 sequentially.

```
function solve(grid):
  emptyIdx = first index where grid[i] == 0
  if none: return true   // solved

  for num in 1..9:
    if isValidPlacement(grid, emptyIdx, num):
      grid[emptyIdx] = num
      if solve(grid): return true
      grid[emptyIdx] = 0   // backtrack

  return false
```

#### `countSolutions(grid, limit=2) → number`
Counts solutions up to `limit`, returning early once reached. Used for uniqueness check: `countSolutions(puzzle, 2) === 1`.

```
function countSolutions(grid, limit):
  copy = clone(grid)
  count = 0

  function backtrack(idx):
    advance idx to next empty cell
    if idx >= 81: count++; return count >= limit

    for num in 1..9:
      if isValidPlacement(copy, idx, num):
        copy[idx] = num
        if backtrack(idx+1): return true
        copy[idx] = 0
    return false

  backtrack(0)
  return count
```

### 3.5 Generator

#### `generateFullBoard() → Grid`
Generates a complete valid Sudoku using backtracking with **randomized digit ordering** (Fisher-Yates shuffle on [1..9] at each cell).

```
function generateFullBoard():
  grid = array of 81 zeros

  function fillBoard(idx):
    advance to next empty cell
    if idx >= 81: return true
    digits = shuffle([1,2,3,4,5,6,7,8,9])
    for num in digits:
      if isValidPlacement(grid, idx, num):
        grid[idx] = num
        if fillBoard(idx+1): return true
        grid[idx] = 0
    return false

  fillBoard(0)
  return grid
```

#### `generatePuzzle(difficulty) → { puzzle, solution }`
1. Generate a full board (the solution)
2. Copy it as the puzzle
3. Calculate target givens: random value between `minGivens` and `maxGivens`
4. Shuffle all 81 indices
5. For each index, try removing the cell:
   - If `countSolutions(puzzle, 2) === 1` → removal keeps uniqueness → accept
   - Otherwise → restore the cell
6. Stop when `currentGivens <= targetGivens`

### 3.6 Unit Helpers

| Function | Description |
|----------|-------------|
| `getRowCells(row)` | Returns 9 indices: `[row*9+0, ..., row*9+8]` |
| `getColCells(col)` | Returns 9 indices: `[col, 9+col, ..., 72+col]` |
| `getBoxCells(box)` | Returns 9 indices in the box (row-major within box) |
| `getAllUnits()` | Returns all 27 Unit objects (9 rows + 9 cols + 9 boxes) |
| `getCellUnits(index)` | Returns the 3 units containing a cell |
| `cellsSeeEachOther(a, b)` | True if a ≠ b and they share row, col, or box |
| `getCellPeers(index)` | Returns all 20 peer indices |

---

## 4. State Management — All 4 Stores

### 4.1 gameStore

The main store. Manages board state, selection, input, undo/redo, timer, mistakes, and training mode.

#### State Fields

| Field | Type | Description |
|-------|------|-------------|
| `board` | `Board` | Current 81-cell board |
| `solution` | `Grid` | Solution grid (all zeros in training mode) |
| `difficulty` | `Difficulty` | Current difficulty level |
| `selectedCells` | `Set<number>` | Currently selected cell indices |
| `lastSelectedCell` | `number \| null` | Anchor for shift-extend selection |
| `inputMode` | `InputMode` | Current input mode |
| `selectedColor` | `CellColor` | Currently chosen color (for color mode) |
| `conflicts` | `Set<number>` | Cell indices with constraint violations |
| `shakingCells` | `Set<number>` | Cells currently showing shake animation |
| `shakeTrigger` | `number` | Incremented to re-trigger shake animation |
| `mistakes` | `number` | Count of wrong digit placements (0-3) |
| `isGameOver` | `boolean` | True when mistakes >= 3 |
| `isComplete` | `boolean` | True when all cells match solution |
| `history` | `Board[]` | Array of board snapshots for undo/redo |
| `historyIndex` | `number` | Current position in history |
| `timer` | `number` | Elapsed seconds |
| `isRunning` | `boolean` | Whether timer is active |
| `isTrainingMode` | `boolean` | Whether in training mode |

#### Actions

**Game lifecycle:**
- `newGame(difficulty)` — Generates a new puzzle, resets all state
- `tick()` — Increments timer by 1 if `isRunning`
- `setIsRunning(running)` — Pause/resume timer

**Selection model:**
- `selectCell(index)` — Single selection (clears others). If clicking the only selected cell, deselects. If `index` is null, deselects all.
- `toggleCellSelection(index)` — Add/remove from multi-selection (Ctrl+click)
- `extendSelection(index)` — Rectangular selection from `lastSelectedCell` to `index` (Shift+click/arrow)
- `addToSelection(index)` — Add cell without removing existing (drag)
- `selectAll()` — Select all 81 cells
- `clearSelection()` — Deselect all

**Input:**
- `setInputMode(mode)` — Set mode directly
- `cycleInputMode()` — Cycle: digit → corner → center → color → digit
- `enterDigit(digit)` — Behavior depends on `inputMode`:
  - **digit mode:** Sets cell value. If already that digit, clears it (toggle). Checks against solution; if wrong, increments mistakes. On correct placement, auto-removes that digit from corner/center marks of all peers. Game over at 3 mistakes.
  - **corner mode:** Toggles digit in `cornerMarks`. Only adds if `isValidPlacement` passes; otherwise shakes violating cells.
  - **center mode:** Same as corner but for `centerMarks`.
  - **color mode:** Maps digit 1-9 to `CELL_COLORS[digit-1]` and toggles that color on selected cells.
- `eraseCell()` — Clears value, cornerMarks, centerMarks for all non-given selected cells
- `applyColor(color)` — Toggles color on selected cells (if all already have it, removes)
- `setSelectedColor(color)` — Updates the selectedColor state

**Undo/Redo:**
- `undo()` — Moves `historyIndex` back by 1, restores that board snapshot
- `redo()` — Moves `historyIndex` forward by 1, restores that board snapshot
- History is snapshot-based: every mutation pushes `cloneBoard(board)` to history and truncates any redo-future

**Training mode:**
- `loadTrainingPuzzle(grid)` — Creates board from grid, sets `isTrainingMode = true`, resets all state, default input mode = `corner`, timer stopped
- `fillTrainingCandidates()` — Computes all candidates via `computeCandidates` and adds them to `cornerMarks`
- `removeTrainingCandidates(removals)` — Removes specific digits from specific cells' `cornerMarks`. Each removal: `{ index, digits[] }`
- `exitTrainingMode()` — Sets `isTrainingMode = false`

**Mistake tracking:**
- In digit mode (non-training), if `solution[idx] !== digit`, increment `mistakes`
- At 3 mistakes, `isGameOver = true`, timer stops
- No mistake tracking in training mode

**Completion check:**
- `checkComplete(board, solution)`: every cell's value is non-zero and matches solution
- On completion, `isRunning = false`

**Shake animation (invalid mark placement):**
- When trying to add a corner/center mark that violates constraints, the violating peer cells are identified
- `shakingCells` is set to those cells, `shakeTrigger` incremented
- A 400ms timeout then clears `shakingCells`

### 4.2 settingsStore

Persisted via `zustand/persist` with key `sudokool-settings`.

#### State Fields

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `apiKey` | `string` | `''` | Claude API key |
| `theme` | `'light' \| 'dark' \| 'system'` | `'system'` | Theme preference |
| `highlightSameNumbers` | `boolean` | `false` | Colorize placed digits by value |
| `showAPIKeyModal` | `boolean` | `false` | Controls modal visibility (not persisted) |
| `appMode` | `'game' \| 'training'` | `'game'` | Current app mode |

#### Actions

- `setApiKey(key)`, `setTheme(theme)`, `setHighlightSameNumbers(on)`, `setShowAPIKeyModal(show)`, `setAppMode(mode)` — Simple setters

#### Persisted Fields

Only `apiKey`, `theme`, `highlightSameNumbers`, and `appMode` are persisted.

### 4.3 hintStore

No persistence. Manages AI hint conversation for the game mode.

#### State Fields

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `messages` | `HintMessage[]` | `[]` | Conversation history |
| `isLoading` | `boolean` | `false` | Waiting for AI response |
| `error` | `string \| null` | `null` | Error message |

```
HintMessage {
  role: 'user' | 'assistant'
  content: string
}
```

#### Actions

- `addMessage(msg)` — Appends message, clears error
- `setLoading(loading)` — Sets loading state
- `setError(error)` — Sets error, clears loading
- `clear()` — Resets messages and error

### 4.4 trainingStore

Persisted via `zustand/persist` with key `sudokool-training`. Only `progress` is persisted.

#### State Fields

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `activeTechnique` | `TechniqueId \| null` | `null` | Currently active lesson |
| `currentStep` | `number` | `0` | Step index (0 = overview) |
| `showHighlights` | `boolean` | `true` | Toggle pattern highlights on board |
| `detectedPattern` | `TechniquePattern \| null` | `null` | Live detected pattern |
| `progress` | `Record<string, TechniqueProgress>` | `{}` | Per-technique completion |
| `chatMessages` | `ChatMessage[]` | `[]` | AI tutor conversation |
| `isChatLoading` | `boolean` | `false` | Waiting for tutor response |
| `chatError` | `string \| null` | `null` | Tutor error |

```
TechniqueProgress { completed: boolean, timestamp: number }
ChatMessage { role: 'user' | 'assistant', content: string }
```

#### Actions

- `startLesson(id, grid)` — Calls `gameStore.loadTrainingPuzzle(grid)`, sets activeTechnique, resets step/chat
- `nextStep()` / `prevStep()` — Navigate steps (prevStep clamped to 0)
- `toggleHighlights()` — Toggle showHighlights
- `setDetectedPattern(pattern)` — Update detected pattern
- `completeLesson()` — Marks activeTechnique as completed in progress
- `exitLesson()` — Calls `gameStore.exitTrainingMode()`, resets all lesson state
- `resetProgress()` — Clears all progress
- `addChatMessage(msg)`, `setChatLoading(loading)`, `setChatError(error)`, `clearChat()` — Chat management

---

## 5. Technique Catalog — All 21 Techniques

### Technique Types

```
TechniqueId = 'full-house' | 'naked-single' | 'hidden-single' | 'snyder-notation'
  | 'naked-pair' | 'naked-triple' | 'hidden-pair' | 'hidden-triple'
  | 'pointing-pair' | 'box-line-reduction'
  | 'x-wing' | 'swordfish' | 'skyscraper' | 'xy-wing' | 'simple-coloring' | 'w-wing'
  | 'jellyfish' | 'xyz-wing' | 'unique-rectangle' | 'bug' | 'finned-x-wing' | 'forcing-chains'

Tier = 'beginner' | 'intermediate' | 'advanced' | 'expert'
```

### Tier 1: Beginner

#### 1. Full House
- **ID:** `full-house`
- **Short:** Last empty cell in a unit
- **Explanation:** When a row, column, or box has 8 of 9 cells filled, the remaining cell must contain the missing digit. This is the simplest technique — just scan for units that are almost complete.
- **Steps:**
  1. Look at each row, column, and box on the board.
  2. Find a unit with only one empty cell.
  3. Count which digit (1-9) is missing from that unit.
  4. Place the missing digit in the empty cell.
- **Example Grid:** `534678912672195348198342567859761423426853791713924856961537284287419635345286.7.`
- **Example Description:** Look for rows, columns, or boxes with only one empty cell.

#### 2. Naked Single
- **ID:** `naked-single`
- **Short:** Cell with only one candidate
- **Explanation:** After eliminating all digits that appear in the same row, column, and box, if a cell has only one possible candidate remaining, that must be its value. This is the foundation of all Sudoku solving.
- **Steps:**
  1. Pick an empty cell and list all digits 1-9.
  2. Remove any digit already in the same row.
  3. Remove any digit already in the same column.
  4. Remove any digit already in the same box.
  5. If only one digit remains, place it in the cell.
- **Example Grid:** `..3.....6..6.9.....9..68.3.3...4.6...6.....2...4.7...9.2.81..5.....5.9..8.....3..`
- **Example Description:** Find cells where all but one candidate has been eliminated.

#### 3. Hidden Single
- **ID:** `hidden-single`
- **Short:** Digit with only one possible cell in a unit
- **Explanation:** If a digit can only go in one cell within a row, column, or box — even if that cell has other candidates — the digit must go there. The single is "hidden" among other candidates.
- **Steps:**
  1. Pick a unit (row, column, or box) and a digit.
  2. Check how many cells in the unit can hold that digit.
  3. If only one cell can hold it, place the digit there.
  4. Repeat for all digits and all units.
- **Example Grid:** `...8.1.....7...5...6.....3.8...6...4.........3...2...7.4.....8...2...6.....4.9...`
- **Example Description:** Find a digit that can only go in one cell within a unit.

#### 4. Snyder Notation
- **ID:** `snyder-notation`
- **Short:** Corner marks for digits with 2 locations in a box
- **Explanation:** Snyder Notation is a pencil-marking strategy where you only write corner marks for digits that have exactly 2 possible locations within a box. This keeps the board clean while capturing the most useful information.
- **Steps:**
  1. For each box, check each digit 1-9.
  2. If a digit has exactly 2 possible cells in the box, mark both cells with that digit as a corner mark.
  3. Skip digits with 3+ possibilities — they clutter the board.
  4. When a Snyder pair resolves (one cell filled), the digit goes in the other cell.
- **Example Grid:** `..9..4..7....7....4..1.6..2.8.....3...6...1...3.....9.1..6.3..8....2....3..8..5..`
- **Example Description:** Mark corner pencils for digits with exactly 2 locations in each box.

### Tier 2: Intermediate

#### 5. Naked Pair
- **ID:** `naked-pair`
- **Short:** Two cells in a unit sharing the same 2 candidates
- **Explanation:** When two cells in the same unit each contain exactly the same two candidates, those two digits must go in those two cells (in some order). You can eliminate both digits from all other cells in that unit.
- **Steps:**
  1. Find two cells in a unit that both have exactly 2 candidates.
  2. Check if they share the same two candidates, like {3,7} and {3,7}.
  3. Since 3 and 7 must go in those two cells, eliminate 3 and 7 from all other cells in the unit.
- **Example Grid:** `..47.13....1...7..7..4.8..1.7..5..8.4...1...3.8..3..6.1..8.4..9..8...1....93.65..`
- **Example Description:** Find two cells in a unit sharing the same two candidates.

#### 6. Naked Triple
- **ID:** `naked-triple`
- **Short:** Three cells whose union of candidates has exactly 3 digits
- **Explanation:** When three cells in a unit have candidates that are all subsets of the same three digits, those three digits are locked to those cells. Eliminate them from elsewhere in the unit. Not all cells need all 3 digits.
- **Steps:**
  1. Find three cells in a unit with 2-3 candidates each.
  2. Combine all candidates — if the union has exactly 3 digits, it's a naked triple.
  3. Eliminate those 3 digits from all other cells in the unit.
- **Example Grid:** `294513...61.........3...1....6..1..71..6.7..44..3..2....2...6.........13...148572`
- **Example Description:** Find three cells in a unit whose combined candidates total exactly 3 digits.

#### 7. Hidden Pair
- **ID:** `hidden-pair`
- **Short:** Two digits confined to two cells in a unit
- **Explanation:** If two digits can only appear in exactly the same two cells within a unit, those cells must contain those digits. Eliminate all other candidates from those two cells.
- **Steps:**
  1. For each unit, map each digit to its possible cells.
  2. Find two digits that share the same two cells.
  3. Those cells must contain those digits — remove all other candidates.
- **Example Grid:** `..9.7.....6.1..9....1.9.6..9..8.6..7.........6..7.2..8..6.8.1....8..1.4.....3.8..`
- **Example Description:** Find two digits that can only go in the same two cells in a unit.

#### 8. Hidden Triple
- **ID:** `hidden-triple`
- **Short:** Three digits confined to three cells in a unit
- **Explanation:** If three digits are only possible in the same three cells within a unit, those cells must contain those digits. Remove all other candidates from those cells.
- **Steps:**
  1. For each unit, find digits that appear in only 2-3 cells.
  2. Look for three such digits whose combined cells total exactly 3.
  3. Remove all other candidates from those 3 cells.
- **Example Grid:** `9..2.4..1..6...7...2.....8.2...8...5.........8...1...4.4.....6...5...3..3..6.5..9`
- **Example Description:** Find three digits confined to three cells in a unit.

#### 9. Pointing Pair
- **ID:** `pointing-pair`
- **Short:** Box candidates aligned in one row or column
- **Explanation:** When a digit's candidates within a box all fall in the same row or column, the digit must be in that row/column within the box. Eliminate it from other cells in that row/column outside the box.
- **Steps:**
  1. For each box, check where each digit can go.
  2. If all locations for a digit are in the same row (or column), the digit "points" along that line.
  3. Eliminate that digit from the rest of the row/column outside this box.
- **Example Grid:** `..613.2..732...4..1592...3....643...9137.....6...5..73.....6..5..7..5...36..92817`
- **Example Description:** Find box candidates that align in a single row or column.

#### 10. Box/Line Reduction
- **ID:** `box-line-reduction`
- **Short:** Row/column candidates confined to one box
- **Explanation:** The reverse of Pointing Pair. When all candidates for a digit in a row or column fall within a single box, eliminate that digit from other cells in that box.
- **Steps:**
  1. For each row/column, check where each digit can go.
  2. If all candidates fall within a single box, the digit must be in that box's portion of the row/column.
  3. Eliminate that digit from other cells in the box.
- **Example Grid:** `...1.......2.8..6..5.264.3857864.1929.3...54...4951.7.2418.6...8.7...6.43..4....7`
- **Example Description:** Find row/column candidates confined to a single box.

### Tier 3: Advanced

#### 11. X-Wing
- **ID:** `x-wing`
- **Short:** Digit in exactly 2 positions in 2 rows, same columns
- **Explanation:** When a digit appears in exactly 2 cells in each of 2 rows, and those cells are in the same 2 columns, the digit forms an X pattern. It must occupy one of the two diagonals, so eliminate it from the rest of those columns.
- **Steps:**
  1. Pick a digit and find rows where it has exactly 2 candidates.
  2. Look for two such rows where the candidates are in the same two columns.
  3. The 4 cells form a rectangle — the digit must go in one diagonal.
  4. Eliminate the digit from all other cells in those 2 columns.
- **Example Grid:** `..6...25.73.58.46...9..473....6..1...137..5.6..49....32..87..958973.5.24365.928.7`
- **Example Description:** Find a digit forming a rectangle pattern in 2 rows and 2 columns.

#### 12. Swordfish
- **ID:** `swordfish`
- **Short:** X-Wing extended to 3 rows and 3 columns
- **Explanation:** A generalization of X-Wing. When a digit has 2-3 candidates in each of 3 rows, and all candidates fall within the same 3 columns, eliminate the digit from other cells in those columns.
- **Steps:**
  1. Find 3 rows where a digit has 2-3 candidates each.
  2. Check if all candidates fall within exactly 3 columns.
  3. If so, eliminate the digit from other cells in those 3 columns.
- **Example Grid:** `.8......97.25................8.4..92.1..28..6.2495.87.....76..5897315.243..4.2...`
- **Example Description:** Find a digit with 2-3 candidates across 3 rows, within 3 columns.

#### 13. Skyscraper
- **ID:** `skyscraper`
- **Short:** Two conjugate pairs sharing one endpoint
- **Explanation:** Two rows (or columns) each have a digit in exactly 2 cells (conjugate pairs). If one end of each pair shares the same column (or row), the other two ends define elimination targets. Any cell seeing both free ends can't contain the digit.
- **Steps:**
  1. Find two rows/columns with a digit in exactly 2 cells each.
  2. Check if one endpoint from each pair aligns (same column/row).
  3. The other two endpoints are the "free" ends.
  4. Eliminate the digit from cells that can see both free ends.
- **Example Grid:** `4861...59.3.58.46115926..3.578.4.192.1.7.8.466..9.....2..8.63..897.15.24.6.4928..`
- **Example Description:** Find two conjugate pairs sharing one aligned endpoint.

#### 14. XY-Wing
- **ID:** `xy-wing`
- **Short:** Pivot + two wings eliminating a shared digit
- **Explanation:** Three bivalue cells form a wing pattern: a pivot with candidates {X,Y}, one wing with {X,Z}, and another with {Y,Z}. Each wing sees the pivot. One wing must have Z, so eliminate Z from cells that see both wings.
- **Steps:**
  1. Find a bivalue cell (the pivot) with candidates {X,Y}.
  2. Find two bivalue cells that see the pivot: one with {X,Z} and one with {Y,Z}.
  3. One wing must contain Z (by logic), so eliminate Z from cells seeing both wings.
- **Example Grid:** `.8......9....8.4611592.473.5786431.2.1...8.4.6249...73...8.6.95.973..624..54.2817`
- **Example Description:** Find a pivot cell with two bivalue wings forming an XY pattern.

#### 15. Simple Coloring
- **ID:** `simple-coloring`
- **Short:** Conjugate pair chains with alternating colors
- **Explanation:** Build chains of conjugate pairs for a digit and color them alternately. If same-colored cells see each other (contradiction), eliminate the digit from that color group. Or eliminate from uncolored cells that see both colors.
- **Steps:**
  1. For a digit, find all conjugate pairs (units with exactly 2 candidates).
  2. Link pairs into chains and color them alternately (blue/green).
  3. Type 1: If a cell sees both colors, eliminate the digit from it.
  4. Type 2: If same-colored cells see each other, that color is false — eliminate all.
- **Example Grid:** `..6....5.7.2..9....59.6....5.8.43.9291..2.....24.51.7.24...6...8...1...4.65.9.8..`
- **Example Description:** Build chains of conjugate pairs and color them alternately.

#### 16. W-Wing
- **ID:** `w-wing`
- **Short:** Two bivalue cells connected by a strong link
- **Explanation:** Two cells with the same pair of candidates {X,Y} (not seeing each other) are connected by a strong link on one of the digits. This means at least one cell has the other digit — eliminate it from cells seeing both.
- **Steps:**
  1. Find two cells with the same pair {X,Y} that don't see each other.
  2. Find a strong link (conjugate pair) on X connecting a cell that sees one endpoint to a cell that sees the other.
  3. Eliminate Y from any cell that can see both {X,Y} cells.
- **Example Grid:** `48.1...5.7..58.46....2....8..8..31....37.85.6...9.....2.187....8.73.5624365.9....`
- **Example Description:** Find two bivalue cells with the same pair connected by a strong link.

### Tier 4: Expert

#### 17. Jellyfish
- **ID:** `jellyfish`
- **Short:** X-Wing extended to 4 rows and 4 columns
- **Explanation:** The ultimate fish pattern. A digit has 2-4 candidates in each of 4 rows, and all fall within 4 columns. Eliminate the digit from other cells in those columns. Rare but powerful.
- **Steps:**
  1. Find 4 rows where a digit has 2-4 candidates each.
  2. Check if all candidates fall within exactly 4 columns.
  3. Eliminate the digit from other cells in those 4 columns.
- **Example Grid:** `4861....9..25894.115.264.385786.3...9.372.5466.495.87....876395.9.3...2.3.54.2.1.`
- **Example Description:** Find a digit across 4 rows confined to 4 columns.

#### 18. XYZ-Wing
- **ID:** `xyz-wing`
- **Short:** Pivot with 3 candidates + 2 bivalue wings
- **Explanation:** Like XY-Wing but the pivot has 3 candidates {X,Y,Z}. Wings have {X,Z} and {Y,Z}. All three cells contain Z, so eliminate Z from cells seeing all three.
- **Steps:**
  1. Find a cell with 3 candidates {X,Y,Z} (the pivot).
  2. Find bivalue wings: {X,Z} and {Y,Z}, both seeing the pivot.
  3. Z must be in at least one of the three cells.
  4. Eliminate Z from cells that see all three cells.
- **Example Grid:** `4..1..2.97...8.46.1.9.6473..7.6.3.9291.7285..6249518.32418763..8...1......54.....`
- **Example Description:** Find a trivalue pivot with two bivalue wings sharing a common digit.

#### 19. Unique Rectangle
- **ID:** `unique-rectangle`
- **Short:** Avoid deadly patterns in 2 rows x 2 cols x 2 boxes
- **Explanation:** A valid Sudoku has a unique solution. If 4 cells in 2 rows, 2 columns, and 2 boxes would create a "deadly pattern" (all having the same 2 candidates), the puzzle would have multiple solutions. Use this to eliminate candidates.
- **Steps:**
  1. Find 3 cells forming 3 corners of a rectangle, all with the same pair {A,B}.
  2. The 4th corner must span a different box from at least one other corner.
  3. If the 4th corner also had only {A,B}, the puzzle would have 2 solutions.
  4. Therefore, eliminate {A,B} from the 4th corner (it must use one of its other candidates).
- **Example Grid:** `.8613.2597325.94611.9....3857864..9291372854.6.49518.32418.6..58.731.62.365.9..17`
- **Example Description:** Find 3 corners of a rectangle with the same bivalue pair to avoid a deadly pattern.

#### 20. BUG (Bivalue Universal Grave)
- **ID:** `bug`
- **Short:** All cells bivalue except one — the extra candidate is the answer
- **Explanation:** If all unsolved cells have exactly 2 candidates except one cell with 3, the puzzle is in a BUG+1 state. The extra candidate (the one that appears an odd number of times in its units) must be the correct value — otherwise the puzzle would have multiple solutions.
- **Steps:**
  1. Check if every unsolved cell has exactly 2 candidates, except one with 3.
  2. Find which candidate in the trivalue cell appears an odd number of times in its row, column, or box.
  3. That digit must be the cell's value (to avoid the deadly BUG pattern).
- **Example Grid:** `.258467911987235466475913825764329182391.846748196723575468912381237465996321587.`
- **Example Description:** BUG+1 states require advanced candidate reduction beyond basic elimination. Ask the AI tutor to walk you through an example.

#### 21. Finned X-Wing
- **ID:** `finned-x-wing`
- **Short:** X-Wing with extra candidates in one box
- **Explanation:** An X-Wing where one row has extra candidates beyond the 2 base columns — these are "fins." The fins restrict eliminations to cells that see both the regular X-Wing column and the fin's box.
- **Steps:**
  1. Find an almost-X-Wing: 2 rows with a digit in 2 columns, but one row has extra cells.
  2. The extra cells (fins) must be in the same box as one X-Wing corner.
  3. Eliminate the digit from cells in that column that are also in the fin's box.
- **Example Grid:** `4.61372..732...4..1.9.6.7.85786..1.29......4.62.95.8....18.639..97..56..36.492..7`
- **Example Description:** Find an X-Wing pattern with extra candidates (fins) in one box.

#### 22. Forcing Chains
- **ID:** `forcing-chains`
- **Short:** Both values in a bivalue cell lead to the same conclusion
- **Explanation:** Start from a bivalue cell and assume each candidate separately. Follow the chain of forced implications for each assumption. If both chains lead to the same conclusion (a placement or elimination), that conclusion must be true.
- **Steps:**
  1. Pick a bivalue cell with candidates {A,B}.
  2. Assume A is true — follow all forced implications (naked singles, hidden singles).
  3. Assume B is true — follow the same process.
  4. If both paths force the same value in another cell, that value is correct.
  5. If both paths eliminate the same candidate somewhere, that elimination is valid.
- **Example Grid:** `486..7..973..8......9......5..6...92....28.466.4.51...2.1.76..5.9..1.6.43.54....7`
- **Example Description:** Both values in a bivalue cell lead to the same conclusion. Try tracing implications from cells with 2 candidates.

### Grid String Format

Grids are stored as 81-character strings. `.` (or `0`) = empty cell, `1`-`9` = placed digit. Reading left-to-right, top-to-bottom (row-major).

Parse: `s.split('').map(c => c === '.' ? 0 : parseInt(c))` → `CellValue[]`

---

## 6. Technique Detection — Algorithms

### TechniquePattern Structure

Every detector returns an array of `TechniquePattern` objects:

```
TechniquePattern {
  highlightCells: number[]                    // Core pattern cells (blue highlight)
  highlightCandidates: Map<number, Set<Digit>>  // Which candidates to emphasize per cell
  eliminations: Map<number, Set<Digit>>       // Candidates that can be removed
  placements: Map<number, Digit>              // Values that can be placed
  description: string                         // Human-readable description
}
```

### Detector Registry

```
DetectorFn = (grid: Grid, candidates: Map<number, Set<Digit>>) => TechniquePattern[]
```

Each technique ID maps to exactly one `DetectorFn`. The registry dispatches via:
```
detectTechnique(id, grid, candidates) → patterns[]
```

### Detection Algorithms by Tier

#### Tier 1

**Full House:**
```
for each unit (27 total):
  emptyCells = unit cells where grid[i] == 0
  if emptyCells.length == 1:
    cell = emptyCells[0]
    digit = the single candidate
    → placement(cell, digit)
```

**Naked Single:**
```
for each cell in candidates:
  if candidates[cell].size == 1:
    → placement(cell, the single candidate)
```

**Hidden Single:**
```
for each unit:
  for each digit 1-9:
    cells = unit cells that have digit as candidate
    if cells.length == 1 and candidates[cell].size > 1:
      → placement(cell, digit)
```

**Snyder Notation:**
```
for each box unit:
  for each digit 1-9:
    skip if digit already placed in box
    cells = box cells with digit as candidate
    if cells.length == 2:
      → highlight both cells (informational only, no elimination/placement)
```

#### Tier 2

**Naked Pair:**
```
for each unit:
  for each pair of empty cells (c1, c2):
    if both have exactly 2 candidates and same 2 candidates:
      for other cells in unit: eliminate those 2 digits
```

**Naked Triple:**
```
for each unit:
  for each triple of cells with 2-3 candidates:
    if union of all candidates has exactly 3 digits:
      eliminate those 3 digits from other cells in unit
```

**Hidden Pair:**
```
for each unit:
  map each digit → cells where it appears
  for each pair of digits (d1, d2) with exactly 2 cells:
    if d1 and d2 share the same 2 cells:
      eliminate all other candidates from those 2 cells
```

**Hidden Triple:**
```
for each unit:
  find digits appearing in 2-3 cells
  for each triple of such digits:
    if their combined cells total exactly 3:
      eliminate all other candidates from those 3 cells
```

**Pointing Pair:**
```
for each box (0-8):
  for each digit:
    cells = box cells with digit as candidate (2-3 cells)
    if all in same row: eliminate digit from rest of that row outside box
    if all in same col: eliminate digit from rest of that col outside box
```

**Box/Line Reduction:**
```
for each row/col unit:
  for each digit:
    cells = unit cells with digit as candidate (2-3 cells)
    if all in same box: eliminate digit from rest of that box
```

#### Tier 3

**X-Wing:**
```
for each digit:
  find rows with exactly 2 candidate cells
  for each pair of such rows:
    if candidates are in same 2 columns:
      eliminate digit from rest of those 2 columns
  (repeat symmetrically for columns → eliminate from rows)
```

**Swordfish:**
```
for each digit:
  find rows with 2-3 candidate cells
  for each triple of such rows:
    if all candidates fall in exactly 3 columns:
      eliminate digit from rest of those 3 columns
  (repeat symmetrically for columns)
```

**Skyscraper:**
```
for each digit:
  find row/col conjugate pairs (exactly 2 candidates)
  for each pair of same-type conjugate pairs:
    for each combination of shared/free endpoints:
      if shared endpoints align (same col for row pairs, same row for col pairs):
        if free endpoints don't align (would be X-Wing):
          eliminate digit from cells seeing both free endpoints
```

**XY-Wing:**
```
find all bivalue cells
for each pivot cell {X,Y}:
  for each pair of bivalue wings that see the pivot:
    if wing1 = {X,Z} and wing2 = {Y,Z} (Z is the shared non-pivot digit):
      eliminate Z from cells seeing both wings
```

**Simple Coloring:**
```
for each digit:
  build conjugate pair graph (edges between cells that are the only 2 in a unit)
  for each connected component:
    2-color it (alternating 0/1)
    Type 2: if same-color cells see each other → eliminate digit from that entire color group
    Type 1: eliminate digit from uncolored cells that see both a color-0 and color-1 cell
  minimum chain length: 4 cells
```

**W-Wing:**
```
find all bivalue cells
build strong links for each digit (conjugate pairs in units)
for each pair of bivalue cells with same candidates {X,Y} that don't see each other:
  for each digit in {X,Y}:
    for each strong link on that digit:
      if one link end sees cell1 and other sees cell2:
        eliminate the other digit from cells seeing both bivalue cells
```

#### Tier 4

**Jellyfish:**
```
for each digit:
  find rows with 2-4 candidate cells
  for each quad of such rows:
    if all candidates fall in exactly 4 columns:
      eliminate digit from rest of those 4 columns
  (repeat symmetrically for columns)
```

**XYZ-Wing:**
```
for each cell with exactly 3 candidates {X,Y,Z} (pivot):
  find bivalue cells that see pivot and are subsets of pivot's candidates
  for each pair of such wings:
    if union of wings equals pivot candidates:
      find Z (digit common to all three)
      eliminate Z from cells seeing all three cells
```

**Unique Rectangle (Type 1):**
```
find all bivalue cells, group by candidate pair
for each pair group with 3+ cells:
  for each triple forming 3 corners of a rectangle (2 rows, 2 cols):
    find 4th corner
    if 4th corner has the pair digits plus extras, and spans 2+ boxes:
      eliminate pair digits from 4th corner
```

**BUG (Bivalue Universal Grave):**
```
check all unsolved cells:
  if all bivalue except exactly one trivalue cell:
    for each candidate in the trivalue cell:
      check if it appears an odd number of times in any of its units
      if so: that digit is the cell's value (BUG+1)
```

**Finned X-Wing:**
```
for each digit:
  find rows with 2-3 candidates
  for each pair of rows:
    one row (base) has exactly 2 cells in base columns
    other row has 2-3 cells: 2 match base columns + optional "fins"
    fins must be in same box as one base corner
    eliminate digit from cells in that column that are also in the fin's box
```

**Forcing Chains:**
```
for each bivalue cell {A,B}:
  trace implications assuming A (up to 20 steps):
    - place A → eliminate from peers → find naked singles → find hidden singles
  trace implications assuming B (same process)
  if both traces:
    - place same value in same cell → that placement is forced
    - eliminate same candidate from same cell → that elimination is valid
  return first found
```

The chain tracer deep-copies candidates, uses a queue for propagation, and detects contradictions (empty candidate set).

---

## 7. AI Integration

### 7.1 Game Hints (claudeService)

#### System Prompt

```
You are a Sudoku coach. Your role is to help the player improve their solving skills
by teaching techniques — NEVER by revealing answers.

Rules:
1. NEVER tell the player which specific digit goes in a specific cell.
2. Instead, identify the most relevant solving technique they can apply right now.
3. Use progressive detail — start with the technique name and general area,
   then give more specifics only if asked.
4. Use standard notation: R1-R9 for rows, C1-C9 for columns, Box 1-9
   (left-to-right, top-to-bottom).
5. Reference specific cells as R#C# when giving detailed guidance.
6. Common techniques to teach (in rough order of difficulty):
   - Naked Single, Hidden Single, Naked Pair/Triple, Hidden Pair/Triple,
     Pointing Pair, Box/Line Reduction, X-Wing, Swordfish, XY-Wing
7. Explain the LOGIC of why a candidate can be eliminated, not just what to do.
8. Be encouraging and educational.
9. Keep responses concise but clear.
```

#### Request Flow

1. `useClaudeHint` hook computes: `boardToGrid(board)` → `computeCandidates(grid)` → `formatBoardForAI(grid, candidates, board)`
2. First hint: user message = "Give me a hint for the next step."
3. Follow-up: user message = "Can you give me more detail about that technique?"
4. Board text is injected into the most recent user message (and the first message)
5. Full conversation history is sent each time for continuity
6. Model: `claude-sonnet-4-5-20250929`, max 500 tokens

#### `formatBoardForAI` Output Format

```
Current board state:
    C1 C2 C3  C4 C5 C6  C7 C8 C9
   ┌────────┬────────┬────────┐
R1 │ 5  3  4 │ 6  7  8 │ 9  1  2 │
R2 │ .  .  . │ .  .  . │ .  .  . │
   ├────────┼────────┼────────┤
...
   └────────┴────────┴────────┘

Candidates for empty cells:
R2C1: {1,6,7}
R2C2: {2,6,8}
...

Player corner marks:
R2C1: {1,6}
...

Player center marks:
R2C2: {8}
...
```

### 7.2 Training Tutor (trainingChatService)

#### System Prompt

```
You are an expert Sudoku tutor inside the "Sudokool" training module.
The student is learning a specific solving technique. Your job is to:
1. Answer questions about the technique.
2. Walk through the current board and point out where the technique applies.
3. When asked, create new example boards using the set_board tool.
4. Use standard Sudoku notation: R1-R9, C1-C9, Box 1-9.
5. Reference specific cells as R#C#.
6. Be encouraging, clear, and educational.
7. Keep responses concise.
8. When generating a new board, explain what makes it a good example.
9. Use fill_candidates to populate valid candidates when needed.
10. Use remove_candidates to demonstrate elimination steps.

The board is a flat 81-element grid, index = row*9 + col, where 0 means empty.
```

#### Tools (3)

**`set_board`**
```json
{
  "name": "set_board",
  "input_schema": {
    "type": "object",
    "properties": {
      "grid": {
        "type": "array",
        "items": { "type": "number", "minimum": 0, "maximum": 9 },
        "minItems": 81, "maxItems": 81,
        "description": "Flat array of 81 values (row-major). 0=empty, 1-9=placed digit."
      },
      "explanation": { "type": "string" }
    },
    "required": ["grid", "explanation"]
  }
}
```

**`fill_candidates`**
```json
{
  "name": "fill_candidates",
  "input_schema": {
    "type": "object",
    "properties": {
      "explanation": { "type": "string" }
    },
    "required": ["explanation"]
  }
}
```

**`remove_candidates`**
```json
{
  "name": "remove_candidates",
  "input_schema": {
    "type": "object",
    "properties": {
      "removals": {
        "type": "array",
        "items": {
          "type": "object",
          "properties": {
            "index": { "type": "number", "minimum": 0, "maximum": 80 },
            "digits": { "type": "array", "items": { "type": "number", "minimum": 1, "maximum": 9 } }
          },
          "required": ["index", "digits"]
        }
      },
      "explanation": { "type": "string" }
    },
    "required": ["removals", "explanation"]
  }
}
```

#### Response Processing

The response may contain mixed `text` and `tool_use` blocks. Processing:
- `text` blocks → concatenated as assistant message
- `set_board` → validates 81-element array, clamps values 0-9, calls `loadTrainingPuzzle(newGrid)`
- `fill_candidates` → calls `fillTrainingCandidates()` on gameStore
- `remove_candidates` → calls `removeTrainingCandidates(removals)` on gameStore
- Tool explanations are appended to the text with `\n\n` separator

Model: `claude-sonnet-4-5-20250929`, max 1500 tokens

#### Chat Context

Each user message is prefixed with:
```
[Current technique: {name} ({id})]

{boardText}

{userMessage}
```

### 7.3 Markdown Rendering

Chat messages are rendered as HTML using a lightweight markdown parser:
- HTML entities escaped (`&`, `<`, `>`)
- Code blocks (` ``` `) → `<pre><code>`
- Inline code (`` ` ``) → `<code>`
- Bold (`**`) → `<strong>`
- Italic (`*`) → `<em>`
- Bullet lists (`- ` or `* `) → `<ul><li>`
- Numbered lists (`1. `) → `<ol><li>`
- Empty lines → `<br/>`

Rendered inside a container with class `markdown-chat`.

---

## 8. UI — Screens & Components

### 8.1 Component Tree

```
App
├── Mode Toggle (Play / Learn buttons — fixed top-right)
├── ThemeToggle (fixed top-right)
├── [game mode] GameLayout
│   ├── SudokuBoard
│   │   └── SudokuCell × 81
│   ├── InputToolbar
│   ├── NumberPad
│   ├── GameControls (timer, mistakes, undo/redo, hint, new game)
│   └── HintPanel
├── [training mode] TrainingLayout
│   ├── [no lesson] TechniqueCatalog
│   │   └── Technique cards grouped by tier
│   └── [in lesson] LessonView
│       ├── SudokuBoard (with techniquePattern overlay)
│       ├── InputToolbar
│       ├── NumberPad
│       ├── Board controls (undo, redo, reset, highlights toggle)
│       ├── Explanation panel (step-by-step with progress bar)
│       ├── Pattern info panel (detected pattern details)
│       └── LessonChat (AI tutor)
└── APIKeyModal
```

### 8.2 Game Screen Layout

**Top-right fixed:** Play/Learn toggle + ThemeToggle

**Center column (max 480px):**
- SudokuBoard (square, aspect-ratio 1:1)
- InputToolbar (4 mode buttons)
- NumberPad (1-9 + erase)

**Below/beside board:**
- GameControls: timer display, mistake counter (X/3), undo/redo buttons, hint button, new game dropdown
- HintPanel: scrollable chat-style conversation

### 8.3 Training Screen Layout

**Without active lesson (TechniqueCatalog):**
- Techniques grouped by tier (Beginner, Intermediate, Advanced, Expert)
- Each technique card shows: name, short description, completion badge
- Tier headers with colored badges
- Click card → starts lesson

**With active lesson (LessonView):**
- Two-column layout (board left, content right) on desktop; stacked on mobile
- Left: Board + controls + toolbar + number pad + example description
- Right: Explanation panel (step progress bar, step text, prev/next/complete buttons) + Pattern info + LessonChat

### 8.4 Board Rendering

#### SudokuCell Visual States

Each cell can have multiple simultaneous visual states:

| State | Visual Effect |
|-------|--------------|
| Given digit | Bold text, `cell-given` color |
| User digit | Normal weight, `cell-input` color |
| Selected | `cell-selected` background |
| Highlighted (same row/col/box as selection) | `cell-highlighted` background |
| Same value as selected (when single selection) | Slightly larger text + scale |
| Conflict | `cell-conflict` background, `cell-conflict-text` color |
| Cell color | Inline background from color token |
| Digit coloring (when `highlightSameNumbers` on) | Per-digit color from `digit-1` through `digit-9` |
| Technique highlight (primary) | `highlight-primary` class (blue tint) |
| Technique highlight (elimination) | `highlight-elimination` class (red tint) |
| Shaking | `cell-error` animation class |
| Value entered | `cell-enter` animation class |

#### Corner Mark Positions

Corner marks are positioned absolutely within the cell:

| Digit | Position |
|-------|----------|
| 1 | top-left |
| 2 | top-center |
| 3 | top-right |
| 4 | middle-left |
| 5 | middle-center |
| 6 | middle-right |
| 7 | bottom-left |
| 8 | bottom-center |
| 9 | bottom-right |

Font size: `7px` (sm: 8px, md: 9px)

#### Center Marks

Displayed as a single concatenated string of sorted digits in the cell center. Font size: `8px` (sm: 9px, md: 10px).

#### Technique Candidate Styling

- **Highlighted candidate:** `candidate-highlight` class (blue, bold)
- **Eliminated candidate:** `candidate-eliminated` class (red, line-through, 0.7 opacity)
- **Placement:** Large bold green digit displayed in cell center

#### Border Logic

Cells at box boundaries (row/col divisible by 3) get thick borders:
- Right border thick when `(col + 1) % 3 === 0` and `col !== 8`
- Bottom border thick when `(row + 1) % 3 === 0` and `row !== 8`
- All other internal borders use `border-thin`
- Outer border is on the grid container (2px `border-thick`)

The board container uses `grid grid-cols-9 grid-rows-9` with `aspect-square` and `max-w-[480px]`.

### 8.5 Settings

**ThemeToggle:** Cycles through light → dark → system. Renders a sun/moon/monitor icon. Small circular button, fixed top-right.

**APIKeyModal:** Triggered by `showAPIKeyModal` in settingsStore. Contains:
- Text input for API key
- Save button (stores in settingsStore)
- Overlay backdrop with click-to-close

---

## 9. User Interactions

### 9.1 Touch/Pointer Behaviors

| Gesture | Action |
|---------|--------|
| Tap cell | Select that cell (deselect others). Tap again to deselect. |
| Ctrl/Cmd + tap | Toggle cell in/out of multi-selection |
| Shift + tap | Rectangular selection from last selected to tapped cell |
| Drag (pointer down + move) | Add cells to selection as pointer enters them |
| Tap outside board | Clear selection (unless tapping a button/control) |

### 9.2 Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `1`-`9` | Enter digit / toggle mark / apply color (mode-dependent) |
| `0`, `Backspace`, `Delete` | Erase selected cells |
| `Arrow keys` | Move selection (from last selected cell or cell 0) |
| `Shift + Arrow keys` | Extend rectangular selection |
| `Ctrl/Cmd + A` | Select all cells |
| `Ctrl/Cmd + Z` | Undo |
| `Ctrl/Cmd + Shift + Z` | Redo |
| `Ctrl/Cmd + Y` | Redo |
| `Tab` | Cycle input mode (digit → corner → center → color → digit) |
| `Q` | Switch to digit mode |
| `W` | Switch to corner mode |
| `E` | Switch to center mode |
| `R` | Switch to color mode |
| `Escape` | Clear selection |

Keyboard input is ignored when focus is in an `<input>` or `<textarea>`.

### 9.3 Input Mode Cycling

Order: `digit` → `corner` → `center` → `color` → (wrap to `digit`)

Tab key cycles forward. Q/W/E/R jump directly.

### 9.4 Number Pad Behavior by Mode

| Mode | 1-9 press | Effect |
|------|-----------|--------|
| Digit | Enter value | Toggles digit in selected cells. Wrong digit = mistake. |
| Corner | Toggle corner mark | Adds if valid placement, removes if present, shakes peers if invalid. |
| Center | Toggle center mark | Same as corner but for center marks. |
| Color | Apply color | Maps `digit` to `CELL_COLORS[digit-1]`, toggles on selected cells. |

---

## 10. Theming & Visual Design

### 10.1 Color Token Table

All colors are defined as CSS custom properties via Tailwind v4's `@theme` block and overridden in `.dark`.

| Token | Light Value | Dark Value |
|-------|-------------|------------|
| `--color-board-bg` | `#f8fafc` | `#1e293b` |
| `--color-cell-given` | `#1e293b` | `#e2e8f0` |
| `--color-cell-input` | `#2563eb` | `#60a5fa` |
| `--color-cell-selected` | `#dbeafe` | `#1e3a5f` |
| `--color-cell-highlighted` | `#eff6ff` | `#293548` |
| `--color-cell-conflict` | `#fecaca` | `#7f1d1d` |
| `--color-cell-conflict-text` | `#dc2626` | `#f87171` |
| `--color-border-thick` | `#1e293b` | `#e2e8f0` |
| `--color-border-thin` | `#cbd5e1` | `#475569` |
| `--color-pencil` | `#64748b` | `#94a3b8` |
| `--color-hint-bg` | `#f0fdf4` | `#14532d` |
| `--color-hint-border` | `#86efac` | `#166534` |
| `--color-surface` | `#ffffff` | `#0f172a` |
| `--color-surface-alt` | `#f1f5f9` | `#1e293b` |
| `--color-text-primary` | `#0f172a` | `#f1f5f9` |
| `--color-text-secondary` | `#475569` | `#94a3b8` |
| `--color-cell-color-gray` | `#e2e8f0` | `#475569` |
| `--color-cell-color-red` | `#fecaca` | `#991b1b` |
| `--color-cell-color-orange` | `#fed7aa` | `#9a3412` |
| `--color-cell-color-yellow` | `#fef08a` | `#854d0e` |
| `--color-cell-color-green` | `#bbf7d0` | `#166534` |
| `--color-cell-color-teal` | `#99f6e4` | `#115e59` |
| `--color-cell-color-blue` | `#bfdbfe` | `#1e3a5f` |
| `--color-cell-color-purple` | `#e9d5ff` | `#581c87` |
| `--color-cell-color-pink` | `#fbcfe8` | `#831843` |
| `--color-digit-1` | `#dc2626` | `#f87171` |
| `--color-digit-2` | `#ea580c` | `#fb923c` |
| `--color-digit-3` | `#ca8a04` | `#facc15` |
| `--color-digit-4` | `#16a34a` | `#4ade80` |
| `--color-digit-5` | `#0d9488` | `#2dd4bf` |
| `--color-digit-6` | `#2563eb` | `#60a5fa` |
| `--color-digit-7` | `#7c3aed` | `#a78bfa` |
| `--color-digit-8` | `#db2777` | `#f472b6` |
| `--color-digit-9` | `#64748b` | `#94a3b8` |

### 10.2 Dark Mode Mechanism

1. `settingsStore.theme` can be `'light'`, `'dark'`, or `'system'`
2. `useTheme` hook manages the `dark` class on `<html>`:
   - `'dark'` → add `.dark`
   - `'light'` → remove `.dark`
   - `'system'` → listen to `prefers-color-scheme: dark` media query, toggle accordingly
3. Tailwind v4 custom variant: `@custom-variant dark (&:where(.dark, .dark *))`
4. All dark overrides are in `.dark { ... }` block in `index.css`

### 10.3 CSS Animations

#### `cell-pop` (digit entry)
```css
@keyframes cell-pop {
  0%   { transform: scale(1); }
  50%  { transform: scale(1.15); }
  100% { transform: scale(1); }
}
.cell-enter { animation: cell-pop 0.15s ease-out; }
```

#### `error-shake` (invalid placement)
```css
@keyframes error-shake {
  0%, 100% { transform: translateX(0); }
  20%      { transform: translateX(-3px); }
  40%      { transform: translateX(3px); }
  60%      { transform: translateX(-2px); }
  80%      { transform: translateX(2px); }
}
.cell-error { animation: error-shake 0.3s ease-out; }
```

#### `fade-in` (component entry)
```css
@keyframes fade-in {
  from { opacity: 0; transform: translateY(-4px); }
  to   { opacity: 1; transform: translateY(0); }
}
.animate-fade-in { animation: fade-in 0.2s ease-out; }
```

#### `celebrate` (puzzle completion)
```css
@keyframes celebrate {
  0%   { transform: scale(1); }
  25%  { transform: scale(1.03) rotate(-0.5deg); }
  50%  { transform: scale(1.05) rotate(0.5deg); }
  75%  { transform: scale(1.03) rotate(-0.3deg); }
  100% { transform: scale(1); }
}
.animate-celebrate { animation: celebrate 0.5s ease-out; }
```

#### `slide-in` (chat messages)
```css
@keyframes slide-in {
  from { opacity: 0; transform: translateX(8px); }
  to   { opacity: 1; transform: translateX(0); }
}
.animate-slide-in { animation: slide-in 0.2s ease-out; }
```

### 10.4 Technique Highlight Classes

| Class | Light | Dark |
|-------|-------|------|
| `.highlight-primary` | `rgba(59, 130, 246, 0.15)` | `rgba(96, 165, 250, 0.2)` |
| `.highlight-elimination` | `rgba(239, 68, 68, 0.1)` | `rgba(248, 113, 113, 0.15)` |
| `.candidate-highlight` | `#2563eb`, bold 700 | `#60a5fa`, bold 700 |
| `.candidate-eliminated` | `#dc2626`, line-through, 0.7 opacity | `#f87171`, line-through, 0.7 opacity |

### 10.5 Box Shadows

| Class | Light | Dark |
|-------|-------|------|
| `.card-shadow` | `0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.06)` | `0 1px 3px rgba(0,0,0,0.3), 0 1px 2px rgba(0,0,0,0.2)` |
| `.board-shadow` | `0 4px 12px rgba(0,0,0,0.1), 0 2px 4px rgba(0,0,0,0.06)` | `0 4px 12px rgba(0,0,0,0.4), 0 2px 4px rgba(0,0,0,0.2)` |

### 10.6 Markdown Chat Styling

```css
.markdown-chat p        { margin: 0; }
.markdown-chat strong   { font-weight: 700; }
.markdown-chat em       { font-style: italic; }
.markdown-chat code     { background: var(--color-surface); border-radius: 3px; padding: 0 3px; font-size: 0.95em; }
.markdown-chat pre      { background: var(--color-surface); border-radius: 4px; padding: 4px 6px; margin: 4px 0; overflow-x: auto; }
.markdown-chat pre code { background: none; padding: 0; }
.markdown-chat ul/ol    { margin: 2px 0; padding-left: 1rem; }
.markdown-chat ul       { list-style-type: disc; }
.markdown-chat ol       { list-style-type: decimal; }
.markdown-chat li       { margin: 1px 0; }
```

### 10.7 Responsive Design

- Board: `w-full max-w-[480px] aspect-square` (fills width on mobile, caps at 480px)
- Training lesson: `max-w-[min(480px, calc(100vw - 2rem))]` for board column
- Lesson layout: `flex-col lg:flex-row` (stacked on mobile, side-by-side on desktop)
- Chat panel: `h-[320px] lg:h-[380px]`
- Cell text sizes: `text-lg sm:text-xl md:text-2xl` (responsive scaling)
- Corner marks: `text-[7px] sm:text-[8px] md:text-[9px]`
- Center marks: `text-[8px] sm:text-[9px] md:text-[10px]`
- `min-height: 100svh` on `#root`
- `touch-none` on board to prevent scroll during drag selection
- Body font: `system-ui, -apple-system, sans-serif`

### 10.8 Tier Badge Colors

| Tier | Light | Dark |
|------|-------|------|
| Beginner | `bg-green-100 text-green-700` | `bg-green-900/30 text-green-400` |
| Intermediate | `bg-blue-100 text-blue-700` | `bg-blue-900/30 text-blue-400` |
| Advanced | `bg-purple-100 text-purple-700` | `bg-purple-900/30 text-purple-400` |
| Expert | `bg-red-100 text-red-700` | `bg-red-900/30 text-red-400` |

---

## 11. Persistence

### localStorage Keys

| Key | Store | What's Persisted |
|-----|-------|-----------------|
| `sudokool-settings` | settingsStore | `apiKey`, `theme`, `highlightSameNumbers`, `appMode` |
| `sudokool-training` | trainingStore | `progress` (Record of technique ID → `{ completed, timestamp }`) |

Both use Zustand's `persist` middleware with `partialize` to select only specific fields.

**Not persisted:** Game state (board, timer, history), hint messages, training lesson state (active technique, steps, chat), selection, conflicts. These reset on page reload.
