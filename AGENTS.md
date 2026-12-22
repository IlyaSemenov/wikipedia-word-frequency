# Wikipedia Word Frequency Agent Guide

## Overview

A command-line generator of word frequency lists from Wikipedia dumps, and the lists that it produced.

Read [README.md](README.md) completely before changing the behavior of the generator, the format of its result, or the user documentation.

Before starting a task, find the documents that cover it in the [project documentation](CONTRIBUTING.md#documentation) and read them.

## Scope

- Treat the files in `results/` as published data: other sites link to them, so do not rename, move, or edit them.
- Treat the format of the result and the options of the command as public contracts.
- Support every language of Wikipedia: do not add a rule that works only for one language or relies on local names of templates or sections, unless the task is about that language.
- Fail with an error rather than save an incomplete or empty result.

## Design

- With every change, look for refactorings that reduce the complexity of the code it touches, such as duplicated logic or a concept spread over several modules.
  Make those that ease the change, and propose the others in the final report, listed apart from its fixes.
- Before adding a helper, search for an existing one that does the same.
- Give a domain rule a function of its own at its first use, such as which strings count as words, so that the next use finds it.
  Do not extract code that only looks alike.
- Split a module when it holds several distinct concepts that read better apart.
- Do not reshape existing code for an item of the backlog before its work starts.
- Process dumps as streams: a dump of a large wiki does not fit in memory.

## Refactoring

- When moving or splitting code, move its tests to follow it.

## Tests

- Before adding or moving a test, or changing how text is removed or split into words, read the [testing conventions](contributing/conventions/testing.md).

## Documentation

- When a change makes a statement in a document false or produces knowledge that would change what its reader decides, update the document that owns it, as the [documentation conventions](contributing/conventions/documentation.md) describe.
  Fix a false statement rather than add an explanation next to it.
- Mention a rejected alternative only as a one-clause reason or in a [decision](contributing/conventions/documentation.md#decisions).
- Before changing a design that a decision records, read the decision and update it in the same change.
- Record deferred work as a [backlog item](contributing/conventions/documentation/backlog.md); when the [backlog](backlog.md) has an item for the task, update the item in the same change.
- Add JSDoc to every exported declaration and to internal helpers whose contract, inputs, output, or failure behavior is not obvious.
- Add inline comments beside every non-obvious invariant, algorithmic choice, safety constraint, and intentionally limited behavior.
- Update nearby JSDoc and inline comments whenever the documented code changes, and remove comments that no longer apply.
- Do not narrate self-evident syntax or restate what a name already communicates.
- Use One Sentence Per Line for connected prose, including JSDoc and code comments: do not wrap a sentence across lines.
- Keep semantically connected explanations as prose paragraphs, and use lists for separate assertions.
- Link a file of another repository by a tag or a commit, never by a branch such as `main`, whose file changes.
  Link the description of a library as a whole, such as its README, without a version.

## Checks

- Run the `types` script when types or TypeScript configuration change.
- Run the `test` script when behavior changes.
- Run `bun dedupe` after changing dependencies.
- Call `bun lint` and `bun fmt` with `--no-script` in scripts and hooks: otherwise `bun lint` runs the `lint` script, which fixes files instead of checking them.
- Keep the options of `.prettierrc.json` there rather than in `bunfig.toml`: both `bun fmt` and the Prettier extension of VS Code read it.
