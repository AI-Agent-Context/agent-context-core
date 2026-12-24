---
name: skill-sync
description: Compare project skills with the current host's verified project skill directory at startup or before using one skill. Reconcile authorized changes, missing copies and conflicts using SHA-256.
---

# Synchronize project skills

Read this procedure directly for the startup or pre-use check. Do not trigger another skill check to load this procedure itself. Include skill-sync in normal comparisons. If checking it specifically, run the single check once and honor the result before relying on a conflicting copy.

Run from the project root. A user-level Core resource directory is only a source of instructions and scripts, never a synchronization target. Use the verified project roots below. With a project install, the same checks are available under `.agents/scripts/`. Otherwise resolve the scripts relative to this SKILL.md.

```sh
node "<skill-sync>/scripts/check-all-skills.mjs" .agents/skills "<agentRoot>"
node "<skill-sync>/scripts/check-single-skill.mjs" .agents/skills "<agentRoot>" "<skillName>"
```

Use Node.js ^18.17.0 or >=20.5.0. Both commands are read-only. A nonzero exit means the comparison could not be completed. On success inspect the JSON status for each skill, even when the exit code is zero.

### Cross-Agent Skill Compatibility

- When Core is loaded, treat `.agents/skills/` as the canonical project skill directory. Use it directly if the current host discovers skills there.
- If the host cannot discover skills there and its own project skill path is verified, obtain approval under the rules below before creating that path or copying missing skill directories in full. Stay within the project and never follow links outside it. Reuse identical copies and report conflicts without overwriting them.
- If discovery support or the destination is uncertain, copying is unavailable, or discovery requires a reload, read the relevant `SKILL.md` directly for the current task.

- **Project skill checks:** The primary may directly perform the read-only session-start skill check and verify the native skill directory; do not delegate solely for startup. The agent using a skill may directly run the read-only pre-use check when applicable. Follow the rules below for differences, approved mutations and worker verification.

- Core's `--project` installation copies `check-all-skills.mjs` and `check-single-skill.mjs` into the project's `.agents/scripts/`. Both scripts require the same Node.js engine versions as Core.
- For skill synchronization, compare only project `.agents/skills/` with the verified current host's project skill directory. Never inspect paths outside the project or follow links that escape it. Do not infer an agent model or skill directory from its name. If the host directly supports shared skills, use `.agents/skills/` and skip synchronization.
- **Primary session-start check.** The primary may directly verify the current host's native project skill directory and run the read-only `node .agents/scripts/check-all-skills.mjs .agents/skills <agentRoot>` check at project session start when applicable. Present differences together and ask the user how to handle one-sided or conflicting skills before any mutation or use that depends on resolving the difference. Do not delegate solely to perform this startup check. If the host's skill path is unknown or unavailable, scan shared skill names and descriptions, then read a relevant `SKILL.md` only when needed; do not guess a path. If the host directly supports shared skills, use `.agents/skills/` and skip synchronization.
- **Per-skill check.** The agent about to use a skill runs the read-only `node .agents/scripts/check-single-skill.mjs .agents/skills <agentRoot> <skillName>` check when applicable. If either check is absent, fails, or host discovery needs reload, explain the limitation and read the relevant `SKILL.md` directly; do not claim synchronization or verification.
- **Difference handling and verification.** For one-sided skills, present copy, delete or skip and wait for user authorization; never infer deletion. For partial matches, explain overlap and gaps and offer use or creation. If the user chooses creation, ask for required steps. Compare SHA-256 hashes of file content and directory structure. After an authorized change, synchronize both locations only when both paths are separately verified and the scope is authorized. Workers route questions through the primary. If scripts are absent, fail or host discovery needs reload, explain and read the relevant `SKILL.md` directly without claiming verification.
- **Approved skill changes.** Delegate approved skill creation, copying, editing, updating, renaming, deletion, deduplication or synchronization to a capable Worker when available. The Worker changes only within the user-approved scope and reports exact results. The Primary accepts that report under Verification & Reporting without routine duplicate checks. No check authorizes a mutation: never infer approval to copy, delete, overwrite, merge or create. Retain shared/native/skip decisions within the current session while compared hashes remain unchanged; for conflicts explain options (shared, native, merge, skip), and explain partial matches and gaps. When a requested skill is missing from both locations, ask whether to create it and collect the required steps if approved.

## Apply the decision

1. Compare directory entries and file hashes. The all-skills response contains a skills array. The single-skill response is one record. For identical copies reuse the shared source. For sharedOnly or agentOnly identify the existing side and the destination explicitly. For different copies show sharedOnly, agentOnly and modified paths and explain any functional difference. For missing, confirm the request and offer creation. Never infer intent from timestamps.
2. Before writing, recheck both roots, the selected skill name and both hashes. Stop for changed inputs or overlapping directories. Use existing approval only for the same content, action and target. Treat a skip as a decision to leave the files untouched. Never silently choose a winning copy.
3. For an approved copy include all resources and empty directories. Preserve unrelated files and handle any removal or overwrite only as explicitly authorized. For an approved merge reconcile both versions before applying the agreed result. For deletion check ownership, exact paths and scope first. Never delete an entire root. For an approved rename verify the old and new names independently.
4. Run the single check again for every affected name. Expect identical hashes after synchronization, or missing after authorized deletion on both sides. Report actual changes, remaining differences, failed checks and any host reload needed. Never report discovery solely from file equality.
