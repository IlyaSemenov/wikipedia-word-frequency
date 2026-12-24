# Decisions

## Generator

- [Search index dumps as the source of text](decisions/generator/search-index-dumps.md): the text that Wikimedia has rendered for its search, rather than wikitext that the generator would have to parse, or rendered HTML.
- [TypeScript on Bun](decisions/generator/typescript-on-bun.md): a runtime with a built-in word segmenter, rather than Python.
- [Footnotes located by their source](decisions/generator/footnotes-located-by-source.md): fragments of `<ref>` tags matched with the rendered text, rather than names of sections or lists of unwanted words.
- [Reference sections found by their content](decisions/generator/reference-sections-found-by-content.md): lists of citations at the end of articles and the headings that they teach, rather than a fixed list of section names or counting bibliographies as text.
- [Notices learned from repetition](decisions/generator/notices-learned-from-repetition.md): phrases that many articles repeat and their wikitext lacks, rather than all text that templates print, whole sentences, or a sample of articles.
- [Trailing templates located by the end of the article body](decisions/generator/trailing-templates-located-by-body.md): the last words of the wikitext before these templates matched with the rendered text, rather than names of templates or words that they print.

## Repository

- [`master` as the default branch](decisions/repository/master-branch.md): a name that direct links to the lists contain, rather than `main`.
- [Lists published as releases](decisions/repository/lists-in-releases.md): files attached to GitHub Releases, rather than files in `results/`.
