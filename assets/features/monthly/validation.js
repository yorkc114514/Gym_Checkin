import { MonthlyMetrics } from './metrics.js'; // 從 ./metrics.js 載入相依介面，供月度成果卡使用
import { validID, validDate, validMonth, nonnegative } from '../../shared/validation.js'; // 從 ../../shared/validation.js 載入相依介面，供月度成果卡使用
import { round } from '../../shared/numbers.js'; // 從 ../../shared/numbers.js 載入相依介面，供月度成果卡使用
export function card(r, userId) { // 定義 card()：處理 月度成果卡 的 card 邏輯
  if ( // 檢查 (；成立時才執行此分支
    !r || // 續接 card() 的運算、回呼或參數：!r ||
    !validID(userId) || // 續接 card() 的運算、回呼或參數：!validID(userId) ||
    r.userId !== userId || // 續接 card() 的運算、回呼或參數：r.userId !== userId ||
    !validMonth(r.month) || // 續接 card() 的運算、回呼或參數：!validMonth(r.month) ||
    typeof r.name !== 'string' || // 續接 card() 的運算、回呼或參數：typeof r.name !== 'string' ||
    r.name.length > 200 || // 續接 card() 的運算、回呼或參數：r.name.length > 200 ||
    !Number.isSafeInteger(r.createdAt) || // 續接 card() 的運算、回呼或參數：!Number.isSafeInteger(r.createdAt) ||
    r.createdAt < 0 || // 續接 card() 的運算、回呼或參數：r.createdAt < 0 ||
    !validDate(r.triggerDate) || // 續接 card() 的運算、回呼或參數：!validDate(r.triggerDate) ||
    MonthlyMetrics.previousMonth(r.triggerDate) !== r.month // 呼叫 MonthlyMetrics.previousMonth()，處理 月度成果卡 的 previousMonth 邏輯
  ) // 結束 card() 的目前區塊、參數或資料結構
    throw Error('月度卡格式或帳號不符。'); // 中止目前流程並交出錯誤，讓呼叫端或 catch 顯示失敗原因
  const s = r.summary; // 宣告不可重新指定的 s，供card()使用
  if ( // 檢查 (；成立時才執行此分支
    !s || // 續接 card() 的運算、回呼或參數：!s ||
    !nonnegative(s.volume) || // 續接 card() 的運算、回呼或參數：!nonnegative(s.volume) ||
    s.volume > 2e12 || // 續接 card() 的運算、回呼或參數：s.volume > 2e12 ||
    !['trainingDays', 'visits', 'weightDays', 'sets'].every( // 續接 card() 的運算、回呼或參數：!['trainingDays', 'visits', 'weightDays', 'sets'].every(
      (k) => Number.isSafeInteger(s[k]) && s[k] >= 0, // 續接 事件回呼() 的運算、回呼或參數：(k) => Number.isSafeInteger(s[k]) && s[k] >= 0,
    ) || // 續接 card() 的運算、回呼或參數：) ||
    s.trainingDays > 31 || // 續接 card() 的運算、回呼或參數：s.trainingDays > 31 ||
    s.visits > 31 || // 續接 card() 的運算、回呼或參數：s.visits > 31 ||
    s.weightDays > 31 || // 續接 card() 的運算、回呼或參數：s.weightDays > 31 ||
    s.sets > 1000000 // 續接 card() 的運算、回呼或參數：s.sets > 1000000
  ) // 結束 card() 的目前區塊、參數或資料結構
    throw Error('成果統計格式不正確。'); // 中止目前流程並交出錯誤，讓呼叫端或 catch 顯示失敗原因
  function point(p) { // 定義 point()：處理 月度成果卡 的 point 邏輯
    if ( // 檢查 (；成立時才執行此分支
      !p || // 續接 point() 的運算、回呼或參數：!p ||
      !validDate(p.date) || // 續接 point() 的運算、回呼或參數：!validDate(p.date) ||
      !p.date.startsWith(r.month) || // 續接 point() 的運算、回呼或參數：!p.date.startsWith(r.month) ||
      !Number.isFinite(p.kg) || // 續接 point() 的運算、回呼或參數：!Number.isFinite(p.kg) ||
      p.kg <= 0 || // 續接 point() 的運算、回呼或參數：p.kg <= 0 ||
      p.kg > 1000 // 續接 point() 的運算、回呼或參數：p.kg > 1000
    ) // 結束 point() 的目前區塊、參數或資料結構
      throw Error('體重成果格式不正確。'); // 中止目前流程並交出錯誤，讓呼叫端或 catch 顯示失敗原因
    return { date: p.date, kg: p.kg }; // 回傳 { date: p.date, kg: p.kg }，交給 point() 的呼叫端
  } // 結束 point() 的目前區塊、參數或資料結構
  const start = s.weightDays ? point(s.weightStart) : null, // 宣告不可重新指定的 start，供card()使用
    end = s.weightDays ? point(s.weightEnd) : null; // 更新 end，保存本步處理結果
  if ( // 檢查 (；成立時才執行此分支
    (s.weightDays === 0 && (s.weightStart !== null || s.weightEnd !== null)) || // 續接 card() 的運算、回呼或參數：(s.weightDays === 0 && (s.weightStart !== null || s.weightEnd !== null)) ||
    (s.weightDays === 1 && (start.date !== end.date || start.kg !== end.kg)) || // 續接 card() 的運算、回呼或參數：(s.weightDays === 1 && (start.date !== end.date || start.kg !== end.kg)) ||
    (s.weightDays >= 2 && start.date >= end.date) // 續接 card() 的運算、回呼或參數：(s.weightDays >= 2 && start.date >= end.date)
  ) // 結束 card() 的目前區塊、參數或資料結構
    throw Error('體重日期不一致。'); // 中止目前流程並交出錯誤，讓呼叫端或 catch 顯示失敗原因
  const delta = s.weightDays >= 2 ? round(end.kg - start.kg) : null; // 宣告不可重新指定的 delta，供card()使用
  if (s.weightChange !== delta) throw Error('體重變化不一致。'); // 檢查 (s.weightChange !== delta) throw Error('體重變化不一致。');；成立時才執行此分支
  return { // 回傳 {，交給 card() 的呼叫端
    userId, // 續接 card() 的運算、回呼或參數：userId,
    month: r.month, // 設定 month 欄位的值或型別
    name: r.name, // 設定 name 欄位的值或型別
    createdAt: r.createdAt, // 設定 createdAt 欄位的值或型別
    triggerDate: r.triggerDate, // 設定 triggerDate 欄位的值或型別
    summary: { // 設定 summary 欄位的值或型別
      volume: s.volume, // 設定 volume 欄位的值或型別
      trainingDays: s.trainingDays, // 設定 trainingDays 欄位的值或型別
      sets: s.sets, // 設定 sets 欄位的值或型別
      visits: s.visits, // 設定 visits 欄位的值或型別
      weightDays: s.weightDays, // 設定 weightDays 欄位的值或型別
      weightStart: start, // 設定 weightStart 欄位的值或型別
      weightEnd: end, // 設定 weightEnd 欄位的值或型別
      weightChange: delta, // 設定 weightChange 欄位的值或型別
    }, // 結束 card() 的目前區塊、參數或資料結構
  }; // 結束 card() 的目前區塊、參數或資料結構
} // 結束 card() 的目前區塊、參數或資料結構
