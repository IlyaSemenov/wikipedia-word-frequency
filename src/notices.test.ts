import { describe, expect, it } from "bun:test"

import { NoticeFilter } from "./notices"
import { parseSource } from "./prose"

/** Pass several articles with the same text and wikitext through the filter, and return the last result. */
function repeat(
  filter: NoticeFilter,
  text: string,
  articles: number,
  wikitext = "{{stub}}",
): string {
  let result = text
  for (let index = 0; index < articles; index++) {
    result = filter.remove(text, parseSource(wikitext))
  }
  return result
}

describe("NoticeFilter", () => {
  const notice = "You can help Wikipedia by adding to it."

  it("removes a notice from the fifth article that has it", () => {
    const filter = new NoticeFilter()
    expect(repeat(filter, notice, 4)).toBe(notice)
    const text = `Paris is a city. ${notice} See also London.`
    expect(filter.remove(text, parseSource("Paris is a city.\n{{stub}}\nSee also London."))).toBe(
      "Paris is a city. \n. See also London.",
    )
  })

  it("remembers learned notices across blocks", () => {
    const filter = new NoticeFilter(5)
    expect(repeat(filter, notice, 5)).toBe(".")
    expect(filter.remove(notice, parseSource("{{stub}}"))).toBe(".")
  })

  it("removes a notice that differs only in numbers", () => {
    const filter = new NoticeFilter()
    repeat(filter, "This page was last checked in 2019", 4)
    expect(filter.remove("This page was last checked in 2024", parseSource("{{checked}}"))).toBe("")
  })

  it("removes a notice in a language without spaces", () => {
    expect(repeat(new NoticeFilter(), "このページは曖昧さ回避のためのページです", 5)).toBe("")
  })

  it("removes a shorter notice at the end of the text", () => {
    const filter = new NoticeFilter()
    repeat(filter, "v t e", 4, "{{navbox}}")
    expect(
      filter.remove("Paris is a city. v t e", parseSource("Paris is a city.\n{{Paris}}")),
    ).toBe("Paris is a city. \n")
  })

  it("removes a shorter notice at the end of the text in a language without spaces", () => {
    const filter = new NoticeFilter()
    repeat(filter, "表示編集", 4, "{{Navbox}}")
    expect(
      filter.remove(
        "東京は日本の首都である。表示編集",
        parseSource("東京は日本の首都である。{{東京}}"),
      ),
    ).toBe("東京は日本の首都である。\n")
  })

  it("removes a repeated ending as a whole", () => {
    const filter = new NoticeFilter()
    repeat(filter, "表示編集表示編集", 4, "{{Navbox}}")
    expect(
      filter.remove(
        "東京は日本の首都である。表示編集表示編集",
        parseSource("東京は日本の首都である。{{東京}}"),
      ),
    ).toBe("東京は日本の首都である。\n")
  })

  it("keeps the variable part of a notice", () => {
    const filter = new NoticeFilter()
    repeat(filter, "This short article about history can be made longer.", 4)
    const text = "This short article about French cheese can be made longer."
    expect(filter.remove(text, parseSource("{{stub}}"))).toBe(" French cheese \n.")
  })

  describe("text that is not a notice", () => {
    it("keeps a phrase that the article itself contains", () => {
      const filter = new NoticeFilter()
      repeat(filter, notice, 5)
      expect(filter.remove(notice, parseSource(`The site says: "${notice}"`))).toBe(notice)
    })

    it("does not learn from articles that contain the phrase themselves", () => {
      const filter = new NoticeFilter()
      repeat(filter, notice, 5, notice)
      expect(filter.remove(notice, parseSource("{{stub}}"))).toBe(notice)
    })

    it("keeps a phrase that one article repeats many times", () => {
      const text = "Back to the top. ".repeat(10)
      expect(new NoticeFilter().remove(text, parseSource("{{top}}"))).toBe(text)
    })

    it("keeps a short phrase before the end of the text", () => {
      const filter = new NoticeFilter()
      repeat(filter, "表示編集", 5, "{{navbox}}")
      // In a text with spaces, four characters are as long as an ordinary phrase.
      const text = "表示編集 Paris is a very big city."
      expect(filter.remove(text, parseSource("{{navbox}} Paris is a very big city."))).toBe(text)
    })

    it("resets candidate counts between blocks", () => {
      const filter = new NoticeFilter(10)
      repeat(filter, notice, 4)
      repeat(filter, "Prose.", 6, "Prose.")
      expect(filter.remove(notice, parseSource("{{stub}}"))).toBe(notice)
    })

    it("keeps dates and abbreviated units in number-heavy text", () => {
      const text = "5 May 2020, 12 km (7 mi)"
      expect(repeat(new NoticeFilter(), text, 5, "{{date}}, {{convert}}")).toBe(text)
    })
  })
})
