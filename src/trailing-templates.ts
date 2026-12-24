import {
  findProse,
  isUnspaced,
  removeMarkup,
  type Source,
  type Token,
  tokenize,
  tokenizeSource,
} from "./prose"

// The limits are heuristic; contributing/decisions/generator/trailing-templates-located-by-body.md gives the measurements.

/** Longest template in characters that the function takes for a trailing one, since longer templates may contain prose. */
const MAX_TEMPLATE = 600

/** Maximum number of characters taken from the end of the article body. */
const MAX_ENDING = 1500

/** Maximum number of trailing tokens to skip when looking for a match. */
const MAX_SKIPPED = 12

/** Numbers of consecutive tokens that depend on whether the script separates words with spaces. */
interface Sizes {
  /** Phrase that identifies the end of the body. */
  ending: number
  /** Phrase that identifies prose after this end. */
  prose: number
}

const SIZES: Sizes = { ending: 3, prose: 4 }
const SIZES_WITHOUT_SPACES: Sizes = { ending: 6, prose: 8 }

/** Maximum distance in characters to search for the end of a sentence after the last protected token. */
const MAX_SENTENCE = 250

const SENTENCE_END = /[.!?؟۔।](?=\s|$)|[。！？]/u

/** Character that stands for a template in the body, whose output differs from its source. */
const TEMPLATE = "\u{FFFC}"

/**
 * Line that may stand between trailing templates and prints nothing by itself: a heading, categories, a switch such as `__NOTOC__`, or the place of footnotes.
 * A link with a leading colon, such as `[[:Category:Rivers]]`, is visible.
 */
export const SILENT_LINE =
  /^(?:=+[^=]+=+|(?:\s*\[\[(?!\s*:)[^[\]]*:[^[\]]*\]\])+|__\p{L}+__|(?:<\/?references\b[^<>]*>\s*)+)$/u

/**
 * Remove the text that the templates at the end of an article print, such as links to portals and numbers of library catalogs.
 *
 * The function finds the end of the article body in the rendered text by the last words before these templates in the wikitext, so it does not depend on the names of the templates.
 * If a template or changed words follow the matched words on their line, the text stays up to the end of the sentence.
 * It is heuristic: it keeps the text if it does not find these places, and it may remove prose that comes from the trailing templates or a short passage before them.
 */
export function removeTrailingTemplates(text: string, source: Source): string {
  const body = source.prose.slice(0, findTrailingTemplates(source.prose))
  if (body.length === source.prose.length) {
    return text
  }
  const tokens = tokenize(text)
  const sizes = isUnspaced(tokens) ? SIZES_WITHOUT_SPACES : SIZES
  const ending = findEnding(tokens, body, sizes.ending)
  if (!ending) {
    return text
  }
  // The phrase may also occur before the end of the body, so the prose after it stays.
  const prose = findProse(tokens, tokenizeSource(body), sizes.prose)
  let last = tokens.length - 1
  while (last > ending.last && !prose.has(last)) last--
  if (last === tokens.length - 1) {
    return text
  }
  const end = tokens[last]!.end
  if (ending.complete) {
    return text.slice(0, end)
  }
  const sentenceEnd = text.slice(end, end + MAX_SENTENCE).search(SENTENCE_END)
  return sentenceEnd === -1 ? text : text.slice(0, end + sentenceEnd + 1)
}

/** Return the position in the wikitext where its trailing templates start, or its length if it has none. */
function findTrailingTemplates(source: string): number {
  let position = source.length
  let end = source.length
  for (;;) {
    end = source.slice(0, end).trimEnd().length
    const lineStart = source.lastIndexOf("\n", end - 1) + 1
    if (end > 0 && SILENT_LINE.test(source.slice(lineStart, end))) {
      end = lineStart
      continue
    }
    const start = findTemplateStart(source, end)
    if (start === undefined) {
      return position
    }
    position = end = start
  }
}

/** Find the start of a template preceded on its line only by whitespace or another template. */
function findTemplateStart(source: string, end: number): number | undefined {
  if (!source.endsWith("}}", end)) {
    return undefined
  }
  let depth = 0
  for (let index = end - 1; index >= Math.max(0, end - MAX_TEMPLATE); index--) {
    if (source[index] === "}") depth++
    if (source[index] === "{") depth--
    if (depth === 0) {
      const before = source.slice(source.lastIndexOf("\n", index - 1) + 1, index).trimEnd()
      return before === "" || before.endsWith("}}") ? index : undefined
    }
  }
  return undefined
}

/** Last phrase of the body found in the text. */
interface Ending {
  /** Index of the last token of the phrase in the text. */
  last: number
  /** Whether the phrase ends its line in the body, so that no words of this line follow it in the text. */
  complete: boolean
}

/** Find the last phrase of the body that the text contains, skipping a few tokens that rendering may have changed. */
function findEnding(tokens: Token[], body: string, size: number): Ending | undefined {
  const source = removeMarkup(replaceTemplates(body.slice(-MAX_ENDING), TEMPLATE))
  const words = tokenize(source)
  for (let end = words.length; end >= size && words.length - end <= MAX_SKIPPED; end--) {
    const phrase = words.slice(end - size, end)
    for (let start = tokens.length - size; start >= 0; start--) {
      if (phrase.every(({ value }, offset) => tokens[start + offset]!.value === value)) {
        const [rest] = source.slice(phrase.at(-1)!.end).split("\n", 1)
        const continues = rest!.includes(TEMPLATE) || /[\p{L}\p{N}]/u.test(rest!)
        return { last: start + size - 1, complete: !continues }
      }
    }
  }
  return undefined
}

/** Replace every template, including nested ones, with the given text; braces without a pair stay. */
export function replaceTemplates(wikitext: string, replacement: string): string {
  const parts: string[] = []
  // Numbers of the parts where the open templates start.
  const starts: number[] = []
  let position = 0
  for (const { 0: braces, index } of wikitext.matchAll(/\{\{|\}\}/g)) {
    parts.push(wikitext.slice(position, index))
    position = index + braces.length
    if (braces === "{{") {
      starts.push(parts.length)
      parts.push(braces)
    } else if (starts.length > 0) {
      parts.length = starts.pop()!
      parts.push(replacement)
    } else {
      parts.push(braces)
    }
  }
  return parts.join("") + wikitext.slice(position)
}
