# Speed of counting

Counting the lists of 19 languages takes about 14 hours with 3 jobs on 4 processor cores, and `enwiki` takes 3 of them.
No single stage dominates, so the changes below would shorten a recount to about 10 hours by an estimate from samples of English, Russian, and Japanese.

For a whole file of the Russian dump, `bzip2` takes more than a third of the processor time.
About half of the rest goes to the rules that compare the rendered text with the wikitext; splitting into words and counting take about a sixth of it.

## One parse for all rules

The rules for footnotes, trailing templates, and notices parse and tokenize the same wikitext separately.
A prototype that reuses the parse gave the same result in 11% less time for English and 8% for Russian.

Make this change together with the work on [remaining citations](remaining-citations.md), which touches the same code.

## Faster decompression

`lbzip2` uses a third less processor time than `bzip2`, and with two threads it is three times faster.
It would shorten the whole count by about 12%, but it is one more program for users to install.

## Checked without a gain

- Splitting the dump into lines without `node:readline` takes practically the same time.
