# Contributing to Wikipedia Word Frequency

This guide covers working on the generator; [README.md](README.md) covers using it.

## Setup

Install the tools of `mise.toml` with [mise](https://mise.jdx.dev), then the dependencies and the Git hooks:

```sh
mise install
bun install
lefthook install
```

Run a script below with `bun run <script>`.

## Scripts

- `generate`: generates a word list; `simplewiki` is a convenient wiki to try a change on.
- `test`: runs the tests.
- `types`: type-checks the sources and the tests.
- `lint`: lints and formats the code, fixing what it can; a pre-commit hook does the same for staged files.
- `lint:check`: checks the same without changing files.

## Documentation

- [Agent instructions](AGENTS.md): rules for code, documentation, and checks that every change follows.
- Conventions:
  - [Documentation](contributing/conventions/documentation.md): where to record knowledge, and how to write each kind of document.
  - [User documentation](contributing/conventions/documentation/user-documentation.md): how to write the README for users of the generator and the lists.
  - [Testing](contributing/conventions/testing.md): where to place tests, how to write them, and how to measure a change of a heuristic.
- Development:
  - [Updating the lists](contributing/development/updating-lists.md): how to generate the published lists from new dumps, check them, and release them.
- [Decisions](contributing/decisions.md): trade-offs between designs, to weigh before proposing another design.
- [Backlog](backlog.md): work to do, ideas, and questions to research.
