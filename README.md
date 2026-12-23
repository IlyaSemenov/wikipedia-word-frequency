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

The [results](results) directory contains lists for these languages:

- Afrikaans
- Arabic
- Cebuano
- Chinese
- Dutch
- English
- French
- German
- Italian
- Japanese
- Persian
- Polish
- Portuguese
- Russian
- Spanish
- Swahili
- Swedish
- Ukrainian
- Vietnamese

<details>
<summary>These lists were made by an earlier version of the tool and differ from its current output</summary>

- Each line contains a word and its count, separated by a space.
- Markup fragments such as `gt`, `lt`, and `br` appear as words.
- Chinese and Japanese text is not split into words, and Arabic and Persian words may be broken at diacritics and joiners.

</details>

## How words are counted

- The [search index dumps](https://dumps.wikimedia.org/other/cirrus_search_index/) of Wikimedia contain both the rendered text and the wikitext of articles.
  Words are counted in the rendered text, which does not include tables and image captions.
- The tool compares the rendered text with the wikitext to identify and remove lists of footnotes.
  Some citations remain, which inflates the counts of words such as `retrieved` and `isbn`.
  Short passages next to a list may also be lost.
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
- Words with digits are skipped.
