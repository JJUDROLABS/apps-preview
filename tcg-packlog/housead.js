/* ============================================================
   JJUDRO LABS house ad — free-tier-only slim self-promo banner
   ------------------------------------------------------------
   * Shown ONLY while the app is on its free plan / without a pass.
     The app passes { free: <isFree> } and re-renders when the plan changes,
     so the banner disappears automatically once PRO / a pass is active.
   * No third-party ad SDK, no advertising ID, no analytics, no tracking ID,
     no external requests. It is a plain static HTML strip rendered by this file.
   * Links point ONLY to our own other apps (preview pages now, Google Play
     listing later via PLAY_URLS below), our free web tools, our free Toss
     mini-app, and our official YouTube channels.
     No paid products, no checkout, no external store or promo links (Play F5).
   * After the Google Play release: paste each app's Play listing URL into
     PLAY_URLS — that is the single place to change.
   * Closing the banner hides it for the rest of the browser session.
   ============================================================ */
(function () {
  'use strict';

  var CONFIG = {
    app: 'tcg',
    /* ▼ single switch: Google Play 상세 페이지 URL (비어 있으면 apps-preview 안내 페이지로 연결) */
    PLAY_URLS: { shorthook: '', tcg: '', carelog: '', klocal: '' },
    PREVIEW_BASE: 'https://jjudrolabs.github.io/apps-preview/'
  };

  /* pool: 기록되지않는밤(yt) · 그시절뒷이야기(yt) · OddlyTrue Lab(yt) · ShortHook Studio(app) · 소비·부자 성향 테스트(web) · 배달앱 수수료·마진 계산기(web) · 숨은 지원금 1분 자가진단(web) · 배달수수료마진계산기 (토스 미니앱)(toss) */
  var ITEMS = [{"type": "yt", "ico": "🌙", "title": "기록되지않는밤", "ten": "Night Archive", "url": "https://www.youtube.com/@nightarchive_kr", "ko": "실화 미제사건·불가사의 — 유튜브 공식 채널", "en": "True unsolved cases & mysteries — official YouTube channel"}, {"type": "yt", "ico": "📜", "title": "그시절뒷이야기", "ten": "Old Story", "url": "https://www.youtube.com/@oldstory_kr", "ko": "역사·생활사 이야기 — 유튜브 공식 채널", "en": "Korean history & everyday-life stories — official YouTube channel"}, {"type": "yt", "ico": "🧪", "title": "OddlyTrue Lab", "ten": "OddlyTrue Lab", "url": "https://www.youtube.com/@oddlytrue-lab", "ko": "시청자 즉석 체험형 실험실 — 유튜브 공식 채널", "en": "Try-it-now experiments — official YouTube channel"}, {"type": "app", "appId": "shorthook", "path": "shorthook", "ico": "🎣", "title": "ShortHook Studio", "ko": "숏폼 훅·대본·자막 .srt 생성 (브라우저에서)", "en": "Shorts hooks, scripts & .srt captions"}, {"type": "web", "ico": "🧠", "url": "https://spending-type-test.netlify.app/", "title": "소비·부자 성향 테스트", "ko": "10문항으로 보는 나의 소비 유형 (무료 웹툴)", "en": "10-question spending-style test (free web tool)"}, {"type": "web", "ico": "📊", "url": "https://delivery-margin-calculator.netlify.app/", "title": "배달앱 수수료·마진 계산기", "ko": "배민·쿠팡이츠·요기요·땡겨요 수수료 계산 (무료 웹툴)", "en": "Delivery-app fee & margin calculator (free web tool)"}, {"type": "web", "ico": "💸", "url": "https://my-benefit-finder.netlify.app/", "title": "숨은 지원금 1분 자가진단", "ko": "놓친 정부 지원금·미환급금 1분 확인 (무료 웹툴)", "en": "Check missed benefits & refunds in 1 minute (free web tool)"}, {"type": "toss", "ico": "🧮", "url": "https://minion.toss.im/Xhk4kjzd", "title": "배달수수료마진계산기 (토스 미니앱)", "ko": "4개 배달앱 순수익 10초 비교 — 무료 토스 미니앱", "en": "Compare net profit across 4 delivery apps in 10s — free Toss mini-app"}];

  var LABELS = {"ko": {"ad": "광고 · JJUDRO LABS 무료 추천", "yt": "공식 YouTube 채널", "app": "자사 앱", "toss": "무료 토스 미니앱", "web": "무료 웹툴", "close": "배너 닫기", "aria": "JJUDRO LABS 자사 추천 배너"}, "en": {"ad": "Ad · JJUDRO LABS free picks", "yt": "Official YouTube channel", "app": "Our app", "toss": "Free Toss mini-app", "web": "Free web tool", "close": "Close banner", "aria": "JJUDRO LABS recommendation banner"}, "ja": {"ad": "広告 · JJUDRO LABS 無料おすすめ", "yt": "公式YouTubeチャンネル", "app": "自社アプリ", "toss": "無料Tossミニアプリ", "web": "無料ウェブツール", "close": "バナーを閉じる", "aria": "JJUDRO LABS おすすめバナー"}, "zh-CN": {"ad": "广告 · JJUDRO LABS 免费推荐", "yt": "官方 YouTube 频道", "app": "自家应用", "toss": "免费 Toss 小程序", "web": "免费网页工具", "close": "关闭横幅", "aria": "JJUDRO LABS 推荐横幅"}, "zh-TW": {"ad": "廣告 · JJUDRO LABS 免費推薦", "yt": "官方 YouTube 頻道", "app": "自家應用", "toss": "免費 Toss 小程式", "web": "免費網頁工具", "close": "關閉橫幅", "aria": "JJUDRO LABS 推薦橫幅"}, "es": {"ad": "Anuncio · selección gratuita de JJUDRO LABS", "yt": "Canal oficial de YouTube", "app": "App propia", "toss": "Mini-app gratis de Toss", "web": "Herramienta web gratis", "close": "Cerrar banner", "aria": "Banner de recomendaciones de JJUDRO LABS"}, "de": {"ad": "Anzeige · kostenlose JJUDRO LABS-Tipps", "yt": "Offizieller YouTube-Kanal", "app": "Eigene App", "toss": "Kostenlose Toss-Mini-App", "web": "Kostenloses Web-Tool", "close": "Banner schließen", "aria": "JJUDRO LABS Empfehlungsbanner"}, "fr": {"ad": "Annonce · sélection gratuite JJUDRO LABS", "yt": "Chaîne YouTube officielle", "app": "Notre app", "toss": "Mini-app Toss gratuite", "web": "Outil web gratuit", "close": "Fermer le bandeau", "aria": "Bandeau de recommandations JJUDRO LABS"}, "pt": {"ad": "Anúncio · seleção gratuita JJUDRO LABS", "yt": "Canal oficial no YouTube", "app": "App nosso", "toss": "Mini-app grátis da Toss", "web": "Ferramenta web grátis", "close": "Fechar banner", "aria": "Banner de recomendações JJUDRO LABS"}, "vi": {"ad": "Quảng cáo · gợi ý miễn phí của JJUDRO LABS", "yt": "Kênh YouTube chính thức", "app": "Ứng dụng của chúng tôi", "toss": "Mini-app Toss miễn phí", "web": "Công cụ web miễn phí", "close": "Đóng banner", "aria": "Banner gợi ý JJUDRO LABS"}};

  function resolveUrl(it) {
    if (it.type !== 'app') return it.url;
    var play = CONFIG.PLAY_URLS[it.appId];
    if (play) return play;
    return CONFIG.PREVIEW_BASE + it.path + '/';
  }
  function langPack(lang) {
    return LABELS[lang] || LABELS.en || LABELS.ko;
  }
  var mem = { dismissed: false, idx: 0 };
  function ssGet(k) { try { return window.sessionStorage.getItem(k); } catch (e) { return null; } }
  function ssSet(k, v) { try { window.sessionStorage.setItem(k, v); } catch (e) {} }
  function isDismissed() {
    if (mem.dismissed) return true;
    if (ssGet('jjhouse.dismissed') === '1') { mem.dismissed = true; return true; }
    return false;
  }
  function dismiss() { mem.dismissed = true; ssSet('jjhouse.dismissed', '1'); }
  function nextIndex() {
    var raw = parseInt(ssGet('jjhouse.idx.' + CONFIG.app) || '0', 10);
    var i = isNaN(raw) ? 0 : raw;
    ssSet('jjhouse.idx.' + CONFIG.app, String((i + 1) % ITEMS.length));
    return i % ITEMS.length;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* opts: { free: boolean, lang: 'ko'|'en'|... } */
  function html(opts) {
    opts = opts || {};
    if (!opts.free) return '';          /* PRO / pass active → nothing at all */
    if (isDismissed()) return '';
    var lang = opts.lang || 'ko';
    var lb = langPack(lang);
    var it = ITEMS[nextIndex()];
    var url = resolveUrl(it);
    var desc = (lang === 'ko') ? it.ko : it.en;
    if (lang !== 'ko' && lang !== 'en' && LABELS[lang]) {
      /* item titles are brand names; descriptions stay in English for other languages */
    }
    var typeLabel = lb[it.type] || lb.web;
    return '<div class="house-ad" id="houseAd" data-house-ad="' + esc(CONFIG.app) + '" data-ad-type="' + esc(it.type) + '" role="complementary" aria-label="' + esc(lb.aria) + '">' +
      '<a class="ha-link" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer" data-housead-link="1" data-ad-type="' + esc(it.type) + '">' +
        '<span class="ha-ico" aria-hidden="true">' + it.ico + '</span>' +
        '<span class="ha-txt">' +
          '<span class="ha-label">' + esc(lb.ad) + ' · ' + esc(typeLabel) + '</span>' +
          '<span class="ha-title">' + esc((lang === 'ko' && it.title) ? it.title : (it.ten || it.title)) + '</span>' +
          '<span class="ha-desc">' + esc(desc) + '</span>' +
        '</span>' +
        '<span class="ha-go" aria-hidden="true">↗</span>' +
      '</a>' +
      '<button type="button" class="ha-close" data-housead-close="1" aria-label="' + esc(lb.close) + '">×</button>' +
    '</div>';
  }

  /* one delegated listener for the × button (works with innerHTML re-renders) */
  if (document.addEventListener) {
    document.addEventListener('click', function (e) {
      var t = e.target;
      var btn = t && t.closest ? t.closest('[data-housead-close]') : null;
      if (!btn) return;
      e.preventDefault();
      dismiss();
      var el = btn.closest ? btn.closest('.house-ad') : null;
      if (el && el.parentNode) el.parentNode.removeChild(el);
    });
  }

  window.HouseAd = { html: html, dismiss: dismiss, config: CONFIG, items: ITEMS };
})();
