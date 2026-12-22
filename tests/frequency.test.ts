import { describe, expect, it } from "bun:test"

import { FrequencyCounter } from "../src/frequency"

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

  it("skips words used in too few articles", () => {
    const counter = new FrequencyCounter()
    counter.addArticle(["a", "a", "a", "b"])
    counter.addArticle(["b"])
    expect(counter.getFrequencies(2)).toEqual([{ word: "b", count: 2, articles: 2 }])
  })
})
