import { loadCalendarEvents } from './repository.js'; // 從 ./repository.js 載入相依介面，供Google Calendar 預約使用
import { createRecordDatePicker as appCreateRecordDatePicker } from '../../shared/ui/date-picker.js'; // 從 ../../shared/ui/date-picker.js 載入相依介面，供Google Calendar 預約使用
import { functionErrorMessage as appFunctionErrorMessage } from '../../services/user-functions.js'; // 從 ../../services/user-functions.js 載入相依介面，供Google Calendar 預約使用
import { init as appInit } from '../auth/index.js'; // 從 ../auth/index.js 載入相依介面，供Google Calendar 預約使用
import { loadAttendanceActiveDates as appLoadAttendanceActiveDates } from '../attendance/index.js'; // 從 ../attendance/index.js 載入相依介面，供Google Calendar 預約使用
import { nextDateString as appNextDateString } from '../../shared/time.js'; // 從 ../../shared/time.js 載入相依介面，供Google Calendar 預約使用
import { taipeiDateString as appTaipeiDateString } from '../../shared/time.js'; // 從 ../../shared/time.js 載入相依介面，供Google Calendar 預約使用
export async function mount() { // 定義 mount()：初始化頁面、綁定操作事件並載入資料
  const app = await appInit(); // 宣告不可重新指定的 app，供mount()使用
  if (!app) return; // 檢查 (!app) return;；成立時才執行此分支

  const dateInput = document.getElementById('calendar-date'); // 依元素 ID 或 CSS 選擇器取得頁面控制項
  const refreshButton = document.getElementById('calendar-refresh-button'); // 依元素 ID 或 CSS 選擇器取得頁面控制項
  const status = document.getElementById('calendar-status'); // 依元素 ID 或 CSS 選擇器取得頁面控制項
  const list = document.getElementById('calendar-list'); // 依元素 ID 或 CSS 選擇器取得頁面控制項
  let datePicker = null; // 宣告可更新的 datePicker，供mount()使用

  function setStatus(text, type = '') { // 定義 setStatus()：處理 Google Calendar 預約 的 setStatus 邏輯
    status.textContent = text; // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
    status.className = `section-status${type ? ` ${type}` : ''}`; // 續接 setStatus() 的運算、回呼或參數：status.className = `section-status${type ? ` ${type}` : ''}`;
  } // 結束 setStatus() 的目前區塊、參數或資料結構

  function setBusy(isBusy) { // 定義 setBusy()：切換處理狀態並避免重複操作
    dateInput.disabled = isBusy; // 續接 setBusy() 的運算、回呼或參數：dateInput.disabled = isBusy;
    refreshButton.disabled = isBusy; // 續接 setBusy() 的運算、回呼或參數：refreshButton.disabled = isBusy;
    refreshButton.textContent = isBusy ? '讀取中……' : '查看預約'; // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
  } // 結束 setBusy() 的目前區塊、參數或資料結構

  function renderEvents(events) { // 定義 renderEvents()：處理 Google Calendar 預約 的 renderEvents 邏輯
    list.replaceChildren(); // 替換容器內的子節點，清除舊畫面再放入新結果

    for (const calendarEvent of events) { // 依 for (const calendarEvent of events) 逐項處理或重複等待
      const row = document.createElement('li'); // 建立 li DOM 元素，供後續填值與插入
      const time = document.createElement('div'); // 建立 div DOM 元素，供後續填值與插入
      const details = document.createElement('div'); // 建立 div DOM 元素，供後續填值與插入
      const title = document.createElement('strong'); // 建立 strong DOM 元素，供後續填值與插入

      row.className = 'calendar-event'; // 續接 renderEvents() 的運算、回呼或參數：row.className = 'calendar-event';
      time.className = 'calendar-event-time'; // 續接 renderEvents() 的運算、回呼或參數：time.className = 'calendar-event-time';
      details.className = 'calendar-event-title'; // 續接 renderEvents() 的運算、回呼或參數：details.className = 'calendar-event-title';
      time.textContent = calendarEvent.all_day // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
        ? '全天' // 續接 renderEvents() 的運算、回呼或參數：? '全天'
        : `${calendarEvent.start_label}–${calendarEvent.end_label}`; // 續接 renderEvents() 的運算、回呼或參數：: `${calendarEvent.start_label}–${calendarEvent.end_label}`;
      title.textContent = calendarEvent.title || '未命名預約'; // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
      details.appendChild(title); // 將建立的節點加入父容器，形成畫面內容

      if (calendarEvent.all_day) { // 檢查 (calendarEvent.all_day)；成立時才執行此分支
        const badge = document.createElement('span'); // 建立 span DOM 元素，供後續填值與插入
        badge.textContent = '全天活動'; // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
        details.appendChild(document.createElement('br')); // 建立 br DOM 元素，供後續填值與插入
        details.appendChild(badge); // 將建立的節點加入父容器，形成畫面內容
      } // 結束 renderEvents() 的目前區塊、參數或資料結構

      row.append(time, details); // 將建立的節點加入父容器，形成畫面內容
      list.appendChild(row); // 將建立的節點加入父容器，形成畫面內容
    } // 結束 renderEvents() 的目前區塊、參數或資料結構
  } // 結束 renderEvents() 的目前區塊、參數或資料結構

  async function loadEvents() { // 定義 loadEvents()：處理 Google Calendar 預約 的 loadEvents 邏輯
    const selectedDate = dateInput.value; // 宣告不可重新指定的 selectedDate，供loadEvents()使用
    if (!appNextDateString(selectedDate)) { // 檢查 (!appNextDateString(selectedDate))；成立時才執行此分支
      setStatus('請先選擇有效日期。', 'error'); // 呼叫 setStatus()，處理 Google Calendar 預約 的 setStatus 邏輯
      return; // 提前結束 loadEvents()，不再執行後續操作
    } // 結束 loadEvents() 的目前區塊、參數或資料結構

    setBusy(true); // 呼叫 setBusy()，切換處理狀態並避免重複操作
    setStatus('正在讀取 Google Calendar……'); // 呼叫 setStatus()，處理 Google Calendar 預約 的 setStatus 邏輯

    try { // 開始可捕捉例外的操作範圍
      const { data, error } = await loadCalendarEvents({ date: selectedDate }); // 續接 loadEvents() 的運算、回呼或參數：const { data, error } = await loadCalendarEvents({ date: selectedDate });

      if (error) throw error; // 檢查 (error) throw error;；成立時才執行此分支
      if (!data?.ok || !Array.isArray(data.events)) { // 檢查 (!data?.ok || !Array.isArray(data.events))；成立時才執行此分支
        throw new Error(data?.error || 'Calendar Function 回傳格式不正確'); // 中止目前流程並交出錯誤，讓呼叫端或 catch 顯示失敗原因
      } // 結束 loadEvents() 的目前區塊、參數或資料結構

      renderEvents(data.events); // 呼叫 renderEvents()，處理 Google Calendar 預約 的 renderEvents 邏輯
      setStatus( // 呼叫 setStatus()，處理 Google Calendar 預約 的 setStatus 邏輯
        data.events.length > 0 ? `已讀取 ${data.events.length} 筆預約。` : '此日期沒有預約。', // 續接 loadEvents() 的運算、回呼或參數：data.events.length > 0 ? `已讀取 ${data.events.length} 筆預約。` : '此日期沒有預約。',
        data.events.length > 0 ? 'success' : '', // 續接 loadEvents() 的運算、回呼或參數：data.events.length > 0 ? 'success' : '',
      ); // 結束 loadEvents() 的目前區塊、參數或資料結構
    } catch (error) { // 捕捉上方操作的錯誤，進入失敗處理
      list.replaceChildren(); // 替換容器內的子節點，清除舊畫面再放入新結果
      console.error('Calendar loading failed', error); // 把偵錯或測試資訊寫到開發者主控台
      const message = await appFunctionErrorMessage(error, '暫時無法讀取 Google Calendar'); // 宣告不可重新指定的 message，供loadEvents()使用
      setStatus(`讀取失敗：${message}`, 'error'); // 呼叫 setStatus()，處理 Google Calendar 預約 的 setStatus 邏輯
    } finally { // 不論成功或失敗都執行收尾，釋放狀態或控制項
      setBusy(false); // 呼叫 setBusy()，切換處理狀態並避免重複操作
    } // 結束 loadEvents() 的目前區塊、參數或資料結構
  } // 結束 loadEvents() 的目前區塊、參數或資料結構

  async function loadActiveDates({ start, end }) { // 定義 loadActiveDates()：處理 Google Calendar 預約 的 loadActiveDates 邏輯
    return appLoadAttendanceActiveDates(start, end); // 回傳 appLoadAttendanceActiveDates(start, end)，交給 loadActiveDates() 的呼叫端
  } // 結束 loadActiveDates() 的目前區塊、參數或資料結構

  const initialDate = appTaipeiDateString(); // 宣告不可重新指定的 initialDate，供mount()使用
  datePicker = appCreateRecordDatePicker({ // 更新 datePicker，保存本步處理結果
    input: dateInput, // 設定 輸入資料 欄位的值或型別
    initialDate, // 續接 mount() 的運算、回呼或參數：initialDate,
    loadActiveDates, // 續接 mount() 的運算、回呼或參數：loadActiveDates,
    onChange: loadEvents, // 設定 onChange 欄位的值或型別
  }); // 結束 mount() 的目前區塊、參數或資料結構
  if (!datePicker) { // 檢查 (!datePicker)；成立時才執行此分支
    dateInput.value = initialDate; // 續接 mount() 的運算、回呼或參數：dateInput.value = initialDate;
    dateInput.addEventListener('change', loadEvents); // 綁定 change 事件，交由回呼處理使用者操作
  } // 結束 mount() 的目前區塊、參數或資料結構
  refreshButton.addEventListener('click', loadEvents); // 綁定 click 事件，交由回呼處理使用者操作
  await loadEvents(); // 等待非同步操作完成後，才繼續同一流程
} // 結束 mount() 的目前區塊、參數或資料結構
