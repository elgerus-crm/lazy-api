# Phase 12: Navigation

- **Status:** draft

## Goal and prerequisites

Reach every view without typing its address. Needs phase 8; administration pages need phase 10.

## References

- `examples/view.json`
- `UiViewShellComponent`, which has the header

## Detailed design

- An endpoint returns the views that the user may open, so new views appear by themselves. The rules of
  `UiViewService.isInArea` decide which ones.
- A side menu shows them. A start page is the alternative.
- Leaving a page must ask about unsaved changes, as `confirmUnsavedChanges` does today.

## Acceptance criteria

- [ ] A new view appears in the menu after adding its row.
- [ ] Only administrators see system views.
