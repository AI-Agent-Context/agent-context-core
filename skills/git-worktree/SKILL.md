---
name: git-worktree
description: Isolate concurrent writers in Git worktrees, prepare verified baselines, review and integrate handoffs, and clean up authorized worktrees. Use when workspaces may overlap or the user requests worktree management.
---

# Manage isolated assignments

## Concurrent assignments and worktree integration

The Primary coordinates isolation and integration. Inspect the original project root, integration target, baseline revision, staged, unstaged and relevant untracked changes. A new Git worktree does not inherit local edits. Preserve user changes and supply required authorized local changes safely before dependent work. Never copy private operational state as source.

For concurrent writers with possible overlap, assign separate Git worktrees under `.worktrees/<session-id>-<worker-id>/`, verifying safe unique paths and branch ownership. Give each Worker the project root, assigned workspace, absolute shared session directory under the original root, integration target, baseline revision and relevant local changes. Restrict product edits to the assigned workspace. Read-only tasks or a single writer need no extra worktree. Without Git or safe worktree support, separate write ownership or sequence assignments. Worktrees do not isolate databases, containers or ports. Coordinate those resources separately.

Do not assume peer edits synchronize. For example, integrate an API change or provide a verified updated baseline before dependent frontend work. Inspect each handoff, compare changes with the baseline and current target, preserve concurrent work, and resolve only conflicts covered by the approved direction. Escalate ambiguous conflicts and obtain the user's decision for changes of direction. Worktree use grants no commit, push, PR, merge or branch deletion permission. Without commit authorization integrate reviewed changes by applying a checked diff or transferring authorized changes including new files and deletions, preserving existing index and unrelated edits.

Verify integrated compatibility, affected criteria and regressions before technical acceptance. Follow FILE_CONTEXT.md for cleanup authorization and ownership checks. Retain worktrees with unpreserved changes, uncertain ownership or pending review. Never force cleanup to bypass conflicts.

## Prepare and assign

Run the bundled helper from the original repository root. Resolve the script from this skill directory. Node.js and Git are required. The helper uses local Git only. Use the session and Worker identifiers to form a single unique safe directory name. The following commands illustrate one assignment.

```sh
node "<git-worktree>/scripts/worktree.mjs" inspect
node "<git-worktree>/scripts/worktree.mjs" create session01-worker01 <verified-full-commit-id>
```

Inspect branches and linked paths, ongoing operations, changes and dependencies first. Creation checks the supplied baseline against current HEAD, requires a clean source apart from managed worktrees and creates a detached worktree without creating a branch or commit. Confirm the resulting root, HEAD and status before assigning it. If local changes are needed, explicitly review them and supply a verified baseline through an authorized transfer or sequence the work instead. Never discard, stash or commit user changes merely to pass a precondition. For an existing task branch, inspect `git worktree list --porcelain` and reuse its verified workspace where appropriate. Never force a branch into another checkout.

## Review and integrate

1. In the assigned workspace inspect `git status --short --untracked-files=all`, `git diff --stat <baseline>` and the complete scoped changes. Include staged edits, new files and deletions. Identify any HEAD movement or unrelated changes. Preserve private records outside the handoff.
2. Recheck the integration target against the assignment baseline. For permitted tracked changes, generate a patch with `git diff --binary --output=<private-patch-path> <baseline> -- <approved-paths>` in the assigned worktree. Keep the patch private. In the target run `git apply --check <private-patch-path>` before `git apply <private-patch-path>`. Do not stage as a side effect. Transfer approved untracked files separately after validating paths, collisions and content. Stop for ambiguous conflicts. If commits and merging are explicitly authorized use the agreed Git workflow instead.
3. Compare the integrated diff and expected file inventory with the handoff, verify unrelated changes and staging are intact and run relevant checks. If a later change invalidates earlier evidence, recheck affected results before acceptance.

## Release

From the original root review registered paths, current dependencies, active processes, stash or commit recovery needs, and staged, untracked, ignored and modified files in the candidate. Confirm the exact assignment and cleanup authority. Preserve work that still exists only in the worktree. A patch transfer can leave a dirty worktree. Retain and report it if safe cleanup is unresolved. For a verified clean disposable assignment use `git worktree remove <verified-path>` and confirm removal with `git worktree list --porcelain`. Do not force removal, prune unrelated entries or delete branches as part of this step.
