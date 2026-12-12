import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const html = readFileSync(new URL('../../public/index.html', import.meta.url), 'utf8');

describe('public/index.html static checks', () => {
  for (const banned of [
    'google.script.run',
    'GAS_URL',
    'IN_GAS',
    'supply_token',
    'fileToPayload(',
    'apiExportInventoryReportSheet',
    'imageFile',
    'docFile',
    'attachFile',
    'num(',
  ]) {
    it(`does not contain ${banned}`, () => {
      expect(html.includes(banned)).toBe(false);
    });
  }

  it('ensures DOM query collections use $$ instead of $ before forEach', () => {
    // $ returns a single element via querySelector. Calling .forEach on $(...) throws TypeError.
    const invalidCalls = html.match(/(?<!\$)\$\('[^']+'\)\.(forEach|map|filter|reduce)/g) || [];
    expect(invalidCalls).toEqual([]);
  });

  it('validates JavaScript syntax in all inline script tags', () => {
    let idx = 0;
    let inlineCount = 0;
    while (true) {
      const start = html.indexOf('<script', idx);
      if (start === -1) break;
      const tagEnd = html.indexOf('>', start);
      const tagText = html.slice(start, tagEnd + 1);
      if (tagText.includes('src=')) {
        idx = tagEnd + 1;
        continue;
      }
      const closeStart = html.indexOf('</script>', tagEnd);
      const scriptContent = html.slice(tagEnd + 1, closeStart);
      expect(() => new Function(scriptContent)).not.toThrow();
      inlineCount++;
      idx = closeStart + 1;
    }
    expect(inlineCount).toBeGreaterThan(0);
  });

  it('uses the worker rpc endpoint and uploadFile', () => {
    expect(html).toContain("'/api/rpc/'");
    expect(html).toContain('uploadFile(');
    expect(html).toContain('exportInventoryXlsx(');
    expect(html).toContain('https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js');
    expect(html).toContain('apiStartUpload');
    expect(html).toContain('apiFinishUpload');
    expect(html).toContain('/chunk');
    expect(html).toContain('26214400');
    expect(html).toContain('5242880');
  });

  it('maps file extensions to allowlisted MIME types when file.type is empty', () => {
    expect(html).toContain('UPLOAD_EXT_MIME');
    expect(html).toContain('uploadMimeOf_(');
    for (const [ext, mime] of [
      ['doc', 'application/msword'],
      ['xls', 'application/vnd.ms-excel'],
      ['jpg', 'image/jpeg'],
      ['pdf', 'application/pdf'],
    ]) {
      expect(html).toContain(`${ext}:'${mime}'`);
    }
  });

  it('builds the stock card from dayOut, not stock movements', () => {
    expect(html).toContain('rep.dayOut');
    const start = html.indexOf('async function exportInventoryXlsx');
    const body = html.slice(start, html.indexOf('XLSX.writeFile', start));
    expect(body).not.toContain('apiGetStockMovements');
  });

  it('keeps the upload regexes correctly escaped', () => {
    expect(html).toContain(String.raw`/bytes=0-(\d+)/`);
    expect(html).toContain(String.raw`!/bytes=0-\d+/.test(rg)`);
    expect(html).toContain(String.raw`/\.([A-Za-z0-9]+)$/`);
  });

  it('declares favicon links and static assets exist', () => {
    expect(html).toContain('<link rel="icon" type="image/png" href="/favicon.png">');
    expect(html).toContain('<link rel="shortcut icon" href="/favicon.ico">');
    const ico = readFileSync(new URL('../../public/favicon.ico', import.meta.url));
    const png = readFileSync(new URL('../../public/favicon.png', import.meta.url));
    const sdu = readFileSync(new URL('../../public/sdu-logo.jpg', import.meta.url));
    expect(ico.length).toBeGreaterThan(0);
    expect(png.length).toBeGreaterThan(0);
    expect(sdu.length).toBeGreaterThan(0);
    expect(html).toContain('/sdu-logo.jpg');
    expect(html).not.toContain('https://www.dusit.ac.th/home/wp-content/uploads/2023/07/SDU.png');
  });

  it('configures staticBackdrop and clean state for materials modal with default minQty 5', () => {
    expect(html).toContain('staticBackdrop = true');
    expect(html).toContain('staticBackdrop: true');
    expect(html).toContain('@keyframes modal-shake');
    expect(html).toContain('animate-shake');
    expect(html).toContain('navigator.vibrate');
    expect(html).not.toContain('saveMatDraft_');
    expect(html).not.toContain('getMatDraft_');
    expect(html).not.toContain('btnClearDraft');
    expect(html).toContain('formVals.MinQty !== undefined && formVals.MinQty !== \'\' ? formVals.MinQty : 5');
    expect(html).toContain('id="locCombobox"');
    expect(html).toContain('id="locDropdown"');
    expect(html).toContain('id="btnToggleLoc"');
    expect(html).toContain('สนง.ศ.ลป.');
    expect(html).toContain('สนง.รร.สาธิต');
    expect(html).toContain("const btnGenCode = $('#btnGenCode');");
  });

  it('adds a purchase-order tab for admin and officer only, exporting A4 portrait Excel', () => {
    const menus = (name: string) => {
      const start = html.indexOf(`  ${name}: [`);
      return html.slice(start, html.indexOf('],', start));
    };
    expect(menus('admin')).toContain("id:'a-po'");
    expect(menus('officer')).toContain("id:'a-po'");
    expect(menus('guest')).not.toContain("id:'a-po'");
    expect(html).toContain("'a-po': viewPurchaseOrder");
    expect(html).toContain('async function exportPurchaseOrderXlsx');
    const fn = html.slice(html.indexOf('async function exportPurchaseOrderXlsx'));
    expect(fn.slice(0, fn.indexOf('VIEW : สต๊อกการ์ด'))).toContain('paperSize: 9');
    expect(fn.slice(0, fn.indexOf('VIEW : สต๊อกการ์ด'))).toContain("orientation: 'portrait'");
    expect(fn.slice(0, fn.indexOf('VIEW : สต๊อกการ์ด'))).toContain('fitToWidth: 1');
    // remembers only reusable fields, never items/qty/price
    expect(html).toContain("const PO_DRAFT_FIELDS = ['To', 'IssName', 'IssPos']");
    expect(html).toContain("'po_draft_'");
    expect(html).toContain('id="btnPoPullLow"');
    expect(html).toContain('openPoLowStockPicker');
    expect(html).toContain('btnLowToPo');
  });

  it('purchase-order helpers compute row amounts, totals and Thai date parts', () => {
    const thM = html.match(/const TH_M\s*=\s*\[[^\]]+\];/)![0];
    const start = html.indexOf('function poRowAmount');
    const end = html.indexOf('function poThaiLine');
    const api = new Function(`${thM}\n${html.slice(start, end)}\nreturn { poRowAmount, poTotal, poThaiParts };`)();
    expect(api.poRowAmount({ qty: '3', price: '10.5' })).toBe(31.5);
    expect(api.poRowAmount({ qty: '0', price: '10' })).toBe(0);
    expect(api.poRowAmount({ qty: '2', price: '' })).toBe(0);
    expect(api.poTotal([{ qty: '3', price: '0.1' }, { qty: '2', price: '19.99' }])).toBe(40.28);
    expect(api.poTotal([])).toBe(0);
    expect(api.poThaiParts('2026-10-16')).toEqual({ d: '16', m: 'ตุลาคม', y: '2569' });
    expect(api.poThaiParts('')).toEqual({ d: '', m: '', y: '' });
  });

  it('includes shop info, budget source, acquired date, and order qty fields in material modal', () => {
    expect(html).toContain('id="mShopName"');
    expect(html).toContain('id="mShopAddress"');
    expect(html).toContain('id="mShopPhone"');
    expect(html).toContain('id="mShopTaxId"');
    expect(html).toContain('id="mBudgetSource"');
    expect(html).toContain('id="mAcquiredDate"');
    expect(html).toContain('id="mOrderQty"');
    expect(html).toContain('งบประมาณแผ่นดิน');
    expect(html).toContain('เงินบริจาค');
    expect(html).toContain('อื่นๆ');
    expect(html).toContain('ยอดคงเหลือจะตั้งต้นเท่ากับจำนวนนี้ให้อัตโนมัติ');
    expect(html).toContain('stockInp.value = orderQtyInp.value');
  });

  it('displays OrderQty in materials table and grid view', () => {
    expect(html).toContain('<th class="px-3 py-3 text-center">จำนวนที่สั่งซื้อ</th>');
    expect(html).toContain('m.OrderQty ? nf(m.OrderQty) : \'-\'');
    expect(html).toContain('คงเหลือ / สั่งซื้อ');
  });

  it('moves opening balance management to materials tab and keeps inventory report column read-only', () => {
    expect(html).not.toContain('id="btnManageOB"');
    expect(html).toContain('id="mOpeningQty"');
    expect(html).toContain('<th class="px-3 py-3 text-center bg-amber-50/60 text-amber-900 font-bold">ยอดยกมา</th>');
    expect(html).toContain('data-ob-mat');
    expect(html).toContain('openMaterialOpeningBalanceModal');
  });

  it('includes LINE notification setting and test button', () => {
    expect(html).toContain('id="fLineToken"');
    expect(html).toContain('id="toggleLineToken"');
    expect(html).toContain('id="btnTestLine"');
    expect(html).toContain('apiTestLine');
  });

  it('includes fiscal year selector and export Excel button in viewAccount', () => {
    expect(html).toContain('function currentFiscalYear()');
    expect(html).toContain('const currentFY = currentFiscalYear();');
    expect(html).toContain('id="accFY"');
    expect(html).toContain('id="btnExportAccExcel"');
    expect(html).toContain('exportAccountXlsx(');
  });

  it('supports hiding the logo in printHeader for official reports without logo', () => {
    expect(html).toContain('function printHeader(title, hideLogo = false)');
    expect(html).toContain("printHeader('บัญชีพัสดุ (ทะเบียนคุมวัสดุ)', true)");
    expect(html).toContain("printHeader('ทะเบียนรายการพัสดุ', true)");
  });

  it('paginates stock card printout with sequential page numbers', () => {
    expect(html).toContain('const rowsPerPage = 24;');
    expect(html).toContain('แผ่นที่ ${page}');
    expect(html).toContain('page-break-after:always;');
  });

  it('includes exportMaterialsXlsx with A4 page setup, borders and gridlines', () => {
    expect(html).toContain('btnExportMatExcel');
    expect(html).toContain('exportMaterialsXlsx(currentMatList || r.data)');
    expect(html).toContain('async function exportMaterialsXlsx(rows)');
    expect(html).toContain('orientation: orientation,');
    expect(html).toContain('fitToWidth: 1,');
    expect(html).toContain('fitToHeight: 0,');
    expect(html).toContain('showGridLines: true');
    expect(html).toContain('addStyledSheet');
  });

  it('applies A4 page setup and gridlines to account and inventory exports', () => {
    expect(html).toContain("orientation: 'portrait'");
    expect(html).toContain("orientation: 'landscape'");
    expect(html).toContain('showGridLines: true');
    expect(html).toContain('const THIN_BORDER =');
  });
});

/** Runs the real upload helpers from the page against a mocked fetch/api. */
function loadUpload(fetchMock: (url: string, init: any) => Promise<Response>, apiMock: (fn: string, arg: any) => Promise<any>) {
  const from = html.indexOf('const UPLOAD_MAX_BYTES');
  const to = html.indexOf('async function uploadPicked_');
  const src = html.slice(from, to);
  const factory = new Function(
    'fetch', 'api', 'forceLogout_',
    `${src}; return { uploadFile, uploadMimeOf_, uploadNextFromRange_ };`,
  );
  return factory(fetchMock, apiMock, () => {}) as {
    uploadFile: (f: File, p: string, cb?: (n: number) => void) => Promise<{ url: string; driveFileId: string }>;
    uploadMimeOf_: (f: { type: string; name: string }) => string;
    uploadNextFromRange_: (r: string) => number;
  };
}
const okApi = async (fn: string) =>
  fn === 'apiStartUpload'
    ? { ok: true, uploadId: 'F1', uploadUrl: 'https://www.googleapis.com/u' }
    : { ok: true, url: 'https://drive.google.com/file/d/X/view', driveFileId: 'X' };

describe('upload helpers (executed from the page source)', () => {
  it('maps extensions and parses Range', () => {
    const u = loadUpload(async () => new Response(), okApi);
    expect(u.uploadMimeOf_({ type: '', name: 'a.DOC' })).toBe('application/msword');
    expect(u.uploadMimeOf_({ type: '', name: 'a.xls' })).toBe('application/vnd.ms-excel');
    expect(u.uploadMimeOf_({ type: '', name: 'a.exe' })).toBe('');
    expect(u.uploadMimeOf_({ type: 'application/x-foo', name: 'a.pdf' })).toBe('');
    expect(u.uploadMimeOf_({ type: 'image/png', name: 'a' })).toBe('image/png');
    expect(u.uploadNextFromRange_('bytes=0-5242879')).toBe(5242880);
    expect(u.uploadNextFromRange_('')).toBe(0);
  });

  it('308 with a readable Range continues from it; unreadable Range asks the proxy', async () => {
    const calls: string[] = [];
    const size = 5242880 + 100;
    const fetchMock = async (url: string, init: any) => {
      const cr = init.headers['Content-Range'];
      calls.push((url.includes('/chunk') ? 'POST ' : 'PUT ') + cr);
      if (url.includes('/chunk')) {
        return Response.json({ ok: true, range: 'bytes=0-5242879' });
      }
      if (cr.startsWith('bytes 0-')) return new Response(null, { status: 308 }); // no Range header readable
      return new Response('{"id":"X"}', { status: 200 });
    };
    const u = loadUpload(fetchMock, okApi);
    const file = new File([new Uint8Array(size)], 'a.pdf', { type: 'application/pdf' });
    const r = await u.uploadFile(file, 'material_file');
    expect(r.driveFileId).toBe('X');
    expect(calls).toEqual([
      `PUT bytes 0-5242879/${size}`,
      `POST bytes */${size}`,
      `PUT bytes 5242880-${size - 1}/${size}`,
    ]);
  });

  it('formats thaiDateTime correctly for audit log and stock movements', () => {
    expect(html).toContain('esc(thaiDateTime(x.CreatedAt))');
    expect(html).toContain('esc(thaiDateTime(m.CreatedAt))');
    const thM = html.match(/const TH_M\s*=\s*\[[^\]]+\];/)![0];
    const thMs = html.match(/const TH_MS\s*=\s*\[[^\]]+\];/)![0];
    const start = html.indexOf('function thaiDate(');
    const end = html.indexOf('function todayYMD(');
    const { thaiDateTime } = new Function(`${thM}\n${thMs}\n${html.slice(start, end)}\nreturn { thaiDateTime };`)();
    expect(thaiDateTime('2026-10-19 11:25:57')).toBe('19 ตุลาคม พ.ศ. 2569 เวลา 11:25:57 น.');
    expect(thaiDateTime('2026-10-20T09:58:34')).toBe('20 ตุลาคม พ.ศ. 2569 เวลา 09:58:34 น.');
    expect(thaiDateTime('2026-10-19 11:25:57.123Z')).toBe('19 ตุลาคม พ.ศ. 2569 เวลา 11:25:57 น.');
    expect(thaiDateTime('2026-10-19')).toBe('19 ตุลาคม พ.ศ. 2569');
    expect(thaiDateTime('')).toBe('-');
    expect(thaiDateTime(null)).toBe('-');
    expect(thaiDateTime('invalid-date')).toBe('invalid-date');
  });

  it('308 with Range bytes=0-N proceeds without querying the proxy', async () => {
    const calls: string[] = [];
    const size = 5242880 + 100;
    const fetchMock = async (url: string, init: any) => {
      const cr = init.headers['Content-Range'];
      calls.push(cr);
      return cr.startsWith('bytes 0-')
        ? new Response(null, { status: 308, headers: { Range: 'bytes=0-5242879' } })
        : new Response('{"id":"X"}', { status: 200 });
    };
    const u = loadUpload(fetchMock, okApi);
    await u.uploadFile(new File([new Uint8Array(size)], 'a.pdf', { type: 'application/pdf' }), 'material_file');
    expect(calls).toEqual([`bytes 0-5242879/${size}`, `bytes 5242880-${size - 1}/${size}`]);
  });

  it('implements requisition form draft auto-save (30 min) and restore on reload', () => {
    expect(html).toContain('req_form_draft_v1_');
    expect(html).toContain('const REQ_DRAFT_TTL_MS = 30 * 60 * 1000;');
    expect(html).toContain('function saveReqDraft(');
    expect(html).toContain('function loadReqDraft()');
    expect(html).toContain('function clearReqDraft()');
    expect(html).toContain('id="draftAlertContainer"');
    expect(html).toContain('id="btnClearReqDraft"');
    expect(html).toContain("sessionStorage.setItem('supply_last_view', view)");
    expect(html).toContain('saveSession_(S.user)');
  });

  it('groups materials by category and sorts alphabetically in requisition dropdown', () => {
    expect(html).toContain('function renderGroupedMaterialOptions');
    expect(html).toContain('<optgroup label=');
    expect(html).toContain("order = ['วัสดุสำนักงาน','วัสดุงานบ้านงานครัว','วัสดุงานช่าง','วัสดุการเกษตร','วัสดุคอมพิวเตอร์','วัสดุจราจร']");

    const fnMatch = html.match(/function renderGroupedMaterialOptions[\s\S]*?\n\}/);
    expect(fnMatch).not.toBeNull();
    const fn = new Function('esc', 'nf', `${fnMatch![0]}; return renderGroupedMaterialOptions;`)(
      (s: any) => String(s ?? ''),
      (n: any) => String(n ?? '0'),
    );

    const sampleMats = [
      { ID: '1', Code: '001-0002', Name: 'มีดคัตเตอร์', StockQty: 5, Category: 'วัสดุสำนักงาน', Unit: 'อัน' },
      { ID: '2', Code: '001-0001', Name: 'กรรไกร', StockQty: 10, Category: 'วัสดุสำนักงาน', Unit: 'เล่ม' },
      { ID: '3', Code: '001-0003', Name: 'ดินสอ (หมด)', StockQty: 0, Category: 'วัสดุสำนักงาน', Unit: 'แท่ง' },
      { ID: '4', Code: '002-0001', Name: 'ไขควง', StockQty: 3, Category: 'วัสดุงานช่าง', Unit: 'ตัว' },
    ];

    const out = fn(sampleMats, '', { onlyInStock: true });
    expect(out).not.toContain('ดินสอ (หมด)');
    expect(out).toContain('<optgroup label="วัสดุสำนักงาน">');
    expect(out).toContain('<optgroup label="วัสดุงานช่าง">');
    expect(out.indexOf('กรรไกร')).toBeLessThan(out.indexOf('มีดคัตเตอร์'));
  });

  it('filters materials by name or code with filterMats and wires a search input in addItemRow', () => {
    expect(html).toContain('function filterMats');
    expect(html).toContain('data-mq="${i}"');
    expect(html).toContain('ค้นหาพัสดุ (ชื่อหรือรหัส)');
    expect(html).toContain('renderGroupedMaterialOptions(filterMats(');
    // touch target >= 44px on the search input
    expect(html).toMatch(/data-mq="\$\{i\}"[^>]*min-h-\[44px\]/);

    const fnMatch = html.match(/function filterMats[\s\S]*?\n\}/);
    expect(fnMatch).not.toBeNull();
    const filterMats = new Function(`${fnMatch![0]}; return filterMats;`)();

    const sampleMats = [
      { ID: '1', Code: '001-0001', Name: 'กระดาษ A4 แพ็ค', StockQty: 10, Unit: 'แพ็ค' },
      { ID: '2', Code: '001-0002', Name: 'กรรไกร', StockQty: 5, Unit: 'เล่ม' },
      { ID: '3', Code: '002-0001', Name: 'ปากกา', StockQty: 3, Unit: 'ด้าม' },
    ];

    // mixed-case name match
    expect(filterMats(sampleMats, 'a4').map((m: any) => m.ID)).toEqual(['1']);
    // code match
    expect(filterMats(sampleMats, '002-0001').map((m: any) => m.ID)).toEqual(['3']);
    // no match
    expect(filterMats(sampleMats, 'ไม่มีจริง')).toEqual([]);
    // empty / whitespace query returns the full list
    expect(filterMats(sampleMats, '')).toBe(sampleMats);
    expect(filterMats(sampleMats, '   ').length).toBe(3);
    // null safety
    expect(filterMats(null, 'a')).toEqual([]);
  });

  it('adds a material search filter to the edit request modal rows', () => {
    expect(html).toContain('edit-mat-search');
    expect(html).toContain('renderGroupedMaterialOptions(filterMats(activeMats');
    // keep the previously selected material (out-of-stock included) while filtering
    expect(html).toContain("renderGroupedMaterialOptions(filterMats(activeMats, query), selectedId, { onlyInStock: false, includeCodeInLabel: true, selectedCode }");
    // touch target >= 44px on the edit-modal search input
    expect(html).toMatch(/edit-mat-search[^>]*min-h-\[44px\]/);
    // search input only for editable (not approved) rows
    expect(html).toMatch(/\$\{isApproved \? '' : `<input[^`]*edit-mat-search/);
  });

  it('clears qty and max when the material filter resets the selection in addItemRow', () => {
    const mqBlock = html.match(/mq\.addEventListener\('input'[\s\S]*?\n  \}\);/);
    expect(mqBlock).not.toBeNull();
    expect(mqBlock![0]).toContain('data-qty="${i}"]');
    expect(mqBlock![0]).toContain(".value = ''");
    expect(mqBlock![0]).toContain(".max = ''");
  });

  it('defines personnel lookup helpers at top level so submitRequestInner can call doLookupPersonnel_', () => {
    expect(html).toMatch(/^async function doLookupPersonnel_\(/m);
    expect(html).toMatch(/^function applyPersonnelToReqForm_\(/m);
    expect(html).toMatch(/^function doClearPersonnel_\(/m);
  });

  it('always hides loader on submitRequest error and during personnel lookup', () => {
    const submitMatch = html.match(/async function submitRequest\(e\)[\s\S]*?\n\}/);
    expect(submitMatch).not.toBeNull();
    expect(submitMatch![0]).toContain('catch(err){ hideLoader(); alertErr(');

    const innerMatch = html.match(/async function submitRequestInner\(e\)[\s\S]*?if\(!ok\)/);
    expect(innerMatch).not.toBeNull();
    expect(innerMatch![0]).toContain('finally{ hideLoader(); }');
  });

  it('aborts slow RPC requests in api() with AbortController and clears timer in finally', () => {
    const apiMatch = html.match(/async function api\(fn, \.\.\.args\)[\s\S]*?\n\}/);
    expect(apiMatch).not.toBeNull();
    expect(apiMatch![0]).toContain('new AbortController()');
    expect(apiMatch![0]).toContain('signal: ctrl.signal');
    expect(apiMatch![0]).toContain('clearTimeout(timer)');
    expect(apiMatch![0]).toContain("e.name === 'AbortError'");
  });

  it('gives write RPCs a longer timeout than reads so a slow commit is not reported as failed and resubmitted', () => {
    const apiMatch = html.match(/async function api\(fn, \.\.\.args\)[\s\S]*?\n\}/);
    expect(apiMatch).not.toBeNull();
    const body = apiMatch![0];
    expect(body).toContain('const isReadOnly = /^api(Get|Track|Lookup|Login)/.test(fn);');
    expect(body).toContain('isReadOnly ? 30000 : 120000');
    expect(body).toContain("code:'TIMEOUT'");
    expect(body).toContain("code:'NETWORK'");
  });

  it('does not offer personnel registration when lookup fails on network/timeout', () => {
    const m = html.match(/async function doLookupPersonnel_\([\s\S]*?\n\}/);
    expect(m).not.toBeNull();
    const body = m![0];
    const netIdx = body.indexOf("res.code === 'NETWORK' || res.code === 'TIMEOUT'");
    const regIdx = body.indexOf('btnQuickRegisterPersonnel');
    expect(netIdx).toBeGreaterThan(-1);
    expect(netIdx).toBeLessThan(regIdx);
  });

  it('scopes addItemRow inputs/spans by tag within rowEl to prevent <option data-stock> collision and clears unit on reset', () => {
    const addRowMatch = html.match(/function addItemRow\(selectedId = ''\)[\s\S]*?\n\}/);
    expect(addRowMatch).not.toBeNull();
    const body = addRowMatch![0];
    expect(body).toContain("const rowEl = $('#itemRows').lastElementChild;");
    expect(body).toContain('rowEl.querySelector(`input[data-code="${i}"]`)');
    expect(body).toContain('rowEl.querySelector(`input[data-stock="${i}"]`)');
    expect(body).toContain('rowEl.querySelector(`span[data-unit="${i}"]`)');
    expect(body).not.toContain('$(`[data-stock="${i}"]`)');
    expect(body).not.toContain('$(`[data-code="${i}"]`)');
    expect(body).not.toContain('$(`[data-unit="${i}"]`)');

    const mqBlock = body.match(/mq\.addEventListener\('input'[\s\S]*?\n  \}\);/);
    expect(mqBlock).not.toBeNull();
    expect(mqBlock![0]).toContain('syncRowDisplay()');
  });

  it('persists the idempotency key to the draft before calling apiCreateRequest and rotates it on success', () => {
    const m = html.match(/async function submitRequestInner\(e\)[\s\S]*?\n\}/);
    expect(m).not.toBeNull();
    const body = m![0];
    const saveIdx = body.indexOf('saveReqDraft(true);');
    const callIdx = body.indexOf("api('apiCreateRequest'");
    expect(saveIdx).toBeGreaterThan(-1);
    expect(saveIdx).toBeLessThan(callIdx);
    expect(body).toContain('IdempotencyKey: S.reqIdemKey');
    expect(body).toContain("res.code === 'IDEMPOTENCY_MISMATCH'");
    expect(body).toMatch(/clearReqDraft\(\);\s*S\.reqIdemKey = newIdemKey_\(\);/);
    expect(html).toContain("IdempotencyKey: S.reqIdemKey || ''");
    expect(html).toContain('if(d.IdempotencyKey) S.reqIdemKey = d.IdempotencyKey;');
    expect(html).toContain('}], { IdempotencyKey: buyIdemKey });');
  });
  it('audit log matches actors by Username only so a guest typing a staff full name gets the requester badge', () => {
    const m = html.match(/const findUser = \(actor\)=>\{[\s\S]*?\n  \};/);
    expect(m).not.toBeNull();
    expect(m![0]).toContain("String(u.Username||'').toLowerCase() === a");
    expect(m![0]).not.toContain('u.FullName');
  });

  it('provides title prefix selector helpers with Thai official spacing, longest-match splitting, and all 4 target forms', () => {
    for (const id of ['id="rPrefix"', 'id="pPrefix"', 'id="regPrefix"', 'id="editReqPrefix"']) {
      expect(html).toContain(id);
    }
    expect(html).not.toContain('stripNamePrefix_');
    expect(html).not.toContain('bindNamePrefixHint_');

    // Extract pure prefix helper functions and evaluate them
    const start = html.indexOf('const NAME_PREFIX_OPTIONS =');
    const end = html.indexOf('function renderPrefixOptions_');
    expect(start).toBeGreaterThan(-1);
    expect(end).toBeGreaterThan(start);
    const fnSrc = html.slice(start, end);
    const helpers = new Function(`${fnSrc}; return { splitNamePrefix_, formatFullNameWithPrefix_, normalizeNamePrefix_ };`)();

    expect(helpers.splitNamePrefix_('ผศ.ดร.สมชาย ใจดี')).toMatchObject({
      hasPrefix: true,
      prefix: 'ผศ.ดร.',
      cleaned: 'สมชาย ใจดี',
      isStandard: true,
    });
    expect(helpers.splitNamePrefix_('น.ส.สมหญิง ใจดี')).toMatchObject({
      hasPrefix: true,
      prefix: 'นางสาว',
      cleaned: 'สมหญิง ใจดี',
      isStandard: true,
    });
    expect(helpers.splitNamePrefix_('ว่าที่ ร.ต.หญิง สมหญิง ใจดี')).toMatchObject({
      hasPrefix: true,
      prefix: 'ว่าที่ ร.ต.หญิง',
      cleaned: 'สมหญิง ใจดี',
      isStandard: false,
    });
    expect(helpers.splitNamePrefix_('คุณากร ใจดี')).toMatchObject({ hasPrefix: false, cleaned: 'คุณากร ใจดี' });
    expect(helpers.splitNamePrefix_('อรุณ ใจดี')).toMatchObject({ hasPrefix: false, cleaned: 'อรุณ ใจดี' });

    expect(helpers.formatFullNameWithPrefix_('นาย', 'สมรักษ์ คำดี')).toBe('นายสมรักษ์ คำดี');
    expect(helpers.formatFullNameWithPrefix_('ผศ.ดร.', 'สมชาย ใจดี')).toBe('ผศ.ดร.สมชาย ใจดี');
    expect(helpers.formatFullNameWithPrefix_('ว่าที่ ร.ต.', 'สมชาย ใจดี')).toBe('ว่าที่ ร.ต. สมชาย ใจดี');
    expect(helpers.formatFullNameWithPrefix_('นาย', 'นายสมรักษ์ คำดี')).toBe('นายสมรักษ์ คำดี');
  });

  it('paginates personnel list at 10 per page with desktop table and mobile card layout', () => {
    const viewStart = html.indexOf('async function viewPersonnel(){');
    const renderStart = html.indexOf('function renderPersonnelTable_(', viewStart);
    const bindStart = html.indexOf('function bindPersonnelRowEvents_(', renderStart);
    expect(viewStart).toBeGreaterThan(-1);
    expect(renderStart).toBeGreaterThan(viewStart);
    expect(bindStart).toBeGreaterThan(renderStart);

    const viewBody = html.slice(viewStart, renderStart);
    expect(viewBody).toContain('S.personnelPageSize = S.personnelPageSize || 10;');
    expect(viewBody).toContain('paginateList(filtered, S.personnelPage, S.personnelPageSize)');
    expect(viewBody).toContain("renderPaginationHeader({ key: 'personnel'");
    expect(viewBody).toContain("renderPaginationBar({ key: 'personnel'");

    const renderBody = html.slice(renderStart, bindStart);
    expect(renderBody).toContain('startIdx + idx + 1');
    expect(renderBody).toContain('hidden sm:block');
    expect(renderBody).toContain('sm:hidden');
    expect(renderBody).toContain('min-h-[44px]');

    const pgStart = html.indexOf('function paginateList(');
    const pgEnd = html.indexOf('function renderPaginationHeader(');
    expect(pgStart).toBeGreaterThan(-1);
    expect(pgEnd).toBeGreaterThan(pgStart);
    const paginateList = new Function(`${html.slice(pgStart, pgEnd)}; return paginateList;`)();

    const eleven = Array.from({ length: 11 }, (_, i) => ({ Code: String(1000 + i + 1) }));
    const p1 = paginateList(eleven, 1, 10);
    expect(p1).toMatchObject({ totalItems: 11, totalPages: 2, page: 1, startIdx: 0, endIdx: 10 });
    expect(p1.pageItems).toHaveLength(10);

    const p2 = paginateList(eleven, 2, 10);
    expect(p2).toMatchObject({ totalItems: 11, totalPages: 2, page: 2, startIdx: 10, endIdx: 11 });
    expect(p2.pageItems).toEqual([{ Code: '1011' }]);

    const clamped = paginateList(eleven.slice(0, 10), 2, 10);
    expect(clamped).toMatchObject({ totalItems: 10, totalPages: 1, page: 1, startIdx: 0, endIdx: 10 });
  });
});
