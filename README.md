# Agent Context Core

Shared working rules for AI agents across projects. The Core context covers communication, collaboration, security, verification, and Git workflow. It does not include domain-specific skills.

For agent-assisted installation, have the agent read the complete [Core](GLOBAL_WORKING_CONTEXT.md) and follow its installation guidance before changing instructions or running the installer.

## Install into a project

Run this from the root of the project where you want the context file:

```bash
npx --package="git+https://github.com/AI-Agent-Context/agent-context-core.git#main" -- agent-context-core --project
```

The command downloads Core directly from GitHub and copies `GLOBAL_WORKING_CONTEXT.md` into the project root. It does not modify `AGENTS.md` or other agent-wide instruction files. The agent must be configured separately to load this project file.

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
