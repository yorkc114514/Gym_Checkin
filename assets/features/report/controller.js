import { notifyReport } from './repository.js'; // 從 ./repository.js 載入相依介面，供問題回報使用
import { ReportRepository } from './repository.js'; // 從 ./repository.js 載入相依介面，供問題回報使用
import { init as appInit } from '../auth/index.js'; // 從 ../auth/index.js 載入相依介面，供問題回報使用
import { setMessage as appSetMessage } from '../../shared/ui/messages.js'; // 從 ../../shared/ui/messages.js 載入相依介面，供問題回報使用
export async function mount() { // 定義 mount()：初始化頁面、綁定操作事件並載入資料
  const app = await appInit(); // 宣告不可重新指定的 app，供mount()使用
  if (!app) return; // 檢查 (!app) return;；成立時才執行此分支

  const issueText = document.getElementById('issue-text'); // 依元素 ID 或 CSS 選擇器取得頁面控制項
  const issueCount = document.getElementById('issue-count'); // 依元素 ID 或 CSS 選擇器取得頁面控制項
  const submitButton = document.getElementById('issue-submit-button'); // 依元素 ID 或 CSS 選擇器取得頁面控制項

  issueText.addEventListener('input', () => { // 綁定 input 事件，交由回呼處理使用者操作
    issueCount.textContent = String(issueText.value.length); // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
  }); // 結束 事件回呼() 的目前區塊、參數或資料結構

  submitButton.addEventListener('click', async () => { // 綁定 click 事件，交由回呼處理使用者操作
    const description = issueText.value.trim(); // 宣告不可重新指定的 description，供事件回呼()使用
    if (description.length < 5) { // 檢查 (description.length < 5)；成立時才執行此分支
      appSetMessage('問題描述至少需要 5 個字元。', 'error'); // 呼叫 appSetMessage()，處理 問題回報 的 appSetMessage 邏輯
      issueText.focus(); // 呼叫 issueText.focus()，處理 問題回報 的 focus 邏輯
      return; // 提前結束 事件回呼()，不再執行後續操作
    } // 結束 事件回呼() 的目前區塊、參數或資料結構

    submitButton.disabled = true; // 續接 事件回呼() 的運算、回呼或參數：submitButton.disabled = true;
    issueText.disabled = true; // 續接 事件回呼() 的運算、回呼或參數：issueText.disabled = true;
    appSetMessage('正在儲存問題回報……'); // 呼叫 appSetMessage()，處理 問題回報 的 appSetMessage 邏輯

    const { data: reportResult, error: reportError } = await ReportRepository.create({ // 續接 事件回呼() 的運算、回呼或參數：const { data: reportResult, error: reportError } = await ReportRepository.cr…
      issue_text: description, // 設定 issue_text 欄位的值或型別
    }); // 結束 事件回呼() 的目前區塊、參數或資料結構

    if (reportError) { // 檢查 (reportError)；成立時才執行此分支
      appSetMessage(`問題回報失敗：${reportError.message}`, 'error'); // 呼叫 appSetMessage()，處理 問題回報 的 appSetMessage 邏輯
      submitButton.disabled = false; // 續接 事件回呼() 的運算、回呼或參數：submitButton.disabled = false;
      issueText.disabled = false; // 續接 事件回呼() 的運算、回呼或參數：issueText.disabled = false;
      return; // 提前結束 事件回呼()，不再執行後續操作
    } // 結束 事件回呼() 的目前區塊、參數或資料結構

    const createdReport = Array.isArray(reportResult) ? reportResult[0] : reportResult; // 宣告不可重新指定的 createdReport，供事件回呼()使用

    if (!createdReport?.id) { // 檢查 (!createdReport?.id)；成立時才執行此分支
      appSetMessage('問題回報已儲存，但無法取得回報編號，因此尚未寄出 Gmail 通知。', 'error'); // 呼叫 appSetMessage()，處理 問題回報 的 appSetMessage 邏輯
      submitButton.disabled = false; // 續接 事件回呼() 的運算、回呼或參數：submitButton.disabled = false;
      issueText.disabled = false; // 續接 事件回呼() 的運算、回呼或參數：issueText.disabled = false;
      return; // 提前結束 事件回呼()，不再執行後續操作
    } // 結束 事件回呼() 的目前區塊、參數或資料結構

    issueText.value = ''; // 續接 事件回呼() 的運算、回呼或參數：issueText.value = '';
    issueCount.textContent = '0'; // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
    appSetMessage('問題回報已儲存，正在寄送 Gmail 通知……'); // 呼叫 appSetMessage()，處理 問題回報 的 appSetMessage 邏輯

    let emailResult = null; // 宣告可更新的 emailResult，供事件回呼()使用
    let emailError = null; // 宣告可更新的 emailError，供事件回呼()使用
    try { // 開始可捕捉例外的操作範圍
      const emailResponse = await notifyReport({ report_id: createdReport.id }); // 宣告不可重新指定的 emailResponse，供事件回呼()使用
      emailResult = emailResponse.data; // 更新 emailResult，保存本步處理結果
      emailError = emailResponse.error; // 更新 emailError，保存本步處理結果
    } catch (error) { // 捕捉上方操作的錯誤，進入失敗處理
      emailError = error; // 更新 emailError，保存本步處理結果
    } // 結束 事件回呼() 的目前區塊、參數或資料結構

    if (emailError || !emailResult?.ok) { // 檢查 (emailError || !emailResult?.ok)；成立時才執行此分支
      console.error('Gmail notification failed', emailError, emailResult); // 把偵錯或測試資訊寫到開發者主控台
      appSetMessage('問題回報已成功儲存，但 Gmail 通知寄送失敗。', 'error'); // 呼叫 appSetMessage()，處理 問題回報 的 appSetMessage 邏輯
    } else { // 前一條件未成立時，執行 事件回呼() 的另一分支
      appSetMessage('問題回報已儲存，Gmail 通知也已寄出。', 'success'); // 呼叫 appSetMessage()，處理 問題回報 的 appSetMessage 邏輯
    } // 結束 事件回呼() 的目前區塊、參數或資料結構

    submitButton.disabled = false; // 續接 事件回呼() 的運算、回呼或參數：submitButton.disabled = false;
    issueText.disabled = false; // 續接 事件回呼() 的運算、回呼或參數：issueText.disabled = false;
  }); // 結束 事件回呼() 的目前區塊、參數或資料結構

  appSetMessage('請填寫問題內容後送出。'); // 呼叫 appSetMessage()，處理 問題回報 的 appSetMessage 邏輯
} // 結束 mount() 的目前區塊、參數或資料結構
