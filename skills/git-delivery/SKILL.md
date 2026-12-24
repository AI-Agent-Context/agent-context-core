---
name: git-delivery
description: Safely prepare, commit, push, and open or update pull requests for authorized repository changes. Use when carrying out Git delivery; does not grant authorization for any Git action.
---

# Git delivery

Use this skill when preparing changes for commit, push, or pull request (PR). Read the project's Git guidance and inspect repository state first. This skill does not itself authorize staging, committing, pushing, creating or updating a PR, merging, deleting branches, or rewriting history. Follow Core Git authorization boundaries and reuse valid approval for included steps. Verify permission before each distinct action and destination. Editing or passing checks grants no Git permission. Never infer PR, push, or merge authorization from another action.

## Inspect state and protect content

Before acting, verify the repository root and current branch (including detached HEAD), index, working tree, untracked files, remotes, outgoing commits, divergence, and any merge or rebase in progress as relevant. Preserve existing user and worker changes. Do not assume a clean tree, a remote, or a branch named `main`. Avoid stashing, resetting, discarding, or switching branches if doing so risks existing work.

Do not commit or push secrets, credentials, connection strings, private keys, `.env` files, confidential or unpublished datasets, or identifiable student records and grading material. Also do not stage, commit, or push locally installed Harness copies (Core or domain contexts, skills, scripts) or operational data (worker notes, logs, caches, backups, checkpoints, profiles), even if tracked or not ignored. Classify by provenance and purpose. Inspect the index and outgoing history, including tracked installed copies. If prohibited content is included or provenance is uncertain, stop the affected operation, preserve changes, and report. Do not edit `.gitignore`, untrack files, or rewrite history as a workaround. An explicit instruction can authorize identified non-sensitive material only after confirming security and scope; it never authorizes secrets or prohibited sensitive data.

Use the bundled read-only inspector for safe metadata and change summaries:

```sh
node "<git-delivery>"/scripts/inspect-git.mjs [--base <ref>] [--remote <name>]
```

Resolve <git-delivery> to the directory of this SKILL.md. The optional --remote checks a local remote name. Use --base with the verified destination ref when it differs from the configured upstream. With no base or upstream, outgoingCommits is null, never evidence of an empty range. It reports branch, repository, staged/unstaged/untracked path metadata, and outgoing commit metadata without printing file contents. It is an aid, not a secret scanner or authorization check. Review actual staged and outgoing content before delivery; use the repository's approved secure review method. For untracked files, inspect content before staging without dumping secrets into chat or logs.

## Branch and staging

Unless the user or established project workflow specifies otherwise, use a separate development branch, including for local-only projects. Reuse an established development branch such as `develop`, or create `dev` from a verified suitable base when branch creation is in scope. Keep ordinary development off the stable branch by default. Small, low-risk changes needing no isolation may use development directly. Use a task branch from its current verified state for independently reviewable features, substantial or high-risk work, or work needing isolation. Choose boundaries by functional scope, dependencies, impact, risk, and independent verification needs; a feature can span application layers and tests. File count, line count, worker count, and elapsed time do not determine boundaries.

Reuse a task branch while its work is active. After required checks and primary review, integrate into development only through the authorized workflow. An authorized local merge suffices where permitted. Verify the integrated result, continue on development and base follow-up fixes on current development. Remove a completed branch only after verifying safe integration and no dependency or recovery need; local and remote deletion each need separate authorization.

Before staging, inspect the index and working tree. Stage only authorized paths or hunks; use interactive staging when a file combines task and unrelated changes. Preserve unrelated staged and unstaged work and the user's staging choices. Use broad staging only if every selected change is in scope. Then inspect staged status, the full staged diff, and the complete proposed commit, including earlier staged work, for scope, correctness, and sensitive data. If intended content cannot be isolated safely, stop and report.

Follow established commit conventions, defaulting to Conventional Commits. Group changes by coherent purpose; a feature branch may have multiple meaningful commits. Describe actual content and use a scope when useful. Commit only with explicit authorization and after required checks pass with no unresolved errors. A pre-existing failure still leaves a required check unsatisfied.

## Push, PR, and merge

Before an authorized push, verify destination repository, remote, source and destination refs, and current remote state. Inspect all outgoing commits and their content for unauthorized changes and sensitive data, including values removed in later commits. A clean tip, staged diff, or remote secret scanner alone cannot establish safety. For initial publication or a new remote, inspect the full history and content to be transmitted; otherwise inspect the outgoing range and widen it when unclear or when evidence indicates related risk. Stop and report if scope, destination, or safety is unresolved. If exposure is suspected, follow security incident procedures. After pushing, verify remote refs and report observed results or limitations.

Prefer a PR to promote development to stable where supported and consistent with project conventions; local-only repositories need no PR. Create or update a PR only when explicitly authorized, even if the project requires one. Verify source and target repositories and branches, reuse a matching open PR, and describe actual changes, checks, and limitations. Confirm its state and report its link when available. Merge only when merge is explicitly authorized and required approvals, checks, and primary review are complete; verify merged state. Publication and passing checks do not authorize deployment.

## Conflicts and recovery

On failure, rejection, or divergence, inspect relevant state and preserve existing work. Resolve clear conflicts within scope, then verify compatibility and correctness. Ask before dependent work if resolution needs a material decision or remains ambiguous or unsafe. Never blindly select a side or bypass protections. Destructive recovery and history rewriting require specific authorization, verified prerequisites, and safeguards for existing work. A rejected push grants no authority to force push.

For concurrent writers with possible overlap use the git-worktree procedure before integrating their work. Respect independent permission for local integration, promotion to stable and deployment.

## Command checkpoints

Use the applicable steps only. Stop on failures, inspect current state and reassess before continuing. Replace placeholders with verified paths and refs. Never print credentials from a remote URL.

1. Inspect `git status --short --branch` and `git branch -vv`. When needed create a branch with `git switch -c <branch> <verified-base>`.
2. Stage approved paths with `git add -- <paths>` or selected hunks with `git add -p -- <path>`. Review `git diff --cached --check`, `git diff --cached` and staged status. After the required checks and authorization use `git commit -m "<type>: <description>"`. Confirm the commit and remaining changes.
3. Compare `git ls-remote --heads <remote> refs/heads/<target>` with the local comparison base. Inspect the complete outgoing range including merges, binary content and removed values before publication. After explicit approval use `git push <remote> HEAD:refs/heads/<target>`. Compare the resulting remote ref with the intended commit.
4. Only for authorized PR work use the provider's available tools to look up matching open PRs by repository, base and head before creating or updating one. Verify the resulting link, base, head and state. Stop before merge unless separately authorized.
