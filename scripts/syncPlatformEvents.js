/**
 * 售票 / 報名平台親子活動自動同步
 *
 * 來源：
 *  - Accupass 活力報名網：讀取公開搜尋頁（robots.txt 允許）取得活動連結，
 *    再讀取各活動頁內嵌的 schema.org Event 結構化資料。Accupass 沒有公開 API，
 *    網站改版時這裡可能失效；失效時會沿用上次成功抓到、尚未過期的資料。
 *  - KKTIX：使用官方公開的 Atom 訂閱 (events.atom?search=關鍵字)。
 *
 * 由 scripts/syncCultureEvents.js 呼叫，結果併入 cultureEvents.json。
 */

const UA = 'Mozilla/5.0 (compatible; TaiwanKidsEventsHub/1.0; +https://github.com/pilimesai/taiwan-kids-events-hub)';

// 搜尋關鍵字（兩個平台共用）
export const PLATFORM_SEARCH_KEYWORDS = [
  '親子', '兒童', '小朋友', '童樂', '兒童劇', '親子劇', '繪本', '寶寶', '幼兒',
  '科學節', '科學體驗', '親子手作', '親子音樂會', '親子市集', '見面會', '家庭日',
  '嘉年華', '聖誕 親子', '冬令營', '親子 展覽', '大小朋友', '偶戲'
];

// 另外以「縣市 + 親子」搜尋，補足單一關鍵字只回傳前 25 筆的限制
const CITY_NAMES = ['台北', '新北', '基隆', '桃園', '新竹', '苗栗', '台中', '彰化', '南投', '雲林',
  '嘉義', '台南', '高雄', '屏東', '宜蘭', '花蓮', '台東'];
const ACCUPASS_KEYWORDS = [
  ...PLATFORM_SEARCH_KEYWORDS,
  ...CITY_NAMES.map(c => `${c} 親子`),
  ...CITY_NAMES.map(c => `${c} 兒童`)
];

// 判斷是否適合親子：標題出現任一寬鬆詞，或介紹出現至少兩個不同的明確詞
const KID_TITLE_WORDS = [
  '親子', '兒童', '小朋友', '孩子', '孩童', '小孩', '幼兒', '幼童', '寶寶', '嬰幼',
  '大小朋友', '童樂', '童話', '童玩', '繪本', '國小', '學齡', '家庭', '闔家', '全家',
  '偶戲', '冬令營', '夏令營', '小小', 'kids', 'Kids', 'KIDS', '科學節'
];
const KID_DESC_WORDS = ['親子', '兒童', '小朋友', '大小朋友', '孩子', '幼兒', '寶寶', '國小', '家長', '闔家'];
// 明顯不是給孩子參加的（以標題判斷）
const EXCLUDE_TITLE_WORDS = [
  '教養', '講座', '研習', '培訓', '證照', '認證', '師資', '論壇', '招商', '徵才', '單身', '聯誼',
  '品酒', '調酒', '研討會', '專題班', '粉絲', '聲優', 'Fan Meeting', '頭獎', '招生說明', '女生限定', '大人'
];

const COUNTY_PATTERNS = [
  ['臺北市', /(臺|台)北(市)?/], ['新北市', /新北(市)?/], ['基隆市', /基隆/], ['桃園市', /桃園/],
  ['新竹市', /新竹市/], ['新竹縣', /新竹縣|竹北|竹東|湖口|新豐/], ['苗栗縣', /苗栗/],
  ['臺中市', /(臺|台)中/], ['彰化縣', /彰化/], ['南投縣', /南投/], ['雲林縣', /雲林/],
  ['嘉義市', /嘉義市/], ['嘉義縣', /嘉義縣/], ['臺南市', /(臺|台)南/], ['高雄市', /高雄/],
  ['屏東縣', /屏東/], ['宜蘭縣', /宜蘭/], ['花蓮縣', /花蓮/], ['臺東縣', /(臺|台)東/],
  ['澎湖縣', /澎湖/], ['金門縣', /金門/], ['連江縣', /連江|馬祖/],
  ['新竹市', /新竹/], ['嘉義市', /嘉義/]
];

const REGION_MAP = {
  '臺北市': 'north', '新北市': 'north', '基隆市': 'north', '桃園市': 'north',
  '新竹市': 'north', '新竹縣': 'north', '宜蘭縣': 'north', '連江縣': 'north',
  '苗栗縣': 'central', '臺中市': 'central', '彰化縣': 'central', '南投縣': 'central', '雲林縣': 'central',
  '嘉義市': 'south', '嘉義縣': 'south', '臺南市': 'south', '高雄市': 'south', '屏東縣': 'south',
  '澎湖縣': 'south', '金門縣': 'south',
  '花蓮縣': 'east', '臺東縣': 'east'
};

const STOCK = {
  performance: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=900&q=80',
  exhibition: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=900&q=80',
  government: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=80',
  solar_term: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=900&q=80'
};

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function fetchText(url, { retries = 2, timeout = 15000 } = {}) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': UA, 'Accept-Language': 'zh-TW,zh;q=0.9' },
        signal: controller.signal
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } catch (err) {
      if (attempt === retries) throw err;
      await sleep(800 * (attempt + 1));
    } finally {
      clearTimeout(timer);
    }
  }
  return '';
}

async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let i = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (i < items.length) {
      const idx = i++;
      try { results[idx] = await fn(items[idx], idx); } catch { results[idx] = null; }
      await sleep(250);
    }
  });
  await Promise.all(workers);
  return results;
}

function decodeEntities(s = '') {
  return s
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&amp;/g, '&');
}

const stripHtml = (s = '') => decodeEntities(s).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

export function detectCounty(...texts) {
  const t = texts.filter(Boolean).join(' ');
  for (const [county, re] of COUNTY_PATTERNS) if (re.test(t)) return county;
  return null;
}

export function isKidRelevant(title = '', desc = '') {
  if (EXCLUDE_TITLE_WORDS.some(w => title.includes(w))) return false;
  if (KID_TITLE_WORDS.some(w => title.includes(w))) return true;
  return KID_DESC_WORDS.filter(w => desc.includes(w)).length >= 2;
}

// 排除常態課程（例如整年作文班）：開始日太久以前或活動期間超過一年
function isReasonableSpan(start, end, todayStr) {
  if (!start) return false;
  const s = new Date(start.slice(0, 10));
  const e = new Date((end || start).slice(0, 10));
  const t = new Date(todayStr);
  const day = 86400000;
  if ((t - s) / day > 365) return false;
  if ((e - s) / day > 366) return false;
  return true;
}

function inferCategory(title, desc) {
  const t = `${title} ${desc}`;
  if (/展|特展|展覽|博物館|美術館/.test(title)) return 'exhibition';
  if (/劇|音樂會|演出|表演|見面會|演唱|舞台|偶戲|魔術|馬戲/.test(t)) return 'performance';
  if (/聖誕|耶誕|新年|跨年|春節|元宵|中秋|萬聖/.test(title)) return 'solar_term';
  return 'government';
}

function inferAge(text) {
  const m = text.match(/(\d{1,2})\s*[-~～至到]\s*(\d{1,2})\s*歲/);
  if (m) {
    const a = Number(m[1]); const b = Number(m[2]);
    if (a <= b && b <= 18) return { minAge: a, maxAge: b, ageLabel: `${a}-${b} 歲` };
  }
  if (/寶寶|嬰幼|0-3/.test(text)) return { minAge: 0, maxAge: 3, ageLabel: '0-3 歲' };
  if (/幼兒|學齡前/.test(text)) return { minAge: 3, maxAge: 6, ageLabel: '3-6 歲' };
  if (/國小|小學/.test(text)) return { minAge: 7, maxAge: 12, ageLabel: '7-12 歲' };
  return { minAge: 0, maxAge: 99, ageLabel: '請見活動頁' };
}

function inferIndoor(text) {
  const outdoor = /戶外|草地|草坪|公園|廣場|河濱|農場|露營/.test(text);
  const indoor = /室內|館|中心|劇場|廳|教室|livehouse/i.test(text);
  if (outdoor && indoor) return { indoorOutdoor: 'both', indoorOutdoorLabel: '室內外皆有' };
  if (outdoor) return { indoorOutdoor: 'outdoor', indoorOutdoorLabel: '戶外' };
  return { indoorOutdoor: 'indoor', indoorOutdoorLabel: '室內（以活動頁為準）' };
}

function toDate(iso) {
  return iso ? String(iso).slice(0, 10).replace(/\//g, '-') : null;
}

function toDateTime(iso) {
  if (!iso) return null;
  const s = String(iso).replace(/\//g, '-');
  return `${s.slice(0, 10)} ${s.slice(11, 16) || '00:00'}`;
}

function buildEvent({ id, title, desc, venue, address, start, end, url, image, organizer, sourceType, sourceWebName, platformLabel, timeText }) {
  const county = detectCounty(address, venue, title);
  if (!county) return null;
  const text = `${title} ${desc}`;
  const isMall = /百貨|購物中心|商場|mall|outlet|lalaport|新光三越|sogo|巨城|遠百|漢神|夢時代|統一時代|微風|忠泰|宏匯|美麗華/i.test(`${venue} ${address}`);
  const category = isMall ? 'department_store' : inferCategory(title, desc);
  const isFree = /免費|免報名費|免票|自由入場/.test(text) && !/(元|NT\$|\$)\s*\d/.test(title);
  const full = /額滿|售完|完售/.test(title);
  const startDate = toDate(start);
  const endDate = toDate(end) || startDate;
  const highlights = [];
  if (timeText) highlights.push(`時間：${timeText}`);
  if (venue) highlights.push(`地點：${venue}`);
  highlights.push(`資料來源：${platformLabel}（每日自動同步）`);
  return {
    id,
    title: title.trim(),
    category,
    region: REGION_MAP[county] || 'north',
    county,
    venue: venue || county,
    address: address || venue || county,
    eventStartDate: startDate,
    eventEndDate: endDate,
    bookingStatus: full ? 'almost_full' : 'booking_open',
    bookingOpenDate: toDateTime(start),
    bookingPlatform: platformLabel,
    bookingUrl: url,
    sourceUrl: url,
    ticketPrice: isFree ? '免費（請見活動頁）' : '請見活動頁',
    isFree,
    ...inferAge(text),
    ...inferIndoor(`${venue} ${address} ${desc}`),
    image: image || STOCK[category],
    highlights,
    notice: desc ? desc.slice(0, 160) + (desc.length > 160 ? '…' : '') : '詳情請見活動頁。',
    organizer: organizer || platformLabel,
    isLiveApi: true,
    sourceType,
    sourceWebName
  };
}

// ---------------- Accupass ----------------

async function accupassSearchIds(keyword) {
  const html = await fetchText(`https://www.accupass.com/search?q=${encodeURIComponent(keyword)}`);
  return [...new Set([...html.matchAll(/\/event\/(\d{18,})/g)].map(m => m[1]))];
}

function parseJsonLdEvent(html) {
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => m[1]);
  for (const b of blocks) {
    try {
      const data = JSON.parse(b);
      const list = Array.isArray(data) ? data : [data];
      const evt = list.find(d => d && d['@type'] === 'Event');
      if (evt) return evt;
    } catch { /* ignore */ }
  }
  return null;
}

async function fetchAccupassEvent(eventId) {
  const url = `https://www.accupass.com/event/${eventId}`;
  const html = await fetchText(url);
  const ld = parseJsonLdEvent(html);
  if (!ld || !ld.name || !ld.startDate) return null;
  if (String(ld.eventAttendanceMode || '').includes('Online')) return null;
  if (String(ld.eventStatus || '').includes('Cancelled')) return null;
  const loc = ld.location || {};
  const desc = stripHtml(ld.description || '');
  const title = decodeEntities(ld.name).replace(/｜ACCUPASS$/, '');
  return {
    raw: { title, desc },
    event: buildEvent({
      id: `accupass-${eventId}`,
      title,
      desc,
      venue: decodeEntities(loc.name || ''),
      address: decodeEntities(loc.address?.streetAddress || loc.address || ''),
      start: ld.startDate,
      end: ld.endDate,
      url,
      image: typeof ld.image === 'string' ? ld.image : ld.image?.[0],
      organizer: ld.organizer?.name,
      sourceType: 'accupass',
      sourceWebName: 'Accupass 活力報名網',
      platformLabel: 'Accupass 活力報名網',
      timeText: `${toDateTime(ld.startDate)} ~ ${toDateTime(ld.endDate || ld.startDate)}`
    })
  };
}

export async function syncAccupass(todayStr, previousEvents = []) {
  const ids = new Set();
  await mapLimit(ACCUPASS_KEYWORDS, 3, async (kw) => {
    try {
      (await accupassSearchIds(kw)).forEach(id => ids.add(id));
    } catch (err) {
      console.warn(`  Accupass 搜尋「${kw}」失敗：${err.message}`);
    }
  });
  console.log(`  Accupass 搜尋到 ${ids.size} 個活動連結`);
  if (ids.size === 0) throw new Error('Accupass 搜尋頁沒有回傳任何活動（可能網站改版）');

  // 已抓過且未過期的活動直接沿用，減少請求
  const cache = new Map(previousEvents.filter(e => e.sourceType === 'accupass').map(e => [e.id, e]));
  const toFetch = [...ids].filter(id => !cache.has(`accupass-${id}`));
  console.log(`  需讀取 ${toFetch.length} 個新活動頁（沿用快取 ${ids.size - toFetch.length} 筆）`);

  const fetched = await mapLimit(toFetch, 5, fetchAccupassEvent);
  const results = [];
  for (const id of ids) {
    const cached = cache.get(`accupass-${id}`);
    if (cached && isKidRelevant(cached.title, cached.notice || '') && isReasonableSpan(cached.eventStartDate, cached.eventEndDate, todayStr)) {
      results.push(cached);
    }
  }
  for (const r of fetched) {
    if (!r || !r.event) continue;
    if (!isKidRelevant(r.raw.title, r.raw.desc)) continue;
    if (!isReasonableSpan(r.event.eventStartDate, r.event.eventEndDate, todayStr)) continue;
    results.push(r.event);
  }
  return results.filter(e => (e.eventEndDate || e.eventStartDate) >= todayStr);
}

// ---------------- KKTIX ----------------

function parseKktixAtom(xml) {
  const entries = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(m => m[1]);
  return entries.map(e => {
    const pick = (re) => (e.match(re) || [])[1] || '';
    const content = decodeEntities(pick(/<content[^>]*>([\s\S]*?)<\/content>/));
    const timeLine = (content.match(/時間：([^\n]*)/) || [])[1] || '';
    const placeLine = ((content.match(/地點：([^\n]*)/) || [])[1] || '').trim();
    const times = [...timeLine.matchAll(/(\d{4})\/(\d{2})\/(\d{2})\s+(\d{2}:\d{2})/g)]
      .map(m => `${m[1]}-${m[2]}-${m[3]}T${m[4]}:00+08:00`);
    const [venue, address] = placeLine.split(' / ').map(s => s?.trim());
    return {
      id: pick(/<id>tag:kktix\.com,2005:Event\/(\d+)<\/id>/),
      url: pick(/<link rel="alternate" type="text\/html" href="([^"]+)"/),
      title: decodeEntities(pick(/<title>([\s\S]*?)<\/title>/)).trim(),
      summary: stripHtml(pick(/<summary[^>]*>([\s\S]*?)<\/summary>/)),
      organizer: decodeEntities(pick(/<author>\s*<name>([\s\S]*?)<\/name>/)).trim(),
      start: times[0] || pick(/<published>([^<]+)<\/published>/),
      end: times[1] || times[0],
      timeText: timeLine.replace(/\(\+0800\)/g, '').trim(),
      venue: venue || '',
      address: address || venue || '',
      online: /Online Event|線上/i.test(placeLine)
    };
  });
}

export async function syncKktix(todayStr) {
  const map = new Map();
  for (const kw of PLATFORM_SEARCH_KEYWORDS) {
    for (let page = 1; page <= 3; page++) {
      let xml;
      try {
        xml = await fetchText(`https://kktix.com/events.atom?search=${encodeURIComponent(kw)}&page=${page}`);
      } catch (err) {
        console.warn(`  KKTIX 搜尋「${kw}」第 ${page} 頁失敗：${err.message}`);
        break;
      }
      const items = parseKktixAtom(xml);
      items.forEach(it => { if (it.id && !map.has(it.id)) map.set(it.id, it); });
      await sleep(300);
      if (items.length < 10) break;
    }
  }
  console.log(`  KKTIX 搜尋到 ${map.size} 個活動`);
  if (map.size === 0) throw new Error('KKTIX Atom 訂閱沒有回傳任何活動');

  const results = [];
  for (const it of map.values()) {
    if (it.online || !it.start) continue;
    if (!isKidRelevant(it.title, it.summary)) continue;
    const evt = buildEvent({
      id: `kktix-${it.id}`,
      title: it.title,
      desc: it.summary,
      venue: it.venue,
      address: it.address,
      start: it.start,
      end: it.end,
      url: it.url,
      image: null,
      organizer: it.organizer,
      sourceType: 'kktix',
      sourceWebName: 'KKTIX',
      platformLabel: 'KKTIX',
      timeText: it.timeText
    });
    if (
      evt &&
      (evt.eventEndDate || evt.eventStartDate) >= todayStr &&
      isReasonableSpan(evt.eventStartDate, evt.eventEndDate, todayStr)
    ) {
      results.push(evt);
    }
  }
  return results;
}

/**
 * 同步所有平台；任一平台失敗時沿用上次成功資料中尚未過期的部分。
 */
export async function syncPlatformEvents(todayStr, previousEvents = []) {
  const keepPrevious = (type) =>
    previousEvents.filter(e => e.sourceType === type && (e.eventEndDate || e.eventStartDate) >= todayStr);

  let accupass = [];
  try {
    accupass = await syncAccupass(todayStr, previousEvents);
    console.log(`🎫 Accupass 親子活動：${accupass.length} 檔`);
  } catch (err) {
    accupass = keepPrevious('accupass');
    console.warn(`⚠️ Accupass 同步失敗（${err.message}），沿用上次資料 ${accupass.length} 檔`);
  }

  let kktix = [];
  try {
    kktix = await syncKktix(todayStr);
    console.log(`🎟️ KKTIX 親子活動：${kktix.length} 檔`);
  } catch (err) {
    kktix = keepPrevious('kktix');
    console.warn(`⚠️ KKTIX 同步失敗（${err.message}），沿用上次資料 ${kktix.length} 檔`);
  }

  return [...accupass, ...kktix];
}
