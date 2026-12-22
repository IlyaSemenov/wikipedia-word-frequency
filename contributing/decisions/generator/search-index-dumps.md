# Search index dumps as the source of text

The generator needs the prose of every article, in any language, without markup.
It reads the [search index dumps](https://dumps.wikimedia.org/other/cirrus_search_index/), where a record of an article has both the text that MediaWiki rendered (`text`) and the wikitext (`source_text`).

What the dumps give:

- MediaWiki itself has expanded templates and removed markup, so the generator has no parser of wikitext to maintain.
- Tables and captions are kept apart from the prose.
- Each record has the language code of the wiki, which selects the rules of word splitting.

What they cost:

- The text has no markers around footnotes, so the generator has to [locate them](footnotes-located-by-source.md).
- Notices that templates add to articles are part of the text, so the generator has to [learn them](notices-learned-from-repetition.md).
- They are large, because each record also has the wikitext and other fields: the dump of `enwiki` takes 42 GB.

The alternatives:

- Article dumps in wikitext (`pages-articles`) with [wikiextractor](https://github.com/attardi/wikiextractor) contain no rendered footnotes and are smaller.
  But the extractor approximates the rendering: lists made with it contained `gt`, `lt`, `br`, and `colspan` among the most used words, and running it without templates drops the text that they produce.
  Version 3.1.0 found practically the same articles of `maiwiki` as the search index has, so it remains a working fallback.
- HTML dumps of Wikimedia Enterprise mark footnotes and notices explicitly, which would make their removal exact.
  But the public copies have not been updated since March 2025, and current ones require an account.

Revisit the choice when current HTML dumps become available without an account, or when Wikimedia stops publishing the search index dumps.
