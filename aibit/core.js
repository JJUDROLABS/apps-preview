/* AIBIT core: i18n, state, modal, toast, sound, billing bridge, controls schema */
(function () {
  'use strict';
  var LANGS = ['ko', 'en', 'ja', 'zh-CN', 'es', 'de', 'fr', 'pt'];
  var LANG_LABELS = { ko: '한국어', en: 'English', ja: '日本語', 'zh-CN': '简体中文', es: 'Español', de: 'Deutsch', fr: 'Français', pt: 'Português' };
  var STORE_KEY = 'aibit.v1';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function todayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function randCode() { var ch = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = ''; for (var i = 0; i < 4; i++) s += ch[Math.floor(Math.random() * ch.length)]; return 'AIB-' + s; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  /* ---------- controls schema (safe JSON) ---------- */
  var CONTROL_DEFAULTS = { mode: 'bigbtn', hand: 'right', size: 'M', opacity: 100, bottom: 'normal', haptics: true };
  var MODES = ['dpad', 'bigbtn', 'swipe'], HANDS = ['right', 'left'], SIZES = ['S', 'M', 'L', 'XL'], BOTTOMS = ['low', 'normal', 'high'];
  var SIZE_PCT = { S: 85, M: 100, L: 120, XL: 140 };
  function sanitizeControls(c) {
    var src = (c && typeof c === 'object' && !Array.isArray(c)) ? c : {};
    var o = {};
    o.mode = MODES.indexOf(src.mode) >= 0 ? src.mode : CONTROL_DEFAULTS.mode;
    o.hand = HANDS.indexOf(src.hand) >= 0 ? src.hand : CONTROL_DEFAULTS.hand;
    o.size = SIZES.indexOf(src.size) >= 0 ? src.size : CONTROL_DEFAULTS.size;
    var op = Number(src.opacity); if (!isFinite(op)) op = CONTROL_DEFAULTS.opacity;
    o.opacity = Math.round(clamp(op, 40, 100));
    o.bottom = BOTTOMS.indexOf(src.bottom) >= 0 ? src.bottom : CONTROL_DEFAULTS.bottom;
    o.haptics = src.haptics === undefined ? CONTROL_DEFAULTS.haptics : !!src.haptics;
    return o;
  }

  /* ---------- state ---------- */
  function defaults() {
    var tk = todayKey();
    return {
      v: 1, lang: null, coins: 25, pro: false, myCode: randCode(),
      friends: [{ code: 'AIB-7K2M', name: 'PixelFox', sample: true }, { code: 'AIB-9QX4', name: 'NeonMoth', sample: true }],
      shares: { date: tk, count: 0 }, adShares: { date: tk, n: 0 }, adCoins: { date: tk, count: 0 },
      checkin: '', created: [], unlocked: [], adUnlocked: [], high: {}, clears: {}, likes: {}, plays: {},
      mySharesTotal: 0, sound: true, tier: null, tierInfo: null,
      controls: sanitizeControls(null),
      emuLib: [], emuSaves: {}, emuCheats: {}, emuCheatPresets: [],
      emuTrial: { date: tk, speed: false, crt: false, cheat: false },
      emuFilter: 'default', emuSpeed: 1, emuSlot: 1,
      emuConsole: null, selectedConsole: null,
      uiTheme: 'dark', emuSkin: 'classic'
    };
  }
  function loadState() {
    var d = defaults(), tk = todayKey();
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) { var o = JSON.parse(raw); if (o && typeof o === 'object') { for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) d[k] = o[k]; } }
    } catch (e) { /* ignore */ }
    if (!d.shares || d.shares.date !== tk) d.shares = { date: tk, count: 0 };
    if (!d.adShares || d.adShares.date !== tk) d.adShares = { date: tk, n: 0 };
    if (!d.adCoins || d.adCoins.date !== tk) d.adCoins = { date: tk, count: 0 };
    if (!d.emuTrial || d.emuTrial.date !== tk) d.emuTrial = { date: tk, speed: false, crt: false, cheat: false };
    if (!/^AIB-[A-Z0-9]{4}$/.test(d.myCode || '')) d.myCode = randCode();
    if (!Array.isArray(d.friends)) d.friends = [];
    if (!Array.isArray(d.created)) d.created = [];
    if (!Array.isArray(d.unlocked)) d.unlocked = [];
    if (!Array.isArray(d.adUnlocked)) d.adUnlocked = [];
    if (!Array.isArray(d.emuLib)) d.emuLib = [];
    if (!Array.isArray(d.emuCheatPresets)) d.emuCheatPresets = [];
    if (!d.emuSaves || typeof d.emuSaves !== 'object') d.emuSaves = {};
    if (!d.emuCheats || typeof d.emuCheats !== 'object') d.emuCheats = {};
    if (!d.high || typeof d.high !== 'object') d.high = {};
    if (!d.clears || typeof d.clears !== 'object') d.clears = {};
    if (!d.likes || typeof d.likes !== 'object') d.likes = {};
    if (!d.plays || typeof d.plays !== 'object') d.plays = {};
    d.controls = sanitizeControls(d.controls);
    /* v1.5: selectedConsole (auto-registered console + dedicated pad) — migrate from the older emuConsole field */
    if (typeof d.selectedConsole !== 'string' || !d.selectedConsole) d.selectedConsole = (typeof d.emuConsole === 'string' && d.emuConsole) ? d.emuConsole : null;
    if (typeof d.emuConsole !== 'string' || !d.emuConsole) d.emuConsole = d.selectedConsole;
    /* v1.6: app-wide theme (dark/light) + Delta-style handheld skin — mirrored to localStorage['uiTheme'] / ['emuSkin'] */
    try { var th = localStorage.getItem('uiTheme'); if (th === 'light' || th === 'dark') d.uiTheme = th; } catch (e) { }
    if (d.uiTheme !== 'light' && d.uiTheme !== 'dark') d.uiTheme = 'dark';
    try { var sk = localStorage.getItem('emuSkin'); if (typeof sk === 'string' && sk) d.emuSkin = sk; } catch (e) { }
    if (typeof d.emuSkin !== 'string' || !d.emuSkin) d.emuSkin = 'classic';
    d.coins = Math.max(0, Math.round(Number(d.coins) || 0));
    return d;
  }
  var state = loadState();
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); if (state.uiTheme) localStorage.setItem('uiTheme', state.uiTheme); if (state.emuSkin) localStorage.setItem('emuSkin', state.emuSkin); } catch (e) { /* ignore */ } }

  /* ---------- i18n ---------- */
  var i18n = {
    lang: 'ko',
    t: function (key, params) {
      var d = (window.AIBIT_LOCALES && window.AIBIT_LOCALES[this.lang]) || {};
      var s = d[key];
      if (s == null) { var ko = (window.AIBIT_LOCALES && window.AIBIT_LOCALES.ko) || {}; s = ko[key]; }
      if (s == null) return '\u27e6' + key + '\u27e7';
      if (params) s = s.replace(/\{(\w+)\}/g, function (m, k) { return params[k] != null ? String(params[k]) : m; });
      return s;
    },
    detect: function () {
      var l = String(navigator.language || 'en').toLowerCase();
      if (l.indexOf('ko') === 0) return 'ko';
      if (l.indexOf('ja') === 0) return 'ja';
      if (l.indexOf('zh') === 0) return 'zh-CN';
      if (l.indexOf('es') === 0) return 'es';
      if (l.indexOf('de') === 0) return 'de';
      if (l.indexOf('fr') === 0) return 'fr';
      if (l.indexOf('pt') === 0) return 'pt';
      return 'en';
    },
    set: function (code) {
      if (LANGS.indexOf(code) < 0) code = 'en';
      this.lang = code; state.lang = code; save();
      document.documentElement.lang = code;
      document.title = this.t('app.title');
      var md = document.getElementById('metaDesc'); if (md) md.setAttribute('content', this.t('app.tagline'));
      var tcs = document.querySelectorAll('meta[name="theme-color"]'); // unchanged
    },
    applyStatic: function (root) {
      root = root || document;
      $$('[data-i18n]', root).forEach(function (el) { el.textContent = BT.i18n.t(el.getAttribute('data-i18n')); });
      $$('[data-i18n-aria]', root).forEach(function (el) { el.setAttribute('aria-label', BT.i18n.t(el.getAttribute('data-i18n-aria'))); });
      $$('[data-i18n-ph]', root).forEach(function (el) { el.setAttribute('placeholder', BT.i18n.t(el.getAttribute('data-i18n-ph'))); });
    }
  };
  function t(key, params) { return i18n.t(key, params); }
  function fmtNum(n) { try { return Number(n).toLocaleString(i18n.lang === 'ko' ? 'ko-KR' : i18n.lang); } catch (e) { return String(n); } }

  /* ---------- toast ---------- */
  function toast(msg, ms) {
    var root = document.getElementById('toastRoot'); if (!root) return;
    var el = document.createElement('div'); el.className = 'toast'; el.textContent = msg;
    root.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('show'); });
    setTimeout(function () { el.classList.remove('show'); setTimeout(function () { el.remove(); }, 280); }, ms || 2300);
  }

  /* ---------- modal ---------- */
  var openModals = [];
  function modal(opts) {
    opts = opts || {};
    var root = document.getElementById('modalRoot');
    var wrap = document.createElement('div'); wrap.className = 'modal-backdrop';
    var card = document.createElement('div');
    card.className = 'modal-card' + (opts.wide ? ' wide' : '') + (opts.cls ? ' ' + opts.cls : '');
    card.setAttribute('role', 'dialog'); card.setAttribute('aria-modal', 'true');
    if (opts.id) card.id = opts.id;
    card.innerHTML = (opts.title ? '<h3 class="modal-title">' + esc(opts.title) + '</h3>' : '') + '<div class="modal-body">' + (opts.body || '') + '</div>';
    var acts = document.createElement('div'); acts.className = 'modal-actions';
    var btns = opts.buttons || [{ label: t('common.close'), kind: 'primary' }];
    btns.forEach(function (b) {
      var btn = document.createElement('button'); btn.type = 'button';
      btn.className = 'btn ' + (b.kind === 'primary' ? 'btn-primary' : b.kind === 'danger' ? 'btn-danger' : 'btn-ghost') + (b.cls ? ' ' + b.cls : '');
      btn.textContent = b.label || '';
      if (b.testid) btn.setAttribute('data-testid', b.testid);
      if (b.disabled) btn.disabled = true;
      btn.addEventListener('click', function () { if (b.onClick) b.onClick(close); else close(); });
      acts.appendChild(btn);
    });
    card.appendChild(acts);
    wrap.appendChild(card);
    root.appendChild(wrap);
    function close() {
      if (!wrap.parentNode) return;
      wrap.remove(); openModals = openModals.filter(function (x) { return x !== close; });
      document.body.classList.toggle('modal-open', openModals.length > 0);
      if (opts.onClose) opts.onClose();
    }
    if (opts.dismissible !== false) wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
    openModals.push(close); document.body.classList.add('modal-open');
    if (opts.focus !== false) { try { var f = card.querySelector('button:not([disabled]), input, select'); if (f) f.focus({ preventScroll: true }); } catch (e) { } }
    return { el: wrap, card: card, close: close };
  }
  function closeAllModals() { openModals.slice().forEach(function (fn) { fn(); }); }

  /* ---------- rewarded ad (test simulation) ---------- */
  function rewardedAd(onReward) {
    var wrap = document.createElement('div'); wrap.className = 'ad-backdrop'; wrap.id = 'adOverlay';
    wrap.innerHTML = '<div class="ad-card" role="dialog" aria-modal="true">' +
      '<div class="ad-tag">' + esc(t('ad.title')) + '</div>' +
      '<div class="ad-banner"><div class="ad-pixel">🎮</div><div class="ad-banner-txt">AIBIT<br><span>PRO 30% OFF</span></div></div>' +
      '<p class="ad-sim">' + esc(t('ad.sim')) + '</p>' +
      '<div class="ad-count" id="adCount">' + esc(t('ad.wait', { n: 4 })) + '</div>' +
      '<button type="button" class="btn btn-primary btn-lg" id="adClaim" disabled>' + esc(t('ad.claim')) + '</button>' +
      '</div>';
    document.body.appendChild(wrap);
    var left = 4, claim = wrap.querySelector('#adClaim'), cnt = wrap.querySelector('#adCount');
    var iv = setInterval(function () {
      left--;
      if (left > 0) { cnt.textContent = t('ad.wait', { n: left }); }
      else { clearInterval(iv); cnt.textContent = t('ad.ready'); claim.disabled = false; }
    }, 1000);
    claim.addEventListener('click', function () {
      if (claim.disabled) return;
      clearInterval(iv); wrap.remove();
      sfx('unlock');
      if (onReward) onReward();
    });
    return wrap;
  }

  /* ---------- sound (WebAudio synth) ---------- */
  var actx = null;
  function ac() {
    if (!state.sound) return null;
    try {
      if (!actx) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; actx = new C(); }
      if (actx.state === 'suspended') actx.resume();
      return actx;
    } catch (e) { return null; }
  }
  function tone(f0, f1, dur, type, vol, delay) {
    var a = ac(); if (!a) return;
    try {
      var t0 = a.currentTime + (delay || 0);
      var o = a.createOscillator(), g = a.createGain();
      o.type = type || 'square'; o.frequency.setValueAtTime(f0, t0);
      if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol || 0.07, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + dur + 0.03);
    } catch (e) { /* ignore */ }
  }
  var sfxMap = {
    click: function () { tone(520, 620, 0.05, 'square', 0.04); },
    coin: function () { tone(880, 1320, 0.09, 'square', 0.07); tone(1320, 1760, 0.1, 'square', 0.055, 0.07); },
    jump: function () { tone(330, 660, 0.11, 'square', 0.055); },
    hit: function () { tone(180, 90, 0.14, 'sawtooth', 0.07); },
    clear: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, f, 0.1, 'square', 0.06, i * 0.08); }); },
    over: function () { tone(330, 110, 0.4, 'sawtooth', 0.07); },
    unlock: function () { tone(660, 990, 0.12, 'triangle', 0.07); },
    laser: function () { tone(900, 500, 0.04, 'square', 0.025); }
  };
  function sfx(kind) { if (sfxMap[kind]) sfxMap[kind](); }

  /* ---------- coins ---------- */
  function addCoins(n) {
    state.coins = Math.max(0, Math.round(state.coins + n)); save();
    var el = document.getElementById('coinCount'); if (el) el.textContent = fmtNum(state.coins);
    window.dispatchEvent(new CustomEvent('aibit:coins', { detail: state.coins }));
  }

  /* ---------- PlayBillingBridge (test mode) ---------- */
  var PlayBillingBridge = {
    TEST_MODE: true,
    getProducts: function () {
      var ko = i18n.lang === 'ko';
      return [{ id: 'aibit_pro_monthly', title: 'AIBIT PRO', currency: ko ? 'KRW' : 'USD', amount: ko ? 4900 : 3.99, offer: 'first2-30', period: 'month' }];
    },
    purchase: function (productId) { return new Promise(function (res) { setTimeout(function () { res({ ok: true, test: true, productId: productId, ts: Date.now() }); }, 320); }); },
    restore: function () { return new Promise(function (res) { setTimeout(function () { res({ ok: true, test: true }); }, 220); }); }
  };
  window.PlayBillingBridge = PlayBillingBridge;
  function priceInfo() {
    var ko = i18n.lang === 'ko';
    var fmt = function (v) { return ko ? '₩' + Math.round(v).toLocaleString('ko-KR') : '$' + Number(v).toFixed(2); };
    return { ko: ko, monthly: fmt(ko ? 4900 : 3.99), first: fmt(ko ? 3430 : 2.79), fmt: fmt };
  }

  var BT = {
    LANGS: LANGS, LANG_LABELS: LANG_LABELS, STORE_KEY: STORE_KEY,
    state: state, save: save, i18n: i18n, t: t, fmtNum: fmtNum, esc: esc, $: $, $$: $$,
    toast: toast, modal: modal, closeAllModals: closeAllModals, rewardedAd: rewardedAd,
    sfx: sfx, addCoins: addCoins, PlayBillingBridge: PlayBillingBridge, priceInfo: priceInfo,
    todayKey: todayKey, clamp: clamp, randCode: randCode,
    CONTROL_DEFAULTS: CONTROL_DEFAULTS, SIZE_PCT: SIZE_PCT, MODES: MODES, HANDS: HANDS, SIZES: SIZES, BOTTOMS: BOTTOMS,
    sanitizeControls: sanitizeControls, go: function () { }, refresh: function () { }
  };
  i18n.lang = state.lang && LANGS.indexOf(state.lang) >= 0 ? state.lang : i18n.detect();
  /* service worker: offline-first PWA (login-free) */
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', function () {
      try { navigator.serviceWorker.register('./sw.js').catch(function () { }); } catch (e) { }
    });
  }
  window.BT = BT;
})();
