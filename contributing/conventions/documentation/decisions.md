# Decisions

## Placing a decision

- In the [index of decisions](../../decisions.md), find the group where a reader would look for the decision.
- Add a group only when none fits: a section in the index and a directory `contributing/decisions/<group>/`.
- Write each decision in a file `contributing/decisions/<group>/<decision>.md`, and list it under its group with a link that names the choice, followed by the alternatives it weighs when they fit in one sentence.

## Content of a decision

- Describe the task and the project conditions that shaped the choice, the chosen design, and what each alternative gives and costs.
- Separate verified facts from assumptions about the consequences of the alternatives.
- When the choice rests on measurements, give their results as ratios and counts rather than absolute times, with the conditions of the comparison.
- State the conditions under which the choice should be revisited, when they are known.
- Mention another project only when its design is an alternative that the decision weighs.
- Add readable code examples where they make the designs easier to compare, such as the commands that users run.

## Maintaining a decision

- Link the decision where a reader may want to change the design, such as from its contract in the architecture; do not link the design back from the decision.
- In a comment next to the code that implements a decision, give the path of the decision, and add its reason in one clause only when the reason is clear without describing the alternatives.
  Give a measurement in the comment only when the reason rests on it, such as a cost of an order of magnitude rather than of a few percent.
- Update the decision when the choice or its premises change.
- When the comparison becomes irrelevant, remove the decision and the links to it.
