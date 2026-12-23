# Phase 7: NgRx store and reactive view services

- **Status:** draft

## Goal and prerequisites

Keep the open view in one client store and react to every change in it. Needs phase 6 and an answer to
open question 2. This design assumes the classic NgRx store.

## References

- `src/web/` from phase 2
- `IUiView`, `IUiViewItem` and `IUiViewEntity` in `src/generated`
- Rules and event table from phase 5

## Learned in phase 2

- `ViewPage` holds the view, the values and the status. This state moves to the store.
- The functions in `src/web/app/view/view-values.ts` do not depend on Angular and can be used in reducers
  and selectors.
- Opening another view already cancels the previous request; keep the test.

## Learned in phase 4

- `withChanges` in `view-values.ts` sends only the changed attributes. The store must therefore keep the
  loaded values next to the edited ones.
- If two users change the same field, the last save wins and nobody is warned.

## Learned in phase 5

- `runRules` and `EntityBusinessLogicService` in `src/rules` work in the browser. Add the alias `@api/rules/`
  to `src/web/tsconfig.json` and `jest.web.config.js`.
- Rules need typed values and the whole entity, but a view contains text and only the fields with a control.
  `creditNeedsActiveAccount` needs `status`, which the example view does not have. Decide whether the view
  sends these fields too, or whether the server checks such rules through the events endpoint.
- `fromText` in the server's `UiViewService` converts text to numbers and booleans. Share it with the browser.
- `businessLogic` of an attribute is still empty. Fill it, or remove it if the event table is enough.

## Learned from the sign-in

- `signInInterceptor` opens the sign-in page when loading returns 401. A save that returns 401 stays on the
  page, so the store must keep the edited values.
- `UserMenuComponent` loads the user itself. Move this to the store as well.

## Learned in phase 6

- `POST /api/v1/view/{viewId}/{entityId}/events` runs the rules on the server with the unsaved values. It solves the
  missing `status` from phase 5. It needs a saved record, so a new one is checked only when it is created.
- It also reports wrong values, in every field that was sent. Show only those that the user has already left.
- Errors have a list `errors` with `field` and `message`. The type is `IProblem` in
  `src/model/metadata/general/problem.ts`, which replaces the `IRuleResult` in the design below.
- `signInInterceptor` handles 401 only. A 403 needs its own message.

## Detailed design

**The store holds plain data, not class instances.** NgRx expects state that can be serialised, and
classes such as `BusinessModelUiViewEntity` have methods and a private service. State therefore uses
`EntityData<...>` of the generated interfaces (see phase 2), and services create the classes when they need their behaviour.

```ts
export interface IViewState {
  view: EntityData<IUiView> | null;
  status: 'idle' | 'loading' | 'saving' | 'error';
  errors: IRuleResult[];
}

export const ViewActions = createActionGroup({
  source: 'View',
  events: {
    Open: props<{ viewId: string; entityId?: string }>(),
    Opened: props<{ view: EntityData<IUiView> }>(),
    'Control Event': props<{ viewItemId: string; controlId: string; event: UiEventType; value?: unknown }>(),
    'Rules Checked': props<{ errors: IRuleResult[] }>(),
    Save: emptyProps(),
    Saved: props<{ view: EntityData<IUiView> }>(),
    Failed: props<{ message: string }>(),
  },
});
```

**Flow:** a component emits an event, the page dispatches `Control Event`, the reducer updates the value,
an effect runs the rules, and selectors send the new view to the components.

- `UiViewService` in the web application opens, saves and selects a view.
- `UiViewItemService` finds the rules for a control event.
- Neither has the same job as the server's `UiViewService`; name them `UiViewFacade` and
  `UiViewItemFacade` to avoid confusion.
- `mouseOver` and `keyChange` are only sent to the store when the event table has a row for them.
  Otherwise every mouse movement would update the store.
- Opening another view cancels the previous request.

## Files to create or modify

- `src/web/app/view/`: `view.actions.ts`, `view.reducer.ts`, `view.selectors.ts`,
  `view.effects.ts`, `ui-view.facade.ts`, `ui-view-item.facade.ts`, with specs
- `.github/copilot-instructions.md` and the code standards, if the classic store is confirmed

## Acceptance criteria

- [ ] The example of phase 2 uses the store.
- [ ] A broken rule shows its message without a request to the server.
- [ ] NgRx's serialisation checks are on and report nothing.
- [ ] A failed save keeps what the user typed.
