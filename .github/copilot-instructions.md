# Copilot instructions

- Treat each build-request issue as the specification. Keep changes small and
  preserve the existing HTTP and JSON contracts unless the issue explicitly
  asks to change them.
- Keep HTTP handling independent of storage by using the `ItemRepository`
  interface. Do not couple domain or HTTP code to the JSON-file adapter.
- Never add credentials, tokens, private keys, or other secrets to source,
  tests, documentation, `journal.md`, or pull request text.
- Run `npm test` and `npm run check:secrets`; report their results in the pull
  request description.
- Add one concise entry to `journal.md` for each AI coding session. Include the
  issue, a short session summary, and the final pull request link. After opening
  the pull request, update the journal entry with its URL and push that update
  to the same PR branch.
- Open a pull request targeting `main`; never merge or enable auto-merge. The
  maintainer alone decides whether to merge.
- Do not commit generated files, `node_modules`, or local JSON data.
