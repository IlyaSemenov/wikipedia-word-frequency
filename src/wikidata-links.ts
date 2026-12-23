/**
 * Label with a Wikidata identifier, such as "Datos: Q42".
 * The match extends to a title followed by the same identifier, and to the end of the text if little text remains.
 */
const LINKS = /\p{L}{1,30}: (Q[1-9]\d*)\b(?:.{1,300}? \/ \1\b)?(?:.{0,100}$)?/gsu

/**
 * Remove the links to Wikidata and sister projects that a template prints at the end of an article, such as "Datos: Q42 Multimedia: Douglas Adams / Q42".
 *
 * The identifier and the titles differ in every article, so the links do not repeat as template notices do.
 * The function keeps an identifier that the wikitext contains.
 * It can also remove a short passage after the links.
 * contributing/decisions/generator/trailing-templates-located-by-body.md compares it with the removal of trailing templates.
 */
export function removeWikidataLinks(text: string, wikitext: string): string {
  return text.replace(LINKS, (links: string, id: string) =>
    new RegExp(`\\b${id}\\b`).test(wikitext) ? links : " ",
  )
}
