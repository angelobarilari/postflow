CREATE TABLE workspaces (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL
);
CREATE TABLE brands (
  id TEXT PRIMARY KEY NOT NULL,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id),
  name TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1 CHECK (version > 0),
  context TEXT NOT NULL CHECK (json_valid(context)),
  created_at TEXT NOT NULL,
  UNIQUE (workspace_id, id)
);
CREATE INDEX brands_workspace_created ON brands(workspace_id, created_at);
CREATE TABLE jobs (
  id TEXT PRIMARY KEY NOT NULL,
  workspace_id TEXT NOT NULL,
  brand_id TEXT NOT NULL,
  dedupe_key TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'RUNNING', 'SUCCEEDED', 'DEAD')),
  run_at INTEGER NOT NULL,
  lease_until INTEGER,
  lease_token TEXT,
  attempts INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY (workspace_id, brand_id) REFERENCES brands(workspace_id, id),
  UNIQUE (workspace_id, dedupe_key)
);
CREATE INDEX jobs_dispatch ON jobs(status, run_at);
