# Table of contents in the README

- **Date:** 2026-12-23
- **Branch:** `feature/initial-model`
- **Status:** done

## Goal

The README is long and has no overview. It gets a table of contents that is always there and always current, with links
that work on GitHub and in the development docs.

## Key decisions

| Topic | Decision | Why |
| --- | --- | --- |
| How it is written | A script generates it from the headings | A table written by hand soon differs from the text |
| When it is updated | On each commit of the README, when `npm run dev` starts, and with `npm run docs:toc` | Nobody has to remember it |
| Safety net | A test fails if the table is missing or old | Commits made without the hook are found too |
| Link addresses | The script and the docs page share one function that follows GitHub's rules | The same link works in both places |
| Which files | Only `README.md` | The other files are short or read by tools |

## What will be done

1. Generate the table from `##` and `###` headings (`scripts/readme-toc.ts`, `npm run docs:toc`).
2. Run it on commits through `lint-staged`, and before the copies in `docs/repository/` are made.
3. Give headings in the development docs an id, so that links to a section work (`src/server/host-markdown-docs.ts`).

## How it is verified

- `npm run check` passes, including a test that `README.md` is current.
- On a running server, every link in the table leads to a heading of the page.

## Out of scope

- Tables of contents in other Markdown files.
