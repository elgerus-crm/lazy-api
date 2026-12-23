# lazy-api

@AGENTS.md

## Claude Code notes

- A `PostToolUse` hook on `ExitPlanMode` in `.claude/settings.json` runs
  `scripts/plan-summary-hook.ts` to remind you to write approved plan summaries to
  `docs/plans/<YYYY-MM-DD>-<topic>.md` following `docs/plans/TEMPLATE.md`. Follow the rule in
  `AGENTS.md` even when the hook does not fire.
