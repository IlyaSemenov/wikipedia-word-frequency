import {
  findProse,
  isUnspaced,
  type Prose,
  type Source,
  TOKEN,
  type Token,
  tokenize,
} from "./prose"

/** Longest distance in characters between two located citations of one list. */
const MAX_GAP = 1500

/** Maximum distance in characters to search for trailing citation text. */
const MAX_TAIL = 250

/** Shortest fragment of a citation that identifies it in the rendered text. */
const MIN_FRAGMENT = 10

/** Number of consecutive tokens that identify prose. */
const PROSE_WINDOW = 5

/** Prose window size for scripts without spaces, where a token is a single character. */
const PROSE_WINDOW_WITHOUT_SPACES = 12

/**
 * Remove the footnotes, bibliographies, and external links from the rendered text of an article.
 *
 * The rendered text has no markers around them, but it lists them together, away from the prose that cites them.
 * The function finds them by the fragments of citations that rendering keeps verbatim, such as titles of cited works, so it does not depend on the language of the wiki.
 * Matching token sequences in the rest of the wikitext help identify the surrounding prose, where a list ends.
 * Both searches are heuristic: some citations remain, and short text next to a list may be lost.
 */
export function removeCitations(text: string, source: Source): string {
  const { citations } = source
  if (citations.length === 0) {
    return text
  }
  const tokens = tokenize(text)
  const size = isUnspaced(tokens) ? PROSE_WINDOW_WITHOUT_SPACES : PROSE_WINDOW
  const prose = findProse(tokens, source.tokens, size)
  const anchors = locateCitations(text, tokens, prose, citations)

  let result = ""
  let position = 0
  for (const { first, last } of findRanges(tokens, prose, anchors)) {
    result += `${text.slice(position, tokens[first]!.start)}\n`
    position = last === tokens.length - 1 ? text.length : tokens[last]!.end
  }
  return result + text.slice(position)
}

/** Range of tokens, including both ends. */
interface Range {
  first: number
  last: number
}

/** Fragment of a citation found in the rendered text. */
interface Anchor extends Range {
  /** Tokens of the citation source. */
  words: Set<string>
}

/** Return the parts of a citation that rendering may keep verbatim, the longest first. */
function splitIntoFragments(citation: string): string[] {
  return citation
    .replace(/https?:\/\/[^\s|\]}]+/g, "|")
    .split(/\[\[|\]\]|\{\{|\}\}|[[\]|=\n]|'{2,}|<[^<>]*>|&[a-z]+;/)
    .map(fragment => fragment.trim())
    .filter(fragment => fragment.length >= MIN_FRAGMENT && /\p{L}/u.test(fragment))
    .sort((a, b) => b.length - a.length)
}

/** Return the located citations in the order of the text. */
function locateCitations(
  text: string,
  tokens: Token[],
  prose: Prose,
  citations: string[],
): Anchor[] {
  const anchors: Anchor[] = []
  for (const citation of citations) {
    for (const fragment of splitIntoFragments(citation)) {
      const range = locateFragment(text, tokens, prose, fragment)
      if (range) {
        anchors.push({ ...range, words: new Set(citation.match(TOKEN)) })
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

/** Join the located citations into lists. */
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

/** Determine whether two anchors belong to the same citation list. */
function isSameList(tokens: Token[], prose: Prose, last: number, next: number): boolean {
  if (tokens[next]!.start - tokens[last]!.end > MAX_GAP) {
    return false
  }
  // Citations may share a short phrase with prose by chance.
  let run = 0
  for (let index = last + 1; index < next; index++) {
    run = prose.has(index) ? run + 1 : 0
    if (run >= prose.size * 2) {
      return false
    }
  }
  return true
}

/** Return the first token of the citation, whose authors and date may precede the located fragment. */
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

/** Return the last token of the citation, whose publisher and dates may follow the located fragment. */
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
      // Rendering adds words that the citation source lacks, such as "Retrieved".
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
