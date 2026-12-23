# Shared AI instructions for Google, Claude, and Copilot

- **Date:** 2026-12-23
- **Branch:** `feature/initial-model`
- **Status:** done

## Goal

Give Google (Gemini Code Assist, Gemini CLI, and Antigravity), Claude Code, and GitHub Copilot one
accurate, lightweight set of repository instructions that loads automatically when a chat starts.
Replace stale Copilot and coding-standards files that describe an older, fictional layout with the
actual `lazy-api` architecture and rules.

## Key decisions

| Topic | Decision | Why |
| --- | --- | --- |
| Single source of truth | Store shared startup context in `AGENTS.md` (about 4-8 KB) | Antigravity, Copilot, and modern coding agents read `AGENTS.md` directly; keeping it concise avoids context bloat and stays well below per-file rule caps. |
| Thin tool wrappers | Keep `GEMINI.md`, `CLAUDE.md`, and `.github/copilot-instructions.md` short and pointing to `AGENTS.md` | Avoids drift and conflicting rules, especially because Copilot can load `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, and `.github/copilot-instructions.md` together. |
| Deep-dive docs | Link to `README.md`, `.github/instructions/code-standards.instructions.md`, and generated reports instead of duplicating them | Keeps every chat startup fast while letting agents read full details when needed. |
| Stale `.github` files | Rewrite `.github/instructions/code-standards.instructions.md` and `.github/pull_request_template.md` | Today they reference `apps/api`, `model/`, `packages/`, `tests/`, Mongoose, Stencil, Playwright, and `.js` extensions, which do not match this repository. |
| Optional Gemini files | Add `.aiexclude` only; skip `.gemini/styleguide.md` and `.gemini/settings.json` | Excludes secrets, runtime state, build outputs, and large/duplicated generated files from Gemini Code Assist indexing without changing `package.json` or adding unused review/CLI configs. |
| Plan summary rule | Move the written convention into `AGENTS.md` and keep `.claude/settings.json` as Claude's reminder hook | Ensures Gemini and Copilot follow the same `docs/plans/` convention even though the `ExitPlanMode` hook only runs in Claude Code. |

## What will be done

1. Write this plan summary in `docs/plans/2026-12-23-shared-ai-instructions.md`.
2. Populate `AGENTS.md` with the real stack, folder map, generated/protected files, key invariants (auth, `x-system` isolation, browser-safe `src/rules/`, pure `src/web/app/ui/`, NgRx facades, `Result<T, E>`), `.ts` ESM imports, `@api/*` aliases, commands, and doc pointers.
3. Add `GEMINI.md` (`@AGENTS.md`), update `CLAUDE.md` (`@AGENTS.md` plus the Claude hook note), and replace `.github/copilot-instructions.md` with a concise pointer to `AGENTS.md` and `.github/instructions/code-standards.instructions.md`.
4. Rewrite `.github/instructions/code-standards.instructions.md` (with optional `applyTo` frontmatter) and `.github/pull_request_template.md` to match the real Express 5, `tsoa`, `tsyringe`, Zod, Angular 22, Ionic 9, classic NgRx 22, and Jest setup.
5. Add `.aiexclude` to exclude `.env`, `data/`, build outputs, caches, `docs/repository/`, `example.open.api.yaml`, and `docs/api.html` from Gemini Code Assist indexing.
6. Verify the repository checks, mirrored repository docs, and relative links in the updated Markdown files.

## How it is verified

- `npm run check` passes (format check, ESLint with zero warnings, server and web type checks, and server and web Jest tests).
- `npm run docs:repository` copies the new and updated Markdown files into `docs/repository/` without errors (for example `AGENTS.md`, `GEMINI.md`, `CLAUDE.md`, `github/copilot-instructions.md`, and `gemini/styleguide.md` if added).
- Every relative link inside the new and updated Markdown instruction files resolves to an existing file.
- `git diff --stat` confirms the five pre-existing uncommitted files (`README.md`, `src/main.ts`, `src/server/host-markdown-docs.spec.ts`, `src/server/host-markdown-docs.ts`, `src/web/proxy.conf.json`) were not altered.

## Out of scope

- Consolidating the duplicate `@api/service/` and `@api/services/` import aliases.
- Modifying the five pre-existing uncommitted application files.
- Building a cross-tool replacement for the Claude-only `ExitPlanMode` hook in `.claude/settings.json`.
- Changing `scripts/repository-docs.ts` or `scripts/validate-md.mjs`.
