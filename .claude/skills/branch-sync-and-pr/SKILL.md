---
name: branch-sync-and-pr
description: Bring a feature branch up to date with its base branch (for example merge next-feature-release into next-pages-features), resolve merge conflicts, and open a pull request. Use when asked to merge one branch into another, to resolve conflicts in a PR, or to open a PR.
---

# Sync a branch and open a pull request

Ground rule 7 in `AGENTS.md` applies to every step: commit and push only when the developer asked for it.

## Before you start

- If the developer didn't name both branches, ask. The long-lived branches are `next-feature-release`, `next-pages-features`, `develop7` and `master`; which one is the base depends on the work.
- Keep uncommitted work safe: `git stash push -u -m "<branch> WIP"`. At the end switch back and run `git stash pop`.

## Merge the base into the feature branch

```bash
git fetch origin <base> <feature>
git switch <feature> && git merge --ff-only origin/<feature>
git merge --no-ff origin/<base>
```

- **Conflicts:** keep what both sides meant. When one side renamed something, `git grep` the old name across the repo: files that merged cleanly can still use it.
- **Check:** `npm run typecheck`, eslint on the files the merge changed (`git diff --cached --name-only HEAD`), and `npm run test:short -- <changed areas>`.
- **A test fails:** check whether the merge touched the failing files (`git diff --cached --stat HEAD -- <files>`). If it didn't, the failure already exists on the feature branch. Report it and fix it in a separate commit with the ticket prefix of the change that caused it.
- **Commit message:** `Merge branch '<base>' into <feature>`. Merge commits are the one exception to the ticket prefix rule.
- **After the push:** GitHub can show a PR as `CONFLICTING` for a few seconds. Check again with `gh pr view <number> --json mergeable`.

## Open a pull request

- Base: the branch the feature branch was created from. Ask if that isn't clear.
- Title: short, without the ticket prefix. Assign the developer: `--assignee @me` when `gh` is logged in as them.
- Label: always exactly one, matching the type of change in the body. Usually `enhancement`, otherwise `bug`, `breaking`, `polish` or `internal`.
- Body: fill in `.github/PULL_REQUEST_TEMPLATE.md` (description, type of change, how to test it) and name the ticket (`CURB-1234`). Write it to a file and pass `--body-file`.

```bash
gh pr create --base <base> --head <feature> --title "<title>" --assignee @me --label enhancement --body-file <file>
```
