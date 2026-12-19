# AutoPost Studio — 배포 가이드 (DEPLOY.md)

이 앱은 **빌드가 필요 없는 정적 사이트**입니다. `www/` 폴더 안의 파일만 올리면 바로 서비스됩니다.
서버·데이터베이스·회원가입이 없고, 모든 생성은 방문자 브라우저에서 실행됩니다.

```
www/
├── index.html
├── DEPLOY.md            ← 이 문서 사본 (푸터의 '배포 가이드' 링크)
└── assets/
    ├── styles.css
    ├── app.js           ← 앱 엔진 (대본 생성·카드 캔버스·캘린더·요금제)
    ├── i18n-a.js        ← UI 문구 (한·영·일·중간·중번)
    ├── i18n-b.js        ← UI 문구 (스·독·프·포·베)
    ├── templates-a.js   ← 대본 템플릿 (한·영·일·중간·중번)
    ├── templates-b.js   ← 대본 템플릿 (스·독·프·포·베)
    └── guide.js         ← 3단계 사용 가이드 문구
```

---

## 0. 로컬에서 먼저 확인 (30초)

```bash
cd www
python3 -m http.server 8080
# 브라우저에서 http://localhost:8080
```

`index.html`을 더블클릭해도 대부분 동작하지만, 캘린더 저장(localStorage)과 다운로드를 정확히 확인하려면 위처럼 로컬 서버로 여는 편이 안전합니다.

---

## 1. GitHub Pages로 무료 배포 (@JJUDROLABS)

1. GitHub에서 새 저장소를 만든다 — 이름 예: `autopost-studio`, **Public**.
2. `www/` 폴더 **안의 내용**(index.html, assets/, DEPLOY.md)을 저장소 **루트**에 올린다.
   - 웹에서 올릴 때: `Add file → Upload files` → `www` 폴더 안 파일을 전부 드래그.
   - 터미널에서 올릴 때:
     ```bash
     cd www
     git init
     git remote add origin https://github.com/JJUDROLABS/autopost-studio.git
     git add .
     git commit -m "AutoPost Studio MVP"
     git branch -M main
     git push -u origin main
     ```
3. 저장소 → **Settings → Pages**
   - Source: `Deploy from a branch`
   - Branch: `main` / **`/ (root)`** → Save
4. 1~2분 뒤 주소가 나온다: `https://jjudrolabs.github.io/autopost-studio/`
5. 모바일에서 열어 대본 생성·카드 다운로드까지 확인한다.

> 하위 경로(`/autopost-studio/`)에 올라가도 되도록 모든 링크는 **상대 경로**로 작성되어 있습니다. 별도 설정이 필요 없습니다.

---

## 2. Cloudflare Pages로 배포 (더 빠르고, 도메인 연결 무료)

1. Cloudflare 대시보드 → **Workers & Pages → Create → Pages → Upload assets**.
2. 프로젝트 이름 입력 → `www/` 폴더를 통째로 끌어다 놓고 **Deploy site**.
3. 주소: `https://<project>.pages.dev`
4. (선택) **Custom domains**에서 보유 도메인 연결 — 무료, SSL 자동.
5. Git 연동을 원하면 같은 화면에서 저장소를 연결하고 Build output directory를 `/`로 두면 됩니다(빌드 명령 없음).

---

## 3. 결제 연결 (Lemon Squeezy — 글로벌 카드·세금 자동)

이 앱은 지금 **테스트 모드**입니다. 결제 버튼을 누르면 실제 청구 없이 결제 흐름만 보여 줍니다.

1. [lemonsqueezy.com](https://www.lemonsqueezy.com) 가입 → 스토어 생성.
2. **Products → New product** 로 3개를 만든다 (모두 **Subscription**):

   | 상품 | 가격 | 결제 주기 |
   |---|---|---|
   | Starter | $19 | monthly |
   | Pro | $39 | monthly |
   | Agency | $99 | monthly |

3. 각 상품의 **Checkout link** (`https://<store>.lemonsqueezy.com/checkout/buy/<uuid>`)를 복사한다.
4. `www/assets/app.js` 상단의 한 줄을 채운다:
   ```js
   var CHECKOUT_URL = "https://<store>.lemonsqueezy.com/checkout/buy/<uuid>";
   ```
   (플랜별로 나누려면 같은 파일 `openCheckout()` 안에서 key에 따라 주소를 고르게 바꾸면 됩니다.)
5. **실제 판매로 전환**:
   - `www/assets/app.js` 에서 `testMode: true` → `testMode: false`
   - `www/index.html` 에서 `<input type="checkbox" id="testMode" checked />` 의 `checked` 제거
6. 다시 배포하면 결제 버튼이 실제 결제 페이지를 연다.

> 한국 개인도 사업자 없이 가입할 수 있고, 부가세(VAT)·해외 카드·환불을 Lemon Squeezy가 대신 처리합니다. 수수료는 판매액의 약 5% + 결제 수수료입니다.

### Stripe로 받고 싶다면
Stripe → **Payment Links**에서 구독 상품 3개를 만들고, 같은 방식으로 링크를 연결하면 됩니다. (Stripe는 한국 개인 계정의 해외 판매 세팅이 더 까다롭습니다.)

---

## 4. 도메인 연결

- **GitHub Pages**: Settings → Pages → Custom domain 입력 → DNS에 `CNAME` 레코드 `www` → `jjudrolabs.github.io`.
- **Cloudflare Pages**: Custom domains → 도메인 입력 → 안내되는 CNAME/A 레코드 자동 적용.
- 도메인 예: `autopoststudio.app` (연 약 $12/년). 없으면 `*.pages.dev` 주소를 그대로 써도 됩니다.

---

## 5. 출시 후 체크리스트

- [ ] 휴대폰에서 접속 → 브라우저 언어가 자동으로 잡히는지 (한국어 기기면 한국어)
- [ ] 우측 상단 드롭다운으로 10개 언어 전환 → 요금제 숫자·통화가 바뀌는지
- [ ] 키워드 입력 → 대본 6장면·해시태그·체크리스트 생성
- [ ] 카드 문구 수정 → PNG 다운로드(1080×1080, 1080×1920)
- [ ] 캘린더에 일정 추가 → 새로고침 후에도 남아 있는지 → JSON 백업/복원
- [ ] 결제 버튼 → 실제 결제 페이지 열림 (테스트 모드 해제 후)
- [ ] 문의 메일 주소 `support@autopoststudio.app` 를 실제 주소로 교체 (index.html 푸터·개인정보처리방침 문구)
- [ ] (선택) Cloudflare Web Analytics 또는 GA4 스크립트 추가
- [ ] (선택) Search Console / 네이버 서치어드바이저에 사이트 등록

---

## 6. 비용 요약

| 항목 | 비용 |
|---|---|
| 호스팅 (GitHub Pages / Cloudflare Pages) | 0원 |
| SSL 인증서 | 0원 |
| 도메인 (선택) | 연 1~2만 원 |
| Lemon Squeezy | 판매 시 약 5% + 결제 수수료 |
| OpenAI/Gemini API (선택 기능) | 사용자 본인 키로 과금 (기본 기능은 0원) |

---

## 7. 자주 막히는 곳

- **페이지가 하얗게 나온다** → `assets/` 폴더가 index.html과 같은 위치에 있는지 확인.
- **한글이 네모로 보인다** → 기기 기본 폰트 문제입니다. 앱은 Pretendard → 시스템 한글 폰트 순으로 사용합니다.
- **결제 버튼이 모달만 연다** → 테스트 모드가 켜져 있거나 `CHECKOUT_URL`이 비어 있는 상태입니다.
- **카드 PNG가 저장되지 않는다** → iOS Safari는 다운로드 대신 새 탭에 이미지를 엽니다. 길게 눌러 '사진에 저장'하면 됩니다.
