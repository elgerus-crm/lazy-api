# Sign in with GitHub

- **Date:** 2026-12-23
- **Branch:** `feature/initial-model`
- **Status:** done

## Goal

Only known people can use the application. They sign in with their GitHub account and must be on a list in
the application, which also says who is an administrator. Until now, anyone who could reach the server could
read and change accounts.

## Key decisions

| Topic | Decision | Why |
| --- | --- | --- |
| Who may sign in | People on a list in the application | Chosen by the project owner instead of everyone with access to the repository |
| What is protected | Every data endpoint | One check in front of all of them, so a new endpoint cannot be left open by mistake |
| GitHub app | An OAuth App that asks for no permissions | The application only needs to know who the user is |
| Who a user is | Their GitHub number | A username can be changed and then taken by someone else |
| Where the list is | `data/user.json`, which Git ignores | It holds personal data, and each installation has its own users |
| Session | A signed cookie for 8 hours with only the user's id | It survives a restart; the list is read on every request, so removing someone works immediately |

## What was done

1. Describe the user and the sign-in endpoints in `openapi.yaml`.
2. Add the sign-in, the session and the check for all other endpoints in `src/auth`.
3. Add the command `npm run user:add -- <github-username> [administrator]`.
4. Add a sign-in page, the user's name and a "Sign out" button to the web application.
5. Explain the setup in the README and `.env.example`, and update the plans of the later phases.

## How it was verified

- `npm run check` and both builds pass.
- Tests with a fake GitHub cover a successful, a cancelled and a manipulated sign-in, and an unknown user.
- Every endpoint in `openapi.yaml`, apart from the sign-in itself, returns 401 without a session.
- In a real browser with a fake GitHub: sign in, save, sign out, and a session that ends while saving.
- The sign-in with the real GitHub needs the project owner's GitHub app, so it is not tested yet.

## Out of scope

- The administrator endpoints and a page to manage users, which come in phase 6.
- Other sign-in providers, more roles, and production hosting.
