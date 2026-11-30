import { createOverviewView } from './view.js'; // 從 ./view.js 載入相依介面，供簽到紀錄與預約的時間軸使用
import { // 載入簽到紀錄與預約的時間軸所需的模組；多行匯入項目於後續列出
  previousDateString, // 續接 簽到紀錄與預約的時間軸 的運算、回呼或參數：previousDateString,
  dateBounds, // 續接 簽到紀錄與預約的時間軸 的運算、回呼或參數：dateBounds,
  normalizeUsageRecord, // 續接 簽到紀錄與預約的時間軸 的運算、回呼或參數：normalizeUsageRecord,
  normalizeReservation, // 續接 簽到紀錄與預約的時間軸 的運算、回呼或參數：normalizeReservation,
} from './model.js'; // 續接 簽到紀錄與預約的時間軸 的運算、回呼或參數：} from './model.js';
import { loadCalendarEvents } from '../calendar/index.js'; // 從 ../calendar/index.js 載入相依介面，供簽到紀錄與預約的時間軸使用
import { loadOverviewAttendance } from './repository.js'; // 從 ./repository.js 載入相依介面，供簽到紀錄與預約的時間軸使用
import { createRecordDatePicker as appCreateRecordDatePicker } from '../../shared/ui/date-picker.js'; // 從 ../../shared/ui/date-picker.js 載入相依介面，供簽到紀錄與預約的時間軸使用

import { functionErrorMessage as appFunctionErrorMessage } from '../../services/user-functions.js'; // 從 ../../services/user-functions.js 載入相依介面，供簽到紀錄與預約的時間軸使用
import { init as appInit } from '../auth/index.js'; // 從 ../auth/index.js 載入相依介面，供簽到紀錄與預約的時間軸使用
import { loadAttendanceActiveDates as appLoadAttendanceActiveDates } from '../attendance/index.js'; // 從 ../attendance/index.js 載入相依介面，供簽到紀錄與預約的時間軸使用
import { loadProfiles as appLoadProfiles } from '../profiles/index.js'; // 從 ../profiles/index.js 載入相依介面，供簽到紀錄與預約的時間軸使用
import { nextDateString as appNextDateString } from '../../shared/time.js'; // 從 ../../shared/time.js 載入相依介面，供簽到紀錄與預約的時間軸使用

import { setMessage as appSetMessage } from '../../shared/ui/messages.js'; // 從 ../../shared/ui/messages.js 載入相依介面，供簽到紀錄與預約的時間軸使用
import { taipeiDateString as appTaipeiDateString } from '../../shared/time.js'; // 從 ../../shared/time.js 載入相依介面，供簽到紀錄與預約的時間軸使用
export async function mount() { // 定義 mount()：初始化頁面、綁定操作事件並載入資料
  const app = await appInit(); // 宣告不可重新指定的 app，供mount()使用
  if (!app) return; // 檢查 (!app) return;；成立時才執行此分支

  const dateInput = document.getElementById('overview-date'); // 依元素 ID 或 CSS 選擇器取得頁面控制項
  const previousButton = document.getElementById('overview-previous-button'); // 依元素 ID 或 CSS 選擇器取得頁面控制項
  const nextButton = document.getElementById('overview-next-button'); // 依元素 ID 或 CSS 選擇器取得頁面控制項
  const calendarButton = document.getElementById('overview-calendar-button'); // 依元素 ID 或 CSS 選擇器取得頁面控制項
  const emptyState = document.getElementById('overview-empty'); // 依元素 ID 或 CSS 選擇器取得頁面控制項
  const timeAxis = document.getElementById('overview-time-axis'); // 依元素 ID 或 CSS 選擇器取得頁面控制項
  const usageRows = document.getElementById('overview-usage-rows'); // 依元素 ID 或 CSS 選擇器取得頁面控制項
  const reservationRows = document.getElementById('overview-reservation-rows'); // 依元素 ID 或 CSS 選擇器取得頁面控制項
  const dialog = document.getElementById('overview-detail-dialog'); // 依元素 ID 或 CSS 選擇器取得頁面控制項
  const dialogTitle = document.getElementById('overview-dialog-title'); // 依元素 ID 或 CSS 選擇器取得頁面控制項
  const dialogBody = document.getElementById('overview-dialog-body'); // 依元素 ID 或 CSS 選擇器取得頁面控制項
  const dialogCloseIcon = document.getElementById('overview-dialog-close-icon'); // 依元素 ID 或 CSS 選擇器取得頁面控制項
  const dialogCloseButton = document.getElementById('overview-dialog-close-button'); // 依元素 ID 或 CSS 選擇器取得頁面控制項

  const { renderTimeline, closeDetails } = createOverviewView({ // 續接 mount() 的運算、回呼或參數：const { renderTimeline, closeDetails } = createOverviewView({
    emptyState, // 續接 mount() 的運算、回呼或參數：emptyState,
    timeAxis, // 續接 mount() 的運算、回呼或參數：timeAxis,
    usageRows, // 續接 mount() 的運算、回呼或參數：usageRows,
    reservationRows, // 續接 mount() 的運算、回呼或參數：reservationRows,
    dialog, // 續接 mount() 的運算、回呼或參數：dialog,
    dialogTitle, // 續接 mount() 的運算、回呼或參數：dialogTitle,
    dialogBody, // 續接 mount() 的運算、回呼或參數：dialogBody,
  }); // 結束 mount() 的目前區塊、參數或資料結構
  let requestSequence = 0; // 宣告可更新的 requestSequence，供mount()使用
  let datePicker = null; // 宣告可更新的 datePicker，供mount()使用

  function setBusy(isBusy) { // 定義 setBusy()：切換處理狀態並避免重複操作
    dateInput.disabled = isBusy; // 續接 setBusy() 的運算、回呼或參數：dateInput.disabled = isBusy;
    previousButton.disabled = isBusy; // 續接 setBusy() 的運算、回呼或參數：previousButton.disabled = isBusy;
    nextButton.disabled = isBusy; // 續接 setBusy() 的運算、回呼或參數：nextButton.disabled = isBusy;
    calendarButton.disabled = isBusy; // 續接 setBusy() 的運算、回呼或參數：calendarButton.disabled = isBusy;
  } // 結束 setBusy() 的目前區塊、參數或資料結構

  async function loadOverview() { // 定義 loadOverview()：處理 簽到紀錄與預約的時間軸 的 loadOverview 邏輯
    const selectedDate = dateInput.value; // 宣告不可重新指定的 selectedDate，供loadOverview()使用
    const bounds = dateBounds(selectedDate); // 宣告不可重新指定的 bounds，供loadOverview()使用
    if (!bounds) { // 檢查 (!bounds)；成立時才執行此分支
      appSetMessage('請選擇有效日期。', 'error'); // 呼叫 appSetMessage()，處理 簽到紀錄與預約的時間軸 的 appSetMessage 邏輯
      return; // 提前結束 loadOverview()，不再執行後續操作
    } // 結束 loadOverview() 的目前區塊、參數或資料結構

    const currentRequest = ++requestSequence; // 宣告不可重新指定的 currentRequest，供loadOverview()使用
    setBusy(true); // 呼叫 setBusy()，切換處理狀態並避免重複操作
    appSetMessage('正在更新……'); // 呼叫 appSetMessage()，處理 簽到紀錄與預約的時間軸 的 appSetMessage 邏輯

    try { // 開始可捕捉例外的操作範圍
      const attendanceRequest = loadOverviewAttendance(bounds); // 宣告不可重新指定的 attendanceRequest，供loadOverview()使用

      const calendarRequest = loadCalendarEvents({ date: selectedDate }); // 宣告不可重新指定的 calendarRequest，供loadOverview()使用

      const [attendanceResult, calendarSettled] = await Promise.all([ // 同時等待多個互不依賴的非同步操作
        attendanceRequest, // 續接 loadOverview() 的運算、回呼或參數：attendanceRequest,
        calendarRequest // 續接 loadOverview() 的運算、回呼或參數：calendarRequest
          .then((result) => ({ ok: true, result })) // 呼叫 .then()，處理 簽到紀錄與預約的時間軸 的 then 邏輯
          .catch((error) => ({ ok: false, error })), // 呼叫 .catch()，處理 簽到紀錄與預約的時間軸 的 catch 邏輯
      ]); // 結束 loadOverview() 的目前區塊、參數或資料結構

      if (currentRequest !== requestSequence) return; // 檢查 (currentRequest !== requestSequence) return;；成立時才執行此分支
      if (attendanceResult.error) throw attendanceResult.error; // 檢查 (attendanceResult.error) throw attendanceResult.error;；成立時才執行此分支

      const sessions = attendanceResult.data || []; // 宣告不可重新指定的 sessions，供loadOverview()使用
      const profileIds = sessions.flatMap((session) => [ // 宣告不可重新指定的 profileIds，供事件回呼()使用
        session.user_id, // 續接 事件回呼() 的運算、回呼或參數：session.user_id,
        session.checked_out_by, // 續接 事件回呼() 的運算、回呼或參數：session.checked_out_by,
        session.transferred_to, // 續接 事件回呼() 的運算、回呼或參數：session.transferred_to,
      ]); // 結束 事件回呼() 的目前區塊、參數或資料結構
      const profileMap = await appLoadProfiles(profileIds); // 宣告不可重新指定的 profileMap，供loadOverview()使用
      if (currentRequest !== requestSequence) return; // 檢查 (currentRequest !== requestSequence) return;；成立時才執行此分支

      const usageRecords = sessions.map((session) => // 宣告不可重新指定的 usageRecords，供事件回呼()使用
        normalizeUsageRecord(session, profileMap, selectedDate, bounds), // 呼叫 normalizeUsageRecord()，處理 簽到紀錄與預約的時間軸 的 normalizeUsageRecord 邏輯
      ); // 結束 loadOverview() 的目前區塊、參數或資料結構
      let reservations = []; // 宣告可更新的 reservations，供loadOverview()使用
      let calendarWarning = ''; // 宣告可更新的 calendarWarning，供loadOverview()使用

      if (calendarSettled.ok) { // 檢查 (calendarSettled.ok)；成立時才執行此分支
        const { data, error } = calendarSettled.result; // 續接 loadOverview() 的運算、回呼或參數：const { data, error } = calendarSettled.result;
        if (error) { // 檢查 (error)；成立時才執行此分支
          calendarWarning = await appFunctionErrorMessage(error, '無法讀取 Google Calendar'); // 更新 calendarWarning，保存本步處理結果
        } else if (data?.ok && Array.isArray(data.events)) { // 前一條件未成立時，執行 loadOverview() 的另一分支
          reservations = data.events.map(normalizeReservation); // 更新 reservations，保存本步處理結果
        } else { // 前一條件未成立時，執行 loadOverview() 的另一分支
          calendarWarning = data?.error || 'Calendar Function 回傳格式不正確'; // 更新 calendarWarning，保存本步處理結果
        } // 結束 loadOverview() 的目前區塊、參數或資料結構
      } else { // 前一條件未成立時，執行 loadOverview() 的另一分支
        calendarWarning = await appFunctionErrorMessage( // 更新 calendarWarning，保存本步處理結果
          calendarSettled.error, // 續接 loadOverview() 的運算、回呼或參數：calendarSettled.error,
          '無法讀取 Google Calendar', // 提供 '無法讀取 Google Calendar', 文字、路徑或資料欄位值
        ); // 結束 loadOverview() 的目前區塊、參數或資料結構
      } // 結束 loadOverview() 的目前區塊、參數或資料結構

      renderTimeline(usageRecords, reservations, selectedDate); // 呼叫 renderTimeline()，處理 簽到紀錄與預約的時間軸 的 renderTimeline 邏輯
      if (calendarWarning) { // 檢查 (calendarWarning)；成立時才執行此分支
        appSetMessage(`已讀取簽到紀錄，但預約讀取失敗：${calendarWarning}`, 'error'); // 呼叫 appSetMessage()，處理 簽到紀錄與預約的時間軸 的 appSetMessage 邏輯
      } else { // 前一條件未成立時，執行 loadOverview() 的另一分支
        appSetMessage('資料已更新。', 'success'); // 呼叫 appSetMessage()，處理 簽到紀錄與預約的時間軸 的 appSetMessage 邏輯
      } // 結束 loadOverview() 的目前區塊、參數或資料結構
    } catch (error) { // 捕捉上方操作的錯誤，進入失敗處理
      if (currentRequest !== requestSequence) return; // 檢查 (currentRequest !== requestSequence) return;；成立時才執行此分支
      usageRows.replaceChildren(); // 替換容器內的子節點，清除舊畫面再放入新結果
      reservationRows.replaceChildren(); // 替換容器內的子節點，清除舊畫面再放入新結果
      emptyState.classList.add('hidden'); // 新增、移除或切換 CSS 類別，更新顯示與選取狀態
      console.error('Overview loading failed', error); // 把偵錯或測試資訊寫到開發者主控台
      appSetMessage(`圖表讀取失敗：${error.message}`, 'error'); // 呼叫 appSetMessage()，處理 簽到紀錄與預約的時間軸 的 appSetMessage 邏輯
    } finally { // 不論成功或失敗都執行收尾，釋放狀態或控制項
      if (currentRequest === requestSequence) setBusy(false); // 檢查 (currentRequest === requestSequence) setBusy(false);；成立時才執行此分支
    } // 結束 loadOverview() 的目前區塊、參數或資料結構
  } // 結束 loadOverview() 的目前區塊、參數或資料結構

  async function loadOverviewActiveDates(range) { // 定義 loadOverviewActiveDates()：處理 簽到紀錄與預約的時間軸 的 loadOverviewActiveDates 邏輯
    return appLoadAttendanceActiveDates(range.start, range.end); // 回傳 appLoadAttendanceActiveDates(range.start, range.end)，交給 loadOverviewActiveDates() 的呼叫端
  } // 結束 loadOverviewActiveDates() 的目前區塊、參數或資料結構

  function changeDate(direction) { // 定義 changeDate()：處理 簽到紀錄與預約的時間軸 的 changeDate 邏輯
    const changedDate = // 宣告不可重新指定的 changedDate，供changeDate()使用
      direction < 0 ? previousDateString(dateInput.value) : appNextDateString(dateInput.value); // 續接 changeDate() 的運算、回呼或參數：direction < 0 ? previousDateString(dateInput.value) : appNextDateString(date…
    if (!changedDate) return; // 檢查 (!changedDate) return;；成立時才執行此分支
    if (datePicker) datePicker.setDate(changedDate, false); // 檢查 (datePicker) datePicker.setDate(changedDate, false);；成立時才執行此分支
    else dateInput.value = changedDate; // 前一條件未成立時，執行 changeDate() 的另一分支
    loadOverview(); // 呼叫 loadOverview()，處理 簽到紀錄與預約的時間軸 的 loadOverview 邏輯
  } // 結束 changeDate() 的目前區塊、參數或資料結構

  function openDatePicker() { // 定義 openDatePicker()：處理 簽到紀錄與預約的時間軸 的 openDatePicker 邏輯
    if (datePicker && typeof datePicker.open === 'function') { // 檢查 (datePicker && typeof datePicker.open === 'function')；成立時才執行此分支
      datePicker.open(); // 呼叫 datePicker.open()，處理 簽到紀錄與預約的時間軸 的 open 邏輯
      return; // 提前結束 openDatePicker()，不再執行後續操作
    } // 結束 openDatePicker() 的目前區塊、參數或資料結構

    if (typeof dateInput.showPicker === 'function') { // 檢查 (typeof dateInput.showPicker === 'function')；成立時才執行此分支
      try { // 開始可捕捉例外的操作範圍
        dateInput.showPicker(); // 呼叫 dateInput.showPicker()，處理 簽到紀錄與預約的時間軸 的 showPicker 邏輯
        return; // 提前結束 openDatePicker()，不再執行後續操作
      } catch { // 捕捉上方操作的錯誤，進入失敗處理
        // 較舊的瀏覽器改用原生 click 嘗試開啟日期選擇器。
      } // 結束 openDatePicker() 的目前區塊、參數或資料結構
    } // 結束 openDatePicker() 的目前區塊、參數或資料結構
    dateInput.click(); // 呼叫 dateInput.click()，處理 簽到紀錄與預約的時間軸 的 click 邏輯
  } // 結束 openDatePicker() 的目前區塊、參數或資料結構

  previousButton.addEventListener('click', () => changeDate(-1)); // 綁定 click 事件，交由回呼處理使用者操作
  nextButton.addEventListener('click', () => changeDate(1)); // 綁定 click 事件，交由回呼處理使用者操作
  calendarButton.addEventListener('click', openDatePicker); // 綁定 click 事件，交由回呼處理使用者操作
  dialogCloseIcon.addEventListener('click', closeDetails); // 綁定 click 事件，交由回呼處理使用者操作
  dialogCloseButton.addEventListener('click', closeDetails); // 綁定 click 事件，交由回呼處理使用者操作
  dialog.addEventListener('click', (event) => { // 綁定 click 事件，交由回呼處理使用者操作
    if (event.target === dialog) closeDetails(); // 檢查 (event.target === dialog) closeDetails();；成立時才執行此分支
  }); // 結束 事件回呼() 的目前區塊、參數或資料結構

  const initialDate = appTaipeiDateString(); // 宣告不可重新指定的 initialDate，供mount()使用
  datePicker = appCreateRecordDatePicker({ // 更新 datePicker，保存本步處理結果
    input: dateInput, // 設定 輸入資料 欄位的值或型別
    initialDate, // 續接 mount() 的運算、回呼或參數：initialDate,
    loadActiveDates: loadOverviewActiveDates, // 設定 loadActiveDates 欄位的值或型別
    onChange: loadOverview, // 設定 onChange 欄位的值或型別
    clickOpens: false, // 設定 clickOpens 欄位的值或型別
  }); // 結束 mount() 的目前區塊、參數或資料結構
  if (!datePicker) { // 檢查 (!datePicker)；成立時才執行此分支
    dateInput.value = initialDate; // 續接 mount() 的運算、回呼或參數：dateInput.value = initialDate;
    dateInput.addEventListener('change', loadOverview); // 綁定 change 事件，交由回呼處理使用者操作
  } // 結束 mount() 的目前區塊、參數或資料結構
  await loadOverview(); // 等待非同步操作完成後，才繼續同一流程
} // 結束 mount() 的目前區塊、參數或資料結構
