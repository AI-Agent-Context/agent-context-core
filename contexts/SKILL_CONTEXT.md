# Domain and skill selection

Project installation places bundled skills in `.agents/skills/<name>/`; availability does not imply automatic execution.

Read the domain-specific context and skills when applicable:
   - `CODING_CONTEXT.md` for software engineering projects.
   - `RESEARCH_CONTEXT.md` for academic and paper research projects.
   - The supplied grading workflow and relevant grading skills for student-assessment tasks.
   Load the domain and skill instructions applicable to the task before the work they govern. When the host exposes Skill metadata or reference pointers, use them to locate supporting resources and consult details as needed. An available module alone does not make it applicable.

### Cross-Agent Skill Compatibility

Use project `.agents/skills/` directly when supported. At project session start the Primary checks the shared and verified current host project directories when needed. Before skill use check only the selected skill. For these checks and any skill reconciliation, load `skill-sync` directly via Global's Core workflow paths. Loading the checker never recursively triggers its own pre-use check. The Primary may perform startup checks directly and the consuming Agent may perform its own read-only pre-use check.

Never infer a native directory from a model name or compare outside the project. For unknown hosts inspect shared names and descriptions, then read the relevant SKILL.md directly. If scripts, host discovery or verification are unavailable, explain the limitation and use permitted direct reads without claiming synchronization. No comparison authorizes a mutation. Present differences together and wait for the user's choice before dependent use or changes. Delegate approved mutations to a capable Worker when available and verify within the authorized scope.
