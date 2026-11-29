import { tx } from '../../core/fitness-db.js'; // 從 ../../core/fitness-db.js 載入相依介面，供月度成果卡使用
import { mergeRecords } from '../../core/merge-backup.js'; // 從 ../../core/merge-backup.js 載入相依介面，供月度成果卡使用
import { validID } from '../../shared/validation.js'; // 從 ../../shared/validation.js 載入相依介面，供月度成果卡使用
import { card } from './validation.js'; // 從 ./validation.js 載入相依介面，供月度成果卡使用
const cards = (userId) => // 宣告不可重新指定的 cards，供cards()使用
  validID(userId) // 呼叫 validID()，處理 月度成果卡 的 validID 邏輯
    ? tx('cards', 'readonly', (s, done) => { // 續接 事件回呼() 的運算、回呼或參數：? tx('cards', 'readonly', (s, done) => {
        s.index('byUser').getAll(userId).onsuccess = (e) => done(e.target.result); // 呼叫 s.index()，處理 月度成果卡 的 index 邏輯
      }) // 結束 事件回呼() 的目前區塊、參數或資料結構
    : Promise.reject(Error('請先登入。')); // 續接 cards() 的運算、回呼或參數：: Promise.reject(Error('請先登入。'));
const getCard = (userId, month) => // 宣告不可重新指定的 getCard，供getCard()使用
  tx('cards', 'readonly', (s, done) => { // 呼叫 tx()，處理 月度成果卡 的 tx 邏輯
    s.get([userId, month]).onsuccess = (e) => done(e.target.result); // 呼叫 s.get()，處理 月度成果卡 的 get 邏輯
  }); // 結束 事件回呼() 的目前區塊、參數或資料結構
function addCard(r) { // 定義 addCard()：處理 月度成果卡 的 addCard 邏輯
  const clean = card(r, r.userId); // 宣告不可重新指定的 clean，供addCard()使用
  return tx('cards', 'readwrite', (s, done, fail) => { // 回傳 tx('cards', 'readwrite', (s, done, fail) => {，交給 事件回呼() 的呼叫端
    s.get([r.userId, r.month]).onsuccess = (e) => { // 呼叫 s.get()，處理 月度成果卡 的 get 邏輯
      if (e.target.result) { // 檢查 (e.target.result)；成立時才執行此分支
        done({ card: e.target.result, created: false }); // 呼叫 done()，處理 月度成果卡 的 done 邏輯
        return; // 提前結束 事件回呼()，不再執行後續操作
      } // 結束 事件回呼() 的目前區塊、參數或資料結構
      s.index('byUser').count(r.userId).onsuccess = (e) => { // 呼叫 s.index()，處理 月度成果卡 的 index 邏輯
        if (e.target.result >= 1200) { // 檢查 (e.target.result >= 1200)；成立時才執行此分支
          fail(Error('月度卡已達本機容量上限。')); // 呼叫 fail()，處理 月度成果卡 的 fail 邏輯
          return; // 提前結束 事件回呼()，不再執行後續操作
        } // 結束 事件回呼() 的目前區塊、參數或資料結構
        s.add(clean); // 呼叫 s.add()，處理 月度成果卡 的 add 邏輯
        done({ card: clean, created: true }); // 呼叫 done()，處理 月度成果卡 的 done 邏輯
      }; // 結束 事件回呼() 的目前區塊、參數或資料結構
    }; // 結束 事件回呼() 的目前區塊、參數或資料結構
  }); // 結束 事件回呼() 的目前區塊、參數或資料結構
} // 結束 addCard() 的目前區塊、參數或資料結構

function merge(data, userId) { // 定義 merge()：處理 月度成果卡 的 merge 邏輯
  if (!validID(userId)) throw Error('請先登入。'); // 檢查 (!validID(userId)) throw Error('請先登入。');；成立時才執行此分支
  return mergeRecords({ // 回傳 mergeRecords({，交給 merge() 的呼叫端
    data, // 續接 merge() 的運算、回呼或參數：data,
    table: 'cards', // 設定 table 欄位的值或型別
    format: 'gym-monthly-cards-backup', // 設定 format 欄位的值或型別
    validate: (r) => card(r, userId), // 設定 validate 欄位的值或型別
    key: (r) => r.month, // 設定 key 欄位的值或型別
    userId, // 續接 merge() 的運算、回呼或參數：userId,
    max: 1200, // 設定 max 欄位的值或型別
  }); // 結束 merge() 的目前區塊、參數或資料結構
} // 結束 merge() 的目前區塊、參數或資料結構
export const MonthlyStore = { cards, getCard, addCard, merge }; // 宣告不可重新指定的 MonthlyStore，供月度成果卡使用
