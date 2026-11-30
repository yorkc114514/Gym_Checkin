import { profileName as appProfileName } from '../../shared/profile-display.js'; // 從 ../../shared/profile-display.js 載入相依介面，供月度成果卡使用
import { TrainingStore } from '../training/index.js'; // 從 ../training/index.js 載入相依介面，供月度成果卡使用
import { FootprintsStore } from '../footprints/index.js'; // 從 ../footprints/index.js 載入相依介面，供月度成果卡使用
import { BodyweightStore } from '../bodyweight/index.js'; // 從 ../bodyweight/index.js 載入相依介面，供月度成果卡使用
import { MonthlyStore } from './repository.js'; // 從 ./repository.js 載入相依介面，供月度成果卡使用
import { MonthlyMetrics } from './metrics.js'; // 從 ./metrics.js 載入相依介面，供月度成果卡使用
async function ensure(app, payload) { // 定義 ensure()：處理 月度成果卡 的 ensure 邏輯
  const event = FootprintsStore.fromAttendance(app.session.user.id, 'in', payload), // 宣告不可重新指定的 event，供ensure()使用
    month = MonthlyMetrics.previousMonth(event.date), // 更新 month，保存本步處理結果
    userId = app.session.user.id; // 更新 userId，保存本步處理結果
  const existing = await MonthlyStore.getCard(userId, month); // 宣告不可重新指定的 existing，供ensure()使用
  if (existing) return { card: existing, created: false }; // 檢查 (existing) return { card: existing, created: false };；成立時才執行此分支
  const [training, weights, stamps] = await Promise.all([ // 同時等待多個互不依賴的非同步操作
    TrainingStore.all(), // 呼叫 TrainingStore.all()，處理 月度成果卡 的 all 邏輯
    BodyweightStore.weights(), // 呼叫 BodyweightStore.weights()，處理 月度成果卡 的 weights 邏輯
    FootprintsStore.all(userId), // 呼叫 FootprintsStore.all()，處理 月度成果卡 的 all 邏輯
  ]); // 結束 ensure() 的目前區塊、參數或資料結構
  return MonthlyStore.addCard({ // 回傳 MonthlyStore.addCard({，交給 ensure() 的呼叫端
    userId, // 續接 ensure() 的運算、回呼或參數：userId,
    month, // 續接 ensure() 的運算、回呼或參數：month,
    name: appProfileName(app.profile, app.session).slice(0, 200), // 設定 name 欄位的值或型別
    createdAt: Date.now(), // 設定 createdAt 欄位的值或型別
    triggerDate: event.date, // 設定 triggerDate 欄位的值或型別
    summary: MonthlyMetrics.summary(month, training, weights, stamps), // 設定 summary 欄位的值或型別
  }); // 結束 ensure() 的目前區塊、參數或資料結構
} // 結束 ensure() 的目前區塊、參數或資料結構

export const MonthlyCards = { ensure }; // 宣告不可重新指定的 MonthlyCards，供月度成果卡使用
