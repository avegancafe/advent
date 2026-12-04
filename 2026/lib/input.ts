import { existsSync } from 'node:fs'
import { relative, resolve } from 'node:path'

/** All integers in a line, e.g. "x=-3, y=12" -> [-3, 12]. A dash between digits ("2-4") counts as a range, not a minus. */
export function ints(line: string): number[] {
  return (line.match(/(?<!\d)-?\d+/g) ?? []).map(Number)
}

/** The puzzle input with the usual ways to slice it, each computed on first use. */
export class Input {
  constructor(
    /** The input exactly as read. */
    readonly raw: string
  ) {}

  /** Every line with trailing newlines and \r removed, not trimmed (keeps leading spaces for grids). */
  get rawLines(): string[] {
    return this.raw.replace(/\s+$/, '').split(/\r?\n/)
  }

  /** Every line, trimmed. Blank lines in the middle stay as "". */
  get lines(): string[] {
    return this.rawLines.map((line) => line.trim())
  }

  /** Blank-line-separated blocks, each as its trimmed lines. */
  get blocks(): string[][] {
    return this.raw
      .trim()
      .split(/\r?\n\s*\r?\n/)
      .map((block) => block.split(/\r?\n/).map((line) => line.trim()))
  }

  /** Each line as an array of characters. Leading spaces are kept. */
  get charGrid(): string[][] {
    return this.rawLines.map((line) => [...line])
  }

  /** Each line as an array of single digits, e.g. "0123" -> [0, 1, 2, 3]. */
  get digitGrid(): number[][] {
    return this.lines.map((line) => [...line].map(Number))
  }

  /** Each line as all the integers in it, e.g. "1 22 -3" -> [1, 22, -3]. */
  get numberGrid(): number[][] {
    return this.lines.map(ints)
  }

  /** All integers in the whole input, in order. */
  get allInts(): number[] {
    return ints(this.raw)
  }
}

/**
 * Read the input for the day whose folder is `dayDir` (pass `import.meta.dir`).
 *
 *   bun run index.ts               -> input.txt next to index.ts
 *   bun run index.ts example.txt   -> that file (from where you are, or next to index.ts)
 *   bun run index.ts - < file.txt  -> stdin
 */
export async function loadInput(
  dayDir: string,
  arg: string | undefined = Bun.argv[2]
): Promise<Input> {
  if (arg === '-') return new Input(await Bun.stdin.text())

  const candidates = arg
    ? [resolve(process.cwd(), arg), resolve(dayDir, arg)]
    : [resolve(dayDir, 'input.txt')]
  const path = candidates.find((p) => existsSync(p))

  if (!path) {
    const where = relative(process.cwd(), candidates.at(-1)!) || candidates.at(-1)
    throw new Error(
      arg
        ? `Can't find ${arg} (looked for ${candidates.join(' and ')}).`
        : `No input yet at ${where}. Paste your puzzle input there, or pass a file like example.txt.`
    )
  }

  return new Input(await Bun.file(path).text())
}
