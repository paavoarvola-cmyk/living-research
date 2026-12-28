# Living Research

A static publication platform for exploring evidence and carrying sources, limitations and human review decisions into reusable briefs. No analytics, AI calls, API keys, build step or database.

## Serving the site

Serve **public/** over HTTPS, including its JSON files and JavaScript modules. The optional repository root index redirects legacy installations to public/. Keep Git metadata and unpublished data outside the document root. For local preview run `python3 -m http.server 8080 --directory public`. Run `node --test` with Node 20+ for generator tests.

- `?project=ndcg` opens the research pilot based on a purposive selection of public sources. Five records include three from one study. They are not independent observations of prevalence.
- `?project=library` opens a fictional catalogue demo. Changing projects resets the selection.

## Editorial workflow

Register each public JSON file in public/projects.json using a unique ID, display name and local filename. Use the existing files as examples. Each record describes one claim. Give it a stable ID, kind, topic, title, source with locator, limitation, history array and review. Use HTTPS source URLs. Include an optional feature with linked steps to show a citation trail. Treat all editorial input as public, including records hidden by filters.

Record AI checks as dated history events with actor, event and note. Keep review null until a researcher explicitly accepts the claim in its current form. Preserve previous decisions in history. After editing a publication, bump its version, re-confirm decisions for that version or reset review to null. A version mismatch prevents display. This is an editorial display, not an authentication system. Only include approved public reviewer details.

Example review format for a human decision

```json
{"status":"accepted","reviewer":"public reviewer ID","date":"2026-12-28","version":"0.2","reason":"Scope and interpretation checked against the cited passage."}
```

Search and topic filters retain selections across results. Review and content filters also restrict exports. Compact briefs preserve sources, caveats and review status. Standard adds attribution. Full evidence adds review history and project context. Audience selects framing and purpose adds an optional instruction for a downstream assistant. No content is sent automatically. Preview before sharing.

## Featured evidence

The optional headline is only for the landing page. Keep title neutral for filtered briefs. A spotlight references one record by ID. Verify its displayed value, caption and qualification against that record at each revision. The sample preview uses the featured topic in visible results, falling back to the first visible record. Existing selections are preserved.
