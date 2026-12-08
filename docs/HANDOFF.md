# Handoff: ระบบเบิกจ่ายพัสดุ (2026-11-12)

**Written for:** Agent หรือ Developer ที่จะรับช่วงต่องานใน repository `D:\Webapp\ระบบเบิกจ่ายพัสดุ` (Cloudflare Workers + D1 Database + Static Frontend SPA)
**Repository:** https://github.com/chookaittom-gif/Requisition-System
**Branch:** `main`

---

## 1. ข้อมูลสถาปัตยกรรมและโครงสร้างระบบ (Architecture Overview)

- **Production Stack:** Cloudflare Workers + Cloudflare D1 Database (SQLite at edge) + Single-Page Static Frontend
  - **Worker Name:** `supply-requisition` (Account ID: `17abb4914aa1cbfcf03edddedbaea672`)
  - **D1 Database:** `ims_db` (Database ID: `4c98cc16-6008-4880-9d38-99544c79b838`)
  - **Frontend UI:** `cloudflare/public/index.html` ไฟล์เดียว (Tailwind CSS CDN, Vanilla JS, FontAwesome, SheetJS/ExcelJS)
  - **Backend API:** `cloudflare/src/index.ts` และโมดูล RPC ใน `cloudflare/src/api/*.ts`
- **CI/CD Pipeline (GitHub Actions):**
  - Workflow: `.github/workflows/deploy.yml` ทำงานอัตโนมัติทุกครั้งที่ `push` ขึ้น branch `main`
  - ตรวจสอบ Typecheck + Vitest + D1 Migrations Apply + Wrangler Deploy
  - สคริปต์สั่ง Deploy แบบ Local: `deploy.ps1` หรือ `deploy.cmd` (รัน `deploy-cloudflare.ps1`)

---

## 2.000000000000000 Session ล่าสุด (2026-12-08 เพิ่มช่องเลือกคำนำหน้าชื่อ + ติดตั้ง Skill `karpathy-guidelines`)

ผ่าน `/grill-me` (Q1–Q10) และเรียกใช้งาน `karpathy-guidelines`: เปลี่ยนจากแนวทางห้ามกรอกคำนำหน้าเป็นช่องเลือกคำนำหน้ามาตรฐานร่วมกับช่องชื่อ-สกุล โดยรวมเก็บในคอลัมน์ `full_name` เดิมเพื่อไม่ต้องทำ D1 Schema Migration
- **ติดตั้ง Global Skill:**
  - ติดตั้ง `karpathy-guidelines` จาก `multica-ai/andrej-karpathy-skills` ลงที่ `C:\Users\ADMIN\.agents\skills\karpathy-guidelines\SKILL.md`
- **เปลี่ยนใน `cloudflare/public/index.html`:**
  - แทนที่ `stripNamePrefix_` / `bindNamePrefixHint_` ด้วย helper ชุดกลาง `NAME_PREFIX_OPTIONS`, `normalizeNamePrefix_`, `splitNamePrefix_`, `formatFullNameWithPrefix_`, `renderPrefixOptions_`, `bindPrefixNameControl_`
  - ชุดคำนำหน้า: `นาย`, `นาง`, `นางสาว`, `ดร.`, `อ.`, `ผศ.`, `ผศ.ดร.`, `รศ.`, `รศ.ดร.`, `ศ.`, `ศ.ดร.`, `ว่าที่ ร.ต.` + `อื่นๆ (ระบุเอง)` พร้อมจัดวรรคแบบเอกสารราชการไทย (ติดชื่อจริง ยกเว้น `ว่าที่ ร.ต.` และคำนำหน้าที่มีวรรค/ภาษาอังกฤษ)
  - ครอบคลุม 4 จุด (`min-h-[44px]` ทุก input/select/ปุ่ม): ฟอร์มขอเบิกพัสดุ (`#rPrefix`/`#rName`), Modal เพิ่ม/แก้บุคลากร (`#pPrefix`/`#pFullName`), Modal เพิ่มประวัติผู้ขอเบิก (`#regPrefix`/`#regFullName`), Modal แก้ไขใบขอเบิก (`#editReqPrefix`/`#editReqName`) — คง `#uName` ในหน้าบัญชีผู้ใช้ระบบตามเดิม
  - รองรับแยกคำนำหน้าอัตโนมัติเมื่อดึงรหัสบุคลากร/โหลดแก้ไข/กู้คืนแบบร่าง และไม่บล็อกการส่งใบเบิกกรณีรหัสบุคลากรเก่าใน `personnel` ที่ยังไม่มีคำนำหน้า
  - ปุ่ม 1 คลิก **ย้ายไปช่องคำนำหน้า** เมื่อพบคำนำหน้าในช่องชื่อ + กันคำนำหน้าซ้ำตอนบันทึก และปรับตัวอย่างนำเข้า Excel/CSV ให้สอดคล้อง
- **เปลี่ยนใน `cloudflare/src/api/personnel.ts`:**
  - เพิ่ม `combineImportName` ใน `apiImportPersonnel` รองรับคอลัมน์เสริม `คำนำหน้า` / `Prefix` (optional) รวมกับชื่อโดยคงรูปแบบไฟล์ 4 คอลัมน์เดิมและกันคำนำหน้าซ้ำ
- **ตรวจ:** `npm run typecheck` และ `npm test` ใน `cloudflare/` ผ่านครบ 100% (12 files / 212 tests + 3 node files / 59 tests; เพิ่ม test ใน `cloudflare/test/personnel.test.ts` และ `cloudflare/test/node/frontend.test.ts`)

---

## 2.00000000000000 Session ก่อนหน้า (2026-12-08 มาตรฐานช่องกรอกชื่อ-นามสกุล ไม่ต้องระบุคำนำหน้า + Soft Prefix Warning)

ผ่าน `/grill-me`: ปรับ UX ช่องกรอกชื่อ-นามสกุลผู้ขอเบิกให้สั้น กระชับ บนมือถือไม่โดนตัด และเป็นมาตรฐานเดียวกันทั้งระบบ
- **เปลี่ยนใน `cloudflare/public/index.html`:**
  - เพิ่ม helper `stripNamePrefix_(raw)` และ `bindNamePrefixHint_(inputEl, warnEl)` ตรวจจับคำนำหน้าชื่อ (ไทย/อังกฤษ เช่น `นาย`, `นาง`, `นางสาว`, `น.ส.`, `ดร.`, `ผศ.`, `รศ.`, `ศ.`, `อาจารย์`, `คุณ `, `Mr.`, `Mrs.`, `Ms.`, `Miss `, `Dr.`) แบบ real-time โดยไม่จับคำที่ขึ้นต้นคล้ายกัน เช่น `คุณากร` หรือ `อรุณ`
  - แสดง Soft Warning สีอำพันใต้ช่องพร้อมปุ่ม **ตัดคำนำหน้าออก** (`min-h-[44px]`) โดยไม่บล็อกการส่ง และซ่อนคำเตือนอัตโนมัติเมื่อช่องเป็น `readOnly` (หลังดึงข้อมูลจากรหัสบุคลากรหรือผู้ใช้ล็อกอิน)
  - ปรับ placeholder เป็น `เช่น สมรักษ์ คำดี` และเพิ่มข้อความช่วยเหลือใต้ช่อง `กรอกชื่อจริงและนามสกุล ไม่ต้องระบุคำนำหน้า (นาย/นาง/น.ส./ดร.)` ครบทุกจุด (`#rName`, `#regFullName` ในโมดอลเพิ่มประวัติผู้เบิก, `#pFullName` ในโมดอลทะเบียนบุคลากรแอดมิน)
  - เพิ่มการตรวจสอบชื่อ-นามสกุลอย่างน้อย 2 คำขึ้นไปใน `registerPersonnelModal` (`#frmRegisterPersonnel`) ให้สอดคล้องกับฟอร์มขอเบิกหลัก
  - ปรับตัวอย่างชื่อในแม่แบบ Excel/CSV และข้อความตัวอย่างหน้า Import บุคลากรให้ไม่มีคำนำหน้า (คงหัวตาราง/คอลัมน์เดิม)
- **ตรวจ:** `npm test` ใน `cloudflare/` ผ่านครบ 100% (12 files / 211 tests + 3 node files / 58 tests)

---

## 2.0000000000000 Session ก่อนหน้า (2026-12-06 Audit Log: ป้ายผู้ทำผิดเมื่อผู้เบิกกรอกชื่อซ้ำเจ้าหน้าที่)

ผู้ใช้สงสัยว่าใบ `REQ-20261204-0001` ไม่ถูกอนุมัติอัตโนมัติเพราะบั๊กหรือไม่ ตรวจแล้ว**ไม่ใช่บั๊ก** เพราะใบถูกสร้างตอน 13:18:03 ก่อนเจ้าหน้าที่ล็อกอิน (13:19:20) จึงเป็น guest และเซิร์ฟเวอร์อนุมัติอัตโนมัติเฉพาะผู้ที่มี session เป็น admin/officer/approver
- **บั๊กที่พบจริง:** แถว CREATE ของ guest ขึ้นป้าย "เจ้าหน้าที่" เพราะ `findUser` ในหน้า Audit Log (`cloudflare/public/index.html`) เทียบชื่อผู้ทำกับทั้ง `Username` และ `FullName` แต่ guest ถูกบันทึกผู้ทำเป็นชื่อที่กรอกเอง (`applyActor` ใน `cloudflare/src/rpc.ts:54`) ใครกรอกชื่อซ้ำกับเจ้าหน้าที่จึงดูเหมือนเจ้าหน้าที่เป็นคนทำ
- **แก้:** ให้ `findUser` เทียบเฉพาะ `Username` (ผู้ที่ล็อกอินถูกบันทึกผู้ทำเป็น username เสมอ ตาม `applyActor` `src/rpc.ts:34-48`) ข้อมูลย้อนหลังก็แสดงถูกต้องด้วยเพราะเป็นการแก้ฝั่งแสดงผลเท่านั้น
- **ข้อควรรู้:** ถ้ามี audit ย้อนหลัง (เช่น ข้อมูลที่ย้ายมาจาก GAS) ที่บันทึกผู้ทำเป็นชื่อเต็มของผู้ใช้ที่ล็อกอิน แถวนั้นจะแสดงป้าย "ผู้เบิก" แทน
- **ตรวจ:** `npm test` ผ่าน (211 + 58 tests) และเพิ่ม regression test ใน `cloudflare/test/node/frontend.test.ts`

---

## 2.0000000000000 Session ก่อนหน้า (2026-12-06 Idempotency Key กันส่งซ้ำ: ใบขอเบิก + จัดซื้อ)

ต่อจาก timeout แยก read/write: แก้ถาวรด้วย idempotency key (ผ่าน grill-me: ขอบเขต 2 RPC, เก็บ key ในแบบร่าง, คำขอซ้ำคืนผลเดิม, ผูก key กับ hash ของเนื้อหา)
- **Schema (`cloudflare/migrations/0015_idempotency_keys.sql`, additive):**
  - `requests.idempotency_key`, `requests.idempotency_hash` (nullable) และ partial unique index `idx_requests_idempotency_key`: key อยู่บนแถวใบขอเบิกเอง การ `DELETE` ตอน rollback ของการอนุมัติอัตโนมัติ (สต็อกไม่พอ) จะลบ key ไปด้วย จึงไม่มีการ replay ผลสำเร็จปลอม
  - ตารางใหม่ `purchase_idempotency (key PK, payload_hash, created_at)` แยกออกมา เพราะการจัดซื้อ 1 ครั้งเขียนหลายแถว `purchases` (ตารางนี้ยังไม่มีงานลบแถวเก่า แต่ขนาดโตตามจำนวนครั้งที่จัดซื้อเท่านั้น)
- **Server:** `cloudflare/src/lib/idempotency.ts` (`readIdempotencyKey`, `payloadHash` = SHA-256 ของ payload ที่ normalize ฝั่งเซิร์ฟเวอร์), `FailCode` เพิ่ม `IDEMPOTENCY_MISMATCH`
  - `apiCreateRequest`: รับ `IdempotencyKey` ใน payload และตรวจ key **ก่อน** `GUEST_LIMITER` (การส่งซ้ำไม่โดน RATE_LIMIT) เขียน key ใน batch เดียวกับ INSERT ถ้าคำขอที่วิ่งพร้อมกันชน UNIQUE ทั้ง batch จะ rollback แล้ว replay ผลของตัวที่ชนะ
  - `apiPurchaseMaterials`: รับ `args[1] = { IdempotencyKey }` (optional) INSERT key อยู่ใน batch เดียวกับ purchases/lots/stock
  - ไม่ส่ง key = พฤติกรรมเดิมทุกอย่าง
- **Client (`cloudflare/public/index.html`):** `newIdemKey_()` ใช้ `crypto.randomUUID`
  - ใบขอเบิก: `S.reqIdemKey` เก็บใน draft (`IdempotencyKey`) และกู้คืนจาก draft เรียก `saveReqDraft(true)` แบบ synchronous ก่อน `api('apiCreateRequest')` ออก key ใหม่เมื่อส่งสำเร็จหรือได้ `IDEMPOTENCY_MISMATCH`
  - จัดซื้อ: `buyIdemKey` อยู่เฉพาะในหน้า (ไม่มี draft) ช่วยกันการกดซ้ำด้วย
- **ตรวจ:** `npm run typecheck` ผ่าน และ `npm test` ผ่าน (12 files / 211 tests + 3 node files / 57 tests) รวม test คำขอพร้อมกัน 3 ตัวด้วย key เดียว ได้ใบเดียว/ล็อตเดียว
- **ยังไม่ได้ทำ:** การ export D1 ก่อน migrate (`wrangler d1 export ims_db --remote`) ถูกระบบสิทธิ์บล็อก ผู้ใช้ต้องรันเอง

---

## 2.0000000000000 Session ก่อนหน้า (2026-12-06 Code Review: RPC Timeout Split Read/Write)

รีวิวโค้ด 3 commit ล่าสุด (`HEAD~3..HEAD`) พบ 2 บั๊กที่มาจาก timeout 30 วินาทีที่เพิ่มใน `api()`
- **บั๊ก 1 (สำคัญ):** `api()` ตัดทุก RPC ที่ 30 วินาที รวมถึงงานเขียน (`apiCreateRequest`, `apiPurchaseMaterials`, `apiImportPersonnel`, `apiFinishUpload` ฯลฯ) แต่การ abort ฝั่ง client ไม่ได้หยุด Worker ถ้างานช้าแต่บันทึกสำเร็จ ผู้ใช้จะเห็น "กรุณาลองใหม่" แล้วกดส่งซ้ำ ทำให้เกิดใบขอเบิกหรือรายการซื้อซ้ำ
  - **แก้:** `isReadOnly = /^api(Get|Track|Lookup|Login)/` ใช้ 30 วินาที ส่วนอื่นใช้ 120 วินาที และเมื่องานเขียน timeout ข้อความจะบอกว่า "ระบบอาจบันทึกข้อมูลแล้ว กรุณาตรวจสอบรายการก่อนลองใหม่" นอกจากนี้ error จาก network/timeout จะคืน `code:'NETWORK'` หรือ `code:'TIMEOUT'`
- **บั๊ก 2 (nit):** เมื่อ `doLookupPersonnel_()` ล้มเหลวเพราะ network/timeout จะแสดงลิงก์ "คลิกเพื่อเพิ่มประวัติผู้เบิกใหม่" เหมือนกรณีไม่พบรหัส ซึ่งอาจทำให้ลงทะเบียนบุคลากรซ้ำ
  - **แก้:** แยกกรณี `NETWORK`/`TIMEOUT` ให้แสดงเฉพาะข้อความ error และไม่แสดงปุ่มลงทะเบียน
- **ไฟล์:** `cloudflare/public/index.html`, `cloudflare/test/node/frontend.test.ts` (เพิ่ม 2 regression tests)
- **ตรวจ:** `npm test` ใน `cloudflare/` ผ่าน (12 files / 203 tests + 3 node files / 56 tests)

---

## 2.0000000000000 Session ก่อนหน้า (2026-12-02 Fix Material Option data-stock Collision in addItemRow)

ผ่าน grill-me + ทดสอบบน Production (read-only) และ Local Dev: ผู้ขอเบิกเลือกพัสดุที่มีสต็อกคงเหลือ (เช่น `001-0005`, `001-0003`) แล้วกดส่งคำขอ ระบบแสดงข้อผิดพลาด `ไม่พบรายการพัสดุที่ถูกต้อง` และช่อง `คงเหลือ` แสดง `-`
- **สาเหตุหลัก:** ใน `renderGroupedMaterialOptions()` (`cloudflare/public/index.html:1353`) `<option>` แต่ละตัวมี `data-stock="<StockQty>"` ส่วนใน `addItemRow()` (`cloudflare/public/index.html:9574,9603`) ใช้ global selector `$(`[data-stock="${i}"]`)` (`document.querySelector`) เมื่อ `<select>` มาก่อน `<input data-stock="${i}">` ใน DOM และมี `<option>` ที่มี `StockQty == i` (เช่น `001-0003` สต็อก `1` ในแถวที่ 1 หรือ `001-0005` สต็อก `2` ในแถวที่ 2) คำสั่งจึงจับ `<option>` แทน `<input>` ทำให้ (1) ช่อง `คงเหลือ` ว่าง (`-`) และ (2) `.value` ของ `<option>` นั้นถูกเขียนทับจาก `"M-..."` เป็นเลขสต็อก (`"1"`/`"2"`) เมื่อส่งไป `apiCreateRequest` (`cloudflare/src/api/requests.ts:335-336`) จึงหา `materials.id` ไม่พบและคืน `ไม่พบรายการพัสดุที่ถูกต้อง`; นอกจากนี้ `mq` (`input`) ยังไม่ล้าง `data-unit` เมื่อผลค้นหาว่างจนรีเซ็ตการเลือก
- **เปลี่ยน:**
  - `cloudflare/public/index.html`: ใน `addItemRow()` กำหนด scope ภายใน `rowEl = $('#itemRows').lastElementChild` ด้วย tag+attribute selector (`select[data-sel]`, `input[data-mq]`, `input[data-code]`, `input[data-stock]`, `span[data-unit]`, `input[data-qty]`, `button[data-rm]`) และแยก helper `syncRowDisplay()` ใช้ทั้งใน `sel` (`change`) และ `mq` (`input`) เพื่อล้างหน่วยพร้อมรหัส/คงเหลือเมื่อรีเซ็ตตัวเลือก
  - `cloudflare/test/node/frontend.test.ts`: เพิ่ม regression test ตรวจการ scope selector ใน `addItemRow()` และ `syncRowDisplay()` ใน `mq.addEventListener('input')`
- **ตรวจ:** `npm run typecheck` (`tsc --noEmit`) และ `npm test` ใน `cloudflare/` ผ่านครบ 100% (12 files / 203 tests + 3 node files / 54 tests) และทดสอบ DOM จริงบน `wrangler dev --local --port 8791` (เลือก `001-0003` แถว 1 + `001-0005` แถว 2 + กดส่งได้ `ok: true` + ทดสอบล้างหน่วยเมื่อค้นหาไม่พบ)

---

## 2.0000000000000 Session ล่าสุด (2026-11-25 Remove Duplicate GEMINI.md & Global Tooling Tuning)

ผ่าน grill-me + karpathy-guidelines: ลดการโหลดกฎซ้ำซ้อนเข้า `<user_rules>` และปรับจูนเครื่องมือระดับ Global
- **เปลี่ยนใน Repo:**
  - ลบ `GEMINI.md` (`2,333 bytes`, 41 บรรทัด) ออกเนื่องจากเนื้อหาบล็อก `<!-- graft:start -->...<!-- graft:end -->` ซ้ำ 100% กับส่วนท้ายของ `AGENTS.md` (ยังคง `AGENTS.md` ไว้เป็นแหล่งเดียว และคง `egm` กับ Global `~/.gemini/GEMINI.md` ไว้ตามเดิม)
- **เปลี่ยนระดับ Global (`~/.gemini/`):**
  - ติดตั้งปลั๊กอิน `agy-fast` (`v0.3.1`) ที่ `~/.gemini/config/plugins/agy-fast` ตั้ง `--auto-update notify` และ `toolLoading: eager`
  - เพิ่ม `~/.gemini/config/plugins/agy-fast/rules/AGENTS.local.md` (`trigger: always_on`) แยกบทบาทการใช้ `graft` (สำหรับ repo ที่ index แล้ว) / `agy-fast_fast` (repo ที่ไม่ได้ index + `apply_edits` / `run_checks`) / `rtk` (คำสั่งเดี่ยวที่ stdout ยาว)
  - ลบ `sigmap` ออกจาก `~/.gemini/config/mcp_config.json` และ `~/.gemini/antigravity-ide/mcp_config.json` (คง `drawio` ไว้)
- **ตรวจ:** `npm test` ใน `cloudflare/` ผ่านครบ (12 files / 203 tests + 3 node files / 53 tests); `graft build` ผ่าน (352 nodes, 932 edges, 48 cards) และยืนยันว่าไม่สร้าง `GEMINI.md` กลับมาซ้ำ

---

## 2.000000000000 Session ล่าสุด (2026-11-24 Fix Stuck Withdrawal Loader on Guest Submit & RPC Timeout)

ผ่าน grill-me: ผู้ใช้งานทั่วไป (guest) บนมือถือ Android กดส่งใบขอเบิกแล้วค้างหน้าโหลด `กำลังตรวจสอบรหัสบุคลากร...` หรือ `กำลังบันทึกใบขอเบิก...`
- **สาเหตุหลัก:** (1) `doLookupPersonnel_`, `applyPersonnelToReqForm_`, และ `doClearPersonnel_` ถูกประกาศซ้อนไว้ใน `viewRequestForm()` แต่ `submitRequestInner()` เรียกใช้ `doLookupPersonnel_` จากระดับ top-level ทำให้เกิด `ReferenceError` เมื่อกรอกรหัสบุคลากรแล้วกดส่งโดย `S.reqPersonnel` ยังว่าง ส่งผลให้ `hideLoader()` ไม่ถูกเรียกและค้างหน้าโหลดถาวร (2) `submitRequest` / `submitRequestInner` ไม่มี `try/catch` และ `finally{ hideLoader(); }` ครอบทุกทางออก (3) `api()` เรียก `fetch` โดยไม่มี timeout ทำให้เมื่อเครือข่ายมือถือสะดุดหน้าโหลดค้างไม่คืนสถานะ
- **เปลี่ยน:**
  - `cloudflare/public/index.html`: ย้าย `doLookupPersonnel_`, `applyPersonnelToReqForm_`, `doClearPersonnel_` ออกมาไว้ระดับ top-level หลัง `viewRequestForm()`, รีเซ็ต `S.reqPersonnel = null` เมื่อเปิดฟอร์มใหม่, เพิ่ม `catch` ใน `submitRequest()` ให้เรียก `hideLoader()` + `alertErr()`, ครอบ `doLookupPersonnel_` ใน `submitRequestInner()` ด้วย `try/finally{ hideLoader(); }`, และเพิ่ม `AbortController` timeout 30 วินาทีใน `api()` พร้อมคืนข้อความภาษาไทยเมื่อ `AbortError`
  - `cloudflare/test/node/frontend.test.ts`: เพิ่ม 3 static/regression tests ตรวจ scope ระดับ top-level ของ helpers, การเรียก `hideLoader()` ใน error/finally, และ timeout `AbortController` ใน `api()`
- **ตรวจ:** `npm run typecheck` (`tsc --noEmit`) และ `npm test` ใน `cloudflare/` ผ่านครบ 100% (12 files / 203 tests + 3 node files / 53 tests); ยังไม่ได้ทดสอบกดส่งจริงบนอุปกรณ์ Android บน production

---

## 2.00000000000 Session ล่าสุด (2026-11-18 Office Hours Notice on Requisition Form)

ผ่าน grill-me: ปัญหา "เบิกพัสดุตอนเลิกงาน เจ้าหน้าที่ไม่อยู่" — ผู้ใช้ยืนยันไม่มีคนเวรตอนเย็น และเคสด่วนเกิดแทบไม่มี จึงตัดสินใจ **ไม่เพิ่มกลไกใหม่** (ไม่ทำปฏิทินเวร/auto-approve) ให้ใบที่ยื่นนอกเวลาได้รับการพิจารณาวันทำการถัดไปตามปกติ และเคสด่วนใช้การอนุมัติทางไกลผ่านมือถือ/LINE ที่มีอยู่แล้ว (เป็นนโยบาย ไม่ใช่โค้ด)
- **เปลี่ยน (`cloudflare/public/index.html` เท่านั้น):** เพิ่ม banner ข้อความแจ้งเวลาทำการบนสุดของฟอร์มขอเบิก (`#frmReq`, แสดงทั้งผู้ล็อกอินและ guest): "เวลาทำการรับ-จ่ายพัสดุ: 08:30–16:30 น. ทุกวันทำการ" + หมายเหตุใบนอกเวลาจะพิจารณาเช้าวันทำการถัดไป; ใช้ pattern banner เดิมของไฟล์ (`bg-brand-50` + `fa-clock`) ไม่แตะ logic ใด ๆ
- **ปรับตามฟีดแบ็กผู้ใช้ (คอมมิตเดียวกัน):** (1) ซ่อน banner สำหรับผู้ที่อนุมัติเองได้ — เงื่อนไขแสดงเฉพาะ `!S.user || Role 'guest' || Role 'staff'` (ยืนยันผู้อนุมัติ = admin+officer จาก `apiUpdateRequestStatus` access `'officer'` + `ROLE_RANK` ที่ `rpc.ts:23-24`); (2) ข้อความระบุวันชัดเจน: "จ.–ศ. 08:30–16:30 น." แทน "ทุกวันทำการ"
- **ตัดสินใจที่ไม่ทำ (บันทึกไว้):** ปฏิทินเวร officer (D1 + routing), ช่วงเวลารับของ, auto-approve นอกเวลา — ทิ้งไว้จนกว่าเคสด่วนจะเกิดบ่อยขึ้น; nice-to-have ค้าง: เรียงคิวรออนุมัติจากเก่าสุดก่อน (ปัจจุบัน `created_at DESC` ที่ `requests.ts:477`)
- ตรวจ: `npm test` ผ่าน (203 + 50); ยังไม่ได้ทดสอบเบราว์เซอร์จริง/production และไม่มีเทสต์อัตโนมัติสำหรับโค้ดหน้าเว็บส่วนนี้

---

## 2.0000000000 Session ล่าสุด (2026-11-13 Draft Isolation: Lowercase Keys + Clear on Logout)

ผ่าน grill-me (Q1–Q4): แบบร่างใบขอเบิก (`req_form_draft_v1_<user>`) และใบสั่งซื้อ (`po_draft_<user>`) ใน `localStorage` แยกตามบัญชีอยู่แล้ว; เพิ่มการกันรั่ว/ซ้ำซ้อน
- **เปลี่ยน (`cloudflare/public/index.html` เท่านั้น):** คีย์ทั้งสองแปลงชื่อผู้ใช้เป็นตัวพิมพ์เล็ก (ระบบไม่แยกตัวพิมพ์); เพิ่ม `clearDraftsOnLogout_()` เรียกตอนกดออกจากระบบ (ผู้ใช้ปกติหลังกดยืนยัน และ guest)
- **ไม่ได้ทำ (ตั้งใจ):** ข้อ "ล้างเมื่อรหัสบุคลากรไม่ตรงแบบร่าง" ทำไม่ได้จริง เพราะกู้แบบร่างด้วยรหัสที่เก็บไว้เอง ไม่มีรหัสใหม่ให้เทียบ; guest ได้รับการป้องกันด้วยการล้างตอนกดออก + ล้างเมื่อส่งสำเร็จ (เดิม) + TTL 30 นาที; หมดอายุเซสชัน/`forceLogout_` ไม่ล้างแบบร่าง เพื่อให้กู้งานที่กรอกค้างได้
- **ผลที่ควรรู้:** แบบร่างใบสั่งซื้อ (ชื่อผู้รับ/ผู้ออก/ตำแหน่ง) เดิมตั้งใจจำข้ามครั้ง ตอนนี้ถูกล้างทุกครั้งที่ออกจากระบบ (ตามที่อนุมัติ); แบบร่างเดิมที่ชื่อผู้ใช้มีตัวพิมพ์ใหญ่จะไม่ถูกกู้ (อายุ ≤30 นาที ผลกระทบน้อย)
- ตรวจ: `npm test` ผ่าน (203 + 50), tsc ผ่าน; ยังไม่ได้ทดสอบเบราว์เซอร์จริง/production และไม่มีเทสต์อัตโนมัติสำหรับโค้ดหน้าเว็บส่วนนี้

---

## 2.000000000 Session ล่าสุด (2026-11-13 Settings: Notification Field Alignment)

ผ่าน grill-me (Q1–Q4): จัดช่องในกลุ่ม "การแจ้งเตือน (Telegram + LINE)" หน้าตั้งค่าระบบให้แนวเท่ากัน (เดิมช่อง Telegram Chat ID ต่ำกว่า Bot Token เพราะแถว label ของ Chat ID มีปุ่มทดสอบจึงสูงกว่า)
- **เปลี่ยน (`cloudflare/public/index.html` เท่านั้น ปรับ class ไม่แตะ id/logic):** แถว label ของ Bot Token, Chat ID, LINE token, LINE Group ID สูงเท่ากัน (`h-7`); ปุ่ม "ทดสอบส่งข้อความ" (Telegram/LINE) ขยายพื้นที่แตะเป็น 44px (`min-h-[44px] -my-2`) โดยไม่ดันแถวสูงขึ้น; เพิ่ม `for=` ให้ label ผูกกับ input
- **ยืนยันข้อเท็จจริง (ไม่ได้แก้โค้ด):** ข้อความที่พิมพ์ในช่อง "อื่น ๆ (พิมพ์เอง)" ของความจำเป็นในการเบิก ถูกส่งไปทั้ง Telegram (`newRequestText`, `telegram.ts:100`, ผ่าน `esc()`) และ LINE (`lineFlex.ts:29` + ข้อความสำรองใน `admin.ts:52`) เฉพาะ "ใบขอเบิกใหม่"; ข้อความอนุมัติ/ไม่อนุมัติไม่มีวัตถุประสงค์ (ตัดสินใจไม่เพิ่ม)
- **การ์ด LINE ข้อความยาว:** แถวใช้ `wrap: true` จึงขึ้นบรรทัดใหม่ ไม่ล้น (ช่องจำกัด 500 ตัวอักษร) ไม่ต้องตัดข้อความ
- **ตรวจ:** หน้าทดสอบ markup เดียวกันบน localhost:1024px — Token/Chat ID top และสูงเท่ากัน (79px/50px), ไม่มี overflow แนวนอน; ยังไม่ได้เปิดหน้าตั้งค่าจริงบน production/local dev; `npm test` ผ่าน (203 + 50)

---

## 2.00000000 Session ล่าสุด (2026-11-13 Requisition Purpose: Text Box Only for "Other")

ผ่าน grill-me (Q1–Q2): ช่องพิมพ์ของความจำเป็นในการเบิกขึ้นเฉพาะตอนเลือก "อื่น ๆ (พิมพ์เอง)" (เดิมสองข้อแรกลงท้าย "..." มีช่องพิมพ์ซ้ำข้อความเดียวกัน)
- **เปลี่ยน (`cloudflare/public/index.html` เท่านั้น):** `PURPOSE_OPTIONS` เป็นรายการข้อความล้วน (ไม่มี `prefix`/"..."), `setPurposeUi_`/`onPurposeSelect_` แสดงช่องพิมพ์เฉพาะ `PURPOSE_OTHER` (เริ่มว่าง โฟกัสให้พิมพ์), ตรวจก่อนส่งเหลือกรณีว่างอย่างเดียว; ข้อความเก่า/แบบร่างที่ไม่ตรงข้อใด (รวมที่ขึ้นต้นด้วยสองข้อแรกแล้วมีต่อท้าย) กู้เป็น "อื่น ๆ" พร้อมข้อความเดิม
- **ผลที่ยอมรับ:** ใบเบิกที่เลือกสองข้อแรกจะไม่มีชื่อวิชา/โครงการต่อท้าย (ถ้าต้องการ ให้เลือก "อื่น ๆ" แล้วพิมพ์เอง) ถ้าภายหลังต้องการชื่อวิชา/โครงการ ให้คืนช่องพิมพ์แบบเริ่มว่างสำหรับสองข้อนี้ (ตัวเลือก ข ที่เสนอไว้ตอน grill)
- **ตรวจบน local dev (มือถือ 375px):** ตัวเลือกไม่มี "...", เปิดใหม่ = ค่าเริ่มต้นไม่มีช่องพิมพ์, เลือก "อื่น ๆ" ช่องขึ้นและโฟกัส, กู้แบบร่าง "อื่น ๆ" ได้, ข้อความเก่ากู้เป็น "อื่น ๆ", validation 2 กรณีถูกต้อง, ไม่ล้นจอ `npm test` ผ่าน (203 + 50), typecheck ผ่าน
- ไม่มีเทสต์อัตโนมัติสำหรับโค้ดหน้าเว็บส่วนนี้; ยังไม่ได้ทดสอบบน production

---

## 2.0000000 Session ล่าสุด (2026-11-13 Requisition Purpose Default)

ผ่าน grill-me (Q1–Q3): ตั้ง "เพื่อการดำเนินงานสำนักงานประจำวัน" เป็นค่าเริ่มต้นของช่องความจำเป็นในการเบิก (ทุกบทบาท; ผู้ใช้ยืนยันว่าใบเบิกส่วนใหญ่เป็นงานสำนักงาน — อ่านสถิติ production ไม่ได้ เพราะระบบปฏิเสธการอ่านข้อมูล production)
- **เปลี่ยน (`cloudflare/public/index.html` เท่านั้น):** `PURPOSE_DEFAULT`; `viewRequestForm` เลือกค่านี้ให้เมื่อช่องว่าง (แบบร่างที่กู้คืนมีค่าเดิมก็ใช้ค่านั้น; ปุ่ม "ล้างฟอร์ม" กลับเป็นค่าเริ่มต้น); `saveReqDraft` ไม่นับค่าเริ่มต้นอย่างเดียวเป็นเนื้อหาแบบร่าง; หน้าต่างยืนยันส่งแสดงบรรทัด "ความจำเป็น: ..." (ใช้ `html` + `esc()`)
- **ตรวจบน local dev (มือถือ 375px):** เปิดฟอร์มใหม่ = ค่าเริ่มต้น, เปลี่ยนข้อแล้วกู้แบบร่างได้ค่าที่เลือก, ล้างฟอร์มกลับเป็นค่าเริ่มต้น, เลือก "-- เลือก --" แล้วคงว่าง, หน้าต่างยืนยันแสดงข้อความที่จะส่ง (ยกเลิก ไม่ได้ส่งจริง) `npm test` ผ่าน (203 + 50), typecheck ผ่าน
- **ข้อควรระวัง:** การเปิด URL เดิมที่ต่างแค่ `#` ในเบราว์เซอร์ทดสอบไม่โหลดหน้าใหม่ ต้องใส่พารามิเตอร์ (เช่น `?r=2`) หรือรีโหลดก่อนทดสอบ
- ยังไม่ได้ทดสอบบน production และไม่มีเทสต์อัตโนมัติสำหรับโค้ดหน้าเว็บส่วนนี้

---

## 2.000000 Session ล่าสุด (2026-11-13 Requisition Purpose: Select with Always-Visible Options)

ผ่าน grill-me (Q1–Q7): ช่อง "มีความจำเป็นต้องเบิกพัสดุเพื่อ" เดิมเป็น `<input list>` + `<datalist>` ซึ่งเบราว์เซอร์กรองตัวเลือกตามข้อความที่มีอยู่ ทำให้เห็นข้อเดียวเมื่อช่องมีค่าแล้ว
- **เปลี่ยน (`cloudflare/public/index.html` เท่านั้น):** `#rPurposeSel` (select แสดงครบ: "-- เลือก --" + 5 ข้อเดิม + "อื่น ๆ (พิมพ์เอง)") และ `#rPurpose` ยังเป็นช่องเก็บค่าจริงที่ส่งเป็น `Purpose` (ไม่แก้ schema/backend) ข้อที่ลงท้าย "..." (เรียนการสอนรายวิชา, กิจกรรมโครงการนักศึกษา) และ "อื่น ๆ" แสดงช่องพิมพ์ ข้ออื่นไม่มีช่องพิมพ์
- **ฟังก์ชันใหม่:** `PURPOSE_OPTIONS`, `purposeSelectOptions_()`, `setPurposeUi_()` (ใช้กู้แบบร่าง: ตรงข้อไหนเลือกข้อนั้น ไม่ตรงเลือก "อื่น ๆ"), `onPurposeSelect_()`; ตรวจก่อนส่ง: ว่าง → โฟกัส select, เลือกข้อที่ต้องต่อท้ายแต่ไม่พิมพ์เพิ่ม → ข้อความเตือน + โฟกัสช่องพิมพ์
- **ไม่แตะ:** หน้าแก้ไขใบเบิกของผู้ดูแล (`#editReqPurpose`); ทุกบทบาทเห็นเหมือนกัน
- **ตรวจบน local dev (มือถือ 375px, บัญชีทดสอบเจ้าหน้าที่):** ตัวเลือกครบ 7 รายการ select สูง 49px ไม่ล้นจอ; เลือก/พิมพ์ต่อ/อื่น ๆ ทำงาน; กู้แบบร่างทั้ง 3 กรณี + ข้อความเก่าที่ลงท้าย "..." ถูกต้อง; validation 3 กรณี (ว่าง, ข้อต่อท้ายไม่พิมพ์เพิ่ม, อื่น ๆ ว่าง) แสดงข้อความและโฟกัสถูกที่ ส่วนกรณีที่ถูกต้องเข้าถึงหน้าต่างยืนยันส่ง (ยกเลิก ไม่ได้ส่งจริง)
- **Verify:** `npm test` ผ่าน (Cloudflare 203 + Node 50), typecheck ผ่าน
- **ยังไม่ได้ทำ:** ดูภาพหน้าจอจริงของฟอร์ม (หน้าต่างเบราว์เซอร์ถูกซ่อน screenshot หมดเวลา) และยังไม่ได้ทดสอบบน production; ไม่มีเทสต์อัตโนมัติสำหรับโค้ดหน้าเว็บส่วนนี้
- **หมายเหตุ:** พอร์ต 8787 มักถูกแอปอื่นใช้ ให้ใช้ `wrangler dev --local --port 8791`

---

## 2.00000 Session ล่าสุด (2026-11-13 Admin-Pinned Daily Task in Mobile Shortcuts)

ผ่าน grill-me (Q1–Q6): ผู้ดูแลเลือก "งานประจำวัน" ให้เป็นช่องแรกของเมนูทางลัดบนมือถือ ค่าเดียวใช้ร่วมกันทุกคน เปลี่ยนได้ทุกเมื่อ
- **Migration (additive) `0014_settings_daily_task_view.sql`:** `settings.daily_task_view TEXT NOT NULL DEFAULT 'a-dash'` (ผู้ใช้อนุมัติ) ย้อนกลับ: ไม่ต้องแก้ข้อมูล ค่าเริ่มต้นให้ลำดับเดิม; ผลกับ production เกิดเมื่อ push ขึ้น `main` (workflow รัน D1 migrations)
- **Backend:** `rows.ts` map `daily_task_view` → `DailyTaskView`; `admin.ts` เพิ่ม `DAILY_TASK_VIEWS` (17 id ตาม `MENUS.admin`), `apiSaveSettings` ตรวจ id (ไม่ถูกต้อง → `VALIDATION`, ว่าง/ไม่ส่ง → คงค่าเดิม); `auth.ts` `apiGetBootstrap` ส่ง `DailyTaskView` ให้ทุกบทบาท
- **Frontend (`index.html`):** แยก `renderShortcuts()` ย้ายงานที่เลือกไปช่องแรกของ `#shortcutGrid` (ถ้าไม่มีในเมนูของบทบาทนั้นใช้ลำดับปกติ); dropdown `#fDailyTask` ในหน้าตั้งค่า (ผู้ดูแลเท่านั้น); เรียก `renderShortcuts()` หลัง bootstrap และหลังบันทึก; ไม่แตะเมนูด้านข้างและแถบนำทางล่าง
- **Test:** เพิ่มเทสต์ใน `test/admin.test.ts`, ปรับรายการคีย์ใน `test/auth.test.ts`; `npm test` ผ่าน (Cloudflare 203 + Node 50), `npm run typecheck` ผ่าน
- **ยังไม่ได้ทดสอบบนเบราว์เซอร์จริง** (UI dropdown และการสลับลำดับทางลัดบนมือถือ); เมนูผู้ดูแลมี 17 รายการ (ไม่ใช่ 11 ตามที่เคยแจ้งตอน grill)

---

## 2.0000 Session ล่าสุด (2026-11-13 Concise-Output Default in AGENTS.md)

- เพิ่มข้อ 8 "Output (ประหยัด token)" ใน `AGENTS.md`: ใช้สกิว `concise-output` เป็นค่าเริ่มต้นทุกคำตอบ คงพาธ/คำสั่ง/error ให้ตรงต้นฉบับ
- บันทึก memory ฝั่ง Claude (`concise-output-always-on.md`) ไม่อยู่ใน repo
- ไม่มีการเปลี่ยนโค้ด/schema/config/migration
- Verify: `npm test` ใน `cloudflare/` ผ่าน (Cloudflare Vitest 202 + Node Vitest 50)
- ยังไม่ได้ทำ: `graft build` (ขั้นตอนที่ 6) จะรันหลัง push

---

## 2.000 Session ล่าสุด (2026-11-13 Dashboard "วัสดุใช้ไป" Definition Aligned with Account)

- ตรวจตัวเลขกับ D1 จริง (SELECT อย่างเดียว): คงคลัง 26,138.40 = ผลรวมมูลค่า `material_lots`, 44 รายการ, แจ้งเตือน 11 ตรงกันทุกหน้า
- แก้ `apiGetAdminDashboard` ใน `cloudflare/src/api/reports.ts`: `usedValue`/`usedQty` ใช้ค่าเดียวกับหน้าบัญชีพัสดุ (`inventoryAccount` ปีงบประมาณปัจจุบัน) แทนการนับใบเบิกที่อนุมัติทั้งหมดตลอดเวลา ผลคือรวมการปรับยอดสต็อกเป็น "ใช้ไป" และสมการ ยกมา + รับ − ใช้ = คงเหลือ ตรงกันทุกหน้า
- ปรับเทสต์ `test/consistency.test.ts` (20 → 30 และต้องเท่ากับบัญชีพัสดุ) และ `test/reports.test.ts` (68/5670 → 4/40 และเทียบกับบัญชีพัสดุ)
- Verify: `npm test` ผ่าน (Worker 202 + Node 50), typecheck ผ่าน
- แก้ข้อมูล production 3 รายการ (ผู้ใช้อนุมัติ): `001-0021` (ยกมา 4 → 3), `001-0022` (ยกมา 3 → 2) และ `8851552201016` (ปรับยอด −10 → รายการสุทธิ 0 เก็บค่าเดิมใน note) ด้วย `cloudflare/scripts/fix-2026-11-13-opening-mismatch.sql` ตรวจซ้ำด้วย `verify-2026-11-13-opening-mismatch.sql` ได้ ok = 1 ทั้ง 3 แถว (ยอดสมุดบัญชี = สต็อก = ล็อต)
- แก้ราคา 0 ของ `001-0025` (purchase `P-6BDE2C20` และ lot `LOT-63AB0A12` → 95 ตามใบเบิกและราคาพัสดุ) ด้วย `cloudflare/scripts/fix-2026-11-13-lot-0025-price.sql` ผลคือมูลค่าล็อตที่ใช้ไป = 2,037.60 = บัญชีพัสดุ (เดิมต่างกัน 95) ไม่กระทบมูลค่าคงเหลือ 26,138.40
- ตรวจเว็บจริงหลังล็อกอิน: แดชบอร์ด/บัญชีพัสดุ/ทะเบียนวัสดุคงเหลือ ตรงกัน (172 + 3,025 − 27 = 3,170; 10,635 + 17,541 − 2,037.60 = 26,138.40)
- สำรองก่อนแก้: `cloudflare/backup-before-opening-fix.sql` (ไม่ commit เพราะมีข้อมูลจริง) rollback = นำค่าเดิมจาก backup/ note กลับ
- ยังค้าง: `8851552201016` มีรายการ IN 24 ซ้ำ 2 รายการใน `stock_movements` (ไม่ได้แตะ) อาจทำให้บัตรสต็อกแสดงผิด ยังไม่ได้ตรวจ

---

## 2.00 Session ล่าสุด (2026-11-13 Staff Login Heading Text)

- แก้หัวข้อฟอร์มเข้าสู่ระบบหน้าแรกใน `cloudflare/public/index.html:311` จาก "สำหรับเจ้าหน้าที่และผู้ดูแลระบบ — เข้าสู่ระบบ" เป็น "เข้าสู่ระบบสำหรับเจ้าหน้าที่" (เปลี่ยนเฉพาะข้อความ ไม่แตะไอคอน/สไตล์/layout)
- Verify: `npm test` ผ่าน (Worker 202 + Node 50)
- ไม่มีการเปลี่ยน schema/config/skill/plugin

---

## 2.0 Session ล่าสุด (2026-11-12 Persona UX Test + Track-Status Privacy Fix)

- **ทดสอบ UX/QA 6 Persona (guest, ไม่ส่งใบเบิกจริง):** รายงานเต็มที่ `docs/UX-TEST-REPORT-2026-11-12.md` (สรุป: NOT READY, Top 10 + แนวทางแก้) พร้อมภาคผนวกตรวจฝั่ง admin แบบอ่านอย่างเดียว
- **fix(requests): ปิดช่องโหว่ PII ของ `apiTrackRequest` (public):**
  - เดิม: ค้นด้วยชื่อบางส่วนได้ใบเบิกคนอื่นทั้งใบ (ชื่อ หน่วยงาน วัตถุประสงค์ รายการพัสดุ) โดยพิมพ์แค่ 1 ตัวอักษร
  - ใหม่ (`cloudflare/src/api/requests.ts`): เลขที่ใบเบิก/ID ตรงเป๊ะ → รายละเอียดเต็มเหมือนเดิม; ค้นด้วยชื่อ → ต้อง ≥ 3 ตัวอักษร (`TRACK_NAME_MIN_CHARS`) และคืนเฉพาะสรุปแบบปิดบังชื่อ (`maskName`: `สม*** ใจ***`) ไม่มี Department/Purpose/Items/RejectReason/ApprovedBy และมี `Summary: true`
  - Frontend (`cloudflare/public/index.html`, `viewPublicTrack`): แสดงการ์ดสรุปเมื่อ `Summary` + ข้อความแนะนำให้ใช้เลขที่ใบเบิกดูรายละเอียด
  - Test: ปรับ `cloudflare/test/requests.test.ts` ("track by DocNo exact or FullName substring")
  - **ยังไม่ได้ทำ:** rate limit ของ endpoint public; เลขที่ใบเบิกเดาได้ (รูปแบบ REQ-YYYY-NNNN ต่อเนื่อง) จึงยังไล่เดาได้ — พิจารณาเพิ่มรหัสยืนยัน (เช่น รหัสบุคลากร) หรือ rate limit ภายหลัง
- **Verify:** `npm test` ใน `cloudflare/`: Cloudflare Vitest 12 files/199 tests + Node Vitest 3 files/50 tests ผ่านทั้งหมด
- **fix(frontend): Double-submit guard (Top 10 ข้อ 9)** ใน `cloudflare/public/index.html`:
  - `submitRequest` เป็น wrapper: flag `S.submitting` + disable ปุ่ม submit และคืนสถานะใน `finally`; ตรรกะเดิมย้ายไป `submitRequestInner`
  - `viewPublicTrack` → `doSearch`: flag `trackBusy`, disable `#btnDoTrack`, ครอบ try/catch/finally (เครือข่ายล้มแล้วไม่ค้าง spinner)
  - ไม่มี unit test ใหม่ (โค้ด frontend ล้วน) — ยังไม่ได้ทดสอบ double-click จริงบน browser หลัง deploy ผ่านการส่งใบเบิกจริง (production)

- **รอบแก้ตามรายงาน UX (Top 10 ที่เหลือ) — ทดสอบบน local dev (`wrangler dev --local` + D1 local + ข้อมูลทดสอบ) ไม่แตะ production:**
  - **Validation (ข้อ 10):** server (`requests.ts`) บังคับจำนวนเต็ม (`QTY_MSG`) และจำกัดความยาว ชื่อ/ตำแหน่ง 100, สังกัด 200, วัตถุประสงค์/หมายเหตุ 500, หมายเหตุรายการ 200 (`FIELD_MAX`, `checkFieldLengths`); `apiTrackRequest` คำค้น ≤ 100; เพดาน 50 รายการมีอยู่แล้ว (`MAX_ITEMS`) ฝั่งหน้าเว็บตั้งเพดานเท่ากัน (`MAX_REQ_ROWS`); ข้อความเมื่อจำนวนไม่ถูกต้องไม่ผิดบริบทแล้ว (ตรวจ `!valid` ก่อน `!items.length`)
  - **ฟอร์มขอเบิก (ข้อ 5, 8):** เหลือผลค้นหาเดียว → เลือกให้อัตโนมัติ, Enter ในช่องค้นหาเลือกรายการแรก (ไม่ submit ฟอร์ม), แสดงหน่วย, ช่องรหัส/คงเหลือ `tabindex=-1`, ปุ่มสแกน/เพิ่ม/ลบมีข้อความ+aria-label, สังกัดไม่มีค่าเริ่มต้น, ปุ่มเป็น "ส่งใบขอเบิก" + ข้อความเตือนให้จดเลขที่, dialog ยืนยัน `focusCancel`
  - **Accessibility (ข้อ 3):** skip link, `main#content` รับโฟกัสและย้ายโฟกัสทุกครั้งที่ `go()`, label/aria-label ครบทุกช่อง/ปุ่มไอคอนหลัก, focus ring ชัด, `aria-live` ที่ผลติดตามสถานะ, placeholder เข้มขึ้น
  - **หน้าแรก (ข้อ 4):** ปุ่ม guest ใหญ่ (≥56px), พับฟอร์ม login เจ้าหน้าที่ใน `<details id="staffLoginBox">` (กางเองเมื่อเปิดลิงก์ `#a-*`/`#t-*` ตรง), เอาชิปที่กดไม่ได้ออก
  - **มือถือ (ข้อ 6, 7):** input/select/textarea 16px (`!important` เพราะ Tailwind `text-sm` ชนะ), bottom nav แสดงชื่อเต็มสูงสุด 2 บรรทัด, หน้า "พัสดุหมด/ใกล้หมด" ซ่อนปุ่ม พิมพ์รายงาน/ส่งไปทำใบสั่งซื้อ จาก guest และใช้คำว่า "ระดับขั้นต่ำ"
  - **Privacy ต่อเนื่องจากข้อ 1 (Q8):** รายละเอียดเต็มของ `apiTrackRequest` ต้องใช้ เลขที่ใบเบิก + นามสกุลผู้ขอเบิก (`args[1]`); ข้อความ "ไม่พบ" ใช้ข้อความเดียว (`TRACK_NO_MATCH`) ทั้งกรณีไม่มีเลขที่/นามสกุลผิด/ค้นชื่อไม่พบ เพื่อไม่ให้ยืนยันเลขที่ที่เดา; หน้าเว็บมีช่องนามสกุล (`#trackSurname`)
  - **แก้ race ฟอร์มวาดซ้ำ (ติดตามผล):** สาเหตุคือ `enterGuest()` เรียก `enterApp()` (ซึ่งเปิดหน้าปลายทางเอง) แล้วเรียก `go(targetView)` ซ้ำ → `viewRequestForm` รัน 2 ครั้ง ครั้งที่สองวาดทับข้อความที่พิมพ์ไปแล้ว; แก้โดยให้ `enterApp(forceView)` รับปลายทางและเลิกเรียก `go()` ซ้ำ + ใส่ตัวนับ `S.reqFormSeq` ใน `viewRequestForm` ให้เฉพาะการเรียกล่าสุดวาดฟอร์ม; และการกู้ร่างจะกู้จำนวนเฉพาะเมื่อกู้รายการพัสดุได้ (พัสดุหมดสต็อก/ถูกลบแล้วไม่เหลือจำนวนลอย ๆ) — ตรวจบน local dev: เรียก `apiGetMaterials` 1 ครั้งแทน 2, ข้อความที่พิมพ์ทันทีหลังฟอร์มขึ้นไม่หาย
  - **หน้าแรก/login (ตามผลตอบรับ):** เลิกพับฟอร์ม login เจ้าหน้าที่ (เอา `<details>` ออก, ใช้ `<section id="staffLoginBox">` + หัวข้อคั่น) ย้อนการตัดสินใจเดิม; ปุ่ม "ขอเบิกพัสดุ"/"ติดตามสถานะ" ใช้ `text-base whitespace-nowrap`, สูง 56px เท่ากัน, grid `auto-fit minmax(9.5rem,1fr)` (เรียงข้างกันเมื่อกว้างพอ ซ้อนแถวเมื่อแคบ); ลด padding/ช่องไฟ และซ่อนแบนเนอร์ตกแต่งเมื่อจอเตี้ย `@media (max-height:820px)` ให้ปุ่ม guest + ฟอร์ม login พอดีหน้าจอเดียวตั้งแต่ 1366×768; มือถือ (<md) ย่อหัวสีน้ำเงิน (โลโก้ 64px, ซ่อนคำอธิบาย) ให้เห็นปุ่ม guest และฟอร์ม login เกือบทั้งหมดโดยไม่ต้องเลื่อน ที่ 375×667 ปุ่มเข้าสู่ระบบอยู่ติดขอบล่างต้องเลื่อนเล็กน้อย
  - **ลบข้อความซ้ำ:** เอาบรรทัด "อาจารย์และบุคลากรขอเบิกพัสดุออนไลน์ได้ทันที ไม่ต้องเข้าสู่ระบบ" ออกจากแผงสีน้ำเงินด้านซ้ายของหน้าแรก (ซ้ำกับป้าย "สำหรับอาจารย์ / บุคลากร (ทำรายการได้ทันที)" ฝั่งขวา); ข้อเท็จจริงที่ยืนยันแล้ว: guest ส่งใบเบิกได้โดยไม่ต้องมีรหัสบุคลากร/ประวัติก่อน (รหัสบุคลากรเป็นแค่ทางลัดช่วยกรอก)
  - **บั๊กที่ตัวเองสร้างและแก้แล้ว:** กฎ touch target 44px เดิมใช้ `button:not(.swal2-styled)` (specificity สูงกว่า utility) จึงทับ `min-h-[56px]`/`min-h-[48px]` ให้เหลือ 44px; เปลี่ยนเป็น `:where(...)` (specificity 0) แล้ว — ควรเคารพ min-h ที่ใหญ่กว่า 44px ที่ตั้งใจไว้
  - **ข้อควรระวังที่พบตอนทดสอบ:** `api(fn, ...args)` รับอาร์กิวเมนต์แยกกัน — ห้ามส่งเป็น array เดียว (`api('apiTrackRequest',[q,s])` ทำให้ `args[0]` เป็น array); (ปัญหาฟอร์มวาดซ้ำและร่างกู้จำนวนลอย ๆ แก้แล้ว ดูข้อบนสุด)
  - **ถอนข้อสังเกตเดิม:** แดชบอร์ดนับรายการต่อหมวด "ผิด" — โค้ดถูกต้อง ผู้ตรวจอ่านลำดับ DOM ผิด (แก้ในรายงานแล้ว); `apiCreateRequest` มี `GUEST_LIMITER` และตรวจเกินสต็อกที่ server อยู่แล้ว; ยังไม่มี rate limit เฉพาะ `apiTrackRequest`
  - **ไม่ได้แก้ในรอบนี้ (ตามที่ตกลง):** ชื่อพัสดุสะกดผิด "สี้ดำ" (ข้อมูล), checkbox 16px ในตาราง, ร่างแบบฟอร์มใน localStorage 30 นาที, flow เขียนข้อมูลของเจ้าหน้าที่ยังไม่ได้ทดสอบ
- **fix(frontend): Touch target ≥ 44px (Top 10 ข้อ 2)** ใน `cloudflare/public/index.html` (บล็อก `<style>` หลัง `input:focus`): กฎ CSS ส่วนกลาง `min-height:44px` สำหรับ button/[role=button]/select/input (ยกเว้น checkbox/radio/hidden/range/file และปุ่ม SweetAlert) และ `min-width:44px` สำหรับ button
  - พรีวิวด้วยการฉีด CSS บนหน้า production (ฝั่ง client เท่านั้น): ควบคุมที่เล็กกว่า 44px ในหน้า จัดการพัสดุ ลดจาก 137 เหลือเฉพาะ checkbox 16px (ตั้งใจไม่ขยาย), หน้าอื่นที่ตรวจเหลือ 0–2; ไม่มี horizontal overflow
  - ยังไม่ได้ตรวจบนมือถือจริงและหน้า guest/login หลัง deploy จริง

---

## 2. สิ่งที่ทำสำเร็จใน Session ก่อนหน้า (2026-11-12 Requisition Form UX for Authenticated Users)

ผ่านกระบวนการ Grill-me และ Plan-gate กับผู้ใช้:
1. **ข้อสรุปด้านสถาปัตยกรรม (No Personnel Code for Admin/Officers):**
   - ไม่จำเป็นต้องเพิ่มรหัสบุคลากรให้กับตารางผู้ใช้งาน (`users`) เนื่องจากผู้ดูแลระบบและเจ้าหน้าที่มีบัญชีและยืนยันตัวตนผ่าน Session (Username/Password) อยู่แล้ว
   - การดึงชื่อ ตำแหน่ง และสังกัด ทำได้โดยตรงจาก Session Profile ป้องกันความซ้ำซ้อน
2. **ปรับปรุงแบบฟอร์มขอเบิกพัสดุ (`cloudflare/public/index.html`):**
   - **กรณีผู้ใช้ล็อกอิน (Admin / Officer):**
     - ซ่อนกล่องค้นหารหัสบุคลากร (`rPersonnelCode`) ทั้งหมด ไม่ให้เกิดความสับสน
     - แสดงการ์ดสรุปข้อมูลผู้ขอเบิก (Verified Requester Card) ดีไซน์ oil-ui-pro พร้อมป้ายสถานะ `เข้าสู่ระบบแล้ว (@username)` และล็อกฟิลด์ (Readonly with lock icon) ป้องกันข้อมูลคลาดเคลื่อน
     - ปรับช่องวันที่ขอเบิกให้อยู่ถัดลงมาอย่างเป็นระเบียบ ไม่ซ้ำซ้อน
     - ใน `submitRequest`: ข้ามการตรวจสอบรหัสบุคลากร (`doLookupPersonnel_`) และส่ง `UserID = S.user.ID` พร้อมดึงชื่อ-ตำแหน่ง-สังกัดของผู้ล็อกอินลงใบเบิกโดยตรง
     - ใน `loadReqDraft`: ป้องกันการเขียนทับข้อมูลผู้ล็อกอินจากแบบร่างเก่า
   - **กรณีผู้ใช้งานทั่วไป / ไม่ได้ล็อกอิน (Guest):**
     - แสดงกล่องค้นหารหัสบุคลากรเพื่อดึงข้อมูลอัตโนมัติจากทะเบียนบุคลากรตามปกติ 100%
3. **การจัดการ Skill Superpowers ที่ซ้ำซ้อน:**
   - ตรวจพบ Superpowers skill ติดตั้งซ้ำ 2 จุด: Global plugin (`~/.gemini/config/plugins/superpowers`) และ Local repository (`.agents/skills`)
   - อัปเดต Global Superpowers Plugin สู่เวอร์ชันล่าสุด (`v7.0.2` commit `22f0b46`)
   - ลบโฟลเดอร์ซ้ำซ้อน `.agents/skills`, `.agents` และไฟล์ `skills-lock.json` ออกจากโปรเจกต์ทั้งหมด เพื่อรวมศูนย์การเรียกใช้ Skill ไว้ที่ Global แหล่งเดียว
4. **การทดสอบและการตรวจสอบ:**
   - รันชุดการทดสอบ `npm test` ผ่าน 100% (Cloudflare Vitest 199 tests + Node Vitest 50 tests รวม 249 tests)
   - Deploy ขึ้น Cloudflare Workers ผ่าน GitHub Actions สำเร็จ (Run ID `43216418043`)
5. **การยกระดับ Standard Delivery, Deployment & Handoff Pipeline:**
   - ผ่านกระบวนการ `/learn`: ปรับปรุงกฎข้อ 7 ใน `AGENTS.md` ให้มี 6 ขั้นตอนตายตัว (Verify 100% -> Handoff doc -> Sentry commit -> Push main -> Verify Cloudflare deploy -> Refresh graft) เพื่อความถูกต้องและต่อเนื่องของทุก Session ในอนาคต

---

## 2.1 สิ่งที่ทำสำเร็จใน Session ก่อนหน้า (2026-11-12 Department & Position Standardization + Mobile Requisition Fix)

ผ่านกระบวนการ Grill-me และ Plan-gate กับผู้ใช้:
1. **กำหนดมาตรฐานสังกัดและตำแหน่งผู้ใช้งาน:**
   - Migration `0013_users_default_position_department.sql`: อัปเดตข้อมูลผู้ใช้งานในตาราง `users` ให้มี `department = 'สำนักงานศูนย์การศึกษา'` (กรณีว่าง) และปรับ `position = 'เจ้าหน้าที่'` (กรณีเป็นค่าว่างหรือค่าตามสิทธิ์เดิม เช่น ผู้ดูแลระบบ, เจ้าหน้าที่พัสดุ)
   - ปรับ `apiSaveUsers` ใน `admin.ts`: รองรับบันทึก `Department` พร้อมตั้งค่า default `Position: 'เจ้าหน้าที่'` และ `Department: 'สำนักงานศูนย์การศึกษา'` เมื่อสร้าง/แก้ไข
   - ปรับ `apiGetBootstrap` ใน `auth.ts`: หากมี session ล็อกอินอยู่ จะส่ง `user: sanitizeUser(u)` กลับไป เพื่อให้ client ซิงค์ตำแหน่ง/สังกัดล่าสุดลง `localStorage` / `sessionStorage` ทันทีโดยไม่ต้องล็อกเอาต์
2. **ปรับปรุงหน้าจอจัดการผู้ใช้งานและโปรไฟล์:**
   - หน้า `a-user` (`index.html`): เพิ่มคอลัมน์ "สังกัด / ฝ่ายงาน" ในตารางรายชื่อผู้ใช้ และแสดงป้ายสังกัดในการ์ด
   - Modal เพิ่ม/แก้ไขผู้ใช้ (`userModal`): เพิ่มช่องเลือกสังกัด (`#uDept`) พร้อมค่าเริ่มต้น "สำนักงานศูนย์การศึกษา", ปรับตำแหน่ง (`#uPos`) เริ่มต้นเป็น "เจ้าหน้าที่" พร้อม datalist แนะนำ, ซิงค์ `S.user` ทันทีเมื่อแก้ไขบัญชีตนเอง
   - หน้าแก้ไขข้อมูลส่วนตัว (`viewProfile`): เพิ่มช่องเลือกสังกัด (`#pDept`) และส่งอัปเดตผ่าน `apiUpdateProfile`
3. **แก้ไขปัญหาการกดเบิกพัสดุบนมือถือและปรับฟอร์มขอเบิก:**
   - ใส่ `novalidate` บน `<form id="frmReq">` ป้องกันปัญหา HTML5 silent validation บนมือถือที่บล็อกการ submit เมื่อช่องด้านบนอยู่นอกหน้าจอ
   - ปรับช่อง `#rDept` เป็น `<select>` เสมอ โดยเลือกค่าสังกัดของผู้ใช้ (`สำนักงานศูนย์การศึกษา`) ให้อัตโนมัติ และเปิดให้คลิกเปลี่ยนสังกัดได้ตามต้องการ
   - เมื่อกด "เปลี่ยนรหัส" ในฟอร์มขอเบิก (`doClearPersonnel_`) คืนค่า `#rDept` เป็นสังกัดของผู้ใช้ที่ล็อกอินอยู่พร้อมปลดล็อกให้เลือกได้
   - ใน `addItemRow`: เมื่อเลือกพัสดุในช่องเลือก ระบบจะเติมจำนวนเริ่มต้นเป็น `1` อัตโนมัติ (หากช่องจำนวนยังว่าง)
   - ใน `submitRequest`: เพิ่มฟังก์ชัน `focusAndScroll` เลื่อนหน้าจอไปยังช่องที่กรอกไม่ครบ/ไม่ถูกต้องพร้อมแสดงแจ้งเตือน toast บนมือถืออย่างชัดเจน
   - ใน `renderDeptSelectOptions`: นำ `disabled` ออกจาก `<option value="">` เพื่อป้องกันบั๊ก iOS Safari Wheel Picker
4. **การทดสอบ:**
   - `npm test` ผ่าน 100% (ทั้ง Cloudflare Vitest 199 tests และ Node Vitest 50 tests รวม 249 tests)
   - `npm run typecheck` ผ่าน 100% ปราศจากข้อผิดพลาด

---

- **เปลี่ยน:** ฟอร์ม "จัดซื้อพัสดุเพิ่ม" (`#buyDate` ใน `cloudflare/public/index.html`) เพิ่มบรรทัด `#buyDateTh` ใต้ช่อง แสดงวันที่ พ.ศ. ด้วย `thaiDate()` และอัปเดตตอน `change` (ทำตาม pattern เดิมของ `#mAcquiredDateTh`) เพราะ `<input type="date">` แสดงปีตามภาษาเบราว์เซอร์ เปลี่ยนเป็น พ.ศ. ตรง ๆ ไม่ได้ ค่าที่ส่ง API ยังเป็น `YYYY-MM-DD`
- **ยังไม่ทำ:** ช่องวันที่ native อื่น (`repDate`, `accFrom/accTo`, `poDate`, `rDate`, `mvFrom/mvTo`, ฯลฯ) ยังแสดง ค.ศ.
- ทดสอบ: `npm test` ผ่าน (198 + 50) **ยังไม่ได้ทดสอบบนเบราว์เซอร์จริง**

---

## 2.0c สิ่งที่ทำสำเร็จใน Session ก่อนหน้า (2026-11-11 Remove "ดูประวัติทั้งหมด" Button from Recent Purchases Card)

ผ่านการ brainstorm กับผู้ใช้ ข้อสรุป: หน้าจัดการพัสดุมีหน้าที่หลักคือเพิ่ม/แก้ไข/ลบพัสดุ การ์ด "รายการจัดซื้อล่าสุด" ยังคงไว้เพราะเป็นผลลัพธ์ของฟอร์มจัดซื้อ (ยืนยันว่าบันทึกแล้ว กันกรอกซ้ำ และ admin ยกเลิกรายการผิดได้)
- **เปลี่ยน:** เอาปุ่ม "ดูประวัติทั้งหมด" (`#lnkBuyHistory`) และ handler ออกจาก `cloudflare/public/index.html` เพราะปลายทางเดิมคือหน้าประวัติเคลื่อนไหวสต็อกที่กรอง `IN` ซึ่งปนรายการที่ไม่ใช่การซื้อ (ยอดยกมา/ปรับยอด) และยังไม่มีหน้าประวัติจัดซื้อโดยเฉพาะ
- **คงไว้:** แสดง 5 รายการ + ปุ่ม "ดูเพิ่ม" กางถึง 20 รายการ (ทางเดียวที่เหลือในการดูเกิน 5 โดยไม่ออกจากหน้า)
- **ผลที่ยอมรับ:** รายการเกิน 20 ล่าสุดดูได้เฉพาะที่เมนูประวัติเคลื่อนไหวสต็อก (กรอง IN เอง) ถ้ามีเคสต้องย้อนยกเลิกรายการเก่าบ่อย ควรทำหน้าประวัติจัดซื้อแยก
- **หมายเหตุ:** `S.mvPresetType` ยังมีตัวรับในหน้าประวัติเคลื่อนไหวสต็อก (`index.html` ~บรรทัด 6785) แต่ไม่มีใครตั้งค่าแล้ว (โค้ดตาย ไม่กระทบการทำงาน) หน้าใบสั่งซื้อ (`a-po`) ไม่บันทึกลง DB จึงยังไม่มีประวัติใบสั่งซื้อ
- ทดสอบ: `npm test` ผ่าน (198 + 50) **ยังไม่ได้ทดสอบบนเบราว์เซอร์จริง**

---

## 2.0b สิ่งที่ทำสำเร็จใน Session ก่อนหน้า (2026-11-11 Remove Legacy Toggle, Keep Legacy Data)

ผู้ใช้ขอ "ลบรายการเก่าที่ซ่อนอยู่" → ตรวจแล้วเลือก **คงข้อมูลไว้** (ตัวเลือก B) เพราะ 20 รายการเก่าใน `purchases` (รวม 3,025 หน่วย 17,446 บาท ส่วนใหญ่ลงวันที่ 1 ต.ค. 69 = ปีงบ 2570) ยังถูกใช้โดย:
  - รายงานทะเบียนพัสดุคงเหลือ (`reports.ts`): `purchased` = SUM(p.qty) เป็นช่อง "รับ" ลบแล้วยอดยกมา + รับ − เบิก จะไม่เท่าคงเหลือ (AGENTS.md ข้อ 5)
  - รายงานมูลค่า (`loadFlows`): ใช้ `p.amount` เป็นราคาซื้อจริง
  - ราคาซื้อล่าสุดในฟอร์มจัดซื้อ (`LastPurchasePrice`)
  - สต็อกและมูลค่าตามล็อตไม่กระทบ (ล็อตทั้ง 44 ไม่ผูก `purchase_id`)
- **เปลี่ยน:** `apiGetPurchases` กรอง `material_id IS NOT NULL AND lot มีจริง` เสมอ (ใน SQL ก่อน LIMIT) เอา `includeLegacy` / `meta.LegacyCount` ออก; การ์ดไม่มีปุ่ม "แสดงรายการเก่า" ตอนว่างขึ้น "ยังไม่มีรายการจัดซื้อ" ดูประวัติรับเข้าย้อนหลังที่หน้าประวัติเคลื่อนไหวสต็อก (กรอง IN)
- **ถ้าจะลบรายการเก่าจริงในอนาคต:** ต้องมี script backfill ยอดยกมา/ยอดรับและราคาล่าสุดก่อน และรายงานปีงบ 2570 จะเปลี่ยน
- **ยังไม่ได้ทดสอบบนเบราว์เซอร์จริง**

---

## 2.0a สิ่งที่ทำสำเร็จใน Session ก่อนหน้า (2026-11-11 Hide Legacy Purchases + Test Data Cleanup Script)

> หมายเหตุ: ปุ่มสลับ "แสดงรายการเก่า" และ `includeLegacy`/`LegacyCount` ที่กล่าวถึงด้านล่าง ถูกเอาออกแล้วในรอบถัดมา

ต่อจากรอบด้านล่าง (grill-me: ซ่อนรายการเก่า)
- **ซ่อนรายการเก่า:** `apiGetPurchases` รับ `includeLegacy` (ค่าเริ่มต้นซ่อน) "legacy" = ไม่มีล็อต (`l.id IS NULL`) หรือไม่พบพัสดุ (`material_id IS NULL`) กรองฝั่ง SQL ก่อน `LIMIT` และส่ง `meta: { LegacyCount, IncludeLegacy }` เสมอ ส่วน "เบิกแล้ว" ยังแสดงตามปกติ
- **UI:** ปุ่ม "แสดงรายการเก่า (N)" / "ซ่อนรายการเก่า" ในหัวการ์ด (ซ่อนปุ่มเมื่อ N = 0) ข้อความตอนว่าง "ยังไม่มีรายการจัดซื้อใหม่ · มีรายการเก่า N รายการซ่อนอยู่"
- **ข้อมูล production ตอนทำ:** purchases 22 รายการ ทั้งหมดไม่มีล็อต (20 รายการเก่า + 2 ไม่พบพัสดุ) → การ์ดจะว่างจนกว่าจะมีการซื้อใหม่ครั้งแรกหลังระบบล็อต (ตั้งใจ)
- **สคริปต์ลบข้อมูลทดสอบ:** `cloudflare/scripts/cleanup-test-purchases.mjs` (dry-run เป็นค่าเริ่มต้น) เป้าหมายคือ `P-61A10492` (ทดสอบ 4,100 @0) และ `P-B79526DF` (คอมตั้งโต๊ะ 5 @30,000) ที่ `material_id IS NULL` และไม่มีล็อต **รัน `--apply` บน production แล้ว (2026-11-11, ผู้ใช้อนุมัติ)** ลบ 2 แถวสำเร็จ ตรวจซ้ำแล้ว purchases เหลือ 20 รายการ ไม่มี orphan สำรองก่อนลบไว้ที่ `cloudflare/backup-before-cleanup-purchases.sql` (ไฟล์ในเครื่อง ไม่ได้ commit เพราะเป็นข้อมูลทั้งฐาน) ย้อนกลับ: นำเข้าแถว `P-61A10492`, `P-B79526DF` จากไฟล์นั้นกลับตาราง `purchases`
- **คงไว้โดยตั้งใจ:** แถว 6 พ.ย. "ลวดเสียบกระดาษ" 1 ชิ้น @0.00 (Wirinphat) จนกว่าผู้ใช้/คุณ Wirinphat ยืนยันว่าเป็นข้อมูลทดสอบ (รายงานนับ +1 ชิ้นในยอดซื้อ)
- **ยังไม่ได้ทดสอบบนเบราว์เซอร์จริง:** ผ่าน `npm test` (198 + 50), typecheck, syntax check

---

## 2.0 สิ่งที่ทำสำเร็จใน Session ก่อนหน้า (2026-11-11 Recent Purchases Compact UI + Thai Date)

ปรับรายการจัดซื้อล่าสุดในหน้าจัดการพัสดุ (grill-me Q1–Q7) — แก้เฉพาะ UI + เพิ่ม field ใน API
- **วันที่:** แสดง `thaiDate(PurchaseDate,'short')` = "11 พ.ย. 69" (เดิมพิมพ์ ISO ดิบ) สแกนทั้ง `index.html` แล้วพบจุดดิบจุดเดียวนี้ หน้าอื่นใช้ `thaiDate`/`thaiDateTime` อยู่แล้ว ช่อง `input type=date` ในฟอร์มคงเดิม (เบราว์เซอร์กำหนดรูปแบบ)
- **ย่อรายการ:** แสดง 5 แถว กด "ดูเพิ่ม (N รายการ)" ขยายเป็น 20 (โหลดครั้งเดียว) ผู้บันทึกย้ายไปบรรทัดเล็กใต้ชื่อพัสดุ จอ `lg` ขึ้นไปเป็นตาราง ต่ำกว่านั้นเป็นการ์ดไม่ต้องเลื่อนแนวนอน
- **ป้าย "ยกเลิกไม่ได้" (admin):** `apiGetPurchases` ส่ง `VoidShort` เพิ่ม (`เบิกแล้ว` / `รายการเก่า` / `ไม่พบพัสดุ`, ว่างเมื่อยกเลิกได้) หน้าเว็บแสดงเป็นป้ายบรรทัดเดียว แตะ/ชี้เพื่อดูข้อความเต็ม (`VoidReason` คงเดิม)
- **ลิงก์ "ดูประวัติทั้งหมด":** ตั้ง `S.mvPresetType='IN'` แล้วไป `a-movement` ซึ่งอ่านค่านี้เพื่อเลือกตัวกรอง "รับเข้า (IN)" ให้ครั้งเดียว
- **ยังไม่ได้ทดสอบบนเบราว์เซอร์จริง:** ผ่าน `npm test` (197 + 50), typecheck และ syntax check ของสคริปต์ใน `index.html` ควรตรวจหน้าจอจริงทั้งจอใหญ่และมือถือ

---

## 2.1 สิ่งที่ทำสำเร็จใน Session ก่อนหน้า (2026-11-11 Shop Price Increase Workflow: Purchase Form, Void, Messages)

ต่อจากรอบด้านล่าง: ตรวจ workflow ตอนร้านขึ้นราคา แล้วปิดช่องโหว่ฝั่งหน้าจอ (grill-me Q1–Q6)
- **ฟอร์มจัดซื้อ** (หน้าจัดการพัสดุ): เติมราคาซื้อครั้งล่าสุด (`LastPurchasePrice`, fallback `UnitPrice`) ข้อความเตือนบอกขึ้น/ลงกี่ % เทียบกับราคานั้น
- **ข้อความหลังบันทึก** (`apiPurchaseMaterials`): ถ้าราคาต่างจากราคาปัจจุบันและยังมีของเก่า จะต่อท้ายว่า "ล็อตใหม่ราคา X (ขึ้น Y%) ราคาจะมีผลเมื่อล็อตเก่าหมด เหลือล็อตเก่า N หน่วย" (ข้อความหลายบรรทัด หน้าเว็บแสดงด้วย `<br>`)
- **รายการจัดซื้อล่าสุด** (20 รายการ ใต้ฟอร์มจัดซื้อ) ผ่าน `apiGetPurchases` ทุกบทบาทเห็นได้ แอดมินเห็นปุ่มยกเลิก
- **ยกเลิกรายการจัดซื้อ** `apiVoidPurchase` (admin เท่านั้น): ทำได้เมื่อล็อตของรายการนั้นยังไม่ถูกเบิก (`remaining = initial`, ไม่มี allocation) → ลบล็อต+รายการซื้อ ลดสต็อก บันทึก movement OUT `ยกเลิกรายการจัดซื้อ` และ audit `VOID_PURCHASE` แล้วตั้งราคากลับเป็นล็อตเก่าสุดที่เหลือ; ถ้าถูกเบิกแล้วปฏิเสธ ให้ใช้ฟอร์มปรับสต็อกแทน (ต้องลบล็อตก่อนลบรายการซื้อ เพราะ `material_lots.purchase_id` เป็น `ON DELETE SET NULL` ถ้าลบรายการซื้อก่อนล็อตจะกลายเป็นล็อตยกมา)
- **ข้อจำกัดที่คงไว้โดยตั้งใจ (Q3/Q4):** ล็อตเรียงตามเวลาที่บันทึกในระบบ (`created_at`) ไม่ใช่วันที่ซื้อ → ซื้อย้อนหลังจะถูกตัดตามลำดับการบันทึก; ราคาในใบเบิกคือราคา ณ วันที่ยื่น (ค่าประมาณ) ส่วนรายงานใช้ต้นทุนล็อตจริง
- **ยังไม่ได้ทดสอบบนเบราว์เซอร์จริง** ส่วน UI ใหม่ (ตาราง/ปุ่มยกเลิก) ผ่านแค่ syntax check และ API tests

---

## 3. สิ่งที่ทำสำเร็จใน Session ก่อนหน้า (2026-11-11 Price Change / FIFO Lot Workflow Audit & Fix)

ตรวจ workflow กรณีสินค้าปรับราคา (ซื้อหลายราคา → ตัดล็อต FIFO → ยกเลิก/แก้ไข → รายงาน) พบและแก้ 5 จุดที่ตัวเลขเพี้ยน ผ่านการ grill-me (Q1–Q14) ก่อนลงมือ

**สิ่งที่แก้ (ทุกจุดมี test ที่ล้มก่อนแก้):**
1. **คืนสต็อกเข้าล็อตเดิม** — ตารางใหม่ `request_lot_allocations` (`migrations/0012_request_lot_allocations.sql`, additive) บันทึกว่าอนุมัติแล้วตัดล็อตไหนกี่ชิ้นราคาเท่าไร; ยกเลิก/ปฏิเสธ/ลบใบเบิกคืนเข้าล็อตเดิมและตั้ง `unit_price` เป็นราคาล็อตเก่าสุดที่เหลือ (`applyRequestStock` ใน `src/api/requests.ts`) ใบเบิกเก่าที่ไม่มี allocation ยังคืนเข้าล็อตล่าสุดตาม fallback เดิม
   - แก้บั๊กแฝง: คำสั่งล็อตทุกตัวตอนนี้ guard ด้วย `stock_txn` ทำให้ปฏิเสธใบ PENDING (ไม่เคยตัดสต็อก) ไม่เพิ่มยอดล็อตอีก
2. **ฟอร์มแก้ไขพัสดุ** (`apiSaveMaterials`) — เมื่อมีล็อตแล้ว ราคาถูกล็อก (เปลี่ยนผ่านจัดซื้อเท่านั้น; หน้าเว็บ readonly + คำอธิบาย) และแก้ยอดสต็อกจะปรับล็อตตาม (ลดจากล็อตเก่าก่อน, เพิ่มเข้าล็อตล่าสุด, ไม่มีล็อตสร้างล็อตแรก) `listMaterials` เพิ่ม `HasLots`
3. **รายงานบัญชีพัสดุ + ทะเบียนคงเหลือ** (`src/api/reports.ts`, helper `loadFlows`/`valueMaterial`) — มูลค่ารับ = `purchases.amount` จริง (fallback qty×ราคาปัจจุบันถ้า amount=0), มูลค่ายกมา = ราคาล็อตยกมา, มูลค่าจ่าย = ล็อตที่ตัดจริง, นับ ADJUST เป็นรับ/จ่าย, ปีงบที่ปิดแล้วคิดคงเหลือจาก ยกมา+รับ−จ่าย (ไม่อ่านล็อตวันนี้), วันที่เบิกใช้ `request_date` → `approved_date` ตรงกันทั้งสองรายงาน
4. **แดชบอร์ด** `usedValue` ใช้ราคาล็อตที่ตัดจริง (ใบเก่าไม่มี allocation ใช้ราคาในใบเบิก)
5. **ใบสั่งซื้อ** — `apiGetMaterials` เพิ่ม `LastPurchasePrice` (จัดซื้อล่าสุดตามวันที่) หน้าใบสั่งซื้อใช้เป็นราคาตั้งต้น แก้เองได้
- ยืนยันแล้วว่า `material_lots` มี `ON DELETE CASCADE` อยู่แล้ว ลบพัสดุแล้วล็อตหายตาม (ไม่ต้องแก้โค้ด มี test ล็อกไว้)
- ฟอร์มขอเบิกไม่เปลี่ยน: ยอดรวมยังเป็นราคาปัจจุบัน × จำนวน (ค่าประมาณ)

**Tests:** เพิ่ม `test/consistency.test.ts` (ซื้อ 2 ราคา → อนุมัติ → ยกเลิก → แก้ยอดมือ แล้วเช็กว่า materials / บัญชีพัสดุ / ทะเบียนคงเหลือ / สต็อกการ์ด / แดชบอร์ด ตรงกันทั้งจำนวนและมูลค่า) + `test/node/reconcile-lots.test.ts` รวม `npm test` ผ่านทั้งหมด (192 worker + 50 node)

**สคริปต์กระทบยอดข้อมูลเดิม (ยังไม่ได้รันบน production):** `cloudflare/scripts/reconcile-lots.mjs`
- dry-run เป็นค่าเริ่มต้น ไม่เขียนอะไร: `node scripts/reconcile-lots.mjs --remote`
- ก่อน `--apply` ต้อง backup: `npx wrangler d1 export ims_db --remote --output backup-before-reconcile.sql` ย้อนกลับด้วยการ import ไฟล์นั้นคืน
- ปรับเฉพาะ `material_lots` ให้ผลรวมล็อต = `stock_qty` (ไม่แตะ stock/purchases/movements) **ต้องให้ผู้ใช้ดูผล dry-run และอนุมัติก่อน apply**

**ข้อจำกัดที่รู้:** ใบเบิกที่อนุมัติก่อนวันนี้ไม่มี allocation → ยกเลิกแล้วคืนเข้าล็อตล่าสุด, มูลค่าจ่ายในรายงานของใบเก่าคิดด้วยราคาปัจจุบัน (ยอดถัว) ตามกฎ AGENTS ข้อ 5

---

## 3. สิ่งที่ทำสำเร็จใน Session ก่อนหน้า (2026-11-10 Requisition Department Option Optimization)

### feat(requisition): นำตัวเลือก โรงเรียนสาธิตละอออุทิศ ลำปาง ออกจากรายการสังกัด พร้อมคง Native Select มาตรฐาน
- **ความต้องการ & ผลการวิเคราะห์ (EGM Brainstorm):**
  - ลบตัวเลือก "โรงเรียนสาธิตละอออุทิศ ลำปาง" ออกจากช่องตัวเลือกสังกัดในใบขอเบิกพัสดุ
  - วิเคราะห์ความจำเป็นของตัวกรองค้นหา (Search Filter) สำหรับสังกัด: สรุปไม่จำเป็น (YAGNI) เนื่องจากหลังลบเหลือตัวเลือกเพียง 11 รายการ ผู้ใช้กวาดสายตาแตะเลือกจบใน 2 สเต็ป (1–2 วินาที) เร็วกว่าการแตะค้นหาแล้วพิมพ์ไทย 2–3 เท่า และระบบมี Auto-fill สังกัดจากโปรไฟล์ผู้ใช้ให้อยู่แล้ว
- **การเปลี่ยนแปลงในโค้ด (`cloudflare/public/index.html`):**
  - นำหมวด `'🏫 โรงเรียนสาธิตละอออุทิศ'` ออกจากตัวแปร `DEPT_GROUPS`
  - กลไก Fallback ใน `renderDeptSelectOptions` ยังคงรองรับข้อมูลประวัติศาสตร์ (`📌 สังกัดเดิม / อื่นๆ`) อย่างปลอดภัย ไม่สูญหาย
- **ผลการทดสอบ & Typecheck:**
  - `npm --prefix cloudflare run typecheck`: ผ่าน 100% (`tsc --noEmit` code 0)
  - `npm --prefix cloudflare test`: 13 test files, 221 tests ผ่าน 100%

---

## 3. สิ่งที่ทำสำเร็จใน Session ก่อนหน้า (2026-11-10 Monthly Stock Alert Optimization & Karpathy Guidelines)

### feat(cron): ปรับรอบแจ้งเตือนสต็อกพัสดุเป็นทุกวันที่ 25 เวลา 05:00 น. พร้อมปรับปรุง Telegram HTML ให้แยกหมวดหมู่สวยงาม
- **ความต้องการ:**
  - เปลี่ยนรอบการแจ้งเตือนสต็อกพัสดุจากเดิมทุกวันตอนเช้า เป็น **ทุกวันที่ 25 ของเดือน เวลา 05:00 น. (เวลาไทย)** ให้ตรงกับรอบสรุปการจัดซื้อประจำเดือน
  - ปรับปรุงข้อความแจ้งเตือนทาง Telegram ให้อ่านง่าย สวยงาม แยกส่วนระหว่าง "หมดสต็อก (🚨)" และ "ใกล้หมด (⚠️)"
  - ยืนยันข้อตกลง (Karpathy Guidelines): LINE คงไว้ตามเดิมสำหรับการแจ้งเตือนจองและอนุมัติใบขอเบิก ไม่ต้องเพิ่มแจ้งเตือนสต็อกลงใน LINE เพื่อป้องกันปัญหาโควตาข้อความ (200 ข้อความ/เดือน) และความซับซ้อนเกินจำเป็น
- **การเปลี่ยนแปลงในโค้ด:**
  - `cloudflare/wrangler.jsonc`: ปรับค่า Cron Trigger จาก `"0 1 * * *"` (ทุกวัน 08:00 น. ไทย) เป็น `"0 22 24 * *"` (วันที่ 24 เวลา 22:00 UTC ซึ่งตรงกับวันที่ 25 เวลา 05:00 น. ไทย)
  - `cloudflare/src/lib/telegram.ts`: ปรับปรุงฟังก์ชัน `lowStockText(low, appUrl)`:
    - แยกการแสดงผลออกเป็น 2 หมวดหมู่ชัดเจน: `🚨 หมดสต็อก:` (จำนวนคงเหลือ 0) และ `⚠️ ใกล้หมด:` (จำนวนคงเหลือ <= MinQty)
    - เพิ่มการตัดความยาวชื่อพัสดุที่ยาวเกิน 50 ตัวอักษรอย่างปลอดภัย เพื่อป้องกันปัญหายาวเกินลิมิต 4,096 ตัวอักษรของ Telegram
    - คงการตัดแสดง 15 รายการแรกพร้อมระบุจำนวนที่เหลือ (`... และอีก N รายการ`)
    - แนบลิงก์ต่อท้ายข้อความเปิดตรงไปยังหน้าพัสดุหมด/ใกล้หมด (`${APP_URL}/#a-low`) เพื่อให้ผู้ดูแลเปิดดูรายการทั้งหมดและกดดึงทำใบสั่งซื้อ (PO) ได้ทันที
  - `cloudflare/src/env.ts` & `cloudflare/wrangler.jsonc`: เพิ่มตัวแปรคอนฟิก `APP_URL` (`https://supply-requisition.chookait-tom.workers.dev`)
  - `cloudflare/src/cron.ts`: ส่งผ่าน `env.APP_URL` เข้า `lowStockText`
  - `cloudflare/src/lib/telegram.ts`: ปรับปรุงฟังก์ชัน `lowStockText(low, appUrl)`:
    - แยกการแสดงผลออกเป็น 2 หมวดหมู่ชัดเจน: `🚨 หมดสต็อก:` (จำนวนคงเหลือ 0) และ `⚠️ ใกล้หมด:` (จำนวนคงเหลือ <= MinQty)
    - เพิ่มการตัดความยาวชื่อพัสดุที่ยาวเกิน 50 ตัวอักษรอย่างปลอดภัย เพื่อป้องกันปัญหายาวเกินลิมิต 4,096 ตัวอักษรของ Telegram
    - คงการตัดแสดง 15 รายการแรกพร้อมระบุจำนวนที่เหลือ (`... และอีก N รายการ`)
    - แนบลิงก์ต่อท้ายข้อความเปิดตรงไปยังหน้าพัสดุหมด/ใกล้หมด (`${APP_URL}/#a-low`) เพื่อให้ผู้ดูแลเปิดดูรายการทั้งหมดและกดดึงทำใบสั่งซื้อ (PO) ได้ทันที
  - `cloudflare/public/index.html`: เพิ่มระบบ Deep-Linking และ Redirect After Login:
    - ดักอ่าน `window.location.hash` เมื่อโหลดหน้าเว็บ หากมีเซสชันอยู่แล้วจะเปิดหน้าเป้าหมายทันที
    - หากยังไม่ได้ล็อกอิน จะจำ `supply_pending_view` ไว้ใน `sessionStorage` เพื่อนำทางไปยังหน้าเป้าหมายให้อัตโนมัติหลังล็อกอินสำเร็จ
    - รองรับ Role-mapping กรณีผู้ใช้ทั่วไปเปิด `#a-low` จะแปลงเป็นมุมมอง `#t-low` อัตโนมัติ
    - ซิงค์ `history.replaceState` เมื่อเปลี่ยนหน้าเพื่อรองรับการบุ๊กมาร์กและ History navigation
  - `cloudflare/test/admin.test.ts`: อัปเดต Unit Test ตรวจสอบข้อความแจ้งเตือนรูปแบบใหม่และการแนบลิงก์ระบบ
- **ผลการทดสอบ & Typecheck:**
  - `npm --prefix cloudflare run typecheck`: ผ่าน 100% (`tsc --noEmit` code 0)
  - `npm --prefix cloudflare test`: 12 test files, 221 tests ผ่าน 100%

---

## 3. สิ่งที่ทำสำเร็จใน Session ก่อนหน้า (2026-11-09 Dashboard Top Requested Items Optimization)

### feat(dashboard): ปรับการแสดงผลอันดับรายการที่เบิกมากที่สุดเป็น 5 อันดับ พร้อมปรับความสูงการ์ดให้สมดุล
- **ปัญหาเดิม:** กราฟอันดับการเบิกแสดง 10 อันดับโดยตั้งความสูงตายตัว `h-[400px]` เมื่อระบบมีรายการเบิกจริงเพียง 4-5 รายการ Chart.js จะถ่างระยะห่างระหว่างแท่งกว้างเกินไปและดันแกนตัวเลขล้นขอบจอ (Below the fold) ผู้ใช้มองเห็นเหมือนกราฟไม่สมบูรณ์
- **การเปลี่ยนแปลงในโค้ด (`cloudflare/public/index.html`):**
  - **แดชบอร์ดผู้ดูแลระบบ (`chTop10`):** เปลี่ยนหัวข้อเป็น `"5 อันดับรายการที่เบิกมากที่สุด"`, ปรับความสูงคอนเทนเนอร์จาก `h-[400px]` เหลือ `h-[220px]`, และตัดข้อมูลแสดงผลเป็น `S.dashItems.slice(0, 5)`
  - **แดชบอร์ดผู้ใช้งานทั่วไป (`tChItem`):** เปลี่ยนหัวข้อเป็น `"5 อันดับรายการที่ฉันเบิกมากที่สุด"`, ปรับความสูงคอนเทนเนอร์จาก `h-[400px]` เหลือ `h-[280px]` (สมมาตรกับกราฟโดนัทสถานะคำขอในแถวเดียวกัน), และตัดข้อมูลแสดงผลเป็น `S.dashItems.slice(0, 5)`
  - คงปุ่ม **"ดูทั้งหมด"** (`openItemRankModal`) ที่เปิด Modal ตารางพัสดุเรียงตามจำนวนเบิกครบทุกรายการเช่นเดิม
- **ผลการทดสอบ:**
  - `npm --prefix cloudflare test`: 12 test files, 220 tests ผ่าน 100%

---

## 3. สิ่งที่ทำสำเร็จใน Session ก่อนหน้า (2026-11-09 Requisition Department Selection Hardening)

### feat(requisition): ปรับปรุงระบบเลือกสังกัด/ฝ่ายงานเป็น Strict Dropdown พร้อมจัดกลุ่ม 4 หมวดหมู่ ป้องกันคำสะกดผิด
- **ปัญหาเดิม:** ช่อง "หลักสูตร / ฝ่ายงาน / โครงการ" (`#rDept`) เป็น Free-text Input ที่ยอมรับข้อความอิสระ ทำให้ผู้ใช้งานพิมพ์สะกดผิด หรือพิมพ์ชื่อย่อที่ไม่เป็นทางการปนในฐานข้อมูล
- **ผลการวิเคราะห์และ Brainstorm (EGM):**
  - ไม่ควรยุบตัวเลือกเหลือเพียง 2 องค์กร ("ศูนย์ฯ ลำปาง" vs "โรงเรียนสาธิตฯ") เนื่องจากรายการเบิก >95% มาจากบุคลากรศูนย์ฯ ลำปาง การยุบจะทำลายความละเอียดในการตัดสต็อกและตรวจสอบต้นทุนพัสดุรายสาขา/ฝ่ายงาน
  - ทางออกที่ถูกต้องคือการเปลี่ยนเป็น Single `<select>` ที่บังคับเลือกจากรายการที่กำหนด (Strict Enforcement) ห้ามส่ง Free-text แปลกปลอม
- **การเปลี่ยนแปลงในโค้ด (`cloudflare/public/index.html` — Backend Schema ไม่แตะ):**
  - เพิ่มชุดข้อมูลมาตรฐาน `DEPT_GROUPS` และฟังก์ชันสร้างตัวเลือก `renderDeptSelectOptions(selectedVal, placeholder)` รองรับ `<optgroup>` 4 หมวดหมู่:
    1. 🏢 ฝ่ายงาน / สำนักงาน (ศูนย์ฯ ลำปาง) (6 ฝ่ายหลัก)
    2. 🎓 สาขาวิชา / หลักสูตร (ศูนย์ฯ ลำปาง) (4 สาขาหลัก)
    3. 🏫 โรงเรียนสาธิตละอออุทิศ
    4. ✨ โครงการพิเศษ
    - มี Fallback กรณีข้อมูลประวัติศาสตร์/ข้อมูลเดิมไม่อยู่ในลิสต์ จะสร้าง `<optgroup label="📌 สังกัดเดิม / อื่นๆ">` รองรับอัตโนมัติ ไม่สูญเสียข้อมูลเดิม
  - แบบฟอร์มขอเบิกพัสดุ (`viewRequestForm`): ปรับ `#rDept` เป็น `<select>` ขนาด Touch Target >= 48px พร้อมผูก event `change` เข้ากับระบบ Draft Auto-save
  - ระบบค้นหารหัสบุคลากร (`applyPersonnelToReqForm_` / `doClearPersonnel_`): ซิงค์ค่า Department เข้า `<select>` และล็อก/ปลดล็อกสถานะ disabled อัตโนมัติ
  - Modal เพิ่มประวัติผู้เบิก (`registerPersonnelModal`) & Modal แก้ไขบุคลากร (`personnelModal`) & Modal แก้ไขใบขอเบิก (`openEditReqModal`): ปรับให้ใช้ `renderDeptSelectOptions` ร่วมกันทั้งหมด ข้อมูลจึงเป็นมาตรฐานเดียวกันทั้งระบบ
  - จัดทำเอกสารการออกแบบฉบับทางการที่ `docs/designs/requisition_department_selection_hardening.md` และลงทะเบียนใน `docs/designs/SITEMAP.md`
- **ผลการทดสอบ:**
  - `npm --prefix cloudflare test`: 12 test files, 220 tests ผ่าน 100%
  - `npm --prefix cloudflare run typecheck`: ผ่านสมบูรณ์ (no errors)

---

## 3. สิ่งที่ทำสำเร็จใน Session ก่อนหน้า (2026-11-08 Dashboard Item Charts Redesign)

### fix(dashboard): แก้ลำดับอันดับกราฟแท่งนอน + กลับไปหมุนสีต่อแท่ง (follow-up 9212855)
- **Feedback จากภาพจริงหลัง deploy:** (1) ลำดับผิด — แท่งบนสุดกลายเป็นอันดับท้าย เพราะ reverse ลำดับใน `drawChart` ย้อนทาง: Chart.js วาง label แรกของแกน y บนสุดอยู่แล้ว จึงเอา reverse ออก (2) user ขอแยกสีต่อแท่ง — เอา `colors` option ออกจาก `chTop10`/`tChItem` กลับไปหมุน `PALETTE` เหมือนกราฟอื่น, เลิกเน้นสีเข้มอันดับ 1
- **คำตอบที่ยืนยันแล้ว:** modal "ดูทั้งหมด" แสดงครบทุกรายการที่มีประวัติเบิก (อนุมัติแล้ว) เรียง desc — ไม่รวมพัสดุที่ยังไม่เคยถูกเบิกเลย
- Vitest: 220/220 ผ่าน

### feat(dashboard): เปลี่ยนกราฟ "รายการที่เบิก" เป็นแท่งแนวนอน Top 10 + ปุ่มดูทั้งหมด
- **ความต้องการ:** เมื่อจำนวนพัสดุในระบบเพิ่มขึ้น กราฟแท่งตั้งที่วาด "ทุกรายการ" (`chItem`) ไม่รองรับ — ชื่อพัสดุไทยยาวหมุน 45° อ่านยาก แท่งเล็กลงจนอ่านไม่ได้ (ตัดสินใจผ่าน grilling 5+3 คำถาม: แท่งนอน Top 10 + modal ตารางเต็ม, ยุบ chItem, max-height + scroll)
- **การเปลี่ยนแปลงในโค้ด (`cloudflare/public/index.html` เท่านั้น — Backend ไม่แตะ):**
  - `drawChart` (L~1829): เพิ่ม `opts.horizontal` → `indexAxis:'y'`, `maxBarThickness: 26`, scales แยกแนวนอน/แนวตั้ง
  - `valueBadgePlugin` (L~1310): รองรับแท่งนอน — badge วางกลางความยาวแท่ง (กึ่งกลาง x↔base), guard ความยาวแท่ง <22px
  - Admin dashboard: ยุบกราฟ `chItem` ("จำนวนแต่ละรายการที่เบิก") ออก, `chTop10` กลายเป็นการ์ดเต็มความกว้าง (h-[400px]) วาดแท่งนอนจาก `chartByItem` เรียง desc, ปุ่ม "ดูทั้งหมด" ใน card header
  - Teacher dashboard: `tChItem` → "10 อันดับรายการที่ฉันเบิกมากที่สุด" แท่งนอน top 10 (slice จาก `chartByItem` client-side) + ปุ่มดูทั้งหมดเดียวกัน
  - เพิ่ม `itemAllBtn()` (min-h-[44px], hover/focus-visible/active ครบ) และ `openItemRankModal()` — modal ตารางอันดับเต็ม (อันดับ/ชื่อพัสดุ/จำนวน, header sticky, max-h-[60vh] scroll, top-3 แถบสีทอง/เงิน/ทองแดง) ใช้ข้อมูล `S.dashItems` ร่วมกันทั้งสองฝั่ง
- **ผลลัพธ์การทดสอบ:**
  - Vitest Worker: 11 test files, 177 tests ผ่าน 100%
  - Node Frontend/Seed Static Tests: 2 test files, 43 tests ผ่าน 100% (รวมทั้งสิ้น 220 tests)

---

## 2. สิ่งที่ทำสำเร็จใน Session ล่าสุด (2026-11-07 Remove Note Fields from Request Form)

### refactor(requisition): ลบช่อง "หมายเหตุทั้งใบ" และ "หมายเหตุรายการ" ออกจากฟอร์มขอเบิก — เก็บไว้เฉพาะ Modal แก้ไขใบขอเบิก
- **ความต้องการ:** ในการใช้งานจริงไม่มีผู้เบิกคนใดกรอกหมายเหตุเลย (ทั้งระดับใบและระดับรายการ) ฟิลด์ที่ไม่มีใครกรอกเป็นต้นทุน UI ล้วน ๆ (ฟอร์มยาว, input ต่อบรรทัดทำให้รกบนมือถือ) — ตัดออกจากฟอร์มผู้เบิกตามหลัก form minimization แต่คงช่องทางฉุกเฉิน: ผู้เบิกแจ้งเจ้าหน้าที่พัสดุแล้วกรอกแทนผ่าน Modal แก้ไขใบขอเบิก (ข้อความ "แจ้งเจ้าหน้าที่ได้" มีอยู่แล้วท้ายฟอร์ม)
- **การเปลี่ยนแปลงในโค้ด (`cloudflare/public/index.html` เท่านั้น — Backend ไม่แตะ):**
  - ลบ label + `<textarea id="rNote">` ("หมายเหตุทั้งใบ (ไม่บังคับ)") ออกจากฟอร์มสร้างใบเบิก
  - ลบ `<input data-remark>` ("หมายเหตุรายการนี้ (ไม่บังคับ)") ออกจาก template `addItemRow`
  - `doSaveReqDraft_`: ลบการอ่าน `data-remark` ออกจากเงื่อนไข has-content และส่ง `Remark: ''` / `Note: ''` คง draft schema เดิมไว้
  - ฟังก์ชันกู้คืน draft: ลบการ restore `Note` และ `Remark` ที่อ้าง element ที่ถูกลบ (dead code)
  - submit `apiCreateRequest`: ส่ง `Remark: ''` ต่อรายการและ `Note: ''` (แทนการอ่าน element ที่ไม่มีแล้ว — จุดเดิมจะ crash ถ้าปล่อยอ้าง `$('[data-remark]').value`)
  - **คงไว้:** ช่อง "หมายเหตุทั้งใบ" (`editReqNote`) + "หมายเหตุรายการ" ใน Modal แก้ไขใบขอเบิก (พัสดุ/แอดมินใช้), backend ฟิลด์ `Note`/`Remark` ทั้งหมด (ใบเก่าที่เคยกรอกแสดงผลตามจริงทุกจุดเดิม: ใบพิมพ์, LINE, ตาราง)
- **ผลลัพธ์การทดสอบ:**
  - Vitest Worker: 11 test files, 177 tests ผ่าน 100%
  - Node Frontend/Seed Static Tests: 2 test files, 43 tests ผ่าน 100% (รวมทั้งสิ้น 220 tests)

---

## 3. สิ่งที่ทำสำเร็จใน Session ก่อนหน้า (2026-11-07 Remove Attachment Field from Request Form)

### refactor(requisition): ลบช่องไฟล์แนบ (ไม่บังคับ) ออกจากฟอร์มขอเบิกและ Modal แก้ไขใบขอเบิก
- **ความต้องการ:** ช่องไฟล์แนบในฟอร์มยืนยันออกใบเบิกถูกอัปโหลดเข้า storage และเก็บ `AttachUrl` ลง DB จริง แต่ไม่มีหน้าจอใดแสดงผลไฟล์เลย (ไม่โชว์ในหน้าอนุมัติ/ติดตาม/พิมพ์ใบเบิก) และในการใช้งานจริงตลอดที่ผ่านมาไม่เคยมีการแนบไฟล์เลย — ลบออกเพื่อลดภาระ UI และตัดขั้นตอนรออัปโหลดตอน submit โดยคงช่อง "หมายเหตุ (ไม่บังคับ)" ไว้จุดเดิม (ใช้จริง: เก็บใน draft และพิมพ์ออกใบเบิก)
- **การเปลี่ยนแปลงในโค้ด (`cloudflare/public/index.html` เท่านั้น — Backend ไม่แตะ):**
  - ลบ label + `<input id="rFile" type="file">` ออกจากฟอร์มสร้างใบเบิก
  - ลบบรรทัด `uploadPicked_($('#rFile'), 'request_attachment', ...)` และฟิลด์ `AttachUrl` ออกจาก payload `apiCreateRequest` (backend รับค่าว่าง/ไม่ส่งได้ — `AttachUrl` validation ทนค่าว่างอยู่แล้ว)
  - ลบ label + `<input id="editReqAttach" type="url">` ออกจาก Modal แก้ไขใบขอเบิก (เดิมเป็น grid 2 คอลัมน์คู่กับหมายเหตุ — ปรับเป็นหมายเหตุเต็มความกว้าง)
  - ลบการอ่าน `$('#editReqAttach')` และฟิลด์ `AttachUrl` ออกจาก payload ของ Modal แก้ไข (ไม่ส่ง `AttachUrl` = backend คงค่าเดิมของ record ไว้ ปลอดภัยต่อข้อมูลเก่า)
  - **ไม่แตะ:** ฟิลด์ `FileUrl` ไฟล์แนบพัสดุ (`mFile`) เป็น feature คนละตัว — แสดงผลจริงในตารางจัดการพัสดุ / purpose `request_attachment` ใน `uploads.ts` / ฟิลด์ `attach_url` ใน schema และ backend validation ทั้งหมดคงไว้ (ข้อมูลเก่าไม่พัง กลับมาทำใหม่ได้จาก git history)
- **ผลลัพธ์การทดสอบ:**
  - Vitest Worker: 11 test files, 177 tests ผ่าน 100%
  - Node Frontend/Seed Static Tests: 2 test files, 43 tests ผ่าน 100% (รวมทั้งสิ้น 220 tests)
  - ตรวจยืนยันไม่เหลือ reference `rFile` / `editReqAttach` ใน `index.html`
- **UI Copy ตามผลตรวจ (แยก label ช่องหมายเหตุ 2 ระดับให้ชัด):** ช่องระดับใบเปลี่ยนเป็น "หมายเหตุทั้งใบ (ไม่บังคับ)" (ฟอร์มใหม่ + Modal แก้ไข) พร้อม placeholder ระบุตัวอย่างการใช้; ช่องต่อรายการใน Modal แก้ไขเปลี่ยน label เป็น "หมายเหตุรายการ" + placeholder "เฉพาะรายการนี้ (ถ้ามี)" — ช่องต่อรายการในฟอร์มใหม่ ("หมายเหตุรายการนี้ (ไม่บังคับ)") ชัดอยู่แล้วคงเดิม — ทั้ง 2 ช่องคงไว้เพราะเป็น pattern มาตรฐาน item-level vs document-level และแสดงผลจริงที่ปลายทาง (ตารางใบเบิกพิมพ์ / ท้ายเอกสารพิมพ์)

---

## 4. สิ่งที่ทำสำเร็จใน Session ก่อนหน้า (2026-11-07 Material Search Filter in Requisition Form)

### feat(requisition): ช่องค้นหาพัสดุแบบ Real-time ในฟอร์มขอเบิกและ Modal แก้ไขใบขอเบิก
- **ความต้องการ:** Dropdown เลือกพัสดุมี 50+ รายการชื่อคล้ายกัน ผู้ใช้ต้องเลื่อนไล่หาเอง เสี่ยงเลือกผิด — เพิ่มช่องพิมพ์ค้นหา (ชื่อหรือรหัส) กรองรายการแบบ Real-time ตามหลัก UI (list > 20 รายการควรมีช่องค้นหา)
- **การเปลี่ยนแปลงในโค้ด:**
  - `cloudflare/public/index.html`:
    - เพิ่ม Helper `filterMats(mats, q)` — กรองตาม `Name`/`Code` case-insensitive, trim, null-safe, คืน list เดิมเมื่อ query ว่าง
    - `addItemRow`: เพิ่มช่องค้นหา (`data-mq`, Touch target `min-h-[44px]`) เหนือ select รายการพัสดุ พิมพ์แล้ว re-render options ผ่าน `renderGroupedMaterialOptions(filterMats(...))` คง optgroup 6 หมวด + เรียง ก-ฮ + ซ่อนหมดสต็อก และ sync รหัส/คงเหลือเมื่อรายการที่เลือกถูกกรองออก
    - `openEditReqModal`: เพิ่มช่องค้นหา (`edit-mat-search`, `min-h-[44px]`) ต่อแถวเฉพาะโหมดแก้ไขได้ (`!isApproved`), ใช้ `filterMats(activeMats, query)` ต่อ `renderGroupedMaterialOptions` โดยคง `onlyInStock: false` + `includeCodeInLabel` + `selectedCode` เพื่อรักษารายการเดิม (รวมของหมดสต็อก) ที่เคยเลือกไว้ และ sync หน่วยนับเมื่อ selection เปลี่ยน
  - `cloudflare/test/node/frontend.test.ts`:
    - เพิ่ม 3 Unit Tests: (1) execute `filterMats` ตรวจกรองชื่อ/รหัส/ตัวพิมพ์ผสม/trim/null + static wiring ของ `data-mq` (2) static wiring ช่องค้นหา Modal แก้ไข (`edit-mat-search` + path `renderGroupedMaterialOptions(filterMats(activeMats, query), selectedId, ...)`) (3) ตรวจว่าเมื่อ filter กรองรายการที่เลือกไว้ออก handler ต้องล้าง `data-qty` และ `max` ให้ด้วย (แก้ deferred minor จาก final review)
- **ผลลัพธ์การทดสอบ:**
  - Vitest Worker: 11 test files, 177 tests ผ่าน 100%
  - Node Frontend/Seed Static Tests: 43 tests ผ่าน 100% (รวมทั้งสิ้น 220 tests)
  - TypeScript typecheck (`tsc --noEmit`): 0 errors
  - Final Review (fresh reviewer subagent): ไม่พบ Critical/Important — deferred minors บันทึกใน `.superpowers/sdd/2026-11-07-material-search-filter/progress.md`
  - Design Doc: `docs/superpowers/specs/2026-11-07-material-search-combobox-design.md` / Plan: `docs/superpowers/plans/2026-11-07-material-search-filter.md`

---

## 2. สิ่งที่ทำสำเร็จใน Session ก่อนหน้า (2026-11-06 Grouped Material Options by Category & Thai Alphabetical Sort)

**Written for:** Agent หรือ Developer ที่จะรับช่วงต่องานใน repository `D:\Webapp\ระบบเบิกจ่ายพัสดุ` (Cloudflare Workers + D1 Database + Static Frontend SPA)
**Repository:** https://github.com/chookaittom-gif/Requisition-System
**Branch:** `main`

---

## 1. ข้อมูลสถาปัตยกรรมและโครงสร้างระบบ (Architecture Overview)

- **Production Stack:** Cloudflare Workers + Cloudflare D1 Database (SQLite at edge) + Single-Page Static Frontend
  - **Worker Name:** `supply-requisition` (Account ID: `17abb4914aa1cbfcf03edddedbaea672`)
  - **D1 Database:** `ims_db` (Database ID: `4c98cc16-6008-4880-9d38-99544c79b838`)
  - **Frontend UI:** `cloudflare/public/index.html` ไฟล์เดียว (Tailwind CSS CDN, Vanilla JS, FontAwesome, SheetJS/ExcelJS)
  - **Backend API:** `cloudflare/src/index.ts` และโมดูล RPC ใน `cloudflare/src/api/*.ts`
- **CI/CD Pipeline (GitHub Actions):**
  - Workflow: `.github/workflows/deploy.yml` ทำงานอัตโนมัติทุกครั้งที่ `push` ขึ้น branch `main`
  - ตรวจสอบ Typecheck + Vitest + D1 Migrations Apply + Wrangler Deploy
  - สคริปต์สั่ง Deploy แบบ Local: `deploy.ps1` หรือ `deploy.cmd` (รัน `deploy-cloudflare.ps1`)

---

## 2. สิ่งที่ทำสำเร็จใน Session ล่าสุด (2026-11-06 Grouped Material Options by Category & Thai Alphabetical Sort)

### feat(requisition): ตัวเลือกพัสดุจัดกลุ่มตามหมวดหมู่ (<optgroup>) เรียงตามตัวอักษร ก-ฮ และซ่อนรายการหมดสต็อก
- **ความต้องการ:**
  1. จัดกลุ่มตัวเลือกพัสดุในแบบฟอร์มขอเบิกพัสดุแยกตามหมวดหมู่ (`<optgroup>`) เพื่อให้ค้นหาตามกลุ่มงานได้ง่าย
  2. เรียงลำดับชื่อพัสดุภายในแต่ละหมวดหมู่ตามตัวอักษรภาษาไทย **ก-ฮ** (`localeCompare('th')`)
  3. ในแบบฟอร์มขอเบิกพัสดุใหม่ ซ่อนรายการพัสดุที่หมดสต็อก (`StockQty <= 0`) ออกจากตัวเลือก และซ่อนหัวข้อหมวดหมู่ที่ไม่มีของพร้อมเบิก เพื่อความกระชับและไม่ให้ผู้ใช้สับสน
  4. ใน Modal แก้ไขใบขอเบิกเดิมสำหรับ Admin (`openEditReqModal`) ยังคงแสดงรายการเดิมที่เคยถูกเลือกไว้เพื่อความปลอดภัยของข้อมูล
- **การเปลี่ยนแปลงในโค้ด:**
  - `cloudflare/public/index.html`:
    - เพิ่ม Helper `renderGroupedMaterialOptions(mats, selectedId, options)` ใช้ native `<optgroup label="...">` ร่วมกับ `localeCompare('th')`
    - เรียงลำดับหมวดหมู่ตามมาตรฐาน (`วัสดุสำนักงาน` -> `วัสดุงานบ้านงานครัว` -> `วัสดุงานช่าง` -> `วัสดุการเกษตร` -> `วัสดุคอมพิวเตอร์` -> `วัสดุจราจร`)
    - อัปเดต `addItemRow(selectedId)` ให้เรียกใช้ `renderGroupedMaterialOptions(mats, selectedId, { onlyInStock: true })`
    - อัปเดต `openEditReqModal` ให้เรียกใช้ `renderGroupedMaterialOptions(activeMats, selectedId, { onlyInStock: false, includeCodeInLabel: true, selectedCode })`
  - `cloudflare/test/node/frontend.test.ts`:
    - เพิ่ม Unit Test ตรวจสอบ `renderGroupedMaterialOptions` การกรองของหมดสต็อก การจัดกลุ่ม `<optgroup>` และการเรียง ก-ฮ ถูกต้อง 100%
- **ผลลัพธ์การทดสอบ:**
  - Vitest Worker: 11 test files, 177 tests ผ่าน 100%
  - Node Frontend Static Tests: 35 tests ผ่าน 100% (รวมทั้งสิ้น 217 tests)
  - TypeScript typecheck: 0 errors
  - Graft: context graph ซิงค์สมบูรณ์ (303 nodes, 802 edges)

### chore(governance): บันทึกกฎ Standard Delivery Pipeline ลงใน AGENTS.md (Task Observer 0005)
- Actioned Observation `0005-test-pass-delivery-flow.md`
- บันทึกเป็น Rule 7 ใน `AGENTS.md`: กำหนดขั้นตอนส่งมอบงานมาตรฐานเมื่อเทสต์ผ่าน 100% ต้องทำ 4 ขั้นตอนเสมอ (อัปเดต HANDOFF -> Commit -> Push -> ตรวจสอบ Deploy)
- อัปเดต `checkpoints.log` และ `last-review-date.txt` เป็นวันที่ `2026-11-06`

---

## 3. สิ่งที่ทำสำเร็จใน Session ก่อนหน้า (2026-11-05 Requisition Pagination for Desktop & Mobile)

### feat(requisition): ระบบแบ่งหน้า (Pagination) รองรับทั้งคอมพิวเตอร์และมือถือ (Mobile-first Touch Target >= 44px)
- **ความต้องการ:**
  1. เพิ่มการแบ่งหน้าในหน้า **จัดการรายการขอเบิก** (`viewRequests`): แบ่งหน้าแยกอิสระระหว่างกล่อง "รายการที่รออนุมัติ" (`pend`) และ "รายการที่อนุมัติแล้ว" (`appr`)
  2. เพิ่มการแบ่งหน้าในหน้า **รายการขอเบิกของฉัน** (`viewMyRequests`): แบ่งหน้ารายการขอเบิกประวัติการเบิกของตนเอง
  3. รองรับการใช้งานทั้งคอมพิวเตอร์และมือถือ:
     - **Desktop (>=640px):** แสดงปุ่ม Prev/Next, ชุดปุ่มเลขหน้า (Page Pills) พร้อมสถานะ Active, Dropdown เลือกขนาดต่อหน้า (10, 20, 50, ทั้งหมด), และข้อความสรุปช่วงรายการ
     - **Mobile (<640px):** ออกแบบปุ่ม Prev/Next ขนาดใหญ่ Touch Target ไม่ต่ำกว่า 44px ขนาบข้างป้าย "หน้า X / Y" แบบกระชับ ป้องกันปัญหาปุ่มล้นจอ (No Horizontal Overflow) 100%
  4. ปลอดภัยตามหลัก UX:
     - เมื่อพิมพ์ค้นหาในกล่องค้นหา ระบบจะรีเซ็ตกลับหน้า 1 อัตโนมัติ
     - การสลับมุมมอง Grid / Table ยังคงรักษาสถานะหน้าที่เปิดอยู่
     - ปุ่ม Check All ในกล่องรออนุมัติเลือกเฉพาะแถวในหน้าปัจจุบัน ป้องกันการเผลออนุมัติหน้าที่มองไม่เห็น
- **การเปลี่ยนแปลงในโค้ด:**
  - `cloudflare/public/index.html`:
    - เพิ่ม Reusable Helpers: `paginateList`, `renderPaginationHeader`, `renderPaginationBar`, `renderPagePillsHtml`
    - อัปเดต `viewRequests`: ผูก State `S.reqPendPage`, `S.reqPendPageSize`, `S.reqApprPage`, `S.reqApprPageSize` และรองรับการค้นหา `#reqQ`
    - อัปเดต `viewMyRequests`: ผูก State `S.myReqPage`, `S.myReqPageSize`
- **ผลลัพธ์การทดสอบ:**
  - Vitest Backend: 13 test files, 216 tests ผ่าน 100%

---

## 3. สิ่งที่ทำสำเร็จใน Session ก่อนหน้า (2026-11-04 Audit Log Thai Actor & Unit Clarification)

### feat(audit): ปรับการแสดงผลชื่อผู้ทำใน Audit Log แสดงชื่อไทยและป้ายสิทธิ์ ซ่อน @username
- **ความต้องการ:**
  1. ในหน้า Audit Log คอลัมน์ "ผู้ทำ": ปรับให้แสดงเฉพาะป้ายสิทธิ์ (`[ผู้ดูแลระบบ]`, `[เจ้าหน้าที่]`, `[ผู้ใช้]`, `[ผู้เบิก]`) และชื่อ-นามสกุลภาษาไทย (`FullName`) ตัวหนา เพื่อให้ตารางอ่านง่ายและสะอาดตา โดยซ่อน `@username` ออกจากบรรทัดด้านล่าง และใส่ไว้ใน attribute `title` ของคอนเทนเนอร์เพื่อให้แสดงเป็น tooltip เมื่อนำเมาส์ไปชี้แทน
  2. การค้นหาใน Audit Log: ตัวกรองค้นหายังคงรองรับการพิมพ์ค้นหาด้วย `@username`, ชื่อภาษาไทย, หรือสิทธิ์ได้ครบถ้วน
  3. จัดการรายการเบิก (หน่วยนับผิด จากแพ็คเป็นก้อน): ทำการวิเคราะห์โครงสร้างระบบและสรุปแนวทางร่วมกับผู้ใช้ — หน่วยนับในใบขอเบิกถูกล็อกให้อิงตาม Master Data ของพัสดุ (`materials`) เสมอเพื่อรักษาความถูกต้องของสต็อกและล็อต FIFO หากต้องการเปลี่ยนจาก "แพ็ค" เป็น "ก้อน" ให้เข้าไปแก้ไขที่แท็บ "จัดการพัสดุ" รหัส `001-0013` แล้วเปลี่ยนหน่วยนับเป็น "ก้อน" ซึ่งใบขอเบิกจะอัปเดตอัตโนมัติทันที
- **การเปลี่ยนแปลงในโค้ด:**
  - `cloudflare/public/index.html`:
    - ปรับปรุง `actorBadge()`: แสดงป้ายบทบาทและ `displayName` (ชื่อภาษาไทย) ในบรรทัดเดียว พร้อมกำหนด `title="@${esc(user.Username)}"`
- **ผลลัพธ์การทดสอบ:**
  - Vitest Backend & Frontend: 13 test files, 216 tests ผ่าน 100%

---

## 3. สิ่งที่ทำสำเร็จใน Session ก่อนหน้า (2026-11-04 Admin Revert to Pending & Thai Audit Log)

### feat(requisition & audit): ระบบส่งกลับเพื่อแก้ไขสำหรับ Admin และแสดงชื่อภาษาไทยใน Audit Log
- **ความต้องการ:**
  1. แก้ไขรายการพัสดุสำหรับ Admin: เมื่อใบขอเบิกอนุมัติแล้ว (`APPROVED`) หากพบข้อผิดพลาด ให้มีระบบ "ส่งกลับเพื่อแก้ไข (Revert to Pending)" เฉพาะบทบาท Admin เพื่อคืนสต็อกและล็อตพัสดุเข้าคลังอัตโนมัติอย่างถูกต้องตามหลักบัญชีและ FIFO พร้อมระบุเหตุผลลง Audit Log จากนั้นปลดล็อกฟอร์มให้แก้รายการ/จำนวนได้ทันที
  2. แสดงชื่อผู้ทำเป็นภาษาไทยใน Audit Log: คอลัมน์ "ผู้ทำ" แสดงชื่อ-นามสกุลภาษาไทย (`FullName`) ตัวหนาเป็นหลัก พร้อม `@username` ตัวเล็กกำกับด้านล่าง และเพิ่ม badge **"ผู้เบิก"** (สีส้ม/amber) สำหรับผู้ขอเบิกภายนอกที่ไม่ได้ล็อกอิน รวมถึงปรับปรุงตัวกรองค้นหาให้ค้นได้ทั้งชื่อไทยและ username
- **การเปลี่ยนแปลงในโค้ด:**
  - `cloudflare/src/api/requests.ts`:
    - ใน `apiUpdateRequestStatus`: เพิ่ม Guard ตรวจสอบว่าหากสถานะเดิมคือ `APPROVED` และเปลี่ยนเป็น `PENDING` ต้องเป็นบทบาท `admin` เท่านั้น (ป้องกัน officer ดำเนินการ)
    - รองรับการรับเหตุผลการส่งกลับแก้ไข (`item.RejectReason`) และบันทึกลง Audit Log: `${r.doc_no} → PENDING (ส่งกลับเพื่อแก้ไข: ${revertReason})`
    - เรียก `applyRequestStock(+1)` คืนสต็อกคงคลังและล็อต FIFO อัตโนมัติใน Database Batch เดียวกัน
  - `cloudflare/public/index.html`:
    - ใน `openEditReqModal`: แสดงปุ่ม **"ส่งกลับเพื่อแก้ไข"** (`#btnRevertReq`) สีส้ม Touch target $\ge 44$px ในกล่องเตือนสีเหลือง เฉพาะเมื่อเป็น Admin
    - เมื่อกด จะแสดง SweetAlert2 ให้ระบุเหตุผลในการส่งกลับแก้ไข (บังคับกรอก) แล้วส่งคำขอไปที่ `apiUpdateRequestStatus` เมื่อสำเร็จจะเปิด Modal ใหม่ในโหมดแก้ไขรายการพัสดุได้ทันที
    - ใน `viewAuditLog`:
      - ปรับปรุง `actorBadge`: ดึงข้อมูลผู้ใช้จาก `S.cache.users` แสดงชื่อภาษาไทยเป็นหลัก พร้อม `@username` ด้านล่าง หากไม่พบบัญชีผู้ใช้ (ผู้เบิกภายนอก) จะติด badge **"ผู้เบิก"** (`fa-user-pen`)
      - ปรับปรุง `filterAud`: กรองข้อมูล Audit Log โดยค้นหาได้ทั้ง `FullName`, `Username`, และคำว่า `ผู้เบิก`
  - `cloudflare/test/requests.test.ts`:
    - เพิ่ม Unit Test ตรวจสอบ:
      1. Officer ไม่สามารถเปลี่ยนสถานะคำขอที่อนุมัติแล้วกลับเป็น `PENDING` ได้ (ถูกปฏิเสธด้วยข้อความเฉพาะ Admin)
      2. Admin สามารถเปลี่ยนสถานะกลับเป็น `PENDING` ได้ คืนสต็อกเข้าคลังถูกต้อง บันทึกเหตุผลลง Audit Log และสามารถแก้ไขรายการพัสดุผ่าน `apiUpdateRequest` ต่อได้
- **ผลลัพธ์การทดสอบ:**
  - Vitest Backend: 11 test files, 177 tests ผ่าน 100%
  - Frontend Static Checks: 39 tests ผ่าน 100%
  - Graft: context graph ซิงค์สมบูรณ์ (303 nodes, 802 edges)

---

## 3. สิ่งที่ทำสำเร็จใน Session ก่อนหน้า (2026-11-04 Admin Self-Requisition Auto-Approve & No Password Decision)

### feat(requisition): ระบบอนุมัติและตัดสต็อกทันทีเมื่อผู้ดูแลเบิกพัสดุเอง
- **ความต้องการ:**
  1. ในกรณีที่ผู้ดูแลระบบหรือเจ้าหน้าที่พัสดุ (`ADMIN` / `APPROVER` / `OFFICER`) เป็นผู้เปิดใบเบิกพัสดุเพื่อใช้งานเอง ให้มีตัวเลือก "[✓] อนุมัติและตัดสต็อกทันที" โดยไม่ต้องสลับไปหน้า "จัดการรายการขอเบิก" เพื่อกดอนุมัติตนเองซ้ำซ้อน
  2. สรุปความชัดเจนเรื่องรหัสผ่าน: เว้นไว้แบบเดิม (ไม่มีช่องกรอกรหัสผ่านในแบบฟอร์มเบิกพัสดุ) เพื่อคงความสะดวก รวดเร็ว (Zero-friction) ของอาจารย์และบุคลากรทั่วไป และรักษาความปลอดภัยผ่านกระบวนการตรวจสอบอนุมัติของผู้ดูแลระบบ
- **การเปลี่ยนแปลงในโค้ด:**
  - `cloudflare/src/api/requests.ts`:
    - ปรับปรุง `apiCreateRequest`: ตรวจสอบพารามิเตอร์ `p.autoApprove` ร่วมกับสิทธิ์ใน Session (`ctx.session.role`)
    - หากเป็น Admin/Approver/Officer และเปิดใช้งาน autoApprove: เรียกใช้ `applyRequestStock` ตัดสต็อกแบบ FIFO ทันทีใน Transaction เดียวกัน บันทึก `approved_by` และ `approved_date` พร้อมส่ง Notification การอนุมัติ (`notifyHooks.onStatusChange`) แทนคำขอใหม่
    - หากเกิดข้อผิดพลาดด้านสต็อกไม่พอ จะทำการลบคำขอและแจ้งเตือนอย่างปลอดภัย
  - `cloudflare/public/index.html`:
    - ใน `renderRequisition`: แสดงกล่อง Toggle Switch สีเขียวมรกต (`emerald-600`) ขนาด Touch target $\ge 44$px เหนือปุ่มส่งคำขอ เฉพาะกรณีที่ล็อกอินอยู่ (`S.user.Role !== 'guest'`) และตั้งค่าเริ่มต้นเปิดใช้งาน (`checked = true`)
    - ใน `submitRequest`: แนบแฟล็ก `autoApprove: Boolean($('#chkAutoApprove')?.checked)` ส่งไปยัง API
  - `cloudflare/test/requests.test.ts`:
    - เพิ่ม Unit Test ตรวจสอบ:
      1. Officer สั่งเบิกพร้อม `autoApprove: true` จะได้สถานะ `APPROVED`, ตัดสต็อกทันที และบันทึก `approved_by`
      2. Guest สั่งเบิกพร้อม `autoApprove: true` ระบบจะปฏิเสธการตัดสต็อกอัตโนมัติและคงสถานะเป็น `PENDING`
- **ผลลัพธ์การทดสอบ:**
  - Vitest Backend: 11 test files, 176 tests ผ่าน 100%
  - Frontend Static Checks: 39 tests ผ่าน 100%

---

## 3. สิ่งที่ทำสำเร็จใน Session ก่อนหน้า (2026-11-03 Excel Import Support for Personnel)

### feat(personnel): เพิ่มการรองรับการนำเข้าไฟล์ Excel (.xlsx) สำหรับข้อมูลบุคลากร
- **ความต้องการ:** ผู้ใช้งานต้องการนำเข้าข้อมูลบุคลากรด้วยไฟล์ Excel (.xlsx) นอกเหนือจากไฟล์ CSV เพื่อป้องกันปัญหาตัวอักษรภาษาไทยกลายเป็นภาษาต่างด้าว (Encoding เพี้ยน) และปัญหาตัวคั่นเครื่องหมายจุลภาคในชื่อตำแหน่ง/ฝ่ายงาน
- **การเปลี่ยนแปลงในโค้ด:**
  - `cloudflare/public/index.html`:
    - ปรับปรุงฟังก์ชัน `importPersonnelModal`:
      - ช่องเลือกไฟล์ (`#fileCsvPersonnel`) รองรับทั้ง `.xlsx, .xls, .csv`
      - หากเลือกไฟล์ `.xlsx` หรือ `.xls`: โหลด `ExcelJS` อ่านแผ่นงานแรก Map คอลัมน์ภาษาไทย (`รหัสบุคลากร`, `ชื่อ-นามสกุล`, `ตำแหน่ง`, `หลักสูตร/ฝ่ายงาน`, `สถานะ`) หรือภาษาอังกฤษ พร้อมแสดงกล่อง Preview จำนวนรายการและตัวอย่างชื่อ 3 รายการแรกก่อนกดยืนยัน
      - หากเลือกไฟล์ `.csv`: อ่านด้วย `FileReader.readAsText` ตามปกติ
      - หากพิมพ์หรือวางข้อมูลลงใน Textarea โดยตรง จะสลับไปใช้ข้อมูลจาก Textarea อัตโนมัติ
    - ปรับปรุง `downloadPersonnelTemplate_`:
      - สร้างไฟล์แม่แบบ `.xlsx` ด้วย `ExcelJS` พร้อมตกแต่ง Header สีเขียว (`#059669`) จัดกว้างคอลัมน์และมีตัวอย่าง 3 แถว
      - มี Fallback เป็น CSV หากเกิดข้อผิดพลาดในการโหลดไลบรารี
- **ผลลัพธ์การทดสอบ:**
  - Vitest Backend: 11 test files, 174 tests ผ่าน 100%
  - Frontend Static Checks: 34 tests ผ่าน 100%
  - สอดคล้องกับแนวคิด Ponytail & YAGNI: ไม่เพิ่ม Dependency ใหม่ นำ `ExcelJS` ที่มีอยู่แล้วมาใช้ซ้ำ 100%

---

## 3. สิ่งที่ทำสำเร็จใน Session ก่อนหน้า (2026-11-03 Personnel Quick Registration & UX Alignment)

### feat(personnel): ระบบเพิ่มประวัติผู้ขอเบิกใหม่ในหน้าขอเบิกพัสดุ และปรับปรุง UX หน้าแรก
- **ความต้องการ:** ผู้ใช้งานต้องการให้อาจารย์และผู้ขอเบิกสามารถบันทึกประวัติข้อมูลของตนเอง (รหัสบุคลากร, ชื่อ-นามสกุล, ตำแหน่ง, ฝ่ายงาน/หลักสูตร) ได้โดยตรงจากหน้าแบบฟอร์มขอเบิก เพื่อดึงข้อมูลมาใช้อัตโนมัติโดยไม่ต้องสลับไปหน้าอื่น และไม่ให้เกิดความสับสนเรื่องการเข้าสู่ระบบ
- **การเปลี่ยนแปลงในโค้ด:**
  - `cloudflare/src/api/personnel.ts`:
    - เพิ่ม RPC Endpoint `apiRegisterPersonnel` (Public access): รองรับการบันทึกประวัติผู้เบิกใหม่โดยไม่ต้อง Login
    - **Security & Data Integrity:** อนุญาตเฉพาะคำสั่ง `INSERT` รหัสใหม่เท่านั้น (ห้าม `UPDATE` ทับข้อมูลของผู้อื่น), ตรวจจับรหัสซ้ำแบบ Case-insensitive, บังคับตรวจสอบฟิลด์ครบถ้วน, ตรวจสอบรหัสบุคลากรเป็นตัวเลขล้วน (`/^\d+$/`), และบันทึก Audit Log กำกับ `[Public Registration]`
  - `cloudflare/public/index.html`:
    - **ปุ่ม "+ เพิ่มประวัติผู้เบิก" (`#btnRegisterPersonnel`):** วางคู่กับปุ่มค้นหารหัสบุคลากรในกล่องกรอกรหัส (Touch target $\ge$ 44px)
    - **Smart Inline Action:** หากกดค้นหารหัสแล้วไม่พบข้อมูล จะแสดงข้อความแจ้งเตือนพร้อมปุ่มลัด `คลิกเพื่อเพิ่มประวัติผู้เบิกใหม่`
    - **Modal เพิ่มประวัติผู้ขอเบิกใหม่ (`registerPersonnelModal`):**
      - Placeholder รหัสบุคลากรปรับเป็น `เช่น 4216125 (ตัวเลขเท่านั้น)` พร้อมจำกัดให้พิมพ์ได้เฉพาะตัวเลข (`inputmode="numeric"` และกรอง `replace(/\D/g, '')`)
      - ซ่อนช่อง "สถานะเปิดใช้งาน (Active)" ที่ไม่จำเป็นออก เพื่อลด Visual Clutter และขยายช่อง "ตำแหน่ง" ให้เต็มความกว้าง
      - ปรับช่อง "ตำแหน่ง" เป็น Dropdown (`<select>`) มี 2 ตัวเลือก: "อาจารย์" และ "เจ้าหน้าที่" สอดคล้องกับแบบฟอร์มขอเบิก 100%
      - เพิ่มข้อความหมายเหตุสุภาพใต้ฟอร์ม: `💡 หมายเหตุ: หากต้องการแก้ไขหรือลบข้อมูลในภายหลัง สามารถแจ้งเจ้าหน้าที่พัสดุหรือผู้ดูแลระบบได้`
      - รองรับการกรอกรหัส, ชื่อ-สกุล, ตำแหน่ง, ฝ่ายงาน/หลักสูตร พร้อม Loading & Disabled state ป้องกัน Double Submit
    - **Seamless Auto-fill & Auto-lock:** เมื่อบันทึกสำเร็จ ระบบจะนำข้อมูลมาเติมลงฟอร์มขอเบิกพัสดุและล็อคช่องให้อัตโนมัติ พร้อมแสดง Badge "ยืนยันข้อมูลแล้ว" และปุ่ม "เปลี่ยนรหัส" โดยไม่ต้องกดค้นหาซ้ำ
    - **UX Alignment หน้าแรก (Login Screen):** ปรับข้อความจาก *"สำหรับอาจารย์ / บุคลากร / ผู้ขอเบิก (ไม่ต้องเข้าสู่ระบบ)"* เป็น **`สำหรับอาจารย์ / บุคลากร (ทำรายการได้ทันที)`** เพื่อขจัดความขัดแย้งในใจผู้ใช้เรื่อง "ทำไมบอกไม่ต้องเข้าสู่ระบบ แต่ข้างในให้ลงทะเบียน" โดยสื่อสารอย่างชัดเจนว่าเป็นการทำรายการด่วนโดยไม่ต้องใช้รหัสผ่าน
  - `cloudflare/test/personnel.test.ts`:
    - เพิ่ม Unit Tests ครอบคลุม `apiRegisterPersonnel` ทั้งการบันทึกสำเร็จ, การปฏิเสธรหัสซ้ำ, และการตรวจจับข้อมูลไม่ครบ
- **ผลลัพธ์การทดสอบ:**
  - Vitest: 11 test files, 174 tests ผ่านทั้งหมด (100%)
  - TypeScript: `tsc --noEmit` ผ่านฉลุย ไม่มี Type Error
  - Graft: wiring graph ซิงค์สมบูรณ์ (303 nodes, 802 edges)

---

## 3. ประวัติสิ่งที่ทำสำเร็จก่อนหน้า (2026-11-02 Full Name Placeholder & Validation)

### feat(form): ปรับ Placeholder และเพิ่มการตรวจสอบ (Validation) ชื่อ-นามสกุลเต็มในแบบฟอร์มขอเบิก
- **ความต้องการ:** ผู้ใช้งานต้องการให้ช่องระบุชื่อ-สกุล มี Placeholder แสดงตัวอย่างชัดเจน และมีระบบตรวจจับ (Validation) บังคับให้ต้องกรอกทั้งชื่อและนามสกุลเต็ม (เช่น สมรักษ์ คำดี)
- **การเปลี่ยนแปลงในโค้ด:**
  - `cloudflare/public/index.html`:
    - ปรับ Placeholder ในช่อง `#rName` สำหรับ Guest/ผู้ขอเบิกทั่วไป เป็น `"ระบุชื่อ - นามสกุลเต็ม เช่น สมรักษ์ คำดี (ต้องระบุทั้งชื่อและนามสกุล)"`
    - ในฟังก์ชัน `submitRequest`: เพิ่มการตรวจสอบ `nameParts = reqName.split(/\s+/).filter(Boolean)` ว่าต้องมีอย่างน้อย 2 คำ (`nameParts.length >= 2`) ก่อนเปิด Confirmation Modal
    - หากไม่ผ่าน: แสดง Warning Toast `"กรุณาระบุชื่อและนามสกุลเต็ม (เช่น สมรักษ์ คำดี)"` พร้อมสั่ง focus ไปที่ช่อง `#rName` ทันที
- **ผลลัพธ์การทดสอบ:**
  - Vitest + Node Frontend Static Tests ผ่านครบ 212/212 tests (100%)
  - การจัดการ Skill: ปรับปรุง `grill-me` ลบตัวซ้ำซ้อน และใช้ Built-in Slash Command ร่วมกับโฟลเดอร์กลางอย่างเป็นระเบียบ

---

## 3. ประวัติสิ่งที่ทำสำเร็จก่อนหน้า

### 0. feat(requests): เพิ่มไอคอนและระบบแก้ไขใบขอเบิกสำหรับผู้ดูแลระบบและเจ้าหน้าที่ (Edit Requisition)
- **ความต้องการ:** เพิ่มปุ่มไอคอนแก้ไขข้อมูลใบขอเบิกในหน้ารายการขอเบิก (`a-request`) สำหรับผู้ดูแลระบบ (Admin) และเจ้าหน้าที่ (Officer) เพื่อให้สามารถแก้ไขข้อมูลที่ผู้ใช้งานกรอกผิดได้โดยตรง
- **กฎทางธุรกิจและการควบคุมคลัง (Inventory Safety Rules):**
  - **สถานะ "รออนุมัติ" (PENDING):** แก้ไขได้เต็มรูปแบบ ทั้งข้อมูลทั่วไป (ผู้ขอเบิก, ตำแหน่ง, ฝ่ายงาน/โครงการ, วัตถุประสงค์, วันที่, ไฟล์แนบ, หมายเหตุ) และรายการพัสดุ (เพิ่ม/ลบ/เปลี่ยนพัสดุ/ปรับจำนวน) พร้อมตรวจเช็คสต็อกคงเหลือ
  - **สถานะ "อนุมัติแล้ว" (APPROVED):** แก้ไขได้เฉพาะข้อมูลทั่วไป ห้ามแก้ไขรายการพัสดุ เพื่อป้องกันยอดสต็อกตามล็อตจริง (`material_lots`) และการบันทึกบัญชีคลังคลาดเคลื่อน
- **การเปลี่ยนแปลงในโค้ด:**
  - `cloudflare/src/api/requests.ts`: เพิ่ม RPC handler `apiUpdateRequest` สิทธิ์ `'officer'` พร้อมระบบตรวจสอบสถานะ PENDING vs APPROVED และบันทึก Audit Log การแก้ไข
  - `cloudflare/public/index.html`:
    - เพิ่มไอคอนแก้ไข (`fa-pen-to-square`) สีเหลืองส้ม (Amber) ในคอลัมน์ "จัดการ" ของตารางและ Card view ในฟังก์ชัน `reqActions(q)`
    - ผูก Event `[data-edit-req]` ใน `bindReqEvents()`
    - เพิ่มฟังก์ชัน Modal `openEditReqModal(id)` ดึงข้อมูลเดิมมาแสดง ให้แก้ไขพร้อม UI เพิ่ม/ลบรายการพัสดุ และ Loading/Disabled state ป้องกัน Double Submit
    - **ล็อกการปิด Modal จากพื้นที่ว่าง (Static Backdrop by Default):** ปรับให้ `openModal` มีค่าเริ่มต้น `staticBackdrop = true` ทุกตัวทั่วทั้งระบบ ป้องกันการเผลอคลิกพื้นหลังแล้วฟอร์มหลุด พร้อมเอฟเฟกต์สั่นภาพ (`animate-shake`), วงแหวนไฮไลต์ปุ่มกากบาท (`ring-4 ring-white scale-125`), และสั่นเครื่องจริงผ่าน Haptic Feedback (`navigator.vibrate([40, 60, 40])`)
  - `cloudflare/test/requests.test.ts`: เพิ่ม Unit Test ครอบคลุมการแก้ไข PENDING, APPROVED (ห้ามแตะพัสดุ), และตรวจจับจำนวนเกินสต็อก
  - `cloudflare/test/node/frontend.test.ts`: อัปเดตทดสอบ staticBackdrop และ Haptic vibration effect
- **ผลลัพธ์การทดสอบ:**
  - Vitest + Node Frontend Tests ผ่านครบถ้วน 212/212 tests (100%)
  - Graft index wiring graph ซิงค์ตรงกับโค้ดทั้งหมด (303 nodes, 802 edges)

### 0. feat(notifications) & fix(requests): แสดงรายการพัสดุและสรุปอนุมัติ/ไม่อนุมัติใน Telegram & LINE
- **ปัญหาเดิม:** การอนุมัติใบขอเบิกบางครั้งแจ้งเตือน `จำนวน: 0 รายการ | มูลค่ารวม: 0.00 บาท` เนื่องจาก `apiGetRequestForPrint` ไม่ได้ส่งฟิลด์ `ID` ของแต่ละรายการพัสดุ ทำให้ตอนส่งบันทึกจาก Modal ฝั่ง Backend จับคู่ ID ไม่เจอและคำนวณ `approvedCount` เป็น 0 รวมถึงข้อความแจ้งเตือนไม่แสดงรายการพัสดุที่ขอเบิก
- **การแก้ไข:**
  - `cloudflare/src/api/requests.ts`: เพิ่ม `ID: str(it.id)` ใน `apiGetRequestForPrint` และเพิ่ม Fallback ให้จับคู่ด้วย `Code` ใน `apiUpdateRequestStatus`
  - `cloudflare/src/lib/telegram.ts`:
    - ปรับ `newRequestText`: เพิ่มรายการพัสดุที่ขอเบิก (`📦 รายการพัสดุที่ขอเบิก:`) สูงสุด 10 รายการ
    - ปรับ `approvedRequestText`: แสดงสรุป `อนุมัติ X รายการ | ไม่อนุมัติ Y รายการ` พร้อมแจกแจง `📦 รายการที่อนุมัติ:` และ `❌ รายการที่ตัดออก:` สูงสุด 10 รายการ
  - `cloudflare/src/lib/lineFlex.ts`:
    - ปรับ `newRequestFlex` และ `approvedRequestFlex` เพิ่มกล่องสรุปและรายการพัสดุในรูปแบบ Flex Bubble
  - `cloudflare/test/admin.test.ts` & `cloudflare/test/requests.test.ts`: เพิ่มและอัปเดตชุดการทดสอบครอบคลุมการจัดรูปแบบข้อความ

### 0.1 fix(requests): แก้ไข TypeError $(...).forEach ใน modal พิจารณาอนุมัติคำขอเบิก
- **Root Cause:** ใน `cloudflare/public/index.html` ภายในฟังก์ชัน `openApproveModal(id)` มีการเรียกใช้ Selector `$('#tblApItems .item-approve-row')` (ใช้ `$` เดี่ยว ซึ่งคือ `querySelector` ส่งคืน Element เดี่ยว) แล้วนำไปเรียก `.forEach` ทำให้เกิด `TypeError: $(...).forEach is not a function at openApproveModal`
- **การแก้ไข:**
  - เปลี่ยนการเรียกแถวตารางพัสดุเป็น `$$('#tblApItems .item-approve-row')` (ใช้ `$$` ซึ่งคือ `querySelectorAll` ส่งคืน Array) ทั้งหมด 3 จุดใน `openApproveModal` (ใน `updateSummary()`, การผูก Event Listener เช็คบ็อกซ์/จำนวน, และตอนกดปุ่มยืนยันบันทึกการอนุมัติ)
  - เพิ่ม Static Regression Test ใน `cloudflare/test/node/frontend.test.ts` เพื่อป้องกันการเรียก Array methods (`forEach`, `map`, `filter`, `reduce`) บน `$(...)` ทั่วทั้งไฟล์
- **ผลลัพธ์:**
  - Modal พิจารณาอนุมัติคำขอเบิกเปิดและทำงานได้อย่างสมบูรณ์ คำนวณยอดเงินและจำนวนรายการแบบ Reactive ทันทีตอนเปิดและตอนปรับเปลี่ยนค่า และบันทึกการอนุมัติได้ถูกต้อง

### 1. feat(ui): Pagination ครบทั้ง 3 มุมมองหลัก (บัญชีพัสดุ, จัดการพัสดุ, ทะเบียนวัสดุคงเหลือ)
- **แท็บบัญชีพัสดุ (`viewAccount`):**
  - แสดงผลแบ่งหน้าเริ่มต้นที่ **20 แถวต่อหน้า** (Default) พร้อม Page Size Selector `[แสดง: 20 | 25 | 50 | ทั้งหมด]`
  - แถบเลขหน้าแบบกะทัดรัด `[ < 1 2 3 > ]` และแสดงยอดรวมทั้งสิ้น (Grand Total) ที่ `tfoot` ตลอดเวลา
  - การสั่งพิมพ์ (`printAccount`): แบ่งหน้า A4 แนวนอนอัตโนมัติที่ 15 แถวต่อหน้า พร้อมซ้ำหัวตารางและสรุป+ลายเซ็นต์หน้าสุดท้าย
- **แท็บจัดการพัสดุ (`viewMaterials`):**
  - แบ่งหน้าเริ่มต้นที่ **20 รายการต่อหน้า** รองรับทั้งโหมดตาราง (**Table**) และโหมดการ์ด (**Grid**)
  - มี Page Size Selector `[แสดง: 20 | 25 | 50 | ทั้งหมด]` และแถบควบคุมเลขหน้า `[ < 1 2 3 > ]`
  - รีเซ็ตกลับไปหน้า 1 อัตโนมัติเมื่อพิมพ์ค้นหาหรือเปลี่ยนตัวกรองหมวดหมู่/สถานะ
  - เช็คบ็อกซ์ "เลือกทั้งหมด" และ "ลบที่เลือก" ดำเนินการเฉพาะรายการในหน้าปัจจุบันเพื่อความปลอดภัย
  - การ "ส่งออก Excel" และ "พิมพ์" ยังคงส่งออก/พิมพ์รายการทั้งหมดที่ผ่านการกรองครบถ้วน
- **แท็บทะเบียนวัสดุคงเหลือ (`viewInventoryReport`):**
  - แสดงผลแบ่งหน้าเริ่มต้นที่ **20 แถวต่อหน้า** พร้อม Page Size Selector `[แสดง: 20 | 25 | 50 | ทั้งหมด]`
  - แถบเลขหน้าแบบกะทัดรัด `[ < 1 2 3 > ]`
  - คงแถวสรุป Grand Total ที่ `tfoot` ของตารางคำนวณยอดเงินรวมและจำนวนทั้งหมดตามเงื่อนไขที่กรองไว้เสมอ
  - การสั่งพิมพ์ (`printInventoryReport`): แบ่งหน้า A4 แนวนอนอัตโนมัติที่ **15 แถวต่อหน้า** ซ้ำหัวตาราง 14 คอลัมน์ทุกล็อต และรวมแถบสรุป + ช่องลงนาม 3 ตำแหน่งท้ายหน้าสุดท้าย ป้องกันตารางล้นและตัดบรรทัด

### 2. feat(frontend): Auto-save แบบฟอร์มขอเบิก 30 นาที (`req_form_draft_v1`)
- บันทึกข้อมูลร่างฟอร์มลง `localStorage` ทันทีเมื่อมีการพิมพ์หรือแก้ไขรายการ (`saveReqDraft()`) รองรับทั้งฟิลด์ข้อความ วันที่ ตำแหน่ง ผู้ขอเบิก แผนก วัตถุประสงค์ หมายเหตุ และรายการพัสดุ
- กำหนดเวลาหมดอายุ 30 นาที (`REQ_DRAFT_TTL_MS = 30 * 60 * 1000`)
- เมื่อเปิดฟอร์มหรือรีเฟรช/กลับมาที่หน้าเว็บ หากมีร่างที่ยังไม่หมดอายุ ระบบจะโหลดข้อมูลกลับมาให้อัตโนมัติ พร้อมแสดงแถบแจ้งเตือนสีส้มอ่อนและปุ่ม "ล้างแบบร่าง" (`#btnClearReqDraft`)
- บันทึกเซสชันของ Guest (`enterGuest` -> `saveSession_`) และจดจำหน้าล่าสุด (`supply_last_view`) เพื่อให้เมื่อกดรีเฟรชหรือเปิดเบราว์เซอร์ใหม่ยังคงอยู่ที่หน้าแบบฟอร์มขอเบิกและกู้คืนร่างได้ทันที
- ล้างข้อมูลร่างอัตโนมัติเมื่อกด "ล้างฟอร์ม" หรือส่งคำขอเบิกสำเร็จ

### 2. feat(requests): ระบบอนุมัติบางส่วน (Partial Approval)
- **Database Schema:** `cloudflare/migrations/0010_partial_approval.sql`
  - เพิ่ม `is_partial INTEGER NOT NULL DEFAULT 0` ในตาราง `requests`
  - เพิ่ม `approved_qty REAL` ในตาราง `request_items`
- **Backend & Inventory Logic:**
  - `applyRequestStock`: ตัดและคืนสต็อกตาม `COALESCE(approved_qty, qty)` หาก `effective_qty = 0` จะไม่ตัดสต็อก
  - `apiUpdateRequestStatus`: รองรับส่งรายการ `Items: [{ ID, Code, ApprovedQty }]` เมื่อกดอนุมัติ พร้อมคำนวณ `ItemCount`, `TotalAmount` และตั้งค่า `is_partial` ตามจริง
  - กรณีเปลี่ยนสถานะกลับ (Rollback) เช่น ยกเลิกหรือเปลี่ยนสถานะ คืนสต็อกตามจำนวนที่เคยตัดจริง และ reset `approved_qty`
- **Frontend UI:**
  - เพิ่ม Modal อนุมัติแบบกำหนดรายการ (`openApproveModal(id)`): มี Checkbox เลือกแต่ละรายการ และ Input ปรับจำนวนที่อนุมัติ (0 ถึงจำนวนที่ขอ)
  - คำนวณสรุปจำนวนรายการและยอดเงินรวมที่อนุมัติแบบเรียลไทม์
  - เพิ่ม Badge "อนุมัติบางส่วน" สีส้ม (`stBadge`) ในตารางคำขอเบิก
  - ปรับหน้ารายละเอียดคำขอเบิก (`reqDetail`) แสดงยอดที่ขอเบิกและยอดที่อนุมัติจริง
- **Notifications:**
  - LINE Flex (`cloudflare/src/lib/lineFlex.ts`) และ Telegram (`cloudflare/src/lib/telegram.ts`):
  - แจ้งเตือนระบุ "(อนุมัติบางส่วน)" พร้อมแจกแจงรายการและจำนวนที่อนุมัติชัดเจน

---

## 3. สรุปประวัติการพัฒนาก่อนหน้า (2026-10-29)

### 1. fix(inventory): แก้ปัญหายอดสต็อกการ์ด x2 จากยอดยกมา
- **ปัญหาเดิม:** เมื่อเพิ่มพัสดุใหม่ด้วยยอดยกมา (เช่น 6) แต่ไม่ได้ระบุยอดสั่งซื้อ (`OrderQty: 0`) ระบบกลับสร้างทั้งรายการยอดยกมาใน `opening_balances` และสร้าง movement `IN 'จัดซื้อ'` ซ้ำใน `stock_movements` ส่งผลให้หน้าสต็อกการ์ดคำนวณยอดยกมา 6 + ยอดจัดซื้อ 6 = กลายเป็น 12
- **การแก้ไข:**
  - `cloudflare/src/api/materials.ts` (`create`): เพิ่มเงื่อนไขตรวจสอบ `initialOrderQty > 0` ก่อนสร้าง movement จัดซื้อ ป้องกันการสร้าง synthetic movement เมื่อมียกมาอย่างเดียว
  - `cloudflare/src/api/reports.ts` (`stockCard`): เพิ่มฟิลเตอร์ละเว้น movement จัดซื้อที่ไม่มี `purchase_orders` จริงและวันที่ตรงกับยอดยกมา เพื่อป้องกันข้อมูลเก่าคำนวณเบิ้ล 2 เท่า
- **ผลลัพธ์:** สต็อกการ์ดแสดงยอดยกมา 6 คงเหลือ 6 ถูกต้องตามสต็อกจริง ไม่เกิดยอดเบิ้ล

### 2. feat(dashboard): ปรับปรุงแดชบอร์ดตามโครงสร้างหมวดหมู่จริง
- **การปรับปรุง:**
  - ลบตารางรายการพัสดุ (`matTable`) และปุ่มพิมพ์ (`btnPrintMat`) ออกจากแดชบอร์ดตามที่ผู้ใช้ร้องขอ
  - เพิ่มการ์ดสรุปจำนวนสต็อกคงเหลือ 6 หมวดหมู่วัสดุหลัก:
    - วัสดุสำนักงาน, วัสดุงานบ้านงานครัว, วัสดุงานช่าง, วัสดุการเกษตร, วัสดุคอมพิวเตอร์, วัสดุจราจร
  - เพิ่ม Bar Chart (`chCategory`) แสดงเปรียบเทียบยอดคงเหลือแยกตามหมวดหมู่ชัดเจน
  - ปรับข้อมูลใน `cloudflare/src/api/reports.ts` (`apiGetAdminDashboard`) ให้คำนวณ `byCategory` และส่งข้อมูลหมวดหมู่เข้าสู่กราฟแท่ง

### 3. feat(purchase-order): ปรับโครงสร้างคอลัมน์ใบสั่งซื้อทั้งเว็บและ Excel
- **การปรับปรุง:**
  - ลบคอลัมน์ "หมายเหตุ" ออกจากตารางใบสั่งซื้อหน้าเว็บและ Excel
  - สลับคอลัมน์ชื่อรายการมาอยู่ก่อนจำนวน/หน่วย:
    - รูปแบบใหม่: `[ที่/ลำดับที่ | รายการ | จำนวน/หน่วย | ราคาต่อหน่วย | จำนวนเงิน]` (รวม 5 คอลัมน์)
  - ปรับหน้า Excel (`exportPurchaseOrderXlsx`) ให้เหลือ 5 คอลัมน์ (A ถึง E), จัดลำดับคอลัมน์สอดคล้องกับหน้าเว็บ, ปรับ Print Area เป็น `A1:E...` พอดีหน้ากระดาษ A4

### 4. feat(requests & notifications): ลบสถานะ "ปฏิเสธ" (REJECTED) ออกจากทุกระบบ
- **การปรับปรุง:**
  - ปิดการส่งข้อความแจ้งเตือนคำขอที่ถูกปฏิเสธใน Telegram (`cloudflare/src/api/admin.ts`)
  - ลบการ์ดสรุปสถานะ "ปฏิเสธ" และตัวนับ/ตาราง/ปุ่มปฏิเสธในทุกหน้าจอ:
    - หน้าแดชบอร์ด (`viewAdminDash`): ลบการ์ดปฏิเสธ และปรับ Doughnut Chart เหลือ 2 สถานะ (อนุมัติแล้ว, รออนุมัติ)
    - หน้าคำขอเบิกสำหรับผู้ดูแลระบบ (`viewRequests`): ลบการ์ดสถานะปฏิเสธ, ลบแท็บ/ตารางรายการปฏิเสธ, และนำปุ่มปฏิเสธออก
    - หน้าติดตามสถานะและคำขอเบิกของผู้ใช้ (`viewMyRequests`, `viewTeacherDash`, `viewPublicTrack`): ปรับการแสดงผลให้มีเฉพาะสถานะรออนุมัติและอนุมัติแล้ว

### 5. chore(skills): ติดตั้ง Skill repomix-explorer
- ติดตั้ง `repomix-explorer` ลงใน `~/.agents/skills/repomix-explorer` และ `~/.gemini/config/skills/repomix-explorer` สำหรับการวิเคราะห์และสรุปโค้ดเบสขนาดใหญ่

---

## 3. สิ่งที่ทำสำเร็จใน Session ก่อนหน้า (2026-10-29 Audit Log Actor Role Badge & Task Observer Review)

### 1. feat(ui): Audit Log Actor Role Badge
- **ปัญหาเดิม:** ในตาราง Audit Log เมื่อผู้ดูแลระบบ (Admin) เข้าสู่ระบบ คอลัมน์ `Entity` แสดงเป็น `User` ทำให้เกิดความสับสนว่าเป็นผู้ใช้ทั่วไปเข้าใช้งานหรือไม่
- **การออกแบบ & แก้ไข (ตามผลสรุป /grill-me และ /oil-ui-pro แนวทางที่ 1):**
  - คงค่า `Entity` เป็น `User` ในระดับ Database ตาม Domain Model สากล เพื่อป้องกันผลกระทบต่อ API Contract และ Test assertion
  - ใน [cloudflare/public/index.html](file:///d:/Webapp/ระบบเบิกจ่ายพัสดุ/cloudflare/public/index.html) (`viewAuditLog`):
    - ดึงรายชื่อผู้ใช้ `apiGetUsers` ควบคู่กัน (และแคชไว้ใน `S.cache.users`)
    - สร้าง `getActorRole` และ `actorBadge` เพื่อแสดง Badge สิทธิ์กำกับไว้ที่คอลัมน์ **ผู้ทำ (Actor)** ชัดเจน:
      - ผู้ดูแลระบบ: Badge สีม่วง `[ผู้ดูแลระบบ]` พร้อมไอคอนโล่
      - เจ้าหน้าที่: Badge สีฟ้า `[เจ้าหน้าที่]`
      - ผู้ใช้ทั่วไป: Badge สีเทา `[ผู้ใช้]`
    - ปรับปรุงการค้นหา (`filterAud`) ให้สามารถพิมพ์ `admin`, `ผู้ดูแลระบบ`, หรือ `เจ้าหน้าที่` เพื่อกรองเฉพาะกิจกรรมตามสิทธิ์ได้ทันที
- **ผลการทดสอบ:** Vitest 197 ผ่านครบ 100%

### 2. chore(tooling & governance): Task Observer Review, Graft & Repomix Setup
- **Graft Context Graph:** ติดตั้งและสร้างกราฟความสัมพันธ์โค้ดเบส 288 โหนด 761 edges พร้อมตรวจสอบความสดใหม่ (`graft check: OK`)
- **Token Management:**
  - สร้าง [repomix.config.json](file:///d:/Webapp/ระบบเบิกจ่ายพัสดุ/repomix.config.json) ตัดคอมเมนต์และบรรทัดว่างสำหรับแพ็คโค้ด
  - เปิดใช้งาน RTK Proxy และ Caveman Lite mode เพื่อประหยัด Output Tokens
- **Task Observer Governance:**
  - ทบทวน observation log ค้างและปรับสถานะเป็น `actioned` 2 รายการ:
    - 0002 (Schema Migration Backfill Rule) -> บันทึกเป็น Rule 5 ใน [AGENTS.md](file:///d:/Webapp/ระบบเบิกจ่ายพัสดุ/AGENTS.md)
    - 0003 (Windows CLI & RTK Fallback Rule) -> บันทึกเป็น Rule 6 ใน [AGENTS.md](file:///d:/Webapp/ระบบเบิกจ่ายพัสดุ/AGENTS.md)
  - อัปเดต `skill-observations/last-review-date.txt` เป็น `2026-10-29` และบันทึก `checkpoints.log`

---

## 3. สิ่งที่ทำสำเร็จใน Session ก่อนหน้า (2026-10-28 Sync Inventory Values & Rules Optimization)

### 1. fix(inventory): ซิงค์ตัวเลขคงคลังและแจ้งเตือนพัสดุใกล้หมดให้ตรงกันทั้ง 4 แท็บ
- **ปัญหาเดิม:**
  - ตัวเลขมูลค่าคงเหลือไม่ตรงกัน 3 ค่า (แดชบอร์ด/บัญชีพัสดุ = 28,081 บ., จัดการพัสดุ = 27,831 บ., ทะเบียนพัสดุ = 27,895 บ.) เนื่องจากหน้าจัดการพัสดุคิดจาก `UnitPrice * StockQty` เดี่ยว และทะเบียนพัสดุไม่คิดราคาตามล็อตจริง FIFO
  - จำนวนแจ้งเตือนพัสดุใกล้หมดแสดง 10 รายการในแดชบอร์ด/จัดการพัสดุ แต่แสดง 8 รายการในบัญชีพัสดุ
- **การแก้ไข:**
  - `cloudflare/src/api/materials.ts` (`listMaterials`): ส่ง `RemainAmount` ที่คำนวณจากยอดรวมตามล็อตจริง (`material_lots`) สำหรับพัสดุแต่ละรายการ
  - `cloudflare/public/index.html` (`viewMaterials`): ปรับยอดรวม `totalValue` ให้รวมจาก `RemainAmount` เพื่อให้ได้มูลค่าตามล็อตจริงตรงกับแดชบอร์ด (28,081.00 บาท)
  - `cloudflare/src/api/reports.ts` (`apiGetInventoryReport`): ดึง `lotRemainMap` และคำนวณมูลค่าคงเหลือ `Amount` อิงตามล็อตจริง FIFO ให้ตรงกัน (28,081.00 บาท)
  - `cloudflare/src/api/reports.ts` (`inventoryAccount`): ซิงค์สรุป `lowStock` ให้คำนวณจากสถานะสต็อกจริง (10 รายการ) เมื่อไม่ได้ระบุช่วงวันที่ย้อนหลัง
- **ผลลัพธ์:** ทั้ง 4 แท็บ (แดชบอร์ด, ทะเบียนพัสดุคงเหลือ, บัญชีพัสดุ, จัดการพัสดุ) แสดงมูลค่าคงเหลือ **28,081.00 บาท** และแจ้งเตือนพัสดุใกล้หมด **10 รายการ** ตรงกันทั้งหมด 100%

### 2. chore(rules): ลด Token ในระบบและลบ Rules ซ้ำซ้อน
- ลบ `GEMINI.md` ใน root โปรเจกต์ เนื่องจากซ้ำซ้อนกับคำสั่ง Graft ใน `AGENTS.md` 100%
- ปรับปรุง Global Rule (`~/.gemini/GEMINI.md`) ให้ Lean ตัดคำบรรยายและรายชื่อ Framework ฟุ่มเฟือย ขนาดลดลง 67.5% (ประหยัด ~2,700 tokens ต่อคำขอ)

---

## 3. สิ่งที่ทำสำเร็จใน Session ก่อนหน้า (2026-10-28 FIFO Lot Inventory & UI Workflow)

### 1. feat(inventory): FIFO Lot tracking for material price changes
- **Database Migration:**
  - สร้าง `cloudflare/migrations/0009_material_lots.sql` เพิ่มตาราง `material_lots` บันทึกล็อตต้นทุนราคาพัสดุ (`unit_price`, `initial_qty`, `remaining_qty`, `status`) พร้อม backfill สต็อกเดิมทั้งหมดอัตโนมัติ
- **Backend FIFO Deduction & Price Transition:**
  - `cloudflare/src/api/materials.ts`: ปรับ `apiPurchaseMaterials` ให้รับ `UnitPrice` ที่จัดซื้อจริง หากราคาต่างจากเดิมจะบันทึกเป็นล็อตราคาใหม่ และหากสต็อกเดิมเป็น 0 จะอัปเดตราคาพัสดุทันที
  - `cloudflare/src/api/requests.ts`: ใน `applyRequestStock` เมื่ออนุมัติใบขอเบิก จะตัดจ่ายสต็อกตามลำดับ FIFO (ตัดล็อตราคาเก่าให้หมดก่อน) เมื่อล็อตเก่าหมดเกลี้ยง (`status = 'DEPLETED'`) ระบบจะอัปเดตราคาหลัก (`materials.unit_price`) สลับเป็นราคาของล็อตใหม่อัตโนมัติ
  - `cloudflare/src/api/reports.ts`: คำนวณมูลค่าคงคลังคงเหลือจริงตามผลรวมของทุกล็อตที่ยังคงเหลือ
- **Frontend UI Enhancements:**
  - `cloudflare/public/index.html`:
    - เพิ่มช่อง "ราคาต่อหน่วย (บาท)" ในฟอร์มจัดซื้อพัสดุเพิ่ม พร้อมดึงราคาเดิมเป็น Default และแสดงกล่องข้อความแจ้งเตือนอัตโนมัติเมื่อราคาเปลี่ยนแปลง
    - ในตารางรายการพัสดุ แสดงราคาของล็อตปัจจุบันที่กำลังตัดจ่าย และแสดง Badge `[ล็อตถัดไป xx.xx บ.]` สีฟ้า เมื่อมีล็อตใหม่รอจ่ายอยู่
- **Testing:**
  - เพิ่ม Vitest 2 เคสใน `cloudflare/test/materials.test.ts` ทดสอบการซื้อต่างราคา การออกล็อต และการตัดสต็อกแบบ FIFO ข้ามล็อตจนสลับราคาพัสดุอัตโนมัติ (ผ่าน 100%)

---

## 3. สิ่งที่ทำสำเร็จใน Session ก่อนหน้า (2026-10-27 Night Session)

### 1. feat(stock-card): Display opening balance in "รับ" (In) column
- ในฟังก์ชัน `stockCard` (`cloudflare/src/api/reports.ts`):
  - แถวแรกของสต็อกการ์ด (`ยอดยกมา`) ส่งค่า `inQty: periodOpening` เพื่อให้ตารางสต็อกการ์ดแสดงตัวเลขยอดยกมาลงในคอลัมน์ "รับ" (In)
  - อัปเดต CSV export ของ Stock Card ให้แสดงตัวเลขยอดยกมาในคอลัมน์ "รับ" เช่นกัน

### 2. feat(materials): Sync plug 5m stock to 2 & auto-sync opening balances
- **Database Migration:**
  - เพิ่ม `cloudflare/migrations/0008_sync_plug_stock_and_notify_channels.sql` ซิงก์สต็อกสำหรับ `001-0001` (ปลั๊กไฟ 5 ม. BLL PLUG B75 WHITE) ให้ `stock_qty = 2` และ `opening_qty = 2`
- **ผลลัพธ์การแสดงผล:**
  - **แท็บแดชบอร์ด:** แสดงคงเหลือ `2 อัน` สถานะเปลี่ยนเป็น `ใกล้หมด` (เนื่องจาก 2 <= จุดสั่งซื้อ 3)
  - **แท็บพัสดุหมด/ใกล้หมด:** ย้ายจากกล่องสีแดง (หมดสต็อก) ไปอยู่กล่องสีส้ม (ใกล้หมด) คงเหลือ `2` จุดสั่งซื้อ `3`
  - **สต็อกการ์ด Dropdown:** แสดง `(คงเหลือ: 2 อัน)` ตรงกัน 2 ทุกจุด
- **Backend Auto-sync:**
  - ปรับปรุง `apiSaveOpeningBalance` (`cloudflare/src/api/materials.ts`) ให้คำนวณและอัปเดต `materials.stock_qty` ให้สัมพันธ์กับยอดยกมาและประวัติการเคลื่อนไหวอัตโนมัติ

### 3. feat(settings): Toggle checkboxes for LINE/Telegram & remove Email field
- **Database Schema:**
  - เพิ่มคอลัมน์ `notify_telegram` และ `notify_line` ในตาราง `settings`
- **Backend Notification Gating:**
  - อัปเดต `notifyHooks.onNewRequest`, `notifyHooks.onStatusChange`, และ `runLowStockCron` ให้ตรวจสอบการเปิดใช้งานของแต่ละช่องทางแยกกันอิสระ
- **Frontend Settings UI:**
  - ลบช่องกรอก "อีเมลรับแจ้งเตือน"
  - เปลี่ยนหัวข้อเป็นการแจ้งเตือน `(Telegram + LINE)`
  - เพิ่ม Checkbox สวิตช์เปิด-ปิดช่องทาง Telegram และ LINE อิสระจากกัน

### 4. refactor(settings): Remove legacy Google Sheets schema migration card
- ลบกล่องและปุ่ม "อัปเดตโครงสร้างชีต (Schema Migration)" ออกจากหน้าตั้งค่าระบบ
- เนื่องจากระบบย้ายมาใช้ Cloudflare D1 Database ซึ่งจัดการ Migration ผ่าน CI/CD (`wrangler d1 migrations apply`) แทนการปรับแก้ชีตแล้ว

### 5. feat(notifications): Add rejected request notification for Telegram and LINE
- เพิ่มการแจ้งเตือนกรณี "ไม่อนุมัติ/ปฏิเสธคำขอ (REJECTED)" ทั้ง Telegram (`rejectedRequestText`) และ LINE (`rejectedRequestFlex`)
- ระบุเหตุผลที่ไม่อนุมัติ (RejectReason) พร้อมข้อมูลใบขอเบิก
- ปรับข้อความ Checkbox ในหน้าตั้งค่าระบบเป็น "แจ้งเมื่ออนุมัติ / ไม่อนุมัติ"

---

## 3. สิ่งที่ทำสำเร็จใน Session ก่อนหน้า (2026-10-27 Earlier Session)

### 1. `83b1b7f` feat(materials): Move opening balance management to materials tab and sync with opening_balances
- ปรับปรุง UX การจัดการยอดยกมาไปไว้ที่แท็บจัดการพัสดุ (`matModal` + `openMaterialOpeningBalanceModal`)
- Sync ยอดยกมาลงตาราง `opening_balances` อัตโนมัติ

### 2. `555a6e4` feat(ui): lock material, shop, and user modals with static backdrop and shake animation
- กำหนดค่า `staticBackdrop: true` และ shake animation เมื่อคลิกพื้นหลัง Modal ป้องกันข้อมูลสูญหาย

---

## 5. สถานะการทดสอบและ Production ล่าสุด (Current Verified Status)

- **Test Suite Results (Vitest):**
  - Worker Tests: **177 passed** (11 test files)
  - Node Tests: **43 passed** (2 test files)
  - **รวมทั้งสิ้น: 220 passed (100% PASS)**
- **TypeScript Typecheck:** 0 errors
- **Git State:**
  - Branch: `main`

---

## 6. Suggested Skills สำหรับรอบถัดไป (Recommended Skills for Next Agent)

1. **`caveman` (lite)**: รักษารูปแบบการตอบที่กระชับ ตรงประเด็น ประหยัด token
2. **`rtk`**: ใช้เป็น prefix รันคำสั่งเชลล์บน Windows (เช่น `rtk git status`, `rtk rg`) เพื่อกรอง output
3. **`task-observer`**: ตรวจสอบ friction และบันทึกข้อสังเกตลง `skill-observations/`
4. **`graphify-windows` / `graft`**: สืบค้นสถาปัตยกรรมและจุดอ้างอิงโค้ดผ่าน Knowledge Graph
5. **`ponytail`**: ยึดหลัก Minimal Change, ไม่สร้าง Abstraction ฟุ่มเฟือย, แก้ไขตรงจุด Root Cause เท่านั้น
