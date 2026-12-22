import { Worker } from "node:worker_threads"

/**
 * Run a module in a separate thread, whose memory is released when it ends, and return the first message that it sends.
 *
 * The promise rejects if the worker fails or exits before sending its first message.
 */
export function runWorker<Result>(module: URL, data: unknown): Promise<Result> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(module, { workerData: data })
    worker.once("message", resolve)
    worker.once("error", reject)
    // After a message or an error, the promise is settled and this has no effect.
    worker.once("exit", code => {
      reject(new Error(`The worker ended with code ${code} and no result`))
    })
  })
}
