# Speed of counting

Counting the lists of 19 languages takes about 14 hours with 3 jobs on 4 processor cores, and `enwiki` takes 3 of them.
For a whole file of the Russian dump, `bzip2` takes more than a third of the processor time.
About half of the rest goes to the rules that compare the rendered text with the wikitext; splitting into words and counting take about a sixth of it.

## Faster decompression

`lbzip2` uses a third less processor time than `bzip2`, and with two threads it is three times faster.
It would shorten the whole count by about 12%, but it is one more program for users to install.

## Checked without a gain

- Splitting the dump into lines without `node:readline` takes practically the same time.
