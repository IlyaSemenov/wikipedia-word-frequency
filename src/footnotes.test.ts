import { describe, expect, it } from "bun:test"

import { removeFootnotes } from "./footnotes"
import { parseSource } from "./prose"

describe("removeFootnotes", () => {
  it("removes the list of footnotes at the end", () => {
    const wikitext = `Prose.<ref>{{cite web |last=Smith |title=History of the town |url=https://example.com}}</ref>`
    const text = `Prose. Smith. "History of the town". Retrieved 5 May 2020.`
    expect(removeFootnotes(text, parseSource(wikitext)).trim()).toBe("Prose.")
  })

  describe("prose next to a list", () => {
    const prose = "The town grew quickly after the railway came and its port was opened to trade."
    const footnote = "Smith, History of the town, London."

    it("keeps the text after the list", () => {
      const after = "Further reading follows here. ".repeat(20)
      const wikitext = `Prose.<ref>Smith, ''History of the town'', London</ref>`
      const text = `Prose. Smith, History of the town, London. ${after}`
      expect(removeFootnotes(text, parseSource(wikitext))).toBe(`Prose. \n. ${after}`)
    })

    it("keeps short prose after the list", () => {
      const wikitext = `One.<ref>Smith, ''History of the town'', London.</ref>\n<references />\n${prose}`
      expect(removeFootnotes(`One. ${footnote} ${prose}`, parseSource(wikitext))).toBe(
        `One. \n. ${prose}`,
      )
    })

    it("keeps prose without spaces that starts with a number", () => {
      const japanese = "2020年にこの町には新しい鉄道が開通しました。"
      const wikitext = `町。<ref>Smith, ''History of the town'', London.</ref>\n<references />\n${japanese}`
      expect(removeFootnotes(`町。 ${footnote} ${japanese}`, parseSource(wikitext))).toBe(
        `町。 \n. ${japanese}`,
      )
    })

    it("keeps the prose that mentions a cited work", () => {
      const wikitext = `He wrote History of the town.<ref>''History of the town'', London</ref>`
      const text = `He wrote History of the town. History of the town, London`
      expect(removeFootnotes(text, parseSource(wikitext)).trim()).toBe(
        "He wrote History of the town.",
      )
    })

    it("keeps the last word of prose that the footnote contains too", () => {
      const wikitext = `He moved to the city of London.<ref>London: ''History of the town''</ref>`
      const text = "He moved to the city of London. London: History of the town"
      expect(removeFootnotes(text, parseSource(wikitext)).trim()).toBe(
        "He moved to the city of London.",
      )
    })

    it.each([1, 30])("keeps prose between two lists (repeated %d times)", times => {
      const between = Array(times).fill(prose).join(" ")
      const wikitext = `One.<ref>Smith, ''History of the town'', London.</ref>\n<references />\n${between}<ref>Jones, ''Ports of the country'', Paris.</ref>\n<references />`
      const text = `One. ${footnote} ${between} Jones, Ports of the country, Paris.`
      expect(removeFootnotes(text, parseSource(wikitext)).trim()).toBe(`One. \n. ${between}`)
    })
  })

  it("ignores tags that reuse a footnote", () => {
    const wikitext = `One.<ref name="a" /> The whole next sentence.<ref name="a">Title of the source</ref>`
    const text = `One. The whole next sentence. Title of the source`
    expect(removeFootnotes(text, parseSource(wikitext)).trim()).toBe(
      "One. The whole next sentence.",
    )
  })

  it("returns the text of an article without footnotes unchanged", () => {
    expect(removeFootnotes("Prose.", parseSource("'''Prose'''."))).toBe("Prose.")
  })
})
