import { describe, expect, it } from "bun:test"

import { countWords } from "./count"
import { useTemporaryDirectory, writeDump } from "./testing"

const directory = useTemporaryDirectory()

describe("countWords", () => {
  it("counts words across all dump files", async () => {
    const page = { namespace: 0, page_type: "primary", language: "en", source_text: "" }
    const paths = [
      await writeDump(directory.join("first.bz2"), [{ ...page, text: "a word" }]),
      await writeDump(directory.join("second.bz2"), [{ ...page, text: "a line" }]),
    ]
    const counter = await countWords(paths)
    expect(counter.getFrequencies(2)).toEqual([{ word: "a", count: 2, articles: 2 }])
  })

  it("fails on a dump without articles", async () => {
    const path = await writeDump(directory.join("empty.bz2"), [{ index: { _id: 1 } }])
    await expect(countWords([path])).rejects.toThrow("no articles")
  })
})
