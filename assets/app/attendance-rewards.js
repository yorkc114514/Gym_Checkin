import { FootprintsUI } from '../features/footprints/index.js'; // 載入已完成的足跡回呼
import { MonthlyNotice } from '../features/monthly/index.js'; // 載入已完成的月卡介面
export async function afterAttendance(kind, app, data) { // 定義中心的跨模組完成回呼
  await FootprintsUI.present(kind, app, data); // 簽到／簽退完成後顯示足跡
  if (kind === 'in') await MonthlyNotice.afterCheckIn(app, data); // 僅簽到時檢查上月成果卡
} // 結束簽到完成回呼
