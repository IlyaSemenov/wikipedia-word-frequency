/** Usage of a word in a set of articles. */
export interface WordFrequency {
  word: string
  /** Number of uses in all articles. */
  count: number
  /** Number of articles that use the word. */
  articles: number
}

/** Tracks word occurrences and the number of articles containing each word. */
export class FrequencyCounter {
  #words = new Map<string, { count: number; articles: number; lastArticle: number }>()
  #articles = 0

  /** Number of articles processed. */
  get articles(): number {
    return this.#articles
  }

  addArticle(words: Iterable<string>): void {
    const article = ++this.#articles
    for (const word of words) {
      const entry = this.#words.get(word)
      if (!entry) {
        this.#words.set(word, { count: 1, articles: 1, lastArticle: article })
        continue
      }
      entry.count++
      if (entry.lastArticle !== article) {
        entry.articles++
        entry.lastArticle = article
      }
    }
  }

  /** Return words used in at least the given number of articles, the most used first. */
  getFrequencies(minArticles: number): WordFrequency[] {
    const result: WordFrequency[] = []
    for (const [word, { count, articles }] of this.#words) {
      if (articles >= minArticles) {
        result.push({ word, count, articles })
      }
    }
    // Break ties by article count, then by word for deterministic output.
    return result.sort(
      (a, b) => b.count - a.count || b.articles - a.articles || (a.word < b.word ? -1 : 1),
    )
  }
}
