import { resolve } from 'node:path'

/** Parse puzzle input: one integer container ID per line. */
export function parseInput(text: string): number[] {
  const ids: number[] = []
  text
    .trim()
    .split(/\r?\n/)
    .forEach((raw, i) => {
      const line = raw.trim()
      if (line === '') return
      const id = Number(line)
      if (!Number.isInteger(id)) {
        throw new Error(
          `Line ${i + 1}: expected an integer ID, got ${JSON.stringify(raw)}`
        )
      }
      ids.push(id)
    })
  return ids
}

/** Read and parse an input file. */
export async function loadInput(path: string): Promise<number[]> {
  return parseInput(await Bun.file(path).text())
}

function solve(ids: number[]) {
  return Object.entries(
    ids.reduce<{ [x: number]: number }>(
      (agg, x) => ({
        ...agg,
        [x]: (agg[x] || 0) + 1,
      }),
      {}
    )
  )
    .map(([id, count]) => ({ count, id: parseInt(id) }))
    .reduce(
      (agg, { id, count }) => {
        if (count > agg[0].count) {
          return [{ id, count }, agg[0], agg[1], ...agg.slice(3)]
        }

        if (count > agg[1].count) {
          return [agg[0], { id, count }, agg[1], ...agg.slice(3)]
        }

        if (count > agg[2].count) {
          return [agg[0], agg[1], { id, count }, ...agg.slice(3)]
        }

        if (count < agg[5].count) {
          return [...agg.slice(0, 3), agg[4], agg[5], { id, count }]
        }

        if (count < agg[4].count) {
          return [...agg.slice(0, 3), agg[4], { id, count }, agg[5]]
        }

        if (count < agg[3].count) {
          return [...agg.slice(0, 3), { id, count }, agg[4], agg[5]]
        }

        return agg
      },
      [
        { id: -Infinity, count: -Infinity },
        { id: -Infinity, count: -Infinity },
        { id: -Infinity, count: -Infinity },
        { id: Infinity, count: Infinity },
        { id: Infinity, count: Infinity },
        { id: Infinity, count: Infinity },
      ]
    )
}

if (import.meta.main) {
  const path = resolve(import.meta.dir, Bun.argv[2] ?? 'input.txt')
  const ids = await loadInput(path)
  console.log(`Parsed ${ids.length} IDs from ${path}`)
  console.log(solve(ids))
}
