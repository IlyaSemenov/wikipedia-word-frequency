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

  it("skips template notices that repeat across files", async () => {
    const page = {
      namespace: 0,
      page_type: "primary",
      language: "en",
      source_text: "A city. {{stub}}",
    }
    const text = "A city. You can help Wikipedia by adding to it."
    const articles = Array<object>(9).fill({ ...page, text })
    const paths = [
      await writeDump(directory.join("notices-1.bz2"), articles.slice(0, 4)),
      await writeDump(directory.join("notices-2.bz2"), articles.slice(4)),
    ]
    const counter = await countWords(paths)
    // The first four articles keep the notice, and the filter must remember it across files.
    expect(counter.getFrequencies(5).map(({ word }) => word)).toEqual(["a", "city"])
  })

  it("fails on a dump without articles", async () => {
    const path = await writeDump(directory.join("empty.bz2"), [{ index: { _id: 1 } }])
    await expect(countWords([path])).rejects.toThrow("no articles")
  })
})
