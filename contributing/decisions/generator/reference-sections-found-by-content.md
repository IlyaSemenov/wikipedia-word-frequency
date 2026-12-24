# Reference sections found by their content

Bibliographies and external links do not count as text of an article: they repeat the same words, such as `isbn`, `press`, and `website`, while the lists are meant to describe ordinary language.
The rendered text has no headings, and the names of these sections differ between wikis and articles.

`src/reference-sections.ts` finds the sections in the wikitext.
At the end of an article, a section has references if it has no paragraphs and most of its items are citations: they have an address, an ISBN, an ISSN, or a DOI, consist of a template, or have a title and a year.
At least one item must have an address or a number.
An item is a line of a list, or an external link or a template with an address or a number on a line of its own.

The finder also learns the headings of such sections while it reads a dump file, because many bibliographies have no numbers.
A heading identifies references when 60% of its sections have them, out of at least 50 whose content is clear.
A list of publications without numbers is not clear, since lists of works and films look the same.
The finder skips sections followed by prose even under such a heading, because they may list works by the subject of the article.

`src/citations.ts` finds the items of these sections in the rendered text by their fragments, as it finds [footnotes](footnotes-located-by-source.md).
In the wikitext, an empty template takes the place of each item, so the [filter of trailing templates](trailing-templates-located-by-body.md) removes what remains of the sections at the end.

What it gives:

- It works for every wiki without a list of local headings.
  In samples of 60,000 articles, it learned "External links", "Further reading", and "Bibliography" in `enwiki`, "Литература" and "Источники" in `ruwiki`, and "参考文献" in `jawiki`.
- In samples of 13 wikis, 3,000 to 7,000 articles each, the uses of `isbn` fell by 50% in `jawiki`, by 66-68% in `arwiki` and `frwiki`, and by 77-97% in the others.
- Paragraphs inside the sections that it finds still count as prose.

What it costs:

- Of about 407,000 sentences in the texts that it changed in these samples, 260 were lost, although the wikitext has them outside of footnotes and reference sections.
  The check does not cover sentences that rendering changes.
- A passage of fewer than ten words, or 24 characters in scripts without spaces, between two lists of citations, such as an introduction to a bibliography or links to related articles, may be lost.
  Ending a list at five words of prose kept only 20 of the 142 sentences lost in samples of five wikis, and `retrieved` in `enwiki` did not fall at all instead of falling by half.
- Bibliographies in the middle of an article remain, and so do lists of works by its subject unless they stand at the end and look like citations.
  Most of the remaining uses of `isbn` are in such sections.
- Some headings are learned by mistake: "администрация коммуны" ("administration of the commune") in `ruwiki`, whose sections consist of one template with an address.
- It adds about 5% to the time of counting.

The alternatives:

- Counting these sections as text needs no rule, but `isbn` ranked 51st in German and 129th in English.
- Finding the sections by their content alone, without learning headings, misses 26% of the sections "External links" and 43% of "Bibliography" in a sample of `enwiki`, mostly those that consist of templates or have no numbers.
- Counting every section with a heading, including lists without numbers, when learning it gives the bibliographies of `jawiki` a share of 36%, as low as that of links to related articles in `viwiki`.

Revisit the choice when the [source of the text](search-index-dumps.md) changes: rendered HTML has headings.
