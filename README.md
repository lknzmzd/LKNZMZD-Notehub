# LKNZMZD Notehub v0.5.0
Local-first personal knowledge workspace. Notes, ideas, knowledge and project references; search, tags, favorites, archive, duplicate, backup import/export and theme.

## Cloudflare Pages
Production branch main; build command npm run build; output dist. Node 22 recommended. No dependencies or server. Run npm test for model tests. Notes are unencrypted browser-local data, not synchronized. Export backups regularly; import merges and preserves existing matching IDs. Project references are text, not live integrations. Do not store secrets.

Autosave after 1.2 seconds for titled entries; up to 20 prior content revisions per entry; four appendable templates; basic safe Markdown block preview (headings and lists only). Revision history is included in JSON backups. Untitled drafts are not autosaved.

Notebooks are optional text labels with filtering. Stable ID links use [[id:UUID]], with outgoing links and backlinks. The clickable graph displays up to 40 active entries. Existing backups remain compatible. Project references remain local text fields.

PWA shell caches after first successful online visit. Install availability depends on browser. Attachments use IndexedDB (20 MB per file); notes remain in localStorage. Attachment export downloads individual files, not a restorable bundle. Deleting a note does not automatically delete its files; remove attachments first. Untitled edits autosave as Untitled. Storage estimate is origin-wide. Weekly note backup reminder appears in the app.

Complete backup export includes notes and attachment data (50 MiB raw attachment limit); full attachment restoration is not implemented. Sync merge helpers are tested separately and not wired to the UI or any server. No cloud data is transmitted. Authentication, D1 provisioning, deletion tombstones and conflict resolution UI are prerequisites for enabling sync. Notes still use localStorage.

## v0.5.1
Complete backup restore validates attachment ownership, encoding, duplicate IDs and size limits. Existing note IDs and their attachments are skipped. Attachment writes are atomic within IndexedDB; note writes remain separate with best-effort rollback. Browser interruption between writes may leave orphan files. Cloud sync remains disabled.

## v0.5.2
Orphan attachments can be exported individually and removed after explicit confirmation. Archived notes retain ownership. Cleanup rechecks persisted notes before deleting, but concurrent tabs are not transactionally coordinated. D1 migration is a proposed schema only; no cloud endpoints or authentication are enabled. Notes remain in localStorage.

## v0.5.3
IndexedDB schema v2 adds a workspace store alongside existing files. First load copies legacy notes without deleting the original localStorage snapshot. Subsequent writes use IndexedDB with snapshot comparison to reject stale writes. Complete restore commits notes and attachments in one transaction. Legacy snapshot is no longer updated. Browser migration and concurrency testing remain required; cloud sync is disabled.

## v0.6.0 Knowledge Studio
Redesigned workspace, collection metrics, list/grid views, sorting, command search (Ctrl/Cmd K), formatting toolbar, focus mode, reading statistics and recent notes. Existing data schema unchanged. Cloud synchronization remains disabled.

## v0.7.0 Connected Knowledge
Interactive Markdown tasks, project collections, exact tag/project/task filters, daily journal, local related-note scoring, latest-edit activity and Markdown/text export and browser print. Activity represents latest note edits, not historical writing events. Related suggestions are deterministic, not AI. No cloud services required. Cache-first navigation keeps the installed shell consistent until the next service worker activates.

## v0.8.0 Knowledge Intelligence
Local extractive summaries and keyword suggestions, note pinning and colors, saved filters, multi-file Markdown/text import, latest revision changed-range comparison, graph labels and zoom. Saved filters remain browser-local preferences and are not included in note backups. No external AI provider or cloud sync. Full block editing and browser integration tests remain outstanding.

## v0.9.0 Cloud foundations
Disabled-by-default Pages Functions API, verified Cloudflare Access JWT identity, owner-scoped D1 reads and revision-checked writes, tombstones, bounded request bodies, same-origin mutation checks and a cloud status control. See docs/cloud-setup.md. No automatic synchronization or external integration is enabled; provisioning and staging security tests are required.

## v0.9.1
Nested notebook paths and descendant filtering, Markdown table/callout insertion, mobile toolbar, pending-write unload protection. Cloud remains disabled. Full rich-text rendering and browser integration verification remain release blockers.

## v0.9.2
Safe DOM-based Markdown rendering, tables, fenced code, callouts, inline formatting, HTTP(S) links and live split preview. This is a Markdown subset, not a full CommonMark or WYSIWYG editor. Browser smoke test workflow added.

## v0.9.3
Manual cloud review: paginated validated remote records, local-only uploads, remote-only downloads, explicit revision-checked conflict uploads and separate-copy imports. No automatic deletion, background sync or attachment transfer. Requires configured Cloudflare Access and D1; disabled by default. Local workspace must be trusted for the authenticated account; do not share browser profiles between users.

## v0.9.4 Portable ecosystem interchange
Export selected or all active notes as versioned LKNZMZD knowledge exchange JSON. Explicit opt-in for note body, target labels for JARVIS/Life OS/Second Brain/Workflow/Learnflow, strict import validation, per-note import as a new local copy with source provenance. Target labels are metadata only: no receiving application is connected and no external transmission occurs. Attachments and archived notes are excluded.

## v0.9.5 Exchange verification
Chromium browser smoke test now verifies redacted export, complete export, invalid-package rejection, explicit import confirmation, copy-on-import, reload persistence, and unchanged original note. Exchange validation rejects duplicate exported note IDs and excessively long project references. These checks cover local browser exchange only, not remote application authentication or interoperability.

## v0.9.6 Offline and recovery hardening
Service worker now uses network-first navigation with cached offline fallback, immediate activation and explicit API bypass (never cache authenticated API responses). Cached static modules remain available offline. Corrupt or inaccessible legacy localStorage no longer blocks loading a valid IndexedDB workspace. Caveat: when legacy localStorage is corrupt and IndexedDB is empty, the user must restore from a backup; the corrupt legacy payload is not overwritten by this release. No account isolation or cloud provisioning is claimed.

## v0.9.7 Multi-tab and legacy recovery tests
Extended Chromium smoke suite covers two simultaneous tabs, stale write rejection, reload preservation of winning data, and corrupt legacy localStorage with a healthy IndexedDB workspace. Stale-write warnings explicitly tell users to preserve unsaved edits and reload. This does not automatically merge concurrent edits, and it does not isolate different authenticated accounts sharing the same browser origin.

## v0.9.8 CI browser-context correction
Fix Chromium multi-tab and corrupted-legacy recovery scenarios to open pages in the same browser context, sharing IndexedDB and localStorage as real tabs do. Previous v0.9.7 smoke run failed because independent browser.newPage() calls isolated storage, so its multi-tab scenario was invalid. Unit/build CI passed in v0.9.7; v0.9.8 browser run must still pass before this is considered verified.

## v0.9.9 Browser CI repair
Playwright browser smoke tests now explicitly create browser.newContext({acceptDownloads:true}) before creating tabs with context.newPage(). Playwright forbids context.newPage() on the implicit context created by browser.newPage(), which caused v0.9.8 CI failure. This commit corrects test infrastructure, not application account isolation.

## v0.9.10 Preserve actionable conflict warning
Fix a real UI regression found by Chromium CI: save() overwrote the specific cross-tab conflict status with generic 'Not saved — retry', obscuring the recovery instructions. Preserve the actionable warning while keeping the user's unsaved draft in the stale tab. Browser test additionally asserts the stale title remains in the editor after rejected save. Automatic merge and account isolation remain out of scope.

## v0.9.11 Cloud pagination integrity
Reject duplicate, oversized and control-character API cursors before D1 queries. Client rejects out-of-order or duplicate cloud records and cursors not matching the last returned note ID, preventing misleading or incomplete manual sync comparisons. Includes adversarial client pagination tests. Cloud remains disabled unless explicitly configured; account-isolated browser storage and external app authorization are not implemented.

## v0.9.12 Cloud identity pinning and privacy defaults
Add authenticated `/api/identity` endpoint (Cloudflare Access JWT verification) and require a stable owner identifier across each manual cloud review and transfer. A changed identity blocks the transfer and requires refresh. Manual transfer confirmation names the cloud owner and warns that local browser notes are not account-isolated. Fix cloud tombstone title rendering. Knowledge exchange defaults to excluding note bodies. This is a fail-closed transfer guard, **not** per-account local storage: shared browser profiles remain unsafe for multi-user cloud transfers.

## v0.9.13 Explicit local-to-cloud identity binding
Manual cloud review now requires explicit consent to bind the current local browser workspace to one verified Cloudflare Access owner. The binding is stored locally, checked before each transfer, and a different cloud owner is refused instead of being offered local notes. Missing/unavailable browser storage blocks transfers. This does **not** isolate local IndexedDB notes or attachments across accounts; use separate browser profiles for different users. Binding an existing workspace does not automatically transfer notes. A future release must implement true per-account local storage and safe migration.

## v0.9.14 Durable cloud-owner binding
Cloud-owner binding is now recorded in the existing IndexedDB workspace store with a readwrite transaction that refuses a different owner. Clearing the old localStorage binding alone no longer permits rebinding existing notes to a different account. Existing matching localStorage bindings are migrated on cloud review. The Chromium smoke test checks persistence after clearing localStorage and rejects a different owner. This is still a shared local note collection, not per-account IndexedDB isolation. Clearing all site data removes both notes and binding; exporting backups remains essential.

## v0.9.15 Cloud identity race checks and honest draft recovery
Manual cloud review now revalidates the authenticated owner after paginated fetch and before binding the local workspace; transfer verifies owner both before and after the IndexedDB binding check. This narrows session-switch race windows (it cannot make a multi-request browser workflow atomic). Cross-tab conflict instructions now correctly advise copying unsaved editor text: exporting the saved backup does not include rejected edits. Chromium smoke asserts the corrected recovery instruction.

## v0.9.16 Account-specific IndexedDB foundation (not yet activated)
Add a separate IndexedDB database per exact authenticated owner identifier, with independent note and attachment stores, compare-and-swap note writes, and tests for identity separation and stale writes. The Chromium test exercises two isolated account databases. Existing app screens still use the legacy shared local workspace: this module is deliberately not wired into the UI until explicit migration, attachments, and session-switch handling are completed. Do not treat this release as full account isolation.

## v0.9.17 Atomic copy-only account migration primitives
Add `accountFiles` and `copyToAccount` to copy notes and attachments into an account-specific IndexedDB database in one transaction. Migration rejects duplicate note/file IDs, orphan attachments, and nonempty destinations; it never deletes or changes legacy data. Browser smoke covers copied attachments and repeated-migration rejection. This is a storage primitive only: no user-facing migration button or account-aware editor is enabled yet. The caller must take a consistent snapshot of legacy notes and files and verify account identity before and after the operation.

## v0.9.18 Controlled copy-only migration UI
The Cloud synchronization review now exposes an explicitly confirmed copy-only migration into the account-specific IndexedDB database. A single readonly legacy transaction captures saved notes and attachments, excluding orphan attachments. Migration checks the authenticated owner and durable legacy binding, checks for unsaved edits and concurrent note changes, refuses nonempty destinations, and verifies copied note contents and attachment count. Legacy notes and attachments remain untouched and active; the editor does not switch storage. Session changes during the IndexedDB copy cannot be made atomic with Cloudflare Access; account switching is not enabled.

## v0.9.19 End-to-end migration browser coverage
Extend Chromium smoke tests to exercise the actual Cloud review and migration UI with a mocked authenticated identity and empty cloud collection. Verify saved notes are copied into the owner-specific database, original notes remain unchanged, copied attachment counts match, and repeat migration is refused. Cloudflare Access and production deployment are not exercised by this local browser test. The editor continues to use legacy storage.

## v0.9.20 Account-scoped attachment operations
Introduce account-specific attachment listing, insertion, removal and atomic note-plus-attachment updates with optimistic concurrency checks. Chromium tests verify attachments are invisible across account databases, atomic writes succeed, stale writes roll back, and removal is scoped. These APIs are foundations only; the live editor still uses legacy storage and no automatic account switching is enabled.
