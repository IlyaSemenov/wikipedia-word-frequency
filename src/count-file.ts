import { removeBracketedNotes } from "./bracketed-notes"
import { readArticles } from "./dump"
import { removeFootnotes } from "./footnotes"
import { FrequencyCounter } from "./frequency"
import { NoticeFilter } from "./notices"
import { createWordSplitter, type SplitWords } from "./words"

/**
 * Count the words of all articles in one dump file.
 *
 * The result depends only on the file, so files can be processed in any order.
 */
export async function countFile(path: string): Promise<FrequencyCounter> {
  const counter = new FrequencyCounter()
  const notices = new NoticeFilter()
  let splitWords: SplitWords | undefined
  for await (const { language, text, wikitext } of readArticles(path)) {
    splitWords ??= createWordSplitter(language)
    const body = removeBracketedNotes(removeFootnotes(text, wikitext), wikitext)
    const prose = notices.remove(body, wikitext)
    counter.addArticle(splitWords(prose))
  }
  return counter
}
