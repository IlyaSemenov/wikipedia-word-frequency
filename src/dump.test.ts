import { afterEach, describe, expect, it, spyOn } from "bun:test"
import { join } from "node:path"

import { type Article, downloadDump, findLatestDate, readArticles } from "./dump"
import { useTemporaryDirectory, writeDump } from "./testing"

const directory = useTemporaryDirectory()

/** Serve the responses by the end of the URL; any other URL is missing. */
function mockFetch(responses: Record<string, () => Response>) {
  const fetchMock = spyOn(globalThis, "fetch").mockImplementation(((url: string) => {
    const key = Object.keys(responses).find(end => url.endsWith(end))
    return Promise.resolve(
      key === undefined ? new Response(null, { status: 404 }) : responses[key]!(),
    )
  }) as unknown as typeof fetch)
  restoreFetch = () => fetchMock.mockRestore()
  return fetchMock
}

let restoreFetch: (() => void) | undefined

afterEach(() => {
  restoreFetch?.()
  restoreFetch = undefined
})

describe("findLatestDate", () => {
  const index = () =>
    new Response('<a href="20260101/"></a><a href="20260108/"></a><a href="20260115/"></a>')

  it("returns the latest date with a complete dump of the wiki", async () => {
    mockFetch({
      "cirrus_search_index/": index,
      "20260101/index_name%3Dtestwiki_content/_SUCCESS": () => new Response(),
      "20260108/index_name%3Dtestwiki_content/_SUCCESS": () => new Response(),
    })
    expect(await findLatestDate("testwiki")).toBe("20260108")
  })

  it("fails when the server cannot tell whether a dump is complete", async () => {
    mockFetch({
      "cirrus_search_index/": index,
      _SUCCESS: () => new Response(null, { status: 503 }),
    })
    await expect(findLatestDate("testwiki")).rejects.toThrow("HTTP 503")
  })
})

describe("downloadDump", () => {
  const listing = () =>
    new Response('<a href="testwiki-0.json.bz2"></a><a href="testwiki-1.json.bz2"></a>')
  const files = {
    "testwiki_content/": listing,
    "testwiki-0.json.bz2": () => new Response("zero", { headers: { "content-length": "4" } }),
    "testwiki-1.json.bz2": () => new Response("one", { headers: { "content-length": "3" } }),
  }
  const complete = { ...files, _SUCCESS: () => new Response() }

  it("downloads all files and reuses them later", async () => {
    const target = directory.join("complete")
    const paths = [join(target, "testwiki-0.json.bz2"), join(target, "testwiki-1.json.bz2")]
    const fetchMock = mockFetch(complete)
    expect(await downloadDump("testwiki", "20260101", target)).toEqual(paths)
    expect(await Bun.file(paths[1]!).text()).toBe("one")

    fetchMock.mockClear()
    expect(await downloadDump("testwiki", "20260101", target)).toEqual(paths)
    expect(fetchMock.mock.calls.filter(([url]) => (url as string).endsWith(".bz2"))).toEqual([])
  })

  it("fails on a dump that is not complete", async () => {
    mockFetch(files)
    await expect(
      downloadDump("testwiki", "20260101", directory.join("unfinished")),
    ).rejects.toThrow("incomplete")
  })

  it("downloads an incomplete file again on the next run", async () => {
    const target = directory.join("partial")
    mockFetch({
      ...complete,
      "testwiki-0.json.bz2": () => new Response("ze", { headers: { "content-length": "4" } }),
    })
    await expect(downloadDump("testwiki", "20260101", target)).rejects.toThrow(
      "Incomplete download",
    )

    restoreFetch?.()
    mockFetch(complete)
    const paths = await downloadDump("testwiki", "20260101", target)
    expect(await Promise.all(paths.map(path => Bun.file(path).text()))).toEqual(["zero", "one"])
  })
})

describe("readArticles", () => {
  const page = {
    namespace: 0,
    page_type: "primary",
    language: "en",
    text: "Prose",
    source_text: "'''Prose'''",
  }

  it("returns articles and skips other pages", async () => {
    const path = await writeDump(directory.join("full.bz2"), [
      { index: { _id: 1 } },
      page,
      { ...page, page_type: "redirect" },
      { ...page, namespace: 1 },
      { ...page, text: "" },
    ])
    expect(await Array.fromAsync(readArticles(path))).toEqual([
      { language: "en", text: "Prose", wikitext: "'''Prose'''" } satisfies Article,
    ])
  })

  it("fails on a truncated file", async () => {
    const path = await writeDump(directory.join("truncated.bz2"), [page], 40)
    await expect(Array.fromAsync(readArticles(path))).rejects.toThrow("Cannot decompress")
  })
})
