# Phase 12: Navigation

- **Status:** done, see `docs/plans/2026-12-23-phase-12-navigation.md`

## Goal and prerequisites

Reach every view without typing its address. Needs phase 8; administration pages need phase 10.

## References

- `examples/view.json`
- `UiViewShellComponent`, which has the header

## Learned in phase 10

- System views are at `/system/view/<viewId>`; `toViewPath` builds the address from the area of a view.
- The endpoint for the menu must therefore return the area of each view.

## Learned in phase 11

- A contact opens from its account in its own page. Only the back button of the browser leads back.

## Detailed design

- An endpoint returns the views that the user may open, so new views appear by themselves. The rules of
  `UiViewService.isInArea` decide which ones.
- A side menu shows them. A start page is the alternative.
- Leaving a page must ask about unsaved changes, as `confirmUnsavedChanges` does today.

## Acceptance criteria

- [x] A new view appears in the menu after adding its row.
- [x] Only administrators see system views.
