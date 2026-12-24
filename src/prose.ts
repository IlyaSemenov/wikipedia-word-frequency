// Matching of the rendered text of an article with its wikitext.

import type { ReferenceSectionFinder } from "./reference-sections"

const FOOTNOTE = /<ref(?:\s[^<>]*?)?(?<!\/)>([\s\S]*?)<\/ref\s*>/gi

/** Characters of scripts without spaces. */
const UNSPACED = String.raw`[\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}\p{sc=Thai}\p{sc=Lao}\p{sc=Khmer}\p{sc=Myanmar}]`
const STARTS_WITH_UNSPACED = new RegExp(`^${UNSPACED}`, "v")

/** Word, number, or a single character of a script without spaces. */
export const TOKEN = new RegExp(
  String.raw`${UNSPACED}\p{M}*|[[\p{L}\p{M}\p{N}]--${UNSPACED}]+`,
  "gv",
)

/** Wikitext of an article without comments, split into its prose and its citations. */
export interface Source {
  /** Wikitext outside of `<ref>` tags, with an empty template in place of every item of a reference section. */
  prose: string
  /** Tokens of the prose. */
  tokens: SourceTokens
  /** Contents of `<ref>` tags, and items of reference sections. */
  citations: string[]
}

/** Tokens of a source without markup, numbered to compare their sequences fast. */
export interface SourceTokens {
  /** Positive number of each distinct token. */
  ids: Map<string, number>
  /** Numbers of the tokens in the order of the source. */
  sequence: number[]
}

/**
 * Separate the citations of the wikitext from its prose.
 *
 * Without a finder, the items of reference sections stay in the prose.
 * Parsing takes a large part of the processing time, so parse an article once for all rules.
 */
export function parseSource(wikitext: string, finder?: ReferenceSectionFinder): Source {
  const source = wikitext.replace(/<!--[\s\S]*?-->/g, "")
  // A self-closing tag reuses a named footnote and has no content.
  const footnotes = [...source.matchAll(FOOTNOTE)].map(match => match[1]!)
  const body = source.replace(FOOTNOTE, "")
  const { prose, references } = finder?.split(body) ?? { prose: body, references: [] }
  return {
    prose,
    tokens: tokenizeSource(prose),
    citations: [...footnotes, ...references],
  }
}

/** Token of a text with its position. */
export interface Token {
  value: string
  start: number
  end: number
}

/** Tokens of the rendered text that the source contains. */
export interface Prose {
  /** Number of consecutive tokens that identify prose. */
  size: number
  /** Whether the token belongs to prose. */
  has(index: number): boolean
  /** Whether the token and the next one follow each other in prose. */
  continues(index: number): boolean
}

/** Split the text into tokens. */
export function tokenize(text: string): Token[] {
  const tokens: Token[] = []
  for (const match of text.matchAll(TOKEN)) {
    const value = match[0]
    tokens.push({ value, start: match.index, end: match.index + value.length })
  }
  return tokens
}

/** Split the source into tokens, leaving out its markup. */
export function tokenizeSource(source: string): SourceTokens {
  const ids = new Map<string, number>()
  const sequence: number[] = []
  for (const [value] of removeMarkup(source).matchAll(TOKEN)) {
    let id = ids.get(value)
    if (id === undefined) {
      id = ids.size + 1
      ids.set(value, id)
    }
    sequence.push(id)
  }
  return { ids, sequence }
}

/** Tell whether most tokens of the text are single characters of a script without spaces. */
export function isUnspaced(tokens: Token[]): boolean {
  let characters = 0
  for (const { value } of tokens) {
    if (STARTS_WITH_UNSPACED.test(value)) characters++
  }
  return characters > tokens.length / 2
}

/** Find the tokens that belong to sequences of the given size that the source has too. */
export function findProse(tokens: Token[], { ids, sequence }: SourceTokens, size: number): Prose {
  const windows = new Set<number>()
  for (let index = 0; index + size <= sequence.length; index++) {
    windows.add(hashWindow(sequence, index, size))
  }

  // Zero stands for a token that the source lacks.
  const tokenIds = tokens.map(({ value }) => ids.get(value) ?? 0)
  const members = new Uint8Array(tokens.length)
  const links = new Uint8Array(tokens.length)
  let known = 0
  for (let end = 0; end < tokenIds.length; end++) {
    known = tokenIds[end] === 0 ? 0 : known + 1
    const start = end - size + 1
    if (known >= size && windows.has(hashWindow(tokenIds, start, size))) {
      members.fill(1, start, end + 1)
      links.fill(1, start, end)
    }
  }
  return {
    size,
    has: index => members[index] === 1,
    continues: index => links[index] === 1,
  }
}

/** Return the hash of consecutive tokens; a rare collision only takes a few unrelated words for prose. */
function hashWindow(ids: number[], index: number, size: number): number {
  let high = 0
  let low = 0
  for (let offset = 0; offset < size; offset++) {
    const id = ids[index + offset]!
    high = Math.imul(high ^ id, 0x01000193)
    low = Math.imul(low + id, 0x5bd1e995) ^ (low >>> 15)
  }
  return (high >>> 11) * 0x100000000 + (low >>> 0)
}

/** Remove the markup that interrupts prose in wikitext, keeping the labels of links. */
export function removeMarkup(wikitext: string): string {
  return wikitext
    .replace(/<[^<>]*>/g, "")
    .replace(/\[\[(?:[^[\]|]*\|)?([^[\]|]*)\]\]/g, "$1")
    .replace(/\[https?:\/\/[^\s\]]+/g, "")
    .replace(/&[a-z]+;/g, " ")
    .replace(/'{2,}/g, "")
}
