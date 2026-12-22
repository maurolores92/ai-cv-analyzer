/** Position in the page, as fractions of its width and height. */
export type Box = { left: number; top: number; width: number; height: number };

export type TextRun = { text: string; box: Box };
export type QuoteLocation = {
  page: number;
  boxes: Box[];
  /** Where the text that contains the quote begins, to place its number in the margin. */
  lineStart: number;
};

type Letter = { char: string; run: number; offset: number };

const MIN_QUOTE_LETTERS = 4;

/**
 * Finds a quote in the text of a PDF. Only letters and digits are compared, because
 * line breaks, hyphens, bullets and accents rarely survive the trip through the model.
 */
export function locateQuote(pages: TextRun[][], quote: string): QuoteLocation | null {
  const target = toLetters(quote);
  if (target.length < MIN_QUOTE_LETTERS) return null;

  for (const [index, runs] of pages.entries()) {
    const letters = runs.flatMap(({ text }, run) =>
      [...text].flatMap((source, offset) =>
        [...toLetters(source)].map((char): Letter => ({ char, run, offset })),
      ),
    );
    const start = letters
      .map(({ char }) => char)
      .join('')
      .indexOf(target);

    if (start !== -1) {
      const match = letters.slice(start, start + target.length);
      return {
        page: index + 1,
        boxes: mergeLines(getMatchedBoxes(runs, match)),
        lineStart: runs[match[0].run].box.left,
      };
    }
  }

  return null;
}

function toLetters(text: string): string {
  return text
    .normalize('NFD')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '');
}

function getMatchedBoxes(runs: TextRun[], match: Letter[]): Box[] {
  const lettersByRun = Map.groupBy(match, ({ run }) => run);

  return [...lettersByRun].map(([run, letters]) => {
    const { text, box } = runs[run];
    const characters = [...text].length;
    const first = letters[0].offset;
    const last = letters[letters.length - 1].offset + 1;

    return {
      ...box,
      left: box.left + (box.width * first) / characters,
      width: (box.width * (last - first)) / characters,
    };
  });
}

/** Joins the boxes that share a line, so that a line gets a single mark. */
function mergeLines(boxes: Box[]): Box[] {
  return boxes.reduce<Box[]>((lines, box) => {
    const previous = lines.at(-1);
    if (!previous || Math.abs(previous.top - box.top) > box.height / 2)
      return [...lines, box];

    const left = Math.min(previous.left, box.left);
    const top = Math.min(previous.top, box.top);
    const right = Math.max(previous.left + previous.width, box.left + box.width);
    const bottom = Math.max(previous.top + previous.height, box.top + box.height);
    return [
      ...lines.slice(0, -1),
      { left, top, width: right - left, height: bottom - top },
    ];
  }, []);
}
