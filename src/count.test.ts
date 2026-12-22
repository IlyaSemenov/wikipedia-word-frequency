import { describe, expect, it } from "bun:test"

import { countWords } from "./count"
import { useTemporaryDirectory, writeDump } from "./testing"

const directory = useTemporaryDirectory()

describe("countWords", () => {
  const page = { namespace: 0, page_type: "primary", language: "en", source_text: "" }

  it.each([1, 2, 5])("counts words across all dump files with %d jobs", async jobs => {
    const paths = [
      await writeDump(directory.join("first.bz2"), [{ ...page, text: "a word" }]),
      await writeDump(directory.join("second.bz2"), [{ ...page, text: "a line" }]),
      await writeDump(directory.join("third.bz2"), [{ ...page, text: "a line" }]),
    ]
    const counter = await countWords(paths, jobs)
    expect(counter.getFrequencies(2)).toEqual([
      { word: "a", count: 3, articles: 3 },
      { word: "line", count: 2, articles: 2 },
    ])
  })

  it.each([1, 2])(
    "learns template notices independently for each file with %d jobs",
    async jobs => {
      const text = "You can help Wikipedia by adding to it."
      const pages = Array<object>(5).fill({ ...page, text, source_text: "{{stub}}" })
      const paths = [
        await writeDump(directory.join("notices-1.bz2"), pages),
        await writeDump(directory.join("notices-2.bz2"), pages),
      ]
      const counter = await countWords(paths, jobs)
      // The first four articles of each file keep the notice.
      expect(counter.getFrequencies(1)).toContainEqual({ word: "help", count: 8, articles: 8 })
    },
  )

  it("fails when a file is damaged", async () => {
    const pages = Array.from({ length: 100 }, (_, index) => ({ ...page, text: `word ${index}` }))
    const paths = [
      await writeDump(directory.join("complete.bz2"), pages),
      await writeDump(directory.join("damaged.bz2"), pages, 50),
    ]
    await expect(countWords(paths, 2)).rejects.toThrow(/^Cannot process .*damaged\.bz2: /)
  })

  it("fails on a dump without articles", async () => {
    const path = await writeDump(directory.join("empty.bz2"), [{ index: { _id: 1 } }])
    await expect(countWords([path], 1)).rejects.toThrow("no articles")
  })
})
