-- 0015_idempotency_keys.sql — กันส่งซ้ำเมื่อ client หมดเวลาแล้วกดส่งใหม่ (additive only)
-- ใบขอเบิก: เก็บ key ไว้บนแถว requests เอง เพื่อให้การ DELETE ตอน rollback (สต็อกไม่พอ) ลบ key ไปด้วย
ALTER TABLE requests ADD COLUMN idempotency_key TEXT;
ALTER TABLE requests ADD COLUMN idempotency_hash TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_requests_idempotency_key
  ON requests (idempotency_key) WHERE idempotency_key IS NOT NULL;

-- จัดซื้อ: 1 ครั้งเขียนหลายแถว purchases จึงแยกเป็นตารางของ key
CREATE TABLE IF NOT EXISTS purchase_idempotency (
  key          TEXT PRIMARY KEY,
  payload_hash TEXT NOT NULL,
  created_at   TEXT NOT NULL
);
