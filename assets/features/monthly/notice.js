import { MonthlyCards } from './service.js'; // 從 ./service.js 載入相依介面，供月度成果卡使用
const el = (tag, text, cls) => { // 宣告不可重新指定的 el，供el()使用
  const e = document.createElement(tag); // 建立 指定標籤 DOM 元素，供後續填值與插入
  if (text !== undefined) e.textContent = text; // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
  if (cls) e.className = cls; // 檢查 (cls) e.className = cls;；成立時才執行此分支
  return e; // 回傳 e，交給 el() 的呼叫端
}; // 結束 el() 的目前區塊、參數或資料結構
async function afterCheckIn(app, payload) { // 定義 afterCheckIn()：處理 月度成果卡 的 afterCheckIn 邏輯
  const box = el('section', undefined, 'monthly-notice'); // 宣告不可重新指定的 box，供afterCheckIn()使用
  box.setAttribute('aria-label', '月度成果卡通知'); // 設定元素屬性或 ARIA 狀態，保持操作與無障礙資訊一致
  async function run() { // 定義 run()：處理 月度成果卡 的 run 邏輯
    box.replaceChildren(el('p', '正在整理上個月的本機成果……')); // 替換容器內的子節點，清除舊畫面再放入新結果
    try { // 開始可捕捉例外的操作範圍
      const r = await MonthlyCards.ensure(app, payload); // 宣告不可重新指定的 r，供run()使用
      if (!r.created) { // 檢查 (!r.created)；成立時才執行此分支
        box.remove(); // 呼叫 box.remove()，處理 月度成果卡 的 remove 邏輯
        return; // 提前結束 run()，不再執行後續操作
      } // 結束 run() 的目前區塊、參數或資料結構
      box.replaceChildren( // 替換容器內的子節點，清除舊畫面再放入新結果
        el( // 呼叫 el()，處理 月度成果卡 的 el 邏輯
          'strong', // 提供 'strong', 文字、路徑或資料欄位值
          r.created ? `${r.card.month} 月度成果卡已收藏！` : `${r.card.month} 月度成果卡已在收藏中`, // 續接 run() 的運算、回呼或參數：r.created ? `${r.card.month} 月度成果卡已收藏！` : `${r.card.month} 月度成果卡已在收藏中`,
        ), // 結束 run() 的目前區塊、參數或資料結構
        el( // 呼叫 el()，處理 月度成果卡 的 el 邏輯
          'p', // 提供 'p', 文字、路徑或資料欄位值
          r.created // 續接 run() 的運算、回呼或參數：r.created
            ? '你的上月努力，已存成一張專屬小卡。' // 續接 run() 的運算、回呼或參數：? '你的上月努力，已存成一張專屬小卡。'
            : '本月不重複產生，保留首次簽到時的成果。', // 續接 run() 的運算、回呼或參數：: '本月不重複產生，保留首次簽到時的成果。',
        ), // 結束 run() 的目前區塊、參數或資料結構
      ); // 結束 run() 的目前區塊、參數或資料結構
      const a = el('a', '查看／下載月度成果卡', 'primary-button button-link'); // 宣告不可重新指定的 a，供run()使用
      a.href = './monthly.html?month=' + r.card.month; // 續接 run() 的運算、回呼或參數：a.href = './monthly.html?month=' + r.card.month;
      box.append(a); // 將建立的節點加入父容器，形成畫面內容
    } catch (e) { // 捕捉上方操作的錯誤，進入失敗處理
      box.replaceChildren( // 替換容器內的子節點，清除舊畫面再放入新結果
        el('strong', '簽到已成功，但月度卡尚未完成'), // 呼叫 el()，處理 月度成果卡 的 el 邏輯
        el('p', e.message || '本機儲存失敗。'), // 呼叫 el()，處理 月度成果卡 的 el 邏輯
      ); // 結束 run() 的目前區塊、參數或資料結構
      const retry = el('button', '重試產生月度卡', 'secondary-button'); // 宣告不可重新指定的 retry，供run()使用
      retry.type = 'button'; // 續接 run() 的運算、回呼或參數：retry.type = 'button';
      retry.onclick = run; // 續接 run() 的運算、回呼或參數：retry.onclick = run;
      box.append(retry); // 將建立的節點加入父容器，形成畫面內容
    } // 結束 run() 的目前區塊、參數或資料結構
  } // 結束 run() 的目前區塊、參數或資料結構
  const target = document.getElementById('stamp-dialog') || document.querySelector('main'); // 依元素 ID 或 CSS 選擇器取得頁面控制項
  target.append(box); // 將建立的節點加入父容器，形成畫面內容
  await run(); // 等待非同步操作完成後，才繼續同一流程
} // 結束 afterCheckIn() 的目前區塊、參數或資料結構

export const MonthlyNotice = { afterCheckIn }; // 宣告不可重新指定的 MonthlyNotice，供月度成果卡使用
