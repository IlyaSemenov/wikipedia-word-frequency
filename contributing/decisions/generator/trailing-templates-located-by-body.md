# Trailing templates located by the end of the article body

Many wikis end articles with templates that print links to portals, numbers of library catalogs, or labels of navigation boxes.
Counted as prose, they put `بوابة` ("portal") at rank 13 in `arwiki`, `portail` at 34 in `frwiki`, and `autorytatywna` ("authority") at 70 in `plwiki`.
The [filter of repeated notices](notices-learned-from-repetition.md) misses most of them, because the topics and numbers differ in every article.

`src/trailing-templates.ts` skips the templates, headings, and categories at the end of the wikitext, and looks for the last words before them in the rendered text.
It removes what follows these words, except for the part up to the last phrase of four words, or eight characters in scripts without spaces, that the rest of the wikitext contains.
If a template or changed words follow the matched words on their line, it keeps the text up to the end of the sentence, or the whole text if the sentence has no end nearby.

What it gives:

- It works for every wiki without a list of local templates.
- In samples of 2,200 articles, `بوابة` fell by 86% in `arwiki`, `portale` by 86% in `itwiki`, `portail` by 78% in `frwiki`, and `autorytatywna` by 87% in `plwiki`.

What it costs:

- Of about 176,000 sentences that the wikitext of 14 wikis contains verbatim, 74 were lost.
  The check does not cover sentences that rendering changes or that the trailing templates contain.
- Rendering changes can cause the filter to remove the end of the last sentence.
  In the same samples, 13,768 texts were shortened, and in 28 of them the last word of the last paragraph occurs right after the cut.
  In 26 cases the word came from a template.
  The other two cases involved a sentence ending in `frwiki` and image captions in `ptwiki`.
  The check does not find losses of other words.
- Links remain where their topic repeats a phrase of the article, such as "Portail de la Première Guerre mondiale", where the text lacks the last words of the wikitext, where the last sentence has no end, and where the template does not stand at the end.
  `портал` fell only by 30% in `ukwiki`.
- It took 15-24% of the time of counting samples of five wikis, because it matches the text with the wikitext once more.

The alternatives:

- Comparing the text with the name of the last template removed 98% of `portail` in `frwiki`, but nothing in `arwiki`, whose template has a name that differs from the word it prints.
- Cutting right after the matched words, even in the middle of a sentence, removes slightly more, but lost the end of the last sentence in 117 of 1,300 articles of `cebwiki`, such as "46 milimetro".
- Removing everything after the last words of the body, without looking for later prose, removes more, but lost up to 21,000 words of prose in samples of 1,500 articles where these words also occur earlier.

The filter of links to Wikidata in `src/wikidata-links.ts` stays, because the filter of trailing templates cannot find the end of some articles.
In a sample of 2,200 articles from `eswiki`, which prints such links as "Datos: Q42", `datos` ("data") occurred 1,232 times with neither filter, 354 times with the filter of trailing templates alone, 201 times with the filter of Wikidata links alone, and 200 times with both.

Revisit the choice when the [source of the text](search-index-dumps.md) changes: HTML dumps mark the output of templates explicitly.
