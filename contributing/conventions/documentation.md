# Documentation

## What to document

- Before adding text, ask what the reader would do differently after reading it.
- Update a document when its content becomes false or when new knowledge would change what its reader decides; a code change alone needs no record.
- Describe the current behavior without the history of its changes.
- Remove the description of a removed capability together with its instructions.
- Pay attention to exceptions, non-obvious boundaries, and how a contract is enforced.
- Record only the settings of libraries and tools that differ from their defaults.

## Choosing a document

- Express a local invariant in code and tests.
- Explain the non-obvious purpose and limits of a declaration in its JSDoc, and an algorithmic choice or a dependency between parameters in a comment beside its code.
- Move knowledge into the project documentation when readers need to find it by task, apply it across several files, or keep it at a module boundary.
- Give each rule or fact one owning document; when several documents answer one question, gather the answer in one of them and link it from the others.

### User documentation

- [Write user documentation](documentation/user-documentation.md) when users of the generator or of the word lists need to know what they can do and how.
- Keep information intended only for contributors out of user documentation.

### Architecture

- [Describe the architecture](documentation/architecture.md) in `contributing/architecture.md` when a reader needs to understand how the generator or a part of it works and what to preserve when changing it.

### Decisions

- Explain the reason for a design or a rule in one clause next to its description.
- [Record a decision](documentation/decisions.md) when an alternative has a real advantage that the chosen design gives up, such as in speed, size, or accuracy, or looks better than it is and would be proposed again.
  This includes implementation choices, such as how a function tells footnotes from prose.

### Conventions

- Record a convention in `contributing/conventions/` when developers could make different choices in a recurring situation and the project needs one rule; write it down with the first change that needs it.
- State the situation of the choice, what to do, and when an exception is justified.
- Give implementation details only as far as they help apply the rule, and leave the rest to the architecture.
- Write a convention as a list, and keep closely related instructions in one item so that readers find and apply them together.

### Development

- Describe a recurring operation that the scripts in [CONTRIBUTING.md](../../CONTRIBUTING.md#scripts) do not cover, such as running benchmarks, in `contributing/development/<task>.md`.
- State its prerequisites, actions, and expected result, and how to choose the next step based on the observed behavior.
- Write an action as a CLI command rather than as steps in a web interface when the service has a suitable CLI, such as `gh` for GitHub: an agent can run a command itself.

### Backlog

- Describe a limitation of the current implementation where it affects what its reader does.
- Track work to return to, such as an idea, a question to research, removing a limitation, or a plan, as an [item of the backlog](documentation/backlog.md).

### Agent instructions

- Put instructions for agents in `AGENTS.md`, and in the file of a specific agent, such as `CLAUDE.md`, only a reference to it and the rules specific to that agent.
- Keep in `AGENTS.md` only rules that most changes need, and move the rules of one topic to its document.
- Link a document from `AGENTS.md` where a concrete instruction needs it, rather than listing documents.
- Do not catalog files or restate information evident from their names and locations.

### Other kinds of knowledge

- When the project accumulates a recurring kind of knowledge that none of the kinds above fits, with its own readers and writing rules, such as research into how other libraries handle a scenario, give it an overview `contributing/<kind>.md`, put its writing rules in `contributing/conventions/documentation/<kind>.md`, and add a section before this one that tells when to record knowledge of that kind and links its writing rules.

## Navigation

- Add a new document to the nearest overview, and a new topic in `contributing/` to the [documentation catalog](../../CONTRIBUTING.md#documentation).
- Keep every document for contributors reachable by links from the catalog; user documentation has its own navigation.
- When moving knowledge between documents, keep its content, and resolve the contradictions that the move reveals.
- Update every link to a document when moving or removing it, including links from user documentation, code comments, and scripts that check links.
- Describe a link so that the reader sees when to open the document.

### Topics and their parts

- Start a topic as one file `<topic>.md`.
- When a part of the topic is convenient to study and change on its own, move it to `<topic>/<part>.md`, and keep in the original file the overall model, the shared rules, and links to its direct parts.
  Put the links to the parts in the last section of the original file, after the shared content that the parts build on, and name the section after what the parts are, such as Built-in drivers.
  Apply this at any depth.
- Move out even a short instruction when only a separate task needs it.
- Let independent topics share a directory without an overview of their own, and list them in the nearest common overview, as the catalog lists `contributing/conventions/`.

### Links and assets

- Put a link where the reader makes the decision that depends on it.
- Give a command, path, or value beside the link when the reader applies it in the described task, and keep the conditions and explanations in the owning document.
- Write code paths in backticks, relative to the repository root.
  To point to a specific place in a file, name the function or other symbol.
- Keep the assets of `<name>.md` in the directory `<name>/` beside it, and the assets shared by several documents in a directory of their own.

## Format

- Follow the prose rules in the Documentation section of [AGENTS.md](../../AGENTS.md); JSDoc and comments follow them too.
- Describe the base mechanism and its contract first, then its extensions and variants.
- Order a list of rules from the most important, or in another order that its reader follows, such as the order of the work, and add a new rule at its place in that order rather than at the end.
- Use a table only when a list cannot show the relations of several equally important dimensions.
