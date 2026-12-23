# Production phase 7: business rules

- **Date:** 2026-12-23
- **Branch:** `feature/initial-model`
- **Status:** done

## Goal

The server refuses records that make no sense, such as an invoice that is due before its own date. Until now, only accounts
had a rule. Part of [Production readiness](2026-12-23-production-readiness.md).

## Key decisions

| Topic | Decision | Why |
| --- | --- | --- |
| Dates | The end, delivery or due date is not before the start, order or invoice date. The same day is allowed | An invoice can be due at once |
| Where the message appears | Always at the later date, also if the user changed the first one | One place for one problem |
| Quantities | Above 0 in lines, not 0 in stock movements | An adjustment of the stock can be negative |
| Leads | A converted lead needs its account | Otherwise nobody can find the customer |
| Amounts, discounts and email addresses | No new rules | `openapi.yaml` already limits them; tests now cover this |
| Old records | A rule runs only if one of its fields changes | Nobody has to repair an old record to change its name |

## What will be done

1. Rules in `src/rules/`, registered in `src/rules/rules.ts`.
2. A row in `examples/entity_event.json` for each field that a rule uses. The page then checks it while someone edits.

## How it is verified

- `src/rules/rules.spec.ts` tests each rule, and that all example records follow them.
- `src/business-rules.spec.ts` tries to save wrong records through the API.
- `npm run check`, both builds and `npm run test:e2e` pass.

## Out of scope

- Rules that need other records, such as totals of an order, and rules that run in the browser.
- Dates of campaigns, entitlements and project tasks.
