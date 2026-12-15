-- Every save of a community profile is a new row. Nothing is updated or deleted, so an
-- earlier submission can always be recovered. The latest row per community is the profile.
CREATE TABLE IF NOT EXISTS profile_submissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  community TEXT NOT NULL,
  data TEXT NOT NULL,
  updated_by TEXT,
  client_updated_at TEXT,
  received_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS profile_submissions_community ON profile_submissions (community, id);
