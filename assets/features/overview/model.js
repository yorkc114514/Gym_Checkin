import { // 載入簽到紀錄與預約的時間軸所需的模組；多行匯入項目於後續列出
  nextDateString as appNextDateString, // 續接 簽到紀錄與預約的時間軸 的運算、回呼或參數：nextDateString as appNextDateString,
  taipeiDateString as appTaipeiDateString, // 續接 簽到紀錄與預約的時間軸 的運算、回呼或參數：taipeiDateString as appTaipeiDateString,
  formatTime as appFormatTime, // 續接 簽到紀錄與預約的時間軸 的運算、回呼或參數：formatTime as appFormatTime,
} from '../../shared/time.js'; // 續接 簽到紀錄與預約的時間軸 的運算、回呼或參數：} from '../../shared/time.js';
import { roleLabel as appRoleLabel } from '../../shared/profile-display.js'; // 從 ../../shared/profile-display.js 載入相依介面，供簽到紀錄與預約的時間軸使用
const OVERTIME_MINUTES = 120; // 宣告不可重新指定的 OVERTIME_MINUTES，供簽到紀錄與預約的時間軸使用
const STATUS_META = Object.freeze({ // 宣告不可重新指定的 STATUS_META，供簽到紀錄與預約的時間軸使用
  completed: { label: '已簽退', className: 'status-completed' }, // 設定 completed 欄位的值或型別
  ongoing: { label: '目前使用中', className: 'status-ongoing' }, // 設定 ongoing 欄位的值或型別
  overtime: { label: '超時或續借，請確認', className: 'status-overtime' }, // 設定 overtime 欄位的值或型別
  forgotten: { label: '忘記簽退／跨日強制結算', className: 'status-forgotten' }, // 設定 forgotten 欄位的值或型別
  reservation: { label: 'Google Calendar 預約', className: 'status-reservation' }, // 設定 reservation 欄位的值或型別
}); // 結束 簽到紀錄與預約的時間軸 的目前區塊、參數或資料結構

function clamp(value, minimum, maximum) { // 定義 clamp()：處理 簽到紀錄與預約的時間軸 的 clamp 邏輯
  return Math.min(maximum, Math.max(minimum, value)); // 回傳 Math.min(maximum, Math.max(minimum, value))，交給 clamp() 的呼叫端
} // 結束 clamp() 的目前區塊、參數或資料結構

function minutesToLabel(value) { // 定義 minutesToLabel()：處理 簽到紀錄與預約的時間軸 的 minutesToLabel 邏輯
  const minutes = clamp(Math.round(value), 0, 1440); // 宣告不可重新指定的 minutes，供minutesToLabel()使用
  if (minutes === 1440) return '24:00'; // 檢查 (minutes === 1440) return '24:00';；成立時才執行此分支
  const hour = Math.floor(minutes / 60); // 宣告不可重新指定的 hour，供minutesToLabel()使用
  const minute = minutes % 60; // 宣告不可重新指定的 minute，供minutesToLabel()使用
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`; // 回傳 `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`，交給 minutesToLabel() 的呼叫端
} // 結束 minutesToLabel() 的目前區塊、參數或資料結構

function durationLabel(minutes) { // 定義 durationLabel()：處理 簽到紀錄與預約的時間軸 的 durationLabel 邏輯
  const safeMinutes = Math.max(0, Math.round(minutes)); // 宣告不可重新指定的 safeMinutes，供durationLabel()使用
  const hours = Math.floor(safeMinutes / 60); // 宣告不可重新指定的 hours，供durationLabel()使用
  const remainingMinutes = safeMinutes % 60; // 宣告不可重新指定的 remainingMinutes，供durationLabel()使用
  return hours > 0 ? `${hours} 小時 ${remainingMinutes} 分鐘` : `${remainingMinutes} 分鐘`; // 回傳 hours > 0 ? `${hours} 小時 ${remainingMinutes} 分鐘` : `${remainingMinutes} 分鐘`，交給 durationLabel() 的呼叫端
} // 結束 durationLabel() 的目前區塊、參數或資料結構

function previousDateString(dateString) { // 定義 previousDateString()：處理 簽到紀錄與預約的時間軸 的 previousDateString 邏輯
  if (!appNextDateString(dateString)) return null; // 檢查 (!appNextDateString(dateString)) return null;；成立時才執行此分支
  const [year, month, day] = dateString.split('-').map(Number); // 將資料逐筆轉換、篩選、排序或彙總，供本模組後續使用
  return new Date(Date.UTC(year, month - 1, day - 1)).toISOString().slice(0, 10); // 回傳 new Date(Date.UTC(year, month - 1, day - 1)).toISOString().slice(0, 10)，交給 previousDateString() 的呼叫端
} // 結束 previousDateString() 的目前區塊、參數或資料結構

function dateBounds(dateString) { // 定義 dateBounds()：處理 簽到紀錄與預約的時間軸 的 dateBounds 邏輯
  const nextDate = appNextDateString(dateString); // 宣告不可重新指定的 nextDate，供dateBounds()使用
  if (!nextDate) return null; // 檢查 (!nextDate) return null;；成立時才執行此分支
  const start = `${dateString}T00:00:00+08:00`; // 宣告不可重新指定的 start，供dateBounds()使用
  const end = `${nextDate}T00:00:00+08:00`; // 宣告不可重新指定的 end，供dateBounds()使用
  return { // 回傳 {，交給 dateBounds() 的呼叫端
    start, // 續接 dateBounds() 的運算、回呼或參數：start,
    end, // 續接 dateBounds() 的運算、回呼或參數：end,
    startMs: Date.parse(start), // 設定 startMs 欄位的值或型別
    endMs: Date.parse(end), // 設定 endMs 欄位的值或型別
  }; // 結束 dateBounds() 的目前區塊、參數或資料結構
} // 結束 dateBounds() 的目前區塊、參數或資料結構

function usageStatus(record) { // 定義 usageStatus()：處理 簽到紀錄與預約的時間軸 的 usageStatus 邏輯
  if (record.isForcedCheckout) return 'forgotten'; // 檢查 (record.isForcedCheckout) return 'forgotten';；成立時才執行此分支
  if (record.duration > OVERTIME_MINUTES) return 'overtime'; // 檢查 (record.duration > OVERTIME_MINUTES) return 'overtime';；成立時才執行此分支
  if (record.isOngoing) return 'ongoing'; // 檢查 (record.isOngoing) return 'ongoing';；成立時才執行此分支
  return 'completed'; // 回傳 'completed'，交給 usageStatus() 的呼叫端
} // 結束 usageStatus() 的目前區塊、參數或資料結構

function normalizeUsageRecord(session, profileMap, selectedDate, bounds) { // 定義 normalizeUsageRecord()：處理 簽到紀錄與預約的時間軸 的 normalizeUsageRecord 邏輯
  const startMs = Date.parse(session.checked_in_at); // 宣告不可重新指定的 startMs，供normalizeUsageRecord()使用
  const start = clamp((startMs - bounds.startMs) / 60000, 0, 1440); // 宣告不可重新指定的 start，供normalizeUsageRecord()使用
  const selectedIsToday = selectedDate === appTaipeiDateString(); // 宣告不可重新指定的 selectedIsToday，供normalizeUsageRecord()使用
  const checkedOutMs = session.checked_out_at ? Date.parse(session.checked_out_at) : null; // 宣告不可重新指定的 checkedOutMs，供normalizeUsageRecord()使用
  let end; // 宣告可更新的 end，供normalizeUsageRecord()使用
  let endLabel; // 宣告可更新的 endLabel，供normalizeUsageRecord()使用
  let isOngoing = false; // 宣告可更新的 isOngoing，供normalizeUsageRecord()使用
  let isForcedCheckout = false; // 宣告可更新的 isForcedCheckout，供normalizeUsageRecord()使用

  if (Number.isFinite(checkedOutMs)) { // 檢查 (Number.isFinite(checkedOutMs))；成立時才執行此分支
    if (checkedOutMs >= bounds.endMs) { // 檢查 (checkedOutMs >= bounds.endMs)；成立時才執行此分支
      end = 1440; // 更新 end，保存本步處理結果
      endLabel = '24:00（跨日結算）'; // 更新 endLabel，保存本步處理結果
      isForcedCheckout = true; // 更新 isForcedCheckout，保存本步處理結果
    } else { // 前一條件未成立時，執行 normalizeUsageRecord() 的另一分支
      end = clamp((checkedOutMs - bounds.startMs) / 60000, start, 1440); // 更新 end，保存本步處理結果
      endLabel = appFormatTime(session.checked_out_at); // 更新 endLabel，保存本步處理結果
    } // 結束 normalizeUsageRecord() 的目前區塊、參數或資料結構
  } else if (selectedIsToday) { // 前一條件未成立時，執行 normalizeUsageRecord() 的另一分支
    end = clamp((Date.now() - bounds.startMs) / 60000, start, 1440); // 更新 end，保存本步處理結果
    endLabel = `${minutesToLabel(end)}（尚未簽退）`; // 更新 endLabel，保存本步處理結果
    isOngoing = true; // 更新 isOngoing，保存本步處理結果
  } else { // 前一條件未成立時，執行 normalizeUsageRecord() 的另一分支
    end = 1440; // 更新 end，保存本步處理結果
    endLabel = '24:00（強制結算）'; // 更新 endLabel，保存本步處理結果
    isForcedCheckout = true; // 更新 isForcedCheckout，保存本步處理結果
  } // 結束 normalizeUsageRecord() 的目前區塊、參數或資料結構

  const record = { // 宣告不可重新指定的 單筆紀錄，供normalizeUsageRecord()使用
    kind: 'usage', // 設定 kind 欄位的值或型別
    id: session.id, // 設定 id 欄位的值或型別
    userId: session.user_id, // 設定 userId 欄位的值或型別
    name: profileMap.get(session.user_id)?.display_name || '未知使用者', // 設定 name 欄位的值或型別
    role: appRoleLabel(session.gym_role), // 設定 role 欄位的值或型別
    start, // 續接 normalizeUsageRecord() 的運算、回呼或參數：start,
    end, // 續接 normalizeUsageRecord() 的運算、回呼或參數：end,
    startLabel: appFormatTime(session.checked_in_at), // 設定 startLabel 欄位的值或型別
    endLabel, // 續接 normalizeUsageRecord() 的運算、回呼或參數：endLabel,
    duration: Math.max(0, end - start), // 設定 duration 欄位的值或型別
    isOngoing, // 續接 normalizeUsageRecord() 的運算、回呼或參數：isOngoing,
    isForcedCheckout, // 續接 normalizeUsageRecord() 的運算、回呼或參數：isForcedCheckout,
    checkoutMethod: session.checkout_method, // 設定 checkoutMethod 欄位的值或型別
    checkoutName: profileMap.get(session.checked_out_by)?.display_name || '未知使用者', // 設定 checkoutName 欄位的值或型別
    transferName: profileMap.get(session.transferred_to)?.display_name || '', // 設定 transferName 欄位的值或型別
    trashChecked: session.trash_checked, // 設定 trashChecked 欄位的值或型別
    acLightsChecked: session.ac_lights_checked, // 設定 acLightsChecked 欄位的值或型別
    dehumidifierChecked: session.dehumidifier_checked, // 設定 dehumidifierChecked 欄位的值或型別
    note: session.note || '', // 設定 note 欄位的值或型別
  }; // 結束 normalizeUsageRecord() 的目前區塊、參數或資料結構
  record.status = usageStatus(record); // 續接 normalizeUsageRecord() 的運算、回呼或參數：record.status = usageStatus(record);
  return record; // 回傳 record，交給 normalizeUsageRecord() 的呼叫端
} // 結束 normalizeUsageRecord() 的目前區塊、參數或資料結構

function normalizeReservation(calendarEvent) { // 定義 normalizeReservation()：處理 簽到紀錄與預約的時間軸 的 normalizeReservation 邏輯
  return { // 回傳 {，交給 normalizeReservation() 的呼叫端
    kind: 'reservation', // 設定 kind 欄位的值或型別
    id: calendarEvent.id || '', // 設定 id 欄位的值或型別
    name: calendarEvent.title || '未命名預約', // 設定 name 欄位的值或型別
    start: clamp(Number(calendarEvent.start_minute) || 0, 0, 1440), // 設定 start 欄位的值或型別
    end: clamp(Number(calendarEvent.end_minute) || 0, 0, 1440), // 設定 end 欄位的值或型別
    startLabel: calendarEvent.start_label || '—', // 設定 startLabel 欄位的值或型別
    endLabel: calendarEvent.end_label || '—', // 設定 endLabel 欄位的值或型別
    allDay: Boolean(calendarEvent.all_day), // 設定 allDay 欄位的值或型別
    status: 'reservation', // 設定 status 欄位的值或型別
  }; // 結束 normalizeReservation() 的目前區塊、參數或資料結構
} // 結束 normalizeReservation() 的目前區塊、參數或資料結構

function assignLanes(records) { // 定義 assignLanes()：處理 簽到紀錄與預約的時間軸 的 assignLanes 邏輯
  const laneEnds = []; // 宣告不可重新指定的 laneEnds，供assignLanes()使用
  return records // 回傳 records，交給 assignLanes() 的呼叫端
    .slice() // 呼叫 .slice()，處理 簽到紀錄與預約的時間軸 的 slice 邏輯
    .sort((left, right) => left.start - right.start || left.end - right.end) // 將資料逐筆轉換、篩選、排序或彙總，供本模組後續使用
    .map((record) => { // 將資料逐筆轉換、篩選、排序或彙總，供本模組後續使用
      let lane = laneEnds.findIndex((end) => record.start >= end); // 宣告可更新的 lane，供事件回呼()使用
      if (lane === -1) lane = laneEnds.length; // 檢查 (lane === -1) lane = laneEnds.length;；成立時才執行此分支
      laneEnds[lane] = record.end; // 續接 事件回呼() 的運算、回呼或參數：laneEnds[lane] = record.end;
      return { ...record, lane, laneCount: 0 }; // 回傳 { ...record, lane, laneCount: 0 }，交給 事件回呼() 的呼叫端
    }) // 結束 事件回呼() 的目前區塊、參數或資料結構
    .map((record) => ({ ...record, laneCount: Math.max(1, laneEnds.length) })); // 將資料逐筆轉換、篩選、排序或彙總，供本模組後續使用
} // 結束 assignLanes() 的目前區塊、參數或資料結構
export { // 匯出本模組的公開介面，供其他頁面引用
  clamp, // 續接 簽到紀錄與預約的時間軸 的運算、回呼或參數：clamp,
  minutesToLabel, // 續接 簽到紀錄與預約的時間軸 的運算、回呼或參數：minutesToLabel,
  durationLabel, // 續接 簽到紀錄與預約的時間軸 的運算、回呼或參數：durationLabel,
  previousDateString, // 續接 簽到紀錄與預約的時間軸 的運算、回呼或參數：previousDateString,
  dateBounds, // 續接 簽到紀錄與預約的時間軸 的運算、回呼或參數：dateBounds,
  usageStatus, // 續接 簽到紀錄與預約的時間軸 的運算、回呼或參數：usageStatus,
  normalizeUsageRecord, // 續接 簽到紀錄與預約的時間軸 的運算、回呼或參數：normalizeUsageRecord,
  normalizeReservation, // 續接 簽到紀錄與預約的時間軸 的運算、回呼或參數：normalizeReservation,
  assignLanes, // 續接 簽到紀錄與預約的時間軸 的運算、回呼或參數：assignLanes,
  STATUS_META, // 續接 簽到紀錄與預約的時間軸 的運算、回呼或參數：STATUS_META,
}; // 結束 簽到紀錄與預約的時間軸 的目前區塊、參數或資料結構
