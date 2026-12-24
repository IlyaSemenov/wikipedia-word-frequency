/** Start of the source code of a formula in the rendered text. */
const FORMULA_START = /\{\\(?:display|text)style\b/g

/** Escaped character, which may be a brace, or a brace that opens or closes a group. */
const ESCAPE_OR_BRACE = /\\[\s\S]|[{}]/g

/** Longest formula in characters, which limits the search for the end of a damaged one. */
const MAX_FORMULA = 10_000

/**
 * Remove the source code of formulas from the rendered text of an article, such as `{\displaystyle x^{2}}`.
 *
 * The symbols of a formula, which the text has before its source code, stay.
 * A formula stays too if its closing brace is missing or further than `MAX_FORMULA` characters from its start.
 */
export function removeFormulas(text: string): string {
  let result = ""
  let position = 0
  for (const { index } of text.matchAll(FORMULA_START)) {
    // A formula may contain the start of another one.
    if (index < position) {
      continue
    }
    const length = findLength(text.slice(index, index + MAX_FORMULA))
    if (length !== undefined) {
      result += `${text.slice(position, index)} `
      position = index + length
    }
  }
  return result + text.slice(position)
}

/** Return the length of the group in braces at the start of the text. */
function findLength(text: string): number | undefined {
  let depth = 0
  for (const { 0: match, index } of text.matchAll(ESCAPE_OR_BRACE)) {
    if (match === "{") depth++
    if (match === "}") depth--
    if (depth === 0) {
      return index + 1
    }
  }
  return undefined
}
