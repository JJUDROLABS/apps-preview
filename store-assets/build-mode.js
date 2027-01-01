/*!
 * JJUDROLABS — 공통 빌드 모드 스위치 (build-mode.js)
 * ------------------------------------------------------------------
 * preview(미리보기·테스트 UI 표시) ↔ production(정식 배포·테스트 UI 숨김)
 *
 * 1) URL 로 즉시 전환   :  ?mode=production   /   ?mode=preview
 * 2) 각 앱 config.js    :  window.JJUDRO_BUILD_MODE = "preview";  →  "production";
 * 3) 이 파일 기본값      :  REPO_DEFAULT_MODE = "preview"  (저장소 전체 기본값)
 *
 * 우선순위: FORCE(production)  >  네이티브(Capacitor) = production  >  URL ?mode=  >  config.js  >  REPO_DEFAULT_MODE
 *   · window.JJUDRO_BUILD_FORCE = "production" 이면 어떤 URL ?mode= 값도 무시하고 production (배포 잠금)
 *   · Capacitor 네이티브 앱에서는 ?mode=preview 쿼리가 붙어도 항상 production (잠금 우회 차단)
 *
 * 제공 값
 *   window.JJUDRO_BUILD_MODE = "preview" | "production"
 *   window.JJUDRO_BUILD      = { mode, isProduction(), isPreview() }
 *   <html data-build-mode="preview|production">
 *
 * 공통 숨김 CSS (이 스크립트가 자동 주입)
 *   html[data-build-mode="production"] [data-build-preview-only]    { display:none !important }
 *   html[data-build-mode="preview"]    [data-build-production-only] { display:none !important }
 *
 * 정적 HTML 요소에는 data-build-preview-only 속성만 붙이면 되고,
 * JS 로 그리는 테스트 UI 는 아래처럼 직접 확인합니다.
 *   function isProdBuild() { return String(window.JJUDRO_BUILD_MODE || '').toLowerCase() === 'production'; }
 *   ... (isProdBuild() ? '' : testToggleHtml()) ...
 *
 * ★ 출시 빌드: 각 앱의 config.js 한 줄을 "production" 으로 바꾸면
 *   Free/Pro 테스트 전환 버튼 · TEST 배지 · 테스트 안내가 모두 숨겨집니다.
 *   (config.js 는 build-mode.js 보다 먼저, 앱 스크립트보다 먼저 로드해야 합니다.)
 */
(function () {
  'use strict';
  var REPO_DEFAULT_MODE = 'preview'; /* ← 저장소 전체 기본값: "preview" | "production" */

  function normalize(v) {
    v = String(v == null ? '' : v).trim().toLowerCase();
    if (v === 'production' || v === 'prod' || v === 'release' || v === 'live') return 'production';
    if (v === 'preview' || v === 'dev' || v === 'test' || v === 'beta') return 'preview';
    return '';
  }

  var urlMode = '';
  try {
    var m = /[?&]mode=([^&#]*)/.exec(location.search || '');
    urlMode = normalize(m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : '');
  } catch (e) { urlMode = ''; }

  var forceMode = normalize(window.JJUDRO_BUILD_FORCE);
  var nativeApp = false;
  try { nativeApp = !!(window.Capacitor && (window.Capacitor.isNativePlatform ? window.Capacitor.isNativePlatform() : true)); } catch (e) { nativeApp = false; }

  var cfgMode = normalize(window.JJUDRO_BUILD_MODE) || normalize(window.JJUDRO_BUILD_MODE_DEFAULT);
  var mode;
  if (forceMode === 'production') mode = 'production';   /* 배포 잠금 — 최우선, URL 무시 */
  else if (nativeApp) mode = 'production';                /* 네이티브 앱 — URL ?mode=preview 무시 */
  else mode = urlMode || cfgMode || normalize(REPO_DEFAULT_MODE) || 'preview';

  window.JJUDRO_BUILD_MODE = mode;
  window.JJUDRO_BUILD = {
    mode: mode,
    isProduction: function () { return mode === 'production'; },
    isPreview: function () { return mode !== 'production'; }
  };

  try {
    var doc = document.documentElement;
    doc.setAttribute('data-build-mode', mode);
    var css = ''
      + 'html[data-build-mode="production"] [data-build-preview-only]{display:none!important}'
      + 'html[data-build-mode="preview"] [data-build-production-only]{display:none!important}';
    var st = document.createElement('style');
    st.id = 'jjudro-build-mode-style';
    st.appendChild(document.createTextNode(css));
    (document.head || doc).appendChild(st);
  } catch (e) { /* DOM 이 아직 없으면 무시 (모드 값은 이미 설정됨) */ }
})();
