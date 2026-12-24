import { removeBracketedNotes } from "./bracketed-notes"
import { removeCitations } from "./citations"
import { readArticles } from "./dump"
import { removeFormulas } from "./formulas"
import { FrequencyCounter } from "./frequency"
import { NoticeFilter } from "./notices"
import { parseSource } from "./prose"
import { ReferenceSectionFinder } from "./reference-sections"
import { removeTrailingTemplates } from "./trailing-templates"
import { removeWikidataLinks } from "./wikidata-links"
import { createWordSplitter, type SplitWords } from "./words"

/**
 * Count the words of all articles in one dump file.
 *
 * The result depends only on the file, so files can be processed in any order.
 */
export async function countFile(path: string): Promise<FrequencyCounter> {
  const counter = new FrequencyCounter()
  const finder = new ReferenceSectionFinder()
  const notices = new NoticeFilter()
  let splitWords: SplitWords | undefined
  for await (const { language, text, wikitext } of readArticles(path)) {
    splitWords ??= createWordSplitter(language)
    const source = parseSource(wikitext, finder)
    // Formulas go first, because the other rules may cut off the end of a formula.
    // The cost is that the end of an article may not be found exactly when the article ends with a formula.
    let prose = removeFormulas(text)
    prose = removeCitations(prose, source)
    prose = removeBracketedNotes(prose, wikitext)
    prose = removeTrailingTemplates(prose, source)
    prose = removeWikidataLinks(prose, wikitext)
    prose = notices.remove(prose, source)
    counter.addArticle(splitWords(prose))
  }
  return counter
}
