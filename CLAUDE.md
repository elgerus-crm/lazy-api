# lazy-api

## Plan summaries

After a plan is approved, and before implementing it, write a summary to
`docs/plans/<YYYY-MM-DD>-<topic>.md` following `docs/plans/TEMPLATE.md`. Write it for someone who
has not read the chat: plain language, key decisions with their reason, no back-and-forth. If the
plan is revised, update its existing file. A hook in `.claude/settings.json` gives this reminder;
follow the rule even when it does not fire.

## Code

- TypeScript is the default language, including for scripts. Standards:
  `.github/instructions/code-standards.instructions.md`.
- Never edit `src/generated`. Change `openapi.yaml` or `templates/`, then run `npm run generate`.
- Cover code with Jest unit tests where possible, in `*.spec.ts` files next to the source. Keep
  command-line entry points thin and put the logic in importable modules.
- Run `npm run check` before finishing (format, lint, types, tests).
