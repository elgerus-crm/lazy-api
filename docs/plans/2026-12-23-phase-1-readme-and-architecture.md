# Phase 1: README and architecture

- **Date:** 2026-12-23
- **Branch:** `feature/initial-model`
- **Status:** done

## Goal

Describe the target architecture of the metadata-driven UI in the README, so that the later phases in
`docs/plans/ui-metadata/` use the same terms. The README must also make clear what exists today and
what is only planned. This phase changes documentation, not code.

## Key decisions

| Topic | Decision | Why |
| --- | --- | --- |
| Planned and existing parts | The class and API tables have a "State" column | Most of the architecture is not built yet, and readers could take it for finished |
| Introduction | Rewritten | It presented the Angular application and the storage as existing |
| Comments in code | Exported classes, interfaces and services need a TSDoc comment; obvious methods do not | The standards discouraged such comments, which contradicted the new rule |
| Existing code | Not updated to the comment rule now | The rule applies to new and changed code |
| Sample data folder | The phase plans say `examples/` | The folder was renamed, and the old text pointed the script at a folder that no longer exists |

## What will be done

1. Correct the introduction, the class names, the scripts and the import aliases in `README.md`, and
   add an "Architecture" section.
2. Replace the comment rule in `.github/instructions/code-standards.instructions.md`.
3. Correct the folder name in the phase plans, and record two problems found while checking the README:
   the view endpoint returns `500`, and examples are not injected because the file names do not match.
   Phase 2 fixes both.

## How it is verified

- `git diff README.md` shows that no existing section is lost.
- Everything the README marks as existing is found in the repository, and its links work.
- `npm run check` shows no new failures. It already failed before this phase, in the type check and two
  test files; phase 2 fixes that.

## Out of scope

- Changes to code, `openapi.yaml` or configuration.
- `.github/copilot-instructions.md`, because it depends on decisions that were open during this phase:
  which NgRx store to use and where the Angular application lives.
