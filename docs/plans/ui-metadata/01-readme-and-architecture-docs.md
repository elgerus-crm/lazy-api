# Phase 1: README and architecture

- **Status:** done

## Goal and prerequisites

Describe the target architecture in the README, so that the later phases share the same terms. No
prerequisites. Nothing in this phase changes code.

## References

- `README.md`: the introduction and the paragraph about generated classes
- `.github/copilot-instructions.md`, `.github/instructions/code-standards.instructions.md`

## Detailed design

The text itself is in `README.md`, so that there is only one copy.

- **Introduction:** says that the Angular application and the storage are planned, not built.
- **Architecture:** a new section on tables and rules, entities, page layout, events and the API. The
  class and API tables have a "State" column: it exists, or the phase that adds it.
- **Generated classes:** corrects the class name to `BusinessModelAccountEntity`, and says that `Ui...`
  classes will extend `UiEntity` from phase 3.
- **Scripts and aliases:** adds `npm run dev`, `npm start`, `@api/services/` and `@api/routes/`.
- **Code standards:** exported classes, interfaces and services have a TSDoc comment that explains their
  purpose. This replaces the rule that discouraged such comments. Existing code is not updated now.

## Files to create or modify

- `README.md`
- `.github/instructions/code-standards.instructions.md`
- The other plans in this folder: `example/` is now `examples/`, and new problems are listed

## Acceptance criteria

- [x] The README says what is planned and what exists.
- [x] Its terms match those in the overview decisions.
- [x] No existing section is lost.
