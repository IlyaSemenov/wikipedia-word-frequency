# Updated lists

The lists in `results/` were made by an earlier version of the generator, mostly from dumps of 2022, and contain markup fragments and broken words.
The goal is to publish lists of the same 19 languages made by the current generator.

## Trial of the largest wiki

Generate `enwiki` and record its run time and peak memory.
The full `simplewiki` (0.6 GB of dump) takes about 80 seconds and 1.3 GB of memory, which suggests about two hours for the 42 GB of `enwiki`; its memory use is unknown.
If the memory is not enough, consider dropping rare words between files or counting files in separate processes, which must share the learned notices: otherwise every process learns them anew and changes the counts.

## Generation of all lists

Generate the lists of all languages from dumps of one date, and compare the top of each list with the published one.

## Publication

Publish the lists, and update the README: the languages, the links, and the note about the earlier version.
Keep the existing files at their paths, because other sites link to them.

Open question: where to publish.

- GitHub Releases keep the repository small, and each release has a date.
- `results/` lets users browse the files on GitHub and find them where they are used to.
  But the directory already takes 330 MB, and every update adds to the size of a clone forever.

## Article counts

The result has a column with the number of articles, which users asked for in [issue 11](https://github.com/IlyaSemenov/wikipedia-word-frequency/issues/11).
Close the issue when lists with the column are published.
