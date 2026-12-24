# Session records and handoff

## Session worker record and reuse

On first delegation the Primary creates a private directory under the original project root at `.agents/workers/<session-id>-<session-name>/`. Give each participant the same resolved directory even across worktrees. Include full host session ID and session name in `session.md`. Encode unsafe filename characters, avoid collisions and verify identity before updates. If identity or safe storage is unavailable, keep state in session and disclose the limitation. Never guess a match. Keep these records private and out of Git even when ignore rules are absent.

Only the Primary writes `session.md`. Each Worker writes only its own assigned report (for example `worker-01.md`). Map actual IDs to unique report paths. Keep earlier reports when replacing Workers. Record observed model and effort, never secrets or configuration defaults.

| Worker ID | Model | Effort | Execution Status | Task Result | Assignment | Reusable findings | Report Path |
| --- | --- | --- | --- | --- | --- | --- | --- |

Keep reusable findings limited to the shareable information below. Update on creation, handoff, pause, resumption or material changes in knowledge, assignment or availability. On recovery or compaction load only the current session's registry and relevant report sections. Confirm runtime availability when needed for reuse or recovery. A record cannot prove a Worker is live. No registry script or automatic cleanup. Do not inspect or modify other sessions or delete records unless explicitly requested by the user.

## Reports, checkpoints and handoff

Use the original project root's shared `.agents/workers/<session-id>-<session-name>/` directory supplied by the Primary across worktrees. Only the Primary edits `session.md` and manages Worker lifecycle. Write only your own assigned report, for example `worker-01.md`. Do not access other sessions, publish records to Git or clean up old sessions automatically. If storage is unavailable report the limitation and hand off in session. Use targeted section reads. These boundaries are behavioral, not filesystem access controls.

- **Worker Information** records session and Worker IDs, observed model and effort, execution status and task result.
- **Shared Information** contains only VERIFIED findings, their available evidence and conditions, and shareable PROPOSAL entries. Peers may read this section and necessary identity information only. If selective reading is unavailable request permitted findings directly.
- **Internal Investigation** is for the owner and Primary. Include assignment, scope, agreed direction, criteria, constraints, initial state and limitations. Preserve hypotheses, investigation and failure history, feedback source, evidence, independent check, correction and outcome. For each approach record issue ID, round, action, rationale, expected and actual result, checks, evidence references, regressions and outcome. For blockers include verified causes, unknowns, untried options and reasons, required decision, recipient and proposed next step.
- **Final Result** records completed work, changed artifacts, checks, criteria met and unmet, outstanding issues, limits, reusable evidence and next action. Put peer-safe conclusions in Shared Information.

Update after each approach, at a blocker and at completion. Before changes that can leave significant partial state, including multi-file edits, imports, long jobs, managed resources or approved hard-to-reverse actions, follow RECOVERY_CONTEXT.md for checkpoint details. Do not log every read or routine command. Preserve prior attempts and exact relevant errors, reference original logs and omit secrets or unnecessary private data.

Separate execution status (RUNNING, WAITING, PAUSED, FINISHED, INTERRUPTED, CANCELLED) from task result (unset until known, COMPLETED, PARTIAL, BLOCKED, FAILED). FINISHED can accompany FAILED. A platform interruption alone proves no technical failure.

Before declaring the assignment COMPLETED confirm scope completion, plan compliance, acceptance criteria, self-verification, current evidence, regression checks, full disclosure of limitations and report completion. Otherwise hand off partial work as PARTIAL, missing prerequisites as BLOCKED or exhausted unsuccessful approaches as FAILED. Send a structured English HANDOFF with status, assignment, result, verification and evidence references, criteria coverage, outstanding issues, decisions needed and report path. Surface important failures directly without duplicating the entire report. Final technical acceptance belongs to the Primary.
