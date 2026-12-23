# store-assets — Google Play 출시 에셋 & preview/production 스위치

Google Play 스토어 출시 준비(초기 비용 0원)를 위한 공용 폴더입니다.

```
store-assets/
├── build-mode.js                ← 공통 빌드 모드 스위치 (preview ↔ production)
├── README.md                    ← 이 문서
├── icons/                       ← 512×512 스토어 아이콘 7종 (PNG)
├── feature-graphics/            ← 1024×500 피처 그래픽 배너 7종 (PNG)
└── tools/generate_feature_graphics.py   ← 배너 재생성 스크립트 (Playwright)
```

법무 페이지는 `../legal/` 에 있습니다 (`privacy.html`, `delete-data.html`, `terms.html`).

- 허브: https://jjudrolabs.github.io/apps-preview/
- 개인정보처리방침: https://jjudrolabs.github.io/apps-preview/legal/privacy.html
- 데이터 삭제 안내: https://jjudrolabs.github.io/apps-preview/legal/delete-data.html
- 이용약관(초안): https://jjudrolabs.github.io/apps-preview/legal/terms.html

---

## 1. preview / production 스위치 (`build-mode.js`)

앱마다 테스트용 **`Free / Pro 테스트 전환` 버튼**, **TEST 배지**, **테스트 모드 토글**, 테스트 안내 문구가 들어 있습니다.
스토어 심사 전에는 이 UI가 보이면 안 되므로, 한 줄 설정으로 전부 숨기는 공통 스위치를 두었습니다.

### 우선순위
1. **URL 쿼리** `?mode=production` / `?mode=preview` (가장 강함 — 확인용 임시 전환)
2. **각 앱 `config.js` 한 줄** `window.JJUDRO_BUILD_MODE = "preview" | "production";`
3. `store-assets/build-mode.js` 상단 `REPO_DEFAULT_MODE = "preview"` (저장소 전체 기본값)

### 사용법

**임시 확인 (URL):**
```
https://jjudrolabs.github.io/apps-preview/?mode=production
https://jjudrolabs.github.io/apps-preview/aibit/?mode=production
https://jjudrolabs.github.io/apps-preview/carelog/?mode=preview      ← preview로 되돌리기
```
허브를 production으로 열면 앱 카드 링크에도 `?mode=production` 이 자동으로 붙습니다.

**출시 빌드 (config.js 한 줄):** 각 앱 폴더(허브는 루트)의 `config.js` 를 엽니다.
```js
// aibit/config.js
window.JJUDRO_BUILD_MODE = "preview";   →   window.JJUDRO_BUILD_MODE = "production";
```
대상 파일:
```
config.js              (허브)
aibit/config.js
carelog/config.js
voiceflow/config.js
bizpocket/config.js
tcg-packlog/config.js
k-local-pass/config.js
autopost-studio/config.js
```

### 로딩 순서 (각 `index.html` 의 `<head>`, 앱 스크립트보다 먼저)
```html
<script src="./config.js"></script>
<script src="../store-assets/build-mode.js"></script>   <!-- 허브는 ./store-assets/build-mode.js -->
```
> **Capacitor / Android 패키징 시** — 각 앱 `www/` 폴더만 따로 빌드하면 `../store-assets/build-mode.js` 가 없을 수 있습니다.
> 그래서 각 `index.html` 의 `<head>` 에는 `build-mode.js` 가 없을 때(config.js / `?mode=` 만으로) 동일하게 동작하는 **인라인 fallback 스크립트**가 함께 들어 있습니다.
> (그래도 깔끔하게 쓰려면 `store-assets/build-mode.js` 를 해당 `www/` 루트로 복사하고 `<script src="./build-mode.js"></script>` 로 바꾸면 됩니다.)
> 앱 JS는 `window.JJUDRO_BUILD_MODE` 를 직접 확인하므로, `config.js` 가 `"production"` 이면 테스트 UI는 그대로 숨겨집니다.

### 스위치가 하는 일
- `window.JJUDRO_BUILD_MODE = "preview" | "production"`
- `window.JJUDRO_BUILD = { mode, isProduction(), isPreview() }`
- `<html data-build-mode="production">` + 공통 숨김 CSS 자동 주입
  - `html[data-build-mode="production"] [data-build-preview-only] { display:none !important; }`
  - `html[data-build-mode="preview"] [data-build-production-only] { display:none !important; }`
- 앱 JS 는 `isProdBuild()` 로 테스트 UI 렌더링을 건너뜁니다.

### production 모드에서 숨겨지는 것 (앱별)

| 앱 | 숨겨지는 테스트 UI |
|---|---|
| **허브** `index.html` | `● PREVIEW BUILD · 테스트 버전` 배지(대신 `● LIVE APPS · 정식 버전`), 테스트 안내 문단, AIBIT 카드의 “PlayBillingBridge 테스트 모드”, `테스트 열기 →` → `열기 →`, 앱 링크에 `?mode=production` 자동 부착 |
| **AIBIT** | 더보기 → 코인·PRO 의 `테스트 모드` 카드(`#proTestToggle` 스위치·안내), PRO 활성 카드의 `테스트 모드 해제` 버튼, 구매 모달의 “테스트 모드라 실제 결제는 없어요” 줄·`(테스트)` 버튼/토스트 문구 |
| **CareLog** | 더보기 → 결제의 `Free / Pro 테스트 전환` 행(TEST 배지), `테스트 모드 (가상 결제)` 스위치 행, 요금제 시트의 `🧪 테스트: Pro로 바로 전환` 버튼·테스트 안내 |
| **VoiceFlow** | 위와 동일 |
| **BizPocket** | 위와 동일 |
| **K-Local Pass** | 패스 탭의 `🧪 테스트 모드 (가상 결제)` 스위치 행·`test-on` 안내, 활성 패스의 `TEST` 태그·`테스트 패스 해지` 버튼, 결제 불가 시트의 `테스트 모드 켜기` 버튼 |
| **TCG PackLog Pro** | 더보기의 `#testCard` 전체 (`Free / Pro 테스트 전환`, `Billing test mode`, `Billing status`) + production에서는 `settings.admin`(테스트 Pro) 무시 |
| **AutoPost Studio** | 요금제의 `테스트 모드` 체크박스, `Free / Pro 테스트 전환` 행(`#testPlanRow`), 테스트 안내 문구(`pricing.testHint`). production에서는 `state.testMode = false` |

함께 각 앱의 서비스 워커(`sw.js`) 캐시 버전을 올려 두어, 기존 방문자에게도 새 `index.html`·`config.js` 가 바로 반영됩니다.

> **아직 남은 테스트 표현** (전체 카피 감사는 별도 작업): 일부 FAQ 답변(`faq.a5` 등)과 결제 불가 안내(`pay.unavailable` / `pass.unavailable`),
> AIBIT 보상형 광고 시뮬레이션 문구(`ad.title`, `ad.sim`), AutoPost Studio 체크아웃 모달(`checkout.*`)에는 “테스트” 표현이 남아 있습니다.
> 실제 Google Play Billing·AdMob을 연결할 때 함께 정리해야 합니다.

---

## 2. 스토어 그래픽 에셋 (7종 전부)

| 앱 | 512×512 아이콘 | 1024×500 피처 그래픽 | 비고 |
|---|---|---|---|
| CareLog | `icons/carelog-icon-512.png` | `feature-graphics/carelog-feature-1024x500.png` | 기존 아이콘 규격 검증 후 복사 |
| VoiceFlow | `icons/voiceflow-icon-512.png` | `feature-graphics/voiceflow-feature-1024x500.png` | 기존 아이콘 규격 검증 후 복사 |
| BizPocket | `icons/bizpocket-icon-512.png` | `feature-graphics/bizpocket-feature-1024x500.png` | 기존 아이콘 규격 검증 후 복사 |
| TCG PackLog Pro | `icons/tcg-packlog-pro-icon-512.png` | `feature-graphics/tcg-packlog-pro-feature-1024x500.png` | 기존 아이콘 규격 검증 후 복사 |
| K-Local Pass | `icons/k-local-pass-icon-512.png` | `feature-graphics/k-local-pass-feature-1024x500.png` | 기존 아이콘 규격 검증 후 복사 |
| AIBIT | `icons/aibit-icon-512.png` | `feature-graphics/aibit-feature-1024x500.png` | 기존 아이콘 규격 검증 후 복사 |
| AutoPost Studio | `icons/autopost-studio-icon-512.png` | `feature-graphics/autopost-studio-feature-1024x500.png` | **아이콘 신규 생성** (인디고 플레이 버튼, 512×512 RGBA) |

규격: 아이콘 512×512 PNG (Play Console 앱 아이콘), 피처 그래픽 1024×500 PNG (Play Console 기능 그래픽).
배너는 Play 정책에 맞춰 기기 프레임·평점·다운로드 유도 문구 없이 앱 이름·핵심 문장·특징 칩만 담았습니다.

재생성 (Playwright Chromium 환경):
```bash
python3 store-assets/tools/generate_feature_graphics.py
```

---

## 3. Play Console 제출 체크리스트 (0원)

1. **개인정보처리방침 URL**: Play Console → 앱 콘텐츠 → 개인정보처리방침 →
   `https://jjudrolabs.github.io/apps-preview/legal/privacy.html` (+ English는 `?lang=en`)
2. **데이터 안전(Data safety)**: “수집하지 않음 · 공유하지 않음 · 암호화 불필요 · 삭제 요청 가능” —
   앱 데이터는 기기 localStorage에만 저장됩니다. (광고·결제 SDK 연동 시 갱신)
3. **계정 삭제 URL(해당 시)**: `https://jjudrolabs.github.io/apps-preview/legal/delete-data.html`
4. **스토어 등록 에셋**: 위 표의 512 아이콘 + 1024×500 피처 그래픽을 앱별로 업로드.
5. **빌드 모드 확인**: 출시 빌드 전 각 앱 `config.js` → `"production"` (또는 Capacitor `www` 빌드에서 동일 설정) 확인 후
   `?mode=production` 에서 테스트 UI가 숨겨지는지 QA 실행.
6. **남은 실제 연동**: Google Play Billing 실결제 연결, AdMob(도입 시 방침·데이터 안전 갱신), 개인 개발자 계정 비공개 테스트(12명·14일).
