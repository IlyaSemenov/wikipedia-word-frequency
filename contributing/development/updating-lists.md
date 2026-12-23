# Updating the lists

Generate the lists of all published languages from dumps of one date, check them, and publish them as a [release](https://github.com/IlyaSemenov/wikipedia-word-frequency/releases).

## Prerequisites

- About 150 GB of disk for the dumps of all languages, or less when each dump is deleted after its list is checked.
- 16 GB of memory with 4 jobs: `dewiki` needs 12 GB, and the other lists up to 7 GB.
- About 14 hours of counting on a server, of which `enwiki` takes 3.
- The [GitHub CLI](https://cli.github.com/) with write access to the repository.

## Generate

Choose a date for which the [dumps](https://dumps.wikimedia.org/other/cirrus_search_index/) of all languages are complete, and commit and push the code that counts them, because the tag of the release points to it.

```sh
date=20261220
for wiki in af ar ceb de en es fa fr it ja nl pl pt ru sv sw uk vi zh; do
  bun run generate ${wiki}wiki --date $date --output output/$date/${wiki}wiki.tsv || echo "${wiki}wiki failed"
done
```

To save 13–21% of the processor time, compile the generator before the loop, and run `output/generate` in it instead of `bun run generate`:

```sh
bun build --compile --aot src/cli.ts src/count-worker.ts --outfile output/generate
```

The `--aot` option of Bun 1.5 is experimental, so compare the result for a small wiki, such as `swwiki`, with that of `bun run generate` first.

Files in `output/<date>/` have no date in their names: the links to the latest release depend on it.

## Check

Download the lists of the latest release, and print the words that are new among the 1,000 most frequent ones:

```sh
gh release download --dir output/previous --pattern '*.tsv'
for file in output/$date/*.tsv; do
  echo "== $(basename $file)"
  comm -13 <(head -1001 output/previous/$(basename $file) | cut -f1 | sort) <(head -1001 $file | cut -f1 | sort) | paste -sd ' ' -
done
```

A few dozen new words are normal after a change of the rules.
Look for markup, words of templates, such as "portal", and words of citations, such as "retrieved", and find their origin in the dump before publishing.
When a common word drops, check in a sample of articles that the rule removes no prose.

## Publish

Write the notes in `notes.md`: the date of the dumps, a table with the numbers of articles and words, which the generator prints, the changes since the latest release, and the known issues.
Keep each paragraph on a single line, because GitHub shows line breaks in the notes of a release.

Create a draft, and publish it after checking it on GitHub:

```sh
gh release create $date --draft --target "$(git rev-parse HEAD)" --title $date --notes-file notes.md output/$date/*.tsv
gh release edit $date --draft=false --latest
```

Check that the links to the latest release work:

```sh
curl -sIL https://github.com/IlyaSemenov/wikipedia-word-frequency/releases/latest/download/enwiki.tsv | grep -i '^HTTP'
```

Update the date of the dumps in [README.md](../../README.md#pre-generated-word-frequency-data), and the list of languages when it changes.
