// 台灣各縣市與區域對應
export const REGIONS = {
  north: {
    id: 'north',
    name: '北部地區',
    shortName: '北部',
    counties: ['臺北市', '新北市', '基隆市', '桃園市', '新竹市', '新竹縣', '宜蘭縣'],
    color: '#3B82F6'
  },
  central: {
    id: 'central',
    name: '中部地區',
    shortName: '中部',
    counties: ['苗栗縣', '臺中市', '彰化縣', '南投縣', '雲林縣'],
    color: '#10B981'
  },
  south: {
    id: 'south',
    name: '南部地區',
    shortName: '南部',
    counties: ['嘉義市', '嘉義縣', '臺南市', '高雄市', '屏東縣'],
    color: '#F59E0B'
  },
  east: {
    id: 'east',
    name: '東部地區',
    shortName: '東部',
    counties: ['花蓮縣', '臺東縣'],
    color: '#8B5CF6'
  }
};

export const CATEGORIES = [
  { id: 'all', name: '全部類型', icon: 'Sparkles', color: '#6366F1' },
  { id: 'exhibition', name: '主題展覽', icon: 'Compass', color: '#0EA5E9', desc: '恐龍特展、沉浸光影、自然科教館' },
  { id: 'performance', name: '舞台表演', icon: 'Drama', color: '#EC4899', desc: '劇團巡演、偶戲童話、親子交響樂' },
  { id: 'government', name: '政府活動', icon: 'Landmark', color: '#10B981', desc: '市立圖書館節慶、美術館童樂、公立免門票' },
  { id: 'solar_term', name: '節氣節慶', icon: 'SunMedium', color: '#F97316', desc: '萬聖踩街、立冬野餐、秋收農事、聖誕點燈' },
  { id: 'department_store', name: '百貨同樂', icon: 'ShoppingBag', color: '#8B5CF6', desc: '新光三越/SOGO/巨城/LaLaport 帶動唱、人偶見面會、假日表演、快閃特展' }
];

export const AGE_PRESETS = [
  { id: 'all', label: '全年齡皆宜', min: 0, max: 99, icon: 'Users' },
  { id: 'toddler', label: '0-2 歲 萌寶感統', min: 0, max: 2, icon: 'Baby' },
  { id: 'preschool', label: '3-6 歲 幼兒啟蒙', min: 3, max: 6, icon: 'Smile' },
  { id: 'elementary', label: '7-12 歲 國小科普', min: 7, max: 12, icon: 'GraduationCap' }
];

export const BOOKING_STATUSES = {
  booking_soon: {
    id: 'booking_soon',
    label: '即將開搶預告',
    badgeClass: 'badge-alert',
    description: '熱門場次即將開放，建議設鬧鐘！'
  },
  booking_open: {
    id: 'booking_open',
    label: '搶票預約中',
    badgeClass: 'badge-warning',
    description: '席位有限，熱烈預約搶訂中'
  },
  almost_full: {
    id: 'almost_full',
    label: '席次即將額滿',
    badgeClass: 'badge-danger',
    description: '僅剩少量名額或少數場次'
  },
  free_walkin: {
    id: 'free_walkin',
    label: '免預約自由入場',
    badgeClass: 'badge-success',
    description: '免排線上登記，直接到場同樂'
  },
  tickets_selling: {
    id: 'tickets_selling',
    label: '常態售票中',
    badgeClass: 'badge-info',
    description: '展期內可隨時購票預約入場'
  }
};

// 2026年未來2個月（10月下旬～12月下旬）親子精選活動資料庫
// 手動精選活動：只收錄已核實、附原始公告連結的活動（未經核實的內容已全部移除）
export const MOCK_EVENTS = [];

export const IG_CURATORS = [
  {
    id: 'curator-zaodao',
    name: '造島。Studio',
    handle: 'Inspireisland。造島',
    badge: '🎨 特色手作與感統體驗',
    avatar: '🏝️',
    desc: '結合「職能治療觀點」與「陶藝創作」，注重孩子感覺統合、小肌肉協調、專注力與自我覺察的特色手作體驗。',
    tagQuery: '造島',
    igUrl: 'https://www.facebook.com/search/top?q=Inspireisland%E3%80%82%E9%80%A0%E5%B3%B6',
    accentColor: '#10B981'
  },
  {
    id: 'curator-ivy',
    name: 'Ivy Around 親子旅遊',
    handle: '@ivywoww',
    badge: '🌿 育兒玩樂與精選展演',
    avatar: '👒',
    desc: '媽咪 Ivy 與 Heidi 的生活探險，定期分享全台週末去哪玩、草地野餐、特色展演活動、食宿攻略與精選行程。',
    tagQuery: 'Ivy',
    igUrl: 'https://www.instagram.com/ivywoww',
    accentColor: '#EC4899'
  },
  {
    id: 'curator-caomom',
    name: '小蔡媽咪親子旅遊',
    handle: '小蔡媽咪親子旅遊',
    badge: '🎪 每日更新旅行懶人包',
    avatar: '🎈',
    desc: '每日更新親子旅行懶人包與全台大型共融遊戲場活動資訊，專注高 CP 值免門票大放電景點與即時限時優惠。',
    tagQuery: '小蔡媽咪',
    igUrl: 'https://www.youtube.com',
    accentColor: '#F59E0B'
  }
];
