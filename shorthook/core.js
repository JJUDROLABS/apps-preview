/* ShortHook Studio — core: i18n, state store, modal, toast, clipboard, download, theme */
(function (root) {
  'use strict';

  const STORE_KEY = 'shorthook.v1.state';
  const BYOK_KEY = 'shorthook.v1.byok';
  const DAILY_FREE = 3;
  const SUPPORTED = ['ko', 'en'];

  function todayStr() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  const isProd = (function () {
    try {
      /* config.js / store-assets 가 정한 최종 모드가 우선(네이티브·FORCE=production 이면 URL ?mode=preview 도 무시) */
      const m = String(root.JJUDRO_BUILD_MODE || '').toLowerCase();
      if (m === 'production') return true;
      if (m === 'preview') return false;
      const q = new URLSearchParams(location.search).get('mode');
      return q === 'production' || q === 'prod' || q === 'release' || q === 'live';
    } catch (e) { return false; }
  })();

  /* ------------------------------------------------------------ state */
  function defaultState() {
    return {
      v: 1,
      uiLang: 'ko',
      theme: 'dark',
      pro: false,
      quota: { date: todayStr(), count: 0 },
      history: [],
      current: null,
      byok: { provider: 'none', model: '' },
      lastTab: 'create'
    };
  }

  function loadState() {
    const base = defaultState();
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return base;
      const s = JSON.parse(raw);
      if (!s || typeof s !== 'object') return base;
      const merged = Object.assign(base, s);
      merged.quota = Object.assign({ date: todayStr(), count: 0 }, s.quota || {});
      if (merged.quota.date !== todayStr()) merged.quota = { date: todayStr(), count: 0 };
      merged.byok = Object.assign({ provider: 'none', model: '' }, s.byok || {});
      if (!Array.isArray(merged.history)) merged.history = [];
      if (SUPPORTED.indexOf(merged.uiLang) < 0) merged.uiLang = 'ko';
      if (merged.theme !== 'light' && merged.theme !== 'dark') merged.theme = 'dark';
      return merged;
    } catch (e) { return base; }
  }

  let state = loadState();

  function saveState() {
    /* returns true only when the write really landed in localStorage (QuotaExceeded → false) */
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); return true; } catch (e) { return false; }
  }

  saveState(); /* persist defaults (e.g. daily quota date) on first load */

  function resetQuotaIfNeeded() {
    const t = todayStr();
    if (state.quota.date !== t) { state.quota = { date: t, count: 0 }; saveState(); }
  }

  const Store = {
    get: function () { return state; },
    save: saveState,
    isProd: function () { return isProd; },
    DAILY_FREE: DAILY_FREE,
    quotaLeft: function () { resetQuotaIfNeeded(); return Math.max(0, DAILY_FREE - state.quota.count); },
    // returns true if allowed (consumes 1 free credit), false if blocked
    consumeQuota: function () {
      resetQuotaIfNeeded();
      if (state.pro) return true;
      if (state.quota.count >= DAILY_FREE) return false;
      state.quota.count += 1;
      /* storage full: the in-session count still holds; the caller shows an honest save-failed notice */
      if (!saveState()) { Store._lastSaveOk = false; }
      return true;
    },
    setPro: function (on) { state.pro = !!on; return saveState(); },
    addHistory: function (entry) {
      state.history = [entry].concat(state.history.filter(function (h) { return !(h.topic === entry.topic && h.genre === entry.genre && h.seed === entry.seed && h.lang === entry.lang && h.pack === entry.pack && h.hookIndex === entry.hookIndex && h.minSec === entry.minSec); }));
      const cap = state.pro ? 30 : 5;
      if (state.history.length > 30) state.history = state.history.slice(0, 30);
      const ok = saveState();
      Store._lastSaveOk = ok;
      this._lastCap = cap;
      return ok;
    },
    _lastSaveOk: true,
    lastSaveOk: function () { return Store._lastSaveOk !== false; }
  };

  /* BYOK config (key kept in a separate localStorage entry) */
  function loadByokKey() {
    try { return localStorage.getItem(BYOK_KEY) || ''; } catch (e) { return ''; }
  }
  function saveByokKey(key) {
    try { if (key) localStorage.setItem(BYOK_KEY, key); else localStorage.removeItem(BYOK_KEY); } catch (e) { /* ignore */ }
  }

  /* ------------------------------------------------------------ i18n */
  const I18N = {
    lang: (function () {
      if (SUPPORTED.indexOf(state.uiLang) >= 0) return state.uiLang;
      return 'ko';
    })(),
    dict: function () { return (root.I18N_DICT || {})[I18N.lang] || {}; },
    t: function (key, vars) {
      const d = I18N.dict();
      let s = d[key];
      if (s == null) s = ((root.I18N_DICT || {}).ko || {})[key];
      if (s == null) return '\u27e6' + key + '\u27e7';
      if (vars) s = s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; });
      return s;
    },
    set: function (lang) {
      if (SUPPORTED.indexOf(lang) < 0) lang = 'ko';
      I18N.lang = lang;
      state.uiLang = lang;
      saveState();
      document.documentElement.lang = lang === 'ko' ? 'ko' : 'en';
    },
    applyStatic: function (scope) {
      const el = scope || document;
      el.querySelectorAll('[data-i18n]').forEach(function (n) { n.textContent = I18N.t(n.getAttribute('data-i18n')); });
      el.querySelectorAll('[data-i18n-ph]').forEach(function (n) { n.setAttribute('placeholder', I18N.t(n.getAttribute('data-i18n-ph'))); });
      el.querySelectorAll('[data-i18n-aria]').forEach(function (n) { n.setAttribute('aria-label', I18N.t(n.getAttribute('data-i18n-aria'))); });
    }
  };

  /* ------------------------------------------------------------ theme */
  function applyTheme(theme) {
    const t = theme === 'light' ? 'light' : 'dark';
    state.theme = t;
    document.documentElement.setAttribute('data-theme', t);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'light' ? '#f5f7fb' : '#0a1220');
  }

  /* ------------------------------------------------------------ toast */
  let toastTimer = null;
  function toast(msg) {
    const rootEl = document.getElementById('toastRoot');
    if (!rootEl) return;
    rootEl.textContent = msg;
    rootEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { rootEl.classList.remove('show'); rootEl.textContent = ''; }, 2400);
  }

  /* ------------------------------------------------------------ modal */
  function openModal(html) {
    const r = document.getElementById('modalRoot');
    r.innerHTML = '<div class="sheet-backdrop" data-close="1"><div class="sheet" role="dialog" aria-modal="true">' + html + '</div></div>';
    r.classList.add('open');
    document.body.classList.add('no-scroll');
  }
  function closeModal() {
    const r = document.getElementById('modalRoot');
    r.classList.remove('open');
    r.innerHTML = '';
    document.body.classList.remove('no-scroll');
  }

  /* ------------------------------------------------------------ clipboard + download */
  async function copyText(text) {
    try {
      if (navigator.clipboard && root.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (e) { /* fall through */ }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus(); ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 500);
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function safeFile(s) {
    return String(s || 'script').replace(/[\\/:*?"<>|\s]+/g, '_').replace(/_+/g, '_').slice(0, 28) || 'script';
  }

  root.Store = Store;
  root.I18N = I18N;
  root.UI = {
    applyTheme: applyTheme, toast: toast, openModal: openModal, closeModal: closeModal,
    copyText: copyText, downloadFile: downloadFile, esc: esc, safeFile: safeFile,
    loadByokKey: loadByokKey, saveByokKey: saveByokKey, todayStr: todayStr
  };
})(window);
