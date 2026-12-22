import { readArticles } from "./dump"
import { removeFootnotes } from "./footnotes"
import { FrequencyCounter } from "./frequency"
import { NoticeFilter } from "./notices"
import { createWordSplitter, type SplitWords } from "./words"

/** Count the words of all articles in the dump files of one wiki. */
export async function countWords(paths: string[]): Promise<FrequencyCounter> {
  const counter = new FrequencyCounter()
  const notices = new NoticeFilter()
  let splitWords: SplitWords | undefined
  for (const [index, path] of paths.entries()) {
    console.error(`Processing ${path} (${index + 1}/${paths.length})`)
    for await (const { language, text, wikitext } of readArticles(path)) {
      splitWords ??= createWordSplitter(language)
      const prose = notices.remove(removeFootnotes(text, wikitext), wikitext)
      counter.addArticle(splitWords(prose))
    }
  }
  if (counter.articles === 0) {
    throw new Error("The dump contains no articles")
  }
  return counter
}
