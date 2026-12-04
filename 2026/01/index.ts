import { resolve } from "node:path";

/** Parse puzzle input: one integer container ID per line. */
export function parseInput(text: string): number[] {
  const ids: number[] = [];
  text
    .trim()
    .split(/\r?\n/)
    .forEach((raw, i) => {
      const line = raw.trim();
      if (line === "") return;
      const id = Number(line);
      if (!Number.isInteger(id)) {
        throw new Error(`Line ${i + 1}: expected an integer ID, got ${JSON.stringify(raw)}`);
      }
      ids.push(id);
    });
  return ids;
}

/** Read and parse an input file. */
export async function loadInput(path: string): Promise<number[]> {
  return parseInput(await Bun.file(path).text());
}

function solve(ids: number[]) {
  // TODO: part 1 — multiply together the three IDs which appear most often
}

if (import.meta.main) {
  const path = resolve(import.meta.dir, Bun.argv[2] ?? "input.txt");
  const ids = await loadInput(path);
  console.log(`Parsed ${ids.length} IDs from ${path}`);
  solve(ids);
}
