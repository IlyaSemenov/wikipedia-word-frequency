# Footnotes located by their source

The rendered text contains lists of footnotes without any markers, and they are a large part of it: about 28% of the text in a sample of `enwiki`, where `retrieved` was among the ten most used words.
`src/citations.ts` finds the lists by the fragments of `<ref>` tags that rendering keeps verbatim, such as titles, and ends a list where the text matches the prose that remains in the wikitext without citations.

What it gives:

- It works for every wiki without a list of local names.
- In samples of five wikis it located footnotes in 93-99.8% of the articles that have them, and removed 90-96% of the uses of the local equivalent of `retrieved`.
- It loses little prose: in a sample of 1,200 articles, at most a few hundred characters of long sentences.

What it costs:

- It is a heuristic with thresholds, and the most complex part of the generator.
- It takes about as much time as splitting the text into words.
- Footnotes made by templates without `<ref>` remain outside of [reference sections](reference-sections-found-by-content.md).

The alternatives:

- Taking everything between the first and the last located footnote for one list is several times faster, but it lost at least 14 times more prose in every sample.
- Cutting the text at the heading of the section with footnotes is simple, but the rendered text has no headings, and the names of the section and of the template that prints the list differ between wikis.
- Excluding words such as `retrieved` from the result needs a list for every language, also drops their uses in prose, and leaves the names and titles of cited works in the counts.

Revisit the choice when the [source of the text](search-index-dumps.md) changes: HTML dumps mark footnotes explicitly.
