# Phase 7: NgRx store and reactive view services

- **Status:** done, see `docs/plans/2026-12-23-phase-7-ngrx-store-in-the-web-application.md`

## Goal and prerequisites

Keep the open view in one client store and react to every change in it. Needs phase 6. Uses the
classic NgRx store.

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

**The store holds plain data, not class instances.** NgRx checks this during development and in tests. State uses
`EntityData<...>` of the generated interfaces, and HTTP errors become an `IFailure` with plain messages.

**State of the view:** the address, the view as loaded, the edited values, the status, the fields that the user
has left, the answers to checks, and the last failure. Everything else is calculated by selectors.

**Flow:** the page calls `UiViewFacade`, which dispatches an action. The reducer changes the state, effects send
requests, and the page reads the result as signals.

| Situation | Behaviour |
| --- | --- |
| Opening another view, or leaving the page | Cancels loading, but never saving. Answers for another page are ignored |
| Second click on "Save" while saving | Ignored |
| UI event of a control | Sent only if `businessLogic` of the attribute lists it |
| Values changed before the answer to a check arrives | The answer is ignored |
| Leaving a field after a change, while a check has messages | That check runs again, because a rule can compare two fields |
| Message for a field that the user has not left | Hidden until then; after saving, all are shown |
| Message without a field, or for a field that is not visible | Shown below the form |
| A check fails | Nothing is shown; saving checks everything again |

**Rules run on the server,** not in the browser as first planned. A rule can need fields that the page does not
receive, such as `status` for `creditNeedsActiveAccount`.

**Error text of Ionic:** it needs the classes `ion-invalid` and `ion-touched`. Ionic replaces them after each blur
with copies of `ng-invalid` and `ng-touched`, so the page sets all four.

## Files to create or modify

- `src/web/app/app.state.ts`
- `src/web/app/view/`: `view.actions.ts`, `view.reducer.ts`, `view.selectors.ts`, `view.effects.ts`,
  `view-failure.ts`, `ui-view.facade.ts`
- `src/web/app/auth/`: `session.actions.ts`, `session.reducer.ts`, `session.effects.ts`, `session.facade.ts`
- `openapi.yaml` and `src/services/view-builder.ts` for `businessLogic`
- `.github/copilot-instructions.md`, the code standards and the pull request template

## Acceptance criteria

- [x] The example of phase 2 uses the store.
- [x] A broken rule shows its message before saving.
- [x] No request is sent for fields without a rule.
- [x] NgRx's serialisation checks are on and report nothing.
- [x] A failed save keeps what the user typed.
