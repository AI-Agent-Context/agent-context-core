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


## Install in a project

Run this command from the project root.

> [!WARNING]
> Before updating with `--project`, back up customized Core files. The installer will list every existing Core file that differs and ask `Do you want to continue? [y/N]` before writing.

```sh
npx --package="git+https://github.com/AI-Agent-Context/agent-context-core.git#main" -- agent-context-core --project
```

It installs the Global context, its seven modules, project skill checks, and bundled skills. It does not modify user-level or global agent instructions. Configure the host to load `GLOBAL_WORKING_CONTEXT.md`; the installer does not configure project auto-loading.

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

The [Primary](contexts/ORCHESTRATION_CONTEXT.md) agrees on scope and acceptance criteria with the user. It may inspect sources directly for planning and review. When capable [Workers](contexts/WORKER_CONTEXT.md) are available, they handle technical investigation, implementation and tests. Otherwise the Primary can perform authorized work directly and reports that fallback.

The user chooses the worker model when the host offers a choice. Core reuses session preferences and asks before changing an active assignment’s configuration. Workers handle assigned-scope work; material decisions go to the Primary. A peer question pauses its requester, but an unresolved decision pauses the whole workflow, including independent work. Workers continue through completion and report evidence; timeout is never approval.

**Example.** For an installer bug, a Worker reproduces the failure, fixes it and reports the [checks and evidence](contexts/VERIFICATION_CONTEXT.md). The Primary compares the report with the agreed criteria without routinely rerunning tests. If the user reports a defect, the team revisits the original request, plan, implementation and evidence.

## What Core installs

The [Global Working Context](GLOBAL_WORKING_CONTEXT.md) is the entry point. It points to seven modules in `contexts/`:

| Module | Scope |
|---|---|
| `ORCHESTRATION_CONTEXT.md` | Primary and Worker coordination |
| `WORKER_CONTEXT.md` | Delegated task handoff and execution |
| `VERIFICATION_CONTEXT.md` | Evidence, review, and reporting |
| `GIT_CONTEXT.md` | Repository safety and Git workflow |
| `FILE_CONTEXT.md` | File creation and output handling |
| `SKILL_CONTEXT.md` | Domain guidance and skill use |
| `INSTALLATION_CONTEXT.md` | Core installation and instruction updates |

Typical project layout after installation:

```text
project/
├── GLOBAL_WORKING_CONTEXT.md
├── contexts/                 # Seven Core modules
└── .agents/
    ├── scripts/              # Read-only skill comparison checks
    ├── skills/               # Bundled project skills
    └── workers/              # Optional private session notes; not installed by Core
```

For user installs, modules are stored in a content-addressed directory under `agent-context-core/contexts/` beside the user instruction file. Updated content gets a new directory, preserving previous copies. The project installer places modules in project `contexts/`.

The optional profile is shared across hosts at `~/.agents/profile/`. The Primary reads `USER_PROFILE.md` at startup when present; professional/client context and writing samples are task-specific. Workers receive only details relevant to their assigned task. See [profile guidance](profile/README.md).

| Mode | Installs | Scope |
|---|---|---|
| User (default or `--agent`) | Managed Global context, modules, missing profile files | Selected host's user instructions and shared user profile |
| Project (`--project`) | Global context, modules, bundled skills, comparison scripts, missing profile files | Current project plus shared user profile |

## Skills and checks

Project installation copies bundled skills into `.agents/skills/<name>/`. The current bundled skill is [`anthropic-skill-creator`](skills/anthropic-skill-creator/SKILL.md), for creating and improving Agent Skills. It includes its license and source attribution. Availability does not mean automatic execution. User-level installation does not install skills.

Some skill evaluation steps describe Claude-specific commands and tools. Use those only when Claude Code and its tools are available; optional evaluation scripts also require Python. Adapt the steps to the host or skip them when unavailable.

Core also installs two read-only checks into `.agents/scripts/`:

```sh
node .agents/scripts/check-all-skills.mjs .agents/skills <verified-host-project-skill-path>
node .agents/scripts/check-single-skill.mjs .agents/skills <verified-host-project-skill-path> <skill-name>
```

The checks compare file contents and directory structure; they do not synchronize or authorize changes. Only use a host skill path that has been explicitly supplied and verified. Review [skill guidance](contexts/SKILL_CONTEXT.md) before resolving differences.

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
- Coding, Research and Grading are separate packages. If a domain installer copies only `GLOBAL_WORKING_CONTEXT.md`, the seven modules will be missing. Check that the project also contains the matching `contexts/` directory.

## Verification and development

Check package contents without creating a tarball:

```sh
npm pack --dry-run --json
```

The package uses native Node.js APIs and has no runtime dependencies. Source and issue tracking are in the [agent-context-core repository](https://github.com/AI-Agent-Context/agent-context-core).
