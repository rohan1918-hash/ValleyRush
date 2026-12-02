import "server-only";
import crypto from "node:crypto";
import { getDb } from "./db/driver";
import { sendTransactionalEmail } from "./mailer";

export type BackgroundJobType = "send_email" | "cleanup_expired";

interface RawJobRow {
  id: string;
  job_type: BackgroundJobType;
  payload_json: string;
  status: string;
  attempts: number;
  max_attempts: number;
  run_at: string;
}

declare global {
  var __vrJobDrainScheduled: boolean | undefined;
}

/**
 * Enqueues slow I/O or maintenance work onto the database-backed background job queue
 * so user-facing API routes respond without blocking on external network calls.
 */
export async function enqueueJob<T extends Record<string, unknown>>(
  jobType: BackgroundJobType,
  payload: T
): Promise<string> {
  const db = await getDb();
  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  await db.execute(
    `INSERT INTO background_jobs (id, job_type, payload_json, status, attempts, max_attempts, last_error, run_at, created_at, updated_at)
     VALUES ($1,$2,$3,'pending',0,3,'',$4,$5,$6)`,
    [id, jobType, JSON.stringify(payload), now, now, now]
  );

  scheduleWorkerDrain();
  return id;
}

function scheduleWorkerDrain(): void {
  if (globalThis.__vrJobDrainScheduled) return;
  globalThis.__vrJobDrainScheduled = true;

  setTimeout(() => {
    processPendingJobs(10)
      .catch((err) => console.error("Background worker error:", err))
      .finally(() => {
        globalThis.__vrJobDrainScheduled = false;
      });
  }, 15);
}

async function executeJob(job: RawJobRow): Promise<void> {
  const payload = JSON.parse(job.payload_json) as Record<string, unknown>;

  if (job.job_type === "send_email") {
    await sendTransactionalEmail({
      to: String(payload.to ?? ""),
      subject: String(payload.subject ?? ""),
      text: String(payload.text ?? ""),
      html: String(payload.html ?? ""),
    });
    return;
  }

  if (job.job_type === "cleanup_expired") {
    const db = await getDb();
    const now = new Date().toISOString();
    await Promise.all([
      db.execute(`DELETE FROM sessions WHERE expires_at <= $1`, [now]),
      db.execute(`DELETE FROM email_verifications WHERE expires_at <= $1`, [now]),
      db.execute(`DELETE FROM password_resets WHERE expires_at <= $1`, [now]),
    ]);
  }
}

export async function processPendingJobs(batchSize = 10): Promise<number> {
  const db = await getDb();
  const now = new Date().toISOString();
  const jobs = await db.query<RawJobRow>(
    `SELECT id, job_type, payload_json, status, attempts, max_attempts, run_at
     FROM background_jobs
     WHERE status = 'pending' AND run_at <= $1
     ORDER BY created_at ASC
     LIMIT $2`,
    [now, batchSize]
  );

  let processed = 0;
  for (const job of jobs) {
    const attemptAt = new Date().toISOString();
    await db.execute(
      `UPDATE background_jobs SET status = 'processing', attempts = attempts + 1, updated_at = $1 WHERE id = $2`,
      [attemptAt, job.id]
    );

    try {
      await executeJob(job);
      await db.execute(
        `UPDATE background_jobs SET status = 'completed', last_error = '', updated_at = $1 WHERE id = $2`,
        [new Date().toISOString(), job.id]
      );
      processed += 1;
    } catch (err) {
      const nextAttempts = Number(job.attempts) + 1;
      const failedPermanently = nextAttempts >= Number(job.max_attempts);
      const retryAt = new Date(Date.now() + nextAttempts * 30_000).toISOString();
      await db.execute(
        `UPDATE background_jobs SET status = $1, last_error = $2, run_at = $3, updated_at = $4 WHERE id = $5`,
        [
          failedPermanently ? "failed" : "pending",
          err instanceof Error ? err.message.slice(0, 500) : "Job execution failed",
          retryAt,
          new Date().toISOString(),
          job.id,
        ]
      );
    }
  }

  return processed;
}
