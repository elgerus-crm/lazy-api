# Phase 8: Angular and Ionic components

- **Status:** done, see `docs/plans/2026-12-23-phase-8-controls-layout-lists-and-new-records.md`

## Goal and prerequisites

Draw any view from its metadata. Needs phase 7.

## References

- `src/web/`, template slots and controls from phase 3
- `.github/copilot-instructions.md`, sections 5 and "API-Driven UI"

## Learned in phase 2

- The application works without `zone.js`, so components must keep their state in signals.
- Ionic 9 exports its standalone components directly from `@ionic/angular`.
- `ViewPage` draws every control as a text field. This part moves to `UiControlComponent`.

## Learned in phase 3

- Every control has a `controlType`, and `ControlType` in `openapi.yaml` lists the possible ones.
- `examples/view_template_slot.json` has one slot for each page template.

## Learned in phase 5

- `entityObject` contains the main entity first and then linked entities by item id, with several rows
  each. `getEntity` in `view-values.ts` uses only the first, and the page mixes the controls of all items.
  Change both before a view with an `objectItem` is added to the examples.
- The "Credit limit" control is a text field. `controlType` has no value for numbers yet.

## Learned in phase 6

- A list is a `UiView` whose main entity has several `uiEntityItems` and a `total`. The page does not draw lists
  yet, and `getValues` in `view-values.ts` would mix the rows.
- Role, organization, position and responsibility are text fields that need an id. Their targets are marked with
  `x-references`; use this to offer a choice, for example through the `choices` of an attribute.
- Views of system tables use `/api/v1/system/view`, so `ViewApiService` must know the area of a view.

## Learned in phase 7

- `selectControls` returns each control with its view item, value and message. Pass this to
  `UiControlComponent`; the page connects its outputs to `UiViewFacade.change` and `use`.
- The page sends `focus`, `blur`, `change` and `keyChange`. Buttons need `click`, and `mouseOver` is missing too.
- Every control that shows an error text needs the four classes in `invalidClasses` of `ViewPage`.
- The store holds one view at a time. Going back to a page loads it again.
- The state has one value per attribute name, so it cannot hold the rows of a list or of linked items yet.
- New records are not checked while editing: the events endpoint needs a saved one.
- In tests, Ionic's error text also has `role="alert"`. Search for `p[role=alert]` to find the message of the page.

## Detailed design

Every component in `src/web/app/ui` receives data through `input()` and reports events through `output()`. A lint rule
forbids the store, the router and HTTP there. `ViewPage` connects the components to the address and to
`UiViewFacade`.

| Component | Purpose |
| --- | --- |
| `UiViewShellComponent` | Header, slots, and a footer with buttons and messages |
| `UiFormComponent` | The controls of a form |
| `UiListComponent` | Records as a table, with pages |
| `UiControlComponent` | Chooses the component for a `controlType` |
| `controls/*.control.ts` | One per `controlType`; `UiControlDirective` has what they share |

- **Data:** `selectPage` combines the open record and the list into one `IPageState`. The components draw only this.
- **Layout:** `toLayout` places items by `slotNumber`. Items without a slot come last and are reported.
- **Selected record:** in a list view it is in the query. Ionic builds a new page for each path, which would replace
  the list.
- **Previous and next:** the page loads the first 200 records of the view. Every page replaces the one before it, so
  that Ionic does not keep one for each record.
- **Closing:** Ionic creates the next page before it removes the last. A page therefore closes the open record only if
  no other page has taken over.
- **Choices:** `ViewChoicesService` on the server loads them. A list row gets only its own.
- **New records:** the server sends an empty record with the id `''`; the address contains `new`.

## Files to create or modify

- `src/web/app/ui/`: the components above, with specs
- `src/web/app/view/`: `list.*.ts`, `page.selectors.ts`, `view-path.ts`, `unsaved-changes.guard.ts`
- `openapi.yaml`, `src/services/view-builder.ts`, `src/services/view-choices.service.ts`

## Acceptance criteria

- [x] A new view with existing control types needs only new table rows.
- [x] No component in `ui/` imports the store, `HttpClient` or a facade.
- [x] Each control type has a test for its value and its events.
- [x] The page can be used with only the keyboard.
