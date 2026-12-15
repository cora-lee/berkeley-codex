/**
 * The opening of a longer text: its first `maxSentences` sentences. Used to keep sourced summaries short on screen.
 * Splits on ". ", "! " or "? " followed by a capital, so abbreviations like "Q. lobata" or "ca. 600" stay whole.
 */
export function briefText(text: string, maxSentences = 2): string {
  const sentences = text.trim().split(/(?<=[.!?])\s+(?=[A-Z])/);
  return sentences.slice(0, maxSentences).join(' ');
}
