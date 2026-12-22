# Decisions

## Generator

- [Search index dumps as the source of text](decisions/generator/search-index-dumps.md): the text that Wikimedia has rendered for its search, rather than wikitext that the generator would have to parse, or rendered HTML.
- [TypeScript on Bun](decisions/generator/typescript-on-bun.md): a runtime with a built-in word segmenter, rather than Python.
- [Footnotes located by their source](decisions/generator/footnotes-located-by-source.md): fragments of `<ref>` tags matched with the rendered text, rather than names of sections or lists of unwanted words.

## Repository

- [`master` as the default branch](decisions/repository/master-branch.md): a name that direct links to the lists contain, rather than `main`.
