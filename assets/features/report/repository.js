import { client } from '../../core/client.js'; // 從 ../../core/client.js 載入相依介面，供問題回報使用
export const ReportRepository = { create: (args) => client.rpc('report_issue', args) }; // 呼叫 Supabase 資料庫函式，由伺服器處理權限與交易

import { invokeUserFunction } from '../../services/user-functions.js'; // 從 ../../services/user-functions.js 載入相依介面，供問題回報使用
export const notifyReport = (body) => invokeUserFunction('send-issue-email', body); // 宣告不可重新指定的 notifyReport，供notifyReport()使用
