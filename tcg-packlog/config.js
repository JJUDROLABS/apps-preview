/* JJUDROLABS build-mode (auto-detect)
   ------------------------------------------------------------------
   · 웹 미리보기(GitHub Pages·로컬 브라우저): ?mode=production / ?mode=preview 로 즉시 전환
   · Capacitor 등 앱 패키지(네이티브): 언제나 production
     → URL 에 ?mode=preview 가 붙어도 무시(네이티브 잠금 우회 차단). .aab 빌드에서 테스트 토글·TEST 배지 비노출
   · 출시 빌드에서 한 줄로 강제 잠금: window.JJUDRO_BUILD_FORCE = "production";
     → FORCE=production 은 어떤 쿼리보다도 우선하며, store-assets/build-mode.js 도 이 값을 최우선으로 읽습니다.
   이 파일은 앱 스크립트(store-assets/build-mode.js 포함)보다 먼저 로드되세요. */
(function () {
  var q = '';
  try {
    var m = /[?&]mode=([^&#]*)/.exec(location.search || '');
    q = m ? decodeURIComponent(m[1]).toLowerCase() : '';
  } catch (e) {}
  var forced = String(window.JJUDRO_BUILD_FORCE || '').toLowerCase();
  var cap = false;
  try { cap = !!(window.Capacitor && (window.Capacitor.isNativePlatform ? window.Capacitor.isNativePlatform() : true)); } catch (e) {}
  var host = String(location.hostname || '').toLowerCase();
  var webPreview = /(^|\.)github\.io$/.test(host) || (!cap && (host === 'localhost' || host === '127.0.0.1' || location.protocol === 'file:'));
  var forceProd = (forced === 'production' || forced === 'prod' || forced === 'release' || forced === 'live');
  var mode;
  if (forceProd) mode = 'production';            /* 배포 잠금 — 최우선, URL 무시 */
  else if (cap) mode = 'production';             /* 네이티브 앱 — ?mode=preview 쿼리 무시, 무조건 production */
  else if (q === 'production' || q === 'prod' || q === 'release' || q === 'live') mode = 'production';
  else if (q === 'preview' || q === 'dev' || q === 'test' || q === 'beta') mode = 'preview';
  else if (forced === 'preview' || forced === 'dev' || forced === 'test' || forced === 'beta') mode = 'preview';
  else mode = webPreview ? 'preview' : 'production';
  window.JJUDRO_BUILD_MODE = mode;
  try { document.documentElement.setAttribute('data-build-mode', mode); } catch (e) {}
})();
