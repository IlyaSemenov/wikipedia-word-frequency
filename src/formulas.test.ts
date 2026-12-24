import { describe, expect, it } from "bun:test"

import { removeFormulas } from "./formulas"

describe("removeFormulas", () => {
  it("removes the source code of a formula and keeps the text around it", () => {
    expect(removeFormulas("Число x 2 {\\displaystyle x^{2}} положительно.")).toBe(
      "Число x 2   положительно.",
    )
  })

  it("removes a formula in the inline style", () => {
    expect(removeFormulas("half {\\textstyle {\\frac {1}{2}}} of it")).toBe("half   of it")
  })

  it("removes several formulas", () => {
    expect(removeFormulas("from {\\displaystyle a} to {\\displaystyle b}")).toBe("from   to  ")
  })

  it("removes a formula with escaped braces", () => {
    expect(removeFormulas("the set {\\displaystyle \\{x\\mid x>0\\}\\}} is open")).toBe(
      "the set   is open",
    )
  })

  it("removes a formula that contains another style", () => {
    expect(removeFormulas("sum {\\displaystyle a+{\\textstyle b}} here")).toBe("sum   here")
  })

  it("keeps a formula without a closing brace and removes the next one", () => {
    const damaged = `{\\displaystyle {x ${"y ".repeat(5000)}`
    expect(removeFormulas(`${damaged}{\\displaystyle z} end`)).toBe(`${damaged}  end`)
  })

  it.each([
    ["removes a formula of the maximum length", 10_000, "a   b} c"],
    ["keeps a longer formula", 10_001, undefined],
  ])("%s", (_, length, expected) => {
    const start = "{\\displaystyle "
    const text = `a ${start}${"x".repeat(length - start.length - 1)}} b} c`
    expect(removeFormulas(text)).toBe(expected ?? text)
  })

  it("keeps other text in braces", () => {
    const text = "the set {1, 2} and the command \\displaystyle"
    expect(removeFormulas(text)).toBe(text)
  })
})
