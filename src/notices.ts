import { findProse, isUnspaced, parseSource, tokenize } from "./prose"

// The thresholds are heuristic; contributing/decisions/generator/notices-learned-from-repetition.md compares some of the alternatives.

/** Number of articles that must repeat a phrase for it to count as a notice. */
const MIN_ARTICLES = 5

/** Number of articles in each block of candidate counts, which limits the memory for phrases that never repeat. */
const BLOCK_SIZE = 50_000

/** Sizes in tokens that depend on whether the script separates words with spaces. */
interface Sizes {
  /** Phrase that the articles are compared by. */
  phrase: number
  /** Shortest phrase that the articles are compared by at the end of the text, where templates print the links of navigation boxes. */
  ending: number
  /** Shortest sequence that the wikitext must share with the text for its tokens to count as written in the article. */
  match: number
}

const SIZES: Sizes = { phrase: 4, ending: 3, match: 2 }
const SIZES_WITHOUT_SPACES: Sizes = { phrase: 12, ending: 4, match: 4 }

/** Fewest tokens other than numbers in a phrase, which helps preserve dates and converted units that templates print. */
const MIN_WORDS = 3

const NUMBER = /^\p{N}+$/u

/**
 * Suffix that distinguishes a short ending from an ordinary phrase of the same length in another script.
 * No token contains it.
 */
const END = "$"

/** Phrase of the rendered text that the wikitext lacks. */
interface Phrase {
  /** Tokens of the phrase with every number replaced, since notices may differ only in dates. */
  key: string
  /** Start position in the text. */
  start: number
  /** End position in the text. */
  end: number
}

/**
 * Removes the text that templates repeat in many articles, such as notices of short articles.
 *
 * The filter learns while it works: a phrase that the wikitext of the articles lacks becomes a notice in the fifth article of one block that has it, and is removed from this article and all later ones.
 * It is heuristic: notices in the first articles, rare notices, and variable parts, such as the topic of an article, may remain, and prose that a template prints in many articles is lost.
 */
export class NoticeFilter {
  #blockSize: number
  #articles = 0
  /** Number of articles in the current block for each phrase that is not a notice yet. */
  #candidates = new Map<string, number>()
  #notices = new Set<string>()

  constructor(blockSize = BLOCK_SIZE) {
    this.#blockSize = blockSize
  }

  /** Learn from the rendered text of the next article, and return the text without notices. */
  remove(text: string, wikitext: string): string {
    const phrases = findGeneratedPhrases(text, wikitext)
    this.#learn(phrases)

    let result = ""
    let position = 0
    for (const { key, start, end } of phrases) {
      if (!this.#notices.has(key)) {
        continue
      }
      // Phrases of one notice overlap.
      if (start > position) {
        result += `${text.slice(position, start)}\n`
      }
      position = end
    }
    return result + text.slice(position)
  }

  #learn(phrases: Phrase[]): void {
    if (this.#articles++ % this.#blockSize === 0) {
      this.#candidates.clear()
    }
    // An article counts once, however many times it repeats a phrase.
    for (const key of new Set(phrases.map(({ key }) => key))) {
      if (this.#notices.has(key)) {
        continue
      }
      const count = (this.#candidates.get(key) ?? 0) + 1
      if (count < MIN_ARTICLES) {
        this.#candidates.set(key, count)
      } else {
        this.#candidates.delete(key)
        this.#notices.add(key)
      }
    }
  }
}

/** Return candidate phrases in the order of the text, excluding tokens that belong to a sequence matched in the wikitext. */
function findGeneratedPhrases(text: string, wikitext: string): Phrase[] {
  const tokens = tokenize(text)
  const sizes = isUnspaced(tokens) ? SIZES_WITHOUT_SPACES : SIZES
  const prose = findProse(tokens, parseSource(wikitext).prose, sizes.match)
  const phrases: Phrase[] = []
  const addPhrase = (first: number, last: number, end = "") => {
    const values = tokens
      .slice(first, last + 1)
      .map(({ value }) => (NUMBER.test(value) ? "0" : value))
    if (values.filter(value => value !== "0").length >= MIN_WORDS) {
      const key = values.join(" ") + end
      phrases.push({ key, start: tokens[first]!.start, end: tokens[last]!.end })
    }
  }

  let length = 0
  for (let last = 0; last < tokens.length; last++) {
    length = prose.has(last) ? 0 : length + 1
    if (length >= sizes.phrase) {
      addPhrase(last - sizes.phrase + 1, last)
    }
  }
  // The longest ending goes first, so that it is removed as a whole.
  for (let size = Math.min(length, sizes.phrase - 1); size >= sizes.ending; size--) {
    addPhrase(tokens.length - size, tokens.length - 1, END)
  }
  return phrases
}
