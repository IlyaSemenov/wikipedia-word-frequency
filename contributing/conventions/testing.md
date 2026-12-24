# Testing

## Placing tests

- Keep the tests of a module beside its source: `foo.test.ts` tests `foo.ts`.
- Test each behavior at the lowest level that can check it: a helper directly, a module that combines helpers by its own unit tests.
- Keep a test of how several modules work together beside the module that combines them.
- Keep a helper that several test files use in `src/testing.ts`.

## Writing tests

- Do not access the network: replace `fetch` with prepared responses, and write small dump files to a temporary directory.
- Keep tests deterministic so a failure repeats on every run.
- Order the tests of a file and of each `describe` block as the chapters of a description of the contract: the main case first, then its variations, errors, and edge cases.
  Add a new test at its place in this order rather than at the end of its file or block.
- Add a `describe` block where the file gives a reason for it: several APIs or behaviors in one file, or a fixture that belongs to some cases but not all.
  Name such a block after what it covers and keep its fixtures inside it.
- Test a rule about words with real words of a language that it concerns.

## Measuring heuristics

- When changing how footnotes or other parts of the text are removed, compare the result with the previous version on samples of wikis in several scripts, such as English, German, Russian, and Japanese: unit tests do not show how often a heuristic fails.
- Measure both errors: how much unwanted text remains, such as the count of `retrieved` for footnotes or of `longer` for the notices of `simplewiki`, and how much prose is lost, such as sentences that the wikitext contains outside of `<ref>` and of the items of reference sections but the result lacks.
- The first 20 MB of a dump file, which `curl --range 0-20000000` downloads, give a sufficient sample; `bzip2 -dc` prints the complete part of a truncated file before it fails.
