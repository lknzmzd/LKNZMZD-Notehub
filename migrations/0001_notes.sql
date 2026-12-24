-- Proposed D1 schema; not deployed. Owner must be derived from verified server identity.
CREATE TABLE IF NOT EXISTS notes (
 owner_id TEXT NOT NULL,
 note_id TEXT NOT NULL,
 revision INTEGER NOT NULL DEFAULT 1 CHECK(revision > 0),
 payload TEXT NOT NULL CHECK(json_valid(payload)),
 deleted INTEGER NOT NULL DEFAULT 0 CHECK(deleted IN (0,1)),
 updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY(owner_id,note_id)
);
CREATE INDEX IF NOT EXISTS notes_owner_updated ON notes(owner_id,updated_at,note_id);
