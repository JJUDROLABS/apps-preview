/* ============================================================
   K-Local Pass — core.js
   i18n engine (10 locales) · Google Play Billing Bridge stub ·
   localStorage store · formatting · toast / bottom-sheet UI helpers
   ============================================================ */
(function () {
  'use strict';

  window.APP_CONFIG = {
    id: 'klocalpass',
    name: 'K-Local Pass',
    storageKey: 'klocalpass.v1',
    products: [
      { id: 'kpass_3day', key: '3', days: 3, usd: 2.99, krw: 3900, type: 'pass' },
      { id: 'kpass_7day', key: '7', days: 7, usd: 4.99, krw: 6900, type: 'pass' },
      { id: 'kpass_14day', key: '14', days: 14, usd: 7.99, krw: 10900, type: 'pass' },
      { id: 'kpass_monthly', key: 'm', days: 30, usd: 11.99, krw: 15900, type: 'sub' }
    ],
    affiliate: {
      klook: '#affiliate-klook',
      kkday: '#affiliate-kkday'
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
    var base = n.split('-')[0].toLowerCase();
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
    num: function (n, digits) {
      var d = digits === undefined ? 0 : digits;
      return new Intl.NumberFormat(locId(), { minimumFractionDigits: 0, maximumFractionDigits: d }).format(n);
    }
  };
  window.fmt = fmt;

  /* ---------------- product price helpers ---------------- */
  function usdText(v) { return '$' + Number(v).toFixed(2); }
  function krwText(v) { return '\u20A9' + Number(v).toLocaleString('en-US'); }
  window.productById = function (id) {
    for (var i = 0; i < APP.products.length; i++) if (APP.products[i].id === id) return APP.products[i];
    return null;
  };
  /* "₩6,900 ($4.99)" for Korean UI, "$4.99 (₩6,900)" otherwise; monthly adds /mo */
  window.priceFull = function (product, withPerMonth) {
    var usd = usdText(product.usd);
    var krw = krwText(product.krw);
    var body = I18N.lang === 'ko' ? krw + ' (' + usd + ')' : usd + ' (' + krw + ')';
    if (withPerMonth && product.type === 'sub') {
      var s = I18N.t('pass.perUnit');
      body = I18N.lang === 'ko' ? krw + '/' + s + ' (' + usd + '/' + s + ')' : usd + '/' + s + ' (' + krw + '/' + s + ')';
    }
    return body;
  };
  window.priceMain = function (product) {
    var body = I18N.lang === 'ko' ? krwText(product.krw) : usdText(product.usd);
    if (product.type === 'sub') body += '/' + I18N.t('pass.perUnit');
    return body;
  };
  window.priceSub = function (product) {
    var body = I18N.lang === 'ko' ? usdText(product.usd) : krwText(product.krw);
    if (product.type === 'sub') body += '/' + I18N.t('pass.perUnit');
    return body;
  };
  /* Intro offer: 25% off the first travel pass purchase (one time); 25% off the first 2 months on the monthly plan.
     Native billing: set up as Google Play "Introductory price"/first-purchase offer for each product. */
  window.INTRO_OFFER = { discount: 0.25, months: 2 };
  window.introUsd = function (product) { return Math.round(product.usd * (1 - INTRO_OFFER.discount) * 100) / 100; };
  window.introKrw = function (product) { return Math.round(product.krw * (1 - INTRO_OFFER.discount) / 100) * 100; };
  window.introPriceMain = function (product) {
    var body = I18N.lang === 'ko' ? krwText(introKrw(product)) : usdText(introUsd(product));
    if (product.type === 'sub') body += '/' + I18N.t('pass.perUnit');
    return body;
  };
  window.introPriceSub = function (product) {
    var body = I18N.lang === 'ko' ? usdText(introUsd(product)) : krwText(introKrw(product));
    if (product.type === 'sub') body += '/' + I18N.t('pass.perUnit');
    return body;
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
       · 3 / 7 / 14-day passes  -> INAPP one-time products, consumable:true
         (PlayBillingBridge.purchaseOneTime(id, { consumable:true }) → consumePurchase → 재구매 가능)
       · Monthly Explorer       -> SUBS auto-renewing subscription
         (PlayBillingBridge.purchaseSubscription(id, { offerId, basePlanId, offerToken }))
       · restorePurchases() / getSubscription() / openSubscriptionManagement()
     Result: { ok, pending, status:'active'|'pending'|'canceled'|'error'|'unavailable', reason, source, ... }
     Test mode (preview builds only) lives in the shared bridge; production builds ignore it. */
  function billingBridge() { return window.PlayBillingBridge || null; }
  var Billing = {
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
    products: function () {
      return APP.products.map(function (p) {
        return { id: p.id, title: I18N.t('pass.plan' + p.key), price: usdText(p.usd), type: p.type };
      });
    },
    _wrap: function (res, productId, fallbackSource) {
      var src = (res && res.source) || fallbackSource || 'play';
      if (!res) return { ok: false, pending: false, reason: 'error', status: 'error', productId: productId, source: src };
      if (res.pending || res.status === 'pending') return { ok: false, pending: true, reason: 'pending', status: 'pending', productId: productId, source: src };
      if (res.ok || res.status === 'active' || res.status === 'purchased' || res.status === 'consumed') {
        return { ok: true, pending: false, status: res.status || 'active', productId: productId, source: src,
          expiresAt: res.expiresAt == null ? null : res.expiresAt, purchaseToken: res.purchaseToken || null,
          orderId: res.orderId || null, autoRenew: res.autoRenew !== undefined ? !!res.autoRenew : res.isAutoRenewing !== false };
      }
      if (res.status === 'canceled') return { ok: false, pending: false, reason: 'canceled', status: 'canceled', productId: productId, source: src };
      if (res.code === 'offer_not_found') return { ok: false, pending: false, reason: 'offer_not_found', status: 'error', productId: productId, source: src };
      if (res.status === 'unavailable') return { ok: false, pending: false, reason: 'unavailable', status: 'unavailable', productId: productId, source: src };
      return { ok: false, pending: false, reason: 'error', status: 'error', productId: productId, source: src };
    },
    productInfo: function (productId) {
      var list = APP.products;
      for (var i = 0; i < list.length; i++) if (list[i].id === productId) return list[i];
      return null;
    },
    purchase: function (productId) {
      var self = this;
      var b = billingBridge();
      var info = this.productInfo(productId);
      if (!info) return Promise.resolve({ ok: false, pending: false, reason: 'error', status: 'error', productId: productId, source: 'none' });
      var isInapp = info.type === 'pass';
      if (b && b.isNative && b.isNative()) {
        return Promise.resolve()
          .then(function () {
            if (isInapp && b.purchaseOneTime) return b.purchaseOneTime(productId, { consumable: true });
            var cfg = (b.product && b.product(productId)) || {};
            if (b.purchaseSubscription) return b.purchaseSubscription(productId, { offerId: cfg.offerId || undefined, basePlanId: cfg.basePlanId || undefined });
            return { ok: false, status: 'error', code: 'unsupported' };
          })
          .then(function (res) { return self._wrap(res, productId, 'play'); })
          .catch(function () { return { ok: false, pending: false, reason: 'error', status: 'error', productId: productId, source: 'play' }; });
      }
      if (this.isTestMode() && b) {
        return Promise.resolve()
          .then(function () {
            if (isInapp && b.purchaseOneTime) return b.purchaseOneTime(productId, { consumable: true });
            var cfg = (b.product && b.product(productId)) || {};
            if (b.purchaseSubscription) return b.purchaseSubscription(productId, { offerId: cfg.offerId || undefined, basePlanId: cfg.basePlanId || undefined });
            return { ok: false, status: 'error', code: 'unsupported' };
          })
          .then(function (res) { return self._wrap(res, productId, 'test'); })
          .catch(function () { return { ok: false, pending: false, reason: 'error', status: 'error', productId: productId, source: 'test' }; });
      }
      return Promise.resolve({ ok: false, pending: false, reason: 'unavailable', status: 'unavailable', productId: productId, source: 'none' });
    },
    /* Consume a one-time pass purchase token (native auto-consumes on purchase; kept for retry/manual use). */
    consume: function (purchaseToken) {
      var b = billingBridge();
      if (b && b.consumePurchase) return b.consumePurchase(purchaseToken);
      return Promise.resolve({ ok: false, status: 'unavailable', consumed: false });
    },
    restore: function () {
      var self = this;
      var b = billingBridge();
      var own = function (res, source) {
        var sub = res && res.subscription;
        if (sub && sub.status === 'pending') return { ok: false, owned: false, pending: true, reason: 'pending', status: 'pending', productIds: [], source: source };
        var active = !!(res && res.ok && sub && sub.status === 'active');
        return { ok: !!(res && res.ok), owned: active, pending: false, status: active ? 'active' : 'none',
          productIds: active ? [sub.productId || 'kpass_monthly'] : [], expiresAt: active ? (sub.expiresAt == null ? null : sub.expiresAt) : null,
          autoRenew: active ? (sub.autoRenew !== undefined ? !!sub.autoRenew : sub.isAutoRenewing !== false) : false,
          purchaseToken: active ? (sub.purchaseToken || null) : null, orderId: active ? (sub.orderId || null) : null, source: source };
      };
      if (b && ((b.isNative && b.isNative()) || this.isTestMode()) && b.restorePurchases) {
        var src = (b.isNative && b.isNative()) ? 'play' : 'test';
        return Promise.resolve().then(function () { return b.restorePurchases('kpass_monthly'); })
          .then(function (res) { return own(res, src); })
          .catch(function () { return { ok: false, owned: false, reason: 'error', source: src }; });
      }
      return Promise.resolve({ ok: false, owned: false, reason: 'unavailable', source: 'none' });
    },
    /* Startup refresh for the auto-renewing monthly subscription (Play-managed). */
    refresh: function () {
      var b = billingBridge();
      if (!b || !b.getSubscription) return Promise.resolve(null);
      if (!(b.isNative && b.isNative()) && !this.isTestMode()) return Promise.resolve(null);
      var src = (b.isNative && b.isNative()) ? 'play' : 'test';
      return Promise.resolve().then(function () { return b.getSubscription('kpass_monthly'); })
        .then(function (res) {
          if (res && res.status === 'active') return { ok: true, owned: true, status: 'active', source: src, productId: res.productId || 'kpass_monthly', expiresAt: res.expiresAt == null ? null : res.expiresAt, autoRenew: res.autoRenew !== undefined ? !!res.autoRenew : res.isAutoRenewing !== false, purchaseToken: res.purchaseToken || null, orderId: res.orderId || null };
          if (res && res.status === 'pending') return { ok: false, owned: false, pending: true, status: 'pending', source: src };
          return { ok: true, owned: false, status: 'none', source: src };
        })
        .catch(function () { return null; });
    },
    openManage: function () {
      var b = billingBridge();
      if (b && b.openSubscriptionManagement) {
        try { b.openSubscriptionManagement({ productId: 'kpass_monthly' }); return true; } catch (e) {}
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
    var dur = String(msg || '').length > 36 ? 4600 : 2400; /* longer notices (e.g. restore security note) stay readable */
    toastTimer = setTimeout(function () { el.classList.remove('show'); setTimeout(function () { if (!el.classList.contains('show')) el.textContent = ''; }, 300); }, dur);
  };

  var sheetEl = null;
  window.openSheet = function (opts) {
    window.closeSheet();
    var wrap = document.createElement('div');
    wrap.className = 'sheet-backdrop';
    wrap.id = 'sheetBackdrop';
    wrap.innerHTML =
      '<div class="sheet' + (opts.className ? ' ' + opts.className : '') + '" role="dialog" aria-modal="true" aria-label="' + window.esc(opts.title || '') + '">' +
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
          '<button type="button" class="btn ' + (opts.danger ? 'danger' : 'primary') + '" data-cf="yes">' + window.esc(opts.confirmLabel || I18N.t('c.confirm')) + '</button>' +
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

  /* Language picker sheet */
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

  /* Register PWA service worker quietly */
  window.registerSW = function () {
    try {
      if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
        navigator.serviceWorker.register('./sw.js').catch(function () {});
      }
    } catch (e) {}
  };
})();
