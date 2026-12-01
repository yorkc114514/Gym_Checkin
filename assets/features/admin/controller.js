import { loadReports as queryReports } from './repository.js'; // 從 ./repository.js 載入相依介面，供問題回報處理使用
import { AdminRepository } from './repository.js'; // 從 ./repository.js 載入相依介面，供問題回報處理使用
import { createRecordDatePicker as appCreateRecordDatePicker } from '../../shared/ui/date-picker.js'; // 從 ../../shared/ui/date-picker.js 載入相依介面，供問題回報處理使用
import { formatDateTime as appFormatDateTime } from '../../shared/time.js'; // 從 ../../shared/time.js 載入相依介面，供問題回報處理使用
import { hideMessage as appHideMessage } from '../../shared/ui/messages.js'; // 從 ../../shared/ui/messages.js 載入相依介面，供問題回報處理使用
import { init as appInit } from '../auth/index.js'; // 從 ../auth/index.js 載入相依介面，供問題回報處理使用
import { loadAttendanceActiveDates as appLoadAttendanceActiveDates } from '../attendance/index.js'; // 從 ../attendance/index.js 載入相依介面，供問題回報處理使用
import { loadProfiles as appLoadProfiles } from '../profiles/index.js'; // 從 ../profiles/index.js 載入相依介面，供問題回報處理使用
import { nextDateString as appNextDateString } from '../../shared/time.js'; // 從 ../../shared/time.js 載入相依介面，供問題回報處理使用
import { setMessage as appSetMessage } from '../../shared/ui/messages.js'; // 從 ../../shared/ui/messages.js 載入相依介面，供問題回報處理使用
export async function mount() { // 定義 mount()：初始化頁面、綁定操作事件並載入資料
  const app = await appInit(); // 宣告不可重新指定的 app，供mount()使用
  if (!app) return; // 檢查 (!app) return;；成立時才執行此分支

  const filter = document.getElementById('issue-status-filter'); // 依元素 ID 或 CSS 選擇器取得頁面控制項
  const dateInput = document.getElementById('issue-date-filter'); // 依元素 ID 或 CSS 選擇器取得頁面控制項
  const dateSearchButton = document.getElementById('issue-date-search-button'); // 依元素 ID 或 CSS 選擇器取得頁面控制項
  const dateClearButton = document.getElementById('issue-date-clear-button'); // 依元素 ID 或 CSS 選擇器取得頁面控制項
  const refreshButton = document.getElementById('issue-refresh-button'); // 依元素 ID 或 CSS 選擇器取得頁面控制項
  const permissionNote = document.getElementById('issue-permission-note'); // 依元素 ID 或 CSS 選擇器取得頁面控制項
  const status = document.getElementById('issue-admin-status'); // 依元素 ID 或 CSS 選擇器取得頁面控制項
  const list = document.getElementById('issue-admin-list'); // 依元素 ID 或 CSS 選擇器取得頁面控制項
  const isAdmin = app.profile?.app_role === 'admin' && app.profile?.status === 'active'; // 宣告不可重新指定的 isAdmin，供mount()使用
  let datePicker = null; // 宣告可更新的 datePicker，供mount()使用

  permissionNote.textContent = isAdmin // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
    ? '你目前是管理員，可查看全部回報並變更處理狀態。' // 續接 mount() 的運算、回呼或參數：? '你目前是管理員，可查看全部回報並變更處理狀態。'
    : '你目前為檢視模式：可查看全部回報，但只有管理員能變更處理狀態。'; // 續接 mount() 的運算、回呼或參數：: '你目前為檢視模式：可查看全部回報，但只有管理員能變更處理狀態。';
  permissionNote.classList.add(isAdmin ? 'admin-mode' : 'viewer-mode'); // 新增、移除或切換 CSS 類別，更新顯示與選取狀態

  function setStatus(text, type = '') { // 定義 setStatus()：處理 問題回報處理 的 setStatus 邏輯
    status.textContent = text; // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
    status.className = `section-status${type ? ` ${type}` : ''}`; // 續接 setStatus() 的運算、回呼或參數：status.className = `section-status${type ? ` ${type}` : ''}`;
  } // 結束 setStatus() 的目前區塊、參數或資料結構

  function setBusy(isBusy) { // 定義 setBusy()：切換處理狀態並避免重複操作
    filter.disabled = isBusy; // 續接 setBusy() 的運算、回呼或參數：filter.disabled = isBusy;
    dateInput.disabled = isBusy; // 續接 setBusy() 的運算、回呼或參數：dateInput.disabled = isBusy;
    dateSearchButton.disabled = isBusy; // 續接 setBusy() 的運算、回呼或參數：dateSearchButton.disabled = isBusy;
    dateClearButton.disabled = isBusy; // 續接 setBusy() 的運算、回呼或參數：dateClearButton.disabled = isBusy;
    refreshButton.disabled = isBusy; // 續接 setBusy() 的運算、回呼或參數：refreshButton.disabled = isBusy;
    refreshButton.textContent = isBusy ? '讀取中……' : '重新整理'; // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
  } // 結束 setBusy() 的目前區塊、參數或資料結構

  function notificationLabel(report) { // 定義 notificationLabel()：處理 問題回報處理 的 notificationLabel 邏輯
    if (report.notification_status === 'sent') return 'Gmail 已寄出'; // 檢查 (report.notification_status === 'sent') return 'Gmail 已寄出';；成立時才執行此分支
    if (report.notification_status === 'failed') return 'Gmail 寄送失敗'; // 檢查 (report.notification_status === 'failed') return 'Gmail 寄送失敗';；成立時才執行此分支
    return 'Gmail 等待寄送'; // 回傳 'Gmail 等待寄送'，交給 notificationLabel() 的呼叫端
  } // 結束 notificationLabel() 的目前區塊、參數或資料結構

  async function changeIssueStatus(report, button) { // 定義 changeIssueStatus()：處理 問題回報處理 的 changeIssueStatus 邏輯
    const nextStatus = report.status === 'open' ? 'resolved' : 'open'; // 宣告不可重新指定的 nextStatus，供changeIssueStatus()使用
    const originalText = button.textContent; // 以純文字讀寫介面內容，避免把資料當成 HTML 執行

    button.disabled = true; // 續接 changeIssueStatus() 的運算、回呼或參數：button.disabled = true;
    button.textContent = '更新中……'; // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
    appSetMessage(nextStatus === 'resolved' ? '正在將問題標記為已解決……' : '正在重新開啟問題……'); // 呼叫 appSetMessage()，處理 問題回報處理 的 appSetMessage 邏輯

    const { error } = await AdminRepository.setStatus({ // 續接 changeIssueStatus() 的運算、回呼或參數：const { error } = await AdminRepository.setStatus({
      target_report_id: report.id, // 設定 target_report_id 欄位的值或型別
      target_status: nextStatus, // 設定 target_status 欄位的值或型別
    }); // 結束 changeIssueStatus() 的目前區塊、參數或資料結構

    if (error) { // 檢查 (error)；成立時才執行此分支
      console.error('Issue status update failed', error); // 把偵錯或測試資訊寫到開發者主控台
      appSetMessage(`更新失敗：${error.message}`, 'error'); // 呼叫 appSetMessage()，處理 問題回報處理 的 appSetMessage 邏輯
      button.disabled = false; // 續接 changeIssueStatus() 的運算、回呼或參數：button.disabled = false;
      button.textContent = originalText; // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
      return; // 提前結束 changeIssueStatus()，不再執行後續操作
    } // 結束 changeIssueStatus() 的目前區塊、參數或資料結構

    appSetMessage( // 呼叫 appSetMessage()，處理 問題回報處理 的 appSetMessage 邏輯
      nextStatus === 'resolved' ? '已將問題標記為已解決。' : '已重新開啟問題。', // 更新 nextStatus，保存本步處理結果
      'success', // 提供 'success', 文字、路徑或資料欄位值
    ); // 結束 changeIssueStatus() 的目前區塊、參數或資料結構
    await loadReports({ keepMessage: true }); // 等待非同步操作完成後，才繼續同一流程
  } // 結束 changeIssueStatus() 的目前區塊、參數或資料結構

  function renderReports(reports, profileMap) { // 定義 renderReports()：處理 問題回報處理 的 renderReports 邏輯
    list.replaceChildren(); // 替換容器內的子節點，清除舊畫面再放入新結果

    for (const report of reports) { // 依 for (const report of reports) 逐項處理或重複等待
      const row = document.createElement('li'); // 建立 li DOM 元素，供後續填值與插入
      const header = document.createElement('div'); // 建立 div DOM 元素，供後續填值與插入
      const reporterBlock = document.createElement('div'); // 建立 div DOM 元素，供後續填值與插入
      const reporterName = document.createElement('strong'); // 建立 strong DOM 元素，供後續填值與插入
      const createdTime = document.createElement('span'); // 建立 span DOM 元素，供後續填值與插入
      const reportStatus = document.createElement('span'); // 建立 span DOM 元素，供後續填值與插入
      const description = document.createElement('p'); // 建立 p DOM 元素，供後續填值與插入
      const meta = document.createElement('div'); // 建立 div DOM 元素，供後續填值與插入
      const resolution = document.createElement('span'); // 建立 span DOM 元素，供後續填值與插入
      const reporter = profileMap.get(report.reporter_id); // 宣告不可重新指定的 reporter，供renderReports()使用
      const resolver = profileMap.get(report.resolved_by); // 宣告不可重新指定的 resolver，供renderReports()使用

      row.className = report.status === 'resolved' ? 'admin-issue-row resolved' : 'admin-issue-row'; // 續接 renderReports() 的運算、回呼或參數：row.className = report.status === 'resolved' ? 'admin-issue-row resolved' : …
      header.className = 'admin-issue-header'; // 續接 renderReports() 的運算、回呼或參數：header.className = 'admin-issue-header';
      reporterBlock.className = 'admin-issue-reporter'; // 續接 renderReports() 的運算、回呼或參數：reporterBlock.className = 'admin-issue-reporter';
      createdTime.className = 'admin-issue-time'; // 續接 renderReports() 的運算、回呼或參數：createdTime.className = 'admin-issue-time';
      reportStatus.className = // 續接 renderReports() 的運算、回呼或參數：reportStatus.className =
        report.status === 'open' ? 'status-badge warning' : 'status-badge success'; // 續接 renderReports() 的運算、回呼或參數：report.status === 'open' ? 'status-badge warning' : 'status-badge success';
      description.className = 'admin-issue-description'; // 續接 renderReports() 的運算、回呼或參數：description.className = 'admin-issue-description';
      meta.className = 'admin-issue-meta'; // 續接 renderReports() 的運算、回呼或參數：meta.className = 'admin-issue-meta';
      resolution.className = 'resolution-detail'; // 續接 renderReports() 的運算、回呼或參數：resolution.className = 'resolution-detail';

      reporterName.textContent = reporter?.display_name || '未知使用者'; // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
      createdTime.textContent = `回報時間：${appFormatDateTime(report.created_at)}`; // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
      reportStatus.textContent = report.status === 'open' ? '待處理' : '已解決'; // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
      description.textContent = report.description; // 以純文字讀寫介面內容，避免把資料當成 HTML 執行

      if (report.status === 'resolved' && report.resolved_at) { // 檢查 (report.status === 'resolved' && report.resolved_at)；成立時才執行此分支
        resolution.textContent = // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
          `解決時間：${appFormatDateTime(report.resolved_at)}` + // 續接 renderReports() 的運算、回呼或參數：`解決時間：${appFormatDateTime(report.resolved_at)}` +
          `｜處理者：${resolver?.display_name || '未知管理員'}`; // 續接 renderReports() 的運算、回呼或參數：`｜處理者：${resolver?.display_name || '未知管理員'}`;
      } else { // 前一條件未成立時，執行 renderReports() 的另一分支
        resolution.textContent = '尚未標記為已解決'; // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
      } // 結束 renderReports() 的目前區塊、參數或資料結構

      reporterBlock.append(reporterName, createdTime); // 將建立的節點加入父容器，形成畫面內容
      header.append(reporterBlock, reportStatus); // 將建立的節點加入父容器，形成畫面內容
      meta.appendChild(resolution); // 將建立的節點加入父容器，形成畫面內容

      if (isAdmin) { // 檢查 (isAdmin)；成立時才執行此分支
        const notification = document.createElement('span'); // 建立 span DOM 元素，供後續填值與插入
        notification.className = // 續接 renderReports() 的運算、回呼或參數：notification.className =
          report.notification_status === 'failed' // 續接 renderReports() 的運算、回呼或參數：report.notification_status === 'failed'
            ? 'notification-state error' // 續接 renderReports() 的運算、回呼或參數：? 'notification-state error'
            : 'notification-state'; // 續接 renderReports() 的運算、回呼或參數：: 'notification-state';
        notification.textContent = notificationLabel(report); // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
        if (report.notification_status === 'failed' && report.notification_error) { // 檢查 (report.notification_status === 'failed' && report.notification_error)；成立時才執行此分支
          notification.title = report.notification_error; // 續接 renderReports() 的運算、回呼或參數：notification.title = report.notification_error;
          notification.textContent += `：${report.notification_error}`; // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
        } // 結束 renderReports() 的目前區塊、參數或資料結構
        meta.prepend(notification); // 呼叫 meta.prepend()，處理 問題回報處理 的 prepend 邏輯
      } // 結束 renderReports() 的目前區塊、參數或資料結構

      row.append(header, description, meta); // 將建立的節點加入父容器，形成畫面內容

      if (isAdmin) { // 檢查 (isAdmin)；成立時才執行此分支
        const actions = document.createElement('div'); // 建立 div DOM 元素，供後續填值與插入
        const actionButton = document.createElement('button'); // 建立 button DOM 元素，供後續填值與插入
        actions.className = 'admin-issue-actions'; // 續接 renderReports() 的運算、回呼或參數：actions.className = 'admin-issue-actions';
        actionButton.className = // 續接 renderReports() 的運算、回呼或參數：actionButton.className =
          report.status === 'open' // 續接 renderReports() 的運算、回呼或參數：report.status === 'open'
            ? 'primary-button issue-status-button' // 續接 renderReports() 的運算、回呼或參數：? 'primary-button issue-status-button'
            : 'secondary-button issue-status-button'; // 續接 renderReports() 的運算、回呼或參數：: 'secondary-button issue-status-button';
        actionButton.type = 'button'; // 續接 renderReports() 的運算、回呼或參數：actionButton.type = 'button';
        actionButton.textContent = report.status === 'open' ? '標記為已解決' : '重新開啟'; // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
        actionButton.addEventListener('click', () => { // 綁定 click 事件，交由回呼處理使用者操作
          changeIssueStatus(report, actionButton); // 呼叫 changeIssueStatus()，處理 問題回報處理 的 changeIssueStatus 邏輯
        }); // 結束 事件回呼() 的目前區塊、參數或資料結構
        actions.appendChild(actionButton); // 將建立的節點加入父容器，形成畫面內容
        row.appendChild(actions); // 將建立的節點加入父容器，形成畫面內容
      } // 結束 renderReports() 的目前區塊、參數或資料結構

      list.appendChild(row); // 將建立的節點加入父容器，形成畫面內容
    } // 結束 renderReports() 的目前區塊、參數或資料結構
  } // 結束 renderReports() 的目前區塊、參數或資料結構

  async function loadReports({ keepMessage = false } = {}) { // 定義 loadReports()：處理 問題回報處理 的 loadReports 邏輯
    const selectedDate = dateInput.value.trim(); // 宣告不可重新指定的 selectedDate，供loadReports()使用
    const nextDate = selectedDate ? appNextDateString(selectedDate) : null; // 宣告不可重新指定的 nextDate，供loadReports()使用
    if (selectedDate && !nextDate) { // 檢查 (selectedDate && !nextDate)；成立時才執行此分支
      setStatus('請選擇有效的回報日期。', 'error'); // 呼叫 setStatus()，處理 問題回報處理 的 setStatus 邏輯
      return; // 提前結束 loadReports()，不再執行後續操作
    } // 結束 loadReports() 的目前區塊、參數或資料結構

    setBusy(true); // 呼叫 setBusy()，切換處理狀態並避免重複操作
    setStatus('正在讀取問題回報……'); // 呼叫 setStatus()，處理 問題回報處理 的 setStatus 邏輯

    try { // 開始可捕捉例外的操作範圍
      const { data: reports, error } = await queryReports({ // 續接 loadReports() 的運算、回呼或參數：const { data: reports, error } = await queryReports({
        isAdmin, // 續接 loadReports() 的運算、回呼或參數：isAdmin,
        status: filter.value, // 設定 status 欄位的值或型別
        selectedDate, // 續接 loadReports() 的運算、回呼或參數：selectedDate,
        nextDate, // 續接 loadReports() 的運算、回呼或參數：nextDate,
      }); // 結束 loadReports() 的目前區塊、參數或資料結構
      if (error) throw error; // 檢查 (error) throw error;；成立時才執行此分支

      const profileIds = (reports || []).flatMap((report) => [ // 宣告不可重新指定的 profileIds，供事件回呼()使用
        report.reporter_id, // 續接 事件回呼() 的運算、回呼或參數：report.reporter_id,
        report.resolved_by, // 續接 事件回呼() 的運算、回呼或參數：report.resolved_by,
      ]); // 結束 事件回呼() 的目前區塊、參數或資料結構
      const profileMap = await appLoadProfiles(profileIds); // 宣告不可重新指定的 profileMap，供loadReports()使用

      renderReports(reports || [], profileMap); // 呼叫 renderReports()，處理 問題回報處理 的 renderReports 邏輯
      const rangeLabel = selectedDate ? `${selectedDate} ` : ''; // 宣告不可重新指定的 rangeLabel，供loadReports()使用
      setStatus( // 呼叫 setStatus()，處理 問題回報處理 的 setStatus 邏輯
        reports?.length // 續接 loadReports() 的運算、回呼或參數：reports?.length
          ? `已讀取 ${rangeLabel}${reports.length} 筆問題回報。` // 續接 loadReports() 的運算、回呼或參數：? `已讀取 ${rangeLabel}${reports.length} 筆問題回報。`
          : `${rangeLabel}沒有符合條件的問題回報。`, // 續接 loadReports() 的運算、回呼或參數：: `${rangeLabel}沒有符合條件的問題回報。`,
        reports?.length ? 'success' : '', // 續接 loadReports() 的運算、回呼或參數：reports?.length ? 'success' : '',
      ); // 結束 loadReports() 的目前區塊、參數或資料結構

      if (!keepMessage) appHideMessage(); // 檢查 (!keepMessage) appHideMessage();；成立時才執行此分支
    } catch (error) { // 捕捉上方操作的錯誤，進入失敗處理
      list.replaceChildren(); // 替換容器內的子節點，清除舊畫面再放入新結果
      console.error('Issue reports loading failed', error); // 把偵錯或測試資訊寫到開發者主控台
      setStatus(`讀取失敗：${error.message}`, 'error'); // 呼叫 setStatus()，處理 問題回報處理 的 setStatus 邏輯
      appSetMessage('無法讀取問題回報，請確認新版資料庫 migration 已完成。', 'error'); // 呼叫 appSetMessage()，處理 問題回報處理 的 appSetMessage 邏輯
    } finally { // 不論成功或失敗都執行收尾，釋放狀態或控制項
      setBusy(false); // 呼叫 setBusy()，切換處理狀態並避免重複操作
    } // 結束 loadReports() 的目前區塊、參數或資料結構
  } // 結束 loadReports() 的目前區塊、參數或資料結構

  async function loadAttendanceDates({ start, end }) { // 定義 loadAttendanceDates()：處理 問題回報處理 的 loadAttendanceDates 邏輯
    return appLoadAttendanceActiveDates(start, end); // 回傳 appLoadAttendanceActiveDates(start, end)，交給 loadAttendanceDates() 的呼叫端
  } // 結束 loadAttendanceDates() 的目前區塊、參數或資料結構

  datePicker = appCreateRecordDatePicker({ // 更新 datePicker，保存本步處理結果
    input: dateInput, // 設定 輸入資料 欄位的值或型別
    initialDate: null, // 設定 initialDate 欄位的值或型別
    loadActiveDates: loadAttendanceDates, // 設定 loadActiveDates 欄位的值或型別
    onChange: null, // 設定 onChange 欄位的值或型別
  }); // 結束 mount() 的目前區塊、參數或資料結構

  dateSearchButton.addEventListener('click', () => { // 綁定 click 事件，交由回呼處理使用者操作
    if (!dateInput.value) { // 檢查 (!dateInput.value)；成立時才執行此分支
      setStatus('請先點擊日期欄位選擇回報日期。', 'error'); // 呼叫 setStatus()，處理 問題回報處理 的 setStatus 邏輯
      return; // 提前結束 事件回呼()，不再執行後續操作
    } // 結束 事件回呼() 的目前區塊、參數或資料結構
    loadReports(); // 呼叫 loadReports()，處理 問題回報處理 的 loadReports 邏輯
  }); // 結束 事件回呼() 的目前區塊、參數或資料結構
  dateClearButton.addEventListener('click', () => { // 綁定 click 事件，交由回呼處理使用者操作
    if (datePicker) datePicker.clear(false); // 檢查 (datePicker) datePicker.clear(false);；成立時才執行此分支
    else dateInput.value = ''; // 前一條件未成立時，執行 事件回呼() 的另一分支
    loadReports(); // 呼叫 loadReports()，處理 問題回報處理 的 loadReports 邏輯
  }); // 結束 事件回呼() 的目前區塊、參數或資料結構
  refreshButton.addEventListener('click', () => loadReports()); // 綁定 click 事件，交由回呼處理使用者操作
  filter.addEventListener('change', () => loadReports()); // 綁定 change 事件，交由回呼處理使用者操作
  await loadReports(); // 等待非同步操作完成後，才繼續同一流程
} // 結束 mount() 的目前區塊、參數或資料結構
