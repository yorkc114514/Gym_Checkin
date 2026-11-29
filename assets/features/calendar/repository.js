import { invokeUserFunction } from '../../services/user-functions.js'; // 從 ../../services/user-functions.js 載入相依介面，供Google Calendar 預約使用
export const loadCalendarEvents = (body) => invokeUserFunction('get-calendar-events', body); // 宣告不可重新指定的 loadCalendarEvents，供loadCalendarEvents()使用
