import { client } from '../../core/client.js'; // 從 ../../core/client.js 載入相依介面，供問題回報處理使用
export const AdminRepository = { setStatus: (args) => client.rpc('admin_set_issue_status', args) }; // 呼叫 Supabase 資料庫函式，由伺服器處理權限與交易

export function loadReports({ isAdmin, status, selectedDate, nextDate }) { // 定義 loadReports()：處理 問題回報處理 的 loadReports 邏輯
  const columns = isAdmin // 宣告不可重新指定的 columns，供loadReports()使用
    ? 'id, reporter_id, description, status, notification_status, ' + // 續接 loadReports() 的運算、回呼或參數：? 'id, reporter_id, description, status, notification_status, ' +
      'notified_at, notification_error, created_at, resolved_at, resolved_by' // 提供 'notified_at, notification_error, created_at, resolved_at, resolved_by' 文字、路徑或資料欄位值
    : 'id, reporter_id, description, status, created_at, resolved_at, resolved_by'; // 續接 loadReports() 的運算、回呼或參數：: 'id, reporter_id, description, status, created_at, resolved_at, resolved_b…
  let query = client // 宣告可更新的 query，供loadReports()使用
    .from('issue_reports') // 選取 Supabase 的 issue_reports 資料表，後續串接查詢或寫入
    .select(columns) // 指定資料庫查詢欄位；後續篩選與排序仍屬同一查詢
    .order('created_at', { ascending: false }) // 呼叫 .order()，處理 問題回報處理 的 order 邏輯
    .limit(200); // 呼叫 .limit()，處理 問題回報處理 的 limit 邏輯

  if (status !== 'all') { // 檢查 (status !== 'all')；成立時才執行此分支
    query = query.eq('status', status); // 加入相等條件，只處理指定識別碼或欄位的資料
  } // 結束 loadReports() 的目前區塊、參數或資料結構
  if (selectedDate) { // 檢查 (selectedDate)；成立時才執行此分支
    query = query // 更新 query，保存本步處理結果
      .gte('created_at', `${selectedDate}T00:00:00+08:00`) // 呼叫 .gte()，處理 問題回報處理 的 gte 邏輯
      .lt('created_at', `${nextDate}T00:00:00+08:00`); // 呼叫 .lt()，處理 問題回報處理 的 lt 邏輯
  } // 結束 loadReports() 的目前區塊、參數或資料結構

  return query; // 回傳 query，交給 loadReports() 的呼叫端
} // 結束 loadReports() 的目前區塊、參數或資料結構
