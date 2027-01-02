# JJUDRO LABS 통합 링크 허브 (2026-12-30)

모바일 우선(9:16) 링크 허브 1장 + 스레드·인스타 첨부용 요약 인포그래픽 1장.
순수 정적 파일이라 **빌드 도구 없이** 그대로 GitHub Pages에 올리면 동작합니다.

## 1. 파일 구성

```
jjudro_linkhub_20261230/
├── index.html                        # 링크 허브 (모바일 390 기준, 데스크톱은 중앙 448px 카드)
├── data.json                         # ★ 링크·문구·상태를 모두 이 파일 하나에서 관리
├── README.md                         # 이 문서
├── assets/                           # 특가 카드 상품 썸네일(로컬 WebP 512~520px, 흰 배경)
│   ├── deal-iriver-charger.webp      # featured-1 아이리버 25W 2포트 충전기
│   ├── deal-airpods5.webp            # featured-2 Apple 2026 에어팟 5
│   ├── deal-switch2-select-one.webp  # featured-3 닌텐도 스위치2 Select One 세트
│   └── deal-lego-75639.webp          # featured-4 레고 원피스 75639 고잉 메리호
├── jjudro_lineup_summary_1080x1350.png  # SNS 첨부용 4:5 인포그래픽 (1080×1350)
├── hub_top_toss3.png                 # 390×844 모바일 상단 캡처(헤더 → ① 토스 대표 3종 최상단)
├── hub_top_reordered.png             # (이전 배치) 제휴 쇼핑몰 최상단 캡처
├── hub_affiliate_check.png           # 제휴 섹션(쇼핑몰 4+3 · 특가 슬롯 4칸, 더 보기 펼침) 확인용
├── hub_mobile_top.png                # (이전 배치) 390×844 상단
├── hub_mobile_mid.png                # (이전 배치) 390×844 중단(유튜브 섹션)
├── hub_mobile_full.png               # (이전 배치) 390×전체 높이
└── tools/
    ├── sync_inline_data.py           # data.json → index.html 인라인 폴백 주입
    ├── qa_linkhub.py                 # 자동 검증(콘솔에러·카드수·링크 HTTP·캡처 3장)
    ├── infographic_source.html       # 인포그래픽 원본(1080×1350)
    ├── render_infographic.py         # 인포그래픽 PNG 렌더
    └── qa_report_linkhub.txt         # 최근 검증 로그
```

- `index.html`은 **온라인에서는 `data.json`을 fetch**하고, `data.json`이 없거나 `file://`로 열면 **내장된 `window.__HUB_DATA__` 스냅샷**으로 그립니다. 둘 중 하나만 있어도 화면이 깨지지 않습니다.

## 2. GitHub Pages 배포 (약 2분)

### A. 이 저장소(`apps-preview`)에 하위 폴더로 올리는 경우
1. 이 폴더를 저장소 안 `linkhub/` 로 그대로 복사 (index.html·data.json만 있어도 동작)
2. `git add linkhub && git commit -m "linkhub" && git push`
3. `https://jjudrolabs.github.io/apps-preview/linkhub/` 로 접속 확인

### B. 별도 저장소(권장: `linkhub` 같은 이름)로 올리는 경우
1. 새 저장소 생성 → 이 폴더 안의 `index.html`, `data.json`, `screenshots/` 저장
2. Settings → Pages → Source: `Deploy from a branch` / Branch: `main` / 폴더: `/ (root)` → Save
3. 1~2분 뒤 `https://<계정>.github.io/<저장소>/` 접속

> 유튜브 채널 소개·프로필 링크 길이를 줄이고 싶으면 이 Pages 주소를 쓰면 됩니다.

## 3. 링크·문구 교체 방법 (가장 중요)

**`data.json`만 고치면 됩니다.** 수정 후 아래를 한 번 실행하면 `file://` 오프라인용 스냅샷까지 같이 맞춰집니다.

```bash
python3 tools/sync_inline_data.py     # data.json → index.html 인라인 폴백 주입
python3 -m json.tool data.json        # JSON 문법 검사(오류 없으면 그대로 출력)
python3 tools/qa_linkhub.py           # 카드 수·링크 응답·콘솔 에러·스크린샷 재검증
```

### 토스 미니앱 상태값
| `status` | 화면 표시 | 링크 동작 |
|---|---|---|
| `live` | `LIVE · 바로 열기` | `url` 로 즉시 이동 (강조 카드) |
| `live_search` | `LIVE · 토스 검색` | `url`이 비어 있으면 **비링크 카드**(깨진 링크 0) |
| `review` | `심사 중` | 링크 없음 |
| `pending` | `오픈 예정` | 링크 없음 |

- **최상단 대표 3종**은 `toss.apps[]`에서 `"focus": true` + `"rank": 1|2|3` 을 준 앱이 순서대로 `토스 대표 3종 · 검색어 복사` 카드로 나옵니다(검색어 복사 버튼 포함 — `toss.copyLabel`·`toss.copiedLabel`).
- `url`이 있는 LIVE 앱은 모두 **공식 링크 바로 열기** 카드로 나옵니다(`"featured": true` 우선 정렬, 현재 `배달수수료마진계산기`·`에러666 기록실` 2종).
- 나머지 LIVE 앱과 `review`/`pending` 앱은 접이식 `더 보기`(`<details id="tossMore">`) 안 2열 그리드에 들어갑니다.

- 승인·출시된 앱의 공유 링크(`https://minion.toss.im/XXXX`)를 받으면 해당 앱의 `url`에 넣고 `status`를 `live_search`로 두면 **배지가 자동으로 `LIVE · 바로 열기`로 바뀌고 카드가 링크**가 됩니다.
- 상단 요약(`토스 미니앱 LIVE N종 · 심사 중 M종`)과 섹션 카운트는 **`status` 값에서 자동 계산**되므로 따로 숫자를 고칠 필요가 없습니다.

### 그 밖의 슬롯
- `socials[].url` — 비우면 핸들만 표시(링크 없음)
- `affiliates.items[]` — **③ 제휴 쇼핑몰 · 오늘의 특가** 안의 상단 고정 4곳(쿠팡·네이버쇼핑·올리브영·무신사) 슬롯. `subitems[]`는 카드 안 서브 칩(쿠팡: `쿠팡 홈 바로가기`·`골드박스 오늘의 특가`, 네이버쇼핑: `쇼핑 커넥트`).
  - `subitems[].url` + `status: "live"` 를 넣으면 그 칩이 **개별 제휴 링크**(`a.aff-chip-live`, `target="_blank" rel="noopener noreferrer sponsored"`)로 바뀌고, 카드에는 `LIVE` 배지가 붙습니다. 카드 전체를 한 링크로 쓰려면 `items[].url` + `status: "live"` 를 쓰면 됩니다.
  - `affiliates.coupangDisclosure` — 쿠팡 파트너스 링크 **바로 위**에 뜨는 공정위 대가성 고지 블록(`label`·`text`). 현재 문구: `이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.`
- `affiliates.moreItems[]` — 접이식 `<details>` `더 보기` 3곳(알리익스프레스·G마켓·11번가) 슬롯.
- `affiliates.items[].url` + `status: "live"` — 제휴 링크가 열리면 `url`을 넣고 `status`를 `live`로. 그 전에는 `준비 중` 배지·비링크 유지. `affiliates.disclosure`는 섹션 하단의 대가성 문구입니다.
- `affiliates.featuredDeals[]` — **🔥 오늘의 특가·추천 제품** 2×2 슬롯 4칸(아래 표 참고).
- `affiliates.mallsLabel`·`featuredTitle`·`featuredEmpty`·`featuredNote` — 위 블록의 라벨·빈 카드 문구. 제목 `affiliates.title`은 `오늘의 꿀딜 & 제휴 쇼핑몰`.
- `youtube.channels[]`의 `id: "kkuldeal"`(`featured: true`) 채널에 `latest[]`(최신 영상: `id`·`kind`·`kindKey`·`when`·`title`·`url`·`thumb`)를 넣으면 유튜브 섹션 상단에 `최신 영상` 목록이 나옵니다. `youtube.latestLabel`·`youtube.othersLabel`은 라벨입니다.
- `store.*` — 크몽 `kmong[]`, 글로벌 앱 `globalApps[]`, `autoflowKit`, `rapidapi`, Polar 키트 `polar.kits[]`
- `collab.*` — 동네 매장·협업 배너 슬롯(현재 「차림상」 자리, `준비 중`)

### 페이지 순서 (2026-12-30 토스 대표 3종 최상단 재배치)
1. 브랜드 헤더(브랜드·SNS·비즈니스 문의 · `AI 1인 자동화 창업 11일차` · `현재 누적 수익 0원` 칩)
2. 상단 요약 카운트(토스 미니앱 LIVE/심사 중)
3. **① 토스 대표 무료 미니앱 집중 3종** — `오늘의꿀딜마감판` · `오늘의일진한줄` · `지원금마감판` 검색어 복사 카드 → `배달수수료마진계산기` · `에러666 기록실` 공식 링크 바로 열기 카드 2장 → 접이식 `더 보기`(나머지 LIVE 8종 + 심사 중 1종 `월급저축순위`)
4. **② 유튜브 채널** — 꿀딜연구소(최신 12/30 롱폼 `jb20oYYlyYA` · 쇼츠 `JZ2-USCXysg` · 번외 쇼츠 `CWROB2EdO6o`) → 함께 운영하는 채널 5개(키즈 채널 제외)
5. **③ 제휴 쇼핑몰 · 오늘의 특가** — 쿠팡 파트너스 고지(대가성 문구) → 제휴 쇼핑몰 4곳 + 더 보기 3곳 → 🔥 오늘의 특가·추천 제품 2×2 → 하단 대가성 문구
6. **④ 무료 웹툴 3종** → 판매 상품(크몽 8+3 · 해외 Polar.sh · AutoFlow Kit)
7. 동네 매장 제휴 · 협업 배너/문의 → 푸터

### 🔥 오늘의 특가·추천 제품 슬롯 (`affiliates.featuredDeals[]`)
- 빈 칸은 `status: "empty"` — 화면에 `특가 제품 준비 중 · 승인 후 자동 반영`만 표시하며 가짜 상품·가격·깨진 링크는 넣지 않습니다.
- 2026-12-31 현재 **4칸 모두 쿠팡 파트너스 특가 상품(`status: "live"`)** 으로 연결되어 있습니다(아래 표·섹션 5 참고). 상품 교체 시엔 해당 칸의 `name`·`url`만 바꾸면 됩니다.
- 상품명은 `link.coupang.com` 단축 링크의 `redirectWebUrl`에서 읽은 `productId`·`itemId`를 공개 가격추적 페이지에서 대조해 확인했습니다. **가격은 변동되므로 비워 두었고, `price`가 비면 `cta`(실시간 특가 보기)가 대신 표시됩니다.**
- **상품 이미지(2027-01-02 추가)**: 각 카드 상단 1:1 썸네일 영역에 쿠팡 상품 대표 이미지를 로컬 WebP(`assets/deal-*.webp`, 512~520px)로 저장해 상대 경로로 연결했습니다(외부 핫링크 없음). 흰 배경·`object-fit: contain`·안쪽 패딩 10px이라 잘림 없이 들어가고, 이미지가 없거나 실패하면 기존 🔥 대체 표시(`no-img`)로 돌아갑니다. `오늘의 특가` 배지는 이미지 위가 아니라 본문 태그 행(`쿠팡` 몰 배지 옆)에 표시해 상품 사진을 가리지 않습니다.

| 필드 | 설명 |
|---|---|
| `id` | 슬롯 ID (`featured-1` ~ `featured-4`) |
| `status` | `"empty"`(빈 카드) / `"live"`(상품 카드, `url`·`name` 필수) |
| `name` | 상품명 (2줄 말줄임) |
| `mall` | 쇼핑몰 배지 (예: `쿠팡`, `네이버쇼핑`) |
| `price` / `originalPrice` / `discount` | 판매가 / 정가(취소선) / 할인율 배지 (예: `32%`) |
| `image` | 상품 이미지 경로(로컬 `assets/deal-*.webp` 또는 https URL). 없거나 로드 실패하면 🔥 대체 표시로 전환 |
| `url` | 제휴 링크(https) — `status: "live"`일 때만 카드가 링크로 동작 |
| `badge` | 선택 배지 (예: `오늘의 특가`) — 카드 본문의 몰 배지 옆 태그 행에 표시 |
| `cta` | `price`가 비었을 때 가격 자리에 대신 보일 문구 (예: `실시간 특가 보기`, `rel="noopener noreferrer sponsored"` 링크) |
| `coupangProductId` / `coupangItemId` | 단축 링크가 가리키는 쿠팡 상품번호·옵션번호(기록용, 화면 미표시) |

### 지켜야 하는 규칙
- **키즈 채널은 이 허브·인포그래픽에 넣지 않습니다.** 호러·성인 드라마 채널과 같은 화면에 섞지 않는 안전 분리 원칙이며, 검증 스크립트가 0건을 자동 확인합니다.
- 링크를 넣기 전에 실제 응답을 확인하세요. 확인 전 슬롯은 `url`을 비우고 `준비 중`/`오픈 예정` 배지로 둡니다.

## 4. SNS 인포그래픽 다시 만들기

```bash
python3 tools/render_infographic.py   # tools/infographic_source.html → jjudro_lineup_summary_1080x1350.png
```
- 1080×1350(4:5), RGB. 문구·수치는 `tools/infographic_source.html`에서 직접 수정합니다.
- 한글은 정적 Regular 폰트(Noto Sans CJK KR)만 사용하고 굵기 합성(faux bold)을 쓰지 않아 자간이 뭉개지지 않습니다. 숫자·영문만 실제 Bold.

## 5. 현재 반영된 상태 (2027-01-02 KST)

- **최상단 ① 토스 대표 무료 미니앱 집중 3종**: `오늘의꿀딜마감판` · `오늘의일진한줄` · `지원금마감판`(검색어 복사 버튼) → 공식 링크 바로 열기 **2종**: `배달수수료마진계산기`(`https://minion.toss.im/Xhk4kjzd`) · **`에러666 기록실`**(`https://tossminiapp.com/s/3cwTIPM4`, 2027-01-02 신규 출시 — 90년대 VHS·CRT 심리 공포 라디오 + 단편소설 10편) → 접이식 `더 보기`(나머지 LIVE 8종 + 심사 중 1종 `월급저축순위`) · 토스 미니앱 LIVE 13종
- **② 유튜브 채널**(키즈 채널 제외): 꿀딜연구소 최신 영상 3개(`12/30` 롱폼 `jb20oYYlyYA` · 쇼츠 `JZ2-USCXysg` · 번외 쇼츠 `CWROB2EdO6o`) + 함께 운영하는 채널 5개(Velmora · OddlyTrue Lab · 그시절뒷이야기 · 기록되지않는밤 · 에러666)
- **③ 제휴 쇼핑몰 · 오늘의 특가**: **쿠팡 파트너스 연결 1곳** — `쿠팡` 카드의 `쿠팡 홈 바로가기`(`https://link.coupang.com/a/jVtFeoooJE` · ctag `HOME`)·`골드박스 오늘의 특가`(`https://link.coupang.com/a/jVtC3UMI6C` · ctag `GOLDBOX`) 두 버튼이 `rel="noopener noreferrer sponsored"` 링크로 열립니다. 나머지 6곳(`네이버쇼핑`·`올리브영`·`무신사` + 접이식 `알리익스프레스`·`G마켓`·`11번가`)은 비링크 `준비 중`. 🔥 특가·추천 제품 슬롯 4칸은 **현재 4/4 LIVE**(빈 카드 0)로, 모두 쿠팡 파트너스 특가 단축 링크(`rel="noopener noreferrer sponsored"`)이며 **상품 대표 이미지(로컬 WebP 4장) + 상품명 + `실시간 특가 보기`**를 표시합니다(가격은 변동되어 미표기).
  - `featured-1` `아이리버 25W 2포트 초고속 가정용 충전기 + CtoC 케이블 세트` — `https://link.coupang.com/a/jVt4TOAgAm` (productId `8939019740` · itemId `28983228069`)
  - `featured-2` `Apple 2026 에어팟 5 액티브 노이즈 캔슬링 블루투스 이어폰` — `https://link.coupang.com/a/jVtW00bSX6` (productId `9729244277` · itemId `29114723176`)
  - `featured-3` `닌텐도 스위치2 본체 Select One 세트` — `https://link.coupang.com/a/jVt2fIJuvY` (productId `9841996983` · itemId `29481006695`)
  - `featured-4` `레고 원피스 75639 고잉 메리호 해적선` — `https://link.coupang.com/a/jVtUlQVTsO` (productId `8898728502` · itemId `25983239714`)
  - 이미지 출처(2027-01-02, 모두 쿠팡 CDN이 제공하는 해당 상품 대표 이미지): `featured-1` `static.coupangcdn.com/image/retail/images/2026/09/11/12/8/3526ad43-2de9-46e9-8406-d31fe29b1d95.jpg`(주황·1000×1000) · `featured-2` `image11.coupangcdn.com/image/retail/images/2026/09/10/7/7/ce512298-9be6-447c-ab11-3cbcd8c346d2.jpg`(4000×4000) · `featured-3` `image6.coupangcdn.com/image/vendor_inventory/image_audit/prod/2e5c3603e24ec2dfe24fef713110c7ae_1796196221916.png`(1024×1024, 쿠팡 파트너스 상품 이미지 리다이렉트) · `featured-4` `img1a.coupangcdn.com/image/retail/images/2025/07/07/15/2/d9900ecc-8e76-4e2c-84ff-71215d8df49d.png`(900×900). 각 512~520px WebP로 리사이즈해 `assets/`에 저장했습니다.
  - 4개 링크 모두 `lptag=AF7759269` 확인, 상품명은 공개 가격추적 페이지 대조로 확인(쿠팡 상품 페이지는 자동화 접근이 403으로 막혀 직접 읽지 못함). 가격은 변동되므로 표기하지 않습니다. 쿠팡 링크 바로 위에 공정위 대가성 문구(`이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.`)를 고정 노출하고, 섹션 하단에도 같은 문구를 둡니다.
- **④ 무료 웹툴 3종** · 크몽 **8종 판매 중**(심사 중 3종은 상단 표기만) · Polar 디지털 키트 4종 · Founder's Bundle(8종, `$107.92 → $70.15`, `FOUNDER20`) · 글로벌 앱 8종(링크 확인 4 / 준비 중 4) · AutoFlow Kit · RapidAPI(공개 목록 미확인 → `확인 전`)
- 헤더 칩: `AI 1인 자동화 창업 11일차` · `현재 누적 수익 0원` (`"매일 투명 공개"`·`Tiny Wonder World` 미포함)
- 무료 웹툴 3종: 모두 실제 배포 URL 연결(netlify)
- 크몽 **8종 판매 중**(심사 중 3종은 상단 표기만) · Polar 디지털 키트 4종 · Founder's Bundle(8종, `$107.92 → $70.15`, `FOUNDER20`) · 글로벌 앱 8종(링크 확인 4 / 준비 중 4) · AutoFlow Kit · RapidAPI(공개 목록 미확인 → `확인 전`)
- 외부 링크 26개 HTTP 확인 완료(200). Instagram만 서버가 curl을 429로 제한하며, 브라우저 접속은 정상입니다. 쿠팡 특가 단축 링크 4개(`jVt4TOAgAm`·`jVtW00bSX6`·`jVt2fIJuvY`·`jVtUlQVTsO`)도 단발 요청 HTTP 200 및 리다이렉트 대상(위 productId·itemId) 확인 완료.
- 2027-01-02 추가: `에러666 기록실` 공식 링크 `https://tossminiapp.com/s/3cwTIPM4` → `302` `https://minion.toss.im/3cwTIPM4` → `302` `https://tossminiapp.com/d/error666-archive/launch?referrer=appsintoss.common_module_share` → 최종 `200`(페이지 제목 `에러666 기록실 - 토스 미니앱`, GET 기준).
