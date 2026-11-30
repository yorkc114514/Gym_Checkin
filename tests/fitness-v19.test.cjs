const assert = require('node:assert/strict'), // 宣告不可重新指定的 assert，供簽到網站共用流程使用
  fs = require('node:fs'), // 更新 fs，保存本步處理結果
  path = require('node:path'); // 更新 path，保存本步處理結果
const { chromium } = require( // 續接 簽到網站共用流程 的運算、回呼或參數：const { chromium } = require(
  process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES // 續接 簽到網站共用流程 的運算、回呼或參數：process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES
    ? process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES + '/playwright' // 續接 簽到網站共用流程 的運算、回呼或參數：? process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES + '/playwright'
    : 'playwright', // 續接 簽到網站共用流程 的運算、回呼或參數：: 'playwright',
); // 結束 簽到網站共用流程 的目前區塊、參數或資料結構
const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:8765', // 宣告不可重新指定的 base，供簽到網站共用流程使用
  out = process.env.TEST_ARTIFACT_DIR || '/tmp'; // 更新 out，保存本步處理結果
const uid = '11111111-1111-4111-8111-111111111111', // 宣告不可重新指定的 uid，供簽到網站共用流程使用
  other = '22222222-2222-4222-8222-222222222222'; // 更新 other，保存本步處理結果
// Reuse the v17 test-only SDK. No calls to production Supabase.
const sdk = Function( // 宣告不可重新指定的 sdk，供簽到網站共用流程使用
  'uid', // 提供 'uid', 文字、路徑或資料欄位值
  'other', // 提供 'other', 文字、路徑或資料欄位值
  'return `' + // 提供 'return `' + 文字、路徑或資料欄位值
    fs // 續接 簽到網站共用流程 的運算、回呼或參數：fs
      .readFileSync(path.join(__dirname, 'footprints.test.cjs'), 'utf8') // 呼叫 .readFileSync()，處理 簽到網站共用流程 的 readFileSync 邏輯
      .match(/const sdk=`([\s\S]*?)`;/)[1] + // 呼叫 .match()，處理 簽到網站共用流程 的 match 邏輯
    '`;', // 提供 '`;', 文字、路徑或資料欄位值
)(uid, other); // 續接 簽到網站共用流程 的運算、回呼或參數：)(uid, other);
(async () => { // 續接 事件回呼() 的運算、回呼或參數：(async () => {
  const browser = await chromium.launch({ // 宣告不可重新指定的 browser，供事件回呼()使用
    headless: true, // 設定 headless 欄位的值或型別
    executablePath: process.env.CHROMIUM_PATH, // 設定 executablePath 欄位的值或型別
    args: ['--no-sandbox'], // 設定 args 欄位的值或型別
  }); // 結束 事件回呼() 的目前區塊、參數或資料結構
  const context = await browser.newContext({ // 宣告不可重新指定的 context，供事件回呼()使用
    viewport: { width: 390, height: 844 }, // 設定 viewport 欄位的值或型別
    locale: 'zh-TW', // 設定 locale 欄位的值或型別
    timezoneId: 'Asia/Taipei', // 設定 timezoneId 欄位的值或型別
  }); // 結束 事件回呼() 的目前區塊、參數或資料結構
  const errors = [], // 宣告不可重新指定的 errors，供事件回呼()使用
    external = []; // 更新 external，保存本步處理結果
  await context.route('**/*', (r) => { // 等待非同步操作完成後，才繼續同一流程
    const u = r.request().url(); // 宣告不可重新指定的 u，供事件回呼()使用
    if (u.includes('cdn.jsdelivr.net/npm/@supabase/supabase-js@2')) // 檢查 (u.includes('cdn.jsdelivr.net/npm/@supabase/supabase-js@2'))；成立時才執行此分支
      return r.fulfill({ contentType: 'text/javascript', body: sdk }); // 回傳 r.fulfill({ contentType: 'text/javascript', body: sdk })，交給 事件回呼() 的呼叫端
    if (u.startsWith(base + '/')) return r.continue(); // 檢查 (u.startsWith(base + '/')) return r.continue();；成立時才執行此分支
    external.push(u); // 呼叫 external.push()，處理 簽到網站共用流程 的 push 邏輯
    return r.abort(); // 回傳 r.abort()，交給 事件回呼() 的呼叫端
  }); // 結束 事件回呼() 的目前區塊、參數或資料結構
  const page = await context.newPage(); // 宣告不可重新指定的 page，供事件回呼()使用
  page.on('pageerror', (e) => errors.push(e.message)); // 呼叫 page.on()，處理 簽到網站共用流程 的 on 邏輯
  page.on('dialog', (d) => d.accept()); // 呼叫 page.on()，處理 簽到網站共用流程 的 on 邏輯
  await page.goto(base + '/progress.html'); // 等待非同步操作完成後，才繼續同一流程
  await page.waitForFunction(() => !document.querySelector('#progress-refresh').disabled); // 依元素 ID 或 CSS 選擇器取得頁面控制項
  const expected = await page.evaluate(async () => { // 宣告不可重新指定的 expected，供事件回呼()使用
    const records = Array.from({ length: 12 }, (_, i) => ({ // 選取 Supabase 的 指定 資料表，後續串接查詢或寫入
      id: 'training-' + String(i).padStart(3, '0'), // 設定 id 欄位的值或型別
      date: '2026-09-' + String(i + 19).padStart(2, '0'), // 設定 查詢日期 欄位的值或型別
      exercise: '臥推', // 設定 exercise 欄位的值或型別
      weight: 20 + i, // 設定 weight 欄位的值或型別
      reps: 10, // 設定 reps 欄位的值或型別
      sets: 3, // 設定 sets 欄位的值或型別
      note: '', // 設定 note 欄位的值或型別
      createdAt: 1, // 設定 createdAt 欄位的值或型別
      updatedAt: 1, // 設定 updatedAt 欄位的值或型別
    })); // 結束 事件回呼() 的目前區塊、參數或資料結構
    records.push({ ...records[11], id: 'training-extra', weight: 35, reps: 8, sets: 2 }); // 呼叫 records.push()，處理 簽到網站共用流程 的 push 邏輯
    records.push({ ...records[0], id: 'training-other', exercise: '深蹲', weight: 100 }); // 呼叫 records.push()，處理 簽到網站共用流程 的 push 邏輯
    await TrainingStore.merge(records); // 等待非同步操作完成後，才繼續同一流程
    return { // 回傳 {，交給 事件回呼() 的呼叫端
      volume: FitnessMetrics.round(records.reduce((s, r) => s + r.weight * r.reps * r.sets, 0)), // 設定 volume 欄位的值或型別
      lastVolume: 31 * 30 + 35 * 16, // 設定 lastVolume 欄位的值或型別
      sets: records.reduce((s, r) => s + r.sets, 0), // 設定 sets 欄位的值或型別
    }; // 結束 事件回呼() 的目前區塊、參數或資料結構
  }); // 結束 事件回呼() 的目前區塊、參數或資料結構
  await page.click('#progress-refresh'); // 等待非同步操作完成後，才繼續同一流程
  await page.waitForFunction(() => // 等待非同步操作完成後，才繼續同一流程
    document.querySelector('#progress-count').textContent.includes('訓練日'), // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
  ); // 結束 事件回呼() 的目前區塊、參數或資料結構
  await page.selectOption('#progress-exercise', '臥推'); // 等待非同步操作完成後，才繼續同一流程
  assert.equal(await page.locator('#max-chart circle').count(), 10); // 測試斷言：檢查 assert.equal(await page.locator('#max-chart circle').count(), 10); 所要求的行為
  assert.equal(await page.locator('#volume-chart circle').count(), 10); // 測試斷言：檢查 assert.equal(await page.locator('#volume-chart circle').count(), 10); 所要求的行為
  assert.match( // 測試斷言：檢查 assert.match( 所要求的行為
    await page.locator('#max-chart svg g').last().getAttribute('aria-label'), // 等待非同步操作完成後，才繼續同一流程
    /2026-09-30：35 kg/, // 續接 事件回呼() 的運算、回呼或參數：/2026-09-30：35 kg/,
  ); // 結束 事件回呼() 的目前區塊、參數或資料結構
  assert.match( // 測試斷言：檢查 assert.match( 所要求的行為
    await page.locator('#volume-chart svg g').last().getAttribute('aria-label'), // 等待非同步操作完成後，才繼續同一流程
    new RegExp(expected.lastVolume.toLocaleString('zh-TW') + ' kg'), // 續接 事件回呼() 的運算、回呼或參數：new RegExp(expected.lastVolume.toLocaleString('zh-TW') + ' kg'),
  ); // 結束 事件回呼() 的目前區塊、參數或資料結構
  await page.screenshot({ path: path.join(out, 'v19-progress-mobile.png'), fullPage: true }); // 等待非同步操作完成後，才繼續同一流程
  // Weight CRUD, one-per-day, date range, newest-first, local persistence and backup.
  await page.goto(base + '/bodyweight.html'); // 等待非同步操作完成後，才繼續同一流程
  await page.waitForFunction(() => !document.querySelector('#weight-fields').disabled); // 依元素 ID 或 CSS 選擇器取得頁面控制項
  const a = await page.inputValue('#weight-start'), // 宣告不可重新指定的 a，供事件回呼()使用
    b = await page.inputValue('#weight-end'); // 更新 b，保存本步處理結果
  assert.equal((Date.parse(b) - Date.parse(a)) / 86400000, 6); // 測試斷言：檢查 assert.equal((Date.parse(b) - Date.parse(a)) / 86400000, 6); 所要求的行為
  async function save(date, kg) { // 定義 save()：處理 簽到網站共用流程 的 save 邏輯
    await page.fill('#weight-date', date); // 等待非同步操作完成後，才繼續同一流程
    await page.fill('#weight-kg', String(kg)); // 等待非同步操作完成後，才繼續同一流程
    await page.click('#weight-save'); // 等待非同步操作完成後，才繼續同一流程
    await page.waitForFunction(() => !document.querySelector('#weight-fields').disabled); // 依元素 ID 或 CSS 選擇器取得頁面控制項
  } // 結束 save() 的目前區塊、參數或資料結構
  await save('2026-09-01', 80); // 等待非同步操作完成後，才繼續同一流程
  await save('2026-09-30', 78.5); // 等待非同步操作完成後，才繼續同一流程
  await save(b, 78.2); // 等待非同步操作完成後，才繼續同一流程
  await save(b, 78.3); // 等待非同步操作完成後，才繼續同一流程
  assert.equal(await page.locator('.weight-row').count(), 3); // 測試斷言：檢查 assert.equal(await page.locator('.weight-row').count(), 3); 所要求的行為
  assert.match(await page.locator('.weight-row').first().innerText(), /78.3 kg/); // 測試斷言：檢查 assert.match(await page.locator('.weight-row').first().innerText(), /78.3 kg/); 所要求的行為
  await page.reload(); // 等待非同步操作完成後，才繼續同一流程
  await page.waitForSelector('.weight-row'); // 等待非同步操作完成後，才繼續同一流程
  assert.equal(await page.locator('.weight-row').count(), 3); // 測試斷言：檢查 assert.equal(await page.locator('.weight-row').count(), 3); 所要求的行為
  await page.fill('#weight-start', '2026-09-01'); // 等待非同步操作完成後，才繼續同一流程
  await page.fill('#weight-end', '2026-09-30'); // 等待非同步操作完成後，才繼續同一流程
  assert.equal(await page.locator('#weight-chart circle').count(), 2); // 測試斷言：檢查 assert.equal(await page.locator('#weight-chart circle').count(), 2); 所要求的行為
  await page.fill('#weight-start', '2026-10-01'); // 等待非同步操作完成後，才繼續同一流程
  assert.match(await page.locator('#weight-chart').innerText(), /開始日不可晚於/); // 測試斷言：檢查 assert.match(await page.locator('#weight-chart').innerText(), /開始日不可晚於/); 所要求的行為
  await page.fill('#weight-start', '2026-09-01'); // 等待非同步操作完成後，才繼續同一流程
  await page.locator('.weight-row').first().getByRole('button', { name: '修改' }).click(); // 等待非同步操作完成後，才繼續同一流程
  assert(await page.locator('#weight-date').isDisabled()); // 測試斷言：檢查 assert(await page.locator('#weight-date').isDisabled()); 所要求的行為
  await page.fill('#weight-kg', '78.4'); // 等待非同步操作完成後，才繼續同一流程
  await page.click('#weight-save'); // 等待非同步操作完成後，才繼續同一流程
  await page.waitForFunction(() => !document.querySelector('#weight-fields').disabled); // 依元素 ID 或 CSS 選擇器取得頁面控制項
  await page.evaluate(() => scrollTo(0, 0)); // 等待非同步操作完成後，才繼續同一流程
  await page.screenshot({ path: path.join(out, 'v19-bodyweight-mobile.png'), fullPage: true }); // 等待非同步操作完成後，才繼續同一流程
  await page.locator('details').last().locator('summary').click(); // 等待非同步操作完成後，才繼續同一流程
  const downloading = page.waitForEvent('download'); // 宣告不可重新指定的 downloading，供事件回呼()使用
  await page.click('#weight-export'); // 等待非同步操作完成後，才繼續同一流程
  const weightBackup = JSON.parse(fs.readFileSync(await (await downloading).path(), 'utf8')); // 解析 JSON 文字為資料物件；格式錯誤會進入例外處理
  assert.equal(weightBackup.records.length, 3); // 測試斷言：檢查 assert.equal(weightBackup.records.length, 3); 所要求的行為
  await page.setInputFiles('#weight-file', { // 等待非同步操作完成後，才繼續同一流程
    name: 'backup.json', // 設定 name 欄位的值或型別
    mimeType: 'application/json', // 設定 mimeType 欄位的值或型別
    buffer: Buffer.from(JSON.stringify(weightBackup)), // 把資料轉成 JSON 字串以傳送或保存
  }); // 結束 事件回呼() 的目前區塊、參數或資料結構
  await page.waitForFunction(() => // 等待非同步操作完成後，才繼續同一流程
    document.querySelector('#message').textContent.includes('略過 3'), // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
  ); // 結束 事件回呼() 的目前區塊、參數或資料結構
  const bad = structuredClone(weightBackup); // 宣告不可重新指定的 bad，供事件回呼()使用
  bad.records[0].kg = -1; // 續接 事件回呼() 的運算、回呼或參數：bad.records[0].kg = -1;
  await page.setInputFiles('#weight-file', { // 等待非同步操作完成後，才繼續同一流程
    name: 'bad.json', // 設定 name 欄位的值或型別
    mimeType: 'application/json', // 設定 mimeType 欄位的值或型別
    buffer: Buffer.from(JSON.stringify(bad)), // 把資料轉成 JSON 字串以傳送或保存
  }); // 結束 事件回呼() 的目前區塊、參數或資料結構
  await page.waitForFunction(() => // 等待非同步操作完成後，才繼續同一流程
    document.querySelector('#message').textContent.includes('匯入失敗'), // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
  ); // 結束 事件回呼() 的目前區塊、參數或資料結構
  assert.equal(await page.evaluate(async () => (await FitnessStore.weights()).length), 3); // 測試斷言：檢查 assert.equal(await page.evaluate(async () => (await FitnessStore.weights()).length), 3); 所要求的行為
  const conflict = await page.evaluate(async () => { // 宣告不可重新指定的 conflict，供事件回呼()使用
    const old = (await FitnessStore.weights())[0]; // 宣告不可重新指定的 old，供事件回呼()使用
    await FitnessStore.saveWeight({ ...old, updatedAt: old.updatedAt + 1 }, old.updatedAt); // 等待非同步操作完成後，才繼續同一流程
    try { // 開始可捕捉例外的操作範圍
      await FitnessStore.saveWeight( // 等待非同步操作完成後，才繼續同一流程
        { ...old, kg: 90, updatedAt: old.updatedAt + 2 }, // 續接 事件回呼() 的運算、回呼或參數：{ ...old, kg: 90, updatedAt: old.updatedAt + 2 },
        old.updatedAt, // 續接 事件回呼() 的運算、回呼或參數：old.updatedAt,
      ); // 結束 事件回呼() 的目前區塊、參數或資料結構
      return false; // 回傳 false，交給 事件回呼() 的呼叫端
    } catch { // 捕捉上方操作的錯誤，進入失敗處理
      return true; // 回傳 true，交給 事件回呼() 的呼叫端
    } // 結束 事件回呼() 的目前區塊、參數或資料結構
  }); // 結束 事件回呼() 的目前區塊、參數或資料結構
  assert(conflict); // 測試斷言：檢查 assert(conflict); 所要求的行為
  // Failed attendance cannot grant a card. Successful attendance grants September exactly once.
  await page.goto(base + '/index.html?presence_token=abcdefghijklmnop123456'); // 等待非同步操作完成後，才繼續同一流程
  await page.waitForFunction(() => !document.querySelector('#refresh-button').disabled); // 依元素 ID 或 CSS 選擇器取得頁面控制項
  await page.evaluate(() => { // 等待非同步操作完成後，才繼續同一流程
    localStorage.setItem('__test_now', '2026-10-05T01:00:00Z'); // 存取瀏覽器本機或分頁暫存，保存目前裝置的資料或登入返回位置
    localStorage.setItem('__test_rpc_error', 'gym_check_in_with_presence'); // 存取瀏覽器本機或分頁暫存，保存目前裝置的資料或登入返回位置
  }); // 結束 事件回呼() 的目前區塊、參數或資料結構
  await page.click('#check-in-button'); // 等待非同步操作完成後，才繼續同一流程
  await page.waitForFunction(() => // 等待非同步操作完成後，才繼續同一流程
    document.querySelector('#message').textContent.includes('簽到失敗'), // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
  ); // 結束 事件回呼() 的目前區塊、參數或資料結構
  assert.equal(await page.evaluate(async (id) => (await FitnessStore.cards(id)).length, uid), 0); // 測試斷言：檢查 assert.equal(await page.evaluate(async (id) => (await FitnessStore.cards(id)).length, uid), 0); 所要求的行為
  await page.evaluate(() => localStorage.removeItem('__test_rpc_error')); // 存取瀏覽器本機或分頁暫存，保存目前裝置的資料或登入返回位置
  await page.click('#check-in-button'); // 等待非同步操作完成後，才繼續同一流程
  await page.waitForSelector('.monthly-notice a'); // 等待非同步操作完成後，才繼續同一流程
  assert.match(await page.locator('.monthly-notice').innerText(), /2026-09 月度成果卡已收藏/); // 測試斷言：檢查 assert.match(await page.locator('.monthly-notice').innerText(), /2026-09 月度成果卡已收藏/); 所要求的行為
  const card = await page.evaluate(async (id) => (await FitnessStore.cards(id))[0], uid); // 宣告不可重新指定的 card，供事件回呼()使用
  assert.equal(card.month, '2026-09'); // 測試斷言：檢查 assert.equal(card.month, '2026-09'); 所要求的行為
  assert.equal(card.summary.volume, expected.volume); // 測試斷言：檢查 assert.equal(card.summary.volume, expected.volume); 所要求的行為
  assert.equal(card.summary.sets, expected.sets); // 測試斷言：檢查 assert.equal(card.summary.sets, expected.sets); 所要求的行為
  assert.equal(card.summary.weightChange, -1.5); // 測試斷言：檢查 assert.equal(card.summary.weightChange, -1.5); 所要求的行為
  assert.equal(card.summary.trainingDays, 12); // 測試斷言：檢查 assert.equal(card.summary.trainingDays, 12); 所要求的行為
  await page.evaluate(async () => { // 等待非同步操作完成後，才繼續同一流程
    const old = (await FitnessStore.weights()).find((r) => r.date === '2026-09-30'); // 宣告不可重新指定的 old，供事件回呼()使用
    await FitnessStore.saveWeight({ ...old, kg: 77, updatedAt: old.updatedAt + 1 }, old.updatedAt); // 等待非同步操作完成後，才繼續同一流程
  }); // 結束 事件回呼() 的目前區塊、參數或資料結構
  const repeat = await page.evaluate(async (id) => { // 宣告不可重新指定的 repeat，供事件回呼()使用
    const app = { session: { user: { id } }, profile: { display_name: '測試使用者' } }, // 宣告不可重新指定的 app，供事件回呼()使用
      payload = JSON.parse(localStorage.getItem('__test_sessions'))[0]; // 解析 JSON 文字為資料物件；格式錯誤會進入例外處理
    return MonthlyCards.ensure(app, payload); // 回傳 MonthlyCards.ensure(app, payload)，交給 事件回呼() 的呼叫端
  }, uid); // 續接 事件回呼() 的運算、回呼或參數：}, uid);
  assert.equal(repeat.created, false); // 測試斷言：檢查 assert.equal(repeat.created, false); 所要求的行為
  assert.equal(repeat.card.summary.weightChange, -1.5); // 測試斷言：檢查 assert.equal(repeat.card.summary.weightChange, -1.5); 所要求的行為
  await page.goto(base + '/monthly.html?month=2026-09'); // 等待非同步操作完成後，才繼續同一流程
  await page.waitForSelector('.monthly-art'); // 等待非同步操作完成後，才繼續同一流程
  await page.screenshot({ path: path.join(out, 'v19-monthly-mobile.png'), fullPage: true }); // 等待非同步操作完成後，才繼續同一流程
  const pngPromise = page.waitForEvent('download'); // 宣告不可重新指定的 pngPromise，供事件回呼()使用
  await page.getByRole('button', { name: '下載成果卡 PNG' }).click(); // 等待非同步操作完成後，才繼續同一流程
  const png = await pngPromise; // 宣告不可重新指定的 png，供事件回呼()使用
  fs.copyFileSync(await png.path(), path.join(out, 'v19-monthly-sample.png')); // 呼叫 fs.copyFileSync()，處理 簽到網站共用流程 的 copyFileSync 邏輯
  const bytes = fs.readFileSync(await png.path()); // 宣告不可重新指定的 bytes，供事件回呼()使用
  assert.equal(bytes.readUInt32BE(16), 1080); // 測試斷言：檢查 assert.equal(bytes.readUInt32BE(16), 1080); 所要求的行為
  assert.equal(bytes.readUInt32BE(20), 1440); // 測試斷言：檢查 assert.equal(bytes.readUInt32BE(20), 1440); 所要求的行為
  // Snapshot is immutable, monthly page is read-only; backup isolates accounts.
  assert( // 測試斷言：檢查 assert( 所要求的行為
    !(await page.evaluate(() => __calls.some((c) => c.rpc || c.table === 'attendance_sessions'))), // 續接 事件回呼() 的運算、回呼或參數：!(await page.evaluate(() => __calls.some((c) => c.rpc || c.table === 'attend…
  ); // 結束 事件回呼() 的目前區塊、參數或資料結構
  await page.locator('details summary').click(); // 等待非同步操作完成後，才繼續同一流程
  const jsonPromise = page.waitForEvent('download'); // 宣告不可重新指定的 jsonPromise，供事件回呼()使用
  await page.click('#monthly-export'); // 等待非同步操作完成後，才繼續同一流程
  const backup = JSON.parse(fs.readFileSync(await (await jsonPromise).path(), 'utf8')); // 解析 JSON 文字為資料物件；格式錯誤會進入例外處理
  await page.setInputFiles('#monthly-file', { // 等待非同步操作完成後，才繼續同一流程
    name: 'cards.json', // 設定 name 欄位的值或型別
    mimeType: 'application/json', // 設定 mimeType 欄位的值或型別
    buffer: Buffer.from(JSON.stringify(backup)), // 把資料轉成 JSON 字串以傳送或保存
  }); // 結束 事件回呼() 的目前區塊、參數或資料結構
  await page.waitForFunction(() => // 等待非同步操作完成後，才繼續同一流程
    document.querySelector('#message').textContent.includes('略過 1'), // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
  ); // 結束 事件回呼() 的目前區塊、參數或資料結構
  await page.evaluate((id) => localStorage.setItem('__test_user', id), other); // 存取瀏覽器本機或分頁暫存，保存目前裝置的資料或登入返回位置
  await page.reload(); // 等待非同步操作完成後，才繼續同一流程
  await page.waitForFunction( // 等待非同步操作完成後，才繼續同一流程
    () => document.querySelector('#monthly-count').textContent === '0 張收藏', // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
  ); // 結束 事件回呼() 的目前區塊、參數或資料結構
  await page.setInputFiles('#monthly-file', { // 等待非同步操作完成後，才繼續同一流程
    name: 'wrong.json', // 設定 name 欄位的值或型別
    mimeType: 'application/json', // 設定 mimeType 欄位的值或型別
    buffer: Buffer.from(JSON.stringify(backup)), // 把資料轉成 JSON 字串以傳送或保存
  }); // 結束 事件回呼() 的目前區塊、參數或資料結構
  await page.waitForFunction(() => // 等待非同步操作完成後，才繼續同一流程
    document.querySelector('#message').textContent.includes('匯入失敗'), // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
  ); // 結束 事件回呼() 的目前區塊、參數或資料結構
  await page.evaluate((id) => localStorage.setItem('__test_user', id), uid); // 存取瀏覽器本機或分頁暫存，保存目前裝置的資料或登入返回位置
  await page.goto(base + '/index.html'); // 等待非同步操作完成後，才繼續同一流程
  await page.waitForFunction(() => !document.querySelector('#refresh-button').disabled); // 依元素 ID 或 CSS 選擇器取得頁面控制項
  // Concurrent tabs generate a single snapshot for the next month; empty months are explicit.
  const tab = await context.newPage(); // 宣告不可重新指定的 tab，供事件回呼()使用
  await tab.goto(base + '/index.html'); // 等待非同步操作完成後，才繼續同一流程
  await tab.waitForFunction(() => !document.querySelector('#refresh-button').disabled); // 依元素 ID 或 CSS 選擇器取得頁面控制項
  const data = { // 宣告不可重新指定的 查詢或回應資料，供事件回呼()使用
    id: '33333333-3333-4333-8333-333333333333', // 設定 id 欄位的值或型別
    user_id: uid, // 設定 user_id 欄位的值或型別
    checked_in_at: '2026-10-31T16:01:00Z', // 設定 checked_in_at 欄位的值或型別
    checked_out_at: null, // 設定 checked_out_at 欄位的值或型別
  }; // 結束 事件回呼() 的目前區塊、參數或資料結構
  const invoke = (d) => // 宣告不可重新指定的 invoke，供invoke()使用
    MonthlyCards.ensure( // 呼叫 MonthlyCards.ensure()，處理 簽到網站共用流程 的 ensure 邏輯
      { session: { user: { id: d.user_id } }, profile: { display_name: '測試使用者' } }, // 續接 invoke() 的運算、回呼或參數：{ session: { user: { id: d.user_id } }, profile: { display_name: '測試使用者' } }…
      d, // 續接 invoke() 的運算、回呼或參數：d,
    ); // 結束 invoke() 的目前區塊、參數或資料結構
  const race = await Promise.all([page.evaluate(invoke, data), tab.evaluate(invoke, data)]); // 同時等待多個互不依賴的非同步操作
  assert.deepEqual(race.map((r) => r.created).sort(), [false, true]); // 測試斷言：檢查 assert.deepEqual(race.map((r) => r.created).sort(), [false, true]); 所要求的行為
  assert.equal(race[0].card.month, '2026-10'); // 測試斷言：檢查 assert.equal(race[0].card.month, '2026-10'); 所要求的行為
  assert.equal(race[0].card.summary.weightChange, null); // 測試斷言：檢查 assert.equal(race[0].card.summary.weightChange, null); 所要求的行為
  await tab.close(); // 等待非同步操作完成後，才繼續同一流程
  const pure = await page.evaluate(() => ({ // 宣告不可重新指定的 pure，供事件回呼()使用
    jan: FitnessMetrics.previousMonth('2027-01-01'), // 設定 jan 欄位的值或型別
    leap: FitnessMetrics.previousMonth('2024-03-01'), // 設定 leap 欄位的值或型別
    empty: FitnessMetrics.summary('2026-08', [], [], []), // 設定 empty 欄位的值或型別
  })); // 結束 事件回呼() 的目前區塊、參數或資料結構
  assert.equal(pure.jan, '2026-12'); // 測試斷言：檢查 assert.equal(pure.jan, '2026-12'); 所要求的行為
  assert.equal(pure.leap, '2024-02'); // 測試斷言：檢查 assert.equal(pure.leap, '2024-02'); 所要求的行為
  assert.equal(pure.empty.weightChange, null); // 測試斷言：檢查 assert.equal(pure.empty.weightChange, null); 所要求的行為
  assert.equal(pure.empty.volume, 0); // 測試斷言：檢查 assert.equal(pure.empty.volume, 0); 所要求的行為
  // Local failure leaves successful attendance unchanged; retry creates only local card.
  await page.evaluate(async (d) => { // 等待非同步操作完成後，才繼續同一流程
    window.realAdd = FitnessStore.addCard; // 續接 事件回呼() 的運算、回呼或參數：window.realAdd = FitnessStore.addCard;
    FitnessStore.addCard = async () => { // 續接 事件回呼() 的運算、回呼或參數：FitnessStore.addCard = async () => {
      throw Error('測試空間不足'); // 中止目前流程並交出錯誤，讓呼叫端或 catch 顯示失敗原因
    }; // 結束 事件回呼() 的目前區塊、參數或資料結構
    await MonthlyCards.afterCheckIn( // 等待非同步操作完成後，才繼續同一流程
      { session: { user: { id: d.user_id } }, profile: {} }, // 續接 事件回呼() 的運算、回呼或參數：{ session: { user: { id: d.user_id } }, profile: {} },
      { ...d, checked_in_at: '2026-12-01T01:00:00Z' }, // 續接 事件回呼() 的運算、回呼或參數：{ ...d, checked_in_at: '2026-12-01T01:00:00Z' },
    ); // 結束 事件回呼() 的目前區塊、參數或資料結構
  }, data); // 續接 事件回呼() 的運算、回呼或參數：}, data);
  assert.match(await page.locator('.monthly-notice').innerText(), /簽到已成功，但月度卡尚未完成/); // 測試斷言：檢查 assert.match(await page.locator('.monthly-notice').innerText(), /簽到已成功，但月度卡尚未完成/); 所要求的行為
  const rpcBefore = await page.evaluate(() => __calls.filter((c) => c.rpc).length); // 宣告不可重新指定的 rpcBefore，供事件回呼()使用
  await page.evaluate(() => { // 等待非同步操作完成後，才繼續同一流程
    FitnessStore.addCard = window.realAdd; // 續接 事件回呼() 的運算、回呼或參數：FitnessStore.addCard = window.realAdd;
  }); // 結束 事件回呼() 的目前區塊、參數或資料結構
  await page.getByRole('button', { name: '重試產生月度卡' }).click(); // 等待非同步操作完成後，才繼續同一流程
  await page.waitForSelector('.monthly-notice a'); // 等待非同步操作完成後，才繼續同一流程
  assert.equal(await page.evaluate(() => __calls.filter((c) => c.rpc).length), rpcBefore); // 測試斷言：檢查 assert.equal(await page.evaluate(() => __calls.filter((c) => c.rpc).length), rpcBefore); 所要求的行為
  for (const url of ['progress.html', 'bodyweight.html', 'monthly.html']) { // 依 for (const url of ['progress.html', 'bodyweight.html', 'monthly.html']) 逐項處理或重複等待
    await page.goto(base + '/' + url); // 等待非同步操作完成後，才繼續同一流程
    await page.waitForTimeout(250); // 等待非同步操作完成後，才繼續同一流程
    for (const width of [320, 390, 768, 1280]) { // 依 for (const width of [320, 390, 768, 1280]) 逐項處理或重複等待
      await page.setViewportSize({ width, height: 900 }); // 等待非同步操作完成後，才繼續同一流程
      assert( // 測試斷言：檢查 assert( 所要求的行為
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), // 等待非同步操作完成後，才繼續同一流程
        'overflow ' + url + ' ' + width, // 提供 'overflow ' + url + ' ' + width, 文字、路徑或資料欄位值
      ); // 結束 事件回呼() 的目前區塊、參數或資料結構
    } // 結束 事件回呼() 的目前區塊、參數或資料結構
  } // 結束 事件回呼() 的目前區塊、參數或資料結構
  await page.screenshot({ path: path.join(out, 'v19-monthly-desktop.png'), fullPage: true }); // 等待非同步操作完成後，才繼續同一流程
  assert.deepEqual(errors, []); // 測試斷言：檢查 assert.deepEqual(errors, []); 所要求的行為
  assert.deepEqual(external, []); // 測試斷言：檢查 assert.deepEqual(external, []); 所要求的行為
  await browser.close(); // 等待非同步操作完成後，才繼續同一流程
  console.log( // 把偵錯或測試資訊寫到開發者主控台
    'PASS v19: latest 10 dates, max/volume, weight CRUD/range/backup/conflict, monthly sign-in trigger/failure/dedup/account isolation/race/PNG/snapshots, timezone/year rollover, zero feature network calls, responsive layout.', // 提供 'PASS v19: latest 10 dates, max/volume, weight CRUD/range/backup/conflict, month… 文字、路徑或資料欄位值
  ); // 結束 事件回呼() 的目前區塊、參數或資料結構
})().catch((e) => { // 續接 事件回呼() 的運算、回呼或參數：})().catch((e) => {
  console.error(e); // 把偵錯或測試資訊寫到開發者主控台
  process.exit(1); // 呼叫 process.exit()，處理 簽到網站共用流程 的 exit 邏輯
}); // 結束 事件回呼() 的目前區塊、參數或資料結構
