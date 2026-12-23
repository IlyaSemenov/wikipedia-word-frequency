# Lists published as releases

The lists of a new dump are attached to a [release](https://github.com/IlyaSemenov/wikipedia-word-frequency/releases) named after the date of the dump.
The files have the names of the wikis without the date, such as `enwiki.tsv`, so a link with `releases/latest/download/` always leads to the latest list.

What it gives:

- The repository does not grow: the lists of 19 languages take about 500 MB, and every update of files in the repository would add to the size of a clone forever.
- The notes of a release describe the lists and what changed in them.

What it costs:

- Users cannot browse the lists on GitHub without downloading them.
- A release must contain the lists of all languages, because a link to the latest release fails for a language that it lacks.

The alternative is to keep adding files to `results/`, where users can browse them and are used to finding them.
But the directory already takes 330 MB.
The files in it stay, because other sites link to them.
