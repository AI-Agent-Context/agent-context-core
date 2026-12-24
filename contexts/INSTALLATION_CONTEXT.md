# Core installation

**For User:**

1. Install or load Core through a supported runtime mechanism. Run `npx @ai-agent-context/agent-context-core` for Codex or `npx @ai-agent-context/agent-context-core --agent <agent>` for another supported target. Use `--project` for a project copy that requires manual loading or host configuration.
2. Provide the task objective, scope and applicable requirements.
3. Supply relevant Domain and Project Context when needed, including any required course materials for grading.
4. Set worker preferences or a reasoning policy when needed, and authorize actions within the intended scope.

### Workflow resources

Project installations include all bundled skills under `.agents/skills/` and keep the two read-only check commands under `.agents/scripts/`. User installations keep skill-sync, git-worktree and git-delivery instructions and scripts under `workflows/` inside the versioned module directory. Verify the matching resources and module path when updating or migrating. Never treat these private resources as the project's shared or native synchronization target.

### Installation & Existing Instruction Handling

The `--project` command is an explicit project-scoped installer action, separate from changes to custom agent instructions. It installs Core files only at their exact Core paths: when files already exist with different content, it lists every such file and asks `Do you want to continue? [y/N]` before any write. Entering `y` or `yes` (case-insensitive) confirms and overwrites the listed paths; `n`, Enter, closed input or any other response cancels the entire run with exit code 1. Before responding, the agent must show the user every listed path and obtain their decision. Never infer consent from the request to install. Fresh installs, identical files and missing-only files do not prompt. It preserves extra or renamed files, does not delete files or use a manifest, and preserves personal profile data and `.agents/workers/` records. Symlink destinations and paths are rejected. This project operation does not change user-level/global instructions or settings. Explain these effects before running it when custom files exist at Core paths; do not apply the custom-instruction replace/coexist/merge options to this operation.

Apply this workflow only during agent-assisted installation, migration or instruction updates. Read the complete current Core before making changes. Resolve the target agent, user or project scope, and instruction file. Inspect existing instructions and managed sections. If block boundaries are unclear or malformed, stop and clarify before writing. If the target is absent or empty, install Core as authorized.

For an authorized update to an existing managed installation, reuse the prior choice, refresh only its block and preserve surrounding text. If a conflict or material change arises, obtain approval before writing.

Otherwise, for existing custom instructions, present all five options before any write. Use the host's choice interface when available, or ask in chat. Explain each option's benefits, costs and effects on the instructions found. You may recommend a fit. Wait for the user's selection and approval of the proposed changes.

- **Replace** installs the complete Core and removes existing instructions in the approved target. Identify what would be lost.
- **Coexist** keeps existing text alongside the complete Core. Identify overlap and ask how to handle conflicts.
- **Smart Merge** compares meaning. For a standard merge, keep the complete, unchanged Core in one installer-compatible managed block. Remove only redundant custom rules with equivalent meaning. Keep distinct, valid preferences, workflows, conventions and constraints outside the block, and ask the user to resolve conflicts. Show the proposed result before writing.
- **Custom** lets the user specify which changes to make. Clarify the intended result and confirm it before writing.
- **Cancel** ends the operation without writing.

Keep the complete current Core for a standard installation. Identify any approved edits or omissions to Core as a customized installation. Keep user-wide and project-specific rules in their respective scopes. Verify the result against the approved plan, including preserved instructions and the absence of duplicate Core copies.
