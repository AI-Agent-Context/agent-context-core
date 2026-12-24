# Git Workflow

- **Do NOT commit or push files containing sensitive information**:
  - API keys, tokens, passwords
  - Database connection strings
  - Private keys, certificates
  - `.env` files (must be in `.gitignore`)
  - Confidential, unpublished datasets or proprietary research data
  - Student submissions, identifiable student records, grades, marking notes, and grading workbooks

- **Repository state.** Before an operation, inspect the state it depends on. Verify the repository and branch, including detached HEAD, staged, unstaged and untracked changes, remotes, outgoing commits, divergence and any merge or rebase in progress as relevant. Preserve existing user and worker changes. Never assume a clean tree, a remote or a branch named `main`. Avoid stashing, resetting, discarding or switching branches in ways that put existing work at risk.
- **Authorization.** Inspect Git state and safely create or switch branches within the authorized task and project workflow. Commit, push, PR creation or update, merge, local or remote branch deletion, history rewriting, force pushes, Git rollbacks and destructive operations each require explicit authorization covering that action and destination. Editing or successful verification grants no additional Git permissions. Push permission alone does not cover a PR, merge, force push or deletion. Integration into development does not authorize promotion to stable. Reuse valid authorization and honor checkpoints, branch protections and required approvals. Commit or push only with explicit authorization and after all required checks pass with no unresolved errors. A pre-existing failure still leaves a required check unsatisfied.
- **Installed copies and operational data:** Do not stage, commit or push locally installed Harness copies (Core or domain contexts, skills, scripts) or operational data (worker tables/notes, logs, caches, backups, checkpoints, profiles), whether tracked or untracked and whether or not `.gitignore` excludes them. Classify by provenance and purpose; distinguish actual Harness source and authorized project deliverables. Inspect the index and outgoing history, including tracked installed copies. If any such material is included or its provenance is uncertain, stop the affected staging, commit or push operation and report; preserve user changes. Do not autonomously edit `.gitignore`, untrack files or rewrite history to work around this rule. A specific explicit user instruction may authorize inclusion of identified material only after confirming it is secure and within scope; never include secrets or other prohibited sensitive data.

## Choose the procedure

- For branch preparation, staging, commits, publication, PRs, integration and Git conflict recovery, load `git-delivery` through Global's Core workflow paths. Preserve user staging and review the full proposed commit and all outgoing history, including removed sensitive values. Use project conventions, defaulting to Conventional Commits. Verify destinations, results and required approvals. Rejection never authorizes force or a bypass.
- For concurrent edits that may overlap or management of linked worktrees, load `git-worktree` before changes. The Primary owns isolation, baseline, integration and verification. Keep the shared session directory at the original root. Without safe isolation, separate ownership or sequence work. Worktree creation grants no delivery or cleanup rights. Preserve all unfinished work.
- Simple status inspection alone needs neither procedure. If required guidance cannot be located, report the gap and pause the dependent action under Global. Existing authorization and confidentiality rules apply throughout.
