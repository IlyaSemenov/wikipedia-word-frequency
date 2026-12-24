import { describe, expect, it } from "bun:test"

import { countFile } from "./count-file"
import { useTemporaryDirectory, writeDump } from "./testing"

const directory = useTemporaryDirectory()

describe("countFile", () => {
  it("skips footnotes, bracketed notes, and template notices", async () => {
    const page = {
      namespace: 0,
      page_type: "primary",
      language: "en",
      text: "A city.[citation needed ] You can help Wikipedia by adding to it. History of the town",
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
  })

  it("skips the text of trailing templates and links to Wikidata", async () => {
    const page = { namespace: 0, page_type: "primary", language: "en" }
    const path = await writeDump(directory.join("dump.bz2"), [
      {
        ...page,
        text: "The town has a port. Portal of Europe",
        source_text: "The town has a port.\n{{Portal}}",
      },
      { ...page, text: "A city. Data: Q42", source_text: "A city. {{Authority}}" },
    ])
    const words = (await countFile(path)).getFrequencies(1).map(item => item.word)
    expect(words.sort()).toEqual(["a", "city", "has", "port", "the", "town"])
  })

  it("skips bibliographies and external links", async () => {
    const page = { namespace: 0, page_type: "primary", language: "en" }
    const path = await writeDump(directory.join("dump.bz2"), [
      {
        ...page,
        text: "The town has a port. Smith, History of the docks, ISBN 0-691-12219-9.",
        source_text:
          "The town has a port.\n== Bibliography ==\n* Smith, ''History of the docks'', ISBN 0-691-12219-9.\n",
      },
      {
        ...page,
        // The wikitext has no fragment of the printed link.
        text: "The town has a port. Official website",
        source_text: "The town has a port.\n== External links ==\n* {{Site|https://example.com}}\n",
      },
    ])
    const words = (await countFile(path)).getFrequencies(1).map(item => item.word)
    expect(words.sort()).toEqual(["a", "has", "port", "the", "town"])
  })

  it("skips the source code of formulas", async () => {
    const page = {
      namespace: 0,
      page_type: "primary",
      language: "en",
      text: "The area is x 2 {\\displaystyle x^{2}} here. It equals 1 2 {\\displaystyle {\\frac {1}{2}}}. Portal of Europe",
      source_text:
        "The area is <math>x^2</math> here. It equals <math>\\frac{1}{2}</math>.\n{{Portal}}",
    }
    const counter = await countFile(await writeDump(directory.join("dump.bz2"), [page]))
    const words = counter.getFrequencies(1).map(item => item.word)
    expect(words.sort()).toEqual(["area", "equals", "here", "is", "it", "the", "x"])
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
