/* ============================================================
   K-Local Pass — app.js
   Korean modern travel magazine: local spots · specialties ·
   K-content · show-to-local cards · local tips · travel passes ·
   transit & essentials guide. 10 languages, offline localStorage.
   ============================================================ */
(function () {
  'use strict';

  /* build-mode switch: config.js / ?mode=production 에서는 테스트 UI를 숨깁니다 */
  function isProdBuild() { return String(window.JJUDRO_BUILD_MODE || '').toLowerCase() === 'production'; }

  var APP = window.APP_CONFIG;

  /* ---------------- static data ---------------- */
  var CITIES = [
    { id: 'busan', accent: '#D94E3B' },
    { id: 'seoul', accent: '#1B2A4A' },
    { id: 'jeju', accent: '#C96A2B' },
    { id: 'gyeongju', accent: '#8C5A2B' },
    { id: 'jeonju', accent: '#9B3D4F' }
  ];
  var THEMES = ['all', 'night', 'alley', 'market', 'gift', 'kcontent', 'family'];
  var THEME_ICON = { night: '🌙', alley: '☕', market: '🧺', gift: '🎁', kcontent: '🎬', family: '👨‍👩‍👧' };

  /* [id, city, themes, free(1/0), english map query] */
  var ITEM_ROWS = [
    ['huinnyeoul', 'busan', ['kcontent', 'night', 'alley'], 1, 'Huinnyeoul Culture Village Busan'],
    ['gamcheon', 'busan', ['alley', 'family'], 0, 'Gamcheon Culture Village Busan'],
    ['jagalchi', 'busan', ['market'], 1, 'Jagalchi Market Busan'],
    ['biff', 'busan', ['market', 'night'], 0, 'BIFF Square Gukje Market Busan'],
    ['gwangalli', 'busan', ['night', 'family'], 0, 'Gwangalli Beach Busan'],
    ['taejongdae', 'busan', ['night', 'family'], 0, 'Taejongdae Resort Park Busan'],
    ['jeonpo', 'busan', ['alley'], 0, 'Jeonpo Cafe Street Busan'],
    ['samjin', 'busan', ['gift'], 0, 'Samjin Amook Yeongdo Busan'],
    ['gijang', 'busan', ['gift'], 0, 'Gijang Market Busan'],
    ['seongsu', 'seoul', ['alley'], 1, 'Yeonmujang-gil Seongsu-dong Seoul'],
    ['seoulforest', 'seoul', ['family', 'night'], 0, 'Seoul Forest'],
    ['euljiro', 'seoul', ['alley', 'night'], 0, 'Euljiro Nogari Alley Seoul'],
    ['ddp', 'seoul', ['night', 'kcontent'], 0, 'Dongdaemun Design Plaza Seoul'],
    ['bukchon', 'seoul', ['kcontent', 'alley'], 1, 'Bukchon Hanok Village Seoul'],
    ['gwangjang', 'seoul', ['market'], 0, 'Gwangjang Market Seoul'],
    ['hongdae', 'seoul', ['alley', 'night'], 0, 'Hongdae Yeonnam-dong Seoul'],
    ['namsan', 'seoul', ['night', 'family'], 0, 'N Seoul Tower'],
    ['insadong', 'seoul', ['gift', 'alley'], 0, 'Insadong Ssamzigil Seoul'],
    ['seongsan', 'jeju', ['night', 'family', 'kcontent'], 1, 'Seongsan Ilchulbong Jeju'],
    ['hallasan', 'jeju', ['family'], 1, 'Hallasan National Park Jeju'],
    ['aewol', 'jeju', ['alley', 'night'], 0, 'Aewol Cafe Street Jeju'],
    ['dongmun', 'jeju', ['market'], 0, 'Dongmun Traditional Market Jeju'],
    ['udo', 'jeju', ['family', 'kcontent'], 0, 'Udo Island Jeju'],
    ['gimnyeong', 'jeju', ['kcontent', 'night'], 0, 'Gimnyeong Beach Jeju'],
    ['sinchang', 'jeju', ['night', 'kcontent'], 0, 'Sinchang Windmill Coast Jeju'],
    ['osulloc', 'jeju', ['gift', 'family'], 0, 'Osulloc Tea Museum Jeju'],
    ['gamgyul', 'jeju', ['gift'], 0, 'Dongmun Market Jeju tangerine'],
    ['bulguksa', 'gyeongju', ['family'], 1, 'Bulguksa Temple Gyeongju'],
    ['seokguram', 'gyeongju', ['family'], 1, 'Seokguram Grotto Gyeongju'],
    ['cheomseongdae', 'gyeongju', ['night', 'kcontent'], 0, 'Cheomseongdae Daereungwon Gyeongju'],
    ['donggung', 'gyeongju', ['night', 'kcontent'], 0, 'Donggung Palace Wolji Pond Gyeongju'],
    ['hwangnidan', 'gyeongju', ['alley', 'night'], 0, 'Hwangnidan-gil Gyeongju'],
    ['woljeonggyo', 'gyeongju', ['night', 'family'], 0, 'Woljeonggyo Bridge Gyeongju'],
    ['hwangnambbang', 'gyeongju', ['gift'], 0, 'Hwangnam Bread Gyeongju'],
    ['chalboribbang', 'gyeongju', ['gift'], 0, 'Chalboribbang Gyeongju'],
    ['hanokvillage', 'jeonju', ['alley', 'kcontent'], 1, 'Jeonju Hanok Village'],
    ['hanbyeok', 'jeonju', ['kcontent', 'night'], 1, 'Hanbyeokdang Hanbyeokgul Jeonju'],
    ['omokdae', 'jeonju', ['kcontent', 'night'], 0, 'Omokdae Jeonju'],
    ['gyeonggijeon', 'jeonju', ['family'], 0, 'Gyeonggijeon Shrine Jeonju'],
    ['jeondong', 'jeonju', ['night', 'family'], 0, 'Jeondong Catholic Cathedral Jeonju'],
    ['nambu', 'jeonju', ['market', 'night'], 0, 'Jeonju Nambu Market'],
    ['pnb', 'jeonju', ['gift'], 0, 'PNB Pungnyeon Bakery Jeonju'],
    ['jjhangwa', 'jeonju', ['gift'], 0, 'Jeonju traditional hangwa'],
    ['seohak', 'jeonju', ['kcontent', 'alley'], 0, 'Seohak-dong Art Village Jeonju']
  ];
  /* v1.2 metadata: [ranking category, interest tags]
     No seed averages or review counts: every rating shown comes only from what the
     user records on this device (localStorage). Before any local record the UI says so. */
  var ITEM_EXT = {
    huinnyeoul: ['kcontent', 'kcontent night alley'],
    gamcheon: ['sight', 'alley family'],
    jagalchi: ['food', 'food market'],
    biff: ['food', 'food market night'],
    gwangalli: ['sight', 'night family'],
    taejongdae: ['sight', 'night family'],
    jeonpo: ['cafe', 'cafe alley night'],
    samjin: ['gift', 'gift food'],
    gijang: ['gift', 'gift market'],
    seongsu: ['cafe', 'cafe alley'],
    seoulforest: ['sight', 'family'],
    euljiro: ['food', 'food night alley'],
    ddp: ['sight', 'night alley'],
    bukchon: ['kcontent', 'kcontent alley'],
    gwangjang: ['food', 'food market'],
    hongdae: ['sight', 'alley night cafe'],
    namsan: ['sight', 'night family'],
    insadong: ['sight', 'gift alley'],
    seongsan: ['kcontent', 'kcontent night family'],
    hallasan: ['sight', 'family'],
    aewol: ['cafe', 'cafe night'],
    dongmun: ['food', 'food market gift'],
    udo: ['sight', 'family food'],
    gimnyeong: ['kcontent', 'kcontent night'],
    sinchang: ['kcontent', 'kcontent night'],
    osulloc: ['cafe', 'cafe gift family'],
    gamgyul: ['gift', 'gift market'],
    bulguksa: ['sight', 'family'],
    seokguram: ['sight', 'family'],
    cheomseongdae: ['kcontent', 'kcontent night family'],
    donggung: ['kcontent', 'kcontent night'],
    hwangnidan: ['cafe', 'cafe alley night'],
    woljeonggyo: ['sight', 'night family'],
    hwangnambbang: ['gift', 'gift cafe'],
    chalboribbang: ['gift', 'gift cafe'],
    hanokvillage: ['sight', 'alley food gift'],
    hanbyeok: ['kcontent', 'kcontent night alley'],
    omokdae: ['kcontent', 'kcontent alley'],
    gyeonggijeon: ['sight', 'alley'],
    jeondong: ['sight', 'night alley'],
    nambu: ['food', 'food market night'],
    pnb: ['gift', 'gift cafe'],
    jjhangwa: ['gift', 'gift cafe'],
    seohak: ['kcontent', 'kcontent alley cafe', 4.4, 10]
  };
  var ITEMS = ITEM_ROWS.map(function (r, i) {
    var e = ITEM_EXT[r[0]] || ['sight', ''];
    return { id: r[0], city: r[1], th: r[2], free: !!r[3], en: r[4], idx: i, cat: e[0], ints: e[1] ? e[1].split(' ') : [] };
  });
  var ITEM_BY_ID = {};
  ITEMS.forEach(function (it) { ITEM_BY_ID[it.id] = it; });
  var FREE_COUNT = ITEMS.filter(function (it) { return it.free; }).length;

  /* v1.2 personalized interests + ranking categories */
  var INTERESTS = [
    { k: 'food', icon: '🍜' },
    { k: 'cafe', icon: '☕' },
    { k: 'night', icon: '🌙' },
    { k: 'alley', icon: '🏘️' },
    { k: 'market', icon: '🧺' },
    { k: 'gift', icon: '🎁' },
    { k: 'kcontent', icon: '🎬' },
    { k: 'family', icon: '👨‍👩‍👧' }
  ];
  var INTEREST_KEYS = INTERESTS.map(function (x) { return x.k; });
  var RANK_CATS = ['all', 'food', 'cafe', 'sight', 'gift', 'kcontent'];
  var RANK_CAT_ICON = { all: '✦', food: '🍜', cafe: '☕', sight: '🏞️', gift: '🎁', kcontent: '🎬' };

  /* [id, icon, free] — 4 free basic cards + 12 pass cards */
  var CARD_ROWS = [
    ['spicy', '\uD83C\uDF36\uFE0F', 1], ['price', '\uD83D\uDCB0', 1], ['card', '\uD83D\uDCB3', 1], ['toilet', '\uD83D\uDEBB', 1],
    ['taxi-huinnyeoul', '\uD83D\uDE95', 0], ['taxi-busan', '\uD83D\uDE95', 0], ['taxi-seongsan', '\uD83D\uDE95', 0], ['taxi-jeonju', '\uD83D\uDE95', 0],
    ['meter', '\u23F1\uFE0F', 0], ['bigvan', '\uD83D\uDE90', 0],
    ['krw', '\uD83D\uDCB4', 0], ['counter', '\uD83C\uDFEA', 0], ['atm', '\uD83C\uDFE7', 0], ['change', '\uD83E\uDE99', 0],
    ['tmoney-buy', '\uD83D\uDCB3', 0], ['tmoney-charge', '\u2795', 0], ['receipt', '\uD83E\uDDFE', 0],
    ['waitHelp', '\uD83D\uDCDD', 0], ['callBook', '\uD83D\uDCDE', 0], ['waitCount', '\u23F3', 0], ['paperWait', '\u270D\uFE0F', 0],
    ['solo', '\uD83C\uDF7D\uFE0F', 0], ['solo2', '\uD83C\uDF72', 0], ['onePortion', '\uD83C\uDF5A', 0], ['openToday', '\uD83D\uDD52', 0],
    ['anchovy', '\uD83D\uDC1F', 0], ['jeotgal', '\uD83E\uDD90', 0], ['egg', '\uD83E\uDD5A', 0], ['kiosk', '\uD83D\uDDA5\uFE0F', 0],
    ['mild', '\uD83C\uDF6C', 0], ['takeout', '\uD83E\uDD61', 0], ['packing', '\uD83C\uDF81', 0], ['nopork', '\uD83E\uDD69', 0],
    ['peanut', '\uD83E\uDD5C', 0], ['veg', '\uD83E\uDD57', 0], ['wifi', '\uD83D\uDCF6', 0]
  ];
  var CARDS = CARD_ROWS.map(function (r) { return { id: r[0], icon: r[1], free: !!r[2] }; });
  var CARD_BY_ID = {};
  CARDS.forEach(function (c) { CARD_BY_ID[c.id] = c; });
  /* paid card groups (rendered as sections on the Cards tab) */
  var CARD_GROUPS = [
    { key: 'gTaxi', ids: ['taxi-huinnyeoul', 'taxi-busan', 'taxi-seongsan', 'taxi-jeonju', 'meter', 'bigvan'] },
    { key: 'gPay', ids: ['krw', 'counter', 'atm', 'change', 'tmoney-buy', 'tmoney-charge', 'receipt'] },
    { key: 'gBook', ids: ['waitHelp', 'callBook', 'waitCount', 'paperWait'] },
    { key: 'gDine', ids: ['solo', 'solo2', 'onePortion', 'openToday', 'anchovy', 'jeotgal', 'egg', 'kiosk', 'mild', 'takeout', 'packing', 'nopork', 'peanut', 'veg', 'wifi'] }
  ];
  /* Korean name + area + nearest station for the one-touch copy kit (Korean data, used as show-to-local text) */
  var KO_AREA = {
    huinnyeoul: '부산 영도구 영선동', gamcheon: '부산 사하구 감천동', jagalchi: '부산 중구 남포동4가', biff: '부산 중구 남포동', gwangalli: '부산 수영구 광안동',
    taejongdae: '부산 영도구 동삼동', jeonpo: '부산 부산진구 전포동', samjin: '부산 영도구 봉래동', gijang: '부산 기장군 기장읍',
    seongsu: '서울 성동구 성수동2가', seoulforest: '서울 성동구 뚝섬로', euljiro: '서울 중구 을지로3가', ddp: '서울 중구 을지로7가', bukchon: '서울 종로구 가회동·계동',
    gwangjang: '서울 종로구 예지동·종로4가', hongdae: '서울 마포구 서교동·연남동', namsan: '서울 용산구 용산동2가', insadong: '서울 종로구 인사동',
    seongsan: '제주 서귀포시 성산읍 성산리', hallasan: '제주 한라산국립공원 어리목', aewol: '제주시 애월읍', dongmun: '제주시 일도일동', udo: '제주시 우도면',
    gimnyeong: '제주시 구좌읍 김녕리', sinchang: '제주시 한경면 신창리', osulloc: '제주 서귀포시 안덕면 서광리', gamgyul: '제주시 동문시장·중앙로',
    bulguksa: '경주시 진현동 불국로', seokguram: '경주시 토함산 석굴로', cheomseongdae: '경주시 인왕동·황남동', donggung: '경주시 원화로(인왕동)', hwangnidan: '경주시 황남동',
    woljeonggyo: '경주시 교동', hwangnambbang: '경주시 황남동', chalboribbang: '경주역 앞·경주 시내',
    hanokvillage: '전주시 완산구 교동', hanbyeok: '전주시 완산구 교동(한벽당 옆)', omokdae: '전주시 완산구 교동', gyeonggijeon: '전주시 완산구 풍남동', jeondong: '전주시 완산구 전동',
    nambu: '전주시 완산구 전동·다가동', pnb: '전주시 완산구 은행로(한옥마을점)', jjhangwa: '전주시 남부시장·한옥마을', seohak: '전주시 완산구 서학동'
  };
  var KO_NEAR = {
    huinnyeoul: '남포역(1호선) → 영도대교 건너 버스', gamcheon: '토성역(1호선) → 마을버스 사하1-1', jagalchi: '자갈치역(1호선) 10번 출구', biff: '남포역(1호선) 또는 자갈치역', gwangalli: '광안역(2호선)',
    taejongdae: '남포역·충무동 → 태종대행 버스', jeonpo: '전포역·서면역(2호선)', samjin: '남포역 → 영도 봉래동', gijang: '동해선 기장역 또는 기장시장',
    seongsu: '성수역(2호선) 또는 서울숲역', seoulforest: '서울숲역(수인분당) 3번 출구', euljiro: '을지로3가역(2·3호선)', ddp: '동대문역사문화공원역(2·4·5호선)', bukchon: '안국역(3호선) 2번 출구',
    gwangjang: '종로5가역(1호선) 8번 출구', hongdae: '홍대입구역(2호선·공항철도) 3번 출구', namsan: '명동역(4호선) → 남산순환버스', insadong: '안국역(3호선) 6번 출구',
    seongsan: '제주버스터미널 → 급행 211번', hallasan: '제주버스터미널 → 240번(어리목)', aewol: '제주버스터미널 → 202번', dongmun: '제주항·관덕정 도보 5분', udo: '성산포항 여객선 터미널',
    gimnyeong: '제주버스터미널 → 101·201번', sinchang: '제주버스터미널 → 202번', osulloc: '동광환승정류장(급행 151·152번)', gamgyul: '동문시장·중앙로 상점가',
    bulguksa: '경주 시외버스터미널·경주역 → 10·11번', seokguram: '불국사 → 12번 버스', cheomseongdae: '황리단길 바로 옆(도보)', donggung: '첨성대에서 도보 10분', hwangnidan: '대릉원 바로 옆',
    woljeonggyo: '동궁과 월지에서 도보 5분', hwangnambbang: '대릉원·경주역 부근', chalboribbang: '경주역 앞',
    hanokvillage: '전주역 → 버스·택시 15분', hanbyeok: '한옥마을 남천교에서 도보 5분', omokdae: '한옥마을 중심에서 도보 5분', gyeonggijeon: '한옥마을 중심부', jeondong: '한옥마을 입구',
    nambu: '한옥마을에서 도보 10분', pnb: '한옥마을 본점·전주역 1층', jjhangwa: '남부시장·한옥마을 전통과자점', seohak: '한옥마을에서 남천교 건너 도보 10분'
  };

  /* Korean-only recommended questions & tips (shown when the UI language is Korean) */
  var KO_Q = {
    heading: '현지인에게 이렇게 물어보세요',
    sub: '한국인 여행자를 위한 추천 질문과 팁. 외국인에게 보여 주는 한국어 카드는 언어를 바꾸면 나와요.',
    items: [
      ['🍜', '이 동네에서 꼭 먹어야 할 음식이 뭐예요?', '가장 현지인다운 한 끼를 추천받는 질문. 시장 상인이나 택시 기사님께 물어보면 숨은 맛집을 알려 줘요.'],
      ['📸', '사진이 제일 잘 나오는 시간과 장소는 어디예요?', '일몰·야경 시간대에 맞춰 가면 같은 장소도 두 배로 예뻐요.'],
      ['🚌', '여기서 시내까지 버스나 지하철로 어떻게 가요?', '막차 시간과 환승역을 함께 물어보면 돌아올 때 실패하지 않아요.'],
      ['🎁', '이 지역 특산품 중 선물하기 좋은 건 뭐예요?', '포장이 되고 오래 보관되는 것을 고르면 좋아요. 시장에서는 시식을 부탁해도 괜찮아요.'],
      ['🗣️', '현지인들이 자주 쓰는 인사말이 있나요?', "'안녕하세요' 한마디면 가게에서 훨씬 다정하게 대해 줘요."],
      ['💸', '여기 가격은 보통 얼마 정도예요?', '시장에서는 가격을 물어보고 흥정하기보다, 양과 단위를 확인하는 게 좋아요.'],
      ['🌶️', '이 음식은 얼마나 매가요?', "'덜 맵게', '안 맵게' 부탁하면 대부분 맞춰 줘요."],
      ['🕒', '지금 가기 좋은 시간인가요?', '인기 명소는 오전 9시 전이나 저녁 7시 이후가 한적해요.']
    ]
  };

  /* Community sample posts — one per country/language, translated into all 10 languages */
  /* No seeded community posts: every tip shown is written on this device by the user. */
  var SAMPLE_TIPS = [];
  var LANG_TAG = { ko: 'KO', en: 'EN', ja: 'JA', 'zh-CN': 'ZH-CN', 'zh-TW': 'ZH-TW', es: 'ES', de: 'DE', fr: 'FR', pt: 'PT', vi: 'VI' };
  var STATUSES = ['mellow', 'normal', 'crowded', 'soldout', 'weather'];
  var POPULAR_LOUNGES = [['busan', 'ko'], ['seoul', 'ja'], ['jeju', 'zh-CN'], ['jeonju', 'zh-TW'], ['gyeongju', 'fr'], ['busan', 'en']];

  var TRANSIT_BLOCKS = ['air', 'rail', 'card', 'taxi'];
  var CITY_TRANSIT = ['busan', 'seoul', 'jeju', 'gyeongju', 'jeonju'];
  var ESS_BLOCKS = ['locker', 'pay', 'net', 'tax', 'cn', 'num'];
  var BLOCK_ICON = {
    air: '✈️', rail: '🚄', card: '💳', taxi: '🚕', busan: '🎡', seoul: '🏙️', jeju: '🍊', gyeongju: '🏯', jeonju: '🏮',
    locker: '🧳', pay: '🏪', net: '📶', tax: '🧾', cn: '📱', num: '☎️', k3: '📞', k4: '🍽️', k5: '💳'
  };

  /* ---------------- state ---------------- */
  function defaultState() {
    return { pass: null, tips: [], meta: {}, friends: [], myRatings: {}, prefs: { city: 'busan', theme: 'all', prov: 'busan', sub: 'all', autoTranslate: true, interests: [], interestsOnboarded: false } };
  }
  /* old saves only had prefs.city — map it onto the new province / sub-region selection */
  function regionFromCity(city) {
    if (city === 'gyeongju') return { prov: 'gyeongbuk', sub: 'gyeongbuk_gyeongju' };
    if (city === 'jeonju') return { prov: 'jeonbuk', sub: 'jeonbuk_jeonju' };
    var ok = city === 'all' || CITIES.some(function (c) { return c.id === city; });
    if (!ok) city = 'busan';
    if (city === 'all') return { prov: 'all', sub: 'all' };
    return { prov: city, sub: 'all' };
  }
  function normalizeRegionPrefs(prefs, migrateFromCity) {
    if (migrateFromCity) {
      var rf = regionFromCity(prefs.city);
      prefs.prov = rf.prov; prefs.sub = rf.sub;
    }
    if (!(prefs.prov === 'all' || PROV_BY_K[prefs.prov])) prefs.prov = 'all';
    if (prefs.prov === 'all') prefs.sub = 'all';
    if (prefs.sub !== 'all' && !(SUB_BY_K[prefs.sub] && SUB_BY_K[prefs.sub].prov === prefs.prov)) prefs.sub = 'all';
  }
  var state = defaultState();
  var ui = { tab: 'home', q: '', tipFilter: 'all', langFilter: 'all', bookOnly: false, friendsOnly: false, tipOpen: false, formCity: 'busan', formStatus: 'normal', buying: null, homeMode: 'explore', rankCat: 'all', eventRegion: 'all' };
  var tmpInterests = [];

  function cleanInterests(arr) {
    if (!Array.isArray(arr)) return [];
    return arr.filter(function (k, i, a) { return INTEREST_KEYS.indexOf(k) >= 0 && a.indexOf(k) === i; });
  }
  function cleanRatings(obj) {
    var out = {};
    if (!obj || typeof obj !== 'object') return out;
    Object.keys(obj).forEach(function (k) {
      var v = obj[k];
      if (ITEM_BY_ID[k] && typeof v === 'number' && v >= 1 && v <= 5) out[k] = Math.round(v);
    });
    return out;
  }
  /* ---- backup JSON restore: whitelist of pure user data only ----
     A backup file must never be able to grant (or clear) a pass. Payment / entitlement
     fields (pass, billingTest, isPro, admin, playManaged, subscription …) are never read
     from the file; only the whitelisted user fields below are copied. */
  var BAD_KEYS = ['__proto__', 'constructor', 'prototype'];
  var TIP_ID_RE = /^[A-Za-z0-9_-]{1,40}$/; /* safe id shape: letters, digits, _ and - only */
  function cleanTipId(v) { return (typeof v === 'string' && TIP_ID_RE.test(v)) ? v : uid(); }
  function cleanTips(arr) {
    if (!Array.isArray(arr)) return [];
    var out = [];
    arr.forEach(function (x) {
      if (!x || typeof x !== 'object' || typeof x.text !== 'string') return;
      out.push({
        id: cleanTipId(x.id),
        city: typeof x.city === 'string' ? x.city.slice(0, 32) : 'busan',
        text: x.text.slice(0, 280),
        author: typeof x.author === 'string' ? x.author.slice(0, 24) : '',
        lang: typeof x.lang === 'string' ? x.lang.slice(0, 10) : 'en',
        status: STATUSES.indexOf(x.status) >= 0 ? x.status : 'normal',
        ts: (typeof x.ts === 'number' && isFinite(x.ts)) ? x.ts : Date.now()
      });
    });
    return out;
  }
  function cleanMeta(obj) {
    var out = {};
    if (!obj || typeof obj !== 'object') return out;
    Object.keys(obj).forEach(function (id) {
      if (BAD_KEYS.indexOf(id) >= 0 || id.length > 64) return;
      var m = obj[id];
      if (!m || typeof m !== 'object') return;
      var c = {};
      ['likes', 'helpful', 'meToo'].forEach(function (k) {
        if (typeof m[k] === 'number' && isFinite(m[k]) && m[k] >= 0) c[k] = Math.floor(m[k]);
      });
      ['saved', 'bookmarked', 'help', 'me'].forEach(function (k) {
        if (typeof m[k] === 'boolean') c[k] = m[k];
      });
      if (Object.keys(c).length) out[id] = c;
    });
    return out;
  }
  function cleanFriends(arr) {
    if (!Array.isArray(arr)) return [];
    var out = [];
    arr.forEach(function (x) {
      if (typeof x !== 'string') return;
      var v = x.trim().slice(0, 64);
      if (v && out.indexOf(v) < 0 && out.length < 500) out.push(v);
    });
    return out;
  }

  function load() {
    var s = store.get('state', null);
    state = defaultState();
    if (s && typeof s === 'object') {
      if (s.pass && typeof s.pass === 'object') state.pass = s.pass;
      /* every tips / meta / friends value read from storage is cleaned: bad id shapes are re-issued (data-tip/data-id escape + id allowlist) */
      if (Array.isArray(s.tips)) state.tips = cleanTips(s.tips);
      if (s.meta && typeof s.meta === 'object') state.meta = cleanMeta(s.meta);
      if (Array.isArray(s.friends)) state.friends = cleanFriends(s.friends);
      state.myRatings = cleanRatings(s.myRatings);
      var hasProv = false;
      if (s.prefs && typeof s.prefs === 'object') {
        if (s.prefs.city) state.prefs.city = s.prefs.city;
        if (s.prefs.theme) state.prefs.theme = s.prefs.theme;
        if (s.prefs.prov !== undefined) { state.prefs.prov = s.prefs.prov; hasProv = true; }
        if (s.prefs.sub !== undefined) state.prefs.sub = s.prefs.sub;
        if (s.prefs.autoTranslate === false) state.prefs.autoTranslate = false;
        state.prefs.interests = cleanInterests(s.prefs.interests);
        if (s.prefs.interestsOnboarded === true) state.prefs.interestsOnboarded = true;
      }
      normalizeRegionPrefs(state.prefs, !hasProv);
    } else {
      normalizeRegionPrefs(state.prefs, false);
    }
    if (!(state.prefs.city === 'all' || CITIES.some(function (c) { return c.id === state.prefs.city; }))) state.prefs.city = 'all';
    if (THEMES.indexOf(state.prefs.theme) < 0) state.prefs.theme = 'all';
    /* production build: never keep a test pass from a preview session */
    if (isProdBuild() && state.pass && state.pass.test) { state.pass = null; store.set('billingTest', false); }
    syncCityFromRegion();
    ui.formCity = state.prefs.city;
  }
  function save() { return store.set('state', state); } /* false when the write failed (storage full) */

  /* ---------------- v1.2 ratings · ranking · interests helpers ---------------- */
  function myRatingOf(id) {
    var r = state.myRatings[id];
    return (typeof r === 'number' && r >= 1 && r <= 5) ? r : 0;
  }
  /* Local-only ratings: no seed average or sample review count. */
  function ratingOf(it) {
    var my = myRatingOf(it.id);
    return { avg: my, has: my > 0, cnt: my ? 1 : 0, my: my };
  }
  function rateText(v) {
    try {
      return new Intl.NumberFormat(I18N.LOCALES[I18N.lang] || 'en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(v);
    } catch (e) { return Number(v).toFixed(1); }
  }
  /* Ranking only over places the user actually rated on this device (no dummy ranking). */
  function rankList(cat) {
    var list = ITEMS.filter(function (it) { return (cat === 'all' || it.cat === cat) && myRatingOf(it.id) > 0; });
    list.sort(function (a, b) {
      var A = myRatingOf(a.id), B = myRatingOf(b.id);
      if (B !== A) return B - A;
      return a.idx - b.idx;
    });
    return list;
  }
  function rankPos(it) {
    var list = rankList(it.cat);
    for (var i = 0; i < list.length; i++) if (list[i].id === it.id) return i + 1;
    return 0;
  }
  function interestLabel(k) { return t('int.i.' + k); }
  function interestIcon(k) {
    var d = INTERESTS.filter(function (x) { return x.k === k; })[0];
    return d ? d.icon : '';
  }
  function matchedInterests(it) {
    return (state.prefs.interests || []).filter(function (k) { return it.ints.indexOf(k) >= 0; });
  }
  function recList() {
    var sel = state.prefs.interests || [];
    if (!sel.length) return [];
    return ITEMS.map(function (it) {
      return { it: it, m: matchedInterests(it).length, r: ratingOf(it) };
    }).filter(function (x) { return x.m > 0; })
      .sort(function (a, b) {
        if (b.m !== a.m) return b.m - a.m;
        if (b.r.avg !== a.r.avg) return b.r.avg - a.r.avg;
        return a.it.idx - b.it.idx;
      }).slice(0, 5).map(function (x) { return x.it; });
  }
  function cityImg(cityId) { return './assets/cities/' + cityId + '.jpg'; }

  /* ---------------- pass helpers ---------------- */
  /* playManaged (monthly subscription confirmed by Google Play) has no client-side expiry — Play manages renewal. */
  function passActive() { return !!(state.pass && (state.pass.playManaged || state.pass.expiresAt > Date.now())); }
  function passLeftDays() {
    if (!passActive()) return 0;
    if (state.pass.playManaged || !state.pass.expiresAt) return 0;
    return Math.max(1, Math.ceil((state.pass.expiresAt - Date.now()) / DAY));
  }
  function canOpenItem(it) { return it.free || passActive(); }
  function canOpenCard(c) { return c.free || passActive(); }

  function activatePass(productId, source, info) {
    var p = productById(productId);
    if (!p) return;
    var now = Date.now();
    var expires = null;
    if (info && info.expiresAt != null) expires = +info.expiresAt;
    else if (p.type === 'sub' && source === 'play') expires = null; /* Play owns renewal — never fabricate an expiry */
    else expires = now + p.days * DAY;
    state.pass = { productId: p.id, key: p.key, startedAt: now, expiresAt: expires,
      playManaged: p.type === 'sub' && expires === null,
      autoRenew: info && info.autoRenew !== undefined ? !!info.autoRenew : true,
      purchaseToken: (info && info.purchaseToken) || null, orderId: (info && info.orderId) || null,
      test: source === 'test' };
    save();
  }

  /* ---------------- i18n helpers ---------------- */
  function koT(key) { return (I18N.dict.ko && I18N.dict.ko[key]) || ''; }
  function hT(key, fallback) { return I18N.has(I18N.lang, key) ? I18N.t(key) : (fallback || ''); }
  function roParticle(name) {
    var s = String(name || '').trim();
    if (!s) return '로';
    var ch = s.charAt(s.length - 1);
    var code = ch.charCodeAt(0);
    if (code >= 0xAC00 && code <= 0xD7A3) { var j = (code - 0xAC00) % 28; return (j === 0 || j === 8) ? '로' : '으로'; }
    if (/[a-zA-Z0-9]/.test(ch)) return '로';
    return '로';
  }
  function taxiPhrase(itemId) {
    var ko = koT('it.' + itemId + '.n');
    return '택시: ' + ko + roParticle(ko) + ' 가 주세요';
  }

  /* ---------------- tips helpers ---------------- */
  function sampleTs(s) { return Date.now() - s.ageMin * 60000; }
  function metaOf(id) {
    if (!state.meta[id] || typeof state.meta[id] !== 'object') state.meta[id] = {};
    var m = state.meta[id];
    if (typeof m.likes !== 'number') m.likes = 0;
    if (typeof m.helpful !== 'number') m.helpful = 0;
    if (typeof m.meToo !== 'number') m.meToo = 0;
    if (m.saved === undefined) m.saved = !!m.bookmarked;
    return m;
  }
  function allTips() {
    var out = SAMPLE_TIPS.map(function (s) {
      var m = metaOf(s.id);
      return {
        id: s.id, city: s.city, sample: true, lang: s.lang, status: s.status, ts: sampleTs(s),
        author: t('tp.' + s.id + '.a'), text: t('tp.' + s.id + '.t'), orig: t('tp.' + s.id + '.orig'),
        helpful: s.baseHelp + (m.help ? 1 : 0), meToo: s.baseMe + (m.me ? 1 : 0),
        helped: !!m.help, metoo: !!m.me, saved: !!m.saved
      };
    });
    state.tips.slice().sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); }).forEach(function (x) {
      var m = metaOf(x.id);
      out.push({
        id: x.id, city: x.city, sample: false, mine: true, lang: x.lang || 'en', status: x.status || 'normal', ts: x.ts || Date.now(),
        author: x.author || t('tips.you'), text: x.text,
        helpful: m.helpful + (m.help ? 1 : 0), meToo: m.meToo + (m.me ? 1 : 0),
        helped: !!m.help, metoo: !!m.me, saved: !!m.saved
      });
    });
    out.sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
    return out;
  }
  function relTime(ts) {
    var d = Math.max(0, Date.now() - ts);
    var m = Math.floor(d / 60000);
    if (m < 1) return t('tips.now');
    if (m < 60) return t('tips.minAgo', { n: m });
    var h = Math.floor(m / 60);
    if (h < 24) return t('tips.hourAgo', { n: h });
    return t('tips.dayAgo', { n: Math.floor(h / 24) });
  }

  /* ---------------- Republic of Korea province map (v1.4) ----------------
     Boundary source: Natural Earth 1:10m Admin 1 – States, Provinces
     (ne_10m_admin_1_states_provinces, ISO 3166-2 KR-* features) — PUBLIC DOMAIN
     (CC0 1.0, https://www.naturalearthdata.com/about/terms-of-use/). No licence
     file is required for commercial use; the previous southkorea/southkorea-maps
     GeoJSON (no explicit licence file) is no longer used or shipped.
     The 17 시·도 polygons were projected to the 360x500 viewBox (equirectangular,
     cos 36.3° longitude correction), Douglas-Peucker simplified (0.9 px) and
     embedded here as inline SVG paths (1,357 points, ~11.6 KB) — no runtime
     network request. Rebuild script: android-apps/5-k-local-pass/tools/build_kr_map.py.
     Provinces are grouped into travel regions; tapping a province selects its
     representative city or shows a "coming soon" toast. */
  var KR_MAP = { w: 360, h: 500, lonMin: 125.9913, latMax: 38.6110, kx: 83.4627, ky: 80.4375, x0: 30, y0: 34 };

  var CITY_GEO = {
    busan: { lat: 35.1796, lon: 129.0756, pos: 'bottom', region: 'gyeongnam' },
    seoul: { lat: 37.5665, lon: 126.9780, pos: 'right', region: 'capital' },
    jeju: { lat: 33.4996, lon: 126.5312, pos: 'right', region: 'jeju' },
    gyeongju: { lat: 35.8562, lon: 129.2247, pos: 'top', region: 'gyeongbuk' },
    jeonju: { lat: 35.8242, lon: 127.1480, pos: 'right', region: 'jeonbuk' }
  };

  /* 17 provinces (시·도) — c: KOSTAT code, g: travel region group, d: SVG path */
  var KR_PROVINCES = [
    { c: '11', g: 'capital', d: 'M118.7 108.6l3 .2l1.4 1.9l1.4 4.4l-.7 4.2l5.9 -.6l.6 1.2l-2.7 2.3l.7 2l-2.2 2.5l-7 2.4l-1 -1.7l-10.7 1.6l-6.5 -3.9l-.4 -2.3l-3.6 -3.7l1.3 -2.1l7 .8l1.8 -.8l.6 -2.7l3.7 -.3l4.8 -5.1Z' },
    { c: '21', g: 'gyeongnam', d: 'M297.7 311.3l-6.6 1.1l.3 3.9l-1.9 .7l-3.1 -2.3l-3.5 4.9l-2.1 -1.3l.3 2.4l-3.5 -.4l.4 -6.7l3.2 -3.7l.9 -4.8l2.8 -2.1l5.7 .3Z' },
    { c: '22', g: 'gyeongbuk', d: 'M255.5 243.3l4.4 3.4l-.4 3.2l1.7 2.7l-.4 2.6l-2.7 1l-1.1 4.1l-1.9 .9l-7.5 -1.2l-3 2.8l-6.8 -4.8l.7 -2.7l3 -.9l-1.4 -1.1l2.3 -2.8l-.5 -3.7l3.9 -2.5Z' },
    { c: '23', g: 'capital', d: 'M90.8 133.3l-4.6 -1l-2 2l-2.1 -1.2l2 -2.7l-3.6 -2.1l-.1 -2.6l4.1 -2.6l-3.1 .6l-.2 -4.2l8.1 -.2l4.9 3.6l.9 3.5l2.1 1.7l-2 3.7ZM77.7 122.2l1.6 1.9l-6.4 2l-5.3 3.6l-3.7 -2l-2.9 .2l-.8 -1.9l11.5 -3.3l1.8 -2.1Z' },
    { c: '24', g: 'jeonnam', d: 'M108.7 304l4.3 1.3l1.7 3.7l-3.3 3.5l-9.7 -2.8l-2.3 -4l1.8 -1.3Z' },
    { c: '25', g: 'chungnam', d: 'M140.6 225.3l-2.2 -10.2l-6 -7.7l11.1 -1.8l1.6 4.3l7.3 -.8l1.9 4.9l-2.7 6.7Z' },
    { c: '26', g: 'gyeongnam', d: 'M319.4 275.3l-.4 7.8l-3.5 3.3l-1 -3.3l-2.2 -1.6l-.7 1.6l1.8 .9l.4 2.1l-2.8 1.9l.6 3.6l-1.5 2l1.1 2.3l-5.7 3l-4.7 -.9l-2.4 -3.6l-12 -7.6l-5.1 -.6l-1.3 -2l2.1 -3.3l-.4 -3.2l5.4 -2.3l-.7 -3l6.3 -2.7l8.7 1.1l1 3.3l2.4 .9l7.8 -1.1Z' },
    { c: '29', g: 'chungnam', d: 'M122.9 188.4l11.9 3.7l-2.9 8.9l12.5 -.6l-.7 5.2l-16.8 3l-7.6 -1.2l2 -2.6l-.3 -12.2Z' },
    { c: '31', g: 'capital', d: 'M86.4 97l-.1 -8.8l8 -3.3l7.1 -8.3l6.1 -4.2l3.9 -6.3l5.8 2.6l3.9 4.9l7.9 3.7l2 -5.3l2.7 2.7l6.2 -2.6l-.9 4.4l5.8 2.1l6.6 -.6l2.8 8.2l6 1.2l1.2 2.4l3.2 .8l2 2.3l-1.4 4.4l-6 2.8l.8 6.5l-2.4 2.2l3.2 .4l-1.4 5.9l22.1 5.7l2.2 2l-5.2 4.9l-.2 3.6l-14 22.7l-6.9 8.6l-2.1 1.1l-2.1 -.7l-6.5 5.3l-.8 2.4l-10.1 2.9l-3.9 -.4l-6.8 -3.4l-6.9 2.3l-7.2 -.6l3.2 -1.9l-.5 -3.1l4 -2.2l-5 1.1l-1.1 3.9l-4.7 .2l-6.2 -3.7l-1.1 -2.1l5 -.4l-1.1 -1.1l3.4 .6l-2.3 -4.5l.6 -2.1l-1.7 .4l-1.8 4.3l-7.8 -.9l.8 -5.5l8.3 -2.6l.6 -2l-3.4 1.4l-2.3 -2.1l-8.3 4.9l-1.4 -1.2l1.7 -2.1l-3.2 .2l.2 -1.9l4 -2.2l-3.2 -.4l-1.8 -2.9l1.1 -.6l8 .6l1.2 2.7l3.1 -4.4l4.3 .5l-15.1 -5.2l2.5 -3.6l4.3 -1.6l2 -3.7l-2.1 -1.7l-.9 -3.5l-4.9 -3.6l-8.1 .2l-3.6 -4.7l-2.1 -12.9l10.6 .8l0 6.9l7.8 2.8l-6.4 -3.9l1.8 -4.6l-1.3 -4.1l1.3 -2.9ZM55.4 99l3.2 .2l.2 2.1l-9.3 1.1l1.8 -4.1ZM60.5 107.7l1.8 1.3l-.7 1.6l-7.4 -3.3l3.2 -3.9ZM73.1 115.6l-2.6 -1.1l-5.5 .7l-3.3 -2.3l3.9 -1.7l-4.2 -6.1l.6 -5.5l2.8 -2l1.5 -.3l7.6 4.6l2.1 11ZM-75 84.7l.8 2l-1.2 .6l-4.2 -.4l2.3 1.6l-1.7 1l-5.9 -2l.9 -2.8ZM39.1 145.2l-.9 .2l1.3 -3.3l4.5 2.9l-3.1 1.7ZM71.1 141.1l1.2 1.4l-2.4 2.2l-2.8 -.4l.7 -2.8ZM82 143.1l0 1.8l-6.2 2.8l1.8 -3.3l-1.5 -3.7l2.8 -.2l.1 1.3ZM4.7 108.9l1.5 .6l-1.5 1.7ZM-76.4 95.5l-.2 3l-2.5 .8l-.7 -2Z' },
    { c: '32', g: 'gangwon', d: 'M195.3 59l11.4 -1.9l9.8 -6.1l4.6 -6.8l0 -8l7 -3.2l23.2 39.8l23.5 26.3l11.7 9.9l.8 5.3l3 1.3l3.3 7.4l15.3 17.9l4 12.2l4.6 5.6l-1.8 3.5l5.1 23.1l-4.3 9.2l-6.3 .4l-5.8 -1.7l.9 -1.9l-1.2 -6l2 -4.2l-1.4 -1.1l.3 -1.8l-9.8 -1.8l-1.4 -3.2l-4.5 -3l.2 -4.6l7.4 -1.7l-3.4 -3.1l-7.3 .8l-10.1 -2.3l-4.9 2.2l0 -2.8l-6.5 -2.6l-3.8 2.2l-.2 5.5l-2.1 -.2l-18.5 -6.1l-7.3 .8l-2.9 -4.2l-9.2 .8l-.9 -.8l4.8 -4.7l-10.9 -2.2l-12.8 4.2l-1 -2.8l-3.2 -2.6l-5.8 2.6l.5 3.9l-2.9 1.9l-6.5 -.3l.7 -3.9l-17.7 2.8l13.4 -21.9l.2 -3.6l5.2 -4.9l-2.2 -2l-22.1 -5.7l1.4 -5.9l-3.2 -.4l2.4 -2.2l-.8 -6.5l6 -2.8l1.4 -4.4l-2 -2.3l-3.2 -.8l-1.2 -2.4l-6 -1.2l-2.8 -8.2l-6.6 .6l-5.8 -2.1l.9 -4.4l-6.2 2.6l-2.7 -2.7l-2 5.3l-7.9 -3.7l-3.9 -4.9l-5.8 -2.6l16 -7.6l18.3 -.9l7.9 1.8l23.5 -2.4l3.9 2.5Z' },
    { c: '33', g: 'chungbuk', d: 'M155.3 163.6l9.5 -10.5l17.7 -2.8l-.7 3.9l6.5 .3l2.9 -1.9l-.5 -3.9l5.8 -2.6l3.2 2.6l1 2.8l12.8 -4.2l10.9 2.2l-4.8 4.7l.9 .8l9.2 -.8l2.9 4.2l7.3 -.8l11.8 4.2l-15.5 9l-3.8 5l1.7 1.6l-1.2 3.2l-7 2.3l-3 -.8l-5.7 -5l-3 4.5l-6.3 -1.5l-2.8 2.1l-3 -.6l-2.6 4.7l2.8 3.4l-9.1 -1.8l-7.3 4.5l-3.7 5.5l-2.5 .6l.9 1.8l3.3 .4l4.1 4.6l-2.3 3l-.8 6.3l1.4 2.7l-3 3.1l.5 3.8l3.4 -.6l6 2.6l4.3 -.8l1.9 1.1l.9 4.2l-3.8 -.4l-2 1.3l.3 4.6l-3.4 5.7l-6.3 3l-2.4 -1.4l-5.8 2.4l-11.2 -4.4l-3.6 -4.7l-1.5 -7.9l-5 -1.8l-2.7 .4l.9 -7.6l5.2 -7.4l-2.2 -.7l-2.5 1.9l-1.9 -4.9l-7.3 .8l.3 -1.4l-2.1 -2.3l.9 -5.8l-12.5 .6l1.3 -6.1l5.7 -7.7l2.3 -.7l1.4 -3.9l-1.3 -3.9l-5.3 -5.3l10.1 -2.9l.8 -2.4l6.5 -5.3Z' },
    { c: '34', g: 'chungnam', d: 'M64.6 207.1l2.2 4.1l-5.7 -.3l1.2 -2.8l-2.9 .6l1.8 -2.8l-3 .2l-1.1 -8.9l2.2 -1.8l1.6 -.4l1.1 1.4l-.8 2l3.4 5.9l-1.8 .5l1.8 .6ZM98.5 240.2l-10 3.8l-5.1 -6.1l1.2 -.7l-4.6 -3.7l-3.1 0l-1.9 -1.8l-3 1.8l.3 -2.3l2.8 -1.1l6 .2l-5.7 -3.8l4 -6l-5.7 -2.3l5.7 -2.4l-5.2 -1.7l-1.8 -3.7l9.9 -4.3l-4.9 0l-3 2.6l-2.2 -.6l-1.2 -3.9l2.5 -2.6l-3.6 -.9l-1.1 -4.5l4.6 -.6l.6 -1.8l-3 -1.9l2 -1.7l-2.8 -1.4l.2 -2.3l2 -.2l-1.8 -2.2l-3.5 2.5l.5 6.3l-1.6 2.5l-4.8 -1.8l.9 -5.9l-.7 -2.4l-2.2 -.6l-1.6 3.3l-1.9 0l3.5 7.2l-4 2.2l.6 -4.2l-2.5 -3.1l.1 -3.8l-3.7 2.8l-4.3 .9l-1.7 -2.3l3.9 -.3l.9 -1.7l-4.6 -2.7l-1.1 3.9l-1.3 0l-.1 -4l3.1 -4.4l1.7 2.8l2.3 0l-1.8 -2.2l4 -.6l-3.4 -.6l1.2 -2.7l-1.8 -2.3l3.5 -1.5l-.3 2.5l3.8 -.1l.9 -6.9l1.9 -.5l1.2 6.7l-3.1 7.1l3.5 -.8l2.4 1.3l-2.3 -4.7l.9 -.8l2.2 1.7l3.3 -1.7l-2.3 -1.6l2 -.4l1.5 -3.3l-.7 -1.3l-4.8 -1.3l1.9 -1.6l-3.4 -1l1.4 -1.1l3.2 .8l0 -1.5l4.6 .4l.6 1.1l-1.7 2.3l.5 1.3l2.5 -.9l.8 1.7l-1.1 5.5l1.5 2l2.9 -8.6l5.3 4l-2 -3.6l-5.5 -4.4l1 -.8l2.9 2.4l2.7 0l-5 -3.1l-1 -3.1l10.5 4.7l.4 6.8l2.8 -6.2l7.7 .5l3.2 2.1l-1.2 5.2l2.6 -2.1l1.5 .5l0 5.7l1.6 4.1l-1.6 1l1.8 1.7l1.7 -4l-.7 -2l3.5 .5l-3.7 -3.8l8.5 -2.9l7.2 .6l6.9 -2.3l6.8 3.4l3.9 .4l5.3 5.3l1.3 3.9l-1 3.3l-6.8 6.2l-11.9 -3.7l-1.9 4.2l.3 12.2l-2 2.6l7.6 1.2l5.7 -1.2l6 7.7l2.2 10.2l11.1 -4.6l2.7 -6.7l2.5 -1.9l2.2 .7l-5.2 7.4l-.9 7.6l2.7 -.4l5 1.8l1.5 7.9l3.6 4.7l-4 2.9l-11.6 .5l-.3 -2.4l-3.8 -1.3l-6.4 -7.1l-2.5 2.5l-13.5 2.8l-1.8 -2.2l.7 -3.5l-3.1 -.5l-17.3 3.3Z' },
    { c: '35', g: 'jeonbuk', d: 'M67.2 294.7l-1.6 -1.9l.6 -1.9l5.6 -8.7l8.5 -1.4l4.1 -2.4l4.1 3.1l-1.9 -4.4l-13.1 .9l-4.1 -2l.3 -3l10.8 -6l2.7 -5l2.7 -1.4l5.9 0l4.1 2.6l.8 -2.5l-7.3 -4.6l2.1 -1.3l5.7 .2l3.4 -2.4l-2.3 -1.5l-6.4 2.1l-10.1 -.4l-.3 -3.3l-6.9 -.7l-.4 -2.4l18.6 -1.5l10.4 -4.7l.1 -1.2l-4.9 1.2l3.8 -3.6l17.3 -3.3l3.1 .5l-.7 3.5l1.8 2.2l13.5 -2.8l2.5 -2.5l6.4 7.1l3.8 1.3l.3 2.4l11.6 -.5l4 -2.9l11.2 4.4l5.8 -2.4l2.4 1.4l2.1 -1.6l3.4 4.6l-.4 5.1l-3.9 4.3l-8.2 2.5l-5.3 5.5l-6.5 17.1l2.1 .7l1.2 5.9l2.1 2.1l-6.4 11l-10.1 -4.5l-5.5 3.4l-11.5 .6l-2.7 -1.4l-11.2 1.4l-2 -1.7l.1 -2.7l-2.2 -3l.7 -2.3l-1.7 -2l-2.5 .1l-2.2 3.7l-2.6 0l-7.9 -6.3l-7.8 2.5l.1 2.2l-3.4 5.1l-13.1 3.7l-2.1 -.6l1.1 -7.3ZM52.3 278.6l.1 -2.2l4 -1.5Z' },
    { c: '36', g: 'jeonnam', d: 'M181.4 327.9l-5.1 -.2l-2.1 -2.4l-.8 4l-3.9 2.7l-1.8 .6l-2.8 -3.4l-2.2 .6l.4 4.4l5 5.1l4.5 -2.1l6.3 -.5l-2.8 9.9l-2.9 .8l-4.2 -1.2l-2.7 2.7l1.4 6.5l-6.7 -3.6l2 -6.8l-2.4 -4.4l-1.7 -.6l-1.2 -6.6l-3.1 4l-9.9 1.2l5 1.9l-5.6 3.3l3.1 .2l.9 4.6l5 3l1.8 2l-2.9 0l3.6 1.1l.7 2.6l-4.3 1.3l-5 -2.2l-3.6 1.3l.7 2.5l6.8 1.1l-5.4 4.5l-3.9 .9l1.3 2.3l-2.3 0l-7.7 -8.2l-4.3 1.5l.6 1.1l-4.6 -2.2l.4 -1.9l7 -5.9l-1.7 5l4.5 -.7l1.2 -3.7l-1.7 -3.3l2.9 -2.7l3.3 4.3l3.6 -3.7l-2.2 -3.5l-3.4 1.6l-3.6 -3.6l-4 6l-5.3 .3l-10.5 6.1l-1.3 5.8l-4.6 3.6l.1 3.3l-3.7 .4l.2 2.6l-7.4 -2.7l-.3 -9.4l-2.4 -1.4l-1.9 2.3l.9 2.8l-2.6 .7l2.2 2.9l-4.4 2.4l1.2 1.5l-2.8 -.4l-.7 1.8l-4.1 1.5l-2.5 7.7l-6.8 .5l.5 -3.8l-4 -.6l3.2 -5.2l-3.5 -1.6l.7 -3l-1.5 -.2l.4 -1.9l6 -1.4l-2.3 -1.6l2.2 -2.3l-12.4 2.3l-3.7 -4.1l-1.8 1.2l-2.5 -1.6l1.9 -2.4l-4 -1.9l2.3 -8.9l4.9 4.4l-.9 2.5l3 5.2l5.9 1.5l1.6 -1.5l-3.2 -.4l-1.9 -1.8l.3 -1.8l-2.5 1.4l-.6 -6.1l5.8 .4l.4 2.8l6.9 3.8l-1.4 -2.2l8.7 1.6l-5.7 -2.7l-3.9 -4.4l-12.1 -2.5l8 -2.4l6.2 2.6l.8 -4l7.8 .6l-.6 -1l2.9 -.6l-1.2 -1.1l-6.2 0l1.1 -4.9l-1.8 -1.5l-2.2 1.5l.6 2.7l-2.9 5.4l-2.2 -.4l1.1 -1.7l-1.1 -.5l-9.5 1.9l4.3 -8l-1.9 -2l-.3 -2.9l3.2 -2.4l-5.5 1l.6 2.5l-1.2 .8l-4 -.8l1.1 -.5l-2.3 -2.2l4 0l-.3 -1.7l2.3 -1.8l-4.5 -5.3l-1.6 -.4l.7 1.8l-1.8 1.1l-2.8 -5.7l2.9 -1.3l2.2 1.9l2.3 -3.3l.2 4.9l5.5 2.8l-.3 1.8l1.5 1.5l2.3 -6.5l-3.2 -1.6l-3.6 -4.3l-.6 -5.3l-4.6 .5l5.7 -1.6l-1.7 -.6l4.6 -8.8l3.9 2l-1.8 -2l12.3 -1.7l-1.1 7.3l2.1 .6l13.1 -3.7l3.4 -5.1l-.1 -2.2l6.3 -2.6l5.5 2.2l3.9 4.2l2.6 0l2.2 -3.7l2.5 -.1l1.7 2l-.7 2.3l2.2 3l-.1 2.7l2 1.7l11.2 -1.4l2.7 1.4l11.5 -.6l5.5 -3.4l5.3 1.5l4.8 3l2.5 9.7l11.9 12ZM128.6 366l5.1 .3l.6 2.8l-6.1 2.2l-4.3 -1.6l-.6 -2.2ZM62.4 364.8l-2.9 7.2l-3.1 -1.2l-.3 1.8l-7.9 3.4l-5.4 .3l.7 -2.7l-2.4 -1.2l0 1.7l-1.8 -1.6l1 -2.7l2.4 -2.2l2.3 -.1l4.5 -5l3.5 .4l.5 -1.2l-2.2 -3l6.2 3.3l2.3 -1ZM179.5 349.8l2.9 4.3l-1.6 4.1l-5.2 -3.7l2.7 -3.3l-.5 -3.8l2.8 -.1ZM29.8 347.5l1.4 1.7l-2.4 2.9l-5.1 -2.5l5.1 -3.3ZM31.3 342.1l0 1.7l-5.1 .2l-1.3 2.7l-2 .3l-1.2 -1.4l1.7 -3.2ZM35.4 331.4l1.2 -1.2l1.6 1.4l-.7 3.2l-7.9 .7l3.5 -3.8ZM40 320.3l-4.6 -.8l1.1 -3.3l5 -3.3l3 0l-3.1 1.8l1.4 3.1ZM140 403.3l1.2 1.2l-2.3 -.7l-1.3 -3.5l1.3 -.3ZM158.6 368.7l.4 1.3l-3.5 1.6l-3.5 -3.1l.1 -1.4l4.7 0ZM179.5 364.1l.7 1.2l-1.7 .3l-5.3 -3.7l3.4 -1.4ZM39.1 356.9l-.1 3.1l-5.4 2l1.6 -1.2l-1.9 -.6l4.2 -2l-1.8 -3.2ZM33.9 359.1l-1.5 -.2l.7 -5.1l2.7 4ZM-15.5 349.5l1.1 .1l-5 4.4l-.4 -2.2l1.6 -2.6ZM45.3 346l-.2 2.3l-2.8 -1.6l-2.3 .5l-3.5 -4.2l7.8 1.2ZM44.8 341.2l-1.9 2.4l-4.5 -2.1l4.7 -1.6ZM37.4 338.7l-1 -2.2l3.8 -.2l.9 -2l2.4 .6l-3 5.5l-1.6 .4ZM51.3 331.2l-1.8 .2l-.2 -1.5l2.6 -.1ZM45.6 320.6l-.5 2l-3.7 -2ZM-42.1 401l-3 -1.9l.8 -1.9l2.9 2.9ZM80.7 391.3l1.2 1.3l-2.6 -.4l-3.7 2.5l-2.5 -1l2.2 -3.2ZM86.8 392.6l-.6 2.7l-2.2 -.7l.6 -5.6l2.1 .6ZM106.6 389l1.3 1l-1 2.2l-5 -.1l1.2 -3.9ZM81.8 387.3l-.5 2.4l-1.9 1l-2.8 -1.3l.8 -3.5ZM38.1 380.1l-1.6 2.3l-4 -1.3l1 -1.5ZM102 380.1l-8 -2.2l6.7 -1.4l4.6 1l-1.4 2.3ZM121.8 377.2l-4.4 2.6l.6 -1.8l-4.5 -1.7l2.8 -2ZM94.5 380l.3 1.6l-6.6 -1l.6 -1.6l-4.2 -1.3l.1 -3.9l2 -1.2l3.3 .6ZM94.4 374.1l1.7 -3.5l3.4 -1.1l3.2 3.8l-3 -.2l-4.1 3.3ZM59.2 335.4l1.6 .4l.2 1.7l-1.6 1.2l-.3 -1.5l-2.7 -1.2l-6.3 .1l5.2 -2.1l.4 -3l4 1.7l-2.3 1.6ZM50.3 320.7l-5 -1.7l-1.3 -2.1l6.5 -.3l-1.5 1.8l3.1 1.6l.5 2.6Z' },
    { c: '37', g: 'gyeongbuk', d: 'M316.4 194.4l2 9.9l-.5 6.9l-4.1 5.3l-.8 11.3l4 8.4l-4.1 4.5l6 3.9l8.5 -7.2l2.7 5.3l-4.3 6.3l-3.2 15.4l-4.6 9l1.3 2l-6.7 -1.3l-9.2 .8l-2.1 -3.8l-5.8 -1.5l-6.4 1.3l-2.8 1.7l.7 3l-7.8 2.9l-5.7 -1.5l-10.2 4.9l-8.4 -1.8l-6.2 .7l-4.7 -3.3l-.7 -4.4l-4 3.5l-6.8 1.4l-6.8 -2.5l-10.1 -.2l-1.3 -3.7l1.1 -3.7l-7.7 -7.1l-12.6 -2.5l-4.3 -3.3l-.3 -6.9l-3.4 -4.6l4.1 -1.3l1.3 -2l2.1 -3.7l-.3 -4.6l2 -1.3l3.8 .4l-.9 -4.2l-1.9 -1.1l-4.3 .8l-6 -2.6l-3.4 .6l-.5 -3.8l3 -3.1l-1.4 -2.7l.8 -6.3l2.3 -3l-4.1 -4.6l-3.3 -.4l-.9 -1.8l2.5 -.6l3.7 -5.5l7.3 -4.5l9.1 1.8l-2.8 -3.4l2.6 -4.7l3 .6l2.8 -2.1l6.3 1.5l3 -4.5l5.7 5l3 .8l7 -2.3l1.2 -3.2l-1.7 -1.6l7.1 -7.5l12.1 -6.6l8.8 2.1l.2 -5.5l6.1 -2.1l4.2 2.4l0 2.8l4.9 -2.2l10.1 2.3l4.5 -1.3l5.5 1.7l.8 1.9l-2 1.1l-2.4 -.7l-3 1.3l-.2 4.6l4.5 3l1.4 3.2l9.8 1.8l-.3 1.8l1.4 1.1l-2 4.2l1.2 6l-.9 1.9l5.8 1.7ZM440 119.7l1.4 .8l-.1 2l-1.9 3.8l-3.7 .3l-3.4 -2.2l.3 -2.9Z' },
    { c: '38', g: 'gyeongnam', d: 'M278 313.7l-3.7 4.1l-1.2 .1l-.6 -3.2l-1.3 3.2l-7.6 -.1l-.9 -2.3l-1.6 2.5l-2.9 -2l-2.3 .7l-.3 -3.8l-1.4 2.2l-3.5 -2.7l-1.7 .5l-1.3 -5.7l-2 2.8l4.1 7.1l-.2 1.8l2.3 .5l-4 .4l-1.9 -2.5l-5.8 -1.3l-3.5 .7l1 1.6l-7.7 2.1l-1.5 3.4l9.7 -3.6l1 3.4l-1.7 1.5l-4.9 .6l1.8 1.8l-.7 5.6l1.5 .4l.8 -1.4l1.1 1l-5.1 4.3l-2.5 -.1l0 -1.2l2.7 -.7l-5.2 -.5l-2.3 -1.7l2.6 -1.7l-1.9 -3l-2.7 3.2l-6.5 -2.4l-1.4 3.8l-5.6 -.1l-1.8 -2.6l-5.2 -.6l-.1 -8.4l1.3 -3.8l-3.7 3.8l-2 .1l1.5 2.8l-5.5 1.6l-2.3 -3.3l-1.1 4.6l-6.8 1.4l-2.1 -1l-1.3 -4l-5.2 -4.5l-1.6 -3.2l-3.9 -2.7l-2.3 -7.9l-1.7 -1.6l2.9 -7.3l4 -5.5l-2.1 -2.1l-1.2 -5.9l-2.1 -.7l.1 -2l6.4 -15.1l5.3 -5.5l8.2 -2.5l3.9 -4.3l4.3 4.8l14.8 4.1l6.1 5.8l-1.1 3.7l1.3 3.7l10.1 .2l6.8 2.5l6.8 -1.4l4 -3.5l.7 4.4l2.1 2l14.1 2.3l3.1 .1l10.2 -4.9l8 .9l.4 3.2l-2.1 3.3l1.3 2l5.1 .6l17.1 12.1l-1.1 5.5l-4.7 6.7l-7.2 -7.8l-3.8 -.9l-4.7 2.7l-.9 4.8ZM203.5 339.3l-1.1 9.4l-6.7 -.1l-3.1 -5.4l-3.8 4.4l-2.5 -1.5l-2.7 -11.1l6.1 -5.7l3 2.1l-2.7 3.6l1.2 2.7l3.5 2.3ZM260.1 335l-.5 2l-1.9 .2l1.8 4.1l-4.6 -1.4l-2.4 4.1l3.1 1.7l-9.2 2.5l2.9 -1.6l-1.6 -1.2l.5 -2.1l-2.6 1.1l-1.1 -2.3l2.6 -.8l1.1 -3.6l-6.3 2.2l-3.4 -4.9l2.9 -2.4l4.2 -.9l6 1.6l-2.9 -5.2l6.9 -2.5l-1 -1.5l1.8 -2.3l1.8 1.1l-.5 4.2l1.3 2.5l-1.7 4.7l2.5 -.9ZM203.7 336.9l.8 .8l-7.9 -.2l-2 -1.7l4.5 -4.6l-.4 3.8l2.7 -2ZM268 322.7l-1.3 2.4l-1.9 -5.1l2.7 -.3ZM222.2 353.5l-1.1 1.6l-3.8 .8l-.9 -1.8l1.2 -1.6l2.6 1.6ZM229.9 338.9l4.4 0l-1.2 4.5l-4.5 -2.7l1 -1.1l-4 -1.2l1.7 -.8ZM217.7 337.6l1.7 1.7l-1.8 1.4l-2.7 -1.5Z' },
    { c: '39', g: 'jeju', d: 'M109.7 446.9l-.6 3.8l-5.5 4.6l-2.7 5.1l-16.7 3.7l-2.8 1.9l-22.8 .2l-5.3 3.3l-8.2 -5.8l-.9 -2.5l2.9 -5.3l9.6 -7.9l14.6 -4.5l25.7 -3.5l8.8 3.6l2.9 4.3Z' }
  ];

  /* v1.3 — 17 시·도 region pins + sub-regions (2-level picker) -----------
     px/py : province anchor dot in the 360x500 map viewBox
     lx/ly : callout label centre (labels are spread out so they never overlap)
     openCity : open content city of the province (null = coming soon)
     subs  : sub-region chips — { city } open city / { ids } open spot subset / none = soon */
  var PROV_CODE = {
    '11': 'seoul', '21': 'busan', '22': 'daegu', '23': 'incheon', '24': 'gwangju', '25': 'daejeon', '26': 'ulsan',
    '29': 'sejong', '31': 'gyeonggi', '32': 'gangwon', '33': 'chungbuk', '34': 'chungnam', '35': 'jeonbuk',
    '36': 'jeonnam', '37': 'gyeongbuk', '38': 'gyeongnam', '39': 'jeju'
  };

  var PROVINCES = [
    { k: 'seoul', c: '11', grp: 'capital', openCity: 'seoul', px: 112, py: 118, lx: 112, ly: 70, subs: [
      { k: 'seoul_seongsu', ids: ['seongsu', 'seoulforest'] },
      { k: 'seoul_euljiro', ids: ['euljiro', 'ddp'] },
      { k: 'seoul_bukchon', ids: ['bukchon', 'insadong', 'gwangjang'] },
      { k: 'seoul_hongdae', ids: ['hongdae'] },
      { k: 'seoul_namsan', ids: ['namsan'] }
    ] },
    { k: 'gyeonggi', c: '31', grp: 'capital', openCity: null, px: 135, py: 112, lx: 178, ly: 96, subs: [
      { k: 'gyeonggi_suwon' }, { k: 'gyeonggi_paju' }, { k: 'gyeonggi_gapyeong' }, { k: 'gyeonggi_yongin' }
    ] },
    { k: 'incheon', c: '23', grp: 'capital', openCity: null, px: 89, py: 127, lx: 46, ly: 142, subs: [
      { k: 'incheon_songdo' }, { k: 'incheon_chinatown' }, { k: 'incheon_yeongjong' }
    ] },
    { k: 'gangwon', c: '32', grp: 'gangwon', openCity: null, px: 217, py: 100, lx: 252, ly: 58, subs: [
      { k: 'gangwon_gangneung' }, { k: 'gangwon_sokcho' }, { k: 'gangwon_chuncheon' }, { k: 'gangwon_pyeongchang' }
    ] },
    { k: 'chungbuk', c: '33', grp: 'chungbuk', openCity: null, px: 195, py: 193, lx: 232, ly: 196, subs: [
      { k: 'chungbuk_cheongju' }, { k: 'chungbuk_danyang' }, { k: 'chungbuk_chungju' }
    ] },
    { k: 'chungnam', c: '34', grp: 'chungnam', openCity: null, px: 110, py: 205, lx: 76, ly: 194, subs: [
      { k: 'chungnam_gongju' }, { k: 'chungnam_buyeo' }, { k: 'chungnam_boryeong' }, { k: 'chungnam_taean' }
    ] },
    { k: 'daejeon', c: '25', grp: 'chungnam', openCity: null, px: 146, py: 216, lx: 184, ly: 232, subs: [
      { k: 'daejeon_yuseong' }, { k: 'daejeon_hanbat' }, { k: 'daejeon_station' }
    ] },
    { k: 'sejong', c: '29', grp: 'chungnam', openCity: null, px: 138, py: 206, lx: 126, ly: 166, subs: [
      { k: 'sejong_hosu' }, { k: 'sejong_jochiwon' }, { k: 'sejong_supmok' }
    ] },
    { k: 'jeonbuk', c: '35', grp: 'jeonbuk', openCity: 'jeonju', px: 128, py: 266, lx: 62, ly: 256, subs: [
      { k: 'jeonbuk_jeonju', city: 'jeonju' }, { k: 'jeonbuk_gunsan' }, { k: 'jeonbuk_namwon' }, { k: 'jeonbuk_buan' }
    ] },
    { k: 'jeonnam', c: '36', grp: 'jeonnam', openCity: null, px: 120, py: 335, lx: 118, ly: 374, subs: [
      { k: 'jeonnam_yeosu' }, { k: 'jeonnam_suncheon' }, { k: 'jeonnam_damyang' }, { k: 'jeonnam_mokpo' }
    ] },
    { k: 'gwangju', c: '24', grp: 'jeonnam', openCity: null, px: 101, py: 312, lx: 46, ly: 322, subs: [
      { k: 'gwangju_chungjangno' }, { k: 'gwangju_yangnim' }, { k: 'gwangju_mudeungsan' }
    ] },
    { k: 'gyeongbuk', c: '37', grp: 'gyeongbuk', openCity: 'gyeongju', px: 255, py: 220, lx: 296, ly: 164, subs: [
      { k: 'gyeongbuk_gyeongju', city: 'gyeongju' }, { k: 'gyeongbuk_andong' }, { k: 'gyeongbuk_pohang' }, { k: 'gyeongbuk_ulleung' }
    ] },
    { k: 'daegu', c: '22', grp: 'gyeongbuk', openCity: null, px: 247, py: 257, lx: 200, ly: 288, subs: [
      { k: 'daegu_dongseongno' }, { k: 'daegu_suseongmot' }, { k: 'daegu_palgongsan' }
    ] },
    { k: 'gyeongnam', c: '38', grp: 'gyeongnam', openCity: null, px: 240, py: 300, lx: 198, ly: 344, subs: [
      { k: 'gyeongnam_tongyeong' }, { k: 'gyeongnam_geoje' }, { k: 'gyeongnam_jinju' }, { k: 'gyeongnam_namhae' }
    ] },
    { k: 'busan', c: '21', grp: 'gyeongnam', openCity: 'busan', px: 287, py: 310, lx: 324, ly: 334, subs: [
      { k: 'busan_yeongdo', ids: ['huinnyeoul', 'taejongdae', 'samjin'] },
      { k: 'busan_gamcheon', ids: ['gamcheon'] },
      { k: 'busan_nampo', ids: ['jagalchi', 'biff'] },
      { k: 'busan_gwangalli', ids: ['gwangalli', 'jeonpo'] },
      { k: 'busan_gijang', ids: ['gijang'] }
    ] },
    { k: 'ulsan', c: '26', grp: 'gyeongnam', openCity: null, px: 307, py: 281, lx: 322, ly: 258, subs: [
      { k: 'ulsan_taehwagang' }, { k: 'ulsan_ganjeolgot' }, { k: 'ulsan_bangudae' }
    ] },
    { k: 'jeju', c: '39', grp: 'jeju', openCity: 'jeju', px: 75, py: 445, lx: 122, ly: 462, subs: [
      { k: 'jeju_city', ids: ['dongmun', 'gamgyul'] },
      { k: 'jeju_seogwipo', ids: ['osulloc', 'sinchang'] },
      { k: 'jeju_seongsan', ids: ['seongsan', 'udo', 'gimnyeong'] },
      { k: 'jeju_aewol', ids: ['aewol'] }
    ] }
  ];
  var PROV_BY_K = {}, SUB_BY_K = {};
  PROVINCES.forEach(function (p) {
    PROV_BY_K[p.k] = p;
    p.subs.forEach(function (s) { s.prov = p.k; SUB_BY_K[s.k] = s; });
  });
  var QUICK_OPEN = [
    { prov: 'seoul' }, { prov: 'busan' }, { prov: 'jeju' },
    { prov: 'gyeongbuk', sub: 'gyeongbuk_gyeongju' }, { prov: 'jeonbuk', sub: 'jeonbuk_jeonju' }
  ];

  function mapLL(lon, lat) {
    return {
      x: KR_MAP.x0 + (lon - KR_MAP.lonMin) * KR_MAP.kx,
      y: KR_MAP.y0 + (KR_MAP.latMax - lat) * KR_MAP.ky
    };
  }
  function regionName(g) { return t('map.rg.' + g); }
  function provName(k) { return (k && k !== 'all' && PROV_BY_K[k]) ? t('map.pv.' + k) : t('map.allProv'); }
  function subName(k) { return t('map.sb.' + k); }
  function subIsOpen(s) { return !!(s && (s.city || (s.ids && s.ids.length))); }
  function subCity(s) {
    if (!s) return null;
    if (s.city) return s.city;
    if (s.ids && s.ids.length) { var it = ITEM_BY_ID[s.ids[0]]; return it ? it.city : null; }
    return null;
  }

  function scopeOf(provK, subK) {
    if (!provK || provK === 'all' || !PROV_BY_K[provK]) return { kind: 'all', open: true };
    var p = PROV_BY_K[provK];
    if (subK && subK !== 'all' && SUB_BY_K[subK] && SUB_BY_K[subK].prov === provK) {
      var s = SUB_BY_K[subK];
      if (subIsOpen(s)) return { kind: 'sub', prov: p, sub: s, open: true, city: s.city || null, ids: s.ids || null };
      return { kind: 'sub', prov: p, sub: s, open: false };
    }
    if (p.openCity) return { kind: 'prov', prov: p, sub: null, open: true, city: p.openCity, ids: null };
    return { kind: 'prov', prov: p, sub: null, open: false };
  }
  function scopeCity(sc) {
    if (!sc || sc.kind === 'all') return 'all';
    if (sc.kind === 'sub') return sc.city || subCity(sc.sub) || sc.prov.openCity || 'all';
    return sc.city || sc.prov.openCity || 'all';
  }
  function syncCityFromRegion() {
    var sc = scopeOf(state.prefs.prov, state.prefs.sub);
    state.prefs.city = sc.open ? (scopeCity(sc) || 'all') : 'all';
  }
  function scopeCrumb(sc) {
    if (!sc || sc.kind === 'all') return provName('all');
    if (sc.kind === 'sub') return provName(sc.prov.k) + ' › ' + subName(sc.sub.k);
    return provName(sc.prov.k);
  }
  function openQuickNames() {
    return QUICK_OPEN.map(function (q) {
      return q.sub ? subName(q.sub) : cityName(q.prov);
    }).join(' · ');
  }

  function regionPickerHtml(sc) {
    var prefs = state.prefs;
    var h = '<div class="region-picker" id="regionPicker">';
    h += '<div class="rp-crumb"><span class="rp-crumb-ico" aria-hidden="true">📍</span>' + esc(t('map.pickProv')) +
      ' <b>' + esc(scopeCrumb(sc)) + '</b></div>';
    h += '<div class="chip-row prov-row" id="provRow" role="tablist" aria-label="' + esc(t('map.pickProv')) + '">';
    h += '<button type="button" class="chip prov-chip all' + (prefs.prov === 'all' ? ' active' : '') + '" data-act="setProv" data-prov="all" aria-pressed="' + (prefs.prov === 'all') + '">✦ ' + esc(t('map.allProv')) + '</button>';
    PROVINCES.forEach(function (p) {
      var active = prefs.prov === p.k;
      var open = !!p.openCity;
      h += '<button type="button" class="chip prov-chip ' + (open ? 'op' : 'soon') + (active ? ' active' : '') + '" data-act="setProv" data-prov="' + p.k + '" aria-pressed="' + active + '">' +
        (open ? '<i class="pc-dot" aria-hidden="true"></i>' : '') + esc(provName(p.k)) + '</button>';
    });
    h += '</div>';

    h += '<div class="chip-row sub-row" id="subRow" role="tablist" aria-label="' + esc(t('map.pickSub')) + '">';
    if (prefs.prov === 'all') {
      h += '<span class="sub-hint">' + esc(t('map.quickOpen')) + '</span>';
      QUICK_OPEN.forEach(function (q) {
        var nm = q.sub ? subName(q.sub) : cityName(q.prov);
        h += '<button type="button" class="chip sub-chip op" data-act="setProv" data-prov="' + q.prov + '"' + (q.sub ? ' data-sub="' + q.sub + '"' : '') + '>' +
          '<i class="pc-dot" aria-hidden="true"></i>' + esc(nm) + '</button>';
      });
    } else {
      var p2 = PROV_BY_K[prefs.prov];
      if (p2) {
        h += '<button type="button" class="chip sub-chip' + (prefs.sub === 'all' ? ' active' : '') + '" data-act="setSub" data-sub="all" aria-pressed="' + (prefs.sub === 'all') + '">✦ ' + esc(t('map.allProv')) + '</button>';
        p2.subs.forEach(function (s) {
          var open = subIsOpen(s);
          var active = prefs.sub === s.k;
          h += '<button type="button" class="chip sub-chip ' + (open ? 'op' : 'soon') + (active ? ' active' : '') + '" data-act="setSub" data-sub="' + s.k + '" aria-pressed="' + active + '">' +
            (open ? '<i class="pc-dot" aria-hidden="true"></i>' : '') + esc(subName(s.k)) + '</button>';
        });
      }
    }
    h += '</div></div>';
    return h;
  }

  /* keep the active province / sub-region chip centred in its horizontal scroll row */
  function centerActiveChip(id) {
    var row = document.getElementById(id);
    if (!row) return;
    var act = row.querySelector('.chip.active');
    if (!act) return;
    var rr = row.getBoundingClientRect(), ar = act.getBoundingClientRect();
    var target = row.scrollLeft + (ar.left - rr.left) - (rr.width - ar.width) / 2;
    row.scrollLeft = Math.max(0, target);
  }
  function afterRegionChange() {
    centerActiveChip('provRow'); centerActiveChip('subRow');
  }

  function soonCardHtml(sc) {
    var nm = sc.kind === 'sub' ? subName(sc.sub.k) : provName(sc.prov.k);
    var nm2 = sc.kind === 'sub' ? (provName(sc.prov.k) + ' ' + subName(sc.sub.k)) : provName(sc.prov.k);
    return '<div class="soon-card" id="soonCard">' +
      '<div class="soon-ico" aria-hidden="true">🗺</div>' +
      '<span class="soon-badge">⏳ ' + esc(t('map.soonSub')) + '</span>' +
      '<h2 class="soon-name">' + esc(t('map.soonTitle', { r: nm })) + '</h2>' +
      '<p class="soon-desc">' + esc(t('map.soonBody', { r: nm2 })) + '</p>' +
      '<div class="soon-open"><b>' + esc(t('map.openNow')) + '</b><span>' + esc(openQuickNames()) + '</span></div>' +
      '<button type="button" class="btn primary sm" data-act="setProv" data-prov="all">' + esc(t('map.soonBtn')) + '</button>' +
      '</div>';
  }

  function koreaMap() {
    var selProv = state.prefs.prov || 'all';

    var provs = '';
    KR_PROVINCES.forEach(function (p) {
      var k = PROV_CODE[p.c] || '';
      var meta = PROV_BY_K[k] || {};
      var on = k === selProv;
      var open = !!meta.openCity;
      provs += '<path class="rp rp-' + p.g + ' ' + (open ? 'op' : 'soon') + (on ? ' on' : '') + '" d="' + p.d + '" data-act="setProv" data-prov="' + k +
        '" data-region="' + p.g + '" role="button" tabindex="0" aria-label="' + esc(provName(k)) + '"/>';
    });

    var grat = '';
    [34, 35, 36, 37, 38].forEach(function (lat) { grat += 'M0 ' + mapLL(126, lat).y.toFixed(1) + 'H360'; });
    [126, 127, 128, 129].forEach(function (lon) { grat += 'M' + mapLL(lon, 36).x.toFixed(1) + ' 0V500'; });

    var ticks = '';
    [34, 35, 36, 37, 38].forEach(function (lat) {
      ticks += '<text x="5" y="' + (mapLL(126, lat).y + 2.2).toFixed(1) + '" font-size="5.6" font-weight="700" fill="#7E95AB" opacity=".8">' + lat + '°N</text>';
    });
    [126, 127, 128, 129].forEach(function (lon) {
      ticks += '<text x="' + (mapLL(lon, 36).x + 2.5).toFixed(1) + '" y="494" font-size="5.6" font-weight="700" fill="#7E95AB" opacity=".8">' + lon + '°E</text>';
    });

    var leads = '', dots = '', pins = '';
    PROVINCES.forEach(function (p) {
      var on = p.k === selProv;
      var open = !!p.openCity;
      var cls = (open ? 'op' : 'soon') + (on ? ' on' : '');
      leads += '<line class="pv-lead ' + cls + '" x1="' + p.px + '" y1="' + p.py + '" x2="' + p.lx + '" y2="' + p.ly + '"/>';
      dots += '<circle class="pv-dot ' + cls + '" cx="' + p.px + '" cy="' + p.py + '" r="' + (open ? 4.8 : 3.4) + '"/>';
      var extra = '';
      pins += '<button type="button" class="pv-pin ' + cls + '" data-act="setProv" data-prov="' + p.k + '" aria-label="' + esc(provName(p.k)) + '" aria-pressed="' + (on ? 'true' : 'false') + '" ' +
        'style="left:' + (p.lx / KR_MAP.w * 100).toFixed(2) + '%;top:' + (p.ly / KR_MAP.h * 100).toFixed(2) + '%">' +
        '<span class="pv-pill">' + esc(provName(p.k)) + '<i class="pv-badge" aria-hidden="true"></i>' + extra + '</span></button>';
    });

    return '<div class="map-card">' +
      '<div class="map-head"><b>🗺 ' + esc(t('home.mapTitle')) + '</b><span>' + esc(t('home.mapHint')) + '</span></div>' +
      '<div class="kr-map">' +
      '<svg viewBox="0 0 360 500" role="img" aria-label="' + esc(t('home.mapTitle')) + '">' +
        '<defs>' +
          '<linearGradient id="krSea" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E8EFF5"/><stop offset="1" stop-color="#DCE6F0"/></linearGradient>' +
          '<radialGradient id="krGlow" cx="50%" cy="40%" r="65%"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".6"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>' +
          '<linearGradient id="krSel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E2624E"/><stop offset="1" stop-color="#C8412F"/></linearGradient>' +
          '<filter id="krLandShadow" x="-15%" y="-15%" width="130%" height="135%"><feDropShadow dx="0" dy="3" stdDeviation="2.4" flood-color="#1B2A4A" flood-opacity=".22"/></filter>' +
          '<pattern id="krGrain" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="3" r=".7" fill="#1B2A4A" opacity=".045"/><circle cx="10" cy="11" r=".6" fill="#8A6B45" opacity=".06"/><path d="M5 14.5h3" stroke="#8A6B45" stroke-width=".5" opacity=".07"/></pattern>' +
        '</defs>' +
        '<rect width="360" height="500" fill="url(#krSea)"/>' +
        '<rect width="360" height="500" fill="url(#krGlow)"/>' +
        '<path d="' + grat + '" fill="none" stroke="#FFFFFF" stroke-opacity=".5" stroke-width=".8"/>' +
        ticks +
        '<path d="M12 300 q7 -4 14 0t14 0t14 0M10 92 q7 -4 14 0t14 0M300 420 q7 -4 14 0t14 0t14 0M310 300 q7 -4 14 0t14 0M150 415 q7 -4 14 0t14 0" fill="none" stroke="#FFFFFF" stroke-opacity=".8" stroke-width="1.5" stroke-linecap="round"/>' +
        '<text x="14" y="27" font-size="13" font-weight="900" letter-spacing="3.2" fill="#5C7891">KOREA</text>' +
        '<text x="14.5" y="40" font-size="6.6" font-weight="700" letter-spacing=".9" fill="#7E95AB">33–38°N · 126–130°E</text>' +
        '<g transform="translate(334 25)" aria-hidden="true"><circle r="10.2" fill="#FFFDF9" fill-opacity=".78" stroke="#B9C7D6" stroke-width=".8"/><path d="M0 -6.8L2.3 1.8L0 .8L-2.3 1.8Z" fill="#D94E3B"/><path d="M0 6.8L2.3 -1.8L0 -.8L-2.3 -1.8Z" fill="#A9BACE"/></g>' +
        '<text x="334" y="10" text-anchor="middle" font-size="6" font-weight="800" fill="#5C7891" aria-hidden="true">N</text>' +
        '<g filter="url(#krLandShadow)">' + provs + '</g>' +
        '<g class="pv-leads" pointer-events="none">' + leads + '</g>' +
        '<rect width="360" height="500" fill="url(#krGrain)" pointer-events="none"/>' +
        '<g class="pv-dots" pointer-events="none">' + dots + '</g>' +
      '</svg>' +
      pins +
      '</div>' +
      '<div class="map-legend" aria-hidden="true"><span><i class="lg lg-sel"></i>' + esc(t('map.legendSel')) + '</span><span><i class="lg lg-pin"></i>' + esc(t('map.legendPin')) + '</span><span><i class="lg lg-soon"></i>' + esc(t('map.legendSoon')) + '</span></div>' +
      '</div>';
  }

  /* ---------------- shared fragments ---------------- */
  function cityName(id) { return t('city.' + id); }
  function themeTag(th) {
    return '<span class="tag th-' + th + '">' + (THEME_ICON[th] || '') + ' ' + esc(t('th.' + th)) + '</span>';
  }
  function themeTags(list) { return list.map(themeTag).join(''); }

  function miniMap(it) {
    var accent = (CITIES.filter(function (c) { return c.id === it.city; })[0] || {}).accent || '#D94E3B';
    var k = it.idx || 0;
    var cy = 32 + (k % 4) * 7;
    var midX = 150 + (k % 3) * 16;
    var midY = cy + 28;
    var hub = t('hub.' + it.city);
    var dest = t('it.' + it.id + '.n');
    if (dest.length > 18) dest = dest.slice(0, 17) + '…';
    if (hub.length > 12) hub = hub.slice(0, 11) + '…';
    return '<svg class="minimap" viewBox="0 0 340 146" role="img" aria-label="' + esc(t('detail.minimap')) + '">' +
      '<defs>' +
        '<pattern id="mmg' + k + '" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#E8E0D1" stroke-width="1"/></pattern>' +
        '<marker id="mmar' + k + '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="' + accent + '"/></marker>' +
      '</defs>' +
      '<rect width="340" height="146" rx="18" fill="#F4EEE3"/>' +
      '<rect width="340" height="146" rx="18" fill="url(#mmg' + k + ')"/>' +
      '<path d="M-10 118 C70 100 140 134 210 112 S310 98 350 104" fill="none" stroke="#DCE6EF" stroke-width="11" stroke-linecap="round"/>' +
      '<path d="M14 40 C90 34 110 72 180 58 S280 ' + (cy - 16) + ' 340 ' + (cy + 2) + '" fill="none" stroke="#EFE6D6" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M64 96 Q ' + midX + ' ' + midY + ' 283 ' + (cy + 8) + '" fill="none" stroke="' + accent + '" stroke-width="3.2" stroke-dasharray="1 8" stroke-linecap="round" marker-end="url(#mmar' + k + ')"/>' +
      '<circle cx="52" cy="96" r="15" fill="#1B2A4A"/>' +
      '<circle cx="52" cy="96" r="5" fill="#FAF7F2"/>' +
      '<text x="52" y="130" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1B2A4A">' + esc(hub) + '</text>' +
      '<text x="92" y="112" font-size="9.5" font-weight="700" fill="#8A8275">' + esc(t('map.start')) + '</text>' +
      '<g transform="translate(292,' + (cy + 8) + ')"><path d="M0 0 C-13 -13 -13 -27 0 -27 C13 -27 13 -13 0 0 Z" fill="' + accent + '"/><circle cx="0" cy="-17" r="5" fill="#FAF7F2"/></g>' +
      '<text x="282" y="' + (cy + 26) + '" text-anchor="end" font-size="11.5" font-weight="800" fill="#1B2A4A">' + esc(dest) + '</text>' +
      '<text x="282" y="' + (cy + 40) + '" text-anchor="end" font-size="9.5" font-weight="700" fill="#8A8275">' + esc(t('map.arrive')) + '</text>' +
      '<rect x="120" y="8" width="200" height="0" fill="none"/>' +
    '</svg>';
  }

  /* ---------------- sheets & fullscreen cards ---------------- */
  function rateBoxHtml(it) {
    var r = ratingOf(it);
    var stars = '';
    for (var n = 1; n <= 5; n++) {
      var on = r.my && n <= r.my;
      stars += '<button type="button" class="rate-star' + (on ? ' on' : '') + '" data-act="rateStar" data-id="' + it.id + '" data-n="' + n + '" role="radio" aria-checked="' + (r.my === n ? 'true' : 'false') + '" aria-label="' + esc(t('rate.aria', { n: n })) + '">★</button>';
    }
    return '<div class="rate-box" id="rateBox">' +
      '<div class="rate-sum">' +
        (r.has
          ? '<span class="rate-score">★ <b>' + rateText(r.avg) + '</b></span><span class="rate-cnt">' + esc(t('rate.mine', { n: r.my })) + '</span>'
          : '<span class="rate-empty">' + esc(t('rate.emptyLocal')) + '</span>') +
      '</div>' +
      '<div class="rate-stars" role="radiogroup" aria-label="' + esc(t('rate.sec')) + '">' + stars + '</div>' +
      '<div class="rate-my">' + esc(r.has ? t('rate.mine', { n: r.my }) : t('rate.none')) + '</div>' +
      '<p class="rate-note">💾 ' + esc(t('rate.localNote')) + '</p>' +
      '</div>';
  }

  function openInterestsSheet(onboard) {
    tmpInterests = (state.prefs.interests || []).slice();
    var chips = INTERESTS.map(function (x) {
      var on = tmpInterests.indexOf(x.k) >= 0;
      return '<button type="button" class="int-chip' + (on ? ' active' : '') + '" data-act="intToggle" data-k="' + x.k + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
        '<span class="int-ico" aria-hidden="true">' + x.icon + '</span><span>' + esc(interestLabel(x.k)) + '</span></button>';
    }).join('');
    var html =
      '<p class="sheet-msg">' + esc(t(onboard ? 'int.onboardSub' : 'int.sub')) + '</p>' +
      '<div class="int-grid" role="group" aria-label="' + esc(t('int.title')) + '">' + chips + '</div>' +
      '<div class="int-actions">' +
        '<button type="button" class="btn ghost" data-act="intClear">' + esc(t('int.clear')) + '</button>' +
        '<button type="button" class="btn primary" id="intSave" data-act="intSave">' + esc(t('int.save')) + (tmpInterests.length ? ' (' + tmpInterests.length + ')' : '') + '</button>' +
      '</div>' +
      (onboard ? '<button type="button" class="btn ghost int-skip" id="intSkip" data-act="intSkip">' + esc(t('int.skip')) + '</button>' : '');
    openSheet({ title: t(onboard ? 'int.onboardTitle' : 'int.title'), html: html, className: 'interest-sheet' });
  }
  function syncInterestSheet() {
    document.querySelectorAll('.interest-sheet .int-chip').forEach(function (b) {
      var on = tmpInterests.indexOf(b.getAttribute('data-k')) >= 0;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var sv = document.getElementById('intSave');
    if (sv) sv.textContent = t('int.save') + (tmpInterests.length ? ' (' + tmpInterests.length + ')' : '');
  }

  function openItem(id, keepScroll) {
    var it = ITEM_BY_ID[id];
    if (!it) return;
    if (!canOpenItem(it)) { toast(t('toast.locked')); setTab('pass'); return; }
    var ko = koT('it.' + id + '.n');
    var cityKo = koT('city.' + it.city);
    var naver = 'https://map.naver.com/p/search/' + encodeURIComponent(ko + ' ' + cityKo);
    var google = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(it.en + ' South Korea');
    var prevScroll = 0;
    if (keepScroll) { var sb = document.querySelector('.sheet-body'); if (sb) prevScroll = sb.scrollTop; }
    var html =
      '<div class="d-tags">' + themeTags(it.th) + (it.free ? '<span class="tag free">' + esc(t('home.freeBadge')) + '</span>' : '<span class="tag pass">✓ ' + esc(t('home.passBadge')) + '</span>') + '</div>' +
      '<p class="d-desc">' + esc(t('it.' + id + '.d')) + '</p>' +
      '<h3 class="d-sec">' + esc(t('rate.sec')) + '</h3>' + rateBoxHtml(it) +
      '<h3 class="d-sec">' + esc(t('detail.minimap')) + '</h3>' + miniMap(it) +
      '<h3 class="d-sec">' + esc(t('detail.transit')) + '</h3>' +
      '<div class="d-transit"><span class="d-tr-ico">🚉</span><span>' + esc(t('it.' + id + '.s')) + '</span></div>' +
      '<div class="d-ko-box" data-show-ko="1" lang="ko"><b>' + esc(ko) + '</b><span>' + esc((KO_AREA[id] || cityKo) + ' · ' + (KO_NEAR[id] || '')) + '</span></div>' +
      '<div class="d-actions">' +
        '<a class="btn primary d-map" href="' + naver + '" target="_blank" rel="noopener">🗺 ' + esc(t('detail.mapNaver')) + '</a>' +
        '<a class="btn ghost d-map" href="' + google + '" target="_blank" rel="noopener">📍 ' + esc(t('detail.mapGoogle')) + '</a>' +
      '</div>' +
      '<div class="d-actions2">' +
        '<button type="button" class="btn dark" data-act="taxiMode" data-id="' + id + '">🚕 ' + esc(t('taxi.openBtn')) + '</button>' +
        '<button type="button" class="btn ghost" data-act="showTaxi" data-id="' + id + '">👨‍✈️ ' + esc(t('detail.taxiBtn')) + '</button>' +
      '</div>' +
      '<div class="d-actions2">' +
        '<button type="button" class="btn ghost d-copykit" data-act="copyKo" data-id="' + id + '">📋 ' + esc(t('detail.copyKo')) + '</button>' +
      '</div>' +
      '<h3 class="d-sec">' + esc(t('detail.affiliate')) + '</h3>' +
      '<div class="d-aff">' +
        '<button type="button" class="aff-btn" data-act="affiliate" data-p="klook"><b>Klook</b><span>' + esc(t('pass.affiliateKlook')) + '</span></button>' +
        '<button type="button" class="aff-btn" data-act="affiliate" data-p="kride"><b>k.ride</b><span>' + esc(t('pass.affiliateKride')) + '</span></button>' +
      '</div>' +
      '<p class="aff-note">' + esc(t('pass.affiliateNote')) + '</p>';
    openSheet({ title: t('it.' + id + '.n'), html: html, className: 'detail-sheet', onMount: function (body) { if (keepScroll && body) body.scrollTop = prevScroll; } });
  }

  function koCopyKit(id) {
    var it = ITEM_BY_ID[id];
    if (!it) return '';
    var ko = koT('it.' + id + '.n');
    var lines = [ko, KO_AREA[id] || koT('city.' + it.city)];
    if (KO_NEAR[id]) lines.push('가까운 역: ' + KO_NEAR[id]);
    return lines.join('\n');
  }

  function openTaxiMode(id) {
    var it = id ? ITEM_BY_ID[id] : null;
    var cityId = it ? it.city : state.prefs.city;
    if (cityId === 'all' || !CITIES.some(function (c) { return c.id === cityId; })) cityId = 'busan';
    var hubKo = koT('hub.' + cityId);
    var ko = it ? koT('it.' + id + '.n') : hubKo;
    var nav = 'https://map.naver.com/p/search/' + encodeURIComponent(ko);
    var destCard = it
      ? '<button type="button" class="taxi-dest" data-act="showTaxi" data-id="' + id + '"><b>🚕 <span data-show-ko="1" lang="ko">' + esc(ko) + '</span><small>' + esc(t('it.' + id + '.n')) + ' · ' + esc(t('taxi.openDest')) + ' ›</small></b></button>'
      : '<button type="button" class="taxi-dest hub" data-act="showHub" data-city="' + cityId + '" style="background-image:linear-gradient(90deg,rgba(22,36,68,.94),rgba(22,36,68,.62) 60%,rgba(22,36,68,.22)),url(\'' + cityImg(cityId) + '\')"><b>🚕 <span data-show-ko="1" lang="ko">' + esc(hubKo) + '</span><small>' + esc(t('hub.' + cityId)) + ' · ' + esc(t('taxi.openDest')) + ' ›</small></b></button>';
    var quick = ['meter', 'receipt', 'card', 'bigvan'].map(function (cid) {
      return '<button type="button" class="taxi-card-btn" data-act="openCard" data-id="' + cid + '"><span>' + CARD_BY_ID[cid].icon + '</span><b>' + esc(t('cd.' + cid + '.m')) + '</b></button>';
    }).join('');
    var fareText = it ? t('it.' + id + '.s') : t('it.huinnyeoul.s');
    var html =
      '<div class="taxi-top">' +
        '<button type="button" class="aff-btn taxi-aff" data-act="affiliate" data-p="kride"><b>k.ride</b><span>' + esc(t('pass.affiliateKride')) + '</span></button>' +
        '<a class="aff-btn taxi-aff" href="' + nav + '" target="_blank" rel="noopener"><b>Naver Map</b><span>' + esc(t('taxi.route')) + '</span></a>' +
      '</div>' +
      '<h3 class="d-sec">' + esc(t('taxi.dest')) + '</h3>' + destCard +
      '<h3 class="d-sec">' + esc(t('taxi.cards')) + '</h3><div class="taxi-grid">' + quick + '</div>' +
      '<h3 class="d-sec">' + esc(t('taxi.fare')) + '</h3><div class="d-transit"><span class="d-tr-ico">⏱️</span><span>' + esc(fareText) + '</span></div>' +
      '<h3 class="d-sec">' + esc(t('taxi.help')) + '</h3><div class="taxi-help">' + esc(t('taxi.helpBody')) + '</div>' +
      '<div class="taxi-nums"><span><b>1330</b>' + esc(t('taxi.n1330')) + '</span><span><b>120</b>' + esc(t('taxi.n120')) + '</span><span><b>112</b>' + esc(t('taxi.n112')) + '</span><span><b>1599-9400</b>' + esc(t('taxi.nkakao')) + '</span></div>';
    openSheet({ title: '🚕 ' + t('taxi.title'), html: html, className: 'taxi-sheet' });
  }

  function removeFullCard() {
    var el = document.getElementById('fullcard');
    if (el) el.remove();
    document.body.classList.remove('fc-open');
  }

  function openCardFull(id) {
    var c = CARD_BY_ID[id];
    if (!c) return;
    if (!canOpenCard(c)) { toast(t('toast.locked')); setTab('pass'); return; }
    removeFullCard();
    var el = document.createElement('div');
    el.className = 'fullcard';
    el.id = 'fullcard';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', t('card.heading'));
    el.innerHTML =
      '<div class="fc-top"><span class="fc-hint">' + esc(t('card.showHint')) + '</span>' +
        '<button type="button" class="icon-btn fc-close" data-act="closeCard" aria-label="' + esc(t('c.close')) + '">✕</button></div>' +
      '<div class="fc-body">' +
        '<div class="fc-emoji" aria-hidden="true">' + c.icon + '</div>' +
        '<div class="fc-ko" data-show-ko="1" lang="ko">' + esc(t('cd.' + id + '.k')) + '</div>' +
        '<div class="fc-rom"><span class="fc-lab">' + esc(t('card.romajaTag')) + '</span>' + esc(t('cd.' + id + '.r')) + '</div>' +
        '<div class="fc-mean"><span class="fc-lab">' + esc(t('card.meaningTag')) + '</span>' + esc(t('cd.' + id + '.m')) + '</div>' +
      '</div>' +
      '<div class="fc-bottom">' +
        '<button type="button" class="btn ghost" data-act="copyCard" data-id="' + id + '">📋 ' + esc(t('c.copy')) + '</button>' +
        '<button type="button" class="btn primary" data-act="closeCard">' + esc(t('c.close')) + '</button>' +
      '</div>';
    document.body.appendChild(el);
    document.body.classList.add('fc-open');
  }

  function openDestCard(id) {
    var it = ITEM_BY_ID[id];
    if (!it) return;
    closeSheet();
    removeFullCard();
    var phrase = taxiPhrase(id);
    var el = document.createElement('div');
    el.className = 'fullcard dest';
    el.id = 'fullcard';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', t('detail.taxiBtn'));
    el.innerHTML =
      '<div class="fc-top"><span class="fc-hint">' + esc(t('detail.taxiHint')) + '</span>' +
        '<button type="button" class="icon-btn fc-close" data-act="closeCard" aria-label="' + esc(t('c.close')) + '">✕</button></div>' +
      '<div class="fc-body">' +
        '<div class="fc-emoji" aria-hidden="true">🚕</div>' +
        '<div class="fc-ko" data-show-ko="1" lang="ko">' + esc(phrase) + '</div>' +
        '<div class="fc-rom"><span class="fc-lab">' + esc(t('card.meaningTag')) + '</span>' + esc(t('it.' + id + '.n')) + '</div>' +
        '<div class="fc-mean"><span class="fc-lab">' + esc(t('detail.transit')) + '</span>' + esc(t('it.' + id + '.s')) + '</div>' +
      '</div>' +
      '<div class="fc-bottom">' +
        '<button type="button" class="btn ghost" data-act="copyDest" data-id="' + id + '">📋 ' + esc(t('c.copy')) + '</button>' +
        '<button type="button" class="btn primary" data-act="closeCard">' + esc(t('c.close')) + '</button>' +
      '</div>';
    document.body.appendChild(el);
    document.body.classList.add('fc-open');
  }

  function openDestHub(cityId) {
    closeSheet();
    removeFullCard();
    var phrase = '택시: ' + koT('hub.' + cityId) + '으로 가 주세요';
    if (/[가-힣]$/.test(koT('hub.' + cityId))) {
      var hubName = koT('hub.' + cityId);
      phrase = '택시: ' + hubName + roParticle(hubName) + ' 가 주세요';
    }
    var el = document.createElement('div');
    el.className = 'fullcard dest';
    el.id = 'fullcard';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.innerHTML =
      '<div class="fc-top"><span class="fc-hint">' + esc(t('detail.taxiHint')) + '</span>' +
        '<button type="button" class="icon-btn fc-close" data-act="closeCard" aria-label="' + esc(t('c.close')) + '">✕</button></div>' +
      '<div class="fc-body"><div class="fc-emoji" aria-hidden="true">🚕</div>' +
        '<div class="fc-ko" data-show-ko="1" lang="ko">' + esc(phrase) + '</div>' +
        '<div class="fc-rom"><span class="fc-lab">' + esc(t('card.meaningTag')) + '</span>' + esc(cityName(cityId)) + ' · ' + esc(t('hub.' + cityId)) + '</div>' +
      '</div>' +
      '<div class="fc-bottom">' +
        '<button type="button" class="btn ghost" data-act="copyHub" data-city="' + cityId + '">📋 ' + esc(t('c.copy')) + '</button>' +
        '<button type="button" class="btn primary" data-act="closeCard">' + esc(t('c.close')) + '</button>' +
      '</div>';
    document.body.appendChild(el);
    document.body.classList.add('fc-open');
  }

  function openUnavailableSheet() {
    openSheet({
      title: t('pass.heading'),
      html: '<p class="sheet-msg">' + esc(t('pass.unavailable')) + '</p>' +
        '<div class="sheet-actions">' +
          '<button type="button" class="btn ghost" id="unCancel">' + esc(t('c.cancel')) + '</button>' +
          (isProdBuild() ? '' : '<button type="button" class="btn primary" id="unTest">' + esc(t('pass.enableTest')) + '</button>') +
        '</div>',
      onMount: function (body) {
        body.querySelector('#unCancel').addEventListener('click', closeSheet);
        var ut = body.querySelector('#unTest');
        if (ut) ut.addEventListener('click', function () {
          Billing.setTestMode(true); closeSheet(); render({ keepScroll: true });
        });
      }
    });
  }

  function openManageSheet() {
    var p = state.pass;
    var prod = p ? productById(p.productId) : null;
    var line = prod ? t('pass.plan' + prod.key) + (p.expiresAt ? ' · ' + fmt.dateLong(p.expiresAt) : '') : '';
    var canManage = !!(p && p.productId === 'kpass_monthly');
    openSheet({
      title: t('pass.manage'),
      html: '<p class="sheet-msg">' + esc(t('pass.renewNote')) + '</p>' +
        '<p class="sheet-msg">' + esc(t('pass.expiryNote')) + '</p>' +
        (p && p.playManaged ? '<p class="sheet-msg">' + esc(t('pass.manageInPlay')) + '</p>' : '') +
        (line ? '<p class="sheet-msg">' + esc(line) + '</p>' : '') +
        '<div class="sheet-actions">' +
          (canManage ? '<button type="button" class="btn ghost" id="mgOpen">' + esc(t('pass.openManageBtn')) + ' ↗</button>' : '') +
          '<button type="button" class="btn primary" id="mgClose">' + esc(t('c.ok')) + '</button></div>',
      onMount: function (body) {
        var mo = body.querySelector('#mgOpen');
        if (mo) mo.addEventListener('click', function () { Billing.openManage(); });
        body.querySelector('#mgClose').addEventListener('click', closeSheet);
      }
    });
  }

  /* ---------------- views ---------------- */
  function viewHome() {
    var prefs = state.prefs;
    var sc = scopeOf(prefs.prov, prefs.sub);
    var q = (ui.q || '').trim().toLowerCase();
    var items = ITEMS.filter(function (it) {
      if (sc.kind !== 'all') {
        if (!sc.open) return false;
        if (sc.ids) { if (sc.ids.indexOf(it.id) < 0) return false; }
        else if (sc.city && it.city !== sc.city) return false;
      }
      if (prefs.theme !== 'all' && it.th.indexOf(prefs.theme) < 0) return false;
      if (q) {
        var hay = (t('it.' + it.id + '.n') + ' ' + t('it.' + it.id + '.d') + ' ' + koT('it.' + it.id + '.n') + ' ' + t('city.' + it.city)).toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });

    var h = '<section class="view view-home" id="view-home">';
    h += '<div class="hero">' +
      '<div class="hero-kicker">' + esc(t('home.kicker')) + '</div>' +
      '<h1 class="hero-title">' + esc(t('home.title')) + '</h1>' +
      '<p class="hero-sub">' + esc(t('home.sub')) + '</p>' +
      '<div class="hero-seal" aria-hidden="true"><span>K</span></div>' +
      '</div>';

    h += '<div class="home-tabs" role="tablist">' +
      '<button type="button" class="home-tab' + (ui.homeMode !== 'rank' ? ' active' : '') + '" role="tab" aria-selected="' + (ui.homeMode !== 'rank') + '" data-act="homeMode" data-mode="explore">📍 ' + esc(t('home.tabExplore')) + '</button>' +
      '<button type="button" class="home-tab' + (ui.homeMode === 'rank' ? ' active' : '') + '" role="tab" aria-selected="' + (ui.homeMode === 'rank') + '" data-act="homeMode" data-mode="rank">🏆 ' + esc(t('home.tabRank')) + '</button>' +
      '</div>';
    if (ui.homeMode === 'rank') {
      h += viewRanking();
      h += '</section>';
      return h;
    }

    /* v1.2: interest bar + personalized Top 5 picks */
    var sel = prefs.interests || [];
    if (!sel.length && !state.prefs.interestsOnboarded) {
      /* first visit: an inline prompt instead of a blocking modal, so the guide is visible right away */
      h += '<div class="int-prompt" id="intPrompt">' +
        '<div class="ip-ico" aria-hidden="true">✨</div>' +
        '<div class="ip-txt"><b>' + esc(t('int.onboardTitle')) + '</b><span>' + esc(t('int.onboardSub')) + '</span></div>' +
        '<div class="ip-acts">' +
          '<button type="button" class="btn primary sm" data-act="openInterestsOnboard">' + esc(t('int.promptBtn')) + '</button>' +
          '<button type="button" class="chip int-prompt-skip" data-act="intSkip">' + esc(t('int.skip')) + '</button>' +
        '</div></div>';
    } else {
      h += '<div class="int-bar">' +
        '<button type="button" class="chip int-edit-btn" data-act="openInterests">⚙️ ' + esc(t('int.btn')) + '</button>' +
        '<div class="int-cur">' + (sel.length
          ? sel.map(function (k) { return '<span class="tag int-cur-tag">' + interestIcon(k) + ' ' + esc(interestLabel(k)) + '</span>'; }).join('')
          : '<span class="int-cur-none">' + esc(t('int.noneShort')) + '</span>') +
        '</div></div>';
    }
    if (sel.length) {
      var recs = recList();
      h += '<section class="rec-section" id="recSection">' +
        '<div class="rec-head"><h2 class="rec-title">✨ ' + esc(t('int.recTitle')) + '</h2><span class="rec-sub">' + esc(t('int.recSub')) + '</span></div>' +
        '<div class="rec-list">';
      recs.forEach(function (it, i) {
        var rr = ratingOf(it);
        var open = canOpenItem(it);
        h += '<button type="button" class="rec-card' + (open ? '' : ' locked') + '" data-act="' + (open ? 'openItem' : 'lockedItem') + '" data-id="' + it.id + '">' +
          '<span class="rec-rank">' + (i + 1) + '</span>' +
          '<span class="rec-main">' +
            '<span class="rec-badges">' + matchedInterests(it).map(function (k) { return '<span class="tag rec-badge">' + interestIcon(k) + ' ' + esc(interestLabel(k)) + '</span>'; }).join('') + '</span>' +
            '<b class="rec-name">' + esc(t('it.' + it.id + '.n')) + '</b>' +
            '<span class="rec-meta">' + (rr.has ? '<span class="rec-star">★ ' + rateText(rr.avg) + '</span>' : '<span class="rec-star none">' + esc(t('rate.noRating')) + '</span>') + '<span class="tag city-tag">' + esc(cityName(it.city)) + '</span>' + (open ? '' : '<span class="tag pass">🔒 ' + esc(t('home.passBadge')) + '</span>') + '</span>' +
          '</span>' +
          '<span class="rec-art" style="background-image:url(\'' + cityImg(it.city) + '\')"></span>' +
          '<span class="rec-go" aria-hidden="true">›</span>' +
          '</button>';
      });
      h += '</div><p class="rec-note">💾 ' + esc(t('rate.localNote')) + '</p></section>';
    }

    h += '<div class="search-wrap">' +
      '<span class="search-ico" aria-hidden="true">🔍</span>' +
      '<input type="search" id="q" class="search-input" value="' + esc(ui.q) + '" placeholder="' + esc(t('home.searchPh')) + '" aria-label="' + esc(t('home.searchPh')) + '" autocomplete="off">' +
      '</div>';

    h += regionPickerHtml(sc);
    h += koreaMap();

    var scOpen = sc.kind === 'all' || sc.open;
    if (!scOpen) {
      h += soonCardHtml(sc);
    } else {
      var cur = sc.kind === 'all' ? null : (CITIES.filter(function (c) { return c.id === scopeCity(sc); })[0] || null);
      var acc = cur ? cur.accent : '#D94E3B';
      var cnum = cur ? ('0' + (CITIES.indexOf(cur) + 1)) : '00';
      var cbArt = cur
        ? '<div class="cb-art" style="background-image:url(\'' + cityImg(cur.id) + '\')"></div>'
        : '<div class="cb-art cb-all">' + CITIES.map(function (c) { return '<span style="background-image:url(\'' + cityImg(c.id) + '\')"></span>'; }).join('') + '</div>';
      var crumb = sc.kind === 'all' ? '' : '<span class="cb-crumb">' + esc(scopeCrumb(sc)) + '</span>';
      h += '<div class="city-banner' + (cur ? '' : ' all') + '" style="--acc:' + acc + '">' +
        '<div class="cb-cover">' + cbArt + '</div>' +
        '<div class="cb-body">' +
        '<div class="cb-top"><span class="cb-num">' + cnum + '</span>' + crumb + '<span class="cb-sub">' + esc(t('city.' + (cur ? cur.id : 'all') + '.sub')) + '</span></div>' +
        '<h2 class="cb-name">' + esc(t('city.' + (cur ? cur.id : 'all'))) + '</h2>' +
        '<p class="cb-desc">' + esc(t('city.' + (cur ? cur.id : 'all') + '.d')) + '</p>' +
        '</div></div>';
    }

    if (scOpen) {
      h += '<div class="chip-row theme-row">';
      THEMES.forEach(function (th) {
        h += '<button type="button" class="chip theme-chip' + (th === prefs.theme ? ' active' : '') + '" data-act="setTheme" data-theme="' + th + '">' +
          (th === 'all' ? '✦ ' : (THEME_ICON[th] + ' ')) + esc(t('th.' + th)) + '</button>';
      });
      h += '</div>';
    }

    if (scOpen) {
      h += '<div class="result-line"><span>' + esc(t('home.result', { n: items.length })) + '</span>' +
        (passActive() ? '<span class="res-pass">✓ ' + esc(t('pass.active')) + '</span>' : '') + '</div>';

      if (!items.length) {
        h += '<div class="empty-card">' + esc(t('home.searchEmpty')) + '</div>';
      } else {
        h += '<div class="spot-list">';
        items.forEach(function (it) {
          var open = canOpenItem(it);
          var showCityTag = sc.kind === 'all' || (sc.kind === 'prov' && !!sc.prov.openCity);
          if (open) {
            h += '<button type="button" class="spot-card' + (it.free ? ' free' : '') + '" data-act="openItem" data-id="' + it.id + '">' +
              '<span class="spot-tags">' + (showCityTag ? '<span class="tag city-tag">' + esc(cityName(it.city)) + '</span>' : '') + themeTags(it.th) + (it.free ? '<span class="tag free">' + esc(t('home.freeBadge')) + '</span>' : '') + '</span>' +
              '<span class="spot-name">' + esc(t('it.' + it.id + '.n')) + '</span>' +
              '<span class="spot-desc">' + esc(t('it.' + it.id + '.d')) + '</span>' +
              '<span class="spot-go"><b>' + esc(t('home.howto')) + '</b> ' + esc(t('it.' + it.id + '.g')) + '</span>' +
              '<span class="spot-more">' + esc(t('home.tapCard')) + ' ›</span>' +
              '</button>';
          } else {
            h += '<button type="button" class="spot-card locked" data-act="lockedItem" data-id="' + it.id + '">' +
              '<span class="spot-tags">' + (showCityTag ? '<span class="tag city-tag">' + esc(cityName(it.city)) + '</span>' : '') + themeTags(it.th) + '<span class="tag pass">🔒 ' + esc(t('home.passBadge')) + '</span></span>' +
              '<span class="spot-name">' + esc(t('it.' + it.id + '.n')) + '</span>' +
              '<span class="spot-desc blur">' + esc(t('it.' + it.id + '.d')) + '</span>' +
              '<span class="lock-row"><span class="lock-pill">🔒 ' + esc(t('home.locked')) + '</span></span>' +
              '</button>';
          }
        });
        h += '</div>';
      }

      if (!passActive()) {
        h += '<div class="promo-card">' +
          '<div class="promo-txt"><b>' + esc(t('home.locked')) + '</b><span>' + esc(t('home.lockedDesc')) + '</span></div>' +
          '<button type="button" class="btn primary sm" data-act="goPass">' + esc(t('home.lockedBtn')) + '</button>' +
          '</div>';
      }
    }

    h += affiliateBlock();
    h += '</section>';
    return h;
  }

  function rankRowHtml(it, i) {
    var r = ratingOf(it);
    var pos = i + 1;
    var top = pos <= 3;
    var medal = pos === 1 ? '🥇' : pos === 2 ? '🥈' : pos === 3 ? '🥉' : String(pos);
    var open = canOpenItem(it);
    var bg = top
      ? ' style="background-image:linear-gradient(90deg,rgba(16,26,50,.9) 0%,rgba(16,26,50,.58) 55%,rgba(16,26,50,.16) 100%),url(\'' + cityImg(it.city) + '\')"'
      : '';
    return '<button type="button" class="rank-row' + (top ? ' top rk-' + pos : '') + (open ? ' free' : ' locked') + '" data-act="' + (open ? 'openItem' : 'lockedItem') + '" data-id="' + it.id + '" data-rank="' + pos + '"' + bg + '>' +
      '<span class="rk-pos' + (top ? ' medal' : '') + '">' + medal + '</span>' +
      '<span class="rk-main">' +
        '<b class="rk-name">' + esc(t('it.' + it.id + '.n')) + '</b>' +
        '<span class="rk-sub"><span class="rk-star">★ ' + rateText(r.avg) + '</span><span class="tag city-tag">' + esc(cityName(it.city)) + '</span><span class="tag rk-cat-tag">' + esc(t('rank.cat.' + it.cat)) + '</span>' + (open ? '' : '<span class="tag rk-lock">🔒</span>') + '</span>' +
      '</span>' +
      '</button>';
  }

  function viewRanking() {
    var cat = RANK_CATS.indexOf(ui.rankCat) >= 0 ? ui.rankCat : 'all';
    var list = rankList(cat);
    var h = '<section class="rank-section" id="rankSection">' +
      '<div class="rank-head"><div class="view-kicker">K-LOCAL RANKING</div><h2 class="rank-title">🏆 ' + esc(t('rank.title')) + '</h2><p class="rank-sub">' + esc(t('rank.sub')) + '</p></div>' +
      '<div class="chip-row rank-cats" role="tablist">';
    RANK_CATS.forEach(function (c) {
      h += '<button type="button" class="chip rank-cat' + (c === cat ? ' active' : '') + '" role="tab" aria-selected="' + (c === cat) + '" data-act="rankCat" data-cat="' + c + '">' + RANK_CAT_ICON[c] + ' ' + esc(t('rank.cat.' + c)) + '</button>';
    });
    h += '</div>';
    if (!list.length) {
      h += '<div class="empty-card" id="rankEmpty">' + esc(t('rank.emptyLocal')) + '</div>';
    } else {
      h += '<div class="rank-list">';
      list.forEach(function (it, i) { h += rankRowHtml(it, i); });
      h += '</div>';
    }
    h += '<p class="rank-note">💾 ' + esc(t('rank.localNote')) + '</p>';
    h += '</section>';
    return h;
  }

  function affiliateBlock() {
    return '<div class="aff-card">' +
      '<div class="aff-head"><b>' + esc(t('pass.affiliateTitle')) + '</b><span>' + esc(t('pass.affiliateSub')) + '</span></div>' +
      '<div class="d-aff">' +
        '<button type="button" class="aff-btn" data-act="affiliate" data-p="klook"><b>Klook</b><span>' + esc(t('pass.affiliateKlook')) + '</span></button>' +
        '<button type="button" class="aff-btn" data-act="affiliate" data-p="kkday"><b>KKday</b><span>' + esc(t('pass.affiliateKkday')) + '</span></button>' +
      '</div>' +
      '<p class="aff-note">' + esc(t('pass.affiliateNote')) + '</p>' +
      '</div>';
  }

  function cardTile(c) {
    var open = canOpenCard(c);
    if (open) {
      return '<button type="button" class="show-card" data-act="openCard" data-id="' + c.id + '">' +
        '<span class="sc-ico" aria-hidden="true">' + c.icon + '</span>' +
        '<span class="sc-mean">' + esc(t('cd.' + c.id + '.m')) + '</span>' +
        '<span class="sc-ko" data-show-ko="1" lang="ko">' + esc(t('cd.' + c.id + '.k')) + '</span>' +
        '<span class="sc-open">' + esc(t('card.open')) + ' ›</span>' +
        '</button>';
    }
    return '<button type="button" class="show-card locked" data-act="lockedCard" data-id="' + c.id + '">' +
      '<span class="sc-ico" aria-hidden="true">' + c.icon + '</span>' +
      '<span class="sc-mean blur">' + esc(t('cd.' + c.id + '.m')) + '</span>' +
      '<span class="lock-pill">🔒 ' + esc(t('card.locked')) + '</span>' +
      '</button>';
  }

  function viewCard() {
    if (I18N.lang === 'ko') {
      var hq = '<section class="view view-card" id="view-card">' +
        '<div class="view-head"><div class="view-kicker">K-LOCAL PASS</div><h1 class="view-title">' + esc(KO_Q.heading) + '</h1><p class="view-sub">' + esc(KO_Q.sub) + '</p></div>' +
        '<div class="q-list">';
      KO_Q.items.forEach(function (q) {
        hq += '<div class="q-card"><span class="q-ico" aria-hidden="true">' + q[0] + '</span><div class="q-txt"><b>' + esc(q[1]) + '</b><span>' + esc(q[2]) + '</span></div></div>';
      });
      hq += '</div></section>';
      return hq;
    }
    var freeCards = CARDS.filter(function (c) { return c.free; });
    var h = '<section class="view view-card" id="view-card">' +
      '<div class="view-head"><div class="view-kicker">SHOW-TO-LOCAL</div><h1 class="view-title">' + esc(t('card.heading')) + '</h1><p class="view-sub">' + esc(t('card.sub')) + '</p></div>' +
      '<h2 class="sec-title">✦ ' + esc(t('card.basicTitle')) + '</h2>' +
      '<div class="show-grid">' + freeCards.map(cardTile).join('') + '</div>';
    CARD_GROUPS.forEach(function (g) {
      var gcards = g.ids.map(function (id) { return CARD_BY_ID[id]; }).filter(Boolean);
      h += '<h2 class="sec-title card-group-title">' + (passActive() ? '✓ ' : '🔒 ') + esc(t('card.' + g.key)) + ' <span class="cgt-n">' + gcards.length + '</span></h2>' +
        '<div class="show-grid">' + gcards.map(cardTile).join('') + '</div>';
    });
    if (!passActive()) {
      h += '<div class="promo-card">' +
        '<div class="promo-txt"><b>' + esc(t('card.lockedTitle')) + '</b><span>' + esc(t('card.lockedDesc')) + '</span></div>' +
        '<button type="button" class="btn primary sm" data-act="goPass">' + esc(t('card.cta')) + '</button>' +
        '</div>';
    }
    h += '</section>';
    return h;
  }

  function tipCard(x) {
    var auto = state.prefs.autoTranslate !== false;
    var isFriend = state.friends.indexOf(x.id) >= 0;
    var tid = esc(x.id);
    var h = '<article class="tip-card' + (x.sample ? ' sample' : '') + '" data-tip="' + tid + '">';
    h += '<div class="tip-head">' +
      '<span class="tag city-tag">' + esc(cityName(x.city)) + '</span>' +
      '<span class="tip-author">' + esc(x.author) + '</span>' +
      (x.sample ? '<span class="tag sample-tag">' + esc(t('tips.sample')) + '</span>' : '<span class="tag mine-tag">' + esc(t('tips.mine')) + '</span>') +
      '<span class="tip-time">' + esc(relTime(x.ts)) + '</span>' +
      '</div>';
    h += '<div class="tip-langrow">' +
      '<span class="tag st-tag st-' + esc(x.status) + '">' + esc(t('comm.st.' + x.status)) + '</span>' +
      (x.sample && auto
        ? '<span class="tag auto-tag">✨ ' + esc(t('comm.autoBadge')) + ' · ' + esc(t('comm.origTag', { lang: LANG_TAG[x.lang] || x.lang })) + '</span>'
        : '<span class="tag orig-tag">' + esc(t('comm.origTag', { lang: LANG_TAG[x.lang] || x.lang })) + '</span>');
    if (x.sample) {
      h += '<button type="button" class="friend-btn' + (isFriend ? ' on' : '') + '" data-act="toggleFriend" data-id="' + tid + '" aria-pressed="' + (isFriend ? 'true' : 'false') + '">' +
        (isFriend ? '✓ ' + esc(t('comm.friendAdded')) : '＋ ' + esc(t('comm.friendAdd'))) + '</button>';
    }
    h += '</div>';
    if (x.sample) {
      if (auto) h += '<p class="tip-text">' + esc(x.text) + '</p>';
      else h += '<p class="tip-text" data-orig="1" lang="' + esc(x.lang) + '">' + esc(x.orig) + '</p>';
    } else {
      h += '<p class="tip-text">' + esc(x.text) + '</p>';
      var target = I18N.lang;
      var encoded = encodeURIComponent(x.text);
      var papago = 'https://papago.naver.com/?sk=auto&tk=' + encodeURIComponent(target) + '&st=' + encoded;
      var gtrans = 'https://translate.google.com/?sl=auto&tl=' + encodeURIComponent(target) + '&text=' + encoded + '&op=translate';
      h += '<div class="honest-box">' +
        '<span class="hb-note">ℹ️ ' + esc(t('comm.userNote')) + '</span>' +
        '<div class="hb-links">' +
        '<a class="hb-link" href="' + papago + '" target="_blank" rel="noopener">🟢 ' + esc(t('comm.papago')) + '</a>' +
        '<a class="hb-link" href="' + gtrans + '" target="_blank" rel="noopener">🌐 ' + esc(t('comm.google')) + '</a>' +
        '</div></div>';
    }
    h += '<div class="react-row">' +
      '<button type="button" class="react-btn help' + (x.helped ? ' on' : '') + '" data-act="reactHelp" data-id="' + tid + '" aria-pressed="' + (x.helped ? 'true' : 'false') + '">' + esc(t('comm.reactHelp', { n: x.helpful })) + '</button>' +
      '<button type="button" class="react-btn me' + (x.metoo ? ' on' : '') + '" data-act="reactMe" data-id="' + tid + '" aria-pressed="' + (x.metoo ? 'true' : 'false') + '">' + esc(t('comm.reactMe', { n: x.meToo })) + '</button>' +
      '<button type="button" class="react-btn save' + (x.saved ? ' on' : '') + '" data-act="reactSave" data-id="' + tid + '" aria-pressed="' + (x.saved ? 'true' : 'false') + '">' + esc(x.saved ? t('comm.reactSaved') : t('comm.reactSave')) + '</button>' +
      (x.mine ? '<button type="button" class="tip-btn del" data-act="delTip" data-id="' + tid + '">🗑</button>' : '') +
      '</div></article>';
    return h;
  }

  function openFriendsSheet() {
    var html = '';
    if (!state.friends.length) {
      html = '<p class="sheet-msg">' + esc(t('comm.friendsEmpty')) + '</p>';
    } else {
      html += '<div class="friend-list">';
      state.friends.forEach(function (fid) {
        var s = SAMPLE_TIPS.filter(function (s) { return s.id === fid; })[0];
        if (!s) return;
        var a = t('tp.' + fid + '.a');
        html += '<div class="friend-row"><span class="fr-ava" aria-hidden="true">' + esc(a.slice(0, 4)) + '</span>' +
          '<span class="fr-txt"><b>' + esc(a) + '</b><span>' + esc(cityName(s.city)) + ' · ' + LANG_TAG[s.lang] + '</span></span>' +
          '<button type="button" class="btn ghost sm" data-act="toggleFriend" data-id="' + esc(fid) + '">' + esc(t('comm.friendRemove')) + '</button></div>';
      });
      html += '</div>';
    }
    html += '<p class="fine-note">' + esc(t('comm.friendsNote')) + '</p>';
    openSheet({ title: '👥 ' + t('comm.friends'), html: html, className: 'friends-sheet' });
  }

  function viewTips() {
    var auto = state.prefs.autoTranslate !== false;
    var myCity = state.prefs.city;
    var myLang = I18N.lang;
    var all = allTips();
    var matchCount = all.filter(function (x) { return (myCity === 'all' || x.city === myCity) && x.lang === myLang; }).length;
    var h = '<section class="view view-tips" id="view-tips">' +
      '<div class="view-head"><div class="view-kicker">TRAVELLER COMMUNITY</div><h1 class="view-title">' + esc(t('tips.heading')) + '</h1><p class="view-sub">' + esc(t('tips.sub')) + '</p></div>' +
      '<div class="demo-badge">💾 ' + esc(t('comm.localBadge')) + '</div>';

    /* same destination x same country lounge */
    h += '<div class="lounge-card">' +
      '<div class="lounge-title">📍 ' + esc(t('comm.loungeTitle')) + '</div>' +
      '<button type="button" class="btn dark lounge-match" data-act="loungeMatch">' +
        esc(t('comm.loungeMatchBtn', { city: myCity === 'all' ? t('city.all') : cityName(myCity), lang: t('lang.' + myLang), n: matchCount })) + '</button>' +
      '<div class="lounge-sub">' + esc(t('comm.popular')) + '</div>' +
      '<div class="chip-row lounge-row">' +
      POPULAR_LOUNGES.map(function (l) {
        var on = ui.tipFilter === l[0] && ui.langFilter === l[1];
        return '<button type="button" class="chip lounge-chip' + (on ? ' active' : '') + '" data-act="lounge" data-city="' + l[0] + '" data-lang="' + l[1] + '">' +
          esc(cityName(l[0])) + ' · ' + esc(t('lang.' + l[1])) + '</button>';
      }).join('') +
      '</div></div>';

    h += '<button type="button" class="btn primary big" id="tipAddBtn" data-act="toggleComposer">＋ ' + esc(t('tips.add')) + '</button>';
    if (ui.tipOpen) {
      h += '<div class="tip-form">' +
        '<label class="fl">' + esc(t('tips.city')) + '</label><div class="chip-row">';
      CITIES.forEach(function (c) {
        h += '<button type="button" class="chip' + (c.id === ui.formCity ? ' active' : '') + '" data-act="setFormCity" data-city="' + c.id + '">' + esc(cityName(c.id)) + '</button>';
      });
      h += '</div>' +
        '<label class="fl">' + esc(t('comm.status')) + '</label><div class="chip-row">';
      STATUSES.forEach(function (st) {
        h += '<button type="button" class="chip st-chip' + (st === ui.formStatus ? ' active' : '') + '" data-act="setFormStatus" data-v="' + st + '">' + esc(t('comm.st.' + st)) + '</button>';
      });
      h += '</div>' +
        '<label class="fl" for="tipText">' + esc(t('tips.text')) + '</label>' +
        '<textarea id="tipText" class="field" rows="3" maxlength="280" placeholder="' + esc(t('tips.textPh')) + '"></textarea>' +
        '<p class="form-hint">ℹ️ ' + esc(t('comm.userNote')) + '</p>' +
        '<label class="fl" for="tipName">' + esc(t('tips.name')) + '</label>' +
        '<input type="text" id="tipName" class="field" maxlength="24" placeholder="' + esc(t('tips.namePh')) + '">' +
        '<button type="button" class="btn dark big" id="tipSubmit" data-act="submitTip">' + esc(t('tips.submit')) + '</button>' +
        '</div>';
    }

    /* filter 1: region */
    h += '<div class="filter-lab">📍 ' + esc(t('comm.region')) + '</div><div class="chip-row tip-filter" id="regionFilter">' +
      '<button type="button" class="chip' + (ui.tipFilter === 'all' ? ' active' : '') + '" data-act="tipFilter" data-v="all">' + esc(t('city.all')) + '</button>';
    CITIES.forEach(function (c) {
      h += '<button type="button" class="chip' + (ui.tipFilter === c.id ? ' active' : '') + '" data-act="tipFilter" data-v="' + c.id + '">' + esc(cityName(c.id)) + '</button>';
    });
    h += '</div>';

    /* filter 2: language */
    h += '<div class="filter-lab">🌐 ' + esc(t('comm.lang')) + '</div><div class="chip-row tip-filter" id="langFilter">' +
      '<button type="button" class="chip' + (ui.langFilter === 'all' ? ' active' : '') + '" data-act="langFilter" data-v="all">' + esc(t('tips.all')) + '</button>';
    Object.keys(LANG_TAG).forEach(function (code) {
      h += '<button type="button" class="chip' + (ui.langFilter === code ? ' active' : '') + '" data-act="langFilter" data-v="' + code + '">' + LANG_TAG[code] + '</button>';
    });
    h += '</div>';

    /* auto-translate + friends + saved toggles */
    h += '<div class="trans-row">' +
      '<div class="tr-txt"><b>✨ ' + esc(auto ? t('comm.translate') : t('comm.original')) + '</b></div>' +
      '<button type="button" class="switch' + (auto ? ' on' : '') + '" role="switch" aria-checked="' + (auto ? 'true' : 'false') + '" aria-label="' + esc(t('comm.translate')) + '" data-act="toggleTranslate"><span></span></button>' +
      '</div>' +
      '<div class="chip-row">' +
      '<button type="button" class="chip' + (ui.friendsOnly ? ' active' : '') + '" data-act="friendsOnly">👥 ' + esc(t('comm.friendsOnly')) + ' (' + state.friends.length + ')</button>' +
      '<button type="button" class="chip" data-act="friendsManage">⚙️ ' + esc(t('comm.friendsManage')) + '</button>' +
      '<button type="button" class="chip' + (ui.bookOnly ? ' active' : '') + '" data-act="bookOnly">📍 ' + esc(t('tips.bookmarkOnly')) + '</button>' +
      '</div>';

    var tips = all.filter(function (x) {
      if (ui.tipFilter !== 'all' && x.city !== ui.tipFilter) return false;
      if (ui.langFilter !== 'all' && x.lang !== ui.langFilter) return false;
      if (ui.bookOnly && !x.saved) return false;
      if (ui.friendsOnly && state.friends.indexOf(x.id) < 0) return false;
      return true;
    });
    if (!tips.length) {
      var emptyMsg = ui.friendsOnly && !state.friends.length ? t('comm.friendsEmpty') : (ui.bookOnly ? t('tips.noBookmarks') : t('tips.empty'));
      h += '<div class="empty-card" id="communityEmpty">' + esc(emptyMsg) + '</div>';
    } else {
      h += '<div class="tip-list" id="communityList">' + tips.map(tipCard).join('') + '</div>';
    }
    h += '<p class="fine-note">' + esc(t('tips.note')) + '</p>';
    h += '</section>';
    return h;
  }

  function planCard(p) {
    var active = passActive() && state.pass.productId === p.id;
    var popular = p.key === '7';
    var buying = ui.buying === p.id;
    var introTag = p.type === 'sub' ? 'pass.introBadgeMonthly' : 'pass.introBadge';
    var isSub = p.type === 'sub';
    return '<div class="plan-card' + (popular ? ' popular' : '') + (isSub ? ' is-sub' : ' is-onetime') + (active ? ' current' : '') + '" data-plan="' + p.id + '" data-plan-type="' + (isSub ? 'sub' : 'pass') + '">' +
      (popular ? '<span class="plan-badge">' + esc(t('pass.popular')) + '</span>' : '') +
      '<div class="plan-info">' +
        '<div class="plan-name">' + esc(t('pass.plan' + p.key)) + '</div>' +
        '<div class="plan-period">' + esc(t('pass.period' + p.key)) + '</div>' +
        '<span class="plan-type ' + (isSub ? 'pt-sub' : 'pt-once') + '">' + esc(t(isSub ? 'pass.typeSub' : 'pass.typeOneTime')) + '</span>' +
        '<span class="plan-intro">' + esc(t(introTag)) + '</span>' +
      '</div>' +
      '<div class="plan-price"><s class="plan-was">' + esc(priceMain(p)) + '</s><b>' + esc(introPriceMain(p)) + '</b><span>' + esc(introPriceSub(p)) + '</span></div>' +
      '<button type="button" class="btn ' + (popular ? 'primary' : 'dark') + ' sm plan-buy" data-act="buy" data-plan="' + p.id + '"' + (buying ? ' disabled' : '') + '>' +
        (buying ? esc(t('pass.buying')) : (active ? '✓ ' + esc(t('pass.active')) : esc(t('pass.buy')))) +
      '</button>' +
      '</div>';
  }

  function viewPass() {
    var active = passActive();
    var test = !isProdBuild() && Billing.isTestMode();
    var productById_ = active ? productById(state.pass.productId) : null;
    var h = '<section class="view view-pass" id="view-pass">' +
      '<div class="view-head"><div class="view-kicker">TRAVEL PASS</div><h1 class="view-title">' + esc(t('pass.heading')) + '</h1><p class="view-sub">' + esc(t('pass.sub')) + '</p></div>';

    if (active) {
      var left = passLeftDays();
      h += '<div class="active-card">' +
        '<div class="ac-top"><span class="ac-badge">✓ ' + esc(t('pass.active')) + '</span>' +
        (!isProdBuild() && state.pass.test ? '<span class="tag sample-tag">TEST</span>' : '') + '</div>' +
        '<div class="ac-name">' + esc(productById_ ? t('pass.plan' + productById_.key) : t('pass.heading')) + '</div>' +
        (state.pass.playManaged
          ? '<div class="ac-until">' + esc(t('pass.manageInPlay')) + '</div>'
          : '<div class="ac-until">' + esc(t('pass.until', { date: fmt.dateLong(state.pass.expiresAt) })) + '</div>' +
            '<div class="ac-left">' + esc(left <= 1 ? t('pass.leftToday') : t('pass.left', { n: left })) + '</div>') +
        '<div class="ac-actions">' +
        (!isProdBuild() && state.pass.test
          ? '<button type="button" class="btn ghost sm" data-act="cancelPass">' + esc(t('pass.cancelTest')) + '</button>'
          : '<button type="button" class="btn ghost sm" data-act="managePass">' + esc(t('pass.manage')) + '</button>') +
        '</div></div>';
    }

    h += '<div class="feat-grid">' +
      '<div class="feat-card free"><div class="feat-title">' + esc(t('pass.freeTitle')) + '</div><ul>' +
        ['f1', 'f2', 'f3', 'f4'].map(function (k) { return '<li>✓ ' + esc(t('pass.' + k)) + '</li>'; }).join('') +
      '</ul></div>' +
      '<div class="feat-card pass"><div class="feat-title">' + esc(t('pass.passTitle')) + '</div><ul>' +
        ['p1', 'p2', 'p3', 'p4'].map(function (k) { return '<li>✦ ' + esc(t('pass.' + k)) + '</li>'; }).join('') +
      '</ul></div>' +
      '</div>';

    h += '<h2 class="sec-title">' + esc(t('pass.heading')) + '</h2>' +
      '<div class="pass-offer"><b>' + esc(t('pass.introBanner')) + '</b></div>' +
      '<div class="plan-list">' + APP.products.map(planCard).join('') + '</div>' +
      '<div class="pass-disclosure" id="passDisclosure" role="note">' +
        '<b>ⓘ ' + esc(t('pass.discTitle')) + '</b>' +
        '<ul>' +
          '<li>' + esc(t('pass.discOneTime')) + '</li>' +
          '<li>' + esc(t('pass.discMonthly')) + '</li>' +
          '<li>' + esc(t('pass.discManage')) + '</li>' +
          '<li>' + esc(t('pass.discRestore')) + '</li>' +
          '<li>' + esc(t('pass.discLocal')) + '</li>' +
          '<li>' + esc(t('pass.discCommunity')) + '</li>' +
          '<li>' + esc(t('pass.discAi')) + '</li>' +
        '</ul>' +
      '</div>' +
      '<button type="button" class="btn ghost restore-btn" data-act="restore">↻ ' + esc(t('pass.restore')) + '</button>' +
      '<p class="secure-note">🔒 ' + esc(t('pass.secure')) + '</p>';

    if (!isProdBuild()) {
      h += '<div class="test-row">' +
        '<div class="tr-txt"><b>🧪 ' + esc(t('pass.testToggle')) + '</b><span>' + esc(t('pass.testDesc')) + '</span></div>' +
        '<button type="button" class="switch' + (test ? ' on' : '') + '" role="switch" aria-checked="' + (test ? 'true' : 'false') + '" aria-label="' + esc(t('pass.testToggle')) + '" data-act="toggleTest"><span></span></button>' +
        '</div>' +
        (test ? '<p class="test-on">' + esc(t('pass.testOn')) + '</p>' : '');
    }

    h += '<h2 class="sec-title">✈️ ' + esc(t('pass.affiliateTitle')) + '</h2>' +
      '<div class="aff-card">' +
      '<div class="aff-head"><b>' + esc(t('pass.affiliateTitle')) + '</b><span>' + esc(t('pass.affiliateSub')) + '</span></div>' +
      '<div class="d-aff">' +
        '<button type="button" class="aff-btn" data-act="affiliate" data-p="klook"><b>Klook</b><span>' + esc(t('pass.affiliateKlook')) + '</span></button>' +
        '<button type="button" class="aff-btn" data-act="affiliate" data-p="kkday"><b>KKday</b><span>' + esc(t('pass.affiliateKkday')) + '</span></button>' +
        '<button type="button" class="aff-btn" data-act="affiliate" data-p="kride"><b>k.ride</b><span>' + esc(t('pass.affiliateKride')) + '</span></button>' +
      '</div>' +
      '<p class="aff-note">' + esc(t('pass.affiliateNote')) + '</p>' +
      '</div>';

    h += '</section>';
    return h;
  }

  function infoCard(icon, titleKey, bodyKey, accent) {
    return '<div class="info-card"' + (accent ? ' style="--acc:' + accent + '"' : '') + '>' +
      '<div class="ic-head"><span class="ic-ico" aria-hidden="true">' + icon + '</span><h3>' + esc(t(titleKey)) + '</h3></div>' +
      '<p>' + esc(t(bodyKey)) + '</p></div>';
  }

  function viewGuide() {
    var h = '<section class="view view-guide" id="view-guide">' +
      '<div class="view-head"><div class="view-kicker">TRANSIT &amp; ESSENTIALS</div><h1 class="view-title">' + esc(t('tr.heading')) + '</h1><p class="view-sub">' + esc(t('tr.sub')) + '</p></div>' +
      '<div class="tr-block">';
    TRANSIT_BLOCKS.forEach(function (k) { h += infoCard(BLOCK_ICON[k], 'tr.' + k + '.t', 'tr.' + k + '.b'); });
    h += '</div>';

    h += '<h2 class="sec-title">🚉 ' + esc(t('tr.city.t')) + '</h2><div class="tr-block">';
    CITY_TRANSIT.forEach(function (k) { h += infoCard(BLOCK_ICON[k], 'tr.' + k + '.t', 'tr.' + k + '.b'); });
    h += '</div>';

    h += '<h2 class="sec-title">🧳 ' + esc(t('tr.ess.t')) + '</h2><div class="tr-block">';
    ESS_BLOCKS.forEach(function (k) {
      h += infoCard(BLOCK_ICON[k], 'tr.' + k + '.t', 'tr.' + k + '.b');
    });
    h += '</div>';
    h += '<h2 class="sec-title">🆘 ' + esc(t('tr.kit.t')) + '</h2><div class="tr-block">';
    ['k3', 'k4', 'k5'].forEach(function (k) {
      h += infoCard(BLOCK_ICON[k], 'tr.' + k + '.t', 'tr.' + k + '.b');
    });
    h += '</div>';

    h += '<h2 class="sec-title">📖 ' + esc(t('ag.t')) + '</h2><div class="guide-list">';
    ['s1', 's2', 's3', 's4'].forEach(function (s, i) {
      h += '<div class="guide-step"><span class="gs-num">' + (i + 1) + '</span><div class="gs-txt"><b>' + esc(t('ag.' + s + '.t')) + '</b><span>' + esc(t('ag.' + s + '.d')) + '</span></div></div>';
    });
    h += '</div><p class="fine-note">' + esc(t('ag.tip')) + '</p>';

    h += '<h2 class="sec-title">💬 FAQ</h2><div class="faq-list">';
    for (var i = 1; i <= 6; i++) {
      h += '<details class="faq-item"><summary>' + esc(t('faq.q' + i)) + '</summary><p>' + esc(t('faq.a' + i)) + '</p></details>';
    }
    h += '</div>';

    h += '<h2 class="sec-title">💾 ' + esc(t('data.t')) + '</h2><div class="list-card">' +
      '<button type="button" class="list-row" data-act="backup"><span class="lr-ico">⬇️</span><span class="lr-txt"><span class="lr-t">' + esc(t('data.backup')) + '</span><span class="lr-s">' + esc(t('data.backupDesc')) + '</span></span><span class="lr-chev">›</span></button>' +
      '<button type="button" class="list-row" data-act="restorePick"><span class="lr-ico">⬆️</span><span class="lr-txt"><span class="lr-t">' + esc(t('data.restore')) + '</span><span class="lr-s">' + esc(t('data.restoreDesc')) + '</span></span><span class="lr-chev">›</span></button>' +
      '<input type="file" id="restoreFile" accept="application/json,.json" hidden>' +
      '<button type="button" class="list-row danger" data-act="clearAll"><span class="lr-ico">🗑️</span><span class="lr-txt"><span class="lr-t">' + esc(t('data.clearAll')) + '</span></span><span class="lr-chev">›</span></button>' +
      '</div>' +
      '<p class="fine-note">' + esc(t('data.note')) + '</p>' +
      '<div class="about">K-Local Pass · v1.4.0 · 10 languages · offline<br>' + esc(t('about.mapCredit')) + '</div>' +
    '</section>';
    return h;
  }


  /* ---------------- v1.4 travel events & official benefits (verified 2027-01-01) ----------------
     Every entry below was checked against an official tourism / government page on 2027-01-01
     (KST). Dates and prices change — each card links to the official page and carries the
     "2027.01 기준 · 방문 전 공식 페이지에서 일정·요금 확인" notice. No estimated dates. */
  var EVENT_REGIONS = ['all', 'seoul', 'busan', 'jeju', 'gyeongju', 'jeonju', 'gangwon'];
  var TRAVEL_EVENTS = [
    { id: 'kgs2027', region: 'all', kind: 'benefit', dates: '2026.12.23–2027.02.13',
      title: { ko: '2027 코리아그랜드세일', en: 'Korea Grand Sale 2027' },
      desc: { ko: '외국인 관광객 대상 쇼핑·관광 축제. 항공 최대 97%·숙박 최대 34% 할인, 백화점·면세점·올리브영 등 할인·사은품. 웰컴센터: 서울 명동(눈스퀘어 1층) · 부산 남포역 7번 출구(광복로), 11:00~20:00 / 12:00~20:00. 투어 웰컴센터: 명동·신촌·서면·대전·전주·화천·경주(~2027.01.24).',
      en: 'Shopping & tourism festival for international visitors: flights up to 97% off, hotels up to 34% off, department store / duty-free perks. Welcome Centers: Myeongdong Seoul & Nampo Stn Exit 7 Busan; Welcome Center on Tour: Myeongdong, Sinchon, Seomyeon, Daejeon, Jeonju, Hwacheon, Gyeongju (until 2027-01-24).' },
      org: { ko: '문화체육관광부 · 한국방문의해위원회', en: 'MCST · Visit Korea Committee' }, url: 'https://www.koreagrandsale.co.kr/' },
    { id: 'culture-day', region: 'all', kind: 'benefit', dates: { ko: '매주 수요일 (상시)', en: 'Every Wednesday (year-round)' },
      title: { ko: '문화가 있는 날 — 매주 수요일', en: 'Culture Day — every Wednesday' },
      desc: { ko: '2026.04.01부터 매주 수요일로 확대. 전국 2,000여 개 공연장·미술관·도서관·박물관·영화관·체육시설에서 관람료 할인·무료개방·연장개방, 도서 두 배로 대출. 영화는 매월 2·4째 수요일 17~21시 할인(특별관 제외).',
      en: 'Expanded to every Wednesday from 2026-04-01: discounts, free or extended opening and double book loans at 2,000+ venues nationwide (theatres, museums, libraries, cinemas, sports centres).' },
      org: { ko: '문화체육관광부 · 지역문화진흥원', en: 'MCST · Regional Culture Agency' }, url: 'https://culture.go.kr/local/wday/cltrDay.do' },
    { id: 'seoul-winterfest', region: 'seoul', kind: 'event', dates: '2026.12.11–2027.01.31',
      title: { ko: '2026 서울윈터페스티벌', en: '2026 Seoul Winter Festa' },
      desc: { ko: '서울라이트 광화문(광화문광장, ~01.10) · 광화문 마켓(~01.10) · 서울빛초롱축제(청계천, ~01.31) · 서울광장 스케이트장(~02.09) · 서울라이트 DDP(~01.31). 주제 "판타지아 서울".',
      en: 'Seoul Light GwanghwaM(~01.10), Gwanghwamun Market(~01.10), Seoul Lantern Festival at Cheonggyecheon(~01.31), Seoul Plaza Ice Rink(~02.09) and Seoul Light DDP(~01.31).' },
      org: { ko: '서울특별시', en: 'Seoul Metropolitan Government' }, url: 'https://www.winterfestival.co.kr' },
    { id: 'seoul-kids-mammoth', region: 'seoul', kind: 'event', dates: '2026.11.17–2027.03.07',
      title: { ko: '서울백제어린이박물관 《DIMA: 아기 매머드 디마와 함께하는 빙하기 탐험》', en: 'Seoul Baekje Children\'s Museum — DIMA Ice Age Adventure' },
      desc: { ko: '아기 매머드 디마와 함께 빙하기의 자연과 생명을 탐험하는 어린이 특별전. 관람 전 홈페이지에서 예약·운영시간을 확인하세요.',
      en: 'Family exhibition exploring the Ice Age with baby mammoth Dima — check opening hours and reservation on the official page before visiting.' },
      org: { ko: '서울백제어린이박물관', en: 'Seoul Baekje Children\'s Museum' }, url: 'https://kids.seoul.go.kr/article/articleView.do?p_articleSn=804990' },
    { id: 'busan-polarbear', region: 'busan', kind: 'event', dates: '2027.01.16–2027.01.17',
      title: { ko: '제40회 해운대 북극곰축제', en: '40th Haeundae Polar Bear Festival' },
      desc: { ko: '해운대해수욕장. 01.16 전야·마켓행사, 01.17 본행사 및 1km 동행수영(08:00~10:00). 참가 신청은 공식 이벤트 페이지에서.',
      en: 'Haeundae Beach. Eve & market on 01-16; main event and 1 km swim on 01-17 (08:00–10:00). Register on the official event page.' },
      org: { ko: '부산일보 · 해운대구 · 부산광역시', en: 'Busan Ilbo · Haeundae-gu' }, url: 'https://www.visitbusan.net/schedule/view.do?boardId=BBS_0000009&dataSid=6534&menuCd=DOM_000000204012000000' },
    { id: 'busan-lights', region: 'busan', kind: 'event', dates: '2026.11.28–2027.01.10',
      title: { ko: '제13회 해운대빛축제', en: '13th Haeundae Light Festival' },
      desc: { ko: '해운대해수욕장·해운대광장 일원, 매일 18:00~23:00, 입장 무료. 같은 달 부산 빛 축제: 온천천 빛 축제(~02.10), 서면 빛 축제(~02.14), 광복로 겨울빛 트리축제(~01.31).',
      en: 'Haeundae Beach and square, 18:00–23:00 daily, free entry. Also in Busan: Oncheoncheon Light Festival(~02.10), Seomyeon Light Festival(~02.14), Gwangbok-ro Winter Tree Festival(~01.31).' },
      org: { ko: '해운대구 · 부산광역시', en: 'Haeundae-gu · Busan' }, url: 'https://visitbusan.net/schedule/list.do?boardId=BBS_0000009' },
    { id: 'jeju-seongsan', region: 'jeju', kind: 'event', dates: '2026.12.31–2027.01.01',
      title: { ko: '제34회 성산일출축제', en: '34th Seongsan Sunrise Festival' },
      desc: { ko: '세계자연유산 성산일출봉 일원. 전야제·카운트다운·불꽃놀이·새해 첫 해맞이. 현장 체험은 재료 소진 시 종료.',
      en: 'Seongsan Ilchulbong. Eve stage, countdown, fireworks and New Year sunrise. On-site activities end when supplies run out.' },
      org: { ko: '제주특별자치도 · 성산일출축제위원회', en: 'Jeju Province' }, url: 'https://www.visitjeju.net/kr/festival/view?contentsid=CNTS_300000000015478' },
    { id: 'jeju-penguin', region: 'jeju', kind: 'event', dates: '2027.01.01 09:30–13:30',
      title: { ko: '제28회 서귀포 겨울바다 국제펭귄수영대회', en: '28th Seogwipo Winter Sea Penguin Swim' },
      desc: { ko: '중문색달해수욕장. 입수 사전접수 500명(선착순, 2026.11.02~12.10) 마감 시 현장접수 가능. 관람객은 상설 프로그램·공연을 무료로 즐길 수 있어요.',
      en: 'Jungmun Saekdal Beach. 500 pre-registered swimmers; on-site entry if places remain. Spectators can enjoy free side programmes and performances.' },
      org: { ko: '서귀포시 · 서귀포시관광협의회', en: 'Seogwipo City' }, url: 'https://www.visitjeju.net/kr/festival/view?contentsid=CNTS_300000000015302' },
    { id: 'gyeongju-cats', region: 'gyeongju', kind: 'event', dates: '2027.01.15–2027.01.17',
      title: { ko: '한국수력원자력 프리미어 <뮤지컬 캣츠> 내한공연', en: 'Musical CATS — Gyeongju premiere' },
      desc: { ko: '경주예술의전당 화랑홀. 일정·잔여석·요금은 경주문화관광 공식 페이지에서 확인하세요.',
      en: 'Gyeongju Arts Center Hwarang Hall. Check dates, seats and prices on the official Gyeongju culture & tourism page.' },
      org: { ko: '경주예술의전당', en: 'Gyeongju Arts Center' }, url: 'https://www.gyeongju.go.kr/tour/page.do?code_uid=300&listType=list&mnu_uid=4609&pageNo=&sortKwd=&srchKwd=' },
    { id: 'gyeongju-lawon', region: 'gyeongju', kind: 'benefit', dates: '2027.01.02–2027.03.31',
      title: { ko: '경주 라원 개관 1주년 이용료 할인 프로모션', en: 'Gyeongju Lawon 1st-anniversary rate discount' },
      desc: { ko: '개관 1주년을 앞두고 이용료 할인 프로모션 진행(경주문화관광 "1월 경주, 시작의 풍경" 안내). 관람시간 09:30~19:00, 월요일·1월 1일 휴관. 요금·예약은 공식 페이지 확인.',
      en: 'Anniversary discount on admission (Gyeongju culture & tourism January guide). 09:30–19:00; closed Mondays and Jan 1. Check rates on the official page.' },
      org: { ko: '경주시 · 경주문화관광', en: 'Gyeongju City' }, url: 'https://gyeongju.go.kr/tour/page.do?mnu_uid=4940' },
    { id: 'jeonju-musicals', region: 'jeonju', kind: 'event', dates: '2026.11.21–2027.01.31',
      title: { ko: '전주 가족·어린이 공연 (피노키오 · 뮤지컬 빨래 · 미녀와야수)', en: 'Jeonju family shows — Pinocchio, Laundry, Beauty and the Beast' },
      desc: { ko: '어린이 명작 뮤지컬 「피노키오」(문화공간이룸, ~01.03) · 뮤지컬 <빨래>(전북대 삼성문화회관, 01.09~10) · 가족뮤지컬 「미녀와야수」(덕진예술회관, 01.31). 전북문화포털 문화관광달력에서 일정·예매 확인.',
      en: 'Children\'s musical Pinocchio(at Culture Space Iroom, to 01-03), musical Laundry (01-09~10), family musical Beauty and the Beast (01-31). See the Jeonbuk culture calendar for times and tickets.' },
      org: { ko: '전북문화관광재단 · 전주시', en: 'Jeonbuk Culture & Tourism Foundation' }, url: 'https://www.jbct.or.kr/portal/site/menu/MENU_000000000000374' },
    { id: 'jeonju-museum', region: 'jeonju', kind: 'event', dates: '2027.01',
      title: { ko: '국립전주박물관 1월 전시·교육 프로그램', en: 'Jeonju National Museum — January programmes' },
      desc: { ko: '국립전주박물관의 2027년 1월 전시·교육 소식. 상설전시 무료, 프로그램별 사전 신청 여부는 공식 소식지에서 확인하세요.',
      en: 'January 2027 exhibitions and education programmes at Jeonju National Museum. Permanent exhibitions are free; check each programme for registration.' },
      org: { ko: '국립전주박물관', en: 'Jeonju National Museum' }, url: 'https://jeonju.museum.go.kr/board.es?act=view&bid=0003&list_no=9018&mid=a10105030000' },
    { id: 'gangwon-hwacheon', region: 'gangwon', kind: 'event', dates: '2027.01.09–2027.01.31',
      title: { ko: '얼음나라화천 산천어축제', en: 'Hwacheon Sancheoneo Ice Festival' },
      desc: { ko: '강원 화천군 화천천 일원. 얼음낚시·맨손잡기·눈얼음 체험. 유료(홈페이지 참고). 강릉에서는 정미년 해맞이·주문진 도깨비 불꽃축제(12.31~01.01)와 강릉크리스마스겨울축제(~01.09)가 열려요.',
      en: 'Hwacheon-cheon, Gangwon. Ice fishing, bare-hand catching and snow/ice activities (paid; see website). In Gangneung: New Year sunrise events (12-31~01-01) and Gangneung Christmas Winter Festival (to 01-09).' },
      org: { ko: '화천군 · 한국관광공사', en: 'Hwacheon County · KTO' }, url: 'https://m.visitkorea.or.kr/kfes/list/wntyFstvlList.do' }
  ];

  function evField(obj, key) {
    var v = obj && obj[key];
    if (v && typeof v === 'object') return v[I18N.lang] || v.en || v.ko || '';
    return v || '';
  }

  function viewEvents() {
    var reg = EVENT_REGIONS.indexOf(ui.eventRegion) >= 0 ? ui.eventRegion : 'all';
    var list = TRAVEL_EVENTS.filter(function (e) { return reg === 'all' || e.region === reg; });
    var h = '<section class="view view-events" id="view-events">' +
      '<div class="view-head"><div class="view-kicker">FESTIVALS &amp; BENEFITS</div><h1 class="view-title">🎫 ' + esc(t('ev.title')) + '</h1><p class="view-sub">' + esc(t('ev.sub')) + '</p></div>' +
      '<div class="ev-notice" role="note"><b>ⓘ</b> ' + esc(t('ev.notice')) + '</div>' +
      '<div class="chip-row ev-regions" role="tablist">';
    EVENT_REGIONS.forEach(function (r) {
      var nm = r === 'all' ? t('city.all') : (r === 'gangwon' ? provName('gangwon') : cityName(r));
      h += '<button type="button" class="chip ev-region' + (r === reg ? ' active' : '') + '" role="tab" aria-selected="' + (r === reg) + '" data-act="eventRegion" data-reg="' + r + '">' + esc(nm) + '</button>';
    });
    h += '</div><div class="ev-list" id="eventList">';
    if (!list.length) {
      h += '<div class="empty-card">' + esc(t('ev.empty')) + '</div>';
    } else {
      list.forEach(function (e) {
        var badge = e.kind === 'benefit' ? t('ev.kindBenefit') : t('ev.kindEvent');
        h += '<article class="ev-card ' + e.kind + '" data-event="' + e.id + '">' +
          '<div class="ev-top"><span class="ev-kind ' + e.kind + '">' + esc(badge) + '</span><span class="ev-dates">' + esc(evField(e, 'dates')) + '</span></div>' +
          '<h3 class="ev-title">' + esc(evField(e, 'title')) + '</h3>' +
          '<p class="ev-desc">' + esc(evField(e, 'desc')) + '</p>' +
          '<div class="ev-foot"><span class="ev-org">' + esc(evField(e, 'org')) + '</span>' +
          '<a class="ev-link" href="' + esc(e.url) + '" target="_blank" rel="noopener noreferrer">' + esc(t('ev.official')) + ' ↗</a></div>' +
          '</article>';
      });
    }
    h += '</div><p class="fine-note">' + esc(t('ev.footNote')) + '</p></section>';
    return h;
  }

  /* ---------------- actions ---------------- */
  function setTab(tab) {
    ui.tab = tab;
    render();
  }

  function doBuy(productId) {
    if (ui.buying) return;
    var p = productById(productId);
    if (!p) return;
    ui.buying = productId;
    render({ keepScroll: true });
    Billing.purchase(productId).then(function (res) {
      ui.buying = null;
      if (res && res.ok) {
        activatePass(productId, res.source, res);
        toast(t('pass.success'));
        render({ keepScroll: true });
      } else if (res && res.pending) {
        render({ keepScroll: true });
        toast(t('pass.pending'));
      } else {
        render({ keepScroll: true });
        if (res && res.reason === 'unavailable') openUnavailableSheet();
        else if (res && res.reason === 'canceled') toast(t('pass.canceled'));
        else if (res && res.reason === 'offer_not_found') toast(t('pass.offerMissing'));
        else toast(t('pass.unavailable'));
      }
    });
  }

  function doRestore() {
    Billing.restore().then(function (res) {
      if (res && res.ok && res.owned && res.productIds && res.productIds.length) {
        activatePass(res.productIds[0], res.source, res);
        toast(t('pass.restored'));
        render({ keepScroll: true });
      } else if (res && res.pending) {
        toast(t('pass.pending'));
      } else if (res && res.reason === 'unavailable') {
        openUnavailableSheet();
      } else {
        toast(t('pass.none'));
      }
    });
  }

  function submitTip() {
    var ta = document.getElementById('tipText');
    var nm = document.getElementById('tipName');
    var text = ta ? String(ta.value || '').trim() : '';
    if (!text) { toast(t('tips.needText')); if (ta) ta.focus(); return; }
    var author = (nm && String(nm.value || '').trim()) || t('tips.you');
    state.tips.push({ id: uid(), city: ui.formCity, text: text, author: author, lang: I18N.lang, status: ui.formStatus, ts: Date.now() });
    /* QuotaExceeded: roll the tip back, keep the form open and say so — never toast "posted" when it was not saved. */
    if (!save()) {
      state.tips.pop();
      toast(t('data.saveFailed'));
      return;
    }
    ui.tipOpen = false;
    toast(t('tips.saved'));
    render({ keepScroll: true });
  }

  function download(name, text) {
    try {
      var blob = new Blob([text], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = name;
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 400);
    } catch (e) {}
  }

  function doBackup() {
    /* pass is left out of the backup file: a backup holds user data only */
    var safe = {};
    Object.keys(state).forEach(function (k) { if (k !== 'pass') safe[k] = state[k]; });
    var payload = { app: 'klocalpass', version: 2, exportedAt: new Date().toISOString(), state: safe };
    var d = new Date();
    function p(n) { return (n < 10 ? '0' : '') + n; }
    var name = 'klocal-pass-backup-' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '.json';
    download(name, JSON.stringify(payload, null, 2));
    toast(t('data.backupDone'));
  }

  function handleRestoreFile(file) {
    if (!file) return;
    var fr = new FileReader();
    fr.onload = function () {
      try {
        var data = JSON.parse(String(fr.result || ''));
        var s = data && (data.state || data);
        if (!s || typeof s !== 'object' || !Array.isArray(s.tips)) throw new Error('bad');
        /* whitelist-only restore: a fresh state gets ONLY pure user data from the file.
           s.pass / billingTest / isPro / admin / playManaged / subscription are never read —
           the device's existing pass stays untouched and passes come only from purchase. */
        var next = defaultState();
        next.pass = state.pass;
        next.tips = cleanTips(s.tips);
        next.meta = cleanMeta(s.meta);
        next.friends = cleanFriends(s.friends);
        next.myRatings = cleanRatings(s.myRatings);
        if (s.prefs && typeof s.prefs === 'object') {
          var sp = s.prefs;
          if (sp.city && (sp.city === 'all' || CITIES.some(function (c) { return c.id === sp.city; }))) next.prefs.city = sp.city;
          if (sp.theme && THEMES.indexOf(sp.theme) >= 0) next.prefs.theme = sp.theme;
          if (sp.autoTranslate === false) next.prefs.autoTranslate = false;
          next.prefs.interests = cleanInterests(sp.interests);
          if (sp.interestsOnboarded === true) next.prefs.interestsOnboarded = true;
          if (sp.prov !== undefined) { next.prefs.prov = sp.prov; next.prefs.sub = sp.sub !== undefined ? sp.sub : 'all'; }
          else { var rfr = regionFromCity(next.prefs.city); next.prefs.prov = rfr.prov; next.prefs.sub = rfr.sub; }
        }
        state = next;
        normalizeRegionPrefs(state.prefs, false);
        syncCityFromRegion();
        ui.formCity = state.prefs.city;
        toast(t(save() ? 'data.restored' : 'data.saveFailed'));
        render({ keepScroll: true });
      } catch (e) {
        toast(t('data.importError'));
      }
    };
    fr.onerror = function () { toast(t('data.importError')); };
    fr.readAsText(file);
  }

  /* ---------------- render ---------------- */
  function render(opts) {
    opts = opts || {};
    var main = document.getElementById('main');
    if (!main) return;
    var y = opts.keepScroll ? window.scrollY : 0;
    var v;
    if (ui.tab === 'card') v = viewCard();
    else if (ui.tab === 'tips') v = viewTips();
    else if (ui.tab === 'pass') v = viewPass();
    else if (ui.tab === 'guide') v = viewGuide();
    else if (ui.tab === 'events') v = viewEvents();
    else v = viewHome();
    /* free-tier-only JJUDRO LABS house banner (auto-hidden once a pass is active) */
    main.innerHTML = v + (window.HouseAd ? HouseAd.html({ free: !passActive(), lang: I18N.lang }) : '');
    document.querySelectorAll('.nav-item').forEach(function (b) {
      var on = b.getAttribute('data-tab') === ui.tab;
      b.classList.toggle('active', on);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    var pill = document.getElementById('passPill');
    if (pill) {
      if (passActive()) {
        pill.hidden = false;
        pill.textContent = state.pass.playManaged ? '✓ ' + t('pass.active') : '✓ ' + t('pass.left', { n: passLeftDays() });
      }
      else { pill.hidden = true; pill.textContent = ''; }
    }
    window.scrollTo(0, y);
  }

  /* ---------------- events ---------------- */
  function onClick(e) {
    var nav = e.target.closest('.nav-item');
    if (nav) { setTab(nav.getAttribute('data-tab')); return; }
    var btn = e.target.closest('[data-act]');
    if (!btn) return;
    var act = btn.getAttribute('data-act');
    switch (act) {
      case 'openLang': openLanguageSheet(); break;
      case 'homeMode': ui.homeMode = btn.getAttribute('data-mode') === 'rank' ? 'rank' : 'explore'; render(); break;
      case 'rankCat': ui.rankCat = btn.getAttribute('data-cat') || 'all'; render({ keepScroll: true }); break;
      case 'eventRegion': ui.eventRegion = btn.getAttribute('data-reg') || 'all'; render({ keepScroll: true }); break;
      case 'openInterests': openInterestsSheet(false); break;
      case 'openInterestsOnboard': openInterestsSheet(true); break;
      case 'intToggle': {
        var ik = btn.getAttribute('data-k');
        var ix = tmpInterests.indexOf(ik);
        if (ix >= 0) tmpInterests.splice(ix, 1); else if (INTEREST_KEYS.indexOf(ik) >= 0) tmpInterests.push(ik);
        syncInterestSheet();
        break;
      }
      case 'intClear': tmpInterests = []; syncInterestSheet(); break;
      case 'intSave':
        state.prefs.interests = cleanInterests(tmpInterests);
        state.prefs.interestsOnboarded = true;
        var okInt = save(); closeSheet(); ui.homeMode = 'explore';
        toast(t(okInt ? 'int.savedToast' : 'data.saveFailed')); render();
        break;
      case 'intSkip':
        state.prefs.interestsOnboarded = true; save(); closeSheet(); render({ keepScroll: true });
        break;
      case 'rateStar': {
        var rid = btn.getAttribute('data-id');
        var rn = parseInt(btn.getAttribute('data-n'), 10);
        if (!ITEM_BY_ID[rid] || !(rn >= 1 && rn <= 5)) break;
        state.myRatings[rid] = rn; save();
        openItem(rid, true);
        toast(t('rate.thanks'));
        break;
      }
      case 'setProv': {
        var pk = btn.getAttribute('data-prov') || 'all';
        if (pk !== 'all' && PROV_BY_K[pk]) {
          state.prefs.prov = pk;
          var sk0 = btn.getAttribute('data-sub');
          state.prefs.sub = (sk0 && SUB_BY_K[sk0] && SUB_BY_K[sk0].prov === pk) ? sk0 : 'all';
        } else {
          state.prefs.prov = 'all'; state.prefs.sub = 'all';
        }
        syncCityFromRegion(); ui.formCity = state.prefs.city; save(); render(); afterRegionChange(); break;
      }
      case 'setSub': {
        var sk = btn.getAttribute('data-sub') || 'all';
        if (sk !== 'all' && !(SUB_BY_K[sk] && SUB_BY_K[sk].prov === state.prefs.prov)) sk = 'all';
        state.prefs.sub = sk;
        syncCityFromRegion(); ui.formCity = state.prefs.city; save(); render(); afterRegionChange(); break;
      }
      case 'setCity': {
        var cty = btn.getAttribute('data-city');
        var rf = regionFromCity(cty);
        state.prefs.prov = rf.prov; state.prefs.sub = rf.sub;
        syncCityFromRegion(); ui.formCity = state.prefs.city; save(); render(); afterRegionChange(); break;
      }
      case 'mapRegion': {
        var rgk = btn.getAttribute('data-prov');
        if (rgk && PROV_BY_K[rgk]) { state.prefs.prov = rgk; state.prefs.sub = 'all'; syncCityFromRegion(); ui.formCity = state.prefs.city; save(); render(); afterRegionChange(); }
        break;
      }
      case 'setTheme':
        state.prefs.theme = btn.getAttribute('data-theme'); save(); render(); break;
      case 'openItem': openItem(btn.getAttribute('data-id')); break;
      case 'lockedItem':
        toast(t('toast.locked')); setTab('pass'); break;
      case 'goPass': setTab('pass'); break;
      case 'openCard': openCardFull(btn.getAttribute('data-id')); break;
      case 'lockedCard':
        toast(t('toast.locked')); setTab('pass'); break;
      case 'closeCard': removeFullCard(); break;
      case 'copyCard': {
        var cid = btn.getAttribute('data-id');
        copyText(t('cd.' + cid + '.k')).then(function () { toast(t('c.copied')); });
        break;
      }
      case 'copyDest': {
        var did = btn.getAttribute('data-id');
        copyText(taxiPhrase(did)).then(function () { toast(t('c.copied')); });
        break;
      }
      case 'showTaxi': openDestCard(btn.getAttribute('data-id')); break;
      case 'copyKo': {
        var kid = btn.getAttribute('data-id');
        copyText(koCopyKit(kid)).then(function () { toast(t('c.copied')); });
        break;
      }
      case 'taxiMode': openTaxiMode(btn.getAttribute('data-id')); break;
      case 'showHub': openDestHub(btn.getAttribute('data-city')); break;
      case 'copyHub': {
        var hc = btn.getAttribute('data-city');
        var hn = koT('hub.' + hc);
        copyText('택시: ' + hn + roParticle(hn) + ' 가 주세요').then(function () { toast(t('c.copied')); });
        break;
      }
      case 'affiliate': toast(t('pass.affiliateSoon')); break;
      case 'toggleComposer':
        ui.tipOpen = !ui.tipOpen; render({ keepScroll: true });
        if (ui.tipOpen) { var tt = document.getElementById('tipText'); if (tt) tt.focus(); }
        break;
      case 'setFormCity': ui.formCity = btn.getAttribute('data-city'); render({ keepScroll: true }); break;
      case 'submitTip': submitTip(); break;
      case 'tipFilter': ui.tipFilter = btn.getAttribute('data-v'); render({ keepScroll: true }); break;
      case 'langFilter': ui.langFilter = btn.getAttribute('data-v'); render({ keepScroll: true }); break;
      case 'bookOnly': ui.bookOnly = !ui.bookOnly; render({ keepScroll: true }); break;
      case 'friendsOnly': ui.friendsOnly = !ui.friendsOnly; render({ keepScroll: true }); break;
      case 'friendsManage': openFriendsSheet(); break;
      case 'setFormStatus': ui.formStatus = btn.getAttribute('data-v'); render({ keepScroll: true }); break;
      case 'toggleTranslate':
        state.prefs.autoTranslate = !(state.prefs.autoTranslate !== false);
        save(); render({ keepScroll: true }); break;
      case 'loungeMatch':
        ui.tipFilter = state.prefs.city; ui.langFilter = I18N.lang; ui.bookOnly = false; ui.friendsOnly = false;
        render({ keepScroll: true }); break;
      case 'lounge':
        ui.tipFilter = btn.getAttribute('data-city'); ui.langFilter = btn.getAttribute('data-lang'); ui.bookOnly = false; ui.friendsOnly = false;
        render({ keepScroll: true }); break;
      case 'toggleFriend': {
        var fid = btn.getAttribute('data-id');
        var inSheet = !!document.getElementById('sheetBackdrop');
        var idx = state.friends.indexOf(fid);
        if (idx >= 0) { state.friends.splice(idx, 1); toast(t('comm.friendRemovedToast')); }
        else { state.friends.push(fid); toast(t('comm.friendAddedToast')); }
        save(); render({ keepScroll: true });
        if (inSheet) openFriendsSheet();
        break;
      }
      case 'reactHelp': {
        var hId = btn.getAttribute('data-id'); var mh = metaOf(hId);
        mh.help = !mh.help; save(); render({ keepScroll: true }); break;
      }
      case 'reactMe': {
        var mId = btn.getAttribute('data-id'); var mm = metaOf(mId);
        mm.me = !mm.me; save(); render({ keepScroll: true }); break;
      }
      case 'reactSave': {
        var sId = btn.getAttribute('data-id'); var ms = metaOf(sId);
        ms.saved = !ms.saved; ms.bookmarked = ms.saved; save();
        toast(ms.saved ? t('toast.bookmarked') : t('toast.unbookmarked'));
        render({ keepScroll: true }); break;
      }
      case 'delTip': {
        var delId = btn.getAttribute('data-id');
        confirmSheet({
          title: t('c.delete'), message: t('tips.deleteConfirm'), danger: true, confirmLabel: t('c.delete'),
          onConfirm: function () {
            state.tips = state.tips.filter(function (x) { return x.id !== delId; });
            toast(t(save() ? 'c.deleted' : 'data.saveFailed')); render({ keepScroll: true });
          }
        });
        break;
      }
      case 'buy': doBuy(btn.getAttribute('data-plan')); break;
      case 'restore': doRestore(); break;
      case 'toggleTest': if (isProdBuild()) break; Billing.setTestMode(!Billing.isTestMode()); render({ keepScroll: true }); break;
      case 'cancelPass':
        state.pass = null; toast(t(save() ? 'pass.cancelled' : 'data.saveFailed')); render({ keepScroll: true }); break;
      case 'managePass': openManageSheet(); break;
      case 'backup': doBackup(); break;
      case 'restorePick': (function () { var f = document.getElementById('restoreFile'); if (f) f.click(); })(); break;
      case 'restoreSample':
        SAMPLE_TIPS.forEach(function (s) { delete state.meta[s.id]; });
        toast(t(save() ? 'data.restoredSample' : 'data.saveFailed')); render({ keepScroll: true }); break;
      case 'clearAll':
        confirmSheet({
          title: t('data.clearAll'), message: t('data.clearAllConfirm'), danger: true, confirmLabel: t('c.delete'),
          onConfirm: function () {
            state = defaultState(); ui.q = ''; ui.tipOpen = false; ui.formCity = 'busan';
            ui.homeMode = 'explore'; ui.rankCat = 'all'; ui.eventRegion = 'all';
            toast(t(save() ? 'data.cleared' : 'data.saveFailed')); render();
          }
        });
        break;
    }
  }

  function onInput(e) {
    var el = e.target;
    if (el && el.id === 'q') {
      ui.q = el.value;
      render({ keepScroll: true });
      var box = document.getElementById('q');
      if (box) { box.focus(); try { box.setSelectionRange(ui.q.length, ui.q.length); } catch (err) {} }
    }
  }

  function onChange(e) {
    var el = e.target;
    if (el && el.id === 'restoreFile') { handleRestoreFile(el.files && el.files[0]); el.value = ''; }
  }

  function onKey(e) {
    if (e.key === 'Escape') { removeFullCard(); closeSheet(); return; }
    if (e.key === 'Enter' || e.key === ' ') {
      var el = e.target;
      if (el && el.tagName && el.tagName.toLowerCase() !== 'button' && el.getAttribute && el.getAttribute('data-act')) {
        e.preventDefault();
        el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      }
    }
  }

  function init() {
    load();
    document.addEventListener('click', onClick);
    document.addEventListener('input', onInput);
    document.addEventListener('change', onChange);
    document.addEventListener('keydown', onKey);
    I18N.listeners.push(function () { removeFullCard(); render({ keepScroll: true }); });
    I18N.setLang(I18N.detect());
    render();
    registerSW();
    /* Billing: preview test flag (stored) → shared bridge; then refresh the Play-managed monthly subscription. */
    if (!isProdBuild() && store.get('billingTest', false) === true && window.PlayBillingBridge) {
      try { window.PlayBillingBridge.setTestMode(true); } catch (e) {}
    }
    Billing.refresh().then(function (res) {
      if (!res) return;
      if (res.owned) {
        if (!passActive() || !state.pass.playManaged) { activatePass(res.productId || 'kpass_monthly', res.source, res); render({ keepScroll: true }); }
      } else if (res.status === 'none' && state.pass && state.pass.playManaged) {
        /* The monthly subscription is no longer active in Google Play — stop showing the pass. */
        state.pass = null; save(); render({ keepScroll: true });
      }
    });
    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a[href*="play.google.com/store/account/subscriptions"]') : null;
      if (a && Billing.isNativeAvailable() && Billing.openManage()) e.preventDefault();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
