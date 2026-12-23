/** Matches a whole [placeholder] first, so the figures inside it are left alone. */
const PLACEHOLDER_OR_FIGURE = /\[[^\]]*\]|(?<![\p{L}\d])\d+(?:[.,]\d+)*/gu;
const FIGURE = /\d+(?:[.,]\d+)*/g;

/** Replaces the figures the model added to a rewrite with a gap the person can fill in. */
export function blankInventedFigures(rewrite: string, cv: string): string {
  const known = new Set(cv.match(FIGURE));

  return rewrite.replace(PLACEHOLDER_OR_FIGURE, (match) =>
    match.startsWith('[') || known.has(match) ? match : '[X]',
  );
}
