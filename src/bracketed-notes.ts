import { removeMarkup, tokenize } from "./prose"

/** Text in square brackets on one line, without nested brackets; editorial notes are short. */
const NOTE = /\[([^[\]\n]{1,80})\]/g

/** Text in square brackets of the wikitext without the markup of links. */
const SOURCE_BRACKETS = /\[([^[\]]+)\]/g

const ENCODED_OPENING = /&(?:#91|#x5b|lbrack|lsqb);/gi
const ENCODED_CLOSING = /&(?:#93|#x5d|rbrack|rsqb);/gi

/**
 * Remove the notes in square brackets that templates print inside prose, such as "[citation needed]" or "[англ.]".
 *
 * The filter keeps a short bracketed passage if its words appear in order within a single pair of brackets in the wikitext.
 * It can also remove pronunciation guides and remarks changed by rendering.
 */
export function removeBracketedNotes(text: string, wikitext: string): string {
  let typed: string[][] | undefined
  return text.replace(NOTE, (note: string, content: string) => {
    typed ??= findTypedBrackets(wikitext)
    const words = getWords(content)
    return typed.some(source => containsInOrder(source, words)) ? note : " "
  })
}

/** Return the words of every text in brackets that the author of the article has typed. */
function findTypedBrackets(wikitext: string): string[][] {
  // Authors encode a bracket next to a link, where wikitext would take it for a part of the link.
  const source = wikitext.replace(ENCODED_OPENING, "[").replace(ENCODED_CLOSING, "]")
  return [...removeMarkup(source).matchAll(SOURCE_BRACKETS)].map(match => getWords(match[1]!))
}

function getWords(text: string): string[] {
  return tokenize(text).map(({ value }) => value)
}

/** Tell whether the source has all the words in the same order, possibly with others between them, such as the name of a template. */
function containsInOrder(source: string[], words: string[]): boolean {
  let found = 0
  for (const word of source) {
    if (word === words[found]) found++
  }
  return found === words.length
}
