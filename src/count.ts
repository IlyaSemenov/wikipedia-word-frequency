import { FrequencyCounter, type FrequencySnapshot } from "./frequency"
import { runWorker } from "./worker"

const COUNT_WORKER = new URL("./count-worker.ts", import.meta.url)

/**
 * Count the words of all articles in the dump files of one wiki, processing up to `jobs` files at the same time.
 *
 * The number of jobs does not affect the result.
 */
export async function countWords(paths: string[], jobs: number): Promise<FrequencyCounter> {
  const counter = new FrequencyCounter()
  const queue = paths.entries()

  async function processQueue(): Promise<void> {
    // Each job takes the next available file from the shared iterator.
    for (const [index, path] of queue) {
      console.error(`Processing ${path} (${index + 1}/${paths.length})`)
      counter.addSnapshot(await countInWorker(path))
    }
  }

  await Promise.all(Array.from({ length: Math.min(jobs, paths.length) }, processQueue))
  if (counter.articles === 0) {
    throw new Error("The dump contains no articles")
  }
  return counter
}

async function countInWorker(path: string): Promise<FrequencySnapshot> {
  try {
    return await runWorker<FrequencySnapshot>(COUNT_WORKER, path)
  } catch (error) {
    // Several files are processed at the same time, so the log does not tell which one failed.
    throw new Error(`Cannot process ${path}: ${(error as Error).message}`, { cause: error })
  }
}
