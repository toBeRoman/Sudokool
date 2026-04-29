import Anthropic from '@anthropic-ai/sdk';
import type { ChatMessage } from '../store/trainingStore';
import type { TechniqueId } from '../engine/techniques/types';
import type { Grid, CellValue } from '../engine/types';

const TRAINING_SYSTEM_PROMPT = `You are an expert Sudoku tutor inside the "Sudokool" training module.
The student is learning a specific solving technique. Your job is to:

1. Answer questions about the technique — how it works, when to use it, why it works.
2. Walk through the current board and point out where the technique applies.
3. When asked, create new example boards that demonstrate the technique by using the set_board tool.
4. Use standard Sudoku notation: R1-R9 for rows, C1-C9 for columns, Box 1-9 (left-to-right, top-to-bottom).
5. Reference specific cells as R#C# (e.g., R3C7).
6. Be encouraging, clear, and educational.
7. Keep responses concise — 2-4 sentences for simple questions, more for detailed explanations.
8. When generating a new board, explain what makes it a good example of the technique.
9. The board starts without pencil marks. Use fill_candidates to populate all valid candidates when the lesson requires them (e.g., before demonstrating elimination techniques).
10. Use remove_candidates to eliminate specific candidates from cells when demonstrating a technique step.

The board is a flat 81-element grid, index = row*9 + col, where 0 means empty.
When using the set_board tool, provide ALL 81 values as a single array.
Make sure any board you generate is a valid partial Sudoku (no duplicate digits in any row, column, or 3x3 box).`;

const BOARD_TOOL: Anthropic.Tool = {
  name: 'set_board',
  description: 'Replace the training board with a new 81-cell Sudoku grid to demonstrate the technique. Values 1-9 are placed digits, 0 is empty. The board must be a valid partial Sudoku.',
  input_schema: {
    type: 'object' as const,
    properties: {
      grid: {
        type: 'array',
        items: { type: 'number', minimum: 0, maximum: 9 },
        minItems: 81,
        maxItems: 81,
        description: 'Flat array of 81 values (row-major). 0=empty, 1-9=placed digit.',
      },
      explanation: {
        type: 'string',
        description: 'Brief explanation of what this board demonstrates and where to look for the technique.',
      },
    },
    required: ['grid', 'explanation'],
  },
};

const FILL_CANDIDATES_TOOL: Anthropic.Tool = {
  name: 'fill_candidates',
  description: 'Fill all empty cells with their valid candidates (pencil marks). Use this before demonstrating elimination techniques so the student can see which candidates exist.',
  input_schema: {
    type: 'object' as const,
    properties: {
      explanation: {
        type: 'string',
        description: 'Brief explanation of why candidates are being filled in.',
      },
    },
    required: ['explanation'],
  },
};

const REMOVE_CANDIDATES_TOOL: Anthropic.Tool = {
  name: 'remove_candidates',
  description: 'Remove specific candidate digits from specific cells. Use this to demonstrate elimination steps of a technique. Cell indices are 0-based (row*9 + col).',
  input_schema: {
    type: 'object' as const,
    properties: {
      removals: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            index: {
              type: 'number',
              minimum: 0,
              maximum: 80,
              description: 'Cell index (row*9 + col, 0-based).',
            },
            digits: {
              type: 'array',
              items: { type: 'number', minimum: 1, maximum: 9 },
              description: 'Candidate digits to remove from this cell.',
            },
          },
          required: ['index', 'digits'],
        },
        description: 'List of cells and the candidates to remove from each.',
      },
      explanation: {
        type: 'string',
        description: 'Brief explanation of why these candidates are being eliminated.',
      },
    },
    required: ['removals', 'explanation'],
  },
};

export interface TrainingChatResult {
  text: string;
  newGrid?: Grid;
  fillCandidates?: boolean;
  candidateRemovals?: { index: number; digits: number[] }[];
}

export async function sendTrainingChat(
  apiKey: string,
  techniqueId: TechniqueId,
  techniqueName: string,
  currentGrid: Grid,
  conversationHistory: ChatMessage[],
  userMessage: string
): Promise<TrainingChatResult> {
  const client = new Anthropic({
    apiKey,
    dangerouslyAllowBrowser: true,
  });

  // Format current board state for context
  const boardText = formatGridForChat(currentGrid);

  const messages: Anthropic.MessageParam[] = [];

  // Add conversation history
  for (const msg of conversationHistory) {
    messages.push({
      role: msg.role,
      content: msg.content,
    });
  }

  // Add current user message with board context
  messages.push({
    role: 'user',
    content: `[Current technique: ${techniqueName} (${techniqueId})]\n\n${boardText}\n\n${userMessage}`,
  });

  const response = await client.messages.create({
    model: 'claude-sonnet-4-5-20250929',
    max_tokens: 1500,
    system: TRAINING_SYSTEM_PROMPT,
    tools: [BOARD_TOOL, FILL_CANDIDATES_TOOL, REMOVE_CANDIDATES_TOOL],
    messages,
  });

  let text = '';
  let newGrid: Grid | undefined;
  let fillCandidates = false;
  let candidateRemovals: { index: number; digits: number[] }[] | undefined;

  // Process response — may contain text and/or tool use
  for (const block of response.content) {
    if (block.type === 'text') {
      text += block.text;
    } else if (block.type === 'tool_use' && block.name === 'set_board') {
      const input = block.input as { grid: number[]; explanation: string };
      if (input.grid && input.grid.length === 81) {
        newGrid = input.grid.map((v) => Math.max(0, Math.min(9, Math.round(v)))) as Grid;
        if (input.explanation) {
          text += (text ? '\n\n' : '') + input.explanation;
        }
      }
    } else if (block.type === 'tool_use' && block.name === 'fill_candidates') {
      const input = block.input as { explanation: string };
      fillCandidates = true;
      if (input.explanation) {
        text += (text ? '\n\n' : '') + input.explanation;
      }
    } else if (block.type === 'tool_use' && block.name === 'remove_candidates') {
      const input = block.input as { removals: { index: number; digits: number[] }[]; explanation: string };
      if (input.removals && input.removals.length > 0) {
        candidateRemovals = input.removals;
        if (input.explanation) {
          text += (text ? '\n\n' : '') + input.explanation;
        }
      }
    }
  }

  if (!text) {
    text = 'Let me show you this example on the board.';
  }

  return { text, newGrid, fillCandidates, candidateRemovals };
}

function formatGridForChat(grid: Grid): string {
  let text = 'Current board:\n';
  text += '    C1 C2 C3  C4 C5 C6  C7 C8 C9\n';
  text += '   +--------+--------+--------+\n';

  for (let r = 0; r < 9; r++) {
    if (r > 0 && r % 3 === 0) {
      text += '   +--------+--------+--------+\n';
    }
    let line = `R${r + 1} |`;
    for (let c = 0; c < 9; c++) {
      if (c > 0 && c % 3 === 0) line += '|';
      const val = grid[r * 9 + c] as CellValue;
      line += val === 0 ? ' . ' : ` ${val} `;
    }
    text += line + '|\n';
  }
  text += '   +--------+--------+--------+';
  return text;
}
