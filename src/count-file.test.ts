import { describe, expect, it } from "bun:test"

import { countFile } from "./count-file"
import { useTemporaryDirectory, writeDump } from "./testing"

const directory = useTemporaryDirectory()

describe("countFile", () => {
  it("skips footnotes, bracketed notes, links to Wikidata, and template notices", async () => {
    const page = {
      namespace: 0,
      page_type: "primary",
      language: "en",
      text: "A city.[citation needed ] You can help Wikipedia by adding to it. Data: Q42 History of the town",
      source_text: "A city.<ref>History of the town</ref>{{cn}} {{stub}}",
    }
    const path = await writeDump(directory.join("dump.bz2"), Array<object>(9).fill(page))
    const counter = await countFile(path)
    const articles = new Map(counter.getFrequencies(1).map(item => [item.word, item.articles]))
    expect(articles.get("city")).toBe(9)
    // The first four articles keep the notice.
    expect(articles.get("help")).toBe(4)
    expect(articles.has("history")).toBe(false)
    expect(articles.has("citation")).toBe(false)
    expect(articles.has("data")).toBe(false)
  })

  it("recognizes a template notice that bracketed notes interrupt", async () => {
    const pages = ["when", "who", "where", "why", "how"].map(note => ({
      namespace: 0,
      page_type: "primary",
      language: "en",
      text: `You can [${note}] help Wikipedia`,
      source_text: "{{stub}}",
    }))
    const counter = await countFile(await writeDump(directory.join("dump.bz2"), pages))
    // The fifth article confirms the notice.
    expect(counter.getFrequencies(1).find(({ word }) => word === "help")?.articles).toBe(4)
  })
})
