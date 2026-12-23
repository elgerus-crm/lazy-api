# CRM and ERP data model

- **Date:** 2026-12-23
- **Branch:** `feature/initial-model`
- **Status:** done

## Goal

Add the business entities that CRM and ERP products have in common, with example data and pages. This shows what the
application can do with table rows only, and gives later work a realistic model.

## Key decisions

| Topic | Decision | Why |
| --- | --- | --- |
| Source | Compared Salesforce, Dynamics 365, HubSpot, Siebel, Odoo and ERPNext, and kept what most of them share | One product alone has many special cases |
| Siebel | Added after the first version, from Oracle's Data Model Reference. It brought four entities: asset, entitlement, contract line and shipment | Each of them also exists in at least two other products |
| Siebel tables left out | Party, position, territory, household and the industry models | They serve access rights or single industries, not the common core |
| Customers and suppliers | One entity, `Account`, with a type | A company can be both; Odoo does the same |
| Employees | A business entity, separate from the users who sign in | Business pages must not show the user table, but records need an owner |
| Lines of documents | An entity of their own for each document | They have different fields, such as delivered or received quantities |
| Invoices | Sales, purchase and credit invoices are one entity with a type | They have the same fields |
| Activities | Tasks, calls, meetings, emails and notes are one entity | People look at them together |
| Amounts of documents | Stored, not calculated | Calculations need rules, which are a separate step |
| Endpoints | The existing view endpoints, through a view for each entity | A new entity needs no server code |
| Page templates | Four shared ones: list, list with form, record, document | Pages with the same purpose look the same |
| Menu | Grouped by area, with a new field `menuGroup` in the view table | More than twenty entries in one list are hard to read |
| Report | `docs/business-model-report.md`, generated from `openapi.yaml` and the tables | It cannot become outdated; a test compares it |

## What will be done

1. Describe the entities in `openapi.yaml` and generate their classes and documentation.
2. Add example rows, page templates and views to `examples/`.
3. Add groups to the menu.
4. Generate the report with `scripts/generate-business-model-report.ts`.

## How it is verified

- `npm run check` and both builds pass.
- Tests check that every reference in the examples exists, that amounts of documents add up, and that every
  entity can be listed, read, created and changed through its view.
- In a real browser: open pages of each template.

## Out of scope

- Rules and calculations, such as totals or stock levels.
- Turning a lead into an account, or a quote into an order.
- Accounting, manufacturing, payroll, time sheets, and prices by quantity or currency conversion.
- Adding lines on the page of their document; they have pages of their own.
