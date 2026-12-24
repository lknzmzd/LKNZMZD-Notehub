# LKNZMZD Notehub v0.3.0
Local-first personal knowledge workspace. Notes, ideas, knowledge and project references; search, tags, favorites, archive, duplicate, backup import/export and theme.

## Cloudflare Pages
Production branch main; build command npm run build; output dist. Node 22 recommended. No dependencies or server. Run npm test for model tests. Notes are unencrypted browser-local data, not synchronized. Export backups regularly; import merges and preserves existing matching IDs. Project references are text, not live integrations. Do not store secrets.

Autosave after 1.2 seconds for titled entries; up to 20 prior content revisions per entry; four appendable templates; basic safe Markdown block preview (headings and lists only). Revision history is included in JSON backups. Untitled drafts are not autosaved.

Notebooks are optional text labels with filtering. Stable ID links use [[id:UUID]], with outgoing links and backlinks. The clickable graph displays up to 40 active entries. Existing backups remain compatible. Project references remain local text fields.
