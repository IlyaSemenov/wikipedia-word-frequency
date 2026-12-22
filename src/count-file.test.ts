import { describe, expect, it } from "bun:test"

import { countFile } from "./count-file"
import { useTemporaryDirectory, writeDump } from "./testing"

const directory = useTemporaryDirectory()

describe("countFile", () => {
  it("skips footnotes and template notices", async () => {
    const page = {
      namespace: 0,
      page_type: "primary",
      language: "en",
      text: "A city. You can help Wikipedia by adding to it. History of the town",
      source_text: "A city.<ref>History of the town</ref> {{stub}}",
    }
    const path = await writeDump(directory.join("dump.bz2"), Array<object>(9).fill(page))
    const counter = await countFile(path)
    const articles = new Map(counter.getFrequencies(1).map(item => [item.word, item.articles]))
    expect(articles.get("city")).toBe(9)
    // The first four articles keep the notice.
    expect(articles.get("help")).toBe(4)
    expect(articles.has("history")).toBe(false)
  })
})
