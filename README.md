# Agent Context Core

**English** · [Tiếng Việt](docs/i18n/README.vi.md)

Shared operating context for AI agents across projects. Core provides global working rules, modular task guidance, project installation, optional user profiles, and bundled project skills.

- [Quick start](#quick-start)
- [Install in a project](#install-in-a-project)
- [Install for a user](#install-for-a-user)
- [How agents work](#how-agents-work)
- [What Core installs](#what-core-installs)
- [Skills and checks](#skills-and-checks)
- [Security and Git safeguards](#security-and-git-safeguards)
- [Managed instructions](#managed-instructions)
- [Limits](#limits)
- [Verification and development](#verification-and-development)

## Quick start

Prerequisites: Node.js `^18.17.0` or `>=20.5.0`, npm, and Git (for installing directly from the GitHub branch below).

| What you want | Install |
|---|---|
| Shared rules and skills in one project | [Install in a project](#install-in-a-project) with `--project` |
| The same rules for one agent across projects | [Install for a user](#install-for-a-user) with `--agent` |

## Install in a project

Run this command from the project root.

> [!WARNING]
> Before updating with `--project`, back up customized Core files. The installer will list every existing Core file that differs and ask `Do you want to continue? [y/N]` before writing.

```sh
npx --package="git+https://github.com/AI-Agent-Context/agent-context-core.git#main" -- agent-context-core --project
```

It installs the Global context, its eleven modules, project skill checks, and bundled skills. It does not modify user-level or global agent instructions. Configure the host to load `GLOBAL_WORKING_CONTEXT.md`; the installer does not configure project auto-loading.

If existing Core files differ, the installer lists them and asks `Do you want to continue? [y/N]` before any write. Enter `y` or `yes` (case-insensitive) to confirm. Enter `n`, press Enter, close input, or enter anything else to cancel the entire run with exit code 1. No prompt appears for a fresh install, identical files, or missing-only files. The installer preserves extra or renamed files, does not use a manifest or delete files, rejects symlink paths, and attempts rollback after a write failure.

Both install modes create missing optional profile files under the current user's `~/.agents/profile/`, leaving existing files untouched. Project installation also preserves `.agents/workers/` operational records.

## Install for a user

Choose one command to install the Global Working Context directly into the selected agent’s user instruction file. The installer does not detect your agent. Omitting `--agent` and its value defaults to Codex.

### Codex

```sh
npx --package="git+https://github.com/AI-Agent-Context/agent-context-core.git#main" -- agent-context-core --agent codex
```

### Claude Code

```sh
npx --package="git+https://github.com/AI-Agent-Context/agent-context-core.git#main" -- agent-context-core --agent claude-code
```

### GitHub Copilot CLI

```sh
npx --package="git+https://github.com/AI-Agent-Context/agent-context-core.git#main" -- agent-context-core --agent copilot-cli
```

### Gemini CLI

```sh
npx --package="git+https://github.com/AI-Agent-Context/agent-context-core.git#main" -- agent-context-core --agent gemini-cli
```

| Host | User instruction file | Override |
|---|---|---|
| Codex (default) | `~/.codex/AGENTS.md` | `CODEX_HOME` |
| Claude Code | `~/.claude/CLAUDE.md` | `CLAUDE_CONFIG_DIR` |
| GitHub Copilot CLI | `~/.copilot/copilot-instructions.md` | `COPILOT_HOME` |
| Gemini CLI | `~/.gemini/GEMINI.md` | None |

The installer keeps text outside its managed markers and updates the managed section on rerun. It rejects symlink destinations and malformed or duplicate markers. See [installation guidance](contexts/INSTALLATION_CONTEXT.md) before agent-assisted changes to existing instructions.

## How agents work

The [Primary](contexts/ORCHESTRATION_CONTEXT.md) and user agree on the request, scope, plan and acceptance criteria before dependent work begins. The Primary develops the detailed plan from the agreed direction and can execute simple, clear tasks directly. Neither role may settle an open choice, even if reversible. The Primary consults the user on unresolved decisions. User-facing discussion is in Vietnamese. Internal messages and records are in English. The Primary may inspect sources for planning and review; capable Workers perform delegated technical investigation, implementation and checks. The Primary may perform authorized work directly when delegation is unavailable and reports that fallback. The Primary coordinates implementation of agreed decisions and owns technical acceptance; the user decides whether the result meets their intended need.

Based on the task, the Primary proposes a worker model and reasoning effort from host-supported options. The user approves or chooses another supported option. Honor proactive choices and reuse valid approval for suitable later assignments. Explain platform limits; never silently substitute an unavailable configuration. Recommend a capability upgrade only after handoff and technical review, after ruling out other causes, and with evidence. A Worker question is a wait for information, not evidence of a capability problem.

A post-handoff recommendation leaves approved work running. Await the user's choice only before the next affected assignment. Preserve valid work.

The Primary maintains `.agents/workers/<session-id>-<session-name>/session.md` at the project root for coordination and reuse. Each Worker writes its own private report such as `worker-01.md` alongside it. Record the session identity, assignments, status, and reusable findings without secrets. The Primary provides meaningful event-based progress updates and promptly reports material findings, blockers, pauses, decisions and completion.

Workers may investigate, implement approved details, verify, checkpoint, use temporary resources and optimize within scope. Take changes to scope, architecture, behavior, security, cost, compatibility or authority to the Primary. Feedback can trigger verified corrections within the original assignment. New tasks require Primary allocation. A plan change pauses only affected workers after the user and Primary agree to the change; unaffected authorized work may continue. Peer questions alone pause the entire assignment of the requester. A sufficient answer allows resumption after revalidation only if no other hold applies. Waiting or paused Workers can still reply from existing information. Do not forward questions. Peers may answer from existing verified information; only **VERIFIED** findings and **PROPOSAL** findings may be shared as peer answers. A timeout is not an answer or approval. Escalating missing information, unresolved decisions or disagreements to the Primary pauses all ordinary work, including independent work. The Primary declares **Primary Pause** and later issues **Primary Resume** explicitly. Resume only after checking the escalation is resolved, authorization and state are revalidated, and outstanding user holds remain honored. During a workflow-wide escalation, the Primary may assign one level of targeted investigation solely to resolve it; this is not a nested task and must not spawn further tasks. No other work resumes until Primary Resume. Start no further normal work. Only a safe nonpausable current unit may finish. Revalidate its pending output before use. If no authorized safe path remains, stay paused. Cancellation stops work within its stated scope.

Workers report at meaningful milestones, blockers promptly and completion with evidence. For peer findings, use only **VERIFIED** claims supported by a check and **PROPOSAL** claims clearly identified as suggestions. Keep **ASSUMPTION** private to its owner and the Primary. Routine status messages need no labels. Workers and Primary perform checks appropriate to the task and identify what was not checked. Verification requirements and levels are described in [Verification](contexts/VERIFICATION_CONTEXT.md).

Workers use isolated Git worktrees when concurrent repository changes may conflict. The Primary coordinates branch/worktree ownership and reviews each handoff before integrating it. Check running processes and replay safety before recovery. A crashed Worker is restarted to recover its session and hand off available state; if it cannot continue, replace it with a fresh Worker and assign that Worker to redo the affected work from scratch. Preserve completed evidence and unaffected work. Use at most two rounds, with at most three distinct fix approaches per round. If those attempts do not resolve the issue, stop and report the blocker for a decision. Restarting preserves issue history and attempt limits. The Primary starts with the handoff (Level 1), reviews original evidence when required (Level 2), and reruns affected checks or the full relevant workflow when necessary (Level 3). The Primary traces defects through the request, plan, implementation and evidence, requests correction when needed, and records technical acceptance or a blocker. Routine replay of every worker check is unnecessary unless required by evidence or plan. Technical acceptance does not replace user judgment or add an approval checkpoint unless agreed.

**Example.** For an installer bug, a Worker reproduces the failure in its isolated worktree, tries a fix, and reports the [checks and evidence](contexts/VERIFICATION_CONTEXT.md), including environment and conditions tested. The Primary reviews the handoff against agreed criteria. If a defect remains, the Worker may try up to three distinct approaches in that round; a second round requires new grounds within the approved direction, for at most six approaches total. If the Worker crashes, restart it to recover state; if replacement is needed, the replacement starts the affected work from scratch. The Primary records acceptance when evidence meets criteria, or reports a blocker. If the user reports a defect, revisit the request, plan, implementation and evidence, then correct and recheck it.

The Primary includes the English communication rule in each Worker's initial prompt. Workers use English from their first update, even before reading project files and even when their commentary appears in your chat. The Primary reports to you in Vietnamese. Deliverables retain the requested language, and quoted evidence keeps its original wording.

### Personal assistants

The Primary checks who sent each message and where the reply will go. In a shared session, a personal assistant asking for progress receives an English reply. If you ask a follow-up directly, the Primary answers in Vietnamese. A later reply to the assistant is in English again. The assistant also uses Vietnamese when speaking directly to you.

The [communication rules](contexts/COMMUNICATION_CONTEXT.md) rely on sender and reply information supplied by the host. Quoting an assistant's greeting does not switch languages or grant approval. If the destination is unclear, the Primary verifies it before sharing private information. Connecting an assistant grants no additional permissions.

## What Core installs

The [Global Working Context](GLOBAL_WORKING_CONTEXT.md) is the entry point. It points to eleven modules in `contexts/`:

| Module | Scope |
|---|---|
| `ORCHESTRATION_CONTEXT.md` | Primary and Worker coordination |
| `WORKER_CONTEXT.md` | Worker startup or Primary investigation of Worker-specific conduct |
| `SESSION_CONTEXT.md` | Both roles at delegation, recording, session recovery and handoff |
| `COMMUNICATION_CONTEXT.md` | Before peer exchanges, coordinating peers, or handling messages involving a personal assistant or an unclear sender |
| `INTERRUPTION_CONTEXT.md` | Waits, pauses, blocker resolution, plan changes, resumption and cancellation |
| `RECOVERY_CONTEXT.md` | Failures, corrective attempts, significant checkpoints, restart, replacement and capability review |
| `VERIFICATION_CONTEXT.md` | Evidence, review, and reporting |
| `GIT_CONTEXT.md` | Repository safety and Git workflow |
| `FILE_CONTEXT.md` | File creation and output handling |
| `SKILL_CONTEXT.md` | Domain guidance and skill use |
| `INSTALLATION_CONTEXT.md` | Core installation and instruction updates |

Typical project layout after installation:

```text
project/
├── GLOBAL_WORKING_CONTEXT.md
├── contexts/                 # 11 Core modules
└── .agents/
    ├── scripts/              # Read-only skill comparison checks
    ├── skills/               # Bundled project skills
    └── workers/              # Optional private session notes; not installed by Core
```

For user installs, modules are stored in a content-addressed directory under `agent-context-core/contexts/` beside the user instruction file. Updated content gets a new directory, preserving previous copies. The project installer places modules in project `contexts/`.

The optional profile is shared across hosts at `~/.agents/profile/`. The Primary reads `USER_PROFILE.md` at startup when present; professional/client context and writing samples are task-specific. Workers receive only details relevant to their assigned task. See [profile guidance](profile/README.md).

| File or directory | Information you can provide |
|---|---|
| `USER_PROFILE.md` | Name, form of address and preferred communication style |
| `PROFESSIONAL_CONTEXT.md` | Current work, role and expertise |
| `CLIENT_CONTEXT.md` | Context and specific requirements for each client |
| `writing-samples/` | Sample emails, reports or writing for the agent to reference |

| Mode | Installs | Scope |
|---|---|---|
| User (default or `--agent`) | Managed Global context, modules, private workflow resources, missing profile files | Selected host's user instructions and shared user profile |
| Project (`--project`) | Global context, modules, bundled skills, comparison scripts, missing profile files | Current project plus shared user profile |

## Skills and checks

Project installation copies bundled skills into `.agents/skills/<name>/`. The bundle includes [`anthropic-skill-creator`](skills/anthropic-skill-creator/SKILL.md), for creating and improving Agent Skills. It includes its license and source attribution. Availability does not mean automatic execution. The three operational skills below also ship as private resources with user-level installations. They live in `agent-context-core/contexts/<hash>/workflows/` beside the versioned modules. Core reads them directly without registering skills in a host's personal skill directory. Changes to these resources also produce a new version directory.

| Skill | When to use it |
|---|---|
| [skill-sync](skills/skill-sync/SKILL.md) | Compare the shared and verified host project skill directories, reconcile approved differences and verify the result. Read the checker directly to avoid recursion. |
| [git-worktree](skills/git-worktree/SKILL.md) | Inspect or isolate concurrent writers, verify a baseline, integrate reviewed changes and release safe worktrees. |
| [git-delivery](skills/git-delivery/SKILL.md) | Prepare branches, inspect local status and outgoing commit IDs, review staged changes and carry out separately authorized Git actions. |

The worktree helper creates a detached worktree only on an explicit create command. The delivery inspector does not contact remotes or publish anything. Keep authorization, verification and cleanup decisions with the responsible agent under Core rules.

Some skill evaluation steps describe Claude-specific commands and tools. Use those only when Claude Code and its tools are available; optional evaluation scripts also require Python. Adapt the steps to the host or skip them when unavailable.

Core also installs two read-only checks into `.agents/scripts/`:

```sh
node .agents/scripts/check-all-skills.mjs .agents/skills <verified-host-project-skill-path>
node .agents/scripts/check-single-skill.mjs .agents/skills <verified-host-project-skill-path> <skill-name>
```

The checks compare file contents and directory structure; they do not synchronize or authorize changes. Only use a host skill path that has been explicitly supplied and verified. Review [skill guidance](contexts/SKILL_CONTEXT.md) before resolving differences. Run the all-skills check when reviewing the complete pair of directories; run the single-skill check when reviewing one named skill. Resolve a reported difference only after applying the skill guidance and receiving any approval it requires. If the relevant host path or approval is unavailable, report the blocker and leave the files unchanged.

## Security and Git safeguards

Core guidance emphasizes least access, confidentiality, prompt-injection boundaries, and secret handling. Keep personal profiles, worker notes, logs, caches, backups, and other operational data out of version control. The repository ignores profile Markdown files except `profile/README.md`, plus `.agents/workers/`.

The [Git guidance](contexts/GIT_CONTEXT.md) requires checking the destination, outgoing changes, and sensitive content before pushing. It prohibits pushing installed Core/domain copies and operational data; authorized source changes and project deliverables are distinct. Follow the repository's branch and review rules. Do not treat a clean worktree or remote secret scanner alone as proof that outgoing history is safe.

## Managed instructions

User-level installation maintains a marked Core section in the selected user instruction file, preserving surrounding text. Project installation is a separate explicit operation: it refreshes files at Core-owned project paths and leaves unrelated files intact. Do not apply custom instruction replace/merge choices to the project installer; see [installation guidance](contexts/INSTALLATION_CONTEXT.md).

## Limits

- Core provides shared operating guidance; it does not replace domain-specific context, course rubrics, project requirements, or host documentation.
- The bundled skill creator is installed only for project use. Installing Core for a user does not place it in user skill directories.
- The skill checks report structural/content differences only. They do not resolve conflicts, copy skills, or discover host directories.
- Project context loading depends on host configuration. Core does not modify host project settings.
- Coding, Research and Grading are separate packages. If a domain installer copies only `GLOBAL_WORKING_CONTEXT.md`, the eleven modules will be missing. Check that the project also contains the matching `contexts/` directory.

## Verification and development

Check package contents without creating a tarball:

```sh
npm pack --dry-run --json
```

The package uses native Node.js APIs and has no runtime dependencies. Source and issue tracking are in the [agent-context-core repository](https://github.com/AI-Agent-Context/agent-context-core).
