import Anthropic from '@anthropic-ai/sdk';

// One shared Anthropic client for the whole app. The model id lives here too so
// a future bump happens in a single place.
export const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! });

export const CLAUDE_MODEL = 'claude-sonnet-4-6';

// Pull the plain text out of a messages response, ignoring tool or other blocks.
export function textFromResponse(response: Anthropic.Message): string {
  const first = response.content[0];
  return first && first.type === 'text' ? first.text : '';
}
