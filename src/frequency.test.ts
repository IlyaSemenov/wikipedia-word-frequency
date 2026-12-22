import { describe, expect, it } from "bun:test"

import { FrequencyCounter } from "./frequency"

describe("FrequencyCounter", () => {
  it("counts word occurrences and distinct articles, most frequent words first", () => {
    const counter = new FrequencyCounter()
    counter.addArticle(["a", "b", "b"])
    counter.addArticle(["b", "constructor"])
    expect(counter.articles).toBe(2)
    expect(counter.getFrequencies(1)).toEqual([
      { word: "b", count: 3, articles: 2 },
      { word: "a", count: 1, articles: 1 },
      { word: "constructor", count: 1, articles: 1 },
    ])
  })

  it("adds the contents of another counter", () => {
    const first = new FrequencyCounter()
    first.addArticle(["a", "b"])
    const second = new FrequencyCounter()
    second.addArticle(["b", "b"])
    second.addArticle(["b", "c"])
    first.addSnapshot(second.toSnapshot())
    first.addArticle(["c"])
    expect(first.articles).toBe(4)
    expect(first.getFrequencies(1)).toEqual([
      { word: "b", count: 4, articles: 3 },
      { word: "c", count: 2, articles: 2 },
      { word: "a", count: 1, articles: 1 },
    ])
  })

  it("skips words used in too few articles", () => {
    const counter = new FrequencyCounter()
    counter.addArticle(["a", "a", "a", "b"])
    counter.addArticle(["b"])
    expect(counter.getFrequencies(2)).toEqual([{ word: "b", count: 2, articles: 2 }])
  })
})
