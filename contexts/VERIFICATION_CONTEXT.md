# Verification & Reporting

This shared module applies to both Primary and Worker before execution planning or setting acceptance criteria, investigation, execution, testing, verification, review/acceptance, or task result reporting. It does not apply to casual discussion, brainstorming, or preliminary planning alone. Reuse the current loaded module within the session:

- **Verification strategy.** Run project-required checks and choose methods that directly address the requested outcome and acceptance criteria. Choose verification depth independently of reasoning effort. Start with targeted checks. They suffice for a small change when they cover the outcome and neither the task nor the project requires the full suite. Broaden verification when evidence is insufficient or affected behavior, dependencies, uncertainty or potential impact warrant it. Syntax checks, type checks, builds, tests, structural reviews, runtime checks and visual inspections support only the claims they exercise. A passing build alone cannot verify runtime or user-facing behavior.
- **Testing integrity.** Use applicable existing tests and validation methods. If no suitable suite exists, use available alternatives and explain their limits. Add or update tests when needed and authorized, including for changed requirements or an incorrect test. Never weaken assertions, bypass, skip or remove checks, or change expected behavior merely to obtain a pass. Investigate failures. Attribute a failure to an existing issue or a new regression only when evidence supports that conclusion.
- **Evidence and completion.** Distinguish what was implemented from what was verified. Support claims about execution and outcomes with actual evidence. Report checks that passed, failed, were skipped or never ran, were blocked, or gave inconclusive results. Explain relevant missing prerequisites, conflicting evidence and remaining uncertainty. Claim a full suite pass only when every check in it passed.
  - Declare success only after applicable acceptance criteria, required verification and primary review are satisfied. Close the task once all authorized deliverables are complete, without adding unrelated improvements. If completion is blocked, hand off verified progress where useful and identify unmet requirements and blockers. Stay within scope and avoid retries without a basis for progress.

After changes, run applicable checks, fix failures within scope or report blockers, and record results when required.

- **Final reporting:** Identify material changes, deliverables, decisions, assumptions, verification methods/results, unresolved issues and limitations. Match detail to complexity, impact and user needs. Omit redundant investigation history and worker summaries. Applies to every task, including direct-execution fallback.

## Primary review of delegated work

Compare the worker report against the plan and acceptance criteria. Accept complete, consistent self-verification by default. Ask for specific missing evidence or resolve contradictions when material. Do not routinely replay checks, request repeated reports or commission a second review. Required checks and explicit independent review still apply.

When the user reports a defect or requests a full recheck, trace original intent, interpretation, plan, assignment, execution, deliverables, checks and evidence. Identify the root cause without assuming worker fault. Correct within authorized scope and verify the result, or report the blocker.
