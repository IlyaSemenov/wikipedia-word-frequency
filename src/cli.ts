import { mkdir, rename } from "node:fs/promises"
import { availableParallelism } from "node:os"
import { dirname, join } from "node:path"
import { parseArgs } from "node:util"

import { countWords } from "./count"
import { downloadDump, findLatestDate } from "./dump"

/** Default number of files processed at the same time; each takes more than one core, counting its decompression. */
const DEFAULT_JOBS = Math.min(4, Math.max(1, Math.floor(availableParallelism() / 2)))

const USAGE = `Usage: bun run generate <wiki> [options]

  <wiki>                 Wiki to process, such as enwiki or dewiki

  --date YYYYMMDD        Date of the dump (default: the latest)
  --min-articles NUMBER  Minimum number of articles a word must appear in,
                         a positive integer (default: 3)
  --jobs NUMBER          Number of dump files to process at the same time,
                         a positive integer (default: ${DEFAULT_JOBS} on this machine)
  --output PATH          Result file (default: output/<wiki>-<date>.tsv)`

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    date: { type: "string" },
    "min-articles": { type: "string", default: "3" },
    jobs: { type: "string", default: String(DEFAULT_JOBS) },
    output: { type: "string" },
    help: { type: "boolean" },
  },
})

const wiki = positionals[0]
const minArticles = Number(values["min-articles"])
const jobs = Number(values.jobs)

if (values.help) {
  console.log(USAGE)
  process.exit()
}
if (
  positionals.length !== 1 ||
  !/^\w+$/.test(wiki!) ||
  !isPositiveInteger(minArticles) ||
  !isPositiveInteger(jobs) ||
  (values.date !== undefined && !/^\d{8}$/.test(values.date))
) {
  console.error(USAGE)
  process.exit(1)
}

await generate(wiki!)

async function generate(wiki: string): Promise<void> {
  const date = values.date ?? (await findLatestDate(wiki))
  const output = values.output ?? join("output", `${wiki}-${date}.tsv`)
  const paths = await downloadDump(wiki, date, join("dumps", `${wiki}-${date}`))

  const counter = await countWords(paths, jobs)
  const frequencies = counter.getFrequencies(minArticles)
  await mkdir(dirname(output), { recursive: true })
  const writer = Bun.file(`${output}.part`).writer()
  await writer.write("word\tcount\tarticles\n")
  for (const { word, count, articles } of frequencies) {
    await writer.write(`${word}\t${count}\t${articles}\n`)
  }
  await writer.end()
  await rename(`${output}.part`, output)
  console.error(`Saved ${frequencies.length} words from ${counter.articles} articles to ${output}`)
}

function isPositiveInteger(value: number): boolean {
  return Number.isInteger(value) && value > 0
}
