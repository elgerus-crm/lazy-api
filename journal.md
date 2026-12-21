# Prompt Journal

Each entry records a concise summary of an AI request/session and the pull
request it produced. This is a summary journal, not a verbatim transcript.
Entries are added to the same change as the work and updated with the final PR
link before that PR is ready for human review.

## 2026-12-21 — Starting the Node.js and TypeScript CRUD API

- **Request:** Build a small CRUD API in this repository with Node.js and
  TypeScript, JSON-file storage, a path to migrate stacks, automated tests, and
  an issue-to-PR workflow. Keep merge decisions with the maintainer.
- **Session summary:** Established the initial API and test scaffold, documented
  the repository workflow, and set up Copilot instructions to keep changes
  reviewable and never merge PRs automatically.
- **Pull request:** [#1](https://github.com/elgerus/lazy-api/pull/1) (draft; maintainer decision required).

## 2026-12-21 — Preventing secrets from entering commits

- **Request:** Add commit-time secret checks and a GitHub pull request check.
- **Session summary:** Added a fail-closed Gitleaks pre-commit hook, a pinned
  GitHub Actions scan, and setup steps that install and enable the hook for
  Copilot coding sessions.
- **Pull request:** [#1](https://github.com/elgerus/lazy-api/pull/1) (draft; maintainer decision required).
