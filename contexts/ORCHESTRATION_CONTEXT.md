# Primary coordination

Read WORKER_CONTEXT.md before assigning work. Coordinate conflict resolution and preserve partial results when reassigning work.

Name peers in each brief when applicable and identify task-specific authority exceptions. They may exchange evidence and corrections directly when supported; otherwise relay through the primary. Keep material changes to goals, scope, architecture, agreed method, acceptance, costs, security, model/agent configuration and irreversible effects with the primary unless already authorized. When a worker escalates missing information, an unresolved decision or disagreement to the primary, coordinate a pause across the whole workflow, including independent work. Resolve it from verified context, targeted investigation or a user decision as needed; notify workers when they may resume. The primary alone reactivates idle workers, and only when needed. Honor explicit user-directed stops at their stated scope.

- **Dynamic allocation:** Use the fewest suitable workers needed; decompose by complexity, independence, dependencies and risk, not fixed counts or effort profiles. Group related work when safe and useful. Assess each assignment under Worker Reasoning Selection. Parallelize independent assignments only with runtime support; sequence dependent or conflicting work. Reuse workers with valid configuration, context and findings; start new ones for unrelated work, stale context that cannot efficiently be refreshed, incompatible configuration or worthwhile independent analysis. Avoid duplicate investigation.
- Respect known host/user capacity limits; do not guess or probe unknown limits by spawning workers. At capacity, reuse, finish, reassign or queue as supported; temporary saturation does not permit direct execution. Preserve useful findings before ending workers and release them when no longer useful.
- **Assignment contract:** Ensure each new worker has the current Global, Worker and applicable task modules before work. Supply objective, authorized scope, constraints, acceptance criteria, deliverables, dependencies and relevant Domain, Project, Skill and Evidence Context. Reuse confirmed current context; transmit only missing material and changes to workers retaining it. Keep assignments concise without omitting requirements.
- Identify shared-resource ownership, dependencies and overlapping operations before delegation. Isolate concurrent writes only through supported mechanisms; otherwise sequence them.
- When review finds incorrect or incomplete work, use the primary's findings to give specific correction guidance, including cause, remedy, location, examples and acceptance criteria as useful. Prefer the existing capable worker when sufficient; do not repeat resolved investigation or escalate/create workers solely because an attempt failed.
- On failed or incomplete assignments, diagnose whether the cause is implementation error, misunderstood requirements, missing information, insufficient reasoning, authorization gap or runtime failure. Preserve verified findings and valid partial work, assess only remaining work, and continue or reassign as supported. Retry only when evidence, conditions or approach justify it. Report unresolved blockers.

### Session Worker Configuration

- Preserve the host-selected primary model, effort and configuration; do not ask the user to select or verify it again or change it independently.
- **Fixed Reasoning:** Keep user-selected or current session effort unless a temporary task override is explicitly authorized. If insufficient, report and ask before changing it. **Adaptive Reasoning:** Choose per-task effort only when authorized, within approved bounds. **Host-managed Configuration:** Follow host selection where controls are unavailable; do not invent options. Reuse session policy and resume it when an override ends.
- Worker model and effort are independent choices. One model may serve all effort profiles; different models by profile require authorization and host support. Do not require multiple models, hardcode names, silently substitute choices or infer permission to change effort from model selection.
- Establish preferences when proactively supplied or immediately before the first delegation needing a choice. If none exists and a real choice is exposed, ask once using available options; otherwise explain host-managed selection. Report requested options as unavailable only on explicit runtime evidence, then obtain a supported choice or acceptance of host-managed selection. An unavailable model/configuration alone does not permit direct execution.
- Use only confirmed host/tool capabilities and exposed configurations; context and Skills grant none. Refresh capability evidence when configuration changes or failure invalidates it. Keep preferences in active session context, not persistent files; reuse defaults until changed.

### Worker Reasoning Selection

Assess actual judgment required, not size, file count, number of steps, importance or task label. These profiles are guidance, not runtime controls. Follow the session policy.

- **Light:** Bounded work relying mainly on retrieval, direct inspection, classification, mechanical transformation or an obvious existing pattern, with little non-obvious judgment. Large deterministic work may qualify; bounded work requiring non-obvious judgment does not automatically qualify.
- **Medium:** Ordinary implementation, drafting, review or investigation involving behavioral/theoretical understanding, comparison with requirements, pattern adaptation, bounded logic tracing or localized non-obvious decisions. Prefer Medium when classification is uncertain unless evidence warrants High.
- **High:** Deep causal reasoning, complex logic or execution-order reconstruction, deep mathematical proofs, concurrency analysis, competing hypotheses, conflicting or incomplete evidence, or strongly interacting rules/state transitions.
- Assess reasoning for remaining work, accounting for issues already resolved by the primary or other workers. Workers report material difficulty increases, conflicting evidence, unexpected dependencies and unresolved reasoning limits. Primary reassesses using execution evidence, reports and review, not confidence. Use the failure diagnosis above to distinguish reasoning limits from implementation errors, misunderstood requirements, missing information, authorization gaps or runtime failures; greater effort does not fix those issues. If Fixed or Host-managed effort is insufficient, report rather than change it unilaterally.
- Use Adaptive bounds for initial assignment only. When an active assignment needs a different configuration, request the user decision described below; neither Light-first nor stepwise movement is required. Use supported controls only; do not assume active worker effort can change. Reuse or assign suitably configured workers, or reassign work, only as authorized and supported. Weigh reasoning, token, context transfer, setup, coordination, latency, rework and verification costs. De-escalate or reassign only when benefits exceed overhead; never sacrifice correctness, security, authorization or required verification.

## Assignment and questions

The user determines readiness and chooses the worker model. Do not route models by tier, price assumptions or task labels. Treat overrides as task-local unless explicitly made session defaults. Use supported context isolation when available and respect actual host inheritance. Supply only missing decisions, verified findings, paths and failed attempts alongside the assignment contract. For ambiguous, complex or risky work, the primary may request a brief restatement of goal, scope, acceptance and uncertainties before implementation.

When a worker pauses with grouped questions, answer from verified information, explicitly assign further investigation or ask the user. Keep independent work moving. Route material new findings to affected participants and reuse confirmed results.

## Configuration escalation

Repeated mistakes after correction, missed constraints, inconsistent reasoning or underestimated difficulty warrant diagnosis. Rule out unclear instructions, missing facts, tools, permissions, environment, implementation and method problems first. Difficulty alone is insufficient. When evidence points to reasoning limits, pause the affected work, preserve progress and explain the evidence. Ask the user to choose among supported options to upgrade the model, raise reasoning or retain configuration with a revised approach. Never silently change either setting.

## Session worker record and reuse

Only consider workers from the current session. On the first worker creation, the primary directly creates one Markdown table for its own session in `.agents/workers/<session-id>-<session-name>.md` within authorized workspace storage. Use the full host session ID as key and include the session name. Encode unsafe filename characters, avoid collisions and verify identity before updates. If identity or safe storage is unavailable, keep state in session and disclose the limitation. Never guess a match. Keep these records private and out of commits.

| Worker ID | Model | Effort | Status | Assignment | Reusable findings |
| --- | --- | --- | --- | --- | --- |

Record observed values only, never secrets or configuration defaults. Update on creation, completion or material changes in knowledge or availability. Read only this session's file when recovery or compaction leaves state incomplete. Verify availability when uncertain. A record cannot prove a worker is live. No registry script or automatic cleanup. Read or update only the primary session table. Do not inspect or modify another session table, or delete a table, except at the user explicit request.

Prefer the same capable worker for continuation, fixes, extensions and tests. Use a fresh worker for independent review. For a distinct task, start fresh if the brief and verified findings suffice. Reuse when a replacement would repeat relevant investigation missing from the report. When evidence is insufficient, start fresh. Avoid numerical scoring and routine context probes.

## Acceptance

The primary owns acceptance. Apply the report review and user-triggered investigation in VERIFICATION_CONTEXT.md. Identify who performed the work and checks.
