import { describe, expect, it } from "bun:test"

import { removeWikidataLinks } from "./wikidata-links"

const wikitext = "Es una comuna.\n{{Control de autoridades}}"

describe("removeWikidataLinks", () => {
  it("removes a link to Wikidata", () => {
    expect(removeWikidataLinks("Es una comuna. Datos: Q1636960", wikitext)).toBe("Es una comuna.  ")
  })

  it("removes the links to sister projects that follow", () => {
    expect(
      removeWikidataLinks(
        "Es una planta. Datos: Q541476 Multimedia: Litsea cubeba / Q541476 Especies: Litsea cubeba",
        wikitext,
      ),
    ).toBe("Es una planta.  ")
  })

  it("keeps long text after the links", () => {
    const rest = "La comuna tiene un puerto. ".repeat(5)
    expect(
      removeWikidataLinks(`Datos: Q1636960 Multimedia: Terroba / Q1636960 ${rest}`, wikitext),
    ).toBe(`  ${rest}`)
  })

  it("keeps an identifier that the author has typed", () => {
    const text = "El elemento de Douglas Adams: Q42"
    expect(removeWikidataLinks(text, text)).toBe(text)
  })

  it("removes a link when the wikitext contains only a longer identifier with the same prefix", () => {
    expect(
      removeWikidataLinks("Es una comuna. Datos: Q42", "Es una comuna. {{Autoridad|Q420}}"),
    ).toBe("Es una comuna.  ")
  })
})
