# Living Research

A static research publication prototype. Browse evidence, filter by topic and intellectual review, and assemble a portable brief for readers or conversational AI. All generation runs locally in the browser. The demo uses fictional studies.

## Hosting

Copy **only the contents of public/** into an empty web directory. Serve index.html with relative assets over HTTPS. Subdirectories work. No PHP, database, build, API key or GitHub token is required. Automatic copying needs a compatible secure browser context. Otherwise use the selected text.

For local preview run `python3 -m http.server 8080 --directory public` and open http://localhost:8080/.

## Publishing a collection

Replace publication.json using the demo as a template. Everything deployed can be downloaded, including records hidden by filters. Prepare the public subset outside the web root and repository. Never include private data, credentials or internal reviewer notes. Use plain text and trusted editorial content. A source URL is optional and must be absolute HTTPS.

Use a unique record ID, cite a source with a precise locator, and state limits. Keep demo true for simulations. Review applies to the individual claim in that version. Use null for pending. Only enter an explicit human decision with permission to publish the reviewer identifier.

Example format for an accepted review (illustrative only)

```json
{"status":"accepted","reviewer":"public reviewer ID","date":"2026-12-28","version":"0.1","reason":"Scope and interpretation checked against the cited passage."}
```

Bump the publication version after edits. Reconfirm approvals for that version or revert to null. Mismatched approvals block rendering. This prototype displays editorial decisions and does not authenticate reviewers or manage review history.

Selections persist across filters until cleared or the page reloads. Preview before sharing. Only selected evidence is exported. There is no automatic upload to an AI service.
