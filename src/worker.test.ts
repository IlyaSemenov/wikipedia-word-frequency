import { describe, expect, it } from "bun:test"
import { pathToFileURL } from "node:url"

import { useTemporaryDirectory } from "./testing"
import { runWorker } from "./worker"

const directory = useTemporaryDirectory()

async function writeModule(name: string, code: string): Promise<URL> {
  const path = directory.join(name)
  await Bun.write(path, code)
  return pathToFileURL(path)
}

describe("runWorker", () => {
  it("returns the message of the worker", async () => {
    const module = await writeModule(
      "double.ts",
      `import { parentPort, workerData } from "node:worker_threads"
      parentPort.postMessage(workerData * 2)`,
    )
    expect(await runWorker<number>(module, 21)).toBe(42)
  })

  it("fails when the worker throws an error", async () => {
    const module = await writeModule("throw.ts", `throw new Error("No disk space")`)
    await expect(runWorker(module, undefined)).rejects.toThrow("No disk space")
  })

  it("fails when the worker ends without a message", async () => {
    const module = await writeModule("silent.ts", "")
    await expect(runWorker(module, undefined)).rejects.toThrow("no result")
  })
})
