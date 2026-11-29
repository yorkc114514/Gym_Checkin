import { round } from '../../shared/numbers.js'; // 從 ../../shared/numbers.js 載入相依介面，供月度成果卡使用
import { volume } from '../training/index.js'; // 從 ../training/index.js 載入相依介面，供月度成果卡使用
function previousMonth(date) { // 定義 previousMonth()：處理 月度成果卡 的 previousMonth 邏輯
  const d = new Date(date + 'T00:00:00Z'); // 宣告不可重新指定的 d，供previousMonth()使用
  d.setUTCDate(1); // 呼叫 d.setUTCDate()，處理 月度成果卡 的 setUTCDate 邏輯
  d.setUTCMonth(d.getUTCMonth() - 1); // 呼叫 d.setUTCMonth()，處理 月度成果卡 的 setUTCMonth 邏輯
  return d.toISOString().slice(0, 7); // 回傳 d.toISOString().slice(0, 7)，交給 previousMonth() 的呼叫端
} // 結束 previousMonth() 的目前區塊、參數或資料結構
function summary(month, training, weights, stamps) { // 定義 summary()：處理 月度成果卡 的 summary 邏輯
  const t = training.filter((r) => r.date.startsWith(month)); // 宣告不可重新指定的 t，供事件回呼()使用
  const w = weights // 宣告不可重新指定的 w，供summary()使用
    .filter((r) => r.date.startsWith(month)) // 將資料逐筆轉換、篩選、排序或彙總，供本模組後續使用
    .sort((a, b) => a.date.localeCompare(b.date)); // 將資料逐筆轉換、篩選、排序或彙總，供本模組後續使用
  return { // 回傳 {，交給 summary() 的呼叫端
    volume: round(t.reduce((sum, r) => sum + volume(r), 0)), // 設定 volume 欄位的值或型別
    trainingDays: new Set(t.map((r) => r.date)).size, // 設定 trainingDays 欄位的值或型別
    sets: t.reduce((sum, r) => sum + r.sets, 0), // 設定 sets 欄位的值或型別
    visits: new Set( // 設定 visits 欄位的值或型別
      stamps.filter((r) => r.kind === 'in' && r.date.startsWith(month)).map((r) => r.date), // 將資料逐筆轉換、篩選、排序或彙總，供本模組後續使用
    ).size, // 續接 summary() 的運算、回呼或參數：).size,
    weightDays: w.length, // 設定 weightDays 欄位的值或型別
    weightStart: w.length ? { date: w[0].date, kg: w[0].kg } : null, // 設定 weightStart 欄位的值或型別
    weightEnd: w.length ? { date: w.at(-1).date, kg: w.at(-1).kg } : null, // 設定 weightEnd 欄位的值或型別
    weightChange: w.length >= 2 ? round(w.at(-1).kg - w[0].kg) : null, // 設定 weightChange 欄位的值或型別
  }; // 結束 summary() 的目前區塊、參數或資料結構
} // 結束 summary() 的目前區塊、參數或資料結構
function weightText(s) { // 定義 weightText()：處理 月度成果卡 的 weightText 邏輯
  return s.weightChange === null // 回傳 s.weightChange === null，交給 weightText() 的呼叫端
    ? '體重資料不足' // 續接 weightText() 的運算、回呼或參數：? '體重資料不足'
    : s.weightChange === 0 // 續接 weightText() 的運算、回呼或參數：: s.weightChange === 0
      ? '體重持平' // 續接 weightText() 的運算、回呼或參數：? '體重持平'
      : `${s.weightChange > 0 ? '增重' : '減重'} ${Math.abs(s.weightChange)} kg`; // 續接 weightText() 的運算、回呼或參數：: `${s.weightChange > 0 ? '增重' : '減重'} ${Math.abs(s.weightChange)} kg`;
} // 結束 weightText() 的目前區塊、參數或資料結構

export const MonthlyMetrics = { previousMonth, summary, weightText }; // 宣告不可重新指定的 MonthlyMetrics，供月度成果卡使用
