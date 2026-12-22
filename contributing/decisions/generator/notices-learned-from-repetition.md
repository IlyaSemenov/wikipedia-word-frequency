# Notices learned from repetition

Templates print the same text in many articles: notices of short articles and disambiguation pages, captions of external links, and errors of modules.
Counted as prose, they put `help`, `short`, `longer`, and `adding` among the 40 most used words of `simplewiki`.

`src/notices.ts` compares articles by phrases of four words, or twelve characters in scripts without spaces.
It considers only phrases without any two consecutive words (four characters) that the wikitext of the article has too.
At the end of the text, three words or four characters are enough, because navigation boxes leave the labels of their links there, such as "v t e" in `enwiki`.
Such a phrase becomes a notice in the fifth article that has it, and is removed from this article and all later ones.
The five articles must be in one block of 50,000 consecutive articles of a dump file: after each block, the filter resets the counts of unconfirmed phrases, which limits the memory.

What it gives:

- It works for every wiki without a list of local templates.
- Text that bots or editors write into many articles stays, because the wikitext contains it.
  In a sample of `cebwiki`, where bots wrote most articles, the removed text was mostly errors of modules.
- The words that notices added leave the top of the list: in the full `simplewiki`, `longer` moved from rank 34 to 989 and `adding` from 37 to 3052.
- Few labels of navigation boxes remain: in samples of 5,000 articles, comparing the endings removed "v t e" from 335 articles in `enwiki`, "x t s" from 601 in `viwiki`, and "表示編集" from 1,042 in `jawiki`.
- Each file is read once and processed independently, so the order of the files does not affect the result.

What it costs:

- Prose that a template prints in many articles is lost, because nothing in the text tells it from a notice.
  In `maiwiki`, 351 articles, mostly about days of the year, lost the sentences with the number of the day and the days left in the year, 0.4% of all text.
  The filter ignores phrases with fewer than three words that are not numbers, which helps preserve dates and converted units.
- Rare notices, notices in the first four articles of every file that have them, and most variable parts, such as the topic of a short article, remain.
- It took 29% of the time of counting the first 160,000 articles of `simplewiki`, because it matches the text with the wikitext once more.

In samples of ten wikis, up to 8,000 articles each, it learned from the first half and removed from 0.4% of the text of the second half in `maiwiki` to 10% in `svwiki`, whose templates print references without `<ref>`.
No sentence of 40 characters or more (15 in Chinese characters) that the rendered text and the wikitext share verbatim was lost there; the check does not cover sentences that rendering changes.

The alternatives:

- Removing all text that the wikitext lacks needs no learning, but also drops dates, converted units, and other useful output of templates: 2-13% of the words in the samples.
- Comparing whole sentences instead of phrases is simpler, but misses sentences with a variable part, such as the topic of a short article.
- Learning from a sample before counting also cleans the first articles, but articles with the same template stand together in a dump.
  In `simplewiki`, learning from the first 20,000 articles removed 91% of the words that learning from all articles removes, 20,000 articles spread over the dump removed 94%, and learning while counting removes 97%.
- Learning from all articles before counting removes the most, but reads the dump twice and keeps every phrase in memory: 248,000 phrases in `simplewiki` rather than 64,000.
- Sharing the learned notices between files lets a file use the notices that earlier files have taught.
  But then the files must be processed one after another, or the result depends on their timing.
  In four files of about 17,000 articles each, made from `simplewiki`, separate learning removed 97.4% as many tokens as shared learning, whose blocks continued across the files; the difference in `enwiki` is unknown.
- Changing the block size has little effect on the share of removed words: with 20,000 articles the filter removes 96.5% of these words and keeps up to 34,000 phrases, and with 100,000 it removes 97.6% and keeps up to 105,000.

Revisit the choice when the [source of the text](search-index-dumps.md) changes: HTML dumps mark notices explicitly.
