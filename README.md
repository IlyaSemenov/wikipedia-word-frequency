# Wikipedia word frequency generator

This tool counts word frequencies in Wikipedia articles in any language.
You can [download ready-made lists](#pre-generated-word-frequency-data) or generate a fresh one.

## Usage

Install [Bun](https://bun.sh/), or run `mise install` in the repository if you use [mise](https://mise.jdx.dev/).
The `bzip2` command must be available too.

In a clone of the repository, run:

```sh
bun install
bun run generate simplewiki
```

Replace `simplewiki` with the wiki you need, such as `enwiki` for English or `dewiki` for German.

The command downloads the latest dump to `dumps/` and saves the result to `output/`.
Dumps are large: `simplewiki` takes 0.6 GB and `enwiki` takes 42 GB as of December 2026.
Running the command again for the same date reuses downloaded files.

Options:

- `--date YYYYMMDD`: use the dump for this date instead of the latest one.
- `--min-articles NUMBER`: minimum number of articles a word must appear in, a positive integer; the default is 3.
- `--jobs NUMBER`: how many dump files to process at the same time, a positive integer; the default depends on the number of processor cores and is at most 4.
  More jobs need more memory, and the result does not depend on their number.
- `--output PATH`: save the result to this file.

## Output

The result is a tab-separated file with a header, sorted by the number of uses:

- `word`: the word in lowercase.
- `count`: how many times it is used.
- `articles`: how many different articles use it.

## Pre-generated word frequency data

Ready-made lists are published as [releases](https://github.com/IlyaSemenov/wikipedia-word-frequency/releases).
Each release is named after the date of the dumps.

The latest lists are made from the dumps of December 20, 2026:

- [Afrikaans](https://github.com/IlyaSemenov/wikipedia-word-frequency/releases/latest/download/afwiki.tsv)
- [Arabic](https://github.com/IlyaSemenov/wikipedia-word-frequency/releases/latest/download/arwiki.tsv)
- [Cebuano](https://github.com/IlyaSemenov/wikipedia-word-frequency/releases/latest/download/cebwiki.tsv)
- [Chinese](https://github.com/IlyaSemenov/wikipedia-word-frequency/releases/latest/download/zhwiki.tsv)
- [Dutch](https://github.com/IlyaSemenov/wikipedia-word-frequency/releases/latest/download/nlwiki.tsv)
- [English](https://github.com/IlyaSemenov/wikipedia-word-frequency/releases/latest/download/enwiki.tsv)
- [French](https://github.com/IlyaSemenov/wikipedia-word-frequency/releases/latest/download/frwiki.tsv)
- [German](https://github.com/IlyaSemenov/wikipedia-word-frequency/releases/latest/download/dewiki.tsv)
- [Italian](https://github.com/IlyaSemenov/wikipedia-word-frequency/releases/latest/download/itwiki.tsv)
- [Japanese](https://github.com/IlyaSemenov/wikipedia-word-frequency/releases/latest/download/jawiki.tsv)
- [Persian](https://github.com/IlyaSemenov/wikipedia-word-frequency/releases/latest/download/fawiki.tsv)
- [Polish](https://github.com/IlyaSemenov/wikipedia-word-frequency/releases/latest/download/plwiki.tsv)
- [Portuguese](https://github.com/IlyaSemenov/wikipedia-word-frequency/releases/latest/download/ptwiki.tsv)
- [Russian](https://github.com/IlyaSemenov/wikipedia-word-frequency/releases/latest/download/ruwiki.tsv)
- [Spanish](https://github.com/IlyaSemenov/wikipedia-word-frequency/releases/latest/download/eswiki.tsv)
- [Swahili](https://github.com/IlyaSemenov/wikipedia-word-frequency/releases/latest/download/swwiki.tsv)
- [Swedish](https://github.com/IlyaSemenov/wikipedia-word-frequency/releases/latest/download/svwiki.tsv)
- [Ukrainian](https://github.com/IlyaSemenov/wikipedia-word-frequency/releases/latest/download/ukwiki.tsv)
- [Vietnamese](https://github.com/IlyaSemenov/wikipedia-word-frequency/releases/latest/download/viwiki.tsv)

The [results](results) directory contains old lists, made from dumps of August 2022 to April 2026; the name of each file has its date.
They stay there so that existing links to them keep working, but they are not updated.
They were made by an earlier version of the tool and have a different format and more errors.

## How words are counted

- The [search index dumps](https://dumps.wikimedia.org/other/cirrus_search_index/) of Wikimedia contain both the rendered text and the wikitext of articles.
  Words are counted in the rendered text, which does not include section headings, tables, and image captions.
- The tool compares the rendered text with the wikitext to identify and remove footnotes, bibliographies, and external links.
  Some of them remain, as do many lists of works by the subject of an article, which inflates the counts of words such as `retrieved` and `isbn`.
  Short passages next to a list may also be lost.
  The lists of December 20, 2026 still contain bibliographies and external links.
- The tool tries to skip short notes in square brackets that templates print, such as "[citation needed]".
  This can also remove pronunciation guides and occasional remarks by the author.
- The tool tries to skip the text that templates print at the end of articles, such as links to portals.
  Some of it remains, and prose in these templates or a short passage before them may be lost.
- The tool tries to skip links to Wikidata that templates print at the end of articles, such as "Datos: Q42".
  This can also remove a short passage after the links.
- The tool tries to skip notices that templates repeat in many articles, such as "You can help Wikipedia by adding to it".
  Some notices remain, and sentences that a template prints in many articles may be lost.
- Words are split by the Unicode rules for the language, including languages without spaces, such as Chinese and Japanese.
- Compounds with hyphens (`non-profit`) and words with apostrophes (`don't`) count as one word.
- Words with digits, including superscript ones (`km²`), are skipped.
- The Turkish letter `İ` becomes `i` in every language: `İzmir` counts as `izmir`.
  The lists of December 20, 2026 count such a word separately, with a second dot over `i`.
- Stress marks on the vowels of Russian, Ukrainian, and Belarusian words are removed: `алекса́ндр` counts as `александр`.
  The lists of December 20, 2026 count a word with a stress mark separately.
- The tool tries to skip the source code of formulas, such as `{\displaystyle x^{2}}`.
  Some of its commands may remain, and letters of the symbols in a formula may be counted.
  The lists of December 20, 2026 still contain words of this code, such as `displaystyle`.
