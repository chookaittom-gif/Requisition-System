/**
 * Idempotency keys for write RPCs the client may retry after a timeout.
 * The key is written in the same D1 batch as the rows it guards, under a UNIQUE constraint,
 * so a concurrent retry fails as a whole instead of writing twice.
 */

const KEY_RE = /^[A-Za-z0-9-]{16,64}$/;

/** Returns the key, '' when absent (legacy callers), or null when malformed. */
export function readIdempotencyKey(v: unknown): string | null {
  if (v === undefined || v === null || v === '') return '';
  return typeof v === 'string' && KEY_RE.test(v) ? v : null;
}

export const INVALID_KEY_MSG = 'รหัสป้องกันการส่งซ้ำไม่ถูกต้อง กรุณารีเฟรชหน้าแล้วลองใหม่';

/** SHA-256 hex over a server-normalized payload (never the raw request JSON). */
export async function payloadHash(normalized: unknown): Promise<string> {
  const bytes = new TextEncoder().encode(JSON.stringify(normalized));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export const isUniqueViolation = (err: unknown): boolean => /UNIQUE constraint/i.test(String((err as Error)?.message ?? err));

export const MISMATCH_MSG =
  'คำขอก่อนหน้าที่ส่งไม่สำเร็จอาจถูกบันทึกไว้แล้ว และข้อมูลที่ส่งครั้งนี้ต่างจากครั้งก่อน กรุณาตรวจสอบรายการก่อนส่งใหม่';
