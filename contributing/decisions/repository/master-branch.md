# `master` as the default branch

Other projects download the lists of `results/` by direct links, such as `https://raw.githubusercontent.com/IlyaSemenov/wikipedia-word-frequency/master/results/<file>`.
The default branch keeps the name `master`, because such a link contains the name of the branch.

What it gives:

- The links in scripts and documentation of other projects keep working.
  A search on GitHub in December 2026 found about 20 repositories with links to files on `master`, and in at least 10 of them the files exist.
  Uses outside public GitHub repositories are unknown.

What it costs:

- The name differs from `main`, the default of new GitHub repositories, which contributors may expect.

The alternatives:

- Renaming the branch to `main` looks safe, because GitHub redirects web pages, pull requests, and Git operations to the new name.
  But it does not redirect `raw.githubusercontent.com`, so the direct links would return 404.
- Keeping a frozen `master` next to `main` preserves the links.
  But contributors would see two similar branches, and the old one would have to stay forever.

Revisit the choice if GitHub starts redirecting direct links after a branch is renamed.
