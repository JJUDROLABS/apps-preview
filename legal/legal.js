/* JJUDROLABS — 공통 법무 페이지 언어 전환 (한국어 ↔ English)
   사용법: 요소에 data-lang-block="ko" | "en" 을 붙이면 해당 언어일 때만 보입니다.
           버튼에 data-set-lang="ko" | "en".
   기본 언어: URL ?lang=en|ko > localStorage(jjudro.legal.lang) > 브라우저 언어(ko면 ko, 그 외 en) */
(function () {
  'use strict';
  var KEY = 'jjudro.legal.lang';
  var LANGS = ['ko', 'en'];

  function norm(v) {
    v = String(v || '').toLowerCase();
    if (v.indexOf('ko') === 0) return 'ko';
    if (v.indexOf('en') === 0) return 'en';
    return '';
  }

  function pickLang() {
    var q = '';
    try {
      var m = /[?&]lang=([^&#]*)/.exec(location.search || '');
      q = norm(m ? decodeURIComponent(m[1]) : '');
    } catch (e) { q = ''; }
    var saved = '';
    try { saved = norm(localStorage.getItem(KEY)); } catch (e) { saved = ''; }
    var nav = norm((navigator.language || 'ko'));
    return q || saved || nav || 'ko';
  }

  var current = pickLang();

  function apply(lang) {
    current = LANGS.indexOf(lang) >= 0 ? lang : 'ko';
    try { localStorage.setItem(KEY, current); } catch (e) {}
    document.documentElement.lang = current;
    var blocks = document.querySelectorAll('[data-lang-block]');
    Array.prototype.forEach.call(blocks, function (el) {
      var isMatch = el.getAttribute('data-lang-block') === current;
      if (isMatch) el.removeAttribute('hidden');
      else el.setAttribute('hidden', '');
    });
    var btns = document.querySelectorAll('[data-set-lang]');
    Array.prototype.forEach.call(btns, function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-set-lang') === current ? 'true' : 'false');
    });
    /* keep ?lang= in sync without reloading */
    try {
      var u = new URL(location.href);
      if (u.searchParams.has('lang')) {
        u.searchParams.set('lang', current);
        history.replaceState(null, '', u.toString());
      }
    } catch (e) {}
  }

  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-set-lang]') : null;
    if (!b) return;
    e.preventDefault();
    apply(b.getAttribute('data-set-lang'));
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { apply(current); });
  } else {
    apply(current);
  }
})();
