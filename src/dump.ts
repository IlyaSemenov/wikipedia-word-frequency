import { mkdir, rename, stat } from "node:fs/promises"
import { join } from "node:path"
import { createInterface } from "node:readline"
import { Readable } from "node:stream"

const BASE_URL = "https://dumps.wikimedia.org/other/cirrus_search_index"

/** Article of a wiki as its search index stores it. */
export interface Article {
  /** MediaWiki code of the content language. */
  language: string
  /** Rendered text. */
  text: string
  /** Source of the article. */
  wikitext: string
}

/** Fields of a search index record that the generator reads; a line with metadata of a record has none of them. */
interface Page {
  namespace?: number
  page_type?: string
  language: string
  text?: string
  source_text?: string
}

/** Return the date of the latest complete dump of the wiki in the `YYYYMMDD` format. */
export async function findLatestDate(wiki: string): Promise<string> {
  const dates = await listLinks(`${BASE_URL}/`, /^(\d{8})\/$/)
  for (const date of dates.sort().reverse()) {
    if (await isComplete(wiki, date)) {
      return date
    }
  }
  throw new Error(`No dump found for ${wiki}`)
}

/**
 * Download the files of a dump into the directory and return their paths.
 *
 * Files that are already there are not downloaded again.
 */
export async function downloadDump(
  wiki: string,
  date: string,
  directory: string,
): Promise<string[]> {
  if (!(await isComplete(wiki, date))) {
    throw new Error(`The dump of ${wiki} for ${date} is missing or incomplete`)
  }
  const url = getDumpUrl(wiki, date)
  const names = await listLinks(`${url}/`, /^([\w-]+\.json\.bz2)$/)
  if (names.length === 0) {
    throw new Error(`No dump files found at ${url}/`)
  }
  await mkdir(directory, { recursive: true })
  const paths: string[] = []
  for (const [index, name] of names.sort().entries()) {
    const path = join(directory, name)
    if (!(await Bun.file(path).exists())) {
      console.error(`Downloading ${name} (${index + 1}/${names.length})`)
      await downloadFile(`${url}/${name}`, path)
    }
    paths.push(path)
  }
  return paths
}

/** Read the articles of a dump file, skipping redirects and pages of other namespaces. */
export async function* readArticles(path: string): AsyncGenerator<Article> {
  const bzip2 = Bun.spawn(["bzip2", "-dc", path], { stdout: "pipe", stderr: "inherit" })
  try {
    const lines = createInterface({
      input: Readable.fromWeb(bzip2.stdout as never),
      crlfDelay: Infinity,
    })
    for await (const line of lines) {
      const page = JSON.parse(line) as Page
      if (page.namespace === 0 && page.page_type !== "redirect" && page.text) {
        yield { language: page.language, text: page.text, wikitext: page.source_text ?? "" }
      }
    }
    // A damaged file ends the output early, so the exit code is the only sign of missing articles.
    const exitCode = await bzip2.exited
    if (exitCode !== 0) {
      throw new Error(`Cannot decompress ${path}: bzip2 exited with code ${exitCode}`)
    }
  } finally {
    bzip2.kill()
  }
}

/** Tell whether Wikimedia has published all files of the dump. */
async function isComplete(wiki: string, date: string): Promise<boolean> {
  // Wikimedia creates the marker after all files of the dump.
  const response = await fetch(`${getDumpUrl(wiki, date)}/_SUCCESS`, { method: "HEAD" })
  if (!response.ok && response.status !== 404) {
    throw new Error(`Cannot check the dump of ${wiki} for ${date}: HTTP ${response.status}`)
  }
  return response.ok
}

function getDumpUrl(wiki: string, date: string): string {
  return `${BASE_URL}/${date}/index_name%3D${wiki}_content`
}

/** Return the first group of the pattern for every matching link of a directory listing. */
async function listLinks(url: string, pattern: RegExp): Promise<string[]> {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Cannot list ${url}: HTTP ${response.status}`)
  }
  const html = await response.text()
  return [...html.matchAll(/href="([^"]+)"/g)].flatMap(
    ([, href]) => pattern.exec(decodeURIComponent(href!))?.[1] ?? [],
  )
}

async function downloadFile(url: string, path: string): Promise<void> {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Cannot download ${url}: HTTP ${response.status}`)
  }
  // Write under another name so that an interrupted download is not taken for a complete file.
  const partialPath = `${path}.part`
  await Bun.write(partialPath, response)
  const { size } = await stat(partialPath)
  const expectedSize = Number(response.headers.get("content-length"))
  if (size !== expectedSize) {
    throw new Error(`Incomplete download of ${url}: got ${size} of ${expectedSize} bytes`)
  }
  await rename(partialPath, path)
}
