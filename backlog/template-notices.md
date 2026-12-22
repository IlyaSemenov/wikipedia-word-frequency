# Template notices

Templates add the same text to many articles, and the generator counts it as prose.
In `simplewiki`, the notice of short articles ("This short article about … can be made longer. You can help Wikipedia by adding to it.") puts `help`, `short`, `longer`, and `adding` among the 40 most used words.
The top of a sample of `enwiki` shows no such words.

Hypothesis: a notice can be recognized without knowing the wiki, because its sentences are in the rendered text of many articles but not in their wikitext.
`src/footnotes.ts` already matches the rendered text with the wikitext.

Open questions:

- How to recognize sentences with a variable part, such as the topic of the article.
- Whether to drop all text that the wikitext lacks, which would also drop converted units, dates, and other useful output of templates.
- Which wikis are affected; check wikis with many generated articles, such as `cebwiki` and `svwiki`.
