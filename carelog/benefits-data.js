/* ============================================================
   CareLog — benefits-data.js
   Global & regional government childcare benefits
   Korea nationwide items verified against official announcements on 2026-12-31 (as of 2027-01).
   Text fields carry { ko, en }; other UI languages fall back to en.
   ============================================================ */
(function () {
  'use strict';

  var L = [];
  function langs(o) { // o = { ko, en, ja?, 'zh-CN'?, 'zh-TW'?, es?, de?, fr?, pt?, vi? }
    var out = { ko: o.ko, en: o.en };
    for (var k in o) if (k !== 'ko' && k !== 'en') out[k] = o[k];
    return out;
  }

  var CN = {
    KR: langs({ ko: '대한민국', en: 'South Korea', ja: '韓国', 'zh-CN': '韩国', 'zh-TW': '韓國', es: 'Corea del Sur', de: 'Südkorea', fr: 'Corée du Sud', pt: 'Coreia do Sul', vi: 'Hàn Quốc' }),
    US: langs({ ko: '미국', en: 'United States', ja: 'アメリカ', 'zh-CN': '美国', 'zh-TW': '美國', es: 'Estados Unidos', de: 'USA', fr: 'États-Unis', pt: 'EUA', vi: 'Hoa Kỳ' }),
    JP: langs({ ko: '일본', en: 'Japan', ja: '日本', 'zh-CN': '日本', 'zh-TW': '日本', es: 'Japón', de: 'Japan', fr: 'Japon', pt: 'Japão', vi: 'Nhật Bản' }),
    DE: langs({ ko: '독일', en: 'Germany', ja: 'ドイツ', 'zh-CN': '德国', 'zh-TW': '德國', es: 'Alemania', de: 'Deutschland', fr: 'Allemagne', pt: 'Alemanha', vi: 'Đức' }),
    FR: langs({ ko: '프랑스', en: 'France', ja: 'フランス', 'zh-CN': '法国', 'zh-TW': '法國', es: 'Francia', de: 'Frankreich', fr: 'France', pt: 'França', vi: 'Pháp' }),
    GB: langs({ ko: '영국', en: 'United Kingdom', ja: 'イギリス', 'zh-CN': '英国', 'zh-TW': '英國', es: 'Reino Unido', de: 'Großbritannien', fr: 'Royaume-Uni', pt: 'Reino Unido', vi: 'Vương quốc Anh' }),
    CA: langs({ ko: '캐나다', en: 'Canada', ja: 'カナダ', 'zh-CN': '加拿大', 'zh-TW': '加拿大', es: 'Canadá', de: 'Kanada', fr: 'Canada', pt: 'Canadá', vi: 'Canada' }),
    AU: langs({ ko: '호주', en: 'Australia', ja: 'オーストラリア', 'zh-CN': '澳大利亚', 'zh-TW': '澳洲', es: 'Australia', de: 'Australien', fr: 'Australie', pt: 'Austrália', vi: 'Úc' })
  };

  var RN = {
    all: langs({ ko: '전국 공통', en: 'Nationwide', ja: '全国共通', 'zh-CN': '全国通用', 'zh-TW': '全國通用', es: 'Todo el país', de: 'Bundesweit', fr: 'Tout le pays', pt: 'Todo o país', vi: 'Toàn quốc' }),
    seoul: langs({ ko: '서울', en: 'Seoul', ja: 'ソウル', 'zh-CN': '首尔', 'zh-TW': '首爾', es: 'Seúl', de: 'Seoul', fr: 'Séoul', pt: 'Seul', vi: 'Seoul' }),
    busan: langs({ ko: '부산', en: 'Busan', ja: '釜山', 'zh-CN': '釜山', 'zh-TW': '釜山', es: 'Busan', de: 'Busan', fr: 'Busan', pt: 'Busan', vi: 'Busan' }),
    gyeonggi: langs({ ko: '경기', en: 'Gyeonggi', ja: '京畿', 'zh-CN': '京畿', 'zh-TW': '京畿', es: 'Gyeonggi', de: 'Gyeonggi', fr: 'Gyeonggi', pt: 'Gyeonggi', vi: 'Gyeonggi' }),
    incheon: langs({ ko: '인천', en: 'Incheon', ja: '仁川', 'zh-CN': '仁川', 'zh-TW': '仁川', es: 'Incheon', de: 'Incheon', fr: 'Incheon', pt: 'Incheon', vi: 'Incheon' }),
    daegu: langs({ ko: '대구', en: 'Daegu', ja: '大邱', 'zh-CN': '大邱', 'zh-TW': '大邱', es: 'Daegu', de: 'Daegu', fr: 'Daegu', pt: 'Daegu', vi: 'Daegu' }),
    gwangju: langs({ ko: '광주', en: 'Gwangju', ja: '光州', 'zh-CN': '光州', 'zh-TW': '光州', es: 'Gwangju', de: 'Gwangju', fr: 'Gwangju', pt: 'Gwangju', vi: 'Gwangju' }),
    daejeon: langs({ ko: '대전', en: 'Daejeon', ja: '大田', 'zh-CN': '大田', 'zh-TW': '大田', es: 'Daejeon', de: 'Daejeon', fr: 'Daejeon', pt: 'Daejeon', vi: 'Daejeon' }),
    jeju: langs({ ko: '제주', en: 'Jeju', ja: '済州', 'zh-CN': '济州', 'zh-TW': '濟州', es: 'Jeju', de: 'Jeju', fr: 'Jeju', pt: 'Jeju', vi: 'Jeju' })
  };

  /* ---------- Korea — nationwide (central government) ----------
     status: confirmed_jan1 | confirmed_jan21 | ongoing_existing | pending_legislation | scheduled_2h_2027
     Verified against official sources on 2026-12-31 (as of 2027-01); merged with 간다무 audit 2026-12-31.
     ※ 기존 8건(부모급여·아동수당·첫만남이용권·아이돌봄·보육료·육아휴직·출산전후휴가·가정양육수당)을 유지하고,
       감사표의 확정 시행 3건(기준 중위소득·생계급여·신청주의 폐지)을 추가한 교체·보강 기준입니다. */
  var KR_CENTRAL = [
  {
    "id": "kr-child-allowance",
    "ages": [
      "baby",
      "toddler",
      "kids"
    ],
    "status": "confirmed_jan1",
    "statusNote": {
      "ko": "2027.01 시행 · 만 10세 미만 확대(2027년 1~12월분) · 지급일 매월 25일",
      "en": "Effective Jan 2027 · expanded to under 10 (all 12 months of 2027) · paid on the 25th"
    },
    "title": {
      "ko": "아동수당 — 만 10세 미만 확대",
      "en": "Child Allowance — under 10"
    },
    "amount": {
      "ko": "월 10만 원(수도권) · 10만 5천 원(비수도권) · 11~12만 원(인구감소지역) — 상품권 선택 시 최대 13만 원",
      "en": "₩100,000/mo (capital) · ₩105,000 (non-capital) · ₩110,000–₩120,000 (depopulation areas) — up to ₩130,000 with local vouchers"
    },
    "desc": {
      "ko": "2027년 1월부터 지급 대상이 만 10세 미만으로 넓어져요(매년 1세씩 2030년 만 13세 미만까지, 소득 기준 없음). 이미 받던 아동은 대부분 지자체 직권으로 다시 지급되고, 한 번도 신청하지 않은 아동만 복지로·행정복지센터에서 새로 신청하세요. 2017년 1월~2018년 3월생은 순차 소급 지급, 2017년생은 특례로 2027년 1~12월분을 모두 받아요. 2027-01-21 이후 출생아는 신청 없이 출생한 달부터 지급되고, 1월 1~20일 출생아는 종전 규정대로 출생일 포함 60일 안에 직접 신청해야 출생한 달부터 받아요.",
      "en": "From January 2027, eligibility widens to children under 10 (rising one year each year to under 13 in 2030; no income test). Children already receiving it are generally re-enrolled automatically; only children who have never applied need to apply via Bokjiro or the local community service center. Children born Jan 2017–Mar 2018 are reinstated retroactively, and children born in 2017 receive all 12 months of 2027 under a special rule. For births on or after 21 Jan 2027, payment starts in the month of birth without a separate application; babies born Jan 1–20 follow the old rule and must apply within 60 days of birth."
    },
    "source": {
      "ko": "아동수당법(법률 제21489호·제22101호) · 보건복지부",
      "en": "Child Allowance Act (Act No. 21489 · 22101) · Ministry of Health and Welfare"
    },
    "url": "https://www.law.go.kr/LSW/lsInfoR.do?efYd=20270121&lsiSeq=291247"
  },
  {
    "id": "kr-median-income",
    "ages": [
      "pregnancy",
      "baby",
      "toddler",
      "kids"
    ],
    "status": "confirmed_jan1",
    "statusNote": {
      "ko": "2027.01 시행 · 보건복지부 고시 제2026-157호 (2027-01-01)",
      "en": "Effective Jan 2027 · MOHW Notice No. 2026-157 (Jan 1, 2027)"
    },
    "title": {
      "ko": "기준 중위소득 6.70% 인상",
      "en": "2027 Median Income +6.70%"
    },
    "amount": {
      "ko": "4인 6,929,885원/월 · 1인 2,736,042원/월 (2026년 대비 6.70%↑, 역대 최대)",
      "en": "₩6,929,885/mo for a family of 4 · ₩2,736,042 for 1 person (+6.70% vs 2026)"
    },
    "desc": {
      "ko": "기준 중위소득은 급여액이 아니라 기초생활보장·차상위 등 80여 개 복지사업의 선정기준이에요. 이 금액이 오른다고 모든 가구가 같은 금액을 받는 것은 아니며, 실제 수급 여부·금액은 소득·재산 조사로 정해져요.",
      "en": "Median income is an eligibility threshold for about 80 welfare programs, not a payment. A higher threshold does not mean every household receives the same amount; eligibility and benefit amounts are determined by income and asset assessment."
    },
    "source": {
      "ko": "보건복지부 고시 제2026-157호 · 중앙생활보장위원회",
      "en": "MOHW Notice No. 2026-157 · Central Livelihood Security Committee"
    },
    "url": "https://www.law.go.kr/admRulInfoP.do?admRulSeq=2100000283464&chrClsCd=010202&urlMode=admRulRvsInfoR"
  },
  {
    "id": "kr-livelihood-benefit",
    "ages": [
      "pregnancy",
      "baby",
      "toddler",
      "kids"
    ],
    "status": "confirmed_jan1",
    "statusNote": {
      "ko": "2027.01 시행 · 선정기준 비율은 2026년과 동일(생계 32%·의료 40%·주거 48%·교육 50%)",
      "en": "Effective Jan 2027 · same ratios as 2026 (livelihood 32% · medical 40% · housing 48% · education 50%)"
    },
    "title": {
      "ko": "생계급여 최대 급여액 인상",
      "en": "Livelihood Benefit Ceiling Up"
    },
    "amount": {
      "ko": "1인 875,533원/월 · 4인 2,217,563원/월 (소득이 없을 때의 최대 상한)",
      "en": "₩875,533/mo (1 person) · ₩2,217,563/mo (family of 4) — maximum when income is zero"
    },
    "desc": {
      "ko": "생계급여 최대 급여액은 소득이 없을 때 받을 수 있는 상한이에요. 실제 지급액 = 최대 급여액 − 소득인정액이라 가구마다 다릅니다. 의료·주거·교육급여는 선정기준 비율만 같고 급여 방식은 달라요. 2027년 1월부터 부모와 따로 사는 수급가구 20대 청년은 본인 몫 생계급여를 분리 지급받아요.",
      "en": "The figure shown is the maximum livelihood benefit for zero income, not a guaranteed amount. Actual payment = ceiling minus assessed income, so it differs by household. Medical, housing and education benefits share the same thresholds but have different rules. From January 2027, young adults in their 20s in separate households receive their own share of the livelihood benefit separately."
    },
    "source": {
      "ko": "보건복지부 고시 제2026-157호",
      "en": "MOHW Notice No. 2026-157"
    },
    "url": "https://www.korea.kr/news/policyNewsView.do?newsId=148968956"
  },
  {
    "id": "kr-auto-payment",
    "ages": [
      "pregnancy",
      "baby"
    ],
    "status": "confirmed_jan21",
    "statusNote": {
      "ko": "2027.01.21 시행 · 복지급여 신청주의 개선 6법",
      "en": "Effective Jan 21, 2027 · 6 laws improving application-based welfare"
    },
    "title": {
      "ko": "아동수당·부모급여·첫만남이용권 신청 없이 지급",
      "en": "Automatic Payment — No Application"
    },
    "amount": {
      "ko": "2027-01-21 이후 출생아부터 별도 신청 없이 출생한 달부터 지급 · 첫만남이용권 의무 지급",
      "en": "For births on or after Jan 21, 2027: paid from the month of birth with no application · First Encounter Voucher becomes mandatory"
    },
    "desc": {
      "ko": "지자체가 출생신고 자료로 안내한 뒤 계좌 확인을 거쳐 지급해요. 2027-01-01~01-20 출생아는 종전 규정대로 출생일 포함 60일 안에 직접 신청해야 출생한 달부터 받습니다. 자동 지급도 계좌 확인 동의가 필요하며, 지급 전 '아동수당 신청' 링크를 보내는 문자는 피싱일 수 있으니 보건복지상담센터 129로 확인하세요.",
      "en": "The local government contacts you using the birth registration and pays after you confirm the bank account. Babies born Jan 1–20, 2027 still follow the old rule: apply within 60 days of birth to receive payment from the birth month. Even automatic payment needs bank-account confirmation. Be wary of texts asking you to 'apply' via a link — call 129 (MOHW call center) to verify."
    },
    "source": {
      "ko": "아동수당법(법률 제22101호) · 보건복지부",
      "en": "Child Allowance Act (Act No. 22101) · Ministry of Health and Welfare"
    },
    "url": "https://www.law.go.kr/LSW/lsInfoR.do?efYd=20270121&lsiSeq=291247"
  },
  {
    "id": "kr-parental-benefit",
    "ages": [
      "baby"
    ],
    "status": "ongoing_existing",
    "statusNote": {
      "ko": "기존 유지 · 2026.12.31 이전 출생아 적용 (2027년 출생아는 개편안 대상)",
      "en": "Ongoing — Existing · applies to children born on or before Dec 31, 2026 (2027 births fall under the reform plan)"
    },
    "title": {
      "ko": "부모급여 (0~23개월)",
      "en": "Parental Benefit (0–23 mo)"
    },
    "amount": {
      "ko": "0세(0~11개월) 월 100만 원 · 1세(12~23개월) 월 50만 원",
      "en": "Age 0 (0–11 mo): ₩1,000,000/mo · Age 1 (12–23 mo): ₩500,000/mo"
    },
    "desc": {
      "ko": "만 2세 미만 아동에게 지급해요. 2026년 12월 31일 이전 출생아는 2027년에도 현행 부모급여가 그대로 유지돼요. 어린이집을 이용하면 보육료를 뺀 차액을 현금으로 받아요(0세 100만−보육료 58.4만=41.6만 원, 1세는 차액 없음). 출생일 포함 60일 이내에 신청하면 출생 월부터 소급 지원돼요. 2027년에 태어난 아기는 개편안(아동기본수당·아이맞이지원금, 국회 계류) 대상이며, 2027년 1~6월 출생아는 상반기 현행 급여를 먼저 받고 7월 이후 차액 정산 예정이에요.",
      "en": "Paid for children under age 2. Children born on or before Dec 31, 2026 keep the current Parental Benefit through 2027. If the child attends daycare, the childcare fee is deducted and the balance is paid in cash (age 0: ₩1,000,000 − ₩584,000 = ₩416,000; no balance for age 1). Apply within 60 days of birth for retroactive payment. Babies born in 2027 fall under the reform plan (Child Basic Allowance · Birth Welcome Grant, pending legislation); babies born Jan–Jun 2027 receive current benefits first, with the difference settled after July."
    },
    "source": {
      "ko": "보건복지부 · 복지로",
      "en": "Ministry of Health and Welfare · Bokjiro"
    },
    "url": "https://www.bokjiro.go.kr"
  },
  {
    "id": "kr-first-meeting-voucher",
    "ages": [
      "pregnancy",
      "baby"
    ],
    "status": "ongoing_existing",
    "statusNote": {
      "ko": "기존 유지 · 2026.12.31 이전 출생아 (2027-01-21부터 미신청 아동 자동 지급)",
      "en": "Ongoing — Existing · children born on or before Dec 31, 2026 (auto-paid for unapplied children under 2 from Jan 21, 2027)"
    },
    "title": {
      "ko": "첫만남이용권",
      "en": "First Encounter Voucher"
    },
    "amount": {
      "ko": "첫째 200만 원 · 둘째 이상 300만 원 (국민행복카드 포인트)",
      "en": "First child ₩2,000,000 · second or later ₩3,000,000 (National Happiness Card points)"
    },
    "desc": {
      "ko": "2024년 1월 1일 이후 출생아(2026년 12월 31일 이전 출생아)가 대상이에요. 출생일부터 2년 안에 사용해야 하고 유흥·사행·위생(미용실 제외)·레저·면세점 등은 쓸 수 없어요. 2027-01-21 시행 후에는 생후 2년 미만이고 아직 신청하지 않은 아동도 신청 없이 지급 대상이 되며, 사용기한이 지나면 잔액은 소멸해요. 2027년 출생아는 아이맞이지원금(개편 예정) 대상이에요.",
      "en": "For children born on or after Jan 1, 2024 (and on or before Dec 31, 2026). Spend within 2 years of birth; entertainment, gambling, certain hygiene, leisure and duty-free businesses are excluded. From Jan 21, 2027, children under 2 who have not yet applied are paid without a separate application. Unused balance expires 2 years after birth. Babies born in 2027 fall under the planned Birth Welcome Grant."
    },
    "source": {
      "ko": "보건복지부 · 정부24",
      "en": "Ministry of Health and Welfare · Gov24"
    },
    "url": "https://www.gov.kr/portal/service/serviceInfo/135200005015"
  },
  {
    "id": "kr-idolbom",
    "ages": [
      "baby",
      "toddler",
      "kids"
    ],
    "status": "confirmed_jan1",
    "statusNote": {
      "ko": "2027.01 시행 · 시간제 기본형 13,430원 · 6~12세 지원율 5~10%p 상향 · 소득·재산 조사 전환",
      "en": "Effective Jan 2027 · ₩13,430/hr · support rate for ages 6–12 up 5–10%p · income/asset assessment"
    },
    "title": {
      "ko": "아이돌봄서비스",
      "en": "Childcare Helper Service (Idolbom)"
    },
    "amount": {
      "ko": "시간제 기본형 시간당 1만 3,430원 · 정부지원 15~85% (기준 중위소득 250% 이하)",
      "en": "₩13,430/hour (hourly basic) · 15–85% government support (income ≤ 250% of median)"
    },
    "desc": {
      "ko": "맞벌이·한부모 등 양육 공백이 있는 가정에 아이돌보미가 집으로 찾아와 돌봐요. 2027년 1월부터 6~12세 아동의 정부지원 비율이 5~10%p 올라 미취학 아동과 같은 수준(15~85%)이 되고, 소득 판정도 건강보험료 대신 소득·재산 38개 항목 조사로 바뀌어요. 시간제는 생후 3개월~만 12세, 연 960시간까지예요.",
      "en": "A trained childcarer comes to the home for families with a care gap (dual-income, single parent, etc.). From January 2027 the support rate for children aged 6–12 rises by 5–10 percentage points to match younger children (15–85%), and income is assessed from 38 income and asset items instead of health insurance premiums. Hourly care covers 3 months–12 years, up to 960 hours a year."
    },
    "source": {
      "ko": "성평등가족부 · 아이돌봄",
      "en": "Ministry of Gender Equality and Family · Idolbom"
    },
    "url": "https://www.idolbom.go.kr"
  },
  {
    "id": "kr-daycare-fee",
    "ages": [
      "baby",
      "toddler",
      "kids"
    ],
    "status": "confirmed_jan1",
    "statusNote": {
      "ko": "2027.01/2027학년도 시행 · 0~2세 보육료 6% 인상 · 무상교육·보육 3세반 확대 · 3~5세 급·간식비 신설",
      "en": "Effective 2027 · ages 0–2 daycare fees +6% · free care extends to age-3 classes · meal support for ages 3–5"
    },
    "title": {
      "ko": "보육료 · 유아학비",
      "en": "Childcare & Kindergarten Fee Support"
    },
    "amount": {
      "ko": "0~2세 보육료 지원단가 6% 인상 · 3~5세 어린이집 월 최대 35만 원(28만+7만) · 3~5세 급·간식비 국비 지원",
      "en": "Ages 0–2 daycare fee rates +6% · ages 3–5 daycare up to ₩350,000/mo (₩280,000 + ₩70,000) · meal/snack ingredient support for ages 3–5"
    },
    "desc": {
      "ko": "2027년부터 유아 무상교육·보육이 3세반까지 넓어지고, 어린이집 3~5세 지원액은 월 7만 원이 더해져 월 35만 원 단가가 돼요. 0~2세 영유아보육료 지원단가는 6% 인상되고, 3~5세 어린이집 급·간식 재료비(하루 3,600원의 70%)가 새로 국비 지원돼요. 국민행복카드로 결제하고, 주소지 행정복지센터나 복지로에서 신청해요.",
      "en": "From 2027, free early-childhood education and care extends to age-3 classes, and daycare support for ages 3–5 adds ₩70,000 to reach ₩350,000 a month. Daycare fee rates for ages 0–2 rise 6%, and meal/snack ingredient support for ages 3–5 (70% of ₩3,600 a day) is newly funded. Pay with the National Happiness Card; apply at the local administrative welfare center or Bokjiro."
    },
    "source": {
      "ko": "교육부 · 아이사랑",
      "en": "Ministry of Education · Childcare Korea"
    },
    "url": "https://www.childcare.go.kr"
  },
  {
    "id": "kr-parental-leave",
    "ages": [
      "pregnancy",
      "baby",
      "toddler",
      "kids"
    ],
    "status": "ongoing_existing",
    "statusNote": {
      "ko": "기존 유지 · 2027.01 기준 변동 없음",
      "en": "Ongoing — Existing · no change as of Jan 2027"
    },
    "title": {
      "ko": "육아휴직급여",
      "en": "Parental Leave Benefit (Yukahyu-jik)"
    },
    "amount": {
      "ko": "1~3개월 최대 월 250만 원 · 4~6개월 200만 원 · 7개월 이상 160만 원",
      "en": "Months 1–3 up to ₩2,500,000 · months 4–6 ₩2,000,000 · month 7+ ₩1,600,000 a month"
    },
    "desc": {
      "ko": "고용보험 가입 근로자가 만 8세 이하 또는 초등 2학년 이하 자녀를 위해 육아휴직을 쓰면 지급돼요. 6+6 부모육아휴직제는 부모가 함께 쓰면 첫 6개월 상한이 250만~450만 원으로 올라가요. 자녀당 최대 1년 6개월(부모 각 3개월 이상 사용 등)까지 쓸 수 있어요. 2027년 1월 기준 지급 기준은 변동이 없어요.",
      "en": "For insured workers on parental leave for a child aged 8 or under (or in grade 2 or below). Under the 6+6 parental leave scheme, the first 6 months cap rises to ₩2.5M–₩4.5M a month when both parents take leave. Up to 1.5 years per child in certain cases. Benefit rates are unchanged as of January 2027."
    },
    "source": {
      "ko": "고용노동부 · 고용24",
      "en": "Ministry of Employment and Labor · Work24"
    },
    "url": "https://www.work24.go.kr"
  },
  {
    "id": "kr-maternity-leave",
    "ages": [
      "pregnancy"
    ],
    "status": "ongoing_existing",
    "statusNote": {
      "ko": "기존 유지 · 2027.06부터 근로·자녀장려금 가구 무급기간 통상임금 100% 지원 예정",
      "en": "Ongoing — Existing · from Jun 2027 a full wage top-up is planned for work/child tax credit families"
    },
    "title": {
      "ko": "출산전후휴가급여",
      "en": "Maternity Leave Benefit"
    },
    "amount": {
      "ko": "90일 휴가 · 급여 월 최대 220만 원",
      "en": "90 days leave · benefit up to ₩2,200,000/month"
    },
    "desc": {
      "ko": "고용보험에 가입한 여성 근로자가 출산 전후 90일(미숙아 100일 · 다태아 120일) 휴가를 쓰면 급여를 지원해요. 우선지원대상기업은 휴가 기간 전체, 대규모기업은 마지막 30일(미숙아 40일 · 다태아 45일)을 고용보험이 지급해요. 2027년 6월부터는 근로·자녀장려금을 받는 가구라면 무급기간 상한 없이 통상임금 100%까지 보장될 예정이에요.",
      "en": "For insured female workers taking 90 days of maternity leave (100 days for premature birth · 120 days for twins). For smaller employers the benefit covers the full leave; for large employers it covers the last 30 days (40 premature · 45 twins). From June 2027, families receiving the work or child tax credit are expected to get 100% of ordinary wages with no cap on the unpaid period."
    },
    "source": {
      "ko": "고용노동부 · 고용24",
      "en": "Ministry of Employment and Labor · Work24"
    },
    "url": "https://www.work24.go.kr"
  },
  {
    "id": "kr-home-care-allowance",
    "ages": [
      "toddler",
      "kids"
    ],
    "status": "ongoing_existing",
    "statusNote": {
      "ko": "기존 유지 · 2027.01 기준 변동 없음 (2027 보육사업 안내 전)",
      "en": "Ongoing — Existing · no change as of Jan 2027 (2027 childcare guidance pending)"
    },
    "title": {
      "ko": "가정양육수당",
      "en": "Home Care Allowance"
    },
    "amount": {
      "ko": "월 10만 원 (24~86개월 미만)",
      "en": "₩100,000/mo (24 to under 86 months)"
    },
    "desc": {
      "ko": "어린이집·유치원·종일제 아이돌봄을 이용하지 않고 가정에서 양육하는 24개월 이상 86개월 미만 아동에게 지급해요. 농어촌·장애아동은 별도 단가가 있어요. 2027년 1월 기준 지급 금액은 변동이 없어요.",
      "en": "For children aged 24 to under 86 months raised at home without daycare, kindergarten or full-day childminding. Different rates apply in rural areas and for children with disabilities. The amount is unchanged as of January 2027."
    },
    "source": {
      "ko": "보건복지부 · 복지로",
      "en": "Ministry of Health and Welfare · Bokjiro"
    },
    "url": "https://www.bokjiro.go.kr"
  },
  {
    "id": "kr-child-basic-allowance",
    "ages": [
      "baby",
      "toddler",
      "kids"
    ],
    "status": "pending_legislation",
    "statusNote": {
      "ko": "국회 계류 · 7월 시행 목표 · 아직 법이 아님(예산만 확정, 정부안 기준)",
      "en": "Pending Legislation · target Jul 2027 · not law yet (budget passed; government plan figures)"
    },
    "title": {
      "ko": "아동기본수당 (개편 예정)",
      "en": "Child Basic Allowance (reform · pending)"
    },
    "amount": {
      "ko": "정부안: 기본지역 월 20만 원 · 우대지역 월 30만 원 (0~1세 가정보육 가산금 월 30만 원 추가)",
      "en": "Government plan: ₩200,000/mo (standard) · ₩300,000/mo (priority regions) + ₩300,000 home-care add-on for ages 0–1"
    },
    "desc": {
      "ko": "아직 법이 아닙니다. 2027년 예산만 확정됐고 근거 법률(아동수당법 개정안)이 국회 본회의를 통과해야 2027년 7월부터 지급돼요(2027-01-01 이후 출생아 대상, 2026.12.31 이전 출생아는 종전 제도 유지). 13세 미만 아동에게 지급하고 절반은 현금·절반은 지역사랑상품권 등으로 줄 예정이며, 금액·우대지역은 시행령으로 달라질 수 있어요. 확정된 지급액으로 안내하지 마세요.",
      "en": "Not law yet. Only the 2027 budget is set; payments begin only after the bill (Child Allowance Act amendment) passes the National Assembly — target Jul 1, 2027, for babies born on or after Jan 1, 2027 (children born on or before Dec 31, 2026 stay under the current system). Paid for children under 13, half in cash and half in local vouchers. Amounts and priority-region lists are set by decree and may change — do not treat these figures as confirmed entitlements."
    },
    "source": {
      "ko": "보건복지부 · 인구전략위원회(개편안) · 국회 의안 2224172",
      "en": "Ministry of Health and Welfare · Population Strategy Committee · National Assembly Bill 2224172"
    },
    "url": "https://www.korea.kr/news/policyNewsView.do?newsId=148977274"
  },
  {
    "id": "kr-birth-welcome-grant",
    "ages": [
      "pregnancy",
      "baby"
    ],
    "status": "pending_legislation",
    "statusNote": {
      "ko": "국회 계류 · 7월 시행 목표 · 아직 법이 아님(예산만 확정, 정부안 기준)",
      "en": "Pending Legislation · target Jul 2027 · not law yet (budget passed; government plan figures)"
    },
    "title": {
      "ko": "아이맞이지원금 (개편 예정)",
      "en": "Birth Welcome Grant (reform · pending)"
    },
    "amount": {
      "ko": "정부안: 첫째 1,000만 · 둘째 1,200만 · 셋째 이상 1,500만 원 (우대지역 +500만 원), 분기 4회 현금",
      "en": "Government plan: first child ₩10M · second ₩12M · third+ ₩15M (+₩5M in priority regions), paid in 4 quarterly cash instalments"
    },
    "desc": {
      "ko": "아직 지급 근거 법률이 국회 본회의에 계류 중이에요. 2027년 7월부터 태어나는 아이부터 첫만남이용권·부모급여를 대신해 출생 후 1년 동안 지급할 예정이며, 2027년 1~6월 출생아는 상반기 기존 급여를 먼저 받고 7월 이후 차액을 정산할 예정이에요(예산 확정). 금액은 법·시행령에 따라 달라질 수 있어요.",
      "en": "The bill is still pending in the National Assembly. Planned from July 2027 for babies born from then, paid over the first year of life instead of the First Encounter Voucher and Parental Benefit; babies born Jan–Jun 2027 would receive current benefits first and the difference in a July settlement (budget passed). Amounts may change by law or decree."
    },
    "source": {
      "ko": "보건복지부 · 인구전략위원회(개편안) · 국회 의안 2224172",
      "en": "Ministry of Health and Welfare · Population Strategy Committee · National Assembly Bill 2224172"
    },
    "url": "https://www.korea.kr/news/policyNewsView.do?newsId=148977274"
  },
  {
    "id": "kr-child-future-fund",
    "ages": [
      "baby"
    ],
    "status": "scheduled_2h_2027",
    "statusNote": {
      "ko": "2027 하반기 출시 예정 · 아직 출시 전 상품 (금융위 2026-12-09 발표)",
      "en": "Scheduled 2H 2027 · not yet available (FSC announcement, Dec 9, 2026)"
    },
    "title": {
      "ko": "우리아이자립펀드 (2027 하반기 예정)",
      "en": "Child Independence Fund (2H 2027 planned)"
    },
    "amount": {
      "ko": "정부지원 연 최대 120만 원 + 이자·배당 비과세 (중위소득 150% 이하 · 2026.9월 이후 출생 지원대상)",
      "en": "Up to ₩1,200,000/yr government contribution + tax-free interest & dividends (≤150% of median income · born from Sep 2026)"
    },
    "desc": {
      "ko": "아직 출시 전 상품입니다. 가입처·신청 개시일·펀드 구조는 확정되지 않았어요. 중위소득 50% 이하는 연 120만 원 정액, 50~100%는 1:2 매칭, 100~150%는 1:1 매칭으로 정부가 지원하고, 모든 가입자에게 이자·배당소득 비과세가 적용될 예정이에요(만 19세 이전 중도해지 시 추징). 가입 대상(만 18세 미만)과 정부지원 대상(2026.9월 이후 출생·중위 150% 이하)은 서로 다른 요건이에요.",
      "en": "Not yet available. Distributors, application dates and fund structure are not confirmed. Government contribution: ₩1.2M/yr flat at ≤50% of median income, 1:2 matching at 50–100%, 1:1 at 100–150%; interest and dividends are tax-free for all subscribers (clawed back if canceled before age 19). Eligibility to open an account (under 18) differs from eligibility for the government contribution (born from Sep 2026, ≤150% of median income)."
    },
    "source": {
      "ko": "금융위원회 · 관계부처 합동 지원방안(2026-10-01)",
      "en": "Financial Services Commission · joint support plan (Oct 1, 2026)"
    },
    "url": "https://www.fsc.go.kr/no040101?cnId=3591&curPage=1"
  }
];

  /* ---------- Korea — regional extra benefits ---------- */
  var KR_REGIONS = {
    seoul: [
      {
        id: 'seoul-postpartum', ages: ['pregnancy', 'baby'], area: { ko: '서울', en: 'Seoul' },
        title: { ko: '서울형 산후조리경비', en: 'Seoul Postpartum Care Allowance' },
        amount: { ko: '첫째 100만 · 둘째 120만 · 셋째 이상 150만 원 (바우처)', en: 'First child ₩1,000,000 · second ₩1,200,000 · third+ ₩1,500,000 (voucher)' },
        desc: {
          ko: '산모·출생아가 서울에 거주하고 서울에 출생신고하면 출산일부터 180일 이내에 신청할 수 있어요(신청일 기준 서울 90일 이상 거주). 산모·신생아 건강관리, 의약품·건강식품, 한약조제, 산후운동, 심리상담에 쓸 수 있고 산후조리원 기본 이용료는 제외돼요. 2026년 7월부터는 서울 지역에서만 사용할 수 있어요.',
          en: 'For mothers and newborns living in Seoul with a Seoul birth registration; apply within 180 days of birth (90+ days of Seoul residence at application). Use it for maternal/newborn care, medicines, herbal medicine, postpartum exercise and counselling; basic postpartum care centre fees are excluded. From July 2026 it can be used only in Seoul.'
        },
        source: { ko: '서울시 · 탄생육아 몽땅정보통', en: 'Seoul Metropolitan Government · Umppa' },
        url: 'https://seoul-agi.seoul.go.kr/postpartum-care'
      },
      {
        id: 'seoul-pregnant-transport', ages: ['pregnancy'], area: { ko: '서울', en: 'Seoul' },
        title: { ko: '서울시 임산부 교통비', en: 'Seoul Pregnancy Transport Allowance' },
        amount: { ko: '첫째 70만 · 둘째 80만 · 셋째 이상 100만 원', en: 'First child ₩700,000 · second ₩800,000 · third+ ₩1,000,000' },
        desc: {
          ko: '신청일 기준 서울시에 3개월 이상 거주하는 임산부에게 지급해요. 임신 확인 후부터 출산 후 6개월 이내에 신청할 수 있어요. 대중교통·택시·철도·유류비에 쓰는 바우처예요.',
          en: 'For pregnant people who have lived in Seoul for 3 months or more. Apply from pregnancy confirmation until 6 months after birth. A voucher for public transport, taxis, rail and fuel.'
        },
        source: { ko: '서울시 · 탄생육아 몽땅정보통', en: 'Seoul Metropolitan Government · Umppa' },
        url: 'https://seoul-agi.seoul.go.kr/pregnant-transportation-support'
      }
    ],
    busan: [
      {
        id: 'busan-birth-grant', ages: ['baby'], area: { ko: '부산시', en: 'Busan City' },
        title: { ko: '부산시 출산지원금', en: 'Busan City Birth Grant' },
        amount: { ko: '둘째 이상 출생아 100만 원 (일시금)', en: '₩1,000,000 one-off for second or later child' },
        desc: {
          ko: '2026년 1월 1일 이후 부산시에 출생신고한 둘째 이후 자녀가 대상이에요. 부 또는 모와 두 자녀 이상이 출생신고일 현재 부산시 같은 주민등록지에 등재·거주해야 해요. 출생일부터 3개월 이내에 읍·면·동 행정복지센터나 정부24에서 신청해요.',
          en: 'For second or later children registered in Busan on or after 1 January 2026. A parent and at least two children must be registered at the same Busan address on the registration date. Apply within 3 months of birth at the local administrative welfare center or via Gov24.'
        },
        source: { ko: '부산광역시 여성가족국 출산보육과', en: 'Busan Metropolitan City, Childbirth & Childcare Division' },
        url: 'https://www.busan.go.kr'
      },
      {
        id: 'yeongdo-birth-grant', ages: ['baby', 'toddler'], area: { ko: '부산 영도구', en: 'Yeongdo-gu, Busan' },
        title: { ko: '영도구 출산축하금', en: 'Yeongdo-gu Birth Grant' },
        amount: { ko: '모든 출생아 500만 원 (5회 · 회당 100만 원)', en: '₩5,000,000 for every child (5 instalments of ₩1,000,000)' },
        desc: {
          ko: '2023년 1월 1일 이후 영도구 관내 출생아가 대상이에요. 출생신고일 현재 신생아와 부 또는 모가 영도구에 거주해야 하고, 지급 기간 동안 주민등록을 유지해야 해요. 출생신고 익월과 매 차년도 출생월에 나눠 지급해요. 문의: 영도구 복지정책과 051-419-4384',
          en: 'For children born in Yeongdo-gu on or after 1 January 2023. The newborn and a parent must live in Yeongdo-gu at birth registration and keep their residence during the payment period. Paid the month after birth registration and in the birth month of each of the next 4 years. Contact Yeongdo-gu Welfare Policy Division 051-419-4384.'
        },
        source: { ko: '영도구 복지정책과 · 아이사랑', en: 'Yeongdo-gu Welfare Policy Division · Childcare Korea' },
        url: 'https://www.yeongdo.go.kr'
      },
      {
        id: 'yeongdo-birth-gift', ages: ['pregnancy', 'baby'], area: { ko: '부산 영도구', en: 'Yeongdo-gu, Busan' },
        title: { ko: '영도구 출산축하용품 (기저귀)', en: 'Yeongdo-gu Birth Gift (nappies)' },
        amount: { ko: '15만 원 상당 기저귀 (중형 40매 9팩)', en: 'Nappies worth ₩150,000 (medium, 40 pcs × 9 packs)' },
        desc: {
          ko: '출생신고일 현재 부 또는 모가 영도구에 주민등록이 되어 있으면 받을 수 있어요. 출생신고할 때 행정복지센터에서 신청서를 쓰면 신청일의 다음 달 20일에 택배로 보내줘요.',
          en: 'Available if a parent is registered in Yeongdo-gu on the birth registration date. Fill in the application at the administrative welfare center with the birth registration; delivered by courier on the 20th of the following month.'
        },
        source: { ko: '영도구 복지정책과', en: 'Yeongdo-gu Welfare Policy Division' },
        url: 'https://www.yeongdo.go.kr'
      },
      {
        id: 'busan-postpartum', ages: ['pregnancy', 'baby'], area: { ko: '부산시', en: 'Busan City' }, check: true,
        title: { ko: '부산형 산후조리비', en: 'Busan Postpartum Care Support' },
        amount: { ko: '출생아 1인당 최대 100만 원 (지자체 확인 필요)', en: 'Up to ₩1,000,000 per newborn (verify with the city)' },
        desc: {
          ko: '출생아 1인당 최대 100만 원을 지원하는 부산시 산후조리비 사업이에요. 세부 대상·금액은 부산시와 거주 구·군에서 확인해 주세요.',
          en: 'Busan City postpartum care support of up to ₩1,000,000 per newborn. Check the exact eligibility and amount with Busan City or the district office.'
        },
        source: { ko: '부산광역시 (지자체 확인 필요)', en: 'Busan Metropolitan City (verify with the city)' },
        url: 'https://www.busan.go.kr'
      }
    ],
    gyeonggi: [
      {
        id: 'gyeonggi-postpartum', ages: ['pregnancy', 'baby'], area: { ko: '경기도', en: 'Gyeonggi-do' },
        title: { ko: '경기도 산후조리비', en: 'Gyeonggi Postpartum Care Allowance' },
        amount: { ko: '출생아 1인당 50만 원 (지역화폐)', en: '₩500,000 per newborn (local currency)' },
        desc: {
          ko: '부 또는 모가 출생일·신청일 현재 경기도에 주민등록을 두고 실제 거주하며, 출생일부터 12개월 이내에 신청해야 해요. 2026년 12월 31일 출생아까지 지원하고 2027년 출생아는 아직 확정되지 않았어요(2026년 추경으로 재개). 다태아는 아이 수만큼 지급해요.',
          en: 'A parent must be registered and actually living in Gyeonggi-do on the birth and application dates, and apply within 12 months of birth. Covers births up to 31 December 2026; coverage for 2027 births is not yet confirmed (resumed via the 2026 supplementary budget). Multiples are paid per child.'
        },
        source: { ko: '경기도 · 경기민원24', en: 'Gyeonggi Province · Gg24' },
        url: 'https://gg24.gg.go.kr'
      },
      {
        id: 'gyeonggi-city-check', ages: ['baby'], area: { ko: '경기도 시·군', en: 'Gyeonggi cities/counties' }, check: true,
        title: { ko: '시·군별 출산지원금', en: 'City/County Birth Grants' },
        amount: { ko: '지자체 확인 필요 (시·군마다 다름)', en: 'Verify with your city/county (varies)' },
        desc: {
          ko: '경기도의 출산지원금은 31개 시·군이 따로 정해요. 예를 들어 수원시는 첫째 50만·둘째 100만·셋째 200만 원, 부천시는 첫째·둘째 100만 원(2026년 이후 출생)이에요. 주소지 시·군청이나 정부24 행복출산에서 우리 동네 금액을 확인해 주세요.',
          en: 'Birth grants in Gyeonggi-do are set separately by each of its 31 cities and counties. For example, Suwon pays ₩500,000 for a first child, ₩1,000,000 for a second and ₩2,000,000 for a third; Bucheon pays ₩1,000,000 for a first or second child (born 2026 or later). Check your city/county or Gov24 Happy Birth for your area.'
        },
        source: { ko: '경기도 시·군 · 정부24 행복출산', en: 'Gyeonggi cities/counties · Gov24 Happy Birth' },
        url: 'https://www.gov.kr/portal/onestopSvc/happyBirthLocalBirth'
      }
    ],
    incheon: [
      {
        id: 'incheon-angel', ages: ['baby', 'toddler', 'kids'], area: { ko: '인천시', en: 'Incheon City' },
        title: { ko: '천사지원금', en: 'Incheon Angel Grant (Cheonsa)' },
        amount: { ko: '1~7세 매년 120만 원 (총 840만 원 · 인천e음 포인트)', en: '₩1,200,000 a year from age 1 to 7 (₩8,400,000 total · Incheon e-Eum points)' },
        desc: {
          ko: '2023년 1월 1일 이후 출생아가 대상이에요. 아동 생일 기준으로 부 또는 모와 함께 인천시에 1년 이상 계속 거주해야 해요. 생일 후 120일 이내에 정부24에서 한 번만 신청하면 매년 자동으로 지급돼요.',
          en: 'For children born on or after 1 January 2023. The child must have lived in Incheon with a parent for at least 1 year by the child age birthday. Apply once via Gov24 within 120 days of the birthday; later years are paid automatically.'
        },
        source: { ko: '인천광역시 영유아정책과', en: 'Incheon Metropolitan City, Early Childhood Policy Division' },
        url: 'https://www.incheon.go.kr'
      },
      {
        id: 'incheon-pregnant-transport', ages: ['pregnancy'], area: { ko: '인천시', en: 'Incheon City' }, check: true,
        title: { ko: '인천 임산부 교통비', en: 'Incheon Pregnancy Transport Allowance' },
        amount: { ko: '50만 원 (지자체 확인 필요)', en: '₩500,000 (verify with the city)' },
        desc: {
          ko: '신청일 기준 인천시에 6개월 이상 주민등록하고 실제 거주하는 임산부가 대상이에요. 임신 12주부터 출산 후 90일 이내에 신청해요.',
          en: 'For pregnant people registered and actually living in Incheon for 6 months or more at application. Apply from week 12 of pregnancy until 90 days after birth.'
        },
        source: { ko: '인천광역시 (지자체 확인 필요)', en: 'Incheon Metropolitan City (verify with the city)' },
        url: 'https://www.incheon.go.kr'
      }
    ],
    daegu: [
      {
        id: 'daegu-birth-grant', ages: ['baby'], area: { ko: '대구시', en: 'Daegu City' },
        title: { ko: '대구시 출산축하금', en: 'Daegu City Birth Grant' },
        amount: { ko: '둘째 100만 원 · 셋째 이상 200만 원 (현금 · 1회)', en: 'Second child ₩1,000,000 · third or later ₩2,000,000 (cash · one-time)' },
        desc: {
          ko: '출생일 또는 신청일 현재 부 또는 모가 대구시에 주민등록을 두고, 대구시에 출생신고된 둘째 이상 자녀가 대상이에요. 출생일부터 1년 이내에 주소지 동 행정복지센터나 정부24에서 신청해요. 구·군마다 추가 출산축하금이 있어요(예: 달서구 둘째 50만 원).',
          en: 'For second or later children registered in Daegu, with a parent registered in Daegu at birth or application. Apply within 1 year of birth at the district administrative welfare center or Gov24. Districts may add their own grants (e.g. Dalseo-gu pays ₩500,000 for a second child).'
        },
        source: { ko: '대구광역시', en: 'Daegu Metropolitan City' },
        url: 'https://www.daegu.go.kr'
      }
    ],
    gwangju: [
      {
        id: 'gwangju-birth-card', ages: ['pregnancy', 'baby'], area: { ko: '광주', en: 'Gwangju' },
        title: { ko: '출생가정 축하 상생카드', en: 'Gwangju Birth Celebration Card' },
        amount: { ko: '출생아 1인당 50만 원 (광주상생카드)', en: '₩500,000 per newborn (Gwangju Sangsaeng Card)' },
        desc: {
          ko: '2026년 1월 1일 이후 광주광역시에 출생신고한 출생아가 대상이에요(둘째 이상은 2025년 1월 1일 이후 출생아). 부 또는 모가 출생일 3개월 전부터 광주에 거주해야 해요. 첫째는 출생신고 때, 둘째 이상은 만 12개월이 지난 시점에 지급해요. 2026년 7월 1일 전남광주통합특별시 출범 이후에도 구 광주 지역 기준으로 운영돼요.',
          en: 'For children registered in Gwangju on or after 1 January 2026 (second or later child: born on or after 1 January 2025). A parent must have lived in Gwangju since 3 months before the birth. Paid at birth registration for a first child, and once the child turns 12 months for a second or later child. Still run under the former Gwangju area rules after the Jeonnam-Gwangju integration on 1 July 2026.'
        },
        source: { ko: '전남광주통합특별시 가족지원과 · 광주아이키움', en: 'Gwangju Family Support Division · Gwangju I-Kium' },
        url: 'https://www.xn--hc0by27bu6atul3dc6t.kr/main/contents/childNewAdo33'
      }
    ],
    daejeon: [
      {
        id: 'daejeon-allowance', ages: ['baby', 'toddler'], area: { ko: '대전시', en: 'Daejeon City' },
        title: { ko: '대전형 양육기본수당', en: 'Daejeon Basic Childcare Allowance' },
        amount: { ko: '0~23개월 월 15만 원 · 24~35개월 월 30만 원', en: 'Age 0–23 months ₩150,000/mo · 24–35 months ₩300,000/mo' },
        desc: {
          ko: '대전시에 주민등록된 0~35개월 영유아가 대상이에요. 친권자인 부 또는 모가 출생일 기준 6개월 이상 대전시에 거주해야 해요. 2세 추가 지원(월 15만 원)이 더해져 24~35개월에는 월 30만 원을 받아요. 주소지 행정복지센터에서 신청해요.',
          en: 'For children aged 0–35 months registered in Daejeon. A parent with parental authority must have lived in Daejeon for 6 months or more by the birth date. An extra ₩150,000 for age 2 brings the total to ₩300,000 a month at 24–35 months. Apply at the local administrative welfare center.'
        },
        source: { ko: '대전광역시', en: 'Daejeon Metropolitan City' },
        url: 'https://www.daejeon.go.kr/djbaby/contentsHtmlView.do?menuSeq=7398'
      },
      {
        id: 'daejeon-district-bonus', ages: ['baby'], area: { ko: '대전 자치구', en: 'Daejeon districts' }, check: true,
        title: { ko: '구별 출생축하금', en: 'District Birth Bonus (Daejeon)' },
        amount: { ko: '지자체 확인 필요 (구마다 30~50만 원)', en: 'Verify with your district (₩300,000–₩500,000 by district)' },
        desc: {
          ko: '대전 5개 자치구가 출생아당 출생축하금을 따로 지급해요. 예를 들어 동구는 30만 원, 대덕구는 2023년 이후 출생아 50만 원이에요. 출생 후 1년 이내 주소지 행정복지센터에서 신청해요. 금액은 구 조례에 따라 달라질 수 있어요.',
          en: 'The five districts of Daejeon pay their own birth bonus per child. For example, Dong-gu pays ₩300,000 and Daedeok-gu ₩500,000 for children born from 2023. Apply within 1 year of birth at the district administrative welfare center. Amounts depend on district ordinances.'
        },
        source: { ko: '대전광역시 자치구 (확인 필요)', en: 'Daejeon districts (verify)' },
        url: 'https://www.daejeon.go.kr'
      }
    ],
    jeju: [
      {
        id: 'jeju-happy-child', ages: ['pregnancy', 'baby'], area: { ko: '제주', en: 'Jeju' },
        title: { ko: '해피아이 육아지원금', en: 'Jeju Happy Child Allowance' },
        amount: { ko: '첫째 500만 원(5년 분할) · 둘째 이상 1,000만 원(9년 분할)', en: 'First child ₩5,000,000 (over 5 years) · second or later ₩10,000,000 (over 9 years)' },
        desc: {
          ko: '2026년 이후 제주에서 태어난 아동이 대상이에요. 부 또는 모가 출생 전 6개월(둘째 이상은 12개월) 이상 제주에 거주해야 해요. 둘째 이상은 0세에 50만 원, 1~8세에 매년 120만 원을 나눠 받아요. 읍·면·동 주민센터나 정부24 행복출산에서 신청해요.',
          en: 'For children born in Jeju from 2026. A parent must have lived in Jeju for 6 months (12 months for a second or later child) before the birth. For a second or later child, ₩500,000 is paid at age 0 and ₩1,200,000 each year from age 1 to 8. Apply at the local administrative welfare center or Gov24 Happy Birth.'
        },
        source: { ko: '제주특별자치도', en: 'Jeju Special Self-Governing Province' },
        url: 'https://www.jeju.go.kr'
      }
    ]
  };

  /* ---------- Overseas central-government benefits ---------- */
  var DATA = {
    KR: { central: KR_CENTRAL, regions: KR_REGIONS },
    US: {
      items: [
        {
          id: 'us-ctc', ages: ['baby', 'toddler', 'kids'],
          title: { ko: '자녀 세액공제 (Child Tax Credit)', en: 'Child Tax Credit (CTC)' },
          amount: { ko: '자녀 1명당 최대 $2,200 · 환급형 Additional CTC 최대 $1,700 (2026년 세금연도)', en: 'Up to $2,200 per qualifying child · up to $1,700 refundable Additional CTC (tax year 2026)' },
          desc: {
            ko: '미국 납세자에게 17세 미만 자녀 1명당 세액공제를 해줘요. 낼 세금이 적으면 Additional Child Tax Credit으로 최대 $1,700까지 환급받을 수 있어요(근로소득 $2,500 이상 등). 부부합산 소득 $400,000(독신 $200,000)을 넘으면 공제액이 줄어요.',
            en: 'A tax credit of up to $2,200 per qualifying child under 17. If you owe little tax, you may get up to $1,700 back as the Additional Child Tax Credit (earned income of $2,500+). The credit phases out above $200,000 single or $400,000 joint.'
          },
          source: { ko: 'IRS (미국 국세청)', en: 'IRS' },
          url: 'https://www.irs.gov/credits-deductions/individuals/child-tax-credit-and-credit-for-other-dependents'
        },
        {
          id: 'us-care-credit', ages: ['baby', 'toddler', 'kids'],
          title: { ko: '보육비 세액공제 (Child and Dependent Care Credit)', en: 'Child and Dependent Care Credit' },
          amount: { ko: '1명 최대 $1,500 · 2명 이상 최대 $3,000 (2026년, 보육비의 20~50%)', en: 'Up to $1,500 for one child · up to $3,000 for two or more (2026, 20–50% of care costs)' },
          desc: {
            ko: '13세 미만 자녀를 돌보기 위해 일하느라 쓴 보육비의 20~50%(소득에 따라)를 세액공제해요. 공제 대상 보육비는 1명 $3,000, 2명 이상 $6,000까지예요. 2026년부터 최고 공제율이 35%에서 50%로 올랐어요.',
            en: 'A non-refundable tax credit of 20–50% (by income) of work-related care costs for a child under 13. Qualifying expenses are capped at $3,000 for one child and $6,000 for two or more. From tax year 2026 the top rate rose from 35% to 50%.'
          },
          source: { ko: 'IRS (미국 국세청)', en: 'IRS' },
          url: 'https://www.irs.gov/credits-deductions/individuals/child-and-dependent-care-credit-information'
        },
        {
          id: 'us-state-check', ages: ['pregnancy', 'baby', 'toddler', 'kids'], check: true,
          title: { ko: '주(州)별 추가 육아 지원', en: 'State Family Support (varies)' },
          amount: { ko: '지자체 확인 필요 (주마다 다름)', en: 'Verify with your state (varies)' },
          desc: {
            ko: '미국은 주마다 육아·아동 지원과 세액공제가 달라요(예: 주별 Child Tax Credit, 보육 보조). 거주 주 정부의 공식 복지 포털에서 확인해 주세요.',
            en: 'US states run their own childcare support and tax credits (for example state Child Tax Credits and childcare assistance). Check your state government official benefits portal.'
          },
          source: { ko: 'USA.gov (주 정부 확인 필요)', en: 'USA.gov (verify with your state)' },
          url: 'https://www.usa.gov/'
        }
      ]
    },
    JP: {
      items: [
        {
          id: 'jp-child-allowance', ages: ['baby', 'toddler', 'kids'],
          title: { ko: '아동수당 (児童手当)', en: 'Child Allowance (Jidō Teate)' },
          amount: { ko: '3세 미만 월 15,000엔 · 3세~고교생 연령 월 10,000엔 · 셋째 이상 월 30,000엔', en: 'Under 3: ¥15,000/mo · age 3 to high-school age: ¥10,000/mo · third or later child: ¥30,000/mo' },
          desc: {
            ko: '일본에 사는 0세부터 고등학생 연령(18세가 되는 날 이후 첫 3월 31일까지) 자녀를 키우는 가구에 지급해요. 2024년 10월부터 소득 제한이 없어졌어요. 출생 다음 날부터 15일 이내에 시·구·정촌에 신청해요.',
            en: 'Paid to households raising children from age 0 until the end of the first 31 March after turning 18. Since October 2024 there is no income limit. Apply at the municipal office within 15 days from the day after birth.'
          },
          source: { ko: 'こども家庭庁 (아동가정청)', en: 'Children and Families Agency' },
          url: 'https://www.cfa.go.jp/policies/kokoseido/jidouteate/mottoouen'
        },
        {
          id: 'jp-birth-grant', ages: ['pregnancy'],
          title: { ko: '출산육아 일시금 (出産育児一時金)', en: 'Childbirth Lump-sum Grant (Shussan Ikuji Ichijikin)' },
          amount: { ko: '1児につき 50만 엔', en: '¥500,000 per child' },
          desc: {
            ko: '건강보험에 가입한 사람이 출산하면 1명당 50만 엔을 지급해요(2023년 4월~, 산과 의료보상제도 가입 의료기관에서 출산한 경우). 48.8만 엔은 출산비용으로 병원에 직접 지급되고, 1.2만 엔이 출산육아 일시금으로 별도 지급돼요. 2026년도에 출산비용 무상화 제도 개편이 논의되고 있어요.',
            en: 'A lump sum of ¥500,000 per birth for insured people (from April 2023, at facilities in the obstetric compensation scheme). ¥488,000 is paid directly to the hospital and ¥12,000 is paid to the family. A 2026 reform toward making standard childbirth costs free is under discussion.'
          },
          source: { ko: '厚生労働省 (후생노동성)', en: 'Ministry of Health, Labour and Welfare' },
          url: 'https://www.mhlw.go.jp'
        },
        {
          id: 'jp-free-education', ages: ['baby', 'toddler', 'kids'],
          title: { ko: '유아교육·보육 무상화 (幼児教育・保育の無償化)', en: 'Free Early Childhood Education and Care' },
          amount: { ko: '3~5세 무료 · 0~2세는 주민세 비과세 가구 무료', en: 'Free for ages 3–5 · free for ages 0–2 in households exempt from resident tax' },
          desc: {
            ko: '2019년 10월부터 3~5세는 유치원·보육소·인정어린이원 이용료가 무료예요. 0~2세는 주민세 비과세 가구가 무료예요. 인가외 보육시설은 3~5세 월 40,300엔, 0~2세 비과세 가구 월 45,700엔까지 무상화돼요(2026년 10월 이용분부터). 교재비·급식비 등은 별도 부담이에요.',
            en: 'Since October 2019, kindergarten, nursery and certified childcare centre fees are free for ages 3–5. Ages 0–2 are free for resident-tax-exempt households. For unlicensed facilities the cap is ¥40,300 a month for ages 3–5 and ¥45,700 for ages 0–2 in exempt households (from October 2026 usage). Materials and meals are extra.'
          },
          source: { ko: 'こども家庭庁 (아동가정청)', en: 'Children and Families Agency' },
          url: 'https://www.cfa.go.jp/policies/kokoseido/mushouka/about'
        }
      ]
    },
    DE: {
      items: [
        {
          id: 'de-kindergeld', ages: ['baby', 'toddler', 'kids'],
          title: { ko: '자녀수당 (Kindergeld)', en: 'Child Benefit (Kindergeld)' },
          amount: { ko: '자녀 1명당 월 259유로 (2026년 1월~)', en: '€259 per child per month (from January 2026)' },
          desc: {
            ko: '소득과 관계없이 모든 자녀에게 지급해요. 원칙적으로 18세까지, 학업·직업훈련 중이면 25세까지, 구직 중이면 21세까지 받을 수 있어요. 온라인 또는 Familienkasse에서 신청해요. 2026년 1월에 4유로 인상돼 기존 수급자는 별도 신청 없이 자동 인상돼요.',
            en: 'Paid for every child regardless of income. Generally until age 18, up to 25 in education or training and 21 if seeking work. Apply online or at the Familienkasse. It rose by €4 to €259 in January 2026; existing recipients were adjusted automatically.'
          },
          source: { ko: '연방고용청 · Familienkasse', en: 'Federal Employment Agency · Familienkasse' },
          url: 'https://www.arbeitsagentur.de/familie-und-kinder/infos-rund-um-kindergeld/kindergeld-anspruch-hoehe-dauer'
        },
        {
          id: 'de-elterngeld', ages: ['pregnancy', 'baby'],
          title: { ko: '부모급여 (Elterngeld)', en: 'Parental Allowance (Elterngeld)' },
          amount: { ko: '월 300~1,800유로 (출산 전 순소득의 65%) · 부모 합계 14개월', en: '€300–€1,800 a month (65% of prior net income) · 14 months shared between parents' },
          desc: {
            ko: '출산 후 육아휴직을 쓰는 부모에게 지급해요. Basiselterngeld는 출산 전 순소득의 65%(최소 300·최대 1,800유로)이고, 부모가 합쳐 최대 14개월(각 최소 2개월, 한 명만 받으면 12개월) 쓸 수 있어요. 2025년 4월 1일 이후 출생아부터는 과세소득이 연 175,000유로를 넘는 부모는 대상이 아니에요.',
            en: 'For parents taking parental leave after birth. Basiselterngeld is 65% of previous net income (minimum €300, maximum €1,800); parents can share up to 14 months (at least 2 months each, 12 months for one parent alone). For births from 1 April 2025, parents with taxable income over €175,000 are not eligible.'
          },
          source: { ko: 'BMBFSFJ · Familienportal', en: 'BMBFSFJ · Familienportal' },
          url: 'https://www.bmbfsfj.bund.de/bmbfsfj/themen/familie/familienleistungen/elterngeld'
        },
        {
          id: 'de-kinderzuschlag', ages: ['baby', 'toddler', 'kids'],
          title: { ko: '아동수당 (Kinderzuschlag)', en: 'Child Supplement (Kinderzuschlag)' },
          amount: { ko: '자녀 1명당 월 최대 297유로 (2026)', en: 'Up to €297 per child per month (2026)' },
          desc: {
            ko: '소득이 가족 전체를 부양하기에 부족하거나 빠듯한 저소득 부모를 위한 추가 지원이에요(최소 소득: 한부모 600유로·부부 900유로 이상). 자녀수당(Kindergeld)과 함께 지급되고, 수급 가구는 학교 급식·체육클럽·Kita 이용료 면제 같은 Bildung und Teilhabe 혜택도 받아요.',
            en: 'Extra support for low-income parents whose earnings do not quite cover the family (minimum income €600 single parent, €900 couple). Paid together with Kindergeld. Recipients also get Bildung und Teilhabe benefits such as school meals, club fees and Kita fee exemption.'
          },
          source: { ko: '연방고용청 · Familienkasse', en: 'Federal Employment Agency · Familienkasse' },
          url: 'https://www.arbeitsagentur.de/familie-und-kinder/kinderzuschlag-verstehen/kinderzuschlag-anspruch-hoehe-dauer'
        }
      ]
    },
    FR: {
      items: [
        {
          id: 'fr-paje-base', ages: ['baby'],
          title: { ko: '유아 돌봄 기본수당 (PAJE allocation de base)', en: 'PAJE Basic Allowance (allocation de base)' },
          amount: { ko: '월 최대 약 198유로 (2026.4 기준 · 소득 조건)', en: 'Up to about €198 a month (from April 2026 · income-tested)' },
          desc: {
            ko: '3세 미만 자녀를 키우는 가구에 소득 조건을 충족하면 지급해요. 맞벌이 부부·자녀 1명 기준 연소득 41,055유로 이하이면 전액(약 198유로), 41,055~49,054유로면 절반이에요. 아이가 3세가 되기 전 달까지 매월 지급돼요.',
            en: 'For households with a child under 3, subject to an income cap. For a couple with two incomes and one child, full rate (about €198) up to €41,055 a year and half rate to €49,054. Paid monthly until the month before the child turns 3.'
          },
          source: { ko: 'CAF · Service-Public', en: 'CAF · Service-Public' },
          url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F2552'
        },
        {
          id: 'fr-prime-naissance', ages: ['pregnancy', 'baby'],
          title: { ko: '출산 축하금 (Prime à la naissance)', en: 'Birth Grant (Prime à la naissance)' },
          amount: { ko: '약 1,093유로 (2026.4 기준 · 1회)', en: 'About €1,093 (from April 2026 · one-off)' },
          desc: {
            ko: '임신 14주 이전에 임신을 신고하고 소득 조건을 충족하면 출생 시 1회 지급해요. 입양의 경우에는 약 2,186유로의 입양 축하금(Prime à l’adoption)이 있어요.',
            en: 'Paid once at birth if the pregnancy was declared within the first 14 weeks and the income cap is met. For adoption there is a Prime à l’adoption of about €2,186.'
          },
          source: { ko: 'CAF', en: 'CAF' },
          url: 'https://www.caf.fr/professionnels/offres-et-services/accompagnement-des-allocataires/bareme-prime-la-naissance-et-allocation-de-base'
        },
        {
          id: 'fr-allocations-familiales', ages: ['baby', 'toddler', 'kids'],
          title: { ko: '가족수당 (allocations familiales)', en: 'Family Allowances (allocations familiales)' },
          amount: { ko: '2자녀 월 152.25유로 · 3자녀 347.32유로 · 추가 1인당 195.07유로 (2026.4~)', en: '2 children €152.25/mo · 3 children €347.32 · €195.07 per extra child (from April 2026)' },
          desc: {
            ko: '20세 미만 자녀가 2명 이상이면 받아요. 소득 구간에 따라 전액·절반·1/4이 지급돼요(2자녀 기준 연소득 79,980유로 이하 전액, 106,604유로까지 절반). 14세 이상 자녀가 있으면 월 76.13유로를 더 받아요(2자녀 가구의 첫째 제외).',
            en: 'For families with two or more children under 20. The amount varies by income band (full, half or quarter; for two children, full up to €79,980 a year, half to €106,604). A supplement of €76.13 a month applies for children aged 14+ (not the eldest in a two-child family).'
          },
          source: { ko: 'CAF · CLEISS', en: 'CAF · CLEISS' },
          url: 'https://www.cleiss.fr/docs/regimes/regime_france6_prestations-familiales.html'
        },
        {
          id: 'fr-cmg', ages: ['baby', 'toddler'],
          title: { ko: '보육 방식 선택 보조 (CMG)', en: 'Childcare Support (CMG)' },
          amount: { ko: '월 최대 약 825~997유로 (2026.4 기준 · 보육 유형·소득별)', en: 'Up to about €825–€997 a month (from April 2026 · by care type and income)' },
          desc: {
            ko: '어린 자녀를 보모(assistante maternelle)·가정 보육·마이크로크레치·육아조합에 맡길 때 보육비를 지원해요. 보육 방식과 소득 구간에 따라 금액이 달라지고, 3~6세는 금액이 줄어요. 3세 미만 자녀 돌봄, 비전형 시간·한부모 가구에 따라 금액이 높아져요.',
            en: 'Helps pay for childcare by a registered childminder, at home, in a micro-crèche or through a childcare association. The amount depends on care type and income, and is lower for ages 3–6. Higher amounts apply for care of children under 3, atypical hours and single-parent families.'
          },
          source: { ko: 'CAF · Service-Public', en: 'CAF · Service-Public' },
          url: 'https://www.service-public.gouv.fr'
        }
      ]
    },
    GB: {
      items: [
        {
          id: 'gb-child-benefit', ages: ['baby', 'toddler', 'kids'],
          title: { ko: '아동수당 (Child Benefit)', en: 'Child Benefit' },
          amount: { ko: '첫째 주 £27.05 (연 £1,406.60) · 추가 자녀 주 £17.90 (연 £930.80) — 2026/27 세금연도', en: 'Eldest/only child £27.05 a week (£1,406.60 a year) · each extra child £17.90 (£930.80) — tax year 2026/27' },
          desc: {
            ko: '16세 미만 자녀(승인된 교육·훈련을 받으면 20세까지)를 키우는 가구에 지급해요. 2026년 4월 6일부터 인상된 금액이 적용돼요. 부모 중 한 명의 소득이 £60,000을 넘으면 High Income Child Benefit Charge로 일부가 환수돼요.',
            en: 'Paid for children under 16 (up to 20 in approved education or training). Rates from 6 April 2026. If either parent earns over £60,000, part of it is clawed back through the High Income Child Benefit Charge.'
          },
          source: { ko: 'HM Revenue & Customs (GOV.UK)', en: 'HM Revenue & Customs (GOV.UK)' },
          url: 'https://www.gov.uk/child-benefit'
        },
        {
          id: 'gb-tax-free-childcare', ages: ['baby', 'toddler', 'kids'],
          title: { ko: '세금 없는 보육 계좌 (Tax-Free Childcare)', en: 'Tax-Free Childcare' },
          amount: { ko: '£8 넣으면 정부가 £2 보탬 · 자녀당 연 최대 £2,000 (장애 아동 £4,000)', en: 'Government adds £2 for every £8 you pay in · up to £2,000 per child a year (£4,000 if disabled)' },
          desc: {
            ko: '11세 이하 자녀(장애 아동은 16세 이하)의 등록 보육비를 계좌로 내면 정부가 20%를 더 넣어줘요. 부모가 일하거나 일을 시작할 예정이고, 부모 각각 조정 순소득이 £100,000 이하일 때 대상이에요.',
            en: 'Pay registered childcare for a child up to 11 (16 if disabled) into a childcare account and the government tops it up by 20%. Parents must be working (or starting work) and each have adjusted net income of £100,000 or less.'
          },
          source: { ko: 'HM Revenue & Customs (GOV.UK)', en: 'HM Revenue & Customs (GOV.UK)' },
          url: 'https://www.gov.uk/tax-free-childcare'
        },
        {
          id: 'gb-free-childcare', ages: ['baby', 'toddler', 'kids'],
          title: { ko: '무료 보육 시간 (Free childcare)', en: 'Free Childcare Hours' },
          amount: { ko: '근로 부모 자녀 9개월~4세 주 30시간 무료 · 3~4세 모든 아동 주 15시간 무료', en: 'Working parents: 30 hours a week free for ages 9 months–4 · all 3–4 year olds: 15 hours a week free' },
          desc: {
            ko: '잉글랜드에서 근로 부모(주 16시간 이상 최저임금 수준 일, 소득 £100,000 이하)는 9개월부터 4세까지 주 30시간 무료 보육을 받을 수 있어요(연 38주). 소득·근로 조건과 상관없이 3~4세 모든 아동은 주 15시간 무료예요. 3개월마다 자격을 다시 확인해야 해요.',
            en: 'In England, working parents (earning at least the National Minimum Wage for 16 hours a week, each under £100,000) can get 30 hours a week free childcare from 9 months to 4 years (38 weeks a year). All 3–4 year olds get 15 hours a week regardless of income. Reconfirm eligibility every 3 months.'
          },
          source: { ko: 'GOV.UK · Childcare Choices', en: 'GOV.UK · Childcare Choices' },
          url: 'https://www.gov.uk/help-with-childcare-costs'
        }
      ]
    },
    CA: {
      items: [
        {
          id: 'ca-ccb', ages: ['baby', 'toddler', 'kids'],
          title: { ko: '캐나다 아동수당 (Canada Child Benefit)', en: 'Canada Child Benefit (CCB)' },
          amount: { ko: '6세 미만 최대 연 $8,157 (월 $679.75) · 6~17세 최대 연 $6,883 (월 $573.58) — 2026.7~2027.6', en: 'Under 6: up to $8,157 a year ($679.75/mo) · age 6–17: up to $6,883 ($573.58/mo) — July 2026–June 2027' },
          desc: {
            ko: '세금이 붙지 않는 월별 아동수당이에요. 가구 조정 순소득 $38,237을 넘으면 감액돼요. 매년 세금 신고를 해야 계속 받을 수 있고, 7월에 전년도 소득 기준으로 금액이 다시 계산돼요.',
            en: 'A tax-free monthly benefit. It starts to be reduced when adjusted family net income is above $38,237. Both parents must file tax returns every year to keep receiving it; the amount is recalculated each July based on the previous year tax return.'
          },
          source: { ko: '캐나다 국세청 (CRA)', en: 'Canada Revenue Agency (CRA)' },
          url: 'https://www.canada.ca/en/revenue-agency/services/forms-publications/publications/t4114/canada-child-benefit.html'
        },
        {
          id: 'ca-provincial-check', ages: ['baby', 'toddler', 'kids'], check: true,
          title: { ko: '주·준주별 추가 육아 지원', en: 'Provincial/Territorial Childcare Support (varies)' },
          amount: { ko: '지자체 확인 필요 (주마다 다름)', en: 'Verify with your province or territory (varies)' },
          desc: {
            ko: '캐나다는 주·준주마다 보육비 지원(예: 일일 $10 보육, 주별 아동수당)과 세금 공제가 달라요. 거주 주 정부의 공식 아동·가족 지원 포털에서 확인해 주세요.',
            en: 'Canadian provinces and territories run their own childcare support (for example $10-a-day child care and provincial child benefits) and tax credits. Check your provincial or territorial government official family benefits portal.'
          },
          source: { ko: 'Canada.ca (주 정부 확인 필요)', en: 'Canada.ca (verify with your province)' },
          url: 'https://www.canada.ca/en/services/benefits/family.html'
        }
      ]
    },
    AU: {
      items: [
        {
          id: 'au-ccs', ages: ['baby', 'toddler', 'kids'],
          title: { ko: '보육비 보조 (Child Care Subsidy)', en: 'Child Care Subsidy (CCS)' },
          amount: { ko: '가구 소득 $88,520 이하 최대 90% 보조 · 소득 $538,520 이상 0%', en: 'Up to 90% subsidy if family income is $88,520 or less · 0% at $538,520+' },
          desc: {
            ko: '승인 보육시설을 이용하는 13세 이하(학교 미취학) 아동이 대상이에요. 소득이 오르면 보조율이 1%씩 줄어들어요($5,000마다). 5세 이하 자녀가 2명 이상이고 가구 소득 $370,727 미만이면 둘째 이후 자녀에게 더 높은 보조율(최대 95%)이 적용돼요. 2026년 7월 6일 기준 요율이에요.',
            en: 'For children up to 13 (not yet in secondary school) in approved care. The subsidy rate drops by 1% for every $5,000 of income above $88,520. Families with more than one child aged 5 or under and income under $370,727 get a higher rate (up to 95%) for second and younger children. Rates from 6 July 2026.'
          },
          source: { ko: 'Services Australia (호주 서비스청)', en: 'Services Australia' },
          url: 'https://www.servicesaustralia.gov.au/child-care-subsidy'
        },
        {
          id: 'au-ftb-a', ages: ['baby', 'toddler', 'kids'],
          title: { ko: '가족세액보조 A (Family Tax Benefit Part A)', en: 'Family Tax Benefit Part A' },
          amount: { ko: '0~12세 자녀 최대 격주 $235.48 (연 $7,110.20) · 13~19세 $306.46', en: 'Ages 0–12: up to $235.48 a fortnight ($7,110.20 a year) · ages 13–19: $306.46' },
          desc: {
            ko: '중·저소득 가구를 위한 자녀 양육 보조금이에요. 자녀 1명당 지급되고, 격주 또는 연말 일시금으로 받을 수 있어요. 금액은 소득 심사에 따라 달라지고, 2026년 9월 20일 기준 요율이에요(연간 금액에는 연말 추가분 $970.90 포함).',
            en: 'A supplementary payment for low- and middle-income families, paid per eligible child, fortnightly or as an annual lump sum. The amount depends on an income test. Rates from 20 September 2026 (annual amounts include the $970.90 end-of-year supplement).'
          },
          source: { ko: 'Services Australia (호주 서비스청)', en: 'Services Australia' },
          url: 'https://www.servicesaustralia.gov.au/family-tax-benefit'
        },
        {
          id: 'au-ftb-b', ages: ['baby', 'toddler', 'kids'],
          title: { ko: '가족세액보조 B (Family Tax Benefit Part B)', en: 'Family Tax Benefit Part B' },
          amount: { ko: '막내 5세 미만 최대 격주 $200.34 (연 $5,701.30) · 5~18세 $139.86', en: 'Youngest child under 5: up to $200.34 a fortnight ($5,701.30 a year) · age 5–18: $139.86' },
          desc: {
            ko: '한부모·조부모·외벌이 등 주 수입자가 한 명인 가구를 위한 보조금이에요. 가장 어린 자녀의 나이로 금액이 정해져요. Parental Leave Pay를 받는 기간에는 받을 수 없어요.',
            en: 'For single parents, grandparents and single-income families. The amount depends on the age of the youngest child. It cannot be paid during a period of Parental Leave Pay.'
          },
          source: { ko: 'Services Australia (호주 서비스청)', en: 'Services Australia' },
          url: 'https://www.servicesaustralia.gov.au/family-tax-benefit'
        },
        {
          id: 'au-parental-leave', ages: ['pregnancy', 'baby'],
          title: { ko: '부모휴가 급여 (Parental Leave Pay)', en: 'Parental Leave Pay' },
          amount: { ko: '2026.7.1 이후 출생·입양 최대 130일(26주) · 하루 $200.94 (세전)', en: 'Births/adoptions from 1 July 2026: up to 130 days (26 weeks) · $200.94 a day before tax' },
          desc: {
            ko: '신생아·입양아를 돌보느라 일을 쉬는 부모에게 급여를 지급해요. 부부 합산 최대 26주(한 명이 최대 22주, 파트너 4주는 예약)이고, 한부모는 26주 전부 받을 수 있어요. 최대 100일까지 지난 날짜로 청구할 수 있고, 출생 후 2년 안에 모두 써야 해요.',
            en: 'Paid to parents taking time off to care for a newborn or adopted child. Couples can access up to 26 weeks combined (up to 22 weeks for one person, with 4 weeks reserved for the partner); single parents get all 26 weeks. Days can be claimed up to 100 days in the past and must be used within 2 years of birth.'
          },
          source: { ko: 'Services Australia (호주 서비스청)', en: 'Services Australia' },
          url: 'https://www.servicesaustralia.gov.au/parental-leave-pay'
        }
      ]
    }
  };

  window.CARELOG_BENEFITS = {
    asOf: '2027-01',
    countries: [
      { code: 'KR', flag: '🇰🇷', name: CN.KR, portal: { name: { ko: '복지로 · 정부24', en: 'Bokjiro · Gov24' }, url: 'https://www.bokjiro.go.kr' } },
      { code: 'US', flag: '🇺🇸', name: CN.US, portal: { name: { ko: 'IRS · USA.gov', en: 'IRS · USA.gov' }, url: 'https://www.irs.gov' } },
      { code: 'JP', flag: '🇯🇵', name: CN.JP, portal: { name: { ko: 'こども家庭庁', en: 'Children and Families Agency' }, url: 'https://www.cfa.go.jp' } },
      { code: 'DE', flag: '🇩🇪', name: CN.DE, portal: { name: { ko: 'Familienportal', en: 'Familienportal' }, url: 'https://familienportal.de' } },
      { code: 'FR', flag: '🇫🇷', name: CN.FR, portal: { name: { ko: 'CAF · Service-Public', en: 'CAF · Service-Public' }, url: 'https://www.caf.fr' } },
      { code: 'GB', flag: '🇬🇧', name: CN.GB, portal: { name: { ko: 'GOV.UK', en: 'GOV.UK' }, url: 'https://www.gov.uk/child-benefit' } },
      { code: 'CA', flag: '🇨🇦', name: CN.CA, portal: { name: { ko: 'Canada.ca', en: 'Canada.ca' }, url: 'https://www.canada.ca/en/services/benefits/family.html' } },
      { code: 'AU', flag: '🇦🇺', name: CN.AU, portal: { name: { ko: 'Services Australia', en: 'Services Australia' }, url: 'https://www.servicesaustralia.gov.au' } }
    ],
    krRegions: [
      { code: 'all', name: RN.all },
      { code: 'seoul', name: RN.seoul },
      { code: 'busan', name: RN.busan },
      { code: 'gyeonggi', name: RN.gyeonggi },
      { code: 'incheon', name: RN.incheon },
      { code: 'daegu', name: RN.daegu },
      { code: 'gwangju', name: RN.gwangju },
      { code: 'daejeon', name: RN.daejeon },
      { code: 'jeju', name: RN.jeju }
    ],
    ages: ['pregnancy', 'baby', 'toddler', 'kids'],
    data: DATA
  };
})();
