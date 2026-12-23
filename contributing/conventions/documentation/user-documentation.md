# User documentation

[README.md](../../../README.md) is the user documentation.
Its readers want a ready-made word list or a fresh one for their language, and most of them do not write TypeScript.

## Order

- Put what readers need to act first: how to run the generator, what it produces, and which lists are available.
- Put how the words are counted after that, and collapse details that few readers need with `<details>`.

## Content

- Write in plain terms: what to run and what comes out, not how it is implemented.
- Open each section with the common case and its example, and put options and edge cases after the example.
- Describe every property of a list that affects how readers can use it, such as its format, what counts as a word, and known distortions of the counts.
- State a limitation as a description, such as "Words with digits are skipped", rather than as an instruction to avoid it.
- When the lists of the latest release differ from the current output of the generator, say how.
- Do not restate what the usage text or an error message of the command tells.
