# Architecture

- Describe the responsibilities of modules, their boundaries and the directions of their dependencies, execution flows, public surfaces, invariants, and extension points.
- Record the edge cases, typing rules, and invariants that users do not need in order to use the generator or its results, and cover them with tests.
- Briefly explain the non-obvious reasons for the current design, and link a [decision](decisions.md) that weighs its alternatives.
- State a requirement of a contract as an obligation, such as "must be complete", rather than as a description of usage, such as "users wait".
- Keep the description of one mechanism in one topic, even when several modules take part in it.
- Name a file or a directory when its path defines a responsibility, a boundary, or an extension point and helps decide where to make a change.
- Add to the overview a map of code paths to topics when the location of the code does not show which topics a change affects.
  List each topic in the map with the code paths that it describes, and each part of a topic under its topic with the paths of the part, so that a reader opens only the topics and parts that cover the files they change.
- Describe a limitation of the current implementation in the topic of the mechanism that has it, and track the question of whether and how to remove it in the [backlog](backlog.md).
