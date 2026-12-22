/** Usage of a word in a set of articles. */
export interface WordFrequency {
  word: string
  /** Number of uses in all articles. */
  count: number
  /** Number of articles that use the word. */
  articles: number
}

/** Word frequencies stored in parallel arrays for transfer between threads. */
export interface FrequencySnapshot {
  /** Number of articles processed. */
  articles: number
  words: string[]
  /** Number of uses of each word, in the order of `words`. */
  counts: Uint32Array
  /** Number of articles that use each word, in the order of `words`. */
  wordArticles: Uint32Array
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

  /** Add the contents of a counter that processed other articles. */
  addSnapshot({ articles, words, counts, wordArticles }: FrequencySnapshot): void {
    this.#articles += articles
    for (const [index, word] of words.entries()) {
      const count = counts[index]!
      const entry = this.#words.get(word)
      if (entry) {
        entry.count += count
        entry.articles += wordArticles[index]!
      } else {
        // Articles are numbered from one, so zero stands for no article of this counter.
        this.#words.set(word, { count, articles: wordArticles[index]!, lastArticle: 0 })
      }
    }
  }

  /** Copy the contents of the counter. */
  toSnapshot(): FrequencySnapshot {
    const words = [...this.#words.keys()]
    const counts = new Uint32Array(words.length)
    const wordArticles = new Uint32Array(words.length)
    let index = 0
    for (const { count, articles } of this.#words.values()) {
      counts[index] = count
      wordArticles[index] = articles
      index++
    }
    return { articles: this.#articles, words, counts, wordArticles }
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
