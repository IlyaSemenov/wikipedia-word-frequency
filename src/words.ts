const APOSTROPHES = /[\u2018\u2019\u02BC\uFF07]/g
const HYPHENS = /[\u2010\u2011]/g

/** Soft hyphens, word joiners, and marks of text direction, which do not separate words. */
const INVISIBLE = /[\u00AD\u061C\u200E\u200F\u202A-\u202E\u2060\u2066-\u2069\uFEFF]/g

/**
 * Stress mark on a vowel of Russian, Ukrainian, or Belarusian, as in "алекса́ндр".
 * On a consonant, an acute accent may belong to the letter, as in the Macedonian "ќ" and the Montenegrin "с́".
 */
const STRESS = /(?<=[аеёиоуыэюяєіїѣ])\u0301/giu

/**
 * Lowercase "i" with a second dot, which "İ" becomes outside of Turkish and Azerbaijani.
 * Lithuanian keeps the dot under another mark, as in "vi̇̀lnius".
 */
const DOTTED_I = /i\u0307(?!\p{M})/gu

/** Characters allowed in a word, including language-specific punctuation. */
const WORD = /^[\p{L}\p{M}\u200C-\u200D'\u05F3\u05F4\u00B7-]+$/u

const LETTER = /\p{L}/u

/** Function that splits text into lowercase words. */
export type SplitWords = (text: string) => Generator<string>

/**
 * Create a splitter that follows the word boundaries of the language, given as a MediaWiki language code.
 *
 * For language codes that `Intl` rejects, such as `map-bms`, the splitter requests the `und` locale.
 */
export function createWordSplitter(language: string): SplitWords {
  const locale = isLocale(language) ? language : "und"
  const segmenter = new Intl.Segmenter(locale, { granularity: "word" })

  return function* splitWords(text) {
    const normalized = text
      .replace(INVISIBLE, "")
      .normalize("NFC")
      .replace(STRESS, "")
      .toLocaleLowerCase(locale)
      .replace(DOTTED_I, "i")
      // Removing a mark may let the base letter combine with a remaining mark.
      .normalize("NFC")
      .replace(APOSTROPHES, "'")
      .replace(HYPHENS, "-")

    // Unicode breaks words at hyphens, so join the parts of a compound such as "non-profit".
    let compound = ""
    let joining = false
    for (const { segment, isWordLike } of segmenter.segment(normalized)) {
      if (isWordLike) {
        if (joining) {
          compound += `-${segment}`
        } else {
          if (isWord(compound)) yield compound
          compound = segment
        }
        joining = false
      } else if (segment === "-" && compound && !joining) {
        joining = true
      } else {
        if (isWord(compound)) yield compound
        compound = ""
        joining = false
      }
    }
    if (isWord(compound)) yield compound
  }
}

function isLocale(language: string): boolean {
  try {
    return Intl.getCanonicalLocales(language).length > 0
  } catch {
    return false
  }
}

function isWord(value: string): boolean {
  return value !== "" && WORD.test(value) && LETTER.test(value)
}
