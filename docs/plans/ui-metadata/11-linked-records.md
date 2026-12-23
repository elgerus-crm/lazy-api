# Phase 11: Linked records

- **Status:** done, see `docs/plans/2026-12-23-phase-11-linked-records.md`

## Goal and prerequisites

Show the records that belong to the open one, such as the contacts and addresses of an account. Needs phase 8.

## References

- `EntityLinkService` from phase 5
- `account-contacts` and `account-addresses` in `examples/business_model_object.json`

## Detailed design

- The server already sends linked records if a view item names the link in `objectItem`. `selectItems` in
  `page.selectors.ts` leaves these items out.
- `selectRows` reads only the main entity. It needs the rows of each linked item.
- Choices are loaded only for the main entity.
- Decide whether a row opens the linked record in its own view.

## Acceptance criteria

- [x] The page of an account lists its contacts and addresses.
- [x] Linked records cannot be changed on that page.
