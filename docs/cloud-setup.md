# Cloud setup (disabled by default)
1. Create a Cloudflare D1 database and apply migrations/0001_notes.sql.
2. Bind it to the Pages project as NOTES_DB.
3. Configure Cloudflare Access for /api/*, restrict allowed identities, and set ACCESS_ISSUER (team domain, no trailing slash) and ACCESS_AUD (application audience).
4. Set NOTEHUB_CLOUD=enabled only after staging verification.
5. Test two distinct identities, expired/invalid JWTs, stale revisions, pagination and tombstones.
GET /api/notes?after= returns up to 100 owner-scoped records. POST accepts {id,revision,deleted,note}; revision 0 creates a note, later writes require exact current revision. A 409 requires explicit conflict resolution. No automatic client upload/download is enabled. Attachments are local only. Do not expose service credentials in frontend code. External integrations require separate scoped authentication design.
