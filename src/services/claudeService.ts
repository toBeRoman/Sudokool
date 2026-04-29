import Anthropic from '@anthropic-ai/sdk';
import type { HintMessage } from '../store/hintStore';

const SYSTEM_PROMPT = `You are a Sudoku coach. Your role is to help the player improve their solving skills by teaching techniques — NEVER by revealing answers.

Rules:
1. NEVER tell the player which specific digit goes in a specific cell.
2. Instead, identify the most relevant solving technique they can apply right now.
3. Use progressive detail — start with the technique name and general area, then give more specifics only if asked.
4. Use standard notation: R1-R9 for rows, C1-C9 for columns, Box 1-9 (left-to-right, top-to-bottom).
5. Reference specific cells as R#C# when giving detailed guidance.
6. Common techniques to teach (in rough order of difficulty):
   - Naked Single (only one candidate remains)
   - Hidden Single (candidate appears once in a row/col/box)
   - Naked Pair/Triple (cells with same candidates eliminate from peers)
   - Hidden Pair/Triple
   - Pointing Pair (candidates in a box restricted to one row/col)
   - Box/Line Reduction
   - X-Wing, Swordfish, XY-Wing (for expert puzzles)
7. Explain the LOGIC of why a candidate can be eliminated, not just what to do.
8. Be encouraging and educational. Help the player learn to find these patterns themselves.
9. Keep responses concise but clear.`;

export async function requestHint(
  apiKey: string,
  boardText: string,
  conversationHistory: HintMessage[]
): Promise<string> {
  const client = new Anthropic({
    apiKey,
    dangerouslyAllowBrowser: true,
  });

  const messages = conversationHistory.map((msg) => ({
    role: msg.role as 'user' | 'assistant',
    content: msg.role === 'user' && msg === conversationHistory[0]
      ? `${boardText}\n\n${msg.content}`
      : msg.content,
  }));

  // Always include the latest board state in the most recent user message
  const lastUserIdx = messages.findLastIndex((m) => m.role === 'user');
  if (lastUserIdx >= 0 && lastUserIdx !== 0) {
    messages[lastUserIdx] = {
      ...messages[lastUserIdx],
      content: `${boardText}\n\n${messages[lastUserIdx].content}`,
    };
  }

  const response = await client.messages.create({
    model: 'claude-sonnet-4-5-20250929',
    max_tokens: 500,
    system: SYSTEM_PROMPT,
    messages,
  });

  const textBlock = response.content.find((b) => b.type === 'text');
  return textBlock?.text ?? 'No response received.';
}
