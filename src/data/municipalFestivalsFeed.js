/**
 * 手動整理的地方活動清單（非自動同步）
 *
 * 規則：
 * - 只收錄有原始公告來源（官網 / 官方粉專）的活動，內容僅依公告撰寫，不自行補充細節。
 * - 每筆須附 sourceUrl；不確定的欄位寫「請見官方公告」。
 * - 已過期活動會在同步時自動濾除，可定期刪除。
 *
 * 自動同步的來源請見 scripts/syncPlatformEvents.js（Accupass、KKTIX）與文化部 iCulture。
 */

const IMG_EXHIBITION = 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=900&q=80';
const IMG_CITY = 'https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&w=900&q=80';

export const MUNICIPAL_FESTIVALS_FEED = [
  {
    id: 'muni-hsinchu-glass-fest-2026',
    title: '2026新竹市玻璃藝術節《玻璃大時代》',
    category: 'exhibition',
    region: 'north',
    county: '新竹市',
    venue: '風Livehouse、新竹市玻璃工藝博物館',
    address: '新竹市東區（新竹公園周邊）',
    eventStartDate: '2026-11-01',
    eventEndDate: '2026-12-20',
    bookingStatus: 'free_walkin',
    bookingOpenDate: '2026-11-01 09:00',
    bookingPlatform: '新竹市政府官方公告',
    bookingUrl: 'https://www.facebook.com/seeinghsinchu/',
    sourceUrl: 'https://www.facebook.com/seeinghsinchu/',
    ticketPrice: '請見官方公告',
    isFree: false,
    minAge: 0,
    maxAge: 99,
    ageLabel: '全年齡',
    indoorOutdoor: 'indoor',
    indoorOutdoorLabel: '室內展館',
    image: IMG_EXHIBITION,
    highlights: ['展期至 12 月中下旬，結束日以官網公告為準'],
    notice: '展期與開放時間請以新竹市政府官方公告為準。',
    organizer: '新竹市政府',
    sourceType: 'manual',
    sourceWebName: '手動整理（來源：新竹市政府官方粉專）'
  },
  {
    id: 'muni-hsinchu-shopping-fest-2026',
    title: '2026新竹市購物節',
    category: 'government',
    region: 'north',
    county: '新竹市',
    venue: '新竹市各大商圈、特色店家與特約零售餐飲店',
    address: '新竹市',
    eventStartDate: '2026-11-01',
    eventEndDate: '2026-12-31',
    bookingStatus: 'free_walkin',
    bookingOpenDate: '2026-11-01 00:00',
    bookingPlatform: '新竹市政府官方公告',
    bookingUrl: 'https://www.facebook.com/seeinghsinchu/',
    sourceUrl: 'https://www.facebook.com/seeinghsinchu/',
    ticketPrice: '免費參加',
    isFree: true,
    minAge: 0,
    maxAge: 99,
    ageLabel: '全年齡',
    indoorOutdoor: 'both',
    indoorOutdoorLabel: '商圈街區',
    image: IMG_CITY,
    highlights: ['即日起至 12 月底'],
    notice: '活動辦法請以新竹市政府官方公告為準。',
    organizer: '新竹市政府',
    sourceType: 'manual',
    sourceWebName: '手動整理（來源：新竹市政府官方粉專）'
  }
];
