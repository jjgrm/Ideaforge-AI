# Guest workspace and private feedback

This release keeps the current branding and one-idea workflow. Browser additions are authored in TypeScript and compiled during the existing build.

Guests can use AI, save projects, plans, development reports, progress, drafts and the last idea in localStorage. Blocked or full storage falls back to tab memory with an explicit warning. Guest content is never sent to Supabase until a real account signs in. A dismissible, non-modal notice explains the account benefit once per browsing session. Signing in preserves the current form and rendered guest output.

Guest AI admission is derived on the Worker from Cloudflare's client IP header using an HMAC; the browser cannot supply another account identity. Guests receive a separate per-IP allowance (3 requests/minute, 20/day), within the existing shared site budget. Signed-in identities still require Supabase validation and keep their existing database uniqueness checks. Guest idea history stays in a private Durable Object namespace and is not exposed to other visitors.

## Database dependency — do not merge/deploy until completed

Review the LIVE definitions of `ideaforge_private.guard_project_lifecycle` and `ideaforge_private.guard_task_history` before applying `supabase/migrations/20261216_016_guest_import.sql`. The migration shown here was checked against the local historical project migrations, not the live production schema.

The import RPC is authenticated, atomic, owner-scoped and idempotent. It preserves an existing account project. Imported guest projects that cannot become active immediately are retained in history with their original progress, reports, source text and input drafts. The resume action preserves the other project in history rather than deleting it. A failed import retains the local snapshot; its first target account is bound locally so switching accounts cannot silently transfer it elsewhere. The import lifecycle bypass is transaction-local and only set inside the authenticated security-definer import/resume functions. Anonymous users have no RPC execution rights.

After application, run `supabase/verify_guest_import.sql`; all fixture accounts, projects and reports roll back. Then test a real guest -> account transition in the deployed browser.

## Feedback

The site's two-stage dialog reuses the original message, adds the short survey fields, and shows issue steps for problem reports. Optional email is not inferred from the account. Drafts survive a failed send and a tab reload through sessionStorage. Inputs are disabled while a send is in flight. The Worker validates inputs, limits submissions, prevents spreadsheet formula interpretation, and acknowledges only Google's actual response-recorded confirmation. Exact confirmed retries reuse the receipt; edited content receives a new receipt.

Google Forms editor:
https://docs.google.com/forms/d/1ciDXbhxkeoljMuJBoT5ylOe9FRkM4y_BHAz0YWrGr3Q/edit

Public responder form:
https://docs.google.com/forms/d/e/1FAIpQLSfnmnaeSID3rMxx6Y76Gfyoa1Dkj6lTMryJDvTAngr9cziZPg/viewform

Private linked response sheet:
https://docs.google.com/spreadsheets/d/1gUZc-9_4qj-tHhR6M3K0AGzkxBm-6T7rVfi1ynGxXpQ/edit

No Google credentials are stored in the frontend or repository. The public Forms submission identifiers are not secrets. Sheet metadata verified only the owner's permission and `shared=false`. A real backend submission with receipt `f8a96ca4-d27a-4509-8251-5a87c223e7a9` was read back from the linked sheet with its complete fields and Asia/Riyadh timestamp.

## Validation and outstanding checks

- 77 automated tests pass: account privacy and stale-response protection, guest persistence and reload, storage failure messaging, guest-to-account import behavior, account switching after import failure, server guest AI isolation/quotas, feedback carryover, matching receipts and failure preservation.
- TypeScript check, production asset build and Wrangler deployment dry-run pass (no production deployment performed).
- A disposable local PostgreSQL (PGlite) verified migration SQL, atomic/idempotent import, existing-project preservation, progress/reports/drafts, non-destructive resume, lifecycle enforcement, cross-account RLS and anonymous denial.
- Google Forms -> private Google Sheets delivery passed real suggestion and problem-report tests, including multiline reproduction steps and optional empty email. Both receipts were read back from the private sheet. Confirmation is matched against Google's response-recorded element, not arbitrary echoed text.
- Live database inspection/application and deployed end-to-end guest/login testing are still pending access. The browser's Supabase session is signed out. Local browser navigation was unavailable, so no mobile/desktop visual completion is claimed for this release yet.
