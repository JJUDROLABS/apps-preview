/* ============================================================
   CareLog — events-data.js
   Kids' performances, exhibitions & family programmes (공연·이벤트)
   Every item was checked against an official page on 2027-01-01 (KST).
   Text fields carry { ko, en }; other UI languages fall back to en.
   No estimated dates — each card links to the official page and the
   section carries the notice "2027.01 기준 · 예매/방문 전 공식 페이지에서 일정·마감 확인".
   ============================================================ */
(function () {
  'use strict';

  function L(o) { return o; }

  var REGIONS = [
    L({ code: 'all', name: { ko: '전국 · 온라인', en: 'Nationwide · Online' } }),
    L({ code: 'seoul', name: { ko: '서울', en: 'Seoul' } }),
    L({ code: 'busan', name: { ko: '부산', en: 'Busan' } }),
    L({ code: 'jeonju', name: { ko: '전주', en: 'Jeonju' } })
  ];

  var ITEMS = [
    {
      id: 'ev-childmuseum-free', region: 'all', ages: ['baby', 'toddler', 'kids'],
      title: { ko: '국립어린이박물관 — 새 상설전시 「내일의 도시를 만나요」 무료 개막', en: 'National Children\'s Museum — free opening month of new permanent exhibition' },
      when: { ko: '2027.01.02(토)~01.31(일) · 09:30~17:30 (1회차 09:30~13:00 / 2회차 14:00~17:30) · 월요일 휴관', en: 'Jan 2–31, 2027 · 09:30–17:30 (session 1 09:30–13:00 / session 2 14:00–17:30) · closed Mondays' },
      place: { ko: '국립어린이박물관 (세종특별자치시 어울누리로 130)', en: 'National Children\'s Museum, Sejong' },
      cost: { ko: '1월 한 달 무료 (2월부터 통합관람권 개인 2,000원 · 단체 1,000원)', en: 'Free for January (from Feb: integrated ticket ₩2,000 individual · ₩1,000 group)' },
      desc: { ko: '2027년부터 상설·기획전시를 통합관람권 1회 예약으로 모두 관람하고 일일 인원을 1,100명으로 늘렸어요. 1월 2일~31일은 새 상설전시 개막 기념으로 무료 운영. 사전 온라인 예약 필수(예약은 관람일 30일 전 00시부터, 개인 1회 최대 7매). 36개월 미만·성인 보호자 포함 모든 인원 예약 필요, 어린이를 동반하지 않은 관람객은 입장 제한.', en: 'From 2027 one integrated ticket covers both permanent and special exhibitions, with 1,100 visitors a day. Free through January 2–31 to mark the new permanent exhibition. Online reservation is required (opens 30 days ahead at 00:00; up to 7 tickets per booking). Every visitor including under-36-month infants and adults needs a booking.' },
      source: { ko: '국립어린이박물관 공지 (2026.11.20)', en: 'National Children\'s Museum notice' },
      url: 'https://child.nmcik.or.kr/news/notice/j4eWBXUP80GXOaFGBWFfg3b48KpoSTO5tbqfQ3JIzwObv37s',
      extraUrl: 'https://reserve.nmcik.or.kr/'
    },
    {
      id: 'ev-culture-day', region: 'all', ages: ['baby', 'toddler', 'kids'],
      title: { ko: '문화가 있는 날 — 매주 수요일 전국 문화시설 할인·무료개방', en: 'Culture Day — every Wednesday: discounts & free entry nationwide' },
      when: { ko: '매주 수요일 (2026.04.01부터 확대 · 상시)', en: 'Every Wednesday (expanded from 2026-04-01 · year-round)' },
      place: { ko: '전국 2,000여 개 공연장·미술관·도서관·박물관·영화관·체육시설', en: '2,000+ theatres, museums, libraries, cinemas and sports venues nationwide' },
      cost: { ko: '시설별 할인·무료개방·연장개방 (회원가입 없이 이용)', en: 'Per-venue discounts, free or extended opening (no sign-up needed)' },
      desc: { ko: '국·공립 박물관·미술관·궁궐·자연휴양림 무료입장·연장개방, 공연 할인, 도서관 두 배로 대출, 지역 체험 프로그램. 영화는 매월 2·4째 수요일 17~21시 성인 1만 원·청소년 8천 원(특별관 제외). 참여시설과 프로그램은 지역문화통합정보시스템에서 지역별로 검색하세요.', en: 'Free or extended entry at national museums, palaces and forests, performance discounts, double book loans and local family programmes. Cinema: 2nd and 4th Wednesdays 17:00–21:00, ₩10,000 adults / ₩8,000 youth (special screens excluded). Search participating venues by region.' },
      source: { ko: '문화체육관광부 · 지역문화통합정보시스템', en: 'Ministry of Culture, Sports and Tourism' },
      url: 'https://culture.go.kr/local/wday/cltrDay.do'
    },
    {
      id: 'ev-busan-science-outdoor', region: 'busan', ages: ['baby', 'toddler', 'kids'],
      title: { ko: '국립부산과학관 — 야외전시장 새단장 시범운영 (무료)', en: 'National Busan Science Museum — refurbished outdoor exhibit (free)' },
      when: { ko: '2026.12.29(화)~2027.01.31(일) · 09:30~17:30', en: 'Dec 29, 2026 – Jan 31, 2027 · 09:30–17:30' },
      place: { ko: '국립부산과학관 야외전시장 (부산 기장군 기장읍 동부산관광6로 59)', en: 'National Busan Science Museum outdoor plaza, Gijang, Busan' },
      cost: { ko: '무료', en: 'Free' },
      desc: { ko: '사이 포그 그라운드(Sci-Fog Ground)와 사이언스 파크(Science Park)로 새단장한 야외 놀이터. 1월 1일(신정)은 휴무이고 1월 2일~3일 주말은 정상운영해요.', en: 'A new outdoor science playground (Sci-Fog Ground, Science Park). Closed on Jan 1; open the weekend of Jan 2–3.' },
      source: { ko: '국립부산과학관 공지 (2026.12.24)', en: 'National Busan Science Museum' },
      url: 'https://www.sciport.or.kr/kor/CMS/Board/Board.do?board_seq=16728&mCode=MN044&mgr_seq=3&mode=view&page=1'
    },
    {
      id: 'ev-busan-build-up', region: 'busan', ages: ['toddler', 'kids'],
      title: { ko: '국립부산과학관 — 특별기획전 연계 체험 「나의 집을 지어줘!」', en: 'Busan Science Museum — "Build My Home" workshop (special exhibition)' },
      when: { ko: '2027.01.09~02.28 매주 주말 (1월: 9·10·16·17·23·24·30·31일) · 하루 5회차', en: 'Jan 9 – Feb 28, 2027, weekends (Jan 9·10·16·17·23·24·30·31) · 5 sessions a day' },
      place: { ko: '국립부산과학관 1층 중회의실', en: 'National Busan Science Museum, 1F' },
      cost: { ko: '15,000원/팀 · 회차당 15팀 · 만 5세 이상 유아·초등 (성인보호자 1인 동반 필수)', en: '₩15,000 per team · 15 teams per session · ages 5+ with an adult guardian' },
      desc: { ko: '정림건축문화재단 건축학교 교재로 집을 직접 만들어 보는 전시 연계 체험(1회 60분). 네이버 예약으로 신청하며 2026.12.29(화) 오전 10시부터 예약할 수 있어요. 체험 당일부터는 환불이 불가하니 일정을 확인하세요.', en: 'A 60-minute hands-on building workshop linked to the special exhibition. Book through Naver Reservation (opened Dec 29, 2026 10:00). No refunds from the day of the session.' },
      source: { ko: '국립부산과학관 기획전시 안내', en: 'National Busan Science Museum' },
      url: 'https://www.sciport.or.kr/kor/CMS/EventMgr/view.do?event_code=4275&mCode=MN121&sitecode=kor'
    },
    {
      id: 'ev-busan-underground', region: 'busan', ages: ['toddler', 'kids'],
      title: { ko: '국립부산과학관 소기획전 「언더그라운드 락스타」 (무료)', en: 'Busan Science Museum — "Underground Rock Star" mini exhibition (free)' },
      when: { ko: '2026.11.27~2027.04.18', en: 'Nov 27, 2026 – Apr 18, 2027' },
      place: { ko: '국립부산과학관 1층 소전시실', en: 'National Busan Science Museum, 1F small gallery' },
      cost: { ko: '무료 (자율관람 · 관람객 누구나)', en: 'Free (self-guided, all visitors)' },
      desc: { ko: '암석과 광물의 매력을 겨루는 전시. 아이와 함께 돌·광물을 관찰하기 좋아요.', en: 'A playful competition of rocks and minerals — great for curious kids.' },
      source: { ko: '국립부산과학관', en: 'National Busan Science Museum' },
      url: 'https://www.sciport.or.kr/kor/CMS/Board/Board.do?board_seq=16728&mCode=MN044&mgr_seq=3&mode=view&page=1'
    },
    {
      id: 'ev-busan-childcare-haeundae', region: 'busan', ages: ['baby', 'toddler'],
      title: { ko: '해운대구육아종합지원센터 — 1월 부모-자녀 체험 프로그램', en: 'Haeundae Childcare Support Center — January parent-child classes' },
      when: { ko: '통통 아이뜀터(24~25년생) 1.16·23·30(토) 10:20~11:00 · 똘똘 오감놀이터(8~20개월) 1.15·22·29(금) 11:30~12:10', en: 'Tongtong Toddler Gym (born 2024–25) Jan 16·23·30 10:20–11:00 · Sensory Play (8–20 months) Jan 15·22·29 11:30–12:10' },
      place: { ko: '해운대구육아종합지원센터', en: 'Haeundae-gu Childcare Support Center, Busan' },
      cost: { ko: '센터 안내 확인 · 정원 15명', en: 'See center notice · 15 places' },
      desc: { ko: '통통 아이뜀터 신청기간 2027.01.05~01.15, 똘똘 오감놀이터 신청기간 2027.01.05~01.13. 신청·대기 현황은 센터 프로그램 신청 페이지에서 확인하세요.', en: 'Registration: Tongtong Jan 5–15, 2027; Sensory Play Jan 5–13, 2027. Check the center\'s class page for places and waiting list.' },
      source: { ko: '해운대구육아종합지원센터', en: 'Haeundae-gu Childcare Support Center' },
      url: 'https://m.ecohud.or.kr/03/02.php'
    },
    {
      id: 'ev-busan-childcare-center', region: 'busan', ages: ['baby', 'toddler', 'kids'],
      title: { ko: '부산육아종합지원센터 — 2027년 1월 주요행사·부모교육', en: 'Busan Childcare Support Center — January events & parent classes' },
      when: { ko: '2027년 1월 (센터 일정표 확인)', en: 'January 2027 (see center calendar)' },
      place: { ko: '부산육아종합지원센터 (연제구 거제천로 262) 및 구·군 센터', en: 'Busan Childcare Support Center (Yeonje-gu) & district centers' },
      cost: { ko: '프로그램별 상이', en: 'Varies by programme' },
      desc: { ko: '부산시 16개 구·군 육아종합지원센터의 부모-자녀 체험, 부모교육, 장난감 도서관 일정을 확인할 수 있어요. 서구센터(051-255-2400)는 1~2월 프로그램을 유료회원 대상으로 안내하고, 사하구센터는 2026.12.16 14시부터 선착순 신청을 받아요.', en: 'Find parent-child classes, parent education and toy-library schedules across Busan\'s district centers. Some programmes require paid membership or open on a first-come basis.' },
      source: { ko: '부산육아종합지원센터', en: 'Busan Childcare Support Center' },
      url: 'https://busan.childcare.go.kr/ccef/main.jsp'
    },
    {
      id: 'ev-seoul-dima', region: 'seoul', ages: ['toddler', 'kids'],
      title: { ko: '서울백제어린이박물관 《DIMA: 아기 매머드 디마와 함께하는 빙하기 탐험》', en: 'Seoul Baekje Children\'s Museum — DIMA Ice Age Adventure' },
      when: { ko: '2026.11.17~2027.03.07', en: 'Nov 17, 2026 – Mar 7, 2027' },
      place: { ko: '서울백제어린이박물관', en: 'Seoul Baekje Children\'s Museum' },
      cost: { ko: '관람료·예약은 공식 안내 확인', en: 'See official page for tickets & booking' },
      desc: { ko: '아기 매머드 디마와 함께 빙하기의 자연과 생명을 탐험하는 어린이 특별전. 관람 전 홈페이지에서 운영시간·예약을 확인하세요.', en: 'A children\'s special exhibition exploring Ice Age nature with baby mammoth Dima. Check hours and booking before visiting.' },
      source: { ko: '서울시 내친구서울 (2026.12)', en: 'Seoul Metropolitan Government' },
      url: 'https://kids.seoul.go.kr/article/articleView.do?p_articleSn=804990'
    },
    {
      id: 'ev-seoul-eoyak', region: 'seoul', ages: ['toddler', 'kids'],
      title: { ko: '서울시 공공서비스예약 — 1월 어린이·가족 무료 프로그램', en: 'Seoul Public Service Booking — free January family programmes' },
      when: { ko: '2027년 1월 (프로그램별 일정 확인)', en: 'January 2027 (per programme)' },
      place: { ko: '서울기록원·서울갤러리 내친구서울관 등 서울시 시설', en: 'Seoul facilities — Seoul Archives, Seoul Gallery kids\' hall and more' },
      cost: { ko: '무료 (예약 필요)', en: 'Free (booking required)' },
      desc: { ko: '예시: 서울기록원 어린이 기록체험실 「꼬불꼬불 기록 탐험」 1.2~1.31 가족 무료 개별관람, 서울갤러리 내친구서울관 「서울도시계획가, 모여라!」 1.9~1.30 만 5~12세 무료. 그 밖의 1월 무료 어린이 프로그램은 서울시 공공서비스예약에서 지역·날짜로 검색하세요.', en: 'Examples: Seoul Archives kids\' record playroom (Jan 2–31, free, families), Seoul Gallery "Little Urban Planners" (Jan 9–30, ages 5–12, free). Search more free January programmes by district and date.' },
      source: { ko: '서울시 공공서비스예약', en: 'Seoul Public Service Booking (yeyak.seoul.go.kr)' },
      url: 'https://yeyak.seoul.go.kr'
    },
    {
      id: 'ev-seoul-parks', region: 'seoul', ages: ['baby', 'toddler', 'kids'],
      title: { ko: '서울 공원 1월 이용프로그램 (서울숲·월드컵공원 등)', en: 'Seoul parks — January programmes (Seoul Forest, World Cup Park…)' },
      when: { ko: '2027.01.04~01.31 등 공원별 일정', en: 'From Jan 4–31, 2027, per park' },
      place: { ko: '서울숲·월드컵공원 등 동부·서부공원', en: 'Seoul Forest, World Cup Park and other Seoul parks' },
      cost: { ko: '프로그램별 상이 (무료 포함)', en: 'Varies (some free)' },
      desc: { ko: '서울시 공원 행사달력에서 1월 교육·전시·체험 프로그램을 확인하세요. 예: 제9회 억새 자연미술 전시 「억새에 깃든 희망」(월드컵공원, 2026.12.18~2027.03.31).', en: 'See the Seoul parks calendar for January classes, exhibitions and hands-on events, e.g. the 9th silver-grass art exhibition at World Cup Park (Dec 18, 2026 – Mar 31, 2027).' },
      source: { ko: '서울시 공원행사달력', en: 'Seoul Metropolitan Government parks calendar' },
      url: 'https://parks.seoul.go.kr/story/cal/calendar.do?key=2604070027&month=1&year=2027'
    },
    {
      id: 'ev-seoul-northseoul-kids', region: 'seoul', ages: ['toddler', 'kids'],
      title: { ko: '서울시립 북서울미술관 어린이+ 전시 《권병준: 내 마음속에 너는》', en: 'Seoul Museum of Art (Buk-Seoul) kids+ exhibition' },
      when: { ko: '2026.06.11~2027.05.16', en: 'Jun 11, 2026 – May 16, 2027' },
      place: { ko: '서울시립 북서울미술관 (노원구 동일로 1238)', en: 'Buk-Seoul Museum of Art, Nowon-gu, Seoul' },
      cost: { ko: '관람료·휴관일 공식 안내 확인', en: 'See official page for admission & closing days' },
      desc: { ko: '기술과 예술, 인간과 비인간의 공존을 어린이의 눈높이로 풀어낸 어린이+ 전시. 1월 서울시 문화행사 달력에서 운영시간을 확인하세요.', en: 'A children-oriented exhibition on technology, art and living together. Check January hours on the Seoul culture calendar.' },
      source: { ko: '서울특별시 지금 서울', en: 'Seoul Metropolitan Government' },
      url: 'https://www.seoul.go.kr/realmnews/culture/calendar.do?selmenu=M00000016'
    },
    {
      id: 'ev-jeonju-pinocchio', region: 'jeonju', ages: ['toddler', 'kids'],
      title: { ko: '전주 어린이 명작 동화 뮤지컬 「피노키오」', en: 'Jeonju children\'s musical "Pinocchio"' },
      when: { ko: '2026.11.21~2027.01.03 매주 토·일', en: 'Nov 21, 2026 – Jan 3, 2027, weekends' },
      place: { ko: '문화공간이룸 (전주)', en: 'Culture Space Iroom, Jeonju' },
      cost: { ko: '공식 안내 확인', en: 'See official listing' },
      desc: { ko: '전북문화포털 문화관광달력에 등록된 어린이 뮤지컬. 1월 3일이 마지막 공연이니 예매 전 일정을 확인하세요.', en: 'Children\'s musical listed on the Jeonbuk culture calendar; final show Jan 3.' },
      source: { ko: '전북문화관광재단 문화관광달력', en: 'Jeonbuk Culture & Tourism Foundation' },
      url: 'https://www.jbct.or.kr/portal/site/menu/MENU_000000000000374'
    },
    {
      id: 'ev-jeonju-beauty', region: 'jeonju', ages: ['toddler', 'kids'],
      title: { ko: '전주 가족뮤지컬 「미녀와야수」 (겨울특선 명작)', en: 'Jeonju family musical "Beauty and the Beast"' },
      when: { ko: '2027.01.31(일)', en: 'Jan 31, 2027' },
      place: { ko: '덕진예술회관 (전주)', en: 'Deokjin Arts Hall, Jeonju' },
      cost: { ko: '공식 안내 확인', en: 'See official listing' },
      desc: { ko: '2027년 겨울특선 명작 가족뮤지컬. 같은 달 전주에서는 뮤지컬 「피노키오」(01.23, 덕진예술회관)도 열려요.', en: 'Winter family musical; another Pinocchio musical also plays in Jeonju on Jan 23.' },
      source: { ko: '전북문화관광재단 문화관광달력', en: 'Jeonbuk Culture & Tourism Foundation' },
      url: 'https://www.jbct.or.kr/portal/site/menu/MENU_000000000000374'
    },
    {
      id: 'ev-kopis', region: 'all', ages: ['baby', 'toddler', 'kids'],
      title: { ko: 'KOPIS 공연예술통합전산망 — 전국 어린이 공연 찾기', en: 'KOPIS — find children\'s performances nationwide' },
      when: { ko: '상시 (공연별 일정)', en: 'Year-round (per show)' },
      place: { ko: '전국 공연장', en: 'Venues nationwide' },
      cost: { ko: '공연별 상이', en: 'Varies by show' },
      desc: { ko: '지역·날짜·장르로 전국 어린이 공연을 검색할 수 있는 예술경영지원센터 공식 공연 정보 포털이에요. 검색한 공연은 반드시 예매처에서 잔여석·가격을 확인하세요.', en: 'The official performing-arts portal (Korea Arts Management Service) — search children\'s shows by region, date and genre. Always confirm seats and price at the ticketing page.' },
      source: { ko: '예술경영지원센터 KOPIS', en: 'Korea Arts Management Service' },
      url: 'https://www.kopis.or.kr'
    }
  ];

  window.CARELOG_EVENTS = {
    asOf: '2027-01',
    notice: { ko: '2027.01 기준 · 예매/방문 전 공식 페이지에서 일정·마감 확인', en: 'As of Jan 2027 · Check dates and availability on the official page before booking or visiting' },
    disclaimer: { ko: '공연·이벤트 정보는 참고용이며 주최 측 사정으로 일정·요금이 바뀌거나 조기 마감될 수 있어요. 예약·결제는 각 공식 페이지에서 진행하세요. CareLog는 예약 대행이나 판매를 하지 않습니다.', en: 'For reference only — schedules, prices and availability can change or sell out. Book on each official page; CareLog does not take bookings or sell tickets.' },
    regions: REGIONS,
    items: ITEMS
  };
})();
