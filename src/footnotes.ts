/** Longest distance in characters between two located footnotes of one list. */
const MAX_GAP = 1500

/** Maximum distance in characters to search for trailing footnote text. */
const MAX_TAIL = 250

/** Shortest fragment of a footnote that identifies it in the rendered text. */
const MIN_FRAGMENT = 10

/** Number of consecutive tokens that identify prose. */
const PROSE_WINDOW = 5

/** Prose window size for scripts without spaces, where a token is a single character. */
const PROSE_WINDOW_WITHOUT_SPACES = 12

const FOOTNOTE = /<ref(?:\s[^<>]*?)?(?<!\/)>([\s\S]*?)<\/ref\s*>/gi

/** Characters of scripts without spaces. */
const UNSPACED = String.raw`[\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}\p{sc=Thai}\p{sc=Lao}\p{sc=Khmer}\p{sc=Myanmar}]`
const STARTS_WITH_UNSPACED = new RegExp(`^${UNSPACED}`, "v")
const TOKEN = new RegExp(String.raw`${UNSPACED}\p{M}*|[[\p{L}\p{M}\p{N}]--${UNSPACED}]+`, "gv")

/**
 * Remove the lists of footnotes from the rendered text of an article.
 *
 * The rendered text has no markers around footnotes, but it lists them together, away from the prose that cites them.
 * The function finds them by the fragments of `<ref>` tags that rendering keeps verbatim, such as titles of cited works, so it does not depend on the language of the wiki.
 * Matching token sequences outside `<ref>` tags help identify the surrounding prose, where a list ends.
 * Both searches are heuristic: some footnotes remain, and short text next to a list may be lost.
 */
export function removeFootnotes(text: string, wikitext: string): string {
  const source = wikitext.replace(/<!--[\s\S]*?-->/g, "")
  // A self-closing tag reuses a named footnote and has no content.
  const footnotes = [...source.matchAll(FOOTNOTE)].map(match => match[1]!)
  if (footnotes.length === 0) {
    return text
  }
  const tokens = tokenize(text)
  const prose = findProse(tokens, source.replace(FOOTNOTE, ""))
  const anchors = locateFootnotes(text, tokens, prose, footnotes)

  let result = ""
  let position = 0
  for (const { first, last } of findRanges(tokens, prose, anchors)) {
    result += `${text.slice(position, tokens[first]!.start)}\n`
    position = last === tokens.length - 1 ? text.length : tokens[last]!.end
  }
  return result + text.slice(position)
}

interface Token {
  value: string
  start: number
  end: number
}

/** Range of tokens, including both ends. */
interface Range {
  first: number
  last: number
}

/** Fragment of a footnote found in the rendered text. */
interface Anchor extends Range {
  /** Tokens of the footnote source. */
  words: Set<string>
}

/** Tokens of the rendered text that the wikitext contains outside of footnotes. */
interface Prose {
  /** Number of consecutive tokens that identify prose. */
  size: number
  /** Whether the token belongs to prose. */
  has(index: number): boolean
  /** Whether the token and the next one follow each other in prose. */
  continues(index: number): boolean
}

function tokenize(text: string): Token[] {
  const tokens: Token[] = []
  for (const match of text.matchAll(TOKEN)) {
    const value = match[0]
    tokens.push({ value, start: match.index, end: match.index + value.length })
  }
  return tokens
}

function findProse(tokens: Token[], source: string): Prose {
  let characters = 0
  for (const { value } of tokens) {
    if (STARTS_WITH_UNSPACED.test(value)) characters++
  }
  const size = characters > tokens.length / 2 ? PROSE_WINDOW_WITHOUT_SPACES : PROSE_WINDOW

  const ids = new Map<string, number>()
  const sourceIds: number[] = []
  for (const [value] of removeMarkup(source).matchAll(TOKEN)) {
    let id = ids.get(value)
    if (id === undefined) {
      id = ids.size + 1
      ids.set(value, id)
    }
    sourceIds.push(id)
  }
  const windows = new Set<number>()
  for (let index = 0; index + size <= sourceIds.length; index++) {
    windows.add(hashWindow(sourceIds, index, size))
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

/** Return the hash of consecutive tokens; a rare collision only keeps a few words of a footnote. */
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
function removeMarkup(wikitext: string): string {
  return wikitext
    .replace(/<[^<>]*>/g, "")
    .replace(/\[\[(?:[^[\]|]*\|)?([^[\]|]*)\]\]/g, "$1")
    .replace(/\[https?:\/\/[^\s\]]+/g, "")
    .replace(/&[a-z]+;/g, " ")
    .replace(/'{2,}/g, "")
}

/** Return the parts of a footnote that rendering may keep verbatim, the longest first. */
function splitIntoFragments(footnote: string): string[] {
  return footnote
    .replace(/https?:\/\/[^\s|\]}]+/g, "|")
    .split(/\[\[|\]\]|\{\{|\}\}|[[\]|=\n]|'{2,}|<[^>]*>|&[a-z]+;/)
    .map(fragment => fragment.trim())
    .filter(fragment => fragment.length >= MIN_FRAGMENT && /\p{L}/u.test(fragment))
    .sort((a, b) => b.length - a.length)
}

/** Return the located footnotes in the order of the text. */
function locateFootnotes(
  text: string,
  tokens: Token[],
  prose: Prose,
  footnotes: string[],
): Anchor[] {
  const anchors: Anchor[] = []
  for (const footnote of footnotes) {
    for (const fragment of splitIntoFragments(footnote)) {
      const range = locateFragment(text, tokens, prose, fragment)
      if (range) {
        anchors.push({ ...range, words: new Set(footnote.match(TOKEN)) })
        break
      }
    }
  }
  return anchors.sort((a, b) => a.first - b.first)
}

/** Return the last occurrence of the fragment that is not a mention in prose. */
function locateFragment(
  text: string,
  tokens: Token[],
  prose: Prose,
  fragment: string,
): Range | undefined {
  let start = text.lastIndexOf(fragment)
  while (start >= 0) {
    const first = findToken(tokens, start)
    const last = findToken(tokens, start + fragment.length) - 1
    // Prose may contain the fragment itself, such as a title of a cited work, but only a mention continues into the words around it.
    if (first <= last && !prose.continues(first - 1) && !prose.continues(last)) {
      return { first, last }
    }
    start = start > 0 ? text.lastIndexOf(fragment, start - 1) : -1
  }
  return undefined
}

/** Return the index of the first token that starts at the position or after it. */
function findToken(tokens: Token[], position: number): number {
  let low = 0
  let high = tokens.length
  while (low < high) {
    const middle = (low + high) >> 1
    if (tokens[middle]!.start < position) {
      low = middle + 1
    } else {
      high = middle
    }
  }
  return low
}

/** Join the located footnotes into lists. */
function findRanges(tokens: Token[], prose: Prose, anchors: Anchor[]): Range[] {
  const ranges: Range[] = []
  let previous: Anchor | undefined
  for (const anchor of anchors) {
    const range = ranges.at(-1)
    if (range && previous) {
      if (anchor.first <= range.last || isSameList(tokens, prose, range.last, anchor.first)) {
        range.last = Math.max(range.last, anchor.last)
        previous = anchor
        continue
      }
      range.last = extendForward(tokens, prose, range.last, previous.words, anchor.first)
    }
    const start = extendBackward(tokens, prose, anchor, range ? range.last + 1 : 0)
    ranges.push({ first: start, last: anchor.last })
    previous = anchor
  }
  const range = ranges.at(-1)
  if (range && previous) {
    range.last = extendForward(tokens, prose, range.last, previous.words, tokens.length)
  }
  return ranges
}

/** Determine whether two anchors belong to the same footnote list. */
function isSameList(tokens: Token[], prose: Prose, last: number, next: number): boolean {
  if (tokens[next]!.start - tokens[last]!.end > MAX_GAP) {
    return false
  }
  // Footnotes may share a short phrase with prose by chance.
  let run = 0
  for (let index = last + 1; index < next; index++) {
    run = prose.has(index) ? run + 1 : 0
    if (run >= prose.size * 2) {
      return false
    }
  }
  return true
}

/** Return the first token of the footnote, whose authors and date may precede the located fragment. */
function extendBackward(
  tokens: Token[],
  prose: Prose,
  { first, words }: Anchor,
  limit: number,
): number {
  let result = first
  while (result > limit && !prose.has(result - 1) && words.has(tokens[result - 1]!.value)) {
    result--
  }
  return result
}

/** Return the last token of the footnote, whose publisher and dates may follow the located fragment. */
function extendForward(
  tokens: Token[],
  prose: Prose,
  last: number,
  words: Set<string>,
  limit: number,
): number {
  let result = last
  for (let index = last + 1; index < limit; index++) {
    if (prose.has(index)) {
      // Rendering adds words that the footnote source lacks, such as "Retrieved".
      return index - 1
    }
    if (tokens[index]!.end - tokens[last]!.end > MAX_TAIL) {
      return result
    }
    if (words.has(tokens[index]!.value)) {
      result = index
    }
  }
  return limit - 1
}
