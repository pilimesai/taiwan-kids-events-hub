/**
 * 各縣市政府官網 / 文化局 RSS 活動自動同步
 *
 * 皆為各縣市政府公開提供的標準 XML RSS 訂閱來源（免金鑰、每日由 GitHub Actions 自動同步）。
 * 涵蓋：新竹市政府、臺北市政府、新北市文化局、桃園市文化局、新竹縣文化局、臺南市政府。
 */

const UA = 'Mozilla/5.0 (compatible; TaiwanKidsEventsHub/1.0; +https://github.com/pilimesai/taiwan-kids-events-hub)';

export const MUNICIPAL_RSS_FEEDS = [
  {
    id: 'hccg-news',
    county: '新竹市',
    region: 'north',
    organizer: '新竹市政府',
    url: 'https://www.hccg.gov.tw/hccg/app/rss/News',
    isNews: true
  },
  {
    id: 'taipei-activity',
    county: '臺北市',
    region: 'north',
    organizer: '臺北市政府',
    url: 'https://www.gov.taipei/OpenData.aspx?SN=7D50628392F1DBED',
    isNews: false
  },
  {
    id: 'taipei-news',
    county: '臺北市',
    region: 'north',
    organizer: '臺北市政府',
    url: 'https://www.gov.taipei/OpenData.aspx?SN=7DEC7150E6BAD606',
    isNews: true
  },
  {
    id: 'ntpc-culture',
    county: '新北市',
    region: 'north',
    organizer: '新北市政府文化局',
    url: 'https://www.culture.ntpc.gov.tw/xceventsnews/rss?xsmsid=0G295700334178642420',
    isNews: false
  },
  {
    id: 'tycg-hot',
    county: '桃園市',
    region: 'north',
    organizer: '桃園市政府文化局',
    url: 'https://culture.tycg.gov.tw/OpenData.aspx?SN=F78550DFC41C052C',
    isNews: false
  },
  {
    id: 'tycg-news',
    county: '桃園市',
    region: 'north',
    organizer: '桃園市政府文化局',
    url: 'https://culture.tycg.gov.tw/OpenData.aspx?SN=02F6BBD8CDDB0E16',
    isNews: true
  },
  {
    id: 'hchcc-theater',
    county: '新竹縣',
    region: 'north',
    organizer: '新竹縣政府文化局',
    url: 'https://www.hchcc.gov.tw/Tw/Common/Rss?filter=58dd03be-c37d-40af-a540-6d34b3790b4c',
    isNews: false
  },
  {
    id: 'hchcc-activity',
    county: '新竹縣',
    region: 'north',
    organizer: '新竹縣政府文化局',
    url: 'https://www.hchcc.gov.tw/Tw/Common/Rss?filter=e2ce565c-7042-466e-9b77-bb81937b8cf9',
    isNews: false
  },
  {
    id: 'tainan-hot',
    county: '臺南市',
    region: 'south',
    organizer: '臺南市政府',
    url: 'https://www.tainan.gov.tw/OpenData.aspx?SN=7D6B9BB2B62B80A5',
    isNews: false
  },
  {
    id: 'tainan-news',
    county: '臺南市',
    region: 'south',
    organizer: '臺南市政府',
    url: 'https://www.tainan.gov.tw/OpenData.aspx?SN=24474215983F6554',
    isNews: true
  }
];

const EXCLUDE_TITLE_RE = /徵才|招標|檔期租借|租稅|防災宣導|交通改善|道路|棒球場|澄清|得獎名單|抽獎結果|標售|法規|條例|補助|停水|停電|施打|疫苗|圓滿落幕|圓滿結束|全數額滿|表揚|頒獎|就職|市政會議|議會|評鑑|健檢|篩檢|徵件|研討會|高峰對談|論壇|座談|培訓|研習|教養講座|公訓處|長照|聯誼|單身|招考|就業|徵聘|開標|決標|預算|決算|施工|管制/;

const EVENT_TITLE_RE = /科學節|藝術節|光影|童樂|同樂|親子|兒童|嘉年華|市集|特展|展覽|展演|音樂會|音樂劇|兒童劇|偶戲|戲劇|電影院|耶誕|聖誕|點燈|花海|花毯|燈會|燈節|水舞|野餐|露營|派對|工作坊|DIY|體驗|故事|繪本|見面會|冬令營|夏令營|闖關|藝術季|文化節|生活節|園遊會/;

const FAMILY_TEXT_RE = /親子|兒童|小朋友|大小朋友|孩童|孩子|幼兒|寶寶|童樂|繪本|故事|科學節|耶誕|聖誕|光影|水舞|花海|市集|嘉年華|偶戲|兒童劇|見面會|闖關|DIY|手作|體驗|電影院|冬令營|園遊會|家庭/;

const STOCK = {
  performance: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=900&q=80',
  exhibition: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=900&q=80',
  government: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=80',
  solar_term: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=900&q=80'
};

function decodeEntities(s = '') {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&amp;/g, '&');
}

const stripHtml = (s = '') => decodeEntities(s).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

const pad = (n) => String(n).padStart(2, '0');
const fmtDate = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;

function parsePubDate(raw = '') {
  if (!raw) return null;
  const s = raw.trim();
  const ymd = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (ymd) return fmtDate(Number(ymd[1]), Number(ymd[2]), Number(ymd[3]));
  const dt = new Date(s);
  if (!isNaN(dt.getTime())) {
    return fmtDate(dt.getFullYear(), dt.getMonth() + 1, dt.getDate());
  }
  return null;
}

/**
 * 從標題與內文解析活動起訖日期 (YYYY-MM-DD)
 */
export function extractEventDates(title, desc, pubDateStr, todayStr) {
  const refDate = pubDateStr || todayStr;
  const refYear = Number(refDate.slice(0, 4));
  const refMonth = Number(refDate.slice(5, 7));
  const text = `${title} ${desc.slice(0, 600)}`;

  const resolveYear = (m) => {
    if (refMonth >= 10 && m <= 3) return refYear + 1;
    return refYear;
  };

  // 1. 明確完整西元日期區間：2026/12/04~2026/12/06 或 2026-12-04至2026-12-06
  const fullRange = text.match(/(20\d{2})[-/.](\d{1,2})[-/.](\d{1,2})\s*[~～\-至到]\s*(?:(20\d{2})[-/.])?(\d{1,2})[-/.](\d{1,2})/);
  if (fullRange) {
    const y1 = Number(fullRange[1]), m1 = Number(fullRange[2]), d1 = Number(fullRange[3]);
    const y2 = fullRange[4] ? Number(fullRange[4]) : (Number(fullRange[5]) < m1 ? y1 + 1 : y1);
    const m2 = Number(fullRange[5]), d2 = Number(fullRange[6]);
    if (m1 >= 1 && m1 <= 12 && d1 >= 1 && d1 <= 31 && m2 >= 1 && m2 <= 12 && d2 >= 1 && d2 <= 31) {
      return { start: fmtDate(y1, m1, d1), end: fmtDate(y2, m2, d2) };
    }
  }

  // 2. 民國年日期區間：115年12月5日至12月6日 / 115年12月5日、6日
  const rocRange = text.match(/(1[12]\d)年\s*(\d{1,2})月\s*(\d{1,2})日(?:\s*[（(][^)）]*[)）])?\s*[~～\-至到、及與]\s*(?:(\d{1,2})月)?\s*(\d{1,2})日/);
  if (rocRange) {
    const y1 = Number(rocRange[1]) + 1911;
    const m1 = Number(rocRange[2]), d1 = Number(rocRange[3]);
    const m2 = rocRange[4] ? Number(rocRange[4]) : m1;
    const d2 = Number(rocRange[5]);
    const y2 = m2 < m1 ? y1 + 1 : y1;
    return { start: fmtDate(y1, m1, d1), end: fmtDate(y2, m2, d2) };
  }

  // 3. 月日區間：12/5、12/6 或 12/5-12/6 或 12月5日、6日 或 12月5日至12月20日
  const mdSlashRange = text.match(/(?<!\d)(\d{1,2})\/(\d{1,2})(?:\s*[（(][^)）]*[)）])?\s*[~～\-至到、及]\s*(?:(\d{1,2})\/)?(\d{1,2})(?!\d)/);
  if (mdSlashRange) {
    const m1 = Number(mdSlashRange[1]), d1 = Number(mdSlashRange[2]);
    const m2 = mdSlashRange[3] ? Number(mdSlashRange[3]) : m1;
    const d2 = Number(mdSlashRange[4]);
    if (m1 >= 1 && m1 <= 12 && d1 >= 1 && d1 <= 31 && m2 >= 1 && m2 <= 12 && d2 >= 1 && d2 <= 31) {
      const y1 = resolveYear(m1);
      const y2 = m2 < m1 ? y1 + 1 : y1;
      return { start: fmtDate(y1, m1, d1), end: fmtDate(y2, m2, d2) };
    }
  }

  const mdZhRange = text.match(/(\d{1,2})月\s*(\d{1,2})日(?:\s*[（(][^)）]*[)）])?\s*[~～\-至到、及與]\s*(?:(\d{1,2})月)?\s*(\d{1,2})日/);
  if (mdZhRange) {
    const m1 = Number(mdZhRange[1]), d1 = Number(mdZhRange[2]);
    const m2 = mdZhRange[3] ? Number(mdZhRange[3]) : m1;
    const d2 = Number(mdZhRange[4]);
    if (m1 >= 1 && m1 <= 12 && d1 >= 1 && d1 <= 31 && m2 >= 1 && m2 <= 12 && d2 >= 1 && d2 <= 31) {
      const y1 = resolveYear(m1);
      const y2 = m2 < m1 ? y1 + 1 : y1;
      return { start: fmtDate(y1, m1, d1), end: fmtDate(y2, m2, d2) };
    }
  }

  // 4. 單一完整日期（民國年 / 月日）
  const rocSingle = text.match(/(1[12]\d)年\s*(\d{1,2})月\s*(\d{1,2})日/);
  if (rocSingle) {
    const d = fmtDate(Number(rocSingle[1]) + 1911, Number(rocSingle[2]), Number(rocSingle[3]));
    return { start: d, end: d };
  }

  const mdZhSingle = text.match(/(\d{1,2})月\s*(\d{1,2})日/);
  if (mdZhSingle) {
    const m = Number(mdZhSingle[1]), day = Number(mdZhSingle[2]);
    if (m >= 1 && m <= 12 && day >= 1 && day <= 31) {
      const d = fmtDate(resolveYear(m), m, day);
      return { start: d, end: d };
    }
  }

  const mdSlashSingle = text.match(/(?<!\d)(\d{1,2})\/(\d{1,2})(?!\d)/);
  if (mdSlashSingle) {
    const m = Number(mdSlashSingle[1]), day = Number(mdSlashSingle[2]);
    if (m >= 1 && m <= 12 && day >= 1 && day <= 31) {
      const d = fmtDate(resolveYear(m), m, day);
      return { start: d, end: d };
    }
  }

  return null;
}

function extractVenue(title, desc, county) {
  const fromField = desc.match(/(?:活動地點|地點|場地)[：:]\s*([^\s|｜，。、\n]{2,30})/);
  if (fromField) return fromField[1].trim();
  const fromAt = `${title} ${desc.slice(0, 300)}`.match(/(?:於|在|走進|點亮)\s*([\u4e00-\u9fa5A-Za-z0-9]{2,18}(?:公園|園區|博物館|美術館|演藝廳|文化中心|圖書館|廣場|Livehouse|livehouse|車站|碼頭|劇院|戲院|展館|分館|館|廳))/i);
  if (fromAt) return fromAt[1].trim();
  return `${county}（詳見官方公告）`;
}

function inferCategory(title, desc) {
  const t = `${title} ${desc.slice(0, 200)}`;
  if (/展|特展|博物館|美術館/.test(title)) return 'exhibition';
  if (/劇|音樂會|演出|表演|見面會|偶戲|馬戲|電影/.test(t)) return 'performance';
  if (/聖誕|耶誕|新年|跨年|春節|元宵|中秋|萬聖|花海|花毯|燈會|點燈/.test(title)) return 'solar_term';
  return 'government';
}

function shortHash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

function parseRssItems(xml) {
  const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(m => m[1]);
  return items.map(block => {
    const pick = (re) => (block.match(re) || [])[1] || '';
    const title = stripHtml(pick(/<title>([\s\S]*?)<\/title>/));
    const link = decodeEntities(pick(/<link>([\s\S]*?)<\/link>/)).trim();
    const desc = stripHtml(pick(/<description>([\s\S]*?)<\/description>/));
    const pubDate = stripHtml(pick(/<pubDate>([\s\S]*?)<\/pubDate>/));
    return { title, link, desc, pubDate };
  });
}

async function fetchRss(url) {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), 15000);
  try {
    const r = await fetch(url, { headers: { 'User-Agent': UA, 'Accept-Language': 'zh-TW,zh;q=0.9' }, signal: c.signal });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.text();
  } finally {
    clearTimeout(t);
  }
}

export async function syncMunicipalRssEvents(todayStr, previousEvents = []) {
  const results = [];
  const seenLinks = new Set();

  for (const feed of MUNICIPAL_RSS_FEEDS) {
    try {
      const xml = await fetchRss(feed.url);
      const items = parseRssItems(xml);
      let kept = 0;

      for (const it of items) {
        if (!it.title || !it.link) continue;
        if (seenLinks.has(it.link)) continue;
        if (EXCLUDE_TITLE_RE.test(it.title)) continue;

        // 篩選條件：標題必須有明確活動/節慶訊號，且標題或內文具親子/市民同樂性質
        if (!EVENT_TITLE_RE.test(it.title)) continue;
        const combinedText = `${it.title} ${it.desc.slice(0, 600)}`;
        if (!FAMILY_TEXT_RE.test(combinedText)) continue;

        const pubDateStr = parsePubDate(it.pubDate);
        const dates = extractEventDates(it.title, it.desc, pubDateStr, todayStr);
        if (!dates) continue;
        if (dates.end < todayStr) continue;

        // 過濾異常超長期（超過 1 年）
        const spanDays = (new Date(dates.end) - new Date(dates.start)) / 86400000;
        if (spanDays > 366 || spanDays < 0) continue;

        seenLinks.add(it.link);
        kept++;

        const category = inferCategory(it.title, it.desc);
        const venue = extractVenue(it.title, it.desc, feed.county);
        const isFree = /免費|自由入場|免門票/.test(combinedText) && !/售票|購票/.test(it.title);
        const outdoor = /公園|戶外|廣場|草地|草坪|河濱|碼頭/.test(combinedText);
        const indoor = /館|廳|中心|劇院|Livehouse|livehouse|室內/i.test(combinedText);

        results.push({
          id: `muni-rss-${feed.id}-${shortHash(it.link)}`,
          title: it.title.replace(/\s*\|\s*發布日期.*$/, '').trim(),
          category,
          region: feed.region,
          county: feed.county,
          venue,
          address: venue.includes(feed.county) ? venue : `${feed.county} ${venue}`,
          eventStartDate: dates.start,
          eventEndDate: dates.end,
          bookingStatus: isFree ? 'free_walkin' : 'booking_open',
          bookingOpenDate: `${dates.start} 09:00`,
          bookingPlatform: `${feed.organizer}官方公告`,
          bookingUrl: it.link,
          sourceUrl: it.link,
          ticketPrice: isFree ? '免費入場（請見官方公告）' : '請見官方公告',
          isFree,
          minAge: 0,
          maxAge: 99,
          ageLabel: '全年齡親子皆宜',
          indoorOutdoor: outdoor && indoor ? 'both' : outdoor ? 'outdoor' : 'indoor',
          indoorOutdoorLabel: outdoor && indoor ? '室內外皆有' : outdoor ? '戶外場域' : '室內場館（以公告為準）',
          image: STOCK[category],
          highlights: [
            `活動期間：${dates.start}${dates.end !== dates.start ? ` ~ ${dates.end}` : ''}`,
            `地點：${venue}`,
            `資料來源：${feed.organizer}官網 RSS（每日自動同步）`
          ],
          notice: it.desc ? it.desc.slice(0, 180) + (it.desc.length > 180 ? '…' : '') : '詳情請見縣市政府官方公告。',
          organizer: feed.organizer,
          isLiveApi: true,
          sourceType: 'municipal_rss',
          sourceWebName: `${feed.organizer}官網 RSS`
        });
      }

      console.log(`  🏛️ ${feed.organizer} (${feed.id})：掃描 ${items.length} 則，收錄 ${kept} 檔`);
    } catch (err) {
      const prev = previousEvents.filter(
        e => e.sourceType === 'municipal_rss' && e.id.startsWith(`muni-rss-${feed.id}-`) && (e.eventEndDate || e.eventStartDate) >= todayStr
      );
      results.push(...prev);
      console.warn(`  ⚠️ ${feed.organizer} (${feed.id}) 同步失敗（${err.message}），沿用上次 ${prev.length} 檔`);
    }
  }

  return results;
}
