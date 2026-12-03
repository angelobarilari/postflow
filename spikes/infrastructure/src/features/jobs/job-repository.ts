/** Atomic SQLite claim. External provider calls are deliberately outside this spike. */
export async function claimJob(
  db: D1Database,
  workspaceId: string,
  leaseToken: string,
  now: number,
) {
  return db
    .prepare(
      `UPDATE jobs SET status='RUNNING', lease_until=?, lease_token=?, attempts=attempts+1
    WHERE id=(SELECT id FROM jobs WHERE workspace_id=? AND run_at<=?
      AND (status='PENDING' OR (status='RUNNING' AND lease_until<?))
      ORDER BY run_at,id LIMIT 1)
    RETURNING id, lease_token`,
    )
    .bind(now + 60_000, leaseToken, workspaceId, now, now)
    .first<{ id: string; lease_token: string }>();
}

export async function completeJob(
  db: D1Database,
  id: string,
  workspaceId: string,
  leaseToken: string,
  now: number,
) {
  const result = await db
    .prepare(
      `UPDATE jobs SET status='SUCCEEDED', lease_until=NULL
    WHERE id=? AND workspace_id=? AND lease_token=? AND status='RUNNING' AND lease_until>?
    RETURNING id`,
    )
    .bind(id, workspaceId, leaseToken, now)
    .first<{ id: string }>();
  return result !== null;
}
