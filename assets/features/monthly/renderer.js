import { MonthlyMetrics } from './metrics.js'; // 從 ./metrics.js 載入相依介面，供月度成果卡使用
import { round } from '../../shared/numbers.js'; // 從 ../../shared/numbers.js 載入相依介面，供月度成果卡使用
const el = (tag, text, cls) => { // 宣告不可重新指定的 el，供el()使用
  const e = document.createElement(tag); // 建立 指定標籤 DOM 元素，供後續填值與插入
  if (text !== undefined) e.textContent = text; // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
  if (cls) e.className = cls; // 檢查 (cls) e.className = cls;；成立時才執行此分支
  return e; // 回傳 e，交給 el() 的呼叫端
}; // 結束 el() 的目前區塊、參數或資料結構
let photo; // 宣告可更新的 photo，供月度成果卡使用
function loadPhoto() { // 定義 loadPhoto()：處理 月度成果卡 的 loadPhoto 邏輯
  if (!photo) // 檢查 (!photo)；成立時才執行此分支
    photo = new Promise((resolve, reject) => { // 更新 photo，保存本步處理結果
      const i = new Image(); // 宣告不可重新指定的 i，供事件回呼()使用
      i.onload = () => resolve(i); // 續接 事件回呼() 的運算、回呼或參數：i.onload = () => resolve(i);
      i.onerror = () => reject(Error('卡片圖片讀取失敗，請重新整理後再試。')); // 續接 事件回呼() 的運算、回呼或參數：i.onerror = () => reject(Error('卡片圖片讀取失敗，請重新整理後再試。'));
      i.src = './assets/monthly-good.jpg'; // 續接 事件回呼() 的運算、回呼或參數：i.src = './assets/monthly-good.jpg';
    }).catch((e) => { // 續接 事件回呼() 的運算、回呼或參數：}).catch((e) => {
      photo = null; // 更新 photo，保存本步處理結果
      throw e; // 中止目前流程並交出錯誤，讓呼叫端或 catch 顯示失敗原因
    }); // 結束 事件回呼() 的目前區塊、參數或資料結構
  return photo; // 回傳 photo，交給 loadPhoto() 的呼叫端
} // 結束 loadPhoto() 的目前區塊、參數或資料結構
async function paint(card) { // 定義 paint()：處理 月度成果卡 的 paint 邏輯
  const image = await loadPhoto(); // 宣告不可重新指定的 image，供paint()使用
  await document.fonts.ready; // 等待非同步操作完成後，才繼續同一流程
  const c = el('canvas'); // 宣告不可重新指定的 c，供paint()使用
  c.width = 1080; // 續接 paint() 的運算、回呼或參數：c.width = 1080;
  c.height = 1440; // 續接 paint() 的運算、回呼或參數：c.height = 1440;
  c.className = 'monthly-art'; // 續接 paint() 的運算、回呼或參數：c.className = 'monthly-art';
  c.setAttribute('role', 'img'); // 設定元素屬性或 ARIA 狀態，保持操作與無障礙資訊一致
  c.setAttribute( // 設定元素屬性或 ARIA 狀態，保持操作與無障礙資訊一致
    'aria-label', // 提供 'aria-label', 文字、路徑或資料欄位值
    `${card.month} 月度成果：總訓練量 ${card.summary.volume} kg，${MonthlyMetrics.weightText(card.summary)}，附讚讚貓圖片`, // 續接 paint() 的運算、回呼或參數：`${card.month} 月度成果：總訓練量 ${card.summary.volume} kg，${MonthlyMetrics.weightTe…
  ); // 結束 paint() 的目前區塊、參數或資料結構
  const ctx = c.getContext('2d'); // 宣告不可重新指定的 ctx，供paint()使用
  if (!ctx) throw Error('此瀏覽器無法產生成果圖片。'); // 檢查 (!ctx) throw Error('此瀏覽器無法產生成果圖片。');；成立時才執行此分支
  const rect = (x, y, w, h, r, fill) => { // 宣告不可重新指定的 rect，供rect()使用
    ctx.beginPath(); // 呼叫 ctx.beginPath()，處理 月度成果卡 的 beginPath 邏輯
    ctx.roundRect(x, y, w, h, r); // 呼叫 ctx.roundRect()，處理 月度成果卡 的 roundRect 邏輯
    ctx.fillStyle = fill; // 續接 rect() 的運算、回呼或參數：ctx.fillStyle = fill;
    ctx.fill(); // 呼叫 ctx.fill()，將選取紀錄帶入表單
  }; // 結束 rect() 的目前區塊、參數或資料結構
  const text = (value, x, y, size = 30, color = '#f5f3e8', max = 950, weight = 500) => { // 宣告不可重新指定的 顯示文字，供text()使用
    ctx.font = `${weight} ${size}px system-ui, sans-serif`; // 續接 text() 的運算、回呼或參數：ctx.font = `${weight} ${size}px system-ui, sans-serif`;
    ctx.fillStyle = color; // 續接 text() 的運算、回呼或參數：ctx.fillStyle = color;
    while (ctx.measureText(value).width > max && value.length > 1) value = value.slice(0, -2) + '…'; // 依 while (ctx.measureText(value).width > max && value.length > 1) value = value.sli… 逐項處理或重複等待
    ctx.fillText(value, x, y); // 呼叫 ctx.fillText()，處理 月度成果卡 的 fillText 邏輯
  }; // 結束 text() 的目前區塊、參數或資料結構
  const num = (n) => n.toLocaleString('zh-TW', { maximumFractionDigits: 2 }); // 宣告不可重新指定的 num，供num()使用
  const s = card.summary; // 宣告不可重新指定的 s，供paint()使用
  ctx.fillStyle = '#0b201e'; // 續接 paint() 的運算、回呼或參數：ctx.fillStyle = '#0b201e';
  ctx.fillRect(0, 0, 1080, 1440); // 呼叫 ctx.fillRect()，處理 月度成果卡 的 fillRect 邏輯
  const gradient = ctx.createLinearGradient(0, 0, 1080, 1000); // 宣告不可重新指定的 gradient，供paint()使用
  gradient.addColorStop(0, '#25493c'); // 呼叫 gradient.addColorStop()，處理 月度成果卡 的 addColorStop 邏輯
  gradient.addColorStop(1, '#0b201e'); // 呼叫 gradient.addColorStop()，處理 月度成果卡 的 addColorStop 邏輯
  ctx.fillStyle = gradient; // 續接 paint() 的運算、回呼或參數：ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1080, 1000); // 呼叫 ctx.fillRect()，處理 月度成果卡 的 fillRect 邏輯
  ctx.strokeStyle = '#567365'; // 續接 paint() 的運算、回呼或參數：ctx.strokeStyle = '#567365';
  ctx.lineWidth = 2; // 續接 paint() 的運算、回呼或參數：ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, 1032, 1392); // 呼叫 ctx.strokeRect()，處理 月度成果卡 的 strokeRect 邏輯
  text('MY MONTHLY COLLECTION', 66, 94, 23, '#b5ceaa', 620, 650); // 呼叫 text()，處理 月度成果卡 的 text 邏輯
  text(card.month.replace('-', ' / '), 66, 177, 70, '#f0d38d', 590, 800); // 呼叫 text()，處理 月度成果卡 的 text 邏輯
  text('每一點努力，都算數。', 66, 242, 37, '#f5f3e8', 610, 700); // 呼叫 text()，處理 月度成果卡 的 text 邏輯
  text(card.name || '我的月度成果', 66, 302, 27, '#b5c9be', 570); // 呼叫 text()，處理 月度成果卡 的 text 邏輯
  rect(725, 70, 286, 286, 24, '#f0d38d'); // 呼叫 rect()，處理 月度成果卡 的 rect 邏輯
  // Keep the supplied photo intact: contain, never crop or redraw its subject.
  const scale = Math.min(258 / image.naturalWidth, 258 / image.naturalHeight), // 宣告不可重新指定的 scale，供paint()使用
    iw = image.naturalWidth * scale, // 更新 iw，保存本步處理結果
    ih = image.naturalHeight * scale; // 更新 ih，保存本步處理結果
  ctx.drawImage(image, 739 + (258 - iw) / 2, 84 + (258 - ih) / 2, iw, ih); // 呼叫 ctx.drawImage()，處理 月度成果卡 的 drawImage 邏輯
  text('讚啦！這個月有在努力', 725, 391, 21, '#f0d38d', 285, 650); // 呼叫 text()，處理 月度成果卡 的 text 邏輯
  rect(62, 435, 956, 295, 24, '#18372e'); // 呼叫 rect()，處理 月度成果卡 的 rect 邏輯
  text('本月總訓練量', 94, 489, 28, '#b5c9be'); // 呼叫 text()，處理 月度成果卡 的 text 邏輯
  text(num(s.volume) + ' kg', 94, 581, 78, '#f0d38d', 886, 800); // 呼叫 text()，處理 月度成果卡 的 text 邏輯
  const equivalents = s.volume / 5000; // 宣告不可重新指定的 equivalents，供paint()使用
  const eq = equivalents > 0 && equivalents < 0.01 ? '< 0.01' : num(round(equivalents)); // 宣告不可重新指定的 eq，供paint()使用
  text(`相當於累積舉起 ${eq} 隻大象的重量`, 94, 646, 32, '#f5f3e8', 880, 650); // 呼叫 text()，處理 月度成果卡 的 text 邏輯
  text('趣味換算基準：每隻 5,000 kg；不是一次舉起的重量', 94, 695, 21, '#b5c9be', 880); // 呼叫 text()，處理 月度成果卡 的 text 邏輯
  const stats = [ // 宣告不可重新指定的 stats，供paint()使用
    ['訓練天數', s.trainingDays + ' 天'], // 續接 paint() 的運算、回呼或參數：['訓練天數', s.trainingDays + ' 天'],
    ['累積組數', s.sets + ' 組'], // 續接 paint() 的運算、回呼或參數：['累積組數', s.sets + ' 組'],
    ['本機到訪章', s.visits + ' 天'], // 續接 paint() 的運算、回呼或參數：['本機到訪章', s.visits + ' 天'],
  ]; // 結束 paint() 的目前區塊、參數或資料結構
  stats.forEach(([label, value], i) => { // 呼叫 stats.forEach()，處理 月度成果卡 的 forEach 邏輯
    const x = 62 + i * 326; // 宣告不可重新指定的 x，供事件回呼()使用
    rect(x, 754, 304, 148, 20, '#213e34'); // 呼叫 rect()，處理 月度成果卡 的 rect 邏輯
    text(label, x + 26, 800, 24, '#b5c9be', 260); // 呼叫 text()，處理 月度成果卡 的 text 邏輯
    text(value, x + 26, 859, 42, '#f5f3e8', 258, 750); // 呼叫 text()，處理 月度成果卡 的 text 邏輯
  }); // 結束 事件回呼() 的目前區塊、參數或資料結構
  rect(62, 926, 956, 245, 24, '#e4e4cf'); // 呼叫 rect()，處理 月度成果卡 的 rect 邏輯
  text('體重變化 · 月內首末兩筆比較', 94, 978, 25, '#3f5b50'); // 呼叫 text()，處理 月度成果卡 的 text 邏輯
  text(MonthlyMetrics.weightText(s), 94, 1046, 49, '#17392f', 880, 800); // 呼叫 text()，處理 月度成果卡 的 text 邏輯
  if (s.weightDays >= 2) { // 檢查 (s.weightDays >= 2)；成立時才執行此分支
    text( // 呼叫 text()，處理 月度成果卡 的 text 邏輯
      `${s.weightStart.date}  ${num(s.weightStart.kg)} kg  →  ${s.weightEnd.date}  ${num(s.weightEnd.kg)} kg`, // 續接 paint() 的運算、回呼或參數：`${s.weightStart.date} ${num(s.weightStart.kg)} kg → ${s.weightEnd.date} ${n…
      94, // 續接 paint() 的運算、回呼或參數：94,
      1101, // 續接 paint() 的運算、回呼或參數：1101,
      25, // 續接 paint() 的運算、回呼或參數：25,
      '#3f5b50', // 提供 '#3f5b50', 文字、路徑或資料欄位值
      875, // 續接 paint() 的運算、回呼或參數：875,
    ); // 結束 paint() 的目前區塊、參數或資料結構
    text('只呈現變化，不判定增重或減重哪個更好。', 94, 1142, 21, '#3f5b50'); // 呼叫 text()，處理 月度成果卡 的 text 邏輯
  } else // 前一條件未成立時，執行 paint() 的另一分支
    text( // 呼叫 text()，處理 月度成果卡 的 text 邏輯
      s.weightDays === 1 // 續接 paint() 的運算、回呼或參數：s.weightDays === 1
        ? '只有一天體重紀錄，暫不計算增減。' // 續接 paint() 的運算、回呼或參數：? '只有一天體重紀錄，暫不計算增減。'
        : '這個月尚無體重紀錄，下個月再一起累積。', // 續接 paint() 的運算、回呼或參數：: '這個月尚無體重紀錄，下個月再一起累積。',
      94, // 續接 paint() 的運算、回呼或參數：94,
      1110, // 續接 paint() 的運算、回呼或參數：1110,
      27, // 續接 paint() 的運算、回呼或參數：27,
      '#3f5b50', // 提供 '#3f5b50', 文字、路徑或資料欄位值
      880, // 續接 paint() 的運算、回呼或參數：880,
    ); // 結束 paint() 的目前區塊、參數或資料結構
  text( // 呼叫 text()，處理 月度成果卡 的 text 邏輯
    s.trainingDays ? '謝謝你，願意一次又一次開始。' : '這是起點卡，下次記下訓練，一起累積。', // 續接 paint() 的運算、回呼或參數：s.trainingDays ? '謝謝你，願意一次又一次開始。' : '這是起點卡，下次記下訓練，一起累積。',
    64, // 續接 paint() 的運算、回呼或參數：64,
    1235, // 續接 paint() 的運算、回呼或參數：1235,
    32, // 續接 paint() 的運算、回呼或參數：32,
    '#f0d38d', // 提供 '#f0d38d', 文字、路徑或資料欄位值
    960, // 續接 paint() 的運算、回呼或參數：960,
    700, // 續接 paint() 的運算、回呼或參數：700,
  ); // 結束 paint() 的目前區塊、參數或資料結構
  text('總訓練量＝每筆重量 × 次數 × 組數加總；依輸入重量計算', 64, 1295, 22, '#b5c9be', 960); // 呼叫 text()，處理 月度成果卡 的 text 邏輯
  text(`本機紀錄快照 · ${card.triggerDate} 簽到領取 · 不上傳雲端`, 64, 1340, 22, '#b5c9be', 960); // 呼叫 text()，處理 月度成果卡 的 text 邏輯
  text('GYM JOURNAL  /  KEEP SHOWING UP', 64, 1385, 18, '#829c8f', 960, 600); // 呼叫 text()，處理 月度成果卡 的 text 邏輯
  return c; // 回傳 c，交給 paint() 的呼叫端
} // 結束 paint() 的目前區塊、參數或資料結構
async function download(canvas, month) { // 定義 download()：處理 月度成果卡 的 download 邏輯
  const blob = await new Promise((resolve, reject) => // 宣告不可重新指定的 blob，供事件回呼()使用
    canvas.toBlob((b) => (b ? resolve(b) : reject(Error('圖片產生失敗。'))), 'image/png'), // 呼叫 canvas.toBlob()，處理 月度成果卡 的 toBlob 邏輯
  ); // 結束 download() 的目前區塊、參數或資料結構
  const url = URL.createObjectURL(blob), // 宣告不可重新指定的 url，供download()使用
    a = el('a'); // 更新 a，保存本步處理結果
  a.href = url; // 續接 download() 的運算、回呼或參數：a.href = url;
  a.download = `gym-monthly-${month}.png`; // 續接 download() 的運算、回呼或參數：a.download = `gym-monthly-${month}.png`;
  document.body.append(a); // 將建立的節點加入父容器，形成畫面內容
  a.click(); // 呼叫 a.click()，處理 月度成果卡 的 click 邏輯
  a.remove(); // 呼叫 a.remove()，處理 月度成果卡 的 remove 邏輯
  setTimeout(() => URL.revokeObjectURL(url), 30000); // 註冊一次性的延遲操作或逾時取消，避免請求一直等待
} // 結束 download() 的目前區塊、參數或資料結構

export const MonthlyRenderer = { paint, download }; // 宣告不可重新指定的 MonthlyRenderer，供月度成果卡使用
