import { hideMessage as appHideMessage } from '../../shared/ui/messages.js'; // 從 ../../shared/ui/messages.js 載入相依介面，供月度成果卡使用
import { init as appInit } from '../auth/index.js'; // 從 ../auth/index.js 載入相依介面，供月度成果卡使用
import { setMessage as appSetMessage } from '../../shared/ui/messages.js'; // 從 ../../shared/ui/messages.js 載入相依介面，供月度成果卡使用
import { FitnessFiles } from '../../shared/files.js'; // 從 ../../shared/files.js 載入相依介面，供月度成果卡使用
import { MonthlyStore } from './repository.js'; // 從 ./repository.js 載入相依介面，供月度成果卡使用
import { MonthlyMetrics } from './metrics.js'; // 從 ./metrics.js 載入相依介面，供月度成果卡使用
import { MonthlyRenderer } from './renderer.js'; // 從 ./renderer.js 載入相依介面，供月度成果卡使用
export async function mount() { // 定義 mount()：初始化頁面、綁定操作事件並載入資料
  const app = await appInit(); // 宣告不可重新指定的 app，供mount()使用
  if (!app) return; // 檢查 (!app) return;；成立時才執行此分支
  const userId = app.session.user.id, // 宣告不可重新指定的 userId，供mount()使用
    $ = (id) => document.getElementById(id); // 依元素 ID 或 CSS 選擇器取得頁面控制項
  let inactive = false, // 宣告可更新的 inactive，供mount()使用
    busy = false, // 更新 處理中狀態，保存本步處理結果
    limit = 6; // 更新 顯示筆數上限，保存本步處理結果
  app.client.auth.onAuthStateChange((_event, session) => { // 呼叫 app.client.auth.onAuthStateChange()，處理 月度成果卡 的 onAuthStateChange 邏輯
    if (session?.user?.id !== userId) { // 檢查 (session?.user?.id !== userId)；成立時才執行此分支
      inactive = true; // 更新 inactive，保存本步處理結果
      $('monthly-list').replaceChildren(); // 替換容器內的子節點，清除舊畫面再放入新結果
      window.location.replace('./index.html'); // 變更目前瀏覽器頁面或重新載入，配合登入與返回流程
    } // 結束 事件回呼() 的目前區塊、參數或資料結構
  }); // 結束 事件回呼() 的目前區塊、參數或資料結構
  async function load() { // 定義 load()：處理 月度成果卡 的 load 邏輯
    if (busy || inactive) return; // 檢查 (busy || inactive) return;；成立時才執行此分支
    busy = true; // 更新 處理中狀態，保存本步處理結果
    $('monthly-refresh').disabled = true; // 呼叫 $()，處理 月度成果卡 的 $ 邏輯
    $('monthly-list').replaceChildren(); // 替換容器內的子節點，清除舊畫面再放入新結果
    try { // 開始可捕捉例外的操作範圍
      const rows = (await MonthlyStore.cards(userId)).sort((a, b) => // 宣告不可重新指定的 顯示用資料列，供事件回呼()使用
        b.month.localeCompare(a.month), // 呼叫 b.month.localeCompare()，處理 月度成果卡 的 localeCompare 邏輯
      ); // 結束 load() 的目前區塊、參數或資料結構
      if (inactive) return; // 檢查 (inactive) return;；成立時才執行此分支
      const requested = new URLSearchParams(location.search).get('month'), // 宣告不可重新指定的 requested，供load()使用
        at = rows.findIndex((r) => r.month === requested); // 更新 at，保存本步處理結果
      if (at >= limit) limit = at + 1; // 檢查 (at >= limit) limit = at + 1;；成立時才執行此分支
      $('monthly-count').textContent = `${rows.length} 張收藏`; // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
      if (!rows.length) { // 檢查 (!rows.length)；成立時才執行此分支
        const p = document.createElement('p'); // 建立 p DOM 元素，供後續填值與插入
        p.className = 'card chart-empty'; // 續接 load() 的運算、回呼或參數：p.className = 'card chart-empty';
        p.textContent = '尚未領取月度卡。每月在這台裝置第一次成功簽到，就會產生上個月的成果卡。'; // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
        $('monthly-list').append(p); // 將建立的節點加入父容器，形成畫面內容
      } // 結束 load() 的目前區塊、參數或資料結構
      $('monthly-more').classList.toggle('hidden', rows.length <= limit); // 新增、移除或切換 CSS 類別，更新顯示與選取狀態
      for (const card of rows.slice(0, limit)) { // 依 for (const card of rows.slice(0, limit)) 逐項處理或重複等待
        const item = document.createElement('article'); // 建立 article DOM 元素，供後續填值與插入
        item.className = 'monthly-entry'; // 續接 load() 的運算、回呼或參數：item.className = 'monthly-entry';
        item.id = 'month-' + card.month; // 續接 load() 的運算、回呼或參數：item.id = 'month-' + card.month;
        const title = document.createElement('h2'); // 建立 h2 DOM 元素，供後續填值與插入
        title.textContent = card.month + ' 月度成果'; // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
        item.append(title); // 將建立的節點加入父容器，形成畫面內容
        const canvas = await MonthlyRenderer.paint(card); // 宣告不可重新指定的 canvas，供load()使用
        if (inactive) return; // 檢查 (inactive) return;；成立時才執行此分支
        item.append(canvas); // 將建立的節點加入父容器，形成畫面內容
        const detail = document.createElement('p'); // 建立 p DOM 元素，供後續填值與插入
        detail.className = 'monthly-description'; // 續接 load() 的運算、回呼或參數：detail.className = 'monthly-description';
        detail.textContent = `總訓練量 ${card.summary.volume.toLocaleString('zh-TW')} kg · ${card.summary.trainingDays} 個訓練日 · ${MonthlyMetrics.weightText(card.summary)}。${card.triggerDate} 領取。`; // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
        item.append(detail); // 將建立的節點加入父容器，形成畫面內容
        const button = document.createElement('button'); // 建立 button DOM 元素，供後續填值與插入
        button.type = 'button'; // 續接 load() 的運算、回呼或參數：button.type = 'button';
        button.className = 'primary-button'; // 續接 load() 的運算、回呼或參數：button.className = 'primary-button';
        button.textContent = '下載成果卡 PNG'; // 以純文字讀寫介面內容，避免把資料當成 HTML 執行
        button.onclick = async () => { // 續接 事件回呼() 的運算、回呼或參數：button.onclick = async () => {
          button.disabled = true; // 續接 事件回呼() 的運算、回呼或參數：button.disabled = true;
          try { // 開始可捕捉例外的操作範圍
            await MonthlyRenderer.download(canvas, card.month); // 等待非同步操作完成後，才繼續同一流程
          } catch (e) { // 捕捉上方操作的錯誤，進入失敗處理
            appSetMessage(e.message, 'error'); // 呼叫 appSetMessage()，處理 月度成果卡 的 appSetMessage 邏輯
          } finally { // 不論成功或失敗都執行收尾，釋放狀態或控制項
            button.disabled = false; // 續接 事件回呼() 的運算、回呼或參數：button.disabled = false;
          } // 結束 事件回呼() 的目前區塊、參數或資料結構
        }; // 結束 事件回呼() 的目前區塊、參數或資料結構
        item.append(button); // 將建立的節點加入父容器，形成畫面內容
        $('monthly-list').append(item); // 將建立的節點加入父容器，形成畫面內容
      } // 結束 load() 的目前區塊、參數或資料結構
      appHideMessage(); // 呼叫 appHideMessage()，處理 月度成果卡 的 appHideMessage 邏輯
      const month = new URLSearchParams(location.search).get('month'); // 宣告不可重新指定的 month，供load()使用
      if (/^\d{4}-\d\d$/.test(month || '')) // 建立測試案例，將下方操作與預期結果放在同一測試範圍
        document.getElementById('month-' + month)?.scrollIntoView({ block: 'start' }); // 依元素 ID 或 CSS 選擇器取得頁面控制項
    } catch (e) { // 捕捉上方操作的錯誤，進入失敗處理
      if (!inactive) appSetMessage('無法讀取成果卡：' + e.message, 'error'); // 檢查 (!inactive) appSetMessage('無法讀取成果卡：' + e.message, 'error');；成立時才執行此分支
    } finally { // 不論成功或失敗都執行收尾，釋放狀態或控制項
      busy = false; // 更新 處理中狀態，保存本步處理結果
      $('monthly-refresh').disabled = false; // 呼叫 $()，處理 月度成果卡 的 $ 邏輯
    } // 結束 load() 的目前區塊、參數或資料結構
  } // 結束 load() 的目前區塊、參數或資料結構
  $('monthly-refresh').onclick = load; // 呼叫 $()，處理 月度成果卡 的 $ 邏輯
  $('monthly-more').onclick = () => { // 呼叫 $()，處理 月度成果卡 的 $ 邏輯
    limit += 6; // 續接 事件回呼() 的運算、回呼或參數：limit += 6;
    load(); // 呼叫 load()，處理 月度成果卡 的 load 邏輯
  }; // 結束 事件回呼() 的目前區塊、參數或資料結構
  $('monthly-export').onclick = async () => { // 呼叫 $()，處理 月度成果卡 的 $ 邏輯
    try { // 開始可捕捉例外的操作範圍
      FitnessFiles.download( // 呼叫 FitnessFiles.download()，處理 月度成果卡 的 download 邏輯
        { // 續接 事件回呼() 的運算、回呼或參數：{
          format: 'gym-monthly-cards-backup', // 設定 format 欄位的值或型別
          version: 1, // 設定 version 欄位的值或型別
          userId, // 續接 事件回呼() 的運算、回呼或參數：userId,
          records: await MonthlyStore.cards(userId), // 設定 紀錄清單 欄位的值或型別
        }, // 結束 事件回呼() 的目前區塊、參數或資料結構
        'gym-monthly-cards.json', // 提供 'gym-monthly-cards.json', 文字、路徑或資料欄位值
      ); // 結束 事件回呼() 的目前區塊、參數或資料結構
    } catch (e) { // 捕捉上方操作的錯誤，進入失敗處理
      appSetMessage(e.message, 'error'); // 呼叫 appSetMessage()，處理 月度成果卡 的 appSetMessage 邏輯
    } // 結束 事件回呼() 的目前區塊、參數或資料結構
  }; // 結束 事件回呼() 的目前區塊、參數或資料結構
  $('monthly-import').onclick = () => $('monthly-file').click(); // 呼叫 $()，處理 月度成果卡 的 $ 邏輯
  $('monthly-file').onchange = async (e) => { // 呼叫 $()，處理 月度成果卡 的 $ 邏輯
    const file = e.target.files[0]; // 宣告不可重新指定的 file，供事件回呼()使用
    if (!file || busy) return; // 檢查 (!file || busy) return;；成立時才執行此分支
    try { // 開始可捕捉例外的操作範圍
      const data = await FitnessFiles.readFile(file); // 宣告不可重新指定的 查詢或回應資料，供事件回呼()使用
      if (inactive) return; // 檢查 (inactive) return;；成立時才執行此分支
      const result = await MonthlyStore.merge(data, userId); // 宣告不可重新指定的 處理結果，供事件回呼()使用
      await load(); // 等待非同步操作完成後，才繼續同一流程
      appSetMessage(`已匯入 ${result.added} 張，略過 ${result.skipped} 張已有月份。`, 'success'); // 呼叫 appSetMessage()，處理 月度成果卡 的 appSetMessage 邏輯
    } catch (error) { // 捕捉上方操作的錯誤，進入失敗處理
      appSetMessage('匯入失敗：' + error.message, 'error'); // 呼叫 appSetMessage()，處理 月度成果卡 的 appSetMessage 邏輯
    } finally { // 不論成功或失敗都執行收尾，釋放狀態或控制項
      e.target.value = ''; // 續接 事件回呼() 的運算、回呼或參數：e.target.value = '';
    } // 結束 事件回呼() 的目前區塊、參數或資料結構
  }; // 結束 事件回呼() 的目前區塊、參數或資料結構
  await load(); // 等待非同步操作完成後，才繼續同一流程
} // 結束 mount() 的目前區塊、參數或資料結構
