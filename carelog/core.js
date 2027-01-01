/* ============================================================
   CareLog — core.js
   i18n engine (10 locales) · Google Play Billing Bridge stub ·
   localStorage store · formatting · toast / bottom-sheet UI helpers
   ============================================================ */
(function () {
  'use strict';

  window.APP_CONFIG = {
    id: 'carelog',
    name: 'CareLog',
    storageKey: 'carelog.v1',
    productId: 'carelog_pro_monthly',
    prices: {
      ko: { currency: 'KRW', amount: 6900 },
      en: { currency: 'USD', amount: 4.99 },
      ja: { currency: 'JPY', amount: 800 },
      'zh-CN': { currency: 'CNY', amount: 35 },
      'zh-TW': { currency: 'TWD', amount: 150 },
      es: { currency: 'EUR', amount: 4.99 },
      de: { currency: 'EUR', amount: 4.99 },
      fr: { currency: 'EUR', amount: 4.99 },
      pt: { currency: 'BRL', amount: 24.9 },
      vi: { currency: 'VND', amount: 129000 }
    }
  };

  var APP = window.APP_CONFIG;
  var SUPPORTED = ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'de', 'fr', 'pt', 'vi'];
  var LOCALES = {
    ko: 'ko-KR', en: 'en-US', ja: 'ja-JP', 'zh-CN': 'zh-CN', 'zh-TW': 'zh-TW',
    es: 'es-ES', de: 'de-DE', fr: 'fr-FR', pt: 'pt-BR', vi: 'vi-VN'
  };
  var LANG_CODE = {
    ko: 'KO', en: 'EN', ja: 'JA', 'zh-CN': '简', 'zh-TW': '繁',
    es: 'ES', de: 'DE', fr: 'FR', pt: 'PT', vi: 'VI'
  };

  /* ---------------- i18n ---------------- */
  var I18N = { dict: {}, lang: 'ko', listeners: [], SUPPORTED: SUPPORTED, LOCALES: LOCALES };
  I18N.add = function (lang, obj) {
    I18N.dict[lang] = Object.assign(I18N.dict[lang] || {}, obj);
  };
  I18N.has = function (lang, key) {
    return !!(I18N.dict[lang] && Object.prototype.hasOwnProperty.call(I18N.dict[lang], key));
  };
  I18N.t = function (key, vars) {
    var cur = I18N.dict[I18N.lang] || {};
    var s = cur[key];
    if (s === undefined && I18N.dict.en) s = I18N.dict.en[key];
    if (s === undefined && I18N.dict.ko) s = I18N.dict.ko[key];
    if (s === undefined) return '\u27E6' + key + '\u27E7';
    s = String(s);
    if (vars) {
      s = s.replace(/\{(\w+)\}/g, function (m, k) {
        return vars[k] !== undefined ? String(vars[k]) : m;
      });
    }
    return s;
  };
  I18N.detect = function () {
    var saved = null;
    try { saved = localStorage.getItem(APP.storageKey + '.lang'); } catch (e) {}
    if (saved && SUPPORTED.indexOf(saved) >= 0) return saved;
    var n = (navigator.language || 'en');
    if (n.indexOf('ko') === 0) return 'ko';
    if (n.indexOf('ja') === 0) return 'ja';
    if (n.indexOf('zh') === 0) return (/TW|HK|MO|Hant/i).test(n) ? 'zh-TW' : 'zh-CN';
    var base = n.split('-')[0];
    if (SUPPORTED.indexOf(base) >= 0) return base;
    return 'en';
  };
  I18N.setLang = function (lang) {
    if (SUPPORTED.indexOf(lang) < 0) lang = 'en';
    I18N.lang = lang;
    document.documentElement.lang = lang;
    try { localStorage.setItem(APP.storageKey + '.lang', lang); } catch (e) {}
    applyStatic();
    I18N.listeners.forEach(function (fn) { try { fn(lang); } catch (e) {} });
  };
  window.I18N = I18N;
  window.t = function (key, vars) { return I18N.t(key, vars); };
  window.loc = function (v) {
    if (typeof v === 'string' && v.charAt(0) === '@') return I18N.t(v.slice(1));
    return v;
  };

  function applyStatic() {
    var i, el;
    var nodes = document.querySelectorAll('[data-i18n]');
    for (i = 0; i < nodes.length; i++) { el = nodes[i]; el.textContent = I18N.t(el.getAttribute('data-i18n')); }
    nodes = document.querySelectorAll('[data-i18n-html]');
    for (i = 0; i < nodes.length; i++) { el = nodes[i]; el.innerHTML = I18N.t(el.getAttribute('data-i18n-html')); }
    nodes = document.querySelectorAll('[data-i18n-ph]');
    for (i = 0; i < nodes.length; i++) { el = nodes[i]; el.setAttribute('placeholder', I18N.t(el.getAttribute('data-i18n-ph'))); }
    nodes = document.querySelectorAll('[data-i18n-aria]');
    for (i = 0; i < nodes.length; i++) { el = nodes[i]; el.setAttribute('aria-label', I18N.t(el.getAttribute('data-i18n-aria'))); }
    nodes = document.querySelectorAll('[data-i18n-title]');
    for (i = 0; i < nodes.length; i++) { el = nodes[i]; el.setAttribute('title', I18N.t(el.getAttribute('data-i18n-title'))); }
    if (I18N.has(I18N.lang, 'meta.title')) document.title = I18N.t('meta.title');
    var md = document.getElementById('metaDesc');
    if (md && I18N.has(I18N.lang, 'meta.desc')) md.setAttribute('content', I18N.t('meta.desc'));
    var ll = document.getElementById('langLabel');
    if (ll) ll.textContent = LANG_CODE[I18N.lang] || 'EN';
  }
  window.applyStaticI18n = applyStatic;

  /* ---------------- formatting ---------------- */
  function locId() { return LOCALES[I18N.lang] || 'en-US'; }
  var fmt = {
    date: function (ts, opts) {
      return new Intl.DateTimeFormat(locId(), opts || { month: 'short', day: 'numeric', weekday: 'short' }).format(new Date(ts));
    },
    dateLong: function (ts) {
      return new Intl.DateTimeFormat(locId(), { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' }).format(new Date(ts));
    },
    dateShort: function (ts) {
      return new Intl.DateTimeFormat(locId(), { year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ts));
    },
    monthDay: function (ts) {
      return new Intl.DateTimeFormat(locId(), { month: 'short', day: 'numeric' }).format(new Date(ts));
    },
    monthYear: function (ts) {
      return new Intl.DateTimeFormat(locId(), { year: 'numeric', month: 'long' }).format(new Date(ts));
    },
    weekdayShort: function (ts) {
      return new Intl.DateTimeFormat(locId(), { weekday: 'short' }).format(new Date(ts));
    },
    weekdayNarrow: function (ts) {
      return new Intl.DateTimeFormat(locId(), { weekday: 'narrow' }).format(new Date(ts));
    },
    time: function (ts) {
      return new Intl.DateTimeFormat(locId(), { hour: 'numeric', minute: '2-digit' }).format(new Date(ts));
    },
    num: function (n, digits) {
      var d = digits === undefined ? 0 : digits;
      return new Intl.NumberFormat(locId(), { minimumFractionDigits: 0, maximumFractionDigits: d }).format(n);
    },
    temp: function (n) {
      return new Intl.NumberFormat(locId(), { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(n) + '\u00B0C';
    },
    pct: function (n, digits) {
      var d = digits === undefined ? 1 : digits;
      return new Intl.NumberFormat(locId(), { style: 'percent', minimumFractionDigits: 0, maximumFractionDigits: d }).format(n / 100);
    },
    currency: function (n, cur) {
      var frac = (cur === 'KRW' || cur === 'JPY' || cur === 'VND') ? 0 : (Math.abs(n % 1) > 0.0001 ? 2 : 0);
      var out;
      try {
        out = new Intl.NumberFormat(locId(), { style: 'currency', currency: cur, minimumFractionDigits: frac, maximumFractionDigits: frac }).format(n);
      } catch (e) { out = String(n) + ' ' + cur; }
      return out;
    }
  };
  window.fmt = fmt;

  window.priceText = function (lang) {
    var p = APP.prices[I18N.lang] || APP.prices.en;
    return fmt.currency(p.amount, p.currency);
  };
  window.priceCurrency = function () {
    var p = APP.prices[I18N.lang] || APP.prices.en;
    return p.currency;
  };
  /* Intro offer: first 2 months 30% off, then the regular monthly price.
     Native billing: set this up as a Google Play "Introductory price" on the base plan. */
  window.INTRO_OFFER = { discount: 0.30, months: 2 };
  window.introPriceText = function () {
    var p = APP.prices[I18N.lang] || APP.prices.en;
    var raw = p.amount * (1 - window.INTRO_OFFER.discount);
    var val;
    if (p.currency === 'KRW') val = Math.round(raw);
    else if (p.currency === 'VND') val = Math.round(raw / 100) * 100;
    else if (p.currency === 'JPY') val = Math.round(raw / 10) * 10;
    else if (p.currency === 'CNY' || p.currency === 'TWD') val = Math.round(raw);
    else val = Math.round(raw * 100) / 100;
    return fmt.currency(val, p.currency);
  };

  /* ---------------- storage ---------------- */
  var store = {
    get: function (key, fallback) {
      try {
        var raw = localStorage.getItem(APP.storageKey + '.' + key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (e) { return fallback; }
    },
    set: function (key, val) {
      try { localStorage.setItem(APP.storageKey + '.' + key, JSON.stringify(val)); return true; } catch (e) { return false; }
    },
    del: function (key) {
      try { localStorage.removeItem(APP.storageKey + '.' + key); } catch (e) {}
    }
  };
  window.store = store;

  /* ---------------- Google Play Billing — shared bridge adapter ----------------
     All billing goes through window.PlayBillingBridge (www/billing-bridge.js), the shared
     JJUDROLABS bridge that wraps the shared Capacitor plugin "PlayBilling"
     (android-plugin/PlayBillingPlugin.java, package com.jjudrolabs.billing):
       PlayBillingBridge.purchaseSubscription(productId, { offerId, basePlanId, offerToken })
         -> { ok, status:'active'|'pending'|'canceled'|'error'|'unavailable', expiresAt, purchaseToken, ... }
       PlayBillingBridge.restorePurchases(productId)
         -> { ok, purchases:[...], subscription:{ status:'active'|'pending'|'none', ... } }
       PlayBillingBridge.getSubscription(productId) / consumePurchase(token) / openSubscriptionManagement({ productId })
     Test mode (preview builds only) is owned by the shared bridge; production builds ignore it. */
  function billingBridge() { return window.PlayBillingBridge || null; }
  var Billing = {
    productId: APP.productId,
    isTestMode: function () {
      return String(window.JJUDRO_BUILD_MODE || '').toLowerCase() !== 'production' &&
        !!(billingBridge() && billingBridge().isTestMode && billingBridge().isTestMode());
    },
    setTestMode: function (on) {
      store.set('billingTest', !!on);
      var b = billingBridge();
      if (b && b.setTestMode) b.setTestMode(!!on);
    },
    native: function () {
      var b = billingBridge();
      return (b && b.isNative && b.isNative()) ? b : null;
    },
    isNativeAvailable: function () { return !!this.native(); },
    getProduct: function () {
      return { id: this.productId, title: I18N.t('meta.proName'), priceText: priceText(), introPriceText: introPriceText() };
    },
    purchase: function () {
      var self = this;
      var b = billingBridge();
      if (b && b.isNative && b.isNative() && b.purchaseSubscription) {
        var cfg = (b.product && b.product(self.productId)) || {};
        return Promise.resolve()
          .then(function () { return b.purchaseSubscription(self.productId, { offerId: cfg.offerId || undefined, basePlanId: cfg.basePlanId || undefined }); })
          .then(function (res) { return self._wrap(res, 'play'); })
          .catch(function () { return { ok: false, pending: false, reason: 'error', status: 'error', source: 'play' }; });
      }
      if (this.isTestMode() && b && b.purchaseSubscription) {
        return Promise.resolve()
          .then(function () { return b.purchaseSubscription(self.productId, {}); })
          .then(function (res) { return self._wrap(res, 'test'); })
          .catch(function () { return { ok: false, pending: false, reason: 'error', status: 'error', source: 'test' }; });
      }
      return Promise.resolve({ ok: false, pending: false, reason: 'unavailable', status: 'unavailable', source: 'none' });
    },
    _wrap: function (res, fallbackSource) {
      var src = (res && res.source) || fallbackSource || 'play';
      if (!res) return { ok: false, pending: false, reason: 'error', status: 'error', source: src };
      if (res.pending || res.status === 'pending') return { ok: false, pending: true, reason: 'pending', status: 'pending', source: src };
      if (res.ok || res.status === 'active' || res.status === 'purchased' || res.status === 'consumed') {
        return { ok: true, pending: false, status: 'active', source: src, expiresAt: res.expiresAt == null ? null : res.expiresAt, purchaseToken: res.purchaseToken || null, productId: res.productId || this.productId };
      }
      if (res.status === 'canceled') return { ok: false, pending: false, reason: 'canceled', status: 'canceled', source: src };
      if (res.code === 'offer_not_found') return { ok: false, pending: false, reason: 'offer_not_found', status: 'error', source: src };
      if (res.status === 'unavailable') return { ok: false, pending: false, reason: 'unavailable', status: 'unavailable', source: src };
      return { ok: false, pending: false, reason: 'error', status: 'error', source: src };
    },
    restore: function () {
      var self = this;
      var b = billingBridge();
      if (b && b.isNative && b.isNative() && b.restorePurchases) {
        return Promise.resolve()
          .then(function () { return b.restorePurchases(self.productId); })
          .then(function (res) {
            var sub = res && res.subscription;
            if (sub && sub.status === 'pending') return { ok: false, owned: false, pending: true, reason: 'pending', status: 'pending', source: 'play' };
            var owned = !!(res && res.ok && sub && sub.status === 'active');
            return { ok: !!(res && res.ok), owned: owned, pending: false, status: owned ? 'active' : 'none', source: 'play' };
          })
          .catch(function () { return { ok: false, owned: false, reason: 'error', source: 'play' }; });
      }
      if (this.isTestMode() && b && b.restorePurchases) {
        return Promise.resolve()
          .then(function () { return b.restorePurchases(self.productId); })
          .then(function (res) {
            var sub = res && res.subscription;
            var owned = !!(sub && sub.status === 'active');
            return { ok: true, owned: owned, pending: false, status: owned ? 'active' : 'none', source: 'test' };
          })
          .catch(function () { return { ok: false, owned: false, reason: 'error', source: 'test' }; });
      }
      return Promise.resolve({ ok: false, owned: false, reason: 'unavailable', source: 'none' });
    },
    refresh: function () {
      var self = this;
      var b = billingBridge();
      if (!b || !b.getSubscription) return Promise.resolve(null);
      if (!(b.isNative && b.isNative()) && !this.isTestMode()) return Promise.resolve(null);
      return Promise.resolve()
        .then(function () { return b.getSubscription(self.productId); })
        .then(function (res) {
          var src = (res && res.source) || 'play';
          if (res && res.status === 'active') return { ok: true, owned: true, status: 'active', source: src, expiresAt: res.expiresAt == null ? null : res.expiresAt };
          if (res && res.status === 'pending') return { ok: false, owned: false, pending: true, status: 'pending', source: src };
          return { ok: true, owned: false, status: 'none', source: src };
        })
        .catch(function () { return null; });
    },
    openManage: function () {
      var b = billingBridge();
      if (b && b.openSubscriptionManagement) {
        try { b.openSubscriptionManagement({ productId: this.productId }); return true; } catch (e) {}
      }
      return false;
    }
  };
  window.Billing = Billing;

  /* ---------------- UI helpers ---------------- */
  window.esc = function (s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  };
  window.uid = function () {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  };

  var DAY = 86400000;
  window.DAY = DAY;
  window.startOfDay = function (ts) {
    var d = new Date(ts); d.setHours(0, 0, 0, 0); return d.getTime();
  };
  window.daysAgo = function (n, hour, min) {
    var d = new Date();
    d.setDate(d.getDate() - n);
    d.setHours(hour === undefined ? 9 : hour, min || 0, 0, 0);
    return d.getTime();
  };
  window.toLocalInput = function (ts) {
    var d = new Date(ts);
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + ':' + p(d.getMinutes());
  };

  var toastTimer = null;
  window.toast = function (msg) {
    var el = document.getElementById('toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.className = 'toast';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); setTimeout(function () { if (!el.classList.contains('show')) el.textContent = ''; }, 300); }, 2400);
  };

  var sheetEl = null;
  window.openSheet = function (opts) {
    window.closeSheet();
    var wrap = document.createElement('div');
    wrap.className = 'sheet-backdrop';
    wrap.id = 'sheetBackdrop';
    wrap.innerHTML =
      '<div class="sheet" role="dialog" aria-modal="true" aria-label="' + window.esc(opts.title || '') + '">' +
        '<div class="sheet-head"><h2 class="sheet-title">' + window.esc(opts.title || '') + '</h2>' +
          '<button type="button" class="icon-btn sheet-close" aria-label="' + window.esc(I18N.t('c.close')) + '">✕</button></div>' +
        '<div class="sheet-body">' + (opts.html || '') + '</div>' +
      '</div>';
    document.body.appendChild(wrap);
    sheetEl = wrap;
    document.body.classList.add('sheet-open');
    requestAnimationFrame(function () { wrap.classList.add('open'); });
    wrap.addEventListener('click', function (e) { if (e.target === wrap) window.closeSheet(); });
    wrap.querySelector('.sheet-close').addEventListener('click', window.closeSheet);
    var body = wrap.querySelector('.sheet-body');
    if (opts.onMount) { try { opts.onMount(body, wrap); } catch (e) {} }
    return wrap;
  };
  window.closeSheet = function () {
    if (sheetEl) { sheetEl.remove(); sheetEl = null; document.body.classList.remove('sheet-open'); }
  };

  window.confirmSheet = function (opts) {
    window.openSheet({
      title: opts.title || I18N.t('c.confirm'),
      html:
        '<p class="sheet-msg">' + window.esc(opts.message || '') + '</p>' +
        '<div class="sheet-actions">' +
          '<button type="button" class="btn ghost" data-cf="no">' + window.esc(I18N.t('c.cancel')) + '</button>' +
          '<button type="button" class="btn ' + (opts.danger ? 'danger' : 'primary') + '" data-cf="yes">' + window.esc(opts.confirmLabel || I18N.t('c.delete')) + '</button>' +
        '</div>',
      onMount: function (body) {
        body.querySelector('[data-cf="no"]').addEventListener('click', window.closeSheet);
        body.querySelector('[data-cf="yes"]').addEventListener('click', function () {
          window.closeSheet();
          if (opts.onConfirm) opts.onConfirm();
        });
      }
    });
  };

  window.copyText = function (text) {
    return new Promise(function (resolve) {
      var done = function (ok) { resolve(!!ok); };
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(legacyCopy(text)); });
          return;
        }
      } catch (e) {}
      done(legacyCopy(text));
    });
  };
  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.opacity = '0'; ta.style.top = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (e) { return false; }
  }

  /* Language picker sheet (shared by all apps) */
  window.openLanguageSheet = function () {
    var html = '<div class="lang-list">';
    SUPPORTED.forEach(function (code) {
      var active = code === I18N.lang;
      html += '<button type="button" class="lang-item' + (active ? ' active' : '') + '" data-lang="' + code + '">' +
        '<span class="lang-name">' + window.esc(I18N.t('lang.' + code)) + '</span>' +
        '<span class="lang-code">' + LANG_CODE[code] + '</span>' +
        (active ? '<span class="lang-check">✓</span>' : '') + '</button>';
    });
    html += '</div>';
    window.openSheet({
      title: I18N.t('c.language'),
      html: html,
      onMount: function (body) {
        body.querySelectorAll('[data-lang]').forEach(function (b) {
          b.addEventListener('click', function () {
            var lang = b.getAttribute('data-lang');
            window.closeSheet();
            I18N.setLang(lang);
          });
        });
      }
    });
  };

  /* Register PWA service worker quietly (no console errors on file://) */
  window.registerSW = function () {
    try {
      if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
        navigator.serviceWorker.register('./sw.js').catch(function () {});
      }
    } catch (e) {}
  };
})();
