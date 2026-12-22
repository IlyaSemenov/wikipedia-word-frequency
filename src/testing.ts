import { afterAll, beforeAll } from "bun:test"
import { mkdtemp, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"

/** Create a directory for the tests of the file and remove it after them. */
export function useTemporaryDirectory(): { join(name: string): string } {
  let path: string
  beforeAll(async () => {
    path = await mkdtemp(join(tmpdir(), "wordfreq-"))
  })
  afterAll(async () => {
    await rm(path, { recursive: true })
  })
  return { join: name => join(path, name) }
}

/** Write a compressed dump file with the pages, cut to the given number of bytes, and return its path. */
export async function writeDump(
  path: string,
  pages: object[],
  keepBytes?: number,
): Promise<string> {
  const json = pages.map(page => `${JSON.stringify(page)}\n`).join("")
  const compressed = await new Response(
    Bun.spawn(["bzip2", "-c"], { stdin: new Blob([json]) }).stdout,
  ).bytes()
  await Bun.write(path, compressed.slice(0, keepBytes))
  return path
}
