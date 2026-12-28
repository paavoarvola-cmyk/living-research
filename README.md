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

## nDCG collection 0.4

The unit counted by caseId is a distinct application, benchmark, implementation or adaptation. Several records can describe one case. Airbnb has three and the short-video experiment has two. Distinct cases need not represent independent organisations. The sample is purposive and includes research and software as well as deployed systems.

In this collection Outcome denotes a reported change in operational or behavioural measures. Relevance evaluation covers scores against relevance judgements. Optimisation, Software, Benchmark and Adaptation identify specific roles. None of these labels alone establishes a societal benefit. The broader Adoption label remains available when documenting a workflow.

Attribution status is scoped to the named source. Direct and indirect denote a foundational reference or a traced citation chain. The value none_found describes a search of the indicated text, tertiary_link marks a reference to a general resource, and unresolved leaves an intervening citation or version open. These preliminary codes must not be used to estimate citation rates. Human approval is separate.

## Industrial evidence, 0.5

For the December industrial review, stage identifies the setting supported by the source. Production indicates an operational system or rollout described at the time of writing. A live test does not establish a general launch. Offline tests can cover variants that never went live. The comparisonOnly flag marks a discussion of metric choice excluded from application counts. Count unique caseId values after excluding comparisonOnly records.

Use the evidence search for negative, mixed, trade-off, not significant, unquantified, other metric or alternative selected. These signals can overlap. They concern specific comparisons rather than the merits of nDCG itself. A non-significant result is inconclusive. An unreported magnitude is unknown. A score for a different metric must retain its own name. Preserve adverse results and baseline changes in every brief. Earlier records without signals have not been coded in this pass. Do not interpret absence of a code as a positive result.

Source assessments are preliminary. The records cover selected public accounts, including company reports. Publication and selection bias prevent an estimate of success or failure rates. Two Airbnb guest-journey stages share a case ID. The separate support-risk intervention has its own ID.
