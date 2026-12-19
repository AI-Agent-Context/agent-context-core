# User profile

Core installers create these shared, optional files under `~/.agents/profile/` when they are missing. Existing files are preserved.

- `USER_PROFILE.md`: Read by the primary agent at startup when present.
- `PROFESSIONAL_CONTEXT.md` and `CLIENT_CONTEXT.md`: Read only when relevant to the task.
- `writing-samples/email.md`, `academic.md`, `report.md`, and `communication.md`: Examples to consult only when the task calls for that style.

Workers should receive only profile details needed for their assigned task. Keep personal information in this directory; it is outside the project and must not be committed.
