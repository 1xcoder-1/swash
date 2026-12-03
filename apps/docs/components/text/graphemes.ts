const SEGMENT =
  /\p{Regional_Indicator}{1,2}|\p{Extended_Pictographic}(?:\uFE0F|\uFE0E)?(?:\p{Emoji_Modifier}|\u200D\p{Extended_Pictographic}(?:\uFE0F|\uFE0E)?)*|\P{M}\p{M}*/gu;

/**
 * Split text into user-visible characters. Emoji sequences (flags, skin tones,
 * joined families, variation selectors) and accented letters stay in one piece,
 * so effects never break a glyph in half. Same result on the server and client.
 */
export function splitGraphemes(text: string): string[] {
  const matches = text.match(SEGMENT);
  return matches && matches.length ? matches : Array.from(text);
}
