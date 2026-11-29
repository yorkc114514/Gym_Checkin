import { taipeiDateString as appTaipeiDateString } from '../../shared/time.js'; // 從 ../../shared/time.js 載入相依介面，供簽到紀錄與預約的時間軸使用
import { clamp, durationLabel, dateBounds, assignLanes, STATUS_META } from './model.js'; // 從 ./model.js 載入相依介面，供簽到紀錄與預約的時間軸使用
export function createOverviewView({ // 定義 createOverviewView()：處理 簽到紀錄與預約的時間軸 的 createOverviewView 邏輯
  emptyState, // 續接 createOverviewView() 的運算、回呼或參數：emptyState,
  timeAxis, // 續接 createOverviewView() 的運算、回呼或參數：timeAxis,
  usageRows, // 續接 createOverviewView() 的運算、回呼或參數：usageRows,
  reservationRows, // 續接 createOverviewView() 的運算、回呼或參數：reservationRows,
  dialog, // 續接 createOverviewView() 的運算、回呼或參數：dialog,
  dialogTitle, // 續接 createOverviewView() 的運算、回呼或參數：dialogTitle,
  dialogBody, // 續接 createOverviewView() 的運算、回呼或參數：dialogBody,
}) { // 續接 createOverviewView() 的運算、回呼或參數：}) {
  function addDetail(term, description) { // 定義 addDetail()：處理 簽到紀錄與預約的時間軸 的 addDetail 邏輯
    const row = document.createElement('div'); // 建立 div DOM 元素，供後續填值與插入
    const label = document.createElement('dt'); // 建立 dt DOM 元素，供後續填值與插入
    const value = document.createElement('dd'); // 建立 dd DOM 元素，供後續填值與插入
    label.textContent = term; // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
    value.textContent = description || '—'; // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
    row.append(label, value); // 將建立的節點加入父容器，形成畫面內容
    return row; // 回傳 row，交給 addDetail() 的呼叫端
  } // 結束 addDetail() 的目前區塊、參數或資料結構

  function openDetails(title, meta, details) { // 定義 openDetails()：處理 簽到紀錄與預約的時間軸 的 openDetails 邏輯
    dialogTitle.textContent = title; // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
    dialogBody.replaceChildren(); // 替換容器內的子節點，清除舊畫面再放入新結果

    const badge = document.createElement('div'); // 建立 div DOM 元素，供後續填值與插入
    badge.className = `timeline-dialog-status ${meta.className}`; // 續接 openDetails() 的運算、回呼或參數：badge.className = `timeline-dialog-status ${meta.className}`;
    badge.textContent = meta.label; // 以純文字讀寫介面內容，避免把資料當成 HTML 執行

    const list = document.createElement('dl'); // 建立 dl DOM 元素，供後續填值與插入
    list.className = 'timeline-detail-list'; // 續接 openDetails() 的運算、回呼或參數：list.className = 'timeline-detail-list';
    details.forEach((detail) => list.appendChild(addDetail(detail[0], detail[1]))); // 將建立的節點加入父容器，形成畫面內容
    dialogBody.append(badge, list); // 將建立的節點加入父容器，形成畫面內容

    if (typeof dialog.showModal === 'function') dialog.showModal(); // 檢查 (typeof dialog.showModal === 'function') dialog.showModal();；成立時才執行此分支
    else dialog.setAttribute('open', ''); // 設定元素屬性或 ARIA 狀態，保持操作與無障礙資訊一致
  } // 結束 openDetails() 的目前區塊、參數或資料結構

  function closeDetails() { // 定義 closeDetails()：處理 簽到紀錄與預約的時間軸 的 closeDetails 邏輯
    if (typeof dialog.close === 'function') dialog.close(); // 檢查 (typeof dialog.close === 'function') dialog.close();；成立時才執行此分支
    else dialog.removeAttribute('open'); // 前一條件未成立時，執行 closeDetails() 的另一分支
  } // 結束 closeDetails() 的目前區塊、參數或資料結構

  function appendNowMarker(track, selectedDate) { // 定義 appendNowMarker()：處理 簽到紀錄與預約的時間軸 的 appendNowMarker 邏輯
    if (selectedDate !== appTaipeiDateString()) return; // 檢查 (selectedDate !== appTaipeiDateString()) return;；成立時才執行此分支
    const bounds = dateBounds(selectedDate); // 宣告不可重新指定的 bounds，供appendNowMarker()使用
    const nowMinute = clamp((Date.now() - bounds.startMs) / 60000, 0, 1440); // 宣告不可重新指定的 nowMinute，供appendNowMarker()使用
    const marker = document.createElement('span'); // 建立 span DOM 元素，供後續填值與插入
    marker.className = 'timeline-now-marker'; // 續接 appendNowMarker() 的運算、回呼或參數：marker.className = 'timeline-now-marker';
    marker.style.left = `${(nowMinute / 1440) * 100}%`; // 續接 appendNowMarker() 的運算、回呼或參數：marker.style.left = `${(nowMinute / 1440) * 100}%`;
    marker.setAttribute('aria-hidden', 'true'); // 設定元素屬性或 ARIA 狀態，保持操作與無障礙資訊一致
    track.appendChild(marker); // 將建立的節點加入父容器，形成畫面內容
  } // 結束 appendNowMarker() 的目前區塊、參數或資料結構

  function showUsageDetails(record) { // 定義 showUsageDetails()：處理 簽到紀錄與預約的時間軸 的 showUsageDetails 邏輯
    const meta = STATUS_META[record.status]; // 宣告不可重新指定的 meta，供showUsageDetails()使用
    const details = [ // 宣告不可重新指定的 details，供showUsageDetails()使用
      ['使用身分', record.role], // 續接 showUsageDetails() 的運算、回呼或參數：['使用身分', record.role],
      ['簽到時間', record.startLabel], // 續接 showUsageDetails() 的運算、回呼或參數：['簽到時間', record.startLabel],
      ['簽退時間', record.endLabel], // 續接 showUsageDetails() 的運算、回呼或參數：['簽退時間', record.endLabel],
      ['使用時長', durationLabel(record.duration)], // 續接 showUsageDetails() 的運算、回呼或參數：['使用時長', durationLabel(record.duration)],
    ]; // 結束 showUsageDetails() 的目前區塊、參數或資料結構

    if (record.checkoutMethod === 'assisted') { // 檢查 (record.checkoutMethod === 'assisted')；成立時才執行此分支
      details.push(['簽退方式', `由「${record.checkoutName}」協助簽退`]); // 呼叫 details.push()，處理 簽到紀錄與預約的時間軸 的 push 邏輯
    } else if (record.checkoutMethod === 'self') { // 前一條件未成立時，執行 showUsageDetails() 的另一分支
      details.push(['簽退方式', '本人簽退']); // 呼叫 details.push()，處理 簽到紀錄與預約的時間軸 的 push 邏輯
    } else { // 前一條件未成立時，執行 showUsageDetails() 的另一分支
      details.push(['簽退方式', '尚未簽退']); // 呼叫 details.push()，處理 簽到紀錄與預約的時間軸 的 push 邏輯
    } // 結束 showUsageDetails() 的目前區塊、參數或資料結構

    if (record.transferName) { // 檢查 (record.transferName)；成立時才執行此分支
      details.push(['責任交接', `已交接給「${record.transferName}」`]); // 呼叫 details.push()，處理 簽到紀錄與預約的時間軸 的 push 邏輯
    } // 結束 showUsageDetails() 的目前區塊、參數或資料結構

    if ( // 檢查 (；成立時才執行此分支
      record.trashChecked !== null || // 續接 showUsageDetails() 的運算、回呼或參數：record.trashChecked !== null ||
      record.acLightsChecked !== null || // 續接 showUsageDetails() 的運算、回呼或參數：record.acLightsChecked !== null ||
      record.dehumidifierChecked !== null // 續接 showUsageDetails() 的運算、回呼或參數：record.dehumidifierChecked !== null
    ) { // 續接 showUsageDetails() 的運算、回呼或參數：) {
      details.push([ // 呼叫 details.push()，處理 簽到紀錄與預約的時間軸 的 push 邏輯
        '設備檢查', // 提供 '設備檢查', 文字、路徑或資料欄位值
        `垃圾 ${record.trashChecked ? '✓' : '—'}｜` + // 續接 showUsageDetails() 的運算、回呼或參數：`垃圾 ${record.trashChecked ? '✓' : '—'}｜` +
          `冷氣與電燈 ${record.acLightsChecked ? '✓' : '—'}｜` + // 續接 showUsageDetails() 的運算、回呼或參數：`冷氣與電燈 ${record.acLightsChecked ? '✓' : '—'}｜` +
          `除濕機 ${record.dehumidifierChecked ? '✓' : '—'}`, // 續接 showUsageDetails() 的運算、回呼或參數：`除濕機 ${record.dehumidifierChecked ? '✓' : '—'}`,
      ]); // 結束 showUsageDetails() 的目前區塊、參數或資料結構
    } // 結束 showUsageDetails() 的目前區塊、參數或資料結構

    if (record.note) details.push(['備註', record.note]); // 檢查 (record.note) details.push(['備註', record.note]);；成立時才執行此分支
    openDetails(`使用者：${record.name}`, meta, details); // 呼叫 openDetails()，處理 簽到紀錄與預約的時間軸 的 openDetails 邏輯
  } // 結束 showUsageDetails() 的目前區塊、參數或資料結構

  function showReservationDetails(record) { // 定義 showReservationDetails()：處理 簽到紀錄與預約的時間軸 的 showReservationDetails 邏輯
    openDetails(`預約：${record.name}`, STATUS_META.reservation, [ // 呼叫 openDetails()，處理 簽到紀錄與預約的時間軸 的 openDetails 邏輯
      ['開始時間', record.allDay ? '當日 00:00' : record.startLabel], // 續接 showReservationDetails() 的運算、回呼或參數：['開始時間', record.allDay ? '當日 00:00' : record.startLabel],
      ['結束時間', record.allDay ? '當日 24:00' : record.endLabel], // 續接 showReservationDetails() 的運算、回呼或參數：['結束時間', record.allDay ? '當日 24:00' : record.endLabel],
      ['預約類型', record.allDay ? '全天活動' : '時段預約'], // 續接 showReservationDetails() 的運算、回呼或參數：['預約類型', record.allDay ? '全天活動' : '時段預約'],
    ]); // 結束 showReservationDetails() 的目前區塊、參數或資料結構
  } // 結束 showReservationDetails() 的目前區塊、參數或資料結構

  function createBar(record) { // 定義 createBar()：處理 簽到紀錄與預約的時間軸 的 createBar 邏輯
    const button = document.createElement('button'); // 建立 button DOM 元素，供後續填值與插入
    const meta = STATUS_META[record.status]; // 宣告不可重新指定的 meta，供createBar()使用
    const leftPercent = (record.start / 1440) * 100; // 宣告不可重新指定的 leftPercent，供createBar()使用
    const widthPercent = Math.max(0, ((record.end - record.start) / 1440) * 100); // 宣告不可重新指定的 widthPercent，供createBar()使用
    button.type = 'button'; // 續接 createBar() 的運算、回呼或參數：button.type = 'button';
    button.className = `timeline-bar ${meta.className}`; // 續接 createBar() 的運算、回呼或參數：button.className = `timeline-bar ${meta.className}`;
    button.style.left = `${leftPercent}%`; // 續接 createBar() 的運算、回呼或參數：button.style.left = `${leftPercent}%`;
    button.style.width = `${widthPercent}%`; // 續接 createBar() 的運算、回呼或參數：button.style.width = `${widthPercent}%`;
    button.style.top = `${9 + record.lane * 31}px`; // 續接 createBar() 的運算、回呼或參數：button.style.top = `${9 + record.lane * 31}px`;
    button.title = `${record.name}｜${record.startLabel}–${record.endLabel}｜${meta.label}`; // 續接 createBar() 的運算、回呼或參數：button.title = `${record.name}｜${record.startLabel}–${record.endLabel}｜${met…
    button.setAttribute('aria-label', button.title); // 設定元素屬性或 ARIA 狀態，保持操作與無障礙資訊一致
    button.addEventListener('click', () => { // 綁定 click 事件，交由回呼處理使用者操作
      if (record.kind === 'reservation') showReservationDetails(record); // 檢查 (record.kind === 'reservation') showReservationDetails(record);；成立時才執行此分支
      else showUsageDetails(record); // 前一條件未成立時，執行 事件回呼() 的另一分支
    }); // 結束 事件回呼() 的目前區塊、參數或資料結構
    return button; // 回傳 button，交給 createBar() 的呼叫端
  } // 結束 createBar() 的目前區塊、參數或資料結構

  function createTimelineRow(label, records, selectedDate, isReservation = false) { // 定義 createTimelineRow()：處理 簽到紀錄與預約的時間軸 的 createTimelineRow 邏輯
    const row = document.createElement('div'); // 建立 div DOM 元素，供後續填值與插入
    const stickyLabel = document.createElement('div'); // 建立 div DOM 元素，供後續填值與插入
    const track = document.createElement('div'); // 建立 div DOM 元素，供後續填值與插入
    const recordsWithLanes = assignLanes(records); // 宣告不可重新指定的 recordsWithLanes，供createTimelineRow()使用
    const laneCount = Math.max(1, ...recordsWithLanes.map((record) => record.laneCount)); // 宣告不可重新指定的 laneCount，供事件回呼()使用

    row.className = `timeline-row${isReservation ? ' reservation-row' : ''}`; // 續接 createTimelineRow() 的運算、回呼或參數：row.className = `timeline-row${isReservation ? ' reservation-row' : ''}`;
    stickyLabel.className = 'timeline-sticky-label timeline-person-label'; // 續接 createTimelineRow() 的運算、回呼或參數：stickyLabel.className = 'timeline-sticky-label timeline-person-label';
    track.className = 'timeline-track'; // 續接 createTimelineRow() 的運算、回呼或參數：track.className = 'timeline-track';
    stickyLabel.textContent = label; // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
    stickyLabel.title = label; // 續接 createTimelineRow() 的運算、回呼或參數：stickyLabel.title = label;
    track.style.height = `${Math.max(48, 18 + laneCount * 31)}px`; // 續接 createTimelineRow() 的運算、回呼或參數：track.style.height = `${Math.max(48, 18 + laneCount * 31)}px`;
    appendNowMarker(track, selectedDate); // 呼叫 appendNowMarker()，處理 簽到紀錄與預約的時間軸 的 appendNowMarker 邏輯
    recordsWithLanes.forEach((record) => track.appendChild(createBar(record))); // 將建立的節點加入父容器，形成畫面內容
    row.append(stickyLabel, track); // 將建立的節點加入父容器，形成畫面內容
    return row; // 回傳 row，交給 createTimelineRow() 的呼叫端
  } // 結束 createTimelineRow() 的目前區塊、參數或資料結構

  function renderAxis(selectedDate) { // 定義 renderAxis()：處理 簽到紀錄與預約的時間軸 的 renderAxis 邏輯
    timeAxis.replaceChildren(); // 替換容器內的子節點，清除舊畫面再放入新結果
    for (let minute = 0; minute <= 1440; minute += 60) { // 依 for (let minute = 0; minute <= 1440; minute += 60) 逐項處理或重複等待
      const label = document.createElement('span'); // 建立 span DOM 元素，供後續填值與插入
      const hour = minute / 60; // 宣告不可重新指定的 hour，供renderAxis()使用
      label.textContent = String(hour).padStart(2, '0'); // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
      label.style.left = `${(minute / 1440) * 100}%`; // 續接 renderAxis() 的運算、回呼或參數：label.style.left = `${(minute / 1440) * 100}%`;
      label.className = 'timeline-axis-tick'; // 續接 renderAxis() 的運算、回呼或參數：label.className = 'timeline-axis-tick';
      if (hour % 2 === 1) label.classList.add('timeline-axis-odd'); // 新增、移除或切換 CSS 類別，更新顯示與選取狀態
      if (minute === 0) label.classList.add('first'); // 新增、移除或切換 CSS 類別，更新顯示與選取狀態
      if (minute === 1440) label.classList.add('last'); // 新增、移除或切換 CSS 類別，更新顯示與選取狀態
      timeAxis.appendChild(label); // 將建立的節點加入父容器，形成畫面內容
    } // 結束 renderAxis() 的目前區塊、參數或資料結構
    appendNowMarker(timeAxis, selectedDate); // 呼叫 appendNowMarker()，處理 簽到紀錄與預約的時間軸 的 appendNowMarker 邏輯
  } // 結束 renderAxis() 的目前區塊、參數或資料結構

  function renderTimeline(usageRecords, reservations, selectedDate) { // 定義 renderTimeline()：處理 簽到紀錄與預約的時間軸 的 renderTimeline 邏輯
    usageRows.replaceChildren(); // 替換容器內的子節點，清除舊畫面再放入新結果
    reservationRows.replaceChildren(); // 替換容器內的子節點，清除舊畫面再放入新結果
    renderAxis(selectedDate); // 呼叫 renderAxis()，處理 簽到紀錄與預約的時間軸 的 renderAxis 邏輯

    const recordsByUser = new Map(); // 宣告不可重新指定的 recordsByUser，供renderTimeline()使用
    usageRecords.forEach((record) => { // 呼叫 usageRecords.forEach()，處理 簽到紀錄與預約的時間軸 的 forEach 邏輯
      const key = record.userId || record.name; // 宣告不可重新指定的 key，供事件回呼()使用
      if (!recordsByUser.has(key)) { // 檢查 (!recordsByUser.has(key))；成立時才執行此分支
        recordsByUser.set(key, { name: record.name, records: [] }); // 呼叫 recordsByUser.set()，處理 簽到紀錄與預約的時間軸 的 set 邏輯
      } // 結束 事件回呼() 的目前區塊、參數或資料結構
      recordsByUser.get(key).records.push(record); // 呼叫 recordsByUser.get()，處理 簽到紀錄與預約的時間軸 的 get 邏輯
    }); // 結束 事件回呼() 的目前區塊、參數或資料結構

    [...recordsByUser.values()] // 續接 renderTimeline() 的運算、回呼或參數：[...recordsByUser.values()]
      .sort((left, right) => { // 將資料逐筆轉換、篩選、排序或彙總，供本模組後續使用
        const leftStart = Math.min(...left.records.map((record) => record.start)); // 宣告不可重新指定的 leftStart，供事件回呼()使用
        const rightStart = Math.min(...right.records.map((record) => record.start)); // 宣告不可重新指定的 rightStart，供事件回呼()使用
        return leftStart - rightStart || left.name.localeCompare(right.name, 'zh-Hant'); // 回傳 leftStart - rightStart || left.name.localeCompare(right.name, 'zh-Hant')，交給 事件回呼() 的呼叫端
      }) // 結束 事件回呼() 的目前區塊、參數或資料結構
      .forEach((group) => { // 呼叫 .forEach()，處理 簽到紀錄與預約的時間軸 的 forEach 邏輯
        usageRows.appendChild(createTimelineRow(group.name, group.records, selectedDate)); // 將建立的節點加入父容器，形成畫面內容
      }); // 結束 事件回呼() 的目前區塊、參數或資料結構

    if (usageRecords.length === 0) { // 檢查 (usageRecords.length === 0)；成立時才執行此分支
      const noUsage = document.createElement('p'); // 建立 p DOM 元素，供後續填值與插入
      noUsage.className = 'timeline-section-empty'; // 續接 renderTimeline() 的運算、回呼或參數：noUsage.className = 'timeline-section-empty';
      noUsage.textContent = '當日沒有簽到紀錄。'; // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
      usageRows.appendChild(noUsage); // 將建立的節點加入父容器，形成畫面內容
    } // 結束 renderTimeline() 的目前區塊、參數或資料結構

    if (reservations.length > 0) { // 檢查 (reservations.length > 0)；成立時才執行此分支
      reservationRows.appendChild(createTimelineRow('📍預約', reservations, selectedDate, true)); // 將建立的節點加入父容器，形成畫面內容
    } else { // 前一條件未成立時，執行 renderTimeline() 的另一分支
      const noReservations = document.createElement('p'); // 建立 p DOM 元素，供後續填值與插入
      noReservations.className = 'timeline-section-empty'; // 續接 renderTimeline() 的運算、回呼或參數：noReservations.className = 'timeline-section-empty';
      noReservations.textContent = '當日沒有 Google Calendar 預約。'; // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
      reservationRows.appendChild(noReservations); // 將建立的節點加入父容器，形成畫面內容
    } // 結束 renderTimeline() 的目前區塊、參數或資料結構

    emptyState.classList.toggle('hidden', usageRecords.length > 0 || reservations.length > 0); // 新增、移除或切換 CSS 類別，更新顯示與選取狀態
  } // 結束 renderTimeline() 的目前區塊、參數或資料結構
  return { renderTimeline, closeDetails }; // 回傳 { renderTimeline, closeDetails }，交給 createOverviewView() 的呼叫端
} // 結束 createOverviewView() 的目前區塊、參數或資料結構
