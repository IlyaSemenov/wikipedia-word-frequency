import { describe, expect, it } from "bun:test"

import { parseSource } from "./prose"
import { removeTrailingTemplates } from "./trailing-templates"

describe("removeTrailingTemplates", () => {
  it("removes the text of a template at the end of the article", () => {
    expect(
      removeTrailingTemplates(
        "Il est mort à Paris. Portail de la musique Portail de la culture russe",
        parseSource("Il est mort à [[Paris]].\n\n{{Portail|musique|culture russe}}"),
      ),
    ).toBe("Il est mort à Paris")
  })

  it("removes the text of several templates among headings and categories", () => {
    expect(
      removeTrailingTemplates(
        "Zmarła w szpitalu w Dżakarcie. Pierwsze damy Indonezji Kontrola autorytatywna (osoba): VIAF: 75272970",
        parseSource(
          "Zmarła w szpitalu w Dżakarcie.\n\n== Przypisy ==\n{{Przypisy}}\n<references />\n\n{{Pierwsze damy\n|kraj = {{Indonezja}}\n}} {{Kontrola autorytatywna}}\n\n[[Kategoria:Bohaterowie]] [[Kategoria:Zmarli]]\n",
        ),
      ),
    ).toBe("Zmarła w szpitalu w Dżakarcie")
  })

  it("removes the text of a template in a language without spaces", () => {
    expect(
      removeTrailingTemplates(
        "町は急速に発展した。日本の町に関する記事",
        parseSource("町は急速に発展した。\n{{町|日本}}"),
      ),
    ).toBe("町は急速に発展した")
  })

  it("removes the text of a template after a sentence that rendering has changed", () => {
    expect(
      removeTrailingTemplates(
        "The river is 400 km (249 mi) long. Rivers of Europe",
        parseSource("The river is {{convert|400|km}} [[length|long]].\n{{Rivers}}"),
      ),
    ).toBe("The river is 400 km (249 mi) long.")
  })

  describe("text that stays", () => {
    it("keeps a template that is a part of the text", () => {
      const text = "The village has a port. The official website of the village"
      expect(
        removeTrailingTemplates(
          text,
          parseSource("The village has a port.\n* {{Official website}}"),
        ),
      ).toBe(text)
    })

    it("keeps the output of a template at the end of the last sentence", () => {
      const text = "The river is 400 km (249 mi). Rivers of Europe"
      const sentence = "The river is 400 km (249 mi)."
      expect(
        removeTrailingTemplates(text, parseSource("The river is {{convert|400|km}}.\n{{Rivers}}")),
      ).toBe(sentence)
      expect(
        removeTrailingTemplates(
          text,
          parseSource("The river is {{nowrap|{{convert|400|km}}}}.\n{{Rivers}}"),
        ),
      ).toBe(sentence)
    })

    it("keeps a link with a leading colon between templates", () => {
      expect(
        removeTrailingTemplates(
          "He was born in London. John Smith Portal",
          parseSource(
            "He was born in London.\n{{Authority}}\n[[:en:John Smith|John Smith]]\n{{Portal}}",
          ),
        ),
      ).toBe("He was born in London. John Smith")
    })

    it("keeps the text after a changed sentence without an end", () => {
      const text = "The river is 400 km long Rivers of Europe"
      expect(
        removeTrailingTemplates(
          text,
          parseSource("The river is {{convert|400|km}} long\n{{Rivers}}"),
        ),
      ).toBe(text)
    })

    it("keeps the prose after an earlier occurrence of the last words", () => {
      expect(
        removeTrailingTemplates(
          "They lived in New York. He sold the house in 1990. United States portal",
          parseSource(
            "They lived in New York. He sold the house in 1990.\n<gallery>\nHouse.jpg|The house in New York\n</gallery>\n{{Portal|United States}}",
          ),
        ),
      ).toBe("They lived in New York. He sold the house in 1990")
    })

    it("keeps the text if the end of the article is not found", () => {
      const text = "The village has a port. Ports of Europe"
      expect(removeTrailingTemplates(text, parseSource("{{Village|port}}\n{{Ports}}"))).toBe(text)
    })

    it("keeps a long template, which may contain prose", () => {
      const prose = "The village has a port. ".repeat(30)
      const text = `A village in Europe. ${prose}`
      expect(
        removeTrailingTemplates(text, parseSource(`A village in Europe.\n{{Text|${prose}}}`)),
      ).toBe(text)
    })
  })
})
