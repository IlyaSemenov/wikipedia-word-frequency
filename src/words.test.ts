import { describe, expect, it } from "bun:test"

import { createWordSplitter } from "./words"

function split(language: string, text: string): string[] {
  return [...createWordSplitter(language)(text)]
}

describe("createWordSplitter", () => {
  it("returns lowercase words without punctuation", () => {
    expect(split("en", "The quick (brown) fox, a dog.")).toEqual([
      "the",
      "quick",
      "brown",
      "fox",
      "a",
      "dog",
    ])
  })

  it("lowercases by the rules of the language", () => {
    expect(split("tr", "Isparta İzmir")).toEqual(["ısparta", "izmir"])
  })

  it("lowercases the Turkish İ without a second dot in every language", () => {
    expect(split("en", "İzmir İZMİR")).toEqual(["izmir", "izmir"])
    expect(split("de", "I\u0307zmir i\u0307zmir")).toEqual(["izmir", "izmir"])
    expect(split("lt", "İzmir")).toEqual(["izmir"])
  })

  it("keeps the dot of the Lithuanian i under another mark", () => {
    const word = "vi\u0307\u0300lnius"
    expect(split("lt", "VÌLNIUS VI\u0300LNIUS")).toEqual([word, word])
  })

  it("accepts language codes that are not valid locales", () => {
    expect(split("map-bms", "Kaca Utama")).toEqual(["kaca", "utama"])
  })

  describe("words with punctuation inside", () => {
    it("keeps apostrophes and normalizes their form", () => {
      expect(split("en", "don't don’t")).toEqual(["don't", "don't"])
    })

    it("keeps compounds with hyphens", () => {
      expect(split("en", "a non-profit, state-of-the-art")).toEqual([
        "a",
        "non-profit",
        "state-of-the-art",
      ])
    })

    it("splits words at dashes and stray hyphens", () => {
      expect(split("en", "Paris–London pre- and post-war -x a--b")).toEqual([
        "paris",
        "london",
        "pre",
        "and",
        "post-war",
        "x",
        "a",
        "b",
      ])
    })
  })

  it("skips words with digits or underscores", () => {
    expect(split("en", "in 1999 the b2b covid-19 __notoc__ 5th")).toEqual(["in", "the"])
  })

  describe("scripts", () => {
    it("keeps combining marks of Devanagari", () => {
      expect(split("hi", "हिन्दी में")).toEqual(["हिन्दी", "में"])
    })

    it("keeps diacritics of Arabic", () => {
      expect(split("ar", "وهو أيضًا")).toEqual(["وهو", "أيضًا"])
    })

    it("keeps zero-width non-joiners of Persian", () => {
      expect(split("fa", "کتاب می\u200Cخواهم")).toEqual(["کتاب", "می\u200Cخواهم"])
    })

    it("finds words of languages without spaces", () => {
      expect(split("zh", "我们是学生")).toEqual(["我们", "是", "学生"])
      expect(split("ja", "東京は日本の首都")).toEqual(["東京", "は", "日本", "の", "首都"])
    })
  })

  it("composes equivalent characters", () => {
    expect(split("fr", "e\u0301te\u0301")).toEqual(["\u00E9t\u00E9"])
    expect(split("ru", "и\u0306од")).toEqual(["йод"])
  })

  describe("stress marks", () => {
    it("removes the stress marks of Cyrillic words", () => {
      expect(split("ru", "Алекса\u0301ндр О\u0301льга")).toEqual(["александр", "ольга"])
      expect(split("uk", "Украї\u0301на")).toEqual(["україна"])
      expect(split("en", "Алекса\u0301ндр")).toEqual(["александр"])
    })

    it("removes a stress mark next to other marks", () => {
      expect(split("ru", "все\u0308\u0301 все\u0301\u0308")).toEqual(["всё", "всё"])
      expect(split("ru", "Алекса\u200E\u0301ндр")).toEqual(["александр"])
    })

    it("treats equivalent characters alike", () => {
      expect(split("ru", "Алекса\u0341ндр")).toEqual(["александр"])
      expect(split("mrj", "ӓ\u0301вӓ а\u0308\u0301вӓ")).toEqual(["ӓ\u0301вӓ", "ӓ\u0301вӓ"])
    })

    it("keeps accents that belong to Cyrillic letters", () => {
      expect(split("mk", "нок\u0301 Г\u0301орѓи")).toEqual(["ноќ", "ѓорѓи"])
      expect(split("sr", "С\u0301утра из\u0301ео")).toEqual(["с\u0301утра", "из\u0301ео"])
    })

    it("keeps accents of other scripts", () => {
      expect(split("vi", "tiếng")).toEqual(["tiếng"])
      expect(split("ln", "lɛlɔ\u0301")).toEqual(["lɛlɔ\u0301"])
    })
  })

  it("removes soft hyphens and marks of text direction", () => {
    expect(split("en", "fre\u00ADquency")).toEqual(["frequency"])
    expect(split("ar", "العربية\u200F هي\u200E")).toEqual(["العربية", "هي"])
  })

  it("splits words at zero-width spaces", () => {
    expect(split("en", "red\u200Bfox")).toEqual(["red", "fox"])
  })
})
