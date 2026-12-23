# Phase 8: Angular and Ionic components

- **Status:** draft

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

Every component uses `OnPush`, receives data through `input()` and reports events through `output()`.
None uses the store, HTTP or business rules. The only exception is the routed page, which connects the
facade to the components; the brief calls this a container.

| Component | Purpose |
| --- | --- |
| `ViewPage` | Container: reads the route and uses the facade |
| `UiViewShellComponent` | `ion-header`, central flexbox area and `ion-footer` |
| `UiViewItemComponent` | One view item in its slot |
| `UiControlComponent` | Chooses the control for a `controlType` |
| `TextControl`, `SelectControl`... | One small component per Ionic control |

```ts
export class UiViewShellComponent {
  readonly view = input.required<EntityData<IUiView>>();
  readonly slots = input.required<ITemplateSlot[]>();
  readonly controlEvent = output<IControlEvent>();
}

export const CONTROL_COMPONENTS: Record<ControlType, Type<unknown>> = {
  text: TextControl,
  textarea: TextareaControl,
  select: SelectControl,
  checkbox: CheckboxControl,
  toggle: ToggleControl,
  date: DateControl,
  button: ButtonControl,
};
```

- **Slots:** items are placed by `slotNumber`, not by their position in the array. An item without a
  valid slot is reported in the console and shown at the end, never dropped.
- **Small screens:** slots stack in one column.
- **Accessibility:** every control has a label, and error messages are linked to their control.
- **Stencil:** Ionic's controls are already Stencil components with Angular wrappers. A separate Stencil
  library is only needed if we write our own controls.

## Files to create or modify

- `src/web/app/ui/`: the components above, with specs

## Acceptance criteria

- [ ] A new view with existing control types needs only new table rows.
- [ ] No component in `ui/` imports the store, `HttpClient` or a facade.
- [ ] Each control type has a test for its value and its events.
- [ ] The page can be used with only the keyboard.
