import { describe, expect, it } from "bun:test"

import { ReferenceSectionFinder } from "./reference-sections"

const link = "[https://example.com Official website]\n"
const numbered = "Smith, ''Ports of Europe'', ISBN 0-691-12219-9\n"
const unnumbered = "Smith, ''History of the town'', London, 1990.\n"

/** Pass articles that end with a section with this heading and content through the finder. */
function teach(
  finder: ReferenceSectionFinder,
  heading: string,
  content: string,
  articles: number,
): void {
  for (let index = 0; index < articles; index++) {
    finder.split(`Prose.\n== ${heading} ==\n${content}`)
  }
}

describe("ReferenceSectionFinder", () => {
  it("finds external links at the end of an article", () => {
    expect(
      new ReferenceSectionFinder().split(
        `The town has a port.\n== External links ==\n* ${link}{{Portal|Europe}}\n[[Category:Towns]]\n`,
      ),
    ).toEqual({
      prose:
        "The town has a port.\n== External links ==\n{{}}\n{{Portal|Europe}}\n[[Category:Towns]]\n",
      references: [link],
    })
  })

  it("finds a bibliography where some publications have no numbers", () => {
    const template = "{{Cite book\n|title=Ports of Europe\n|isbn=978-3-402-13312-5\n}}\n"
    const japanese = "大笹吉雄『花顔の人』講談社、1991年。\n"
    expect(
      new ReferenceSectionFinder().split(
        `Prose.\n== Literatur ==\n* ${template}* ${unnumbered}* ${japanese}`,
      ),
    ).toEqual({
      prose: "Prose.\n== Literatur ==\n{{}}\n{{}}\n{{}}\n",
      references: [template, unnumbered, japanese],
    })
  })

  it.each([link, "{{Official website|https://example.com}} {{Twitter|example}}\n"])(
    "finds a citation outside of a list: %s",
    citation => {
      expect(
        new ReferenceSectionFinder().split(`Prose.\n== Links ==\n${citation}`).references,
      ).toEqual([citation])
    },
  )

  it("finds several sections among links to other articles", () => {
    const seeAlso = "=== See also ===\n* [[Port]]\n* [[Harbour|Harbours]]\n"
    expect(
      new ReferenceSectionFinder().split(
        `Prose.\n== Sources ==\n'''Books'''\n* ${numbered}${seeAlso}== Links ==\n* ${link}`,
      ),
    ).toEqual({
      prose: `Prose.\n== Sources ==\n{{}}\n{{}}\n${seeAlso}== Links ==\n{{}}\n`,
      references: ["'''Books'''\n", numbered, link],
    })
  })

  describe("learned headings", () => {
    it("finds publications without numbers under a heading of other bibliographies", () => {
      const finder = new ReferenceSectionFinder()
      const article = `Prose.\n== Literatur ==\n* ${unnumbered}`
      teach(finder, "Literatur", `* ${numbered}`, 49)
      expect(finder.split(article).references).toEqual([])
      teach(finder, "Literatur", `* ${numbered}`, 1)
      expect(finder.split(article).references).toEqual([unnumbered])
    })

    it("keeps the paragraphs of a section with references", () => {
      const finder = new ReferenceSectionFinder()
      teach(finder, "Literatur", `* ${numbered}`, 50)
      expect(
        finder.split(`Prose.\n== Literatur ==\nThe town is well studied.\n* ${numbered}`),
      ).toEqual({
        prose: "Prose.\n== Literatur ==\nThe town is well studied.\n{{}}\n",
        references: [numbered],
      })
    })

    it("does not count publications without numbers as other content", () => {
      const finder = new ReferenceSectionFinder()
      teach(finder, "Literatur", `* ${unnumbered}`, 100)
      teach(finder, "Literatur", `* ${numbered}`, 50)
      const article = `Prose.\n== Literatur ==\n* ${unnumbered}`
      expect(finder.split(article).references).toEqual([unnumbered])
    })

    it("ignores a heading whose sections often have other content", () => {
      const finder = new ReferenceSectionFinder()
      teach(finder, "Notes", "The town is well studied.\n", 40)
      teach(finder, "Notes", `* ${numbered}`, 50)
      expect(finder.split(`Prose.\n== Notes ==\n* ${unnumbered}`).references).toEqual([])
    })

    it.each(["Death", "Notes"])("keeps a list of works before prose in the section %s", heading => {
      const finder = new ReferenceSectionFinder()
      teach(finder, "Publications", `* ${numbered}`, 50)
      teach(finder, "Notes", `* ${numbered}`, 50)
      const article = `== Publications ==\n* ${numbered}== ${heading} ==\nHe died in London.\n`
      expect(finder.split(article).references).toEqual([])
    })
  })

  describe("text that stays", () => {
    it.each([
      ["a list with an address in one of its items", `* A port\n* A bridge\n* ${link}`],
      ["a list of works without numbers", `* ${unnumbered}`],
      ["a list next to a paragraph", `The town has a website.\n* ${link}`],
      [
        "a paragraph that starts with a link to an article and mentions an address",
        "[[London]] traded with the town, according to [https://example.com local records].\n",
      ],
      [
        "a paragraph that starts with an address",
        "[https://example.com London] traded with the town for a century.\n",
      ],
      [
        "a paragraph between templates",
        "{{flag|England}} traded with [https://example.com the town] for a century.{{cn}}\n",
      ],
    ])("keeps %s", (_, content) => {
      const article = `Prose.\n== Town ==\n${content}`
      expect(new ReferenceSectionFinder().split(article)).toEqual({
        prose: article,
        references: [],
      })
    })

    it("keeps a list of citations that prose follows", () => {
      const article = `Prose.\n== Works ==\n* ${numbered}== Death ==\nHe died in London.\n`
      expect(new ReferenceSectionFinder().split(article).references).toEqual([])
    })

    it("keeps a list of citations before the first heading", () => {
      expect(new ReferenceSectionFinder().split(`* ${link}`).references).toEqual([])
    })
  })
})
