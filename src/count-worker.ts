// Worker that counts the words of the dump file given as its data and sends a snapshot of the counter.

import { parentPort, workerData } from "node:worker_threads"

import { countFile } from "./count-file"

const counter = await countFile(workerData as string)
parentPort!.postMessage(counter.toSnapshot())
