/* JJUDROLABS build-mode (auto-detect)
   ------------------------------------------------------------------
   · ?mode=production / ?mode=preview 로 언제든 즉시 전환
   · GitHub Pages·로컬 브라우저(웹 미리보기)에서는 preview
   · Capacitor 등 앱 패키지(네이티브)에서는 production 으로 자동 잠금
     → .aab 빌드에서 Free/Pro 테스트 토글·TEST 배지가 노출되지 않음
   · 출시 빌드에서 한 줄로 강제 잠금하려면 아래 FORCE 를 "production" 으로:
     window.JJUDRO_BUILD_FORCE = "production";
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
  var mode = (q === 'production' || q === 'prod' || q === 'release' || q === 'live' || forced === 'production' || forced === 'prod') ? 'production'
    : (q === 'preview' || q === 'dev' || q === 'test' || q === 'beta' || forced === 'preview') ? 'preview'
    : (webPreview ? 'preview' : 'production');
  window.JJUDRO_BUILD_MODE = mode;
})();
