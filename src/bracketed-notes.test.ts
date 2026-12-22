import { describe, expect, it } from "bun:test"

import { removeBracketedNotes } from "./bracketed-notes"

describe("removeBracketedNotes", () => {
  it("removes a note that a template prints", () => {
    expect(
      removeBracketedNotes(
        "The town grew quickly.[citation needed ] It has a port.",
        "The town grew quickly.{{Citation needed|date=May 2020}} It has a port.",
      ),
    ).toBe("The town grew quickly.  It has a port.")
  })

  it("removes a note in a language without spaces", () => {
    expect(
      removeBracketedNotes("町は急速に発展した[要出典]。", "町は急速に発展した{{要出典}}。"),
    ).toBe("町は急速に発展した 。")
  })

  it("separates the words around a note", () => {
    expect(removeBracketedNotes("Мост[англ.]через реку", "[[Мост]]{{ref-en}}через реку")).toBe(
      "Мост через реку",
    )
  })

  describe("brackets that the author has typed", () => {
    it("keeps brackets in a quotation", () => {
      const text = "He said that they [the farmers] were rihgt [sic]."
      expect(removeBracketedNotes(text, text)).toBe(text)
    })

    it("keeps brackets with a link", () => {
      const text = "He met him [the Duke] there."
      expect(removeBracketedNotes(text, "He met him [the [[Duke of York|Duke]]] there.")).toBe(text)
    })

    it("keeps encoded brackets around a link", () => {
      const text = "They was [sic] there."
      expect(removeBracketedNotes(text, "They was &#91;[[sic]]&#93; there.")).toBe(text)
    })

    it("keeps brackets with a template inside", () => {
      const text = "He met him [the king] there."
      expect(removeBracketedNotes(text, "He met him [the {{lang|en|king}}] there.")).toBe(text)
    })

    it("requires the words to appear in order within one pair of brackets", () => {
      const text = "Text [citation needed]."
      expect(removeBracketedNotes(text, "Text{{cn}} [needed citation].")).toBe("Text  .")
      expect(removeBracketedNotes(text, "Text{{cn}} [citation] [needed].")).toBe("Text  .")
    })

    it("does not take a part of a word for the typed text", () => {
      expect(removeBracketedNotes("Text [when].", "Text{{when}} [whenever].")).toBe("Text  .")
    })
  })

  it("keeps long text in brackets", () => {
    const text = `[${"long text ".repeat(10)}]`
    expect(removeBracketedNotes(text, "{{quote}}")).toBe(text)
  })
})
