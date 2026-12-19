# Agent Context Core

Shared working rules for AI agents across projects. The Core context covers communication, collaboration, security, verification, and Git workflow. It does not include domain-specific skills.

For agent-assisted installation, have the agent read the complete [Core](GLOBAL_WORKING_CONTEXT.md) and follow the [installation guidance](contexts/INSTALLATION_CONTEXT.md) before changing instructions or running the installer.

Core loads role and task instructions from the module directory specified in the Global file. Keep that directory with the entry file when copying Core manually. User-level installs store modules under `agent-context-core/contexts/<content-hash>/` beside the instruction file. Updates preserve previous versions and refuse to overwrite locally modified modules.

Both install modes initialize missing [personal profile](profile/README.md) files in the current user home without replacing existing data. Project installation also provides two read-only skill checks in `.agents/scripts/`. See [skill synchronization](contexts/SKILL_CONTEXT.md) for their scope and use.

The primary creates and maintains a private Markdown worker table for its own session under `.agents/workers/` when a session can be reliably identified. Treat it as operational data and exclude it from version control; do not stage, commit or push it. Worker reports, user-controlled escalation and review are described in [coordination](contexts/ORCHESTRATION_CONTEXT.md) and [verification](contexts/VERIFICATION_CONTEXT.md).

## Install into a project

Run this from the root of the project where you want the context file:

> [!WARNING]
> Before updating with `--project`, save a separate backup of any Core context files you have customized because the installer overwrites their entire contents.

```bash
npx --package="git+https://github.com/AI-Agent-Context/agent-context-core.git#main" -- agent-context-core --project
```

The command downloads Core directly from GitHub and installs `GLOBAL_WORKING_CONTEXT.md`, its sibling `contexts/` directory, bundled skills under `.agents/skills/<name>/`, and skill-check scripts under `.agents/scripts/` into the project. Bundled skills are available to the agent but are not automatically executed. Project installation does not change user-level instructions or settings. On each run, it restores missing Core files and replaces modified regular files at those exact Core paths, with a warning; it preserves unrelated, extra, or renamed files and does not delete files or use a manifest. It preserves personal profile data and worker records. Symlink destinations and paths are rejected.

Requires Node.js `^18.17.0` or `>=20.5.0`. In PowerShell, use `npx.cmd` instead of `npx` if script execution is disabled.

## Install always-on instructions (optional)

To add Core's managed instruction block to user-level instructions instead, run this from any directory. With no arguments, it targets Codex:

```bash
npx --package="git+https://github.com/AI-Agent-Context/agent-context-core.git#main" -- agent-context-core
```

Choose another supported agent explicitly:

```bash
npx --package="git+https://github.com/AI-Agent-Context/agent-context-core.git#main" -- agent-context-core --agent claude-code
npx --package="git+https://github.com/AI-Agent-Context/agent-context-core.git#main" -- agent-context-core --agent copilot-cli
npx --package="git+https://github.com/AI-Agent-Context/agent-context-core.git#main" -- agent-context-core --agent gemini-cli
```

PowerShell users with script execution disabled should use `npx.cmd` for these commands as well.

| Agent | User-level instruction file |
|---|---|
| Codex | ~/.codex/AGENTS.md (CODEX_HOME overrides ~/.codex) |
| Claude Code | ~/.claude/CLAUDE.md (CLAUDE_CONFIG_DIR can override ~/.claude) |
| GitHub Copilot CLI | ~/.copilot/copilot-instructions.md (COPILOT_HOME can override ~/.copilot) |
| Gemini CLI | ~/.gemini/GEMINI.md |

The installer keeps any text outside its marked Core section. Re-running it updates that section in place. It refuses symlink destinations and malformed or duplicated markers rather than replacing user instructions.

The file name and loading behavior are agent-specific: Codex reads global AGENTS.md; Claude Code uses CLAUDE.md; Copilot CLI has user-level custom instructions; Gemini CLI loads global GEMINI.md. This installer configures only the selected agent. See the Codex guide at https://developers.openai.com/cookbook/examples/gpt-5/codex_prompting_guide, Claude Code memory guide at https://code.claude.com/docs/en/memory, Copilot CLI custom instructions at https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-custom-instructions, and Gemini CLI context files at https://geminicli.com/docs/cli/gemini-md/.

## Use with domain packages

Core is the single source for shared context. The Coding package depends on Core and copies `GLOBAL_WORKING_CONTEXT.md` into the project root with `CODING_CONTEXT.md` and its included skills. It does not change agent-wide settings or load the context automatically; see the [Coding installation instructions](https://github.com/AI-Agent-Context/agent-context-coding#readme). The Research package also depends on Core for its shared context.
