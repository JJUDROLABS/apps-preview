/* ShortHook Studio — app UI (tabs, rendering, Free/PRO gating, BYOK, history, editing) */
(function () {
  'use strict';
  const SH = window.SH, Store = window.Store, I18N = window.I18N, UI = window.UI;
  const t = I18N.t;
  const ST = Store.get();

  let script = null;
  let tab = ST.lastTab || 'create';
  let copyMap = {};
  let editTimer = null;

  ST.draft = Object.assign({ topic: '', genre: 'mystery', lang: I18N.lang === 'en' ? 'en' : 'ko', minSec: 65, pack: 'none' }, ST.draft || {});
  if (['mystery', 'history', 'horror', 'tips', 'review', 'brain'].indexOf(ST.draft.genre) < 0) ST.draft.genre = 'mystery';
  if (ST.draft.lang !== 'ko' && ST.draft.lang !== 'en') ST.draft.lang = 'ko';
  if (ST.draft.minSec !== 90) ST.draft.minSec = 65;
  if (!SH.PACKS[ST.draft.pack]) ST.draft.pack = 'none';

  const $ = function (sel, root) { return (root || document).querySelector(sel); };
  const $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  const esc = UI.esc;

  /* ------------------------------------------------------------ persistence of current */
  function persistCurrent() {
    if (!script) { ST.current = null; return Store.save(); }
    ST.current = {
      topic: script.topic, genre: script.genre, pack: script.pack, lang: script.lang,
      seed: script.seed, hookIndex: script.hookIndex, minSec: script.minSec,
      beatsNarr: script.beats.map(function (b) { return b.narration; }),
      byok: !!script.byok
    };
    return Store.save();
  }

  function restoreCurrent() {
    const c = ST.current;
    if (!c || !c.topic) return;
    try {
      const s = SH.generate({ topic: c.topic, genre: c.genre, pack: c.pack, lang: c.lang, seed: c.seed, hookIndex: c.hookIndex, minSec: c.minSec });
      if (Array.isArray(c.beatsNarr) && c.beatsNarr.length === s.beats.length) {
        s.beats.forEach(function (b, i) { if (typeof c.beatsNarr[i] === 'string') b.narration = c.beatsNarr[i]; });
        SH.recount(s);
      }
      if (c.byok) s.byok = true;
      script = s;
    } catch (e) { script = null; }
  }

  /* ------------------------------------------------------------ generation */
  function doGenerate(opts) {
    opts = opts || {};
    const d = ST.draft;
    const topic = SH.normalizeTopic(d.topic);
    if (!topic) { UI.toast(t('toast.needTopic')); return false; }
    const pack = opts.pack != null ? opts.pack : (script ? script.pack : d.pack);
    let usePack = SH.PACKS[pack] ? pack : 'none';
    if (usePack !== 'none' && !ST.pro) usePack = 'none';
    if (opts.consume !== false) {
      if (ST.pro && Store.quotaLeft() === 0) { /* unlimited */ }
      if (!Store.consumeQuota()) { openPaywall('quota'); render(); return false; }
    }
    const seed = opts.seed != null ? opts.seed : 1;
    const hookIndex = opts.hookIndex != null ? opts.hookIndex : 0;
    script = SH.generate({ topic: topic, genre: d.genre, pack: usePack, lang: d.lang, seed: seed, hookIndex: hookIndex, minSec: d.minSec });
    script.sample = false;
    d.pack = usePack;
    const okCurrent = persistCurrent();
    const okHistory = Store.addHistory({ topic: topic, genre: d.genre, pack: usePack, lang: d.lang, seed: seed, hookIndex: hookIndex, minSec: d.minSec, ts: Date.now() });
    /* QuotaExceeded: the script is shown (in memory) but nothing was saved — say so instead of pretending. */
    if (!okCurrent || !okHistory) { UI.toast(t('toast.saveFailed')); }
    return true;
  }

  function applyHook(idx) {
    if (!script || !script.hooks[idx]) return;
    script.hookIndex = idx;
    script.beats[0].narration = script.hooks[idx].text;
    SH.recount(script);
    script.srt = SH.toSRT(script);
    persistCurrent();
    UI.toast(t('toast.hookApplied'));
    render();
  }

  function reroll() {
    if (!script) return;
    if (script.sample && !SH.normalizeTopic(ST.draft.topic)) {
      ST.draft.topic = script.topic;
      Store.save();
      const inp = $('#topicInput'); if (inp) inp.value = ST.draft.topic;
    }
    const newSeed = script.seed + 1;
    if (doGenerate({ seed: newSeed, hookIndex: 0, pack: script.pack })) {
      render();
      const hc = $('#hooksCard'); if (hc && hc.scrollIntoView) hc.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
  }

  function applyPack(pack) {
    if (pack !== 'none' && !ST.pro) { openPaywall('locked'); return; }
    const ok = doGenerate({ pack: pack, seed: script ? script.seed : 1, hookIndex: script ? script.hookIndex : 0 });
    if (ok) {
      UI.toast(pack === 'none' ? t('kit.packReset') : t('kit.packApplied', { name: SH.PACKS[pack][script.lang].name }));
      setTab('script');
    }
  }

  /* ------------------------------------------------------------ billing (shared PlayBilling bridge)
     window.PlayBillingBridge (www/billing-bridge.js) wraps the shared Capacitor plugin "PlayBilling"
     (android-plugin/PlayBillingPlugin.java, package com.jjudrolabs.billing).
     Production: real purchaseSubscription({ offerId, basePlanId, offerToken }) / restorePurchases().
     Web (no native bridge, no test mode): the existing notice toast stays. */
  const SUB_ID = 'shorthook_pro_monthly';
  function PB() { return window.PlayBillingBridge || null; }
  function billNative() { const b = PB(); return !!(b && b.isNative && b.isNative()); }
  function billAvailable() { const b = PB(); return !!(b && b.isAvailable && b.isAvailable()); }
  async function buyPro() {
    const b = PB();
    if (!b || !b.purchaseSubscription || !billAvailable()) { UI.toast(t('toast.prodPay')); return false; }
    const cfg = (b.product && b.product(SUB_ID)) || {};
    try {
      const res = await b.purchaseSubscription(SUB_ID, { offerId: cfg.offerId || undefined, basePlanId: cfg.basePlanId || undefined });
      if (res && res.ok) { Store.setPro(true); UI.closeModal(); UI.toast(t('toast.proOn')); render(); return true; }
      if (res && res.pending) { UI.toast(t('pay.pending')); return false; }
      if (res && res.status === 'canceled') { UI.toast(t('pay.canceled')); return false; }
      if (res && res.code === 'offer_not_found') { UI.toast(t('pay.offerMissing')); return false; }
      UI.toast(t('pay.failed')); return false;
    } catch (e) { UI.toast(t('pay.failed')); return false; }
  }
  async function restorePro() {
    const b = PB();
    if (b && b.restorePurchases && (billNative() || (b.isTestMode && b.isTestMode()))) {
      try {
        const res = await b.restorePurchases(SUB_ID);
        const sub = res && res.subscription;
        if (sub && sub.status === 'pending') { UI.toast(t('pay.pending')); return; }
        if (res && res.ok && sub && sub.status === 'active') { Store.setPro(true); UI.closeModal(); UI.toast(t('pay.restored')); render(); return; }
        UI.toast(t('pay.none')); return;
      } catch (e) { UI.toast(t('pay.none')); return; }
    }
    UI.toast(ST.pro ? t('pay.restored') : t('pay.none'));
  }
  async function refreshPro() {
    const b = PB();
    if (!b || !b.getSubscription) return;
    if (!billNative() && !(b.isTestMode && b.isTestMode())) return;
    try {
      const res = await b.getSubscription(SUB_ID);
      if (!res) return;
      if (res.status === 'active' && !ST.pro) { Store.setPro(true); render(); }
      else if (res.status === 'none' && ST.pro && billNative()) { Store.setPro(false); render(); }
    } catch (e) { /* ignore */ }
  }

  /* ------------------------------------------------------------ paywall */
  function openPaywall(reason) {
    const isQuota = reason === 'quota';
    const title = isQuota ? t('pay.quotaTitle') : t('pay.lockedTitle');
    const body = isQuota ? t('pay.quotaBody') : t('pay.lockedBody');
    const prod = Store.isProd();
    const html = '' +
      '<div class="sheet-handle"></div>' +
      '<div class="pay-badge">PRO</div>' +
      '<h3 class="sheet-title">' + esc(title) + '</h3>' +
      '<p class="sheet-body">' + esc(body) + '</p>' +
      '<ul class="pay-list">' +
        '<li><span>✓</span>' + esc(t('pay.b1')) + '</li>' +
        '<li><span>✓</span>' + esc(t('pay.b2')) + '</li>' +
        '<li><span>✓</span>' + esc(t('pay.b3')) + '</li>' +
        '<li><span>✓</span>' + esc(t('pay.b4')) + '</li>' +
      '</ul>' +
      '<div class="pay-price">' + esc(t('pay.price')) + '</div>' +
      '<div class="pay-trial">' + esc(t('pay.priceTrial')) + '</div>' +
      '<div class="pay-terms" role="note">' +
        '<div class="pay-terms-title">' + esc(t('pay.termsTitle')) + '</div>' +
        '<ul>' +
          '<li>' + esc(t('pay.terms1')) + '</li>' +
          '<li>' + esc(t('pay.terms2')) + '</li>' +
          '<li>' + esc(t('pay.terms3')) + '</li>' +
        '</ul>' +
      '</div>' +
      (prod
        ? '<button type="button" class="btn btn-primary" data-act="upgrade-real">' + esc(t('pay.upgradeReal')) + '</button>'
        : '<button type="button" class="btn btn-primary" data-act="upgrade-test">' + esc(t('pay.upgradeTest')) + '</button>') +
      '<button type="button" class="btn btn-ghost" data-act="restore-purchase">↻ ' + esc(t('pay.restore')) + '</button>' +
      '<a class="btn btn-ghost" href="https://play.google.com/store/account/subscriptions" target="_blank" rel="noopener noreferrer">' + esc(t('pay.manageLink')) + ' →</a>' +
      '<p class="pay-local-note">💾 ' + esc(t('pay.localNote')) + '</p>' +
      '<button type="button" class="btn btn-ghost" data-act="close-modal">' + esc(t('pay.later')) + '</button>';
    UI.openModal(html);
  }

  /* ------------------------------------------------------------ render: header */
  function renderHeader() {
    const pill = $('#planPill');
    pill.textContent = ST.pro ? 'PRO' : 'FREE';
    pill.classList.toggle('is-pro', !!ST.pro);
    $('#themeIco').textContent = ST.theme === 'light' ? '🌙' : '☀️';
    const sel = $('#langSelect');
    if (sel.value !== I18N.lang) sel.value = I18N.lang;
    $$('.nav-item').forEach(function (n) { n.classList.toggle('active', n.dataset.tab === tab); });
  }

  /* ------------------------------------------------------------ render: create */
  function renderCreate() {
    const d = ST.draft;
    const g = SH.CONTENT[d.genre][d.lang];
    copyMap = {};
    const left = Store.quotaLeft();
    const quotaTxt = ST.pro ? t('create.quotaPro') : t('create.quotaFree', { left: left, total: Store.DAILY_FREE });
    const quotaCls = (!ST.pro && left === 0) ? 'pill pill-amber' : 'pill pill-cyan';

    let html = '' +
      '<section class="hero">' +
        '<div class="eyebrow">✦ ' + esc(t('create.eyebrow')) + '</div>' +
        '<h1 class="hero-title">' + esc(t('create.title')) + '</h1>' +
        '<p class="hero-sub">' + esc(t('create.sub')) + '</p>' +
        '<div class="hero-meta"><span class="' + quotaCls + '" id="quotaPill">' + esc(quotaTxt) + '</span></div>' +
      '</section>' +
      '<section class="card" id="composeCard">' +
        '<label class="fld-lbl" for="topicInput">' + esc(t('create.topicLabel')) + '</label>' +
        '<textarea id="topicInput" class="topic-input" rows="2" maxlength="90" placeholder="' + esc(t('create.topicPh')) + '">' + esc(d.topic) + '</textarea>' +
        '<div class="ex-row">' +
          '<span class="ex-lbl">' + esc(t('create.examples')) + '</span>' +
          g.examples.map(function (ex) {
            return '<button type="button" class="ex-chip" data-act="ex" data-ex="' + esc(ex) + '">' + esc(ex) + '</button>';
          }).join('') +
        '</div>' +

        '<div class="fld-lbl">' + esc(t('create.genreLabel')) + '</div>' +
        '<div class="genre-grid">' +
          SH.GENRE_LIST.map(function (x) {
            const nm = SH.CONTENT[x.id][d.lang].name;
            return '<button type="button" class="genre-chip' + (x.id === d.genre ? ' is-on' : '') + '" data-act="genre" data-genre="' + x.id + '" aria-pressed="' + (x.id === d.genre ? 'true' : 'false') + '">' +
              '<span class="g-ico">' + x.icon + '</span><span class="g-name">' + esc(nm) + '</span></button>';
          }).join('') +
        '</div>' +

        '<div class="grid-2">' +
          '<div><div class="fld-lbl">' + esc(t('create.langLabel')) + '</div>' +
            '<div class="seg">' +
              '<button type="button" class="seg-btn' + (d.lang === 'ko' ? ' is-on' : '') + '" data-act="outlang" data-v="ko">' + esc(t('create.outKo')) + '</button>' +
              '<button type="button" class="seg-btn' + (d.lang === 'en' ? ' is-on' : '') + '" data-act="outlang" data-v="en">' + esc(t('create.outEn')) + '</button>' +
            '</div></div>' +
          '<div><div class="fld-lbl">' + esc(t('create.durLabel')) + '</div>' +
            '<div class="seg">' +
              '<button type="button" class="seg-btn' + (d.minSec === 65 ? ' is-on' : '') + '" data-act="dur" data-v="65">' + esc(t('create.dur65')) + '</button>' +
              '<button type="button" class="seg-btn' + (d.minSec === 90 ? ' is-on' : '') + '" data-act="dur" data-v="90">' + esc(t('create.dur90')) + '</button>' +
            '</div></div>' +
        '</div>' +

        '<label class="fld-lbl" for="packSelect">' + esc(t('create.packLabel')) + '</label>' +
        '<select id="packSelect" class="select">' +
          '<option value="none">' + esc(t('create.packDefault')) + '</option>' +
          SH.PACK_LIST.map(function (p) {
            const locked = !ST.pro;
            return '<option value="' + p.id + '"' + (d.pack === p.id ? ' selected' : '') + '>' + (locked ? '🔒 ' : '') + p.icon + ' ' + esc(SH.PACKS[p.id][d.lang].name) + (locked ? ' · PRO' : '') + '</option>';
          }).join('') +
        '</select>' +

        '<button type="button" class="btn btn-primary btn-generate" id="generateBtn" data-act="generate">✨ ' + esc(t('create.generate')) + '</button>' +
        '<p class="hint-line">' + esc(t('app.footer', { G: SH.VERSION })) + '</p>' +
      '</section>';

    if (script) {
      const activeType = script.hooks[script.hookIndex] ? script.hooks[script.hookIndex].type : 'question';
      html += '' +
        '<section class="card" id="hooksCard">' +
          '<div class="card-head">' +
            '<div><div class="card-title">' + esc(t('create.hooksTitle')) + '</div><div class="card-sub">' + esc(t('create.hooksSub')) + '</div></div>' +
            '<button type="button" class="btn btn-sm" data-act="reroll">🔄 ' + esc(t('create.reroll')) + '</button>' +
          '</div>' +
          (script.sample ? '<p class="hint-line sample-note">' + esc(t('create.sampleNote')) + '</p>' : '') +
          '<div class="meta-line"><span>' + esc(SH.CONTENT[script.genre][script.lang].name) + '</span><span>·</span><span>' + Math.round(script.total) + esc(t('common.sec')) + '</span><span>·</span><span>' + (script.lang === 'ko' ? script.charCount + t('common.chars') : script.wordCount + ' ' + t('common.words')) + '</span><span>·</span><span>' + esc(t('hook.' + activeType)) + '</span></div>' +
          '<div class="hook-list">' +
            script.hooks.map(function (h, i) {
              const on = i === script.hookIndex;
              return '<button type="button" class="hook-card' + (on ? ' is-on' : '') + '" data-act="hook" data-idx="' + i + '">' +
                '<span class="hook-top"><span class="hook-type">' + esc(t('hook.' + h.type)) + '</span><span class="hook-cta">' + (on ? '● ' + esc(t('create.hookOn')) : esc(t('create.hookUse')) + ' →') + '</span></span>' +
                '<span class="hook-text">' + esc(h.text) + '</span>' +
              '</button>';
            }).join('') +
          '</div>' +
          '<button type="button" class="btn btn-secondary" data-act="goto" data-tab="script">' + esc(t('create.openScript')) + '</button>' +
        '</section>';
    } else {
      html += '' +
        '<section class="card empty-card">' +
          '<div class="empty-ico">🎬</div>' +
          '<div class="card-title">' + esc(t('create.emptyTitle')) + '</div>' +
          '<p class="card-sub">' + esc(t('create.emptyBody')) + '</p>' +
        '</section>' +
        '<section class="card steps-card">' +
          '<div class="card-title">' + esc(t('create.stepsTitle')) + '</div>' +
          '<ol class="steps">' +
            ['create.step1', 'create.step2', 'create.step3', 'create.step4'].map(function (k) { return '<li>' + esc(t(k)) + '</li>'; }).join('') +
          '</ol>' +
        '</section>';
    }
    return html;
  }

  /* ------------------------------------------------------------ render: script */
  function beatTimeTxt(b) { return SH.fmtShort(b.start) + ' – ' + SH.fmtShort(b.end); }

  function renderScript() {
    if (!script) {
      return '<section class="view-head"><h2 class="view-title">' + esc(t('script.title')) + '</h2></section>' +
        '<section class="card empty-card"><div class="empty-ico">📝</div><p class="card-sub">' + esc(t('script.empty')) + '</p>' +
        '<button type="button" class="btn btn-primary" data-act="goto" data-tab="create">' + esc(t('script.goCreate')) + '</button></section>';
    }
    copyMap['full'] = script.beats.map(function (b) { return '[' + SH.fmtShort(b.start) + '] ' + b.label + '\n' + b.narration; }).join('\n\n');
    let html = '' +
      '<section class="view-head">' +
        '<div class="view-title-row"><h2 class="view-title">' + esc(t('script.title')) + '</h2>' +
        '<button type="button" class="btn btn-sm" data-act="copy" data-key="full">📋 ' + esc(t('script.copyAll')) + '</button></div>' +
        '<div class="meta-line" id="scriptMeta"><span>' + esc(SH.CONTENT[script.genre][script.lang].name) + '</span><span>·</span><span id="metaDur">' + Math.round(script.total) + esc(t('common.sec')) + '</span><span>·</span><span id="metaCount">' + (script.lang === 'ko' ? script.charCount + t('common.chars') : script.wordCount + ' ' + t('common.words')) + '</span>' + (script.byok ? '<span class="tag-byok">BYOK</span>' : '') + '</div>' +
        '<p class="hint-line">' + esc(t('script.editHint')) + '</p>' +
      '</section>' +
      '<div class="beat-list">' +
        script.beats.map(function (b, i) {
          return '<article class="beat-card" data-key="' + b.key + '" data-bi="' + i + '">' +
            '<div class="beat-head">' +
              '<span class="beat-time">' + beatTimeTxt(b) + '</span>' +
              '<span class="beat-label">' + (b.key === 'hook' ? '⚡ ' : '') + esc(b.label) + '</span>' +
              '<span class="beat-dur">' + Math.round(b.dur) + esc(t('common.sec')) + '</span>' +
            '</div>' +
            '<label class="fld-lbl" for="beatTa' + i + '">' + esc(t('script.narration')) + '</label>' +
            '<textarea id="beatTa' + i + '" class="beat-ta" data-beat="' + i + '" rows="3" spellcheck="false">' + esc(b.narration) + '</textarea>' +
            '<div class="beat-meta">' +
              (b.onair && b.onair[0] ? '<span class="chip chip-cyan">🖼 ' + esc(t('script.onair')) + ': ' + esc(b.onair[0]) + '</span>' : '') +
              (b.broll ? '<span class="chip">🎞 ' + esc(t('script.broll')) + ': ' + esc(b.broll) + '</span>' : '') +
              (b.hint ? '<span class="chip chip-amber">💎 ' + esc(t('script.factSlot')) + ': ' + esc(b.hint) + '</span>' : '') +
            '</div>' +
          '</article>';
        }).join('') +
      '</div>' +
      '<button type="button" class="btn btn-secondary" data-act="goto" data-tab="srt">' + esc(t('script.toSrt')) + '</button>';
    return html;
  }

  /* ------------------------------------------------------------ render: srt */
  function renderSrt() {
    if (!script) {
      return '<section class="view-head"><h2 class="view-title">' + esc(t('srt.title')) + '</h2></section>' +
        '<section class="card empty-card"><div class="empty-ico">💬</div><p class="card-sub">' + esc(t('srt.empty')) + '</p>' +
        '<button type="button" class="btn btn-primary" data-act="goto" data-tab="create">' + esc(t('script.goCreate')) + '</button></section>';
    }
    copyMap['srt'] = SH.toSRT(script);
    const mainIsKo = script.lang === 'ko';
    const twinLang = script.lang === 'ko' ? 'en' : 'ko';
    const twinLocked = !ST.pro;
    let html = '' +
      '<section class="view-head">' +
        '<h2 class="view-title">' + esc(t('srt.title')) + '</h2>' +
        '<p class="hint-line">' + esc(t('srt.sub')) + '</p>' +
        '<div class="meta-line"><span>' + esc(t('srt.summary', { n: script.cues.length, sec: Math.round(script.total) })) + '</span></div>' +
      '</section>' +
      '<section class="card">' +
        '<div class="dl-row">' +
          '<button type="button" class="btn btn-primary" data-act="dl-srt" data-which="main">⬇️ ' + esc(mainIsKo ? t('srt.koBtn') : t('srt.enBtn')) + '</button>' +
          '<button type="button" class="btn btn-secondary' + (twinLocked ? ' is-locked' : '') + '" data-act="dl-srt" data-which="twin">' + (twinLocked ? '🔒 ' : '⬇️ ') + esc(twinLang === 'ko' ? t('srt.koBtn') : t('srt.enBtn')) + (twinLocked ? ' · PRO' : '') + '</button>' +
        '</div>' +
        (twinLocked ? '<p class="lock-note">🔒 ' + esc(t('srt.lockedNote')) + '</p>' : '') +
        '<p class="hint-line">' + esc(t('srt.twinNote')) + '</p>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-act="copy" data-key="srt">📋 ' + esc(t('srt.copy')) + '</button>' +
        '<p class="hint-line">' + esc(t('srt.howTo')) + '</p>' +
      '</section>' +
      '<section class="card">' +
        '<div class="card-title">' + esc(t('srt.cuesTitle')) + '</div>' +
        '<ol class="cue-list">' +
          script.cues.map(function (c, i) {
            return '<li class="cue"><span class="cue-idx">' + (i + 1) + '</span><span class="cue-time">' + SH.fmtSrtTime(c.start) + ' → ' + SH.fmtSrtTime(c.end) + '</span><span class="cue-txt">' + esc(c.text) + '</span></li>';
          }).join('') +
        '</ol>' +
      '</section>';
    return html;
  }

  /* ------------------------------------------------------------ render: kit */
  function renderKit() {
    if (!script) {
      return '<section class="view-head"><h2 class="view-title">' + esc(t('kit.title')) + '</h2></section>' +
        '<section class="card empty-card"><div class="empty-ico">📦</div><p class="card-sub">' + esc(t('kit.empty')) + '</p>' +
        '<button type="button" class="btn btn-primary" data-act="goto" data-tab="create">' + esc(t('script.goCreate')) + '</button></section>';
    }
    copyMap['chapters'] = script.chapters;
    copyMap['hashtags'] = script.hashtags;
    copyMap['tags'] = script.searchTags;
    copyMap['pinA'] = script.pinned.a;
    copyMap['pinB'] = script.pinned.b;

    function kitCard(key, title, note, body, mono) {
      return '<section class="card kit-card">' +
        '<div class="card-head"><div class="card-title">' + esc(title) + '</div>' +
        '<button type="button" class="btn btn-sm" data-act="copy" data-key="' + key + '">📋 ' + esc(t('common.copy')) + '</button></div>' +
        (note ? '<p class="hint-line">' + esc(note) + '</p>' : '') +
        '<pre class="kit-pre' + (mono ? ' mono' : '') + '">' + esc(body) + '</pre>' +
      '</section>';
    }

    let html = '' +
      '<section class="view-head"><h2 class="view-title">' + esc(t('kit.title')) + '</h2><p class="hint-line">' + esc(t('kit.sub')) + '</p></section>' +
      kitCard('chapters', '🗂 ' + t('kit.chapters'), t('kit.chaptersNote'), script.chapters, true) +
      kitCard('hashtags', '# ' + t('kit.hashtags'), '', script.hashtags, false) +
      kitCard('tags', '🔎 ' + t('kit.tags'), '', script.searchTags, false) +
      '<section class="card kit-card">' +
        '<div class="card-title">💬 ' + esc(t('kit.pin')) + '</div>' +
        '<div class="pin-row"><span class="pin-tag">A</span><p class="pin-txt">' + esc(script.pinned.a) + '</p>' +
        '<button type="button" class="btn btn-sm" data-act="copy" data-key="pinA">📋</button></div>' +
        '<div class="pin-row"><span class="pin-tag">B</span><p class="pin-txt">' + esc(script.pinned.b) + '</p>' +
        '<button type="button" class="btn btn-sm" data-act="copy" data-key="pinB">📋</button></div>' +
      '</section>' +
      '<section class="card">' +
        '<div class="card-title">🧩 ' + esc(t('kit.packsTitle')) + '</div>' +
        '<p class="hint-line">' + esc(t('kit.packsSub')) + '</p>' +
        '<div class="pack-list">' +
          '<button type="button" class="pack-card' + (script.pack === 'none' ? ' is-on' : '') + '" data-act="pack" data-pack="none">' +
            '<span class="pack-ico">📐</span><span class="pack-body"><span class="pack-name">' + esc(t('kit.packBase')) + '</span><span class="pack-desc">' + esc(t('kit.packBaseDesc')) + '</span></span>' +
            '<span class="pack-state">' + (script.pack === 'none' ? '● ' + esc(t('common.applied')) : esc(t('common.apply'))) + '</span></button>' +
          SH.PACK_LIST.map(function (p) {
            const pd = SH.PACKS[p.id][script.lang];
            const on = script.pack === p.id;
            const locked = !ST.pro;
            return '<button type="button" class="pack-card' + (on ? ' is-on' : '') + (locked ? ' is-locked' : '') + '" data-act="pack" data-pack="' + p.id + '">' +
              '<span class="pack-ico">' + p.icon + '</span><span class="pack-body"><span class="pack-name">' + esc(pd.name) + '</span><span class="pack-desc">' + esc(pd.desc) + '</span></span>' +
              '<span class="pack-state">' + (on ? '● ' + esc(t('common.applied')) : (locked ? '🔒 PRO' : esc(t('common.apply')))) + '</span></button>';
          }).join('') +
        '</div>' +
        '<p class="hint-line warn-line">⚠️ ' + esc(t('kit.factNote')) + '</p>' +
      '</section>';
    return html;
  }

  /* ------------------------------------------------------------ render: more */
  function renderMore() {
    copyMap = {};
    const prod = Store.isProd();
    const key = UI.loadByokKey();
    const prov = ST.byok.provider || 'none';
    const provName = prov === 'gemini' ? t('more.provGemini') : prov === 'openai' ? t('more.provOpenai') : '';
    const cmpRows = [1, 2, 3, 4, 5].map(function (i) {
      return '<tr><th>' + esc(t('more.cmp' + i)) + '</th><td>' + esc(t('more.cmp' + i + 'F')) + '</td><td class="cmp-pro">' + esc(t('more.cmp' + i + 'P')) + '</td></tr>';
    }).join('');

    const histCap = ST.pro ? 30 : 5;
    const hist = ST.history.slice(0, histCap);

    let html = '' +
      '<section class="view-head"><h2 class="view-title">' + esc(t('more.title')) + '</h2></section>' +

      '<section class="card plan-card' + (ST.pro ? ' is-pro' : '') + '">' +
        '<div class="plan-top"><span class="plan-badge">' + (ST.pro ? 'PRO' : 'FREE') + '</span>' +
        '<div><div class="card-title">' + esc(ST.pro ? t('more.planProTitle') : t('more.planFreeTitle')) + '</div>' +
        '<div class="card-sub">' + esc(ST.pro ? t('more.planProSub') : t('more.planFreeSub')) + '</div></div></div>' +
        (ST.pro ? '<div class="pro-active">✓ ' + esc(t('pay.proActive')) + '</div>' : '<button type="button" class="btn btn-primary" data-act="open-paywall" data-reason="locked">⭐ ' + esc(t('more.upgrade')) + ' · ' + esc(t('pay.price')) + '</button>') +
        '<div class="card-title cmp-title">' + esc(t('more.compareTitle')) + '</div>' +
        '<div class="cmp-wrap"><table class="cmp-table" id="planCompare">' +
          '<thead><tr><th>' + esc(t('more.cmpFeature')) + '</th><th>' + esc(t('more.cmpFree')) + '</th><th>' + esc(t('more.cmpPro')) + '</th></tr></thead>' +
          '<tbody>' + cmpRows + '</tbody>' +
        '</table></div>' +
      '</section>' +

      '<section class="card notice-card" id="billingNotice" role="note">' +
        '<div class="card-title">ⓘ ' + esc(t('more.billingTitle')) + '</div>' +
        '<p class="hint-line">↻ ' + esc(t('more.restoreHint')) + '</p>' +
        '<p class="hint-line">🗑 ' + esc(t('more.appDeleteNote')) + '</p>' +
        '<p class="hint-line">💾 ' + esc(t('more.localStoreNote')) + '</p>' +
        '<a class="btn btn-ghost btn-sm" href="https://play.google.com/store/account/subscriptions" target="_blank" rel="noopener noreferrer">' + esc(t('pay.manageLink')) + ' →</a>' +
      '</section>' +

      (prod ? '' :
        '<section class="card test-card" id="testPlanRow">' +
          '<div class="card-title">🧪 ' + esc(t('more.testTitle')) + '</div>' +
          '<p class="hint-line">' + esc(t('more.testSub')) + '</p>' +
          '<div class="seg seg-wide">' +
            '<button type="button" class="seg-btn' + (!ST.pro ? ' is-on' : '') + '" data-act="pro-toggle" data-on="0">' + esc(t('more.testFree')) + '</button>' +
            '<button type="button" class="seg-btn' + (ST.pro ? ' is-on' : '') + '" data-act="pro-toggle" data-on="1">' + esc(t('more.testPro')) + '</button>' +
          '</div>' +
        '</section>') +

      '<section class="card byok-card" id="byokCard">' +
        '<div class="card-title">🔑 ' + esc(t('more.byokTitle')) + '</div>' +
        '<p class="hint-line">' + esc(t('more.byokDesc')) + '</p>' +
        '<label class="fld-lbl" for="byokProvider">' + esc(t('more.provider')) + '</label>' +
        '<select id="byokProvider" class="select">' +
          '<option value="none"' + (prov === 'none' ? ' selected' : '') + '>' + esc(t('more.provNone')) + '</option>' +
          '<option value="gemini"' + (prov === 'gemini' ? ' selected' : '') + '>' + esc(t('more.provGemini')) + '</option>' +
          '<option value="openai"' + (prov === 'openai' ? ' selected' : '') + '>' + esc(t('more.provOpenai')) + '</option>' +
        '</select>' +
        '<label class="fld-lbl" for="byokModel">' + esc(t('more.model')) + '</label>' +
        '<input id="byokModel" class="select input-txt" type="text" autocomplete="off" spellcheck="false" placeholder="' + esc(prov === 'openai' ? 'gpt-4o-mini' : 'gemini-2.5-flash') + '" value="' + esc(ST.byok.model || '') + '">' +
        '<label class="fld-lbl" for="byokKey">' + esc(t('more.keyLabel')) + '</label>' +
        '<input id="byokKey" class="select input-txt" type="password" autocomplete="off" spellcheck="false" placeholder="' + esc(t('more.keyPh')) + '" value="">' +
        '<div class="key-status" id="keyStatus">' + (key ? '● ' + esc(t('more.keySaved', { provider: provName || 'API' })) : '○ ' + esc(t('more.keyNone'))) + '</div>' +
        '<div class="byok-btns">' +
          '<button type="button" class="btn btn-secondary btn-sm" data-act="byok-save">' + esc(t('more.save')) + '</button>' +
          '<button type="button" class="btn btn-ghost btn-sm" data-act="byok-clear">' + esc(t('more.clearKey')) + '</button>' +
        '</div>' +
        '<button type="button" class="btn btn-primary" id="byokRunBtn" data-act="byok-run">✨ ' + esc(t('more.byokRun')) + '</button>' +
        '<p class="hint-line">' + esc(t('more.byokHint')) + '</p>' +
      '</section>' +

      '<section class="card">' +
        '<div class="card-title">🕘 ' + esc(t('more.history')) + ' <span class="count-badge">' + hist.length + '/' + histCap + '</span></div>' +
        (hist.length ? '<ul class="hist-list">' + hist.map(function (h, i) {
          const dt = new Date(h.ts || 0);
          const when = (dt.getMonth() + 1) + '/' + dt.getDate() + ' ' + String(dt.getHours()).padStart(2, '0') + ':' + String(dt.getMinutes()).padStart(2, '0');
          return '<li class="hist-item"><div class="hist-info"><span class="hist-topic">' + esc(h.topic) + '</span>' +
            '<span class="hist-meta">' + esc(SH.CONTENT[h.genre][h.lang].name) + (h.pack && h.pack !== 'none' ? ' · ' + esc(SH.PACKS[h.pack][h.lang].name) : '') + ' · ' + h.minSec + 's · ' + when + '</span></div>' +
            '<button type="button" class="btn btn-secondary btn-sm" data-act="restore" data-idx="' + i + '">' + esc(t('more.restore')) + '</button></li>';
        }).join('') + '</ul>' : '<p class="hint-line">' + esc(t('more.historyEmpty')) + '</p>') +
      '</section>' +

      '<section class="card">' +
        '<div class="card-title">🎨 ' + esc(t('more.theme')) + '</div>' +
        '<div class="seg seg-wide">' +
          '<button type="button" class="seg-btn' + (ST.theme !== 'light' ? ' is-on' : '') + '" data-act="theme-set" data-theme="dark">🌙 ' + esc(t('more.themeDark')) + '</button>' +
          '<button type="button" class="seg-btn' + (ST.theme === 'light' ? ' is-on' : '') + '" data-act="theme-set" data-theme="light">☀️ ' + esc(t('more.themeLight')) + '</button>' +
        '</div>' +
      '</section>' +

      '<section class="card faq-card">' +
        '<div class="card-title">❓ ' + esc(t('more.faqTitle')) + '</div>' +
        [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (i) {
          return '<details class="faq"><summary>' + esc(t('faq.q' + i)) + '</summary><p>' + esc(t('faq.a' + i)) + '</p></details>';
        }).join('') +
      '</section>' +
      '<p class="hint-line legal-note">' + esc(t('more.legalNote')) + '</p>' +

      '<p class="foot-note">' + esc(t('app.footer', { G: SH.VERSION })) + '</p>';
    return html;
  }

  /* ------------------------------------------------------------ render root */
  function render() {
    renderHeader();
    const main = $('#main');
    let html = '';
    if (tab === 'create') html = renderCreate();
    else if (tab === 'script') html = renderScript();
    else if (tab === 'srt') html = renderSrt();
    else if (tab === 'kit') html = renderKit();
    else html = renderMore();
    main.innerHTML = '<div class="view view-' + tab + '">' + html + '</div>' +
      (window.HouseAd ? HouseAd.html({ free: !ST.pro, lang: I18N.lang }) : '');
    main.scrollTop = 0;

    if (tab === 'script') {
      $$('.beat-ta', main).forEach(function (ta) { autoGrow(ta); });
    }
  }

  function autoGrow(ta) {
    ta.style.height = 'auto';
    ta.style.height = Math.max(70, ta.scrollHeight + 2) + 'px';
  }

  function setTab(name) {
    tab = name;
    ST.lastTab = name;
    Store.save();
    render();
  }

  function updateTimeBadges() {
    if (!script) return;
    $$('.beat-card').forEach(function (card) {
      const i = +card.dataset.bi;
      const b = script.beats[i];
      if (!b) return;
      const tm = $('.beat-time', card), du = $('.beat-dur', card);
      if (tm) tm.textContent = beatTimeTxt(b);
      if (du) du.textContent = Math.round(b.dur) + t('common.sec');
    });
    const md = $('#metaDur'), mc = $('#metaCount');
    if (md) md.textContent = Math.round(script.total) + t('common.sec');
    if (mc) mc.textContent = script.lang === 'ko' ? script.charCount + t('common.chars') : script.wordCount + ' ' + t('common.words');
    copyMap['full'] = script.beats.map(function (b) { return '[' + SH.fmtShort(b.start) + '] ' + b.label + '\n' + b.narration; }).join('\n\n');
  }

  /* ------------------------------------------------------------ actions */
  async function onAction(el) {
    const act = el.dataset.act;
    if (act === 'goto') { setTab(el.dataset.tab); return; }
    if (act === 'close-modal') { UI.closeModal(); return; }
    if (act === 'open-paywall') {
      if (ST.pro) { setTab('more'); return; }
      openPaywall(el.dataset.reason || 'locked'); return;
    }
    if (act === 'upgrade-test') {
      if (Store.isProd()) return;
      Store.setPro(true);
      UI.closeModal();
      UI.toast(t('toast.proOn'));
      render();
      return;
    }
    if (act === 'upgrade-real') {
      await buyPro();
      return;
    }
    if (act === 'restore-purchase') {
      await restorePro();
      return;
    }
    if (act === 'ex') {
      ST.draft.topic = el.dataset.ex || '';
      Store.save();
      const inp = $('#topicInput');
      if (inp) { inp.value = ST.draft.topic; }
      return;
    }
    if (act === 'genre') {
      ST.draft.genre = el.dataset.genre;
      Store.save();
      render();
      return;
    }
    if (act === 'outlang') {
      ST.draft.lang = el.dataset.v === 'en' ? 'en' : 'ko';
      Store.save();
      render();
      return;
    }
    if (act === 'dur') {
      ST.draft.minSec = el.dataset.v === '90' ? 90 : 65;
      Store.save();
      render();
      return;
    }
    if (act === 'generate') {
      if (doGenerate({ seed: 1, hookIndex: 0, consume: true })) {
        render();
        const hc = $('#hooksCard'); if (hc && hc.scrollIntoView) hc.scrollIntoView({ block: 'start', behavior: 'smooth' });
      } else {
        render();
      }
      return;
    }
    if (act === 'reroll') { reroll(); return; }
    if (act === 'hook') { applyHook(+el.dataset.idx); return; }
    if (act === 'pack') { applyPack(el.dataset.pack); return; }
    if (act === 'dl-srt') {
      const which = el.dataset.which;
      if (!script) { UI.toast(t('toast.nothing')); return; }
      if (which === 'twin' && !ST.pro) { openPaywall('locked'); return; }
      const s = which === 'twin' ? script.twin : script;
      if (!s) return;
      UI.downloadFile('shorthook_' + s.lang + '_' + UI.safeFile(s.topic) + '.srt', SH.toSRT(s), 'application/x-subrip;charset=utf-8');
      UI.toast(t('toast.downloaded'));
      return;
    }
    if (act === 'copy') {
      const txt = copyMap[el.dataset.key];
      if (!txt) { UI.toast(t('toast.nothing')); return; }
      const ok = await UI.copyText(txt);
      UI.toast(ok ? t('toast.copied') : t('toast.copyFail'));
      return;
    }
    if (act === 'pro-toggle') {
      if (Store.isProd()) return;
      const on = el.dataset.on === '1';
      Store.setPro(on);
      if (!on && ST.draft.pack !== 'none' && script && script.pack !== 'none') {
        // keep the generated text, but reset draft pack so the next generate is allowed
        ST.draft.pack = 'none';
      }
      UI.toast(on ? t('toast.proOn') : t('toast.proOff'));
      render();
      return;
    }
    if (act === 'byok-save') {
      const prov = $('#byokProvider') ? $('#byokProvider').value : 'none';
      const model = $('#byokModel') ? $('#byokModel').value.trim() : '';
      const key = $('#byokKey') ? $('#byokKey').value.trim() : '';
      ST.byok = { provider: prov, model: model };
      if (key) UI.saveByokKey(key);
      UI.toast(Store.save() ? t('toast.saved') : t('toast.saveFailed'));
      render();
      return;
    }
    if (act === 'byok-clear') {
      UI.saveByokKey('');
      UI.toast(t('toast.cleared'));
      render();
      return;
    }
    if (act === 'byok-run') {
      if (!ST.byokConsent) { openByokConsent(); return; }
      await runByok(); return;
    }
    if (act === 'byok-consent') {
      ST.byokConsent = true;
      Store.save();
      UI.closeModal();
      await runByok();
      return;
    }
    if (act === 'restore') {
      const h = ST.history[+el.dataset.idx];
      if (!h) return;
      script = SH.generate({ topic: h.topic, genre: h.genre, pack: h.pack, lang: h.lang, seed: h.seed, hookIndex: h.hookIndex, minSec: h.minSec });
      ST.draft = Object.assign({}, ST.draft, { topic: h.topic, genre: h.genre, lang: h.lang, minSec: h.minSec, pack: h.pack });
      persistCurrent();
      UI.toast(t('toast.restored'));
      setTab('script');
      return;
    }
    if (act === 'theme-set') {
      UI.applyTheme(el.dataset.theme);
      Store.save();
      render();
      return;
    }
  }

  function openByokConsent() {
    const key = UI.loadByokKey();
    const prov = ST.byok.provider;
    if (!prov || prov === 'none' || !key) { UI.toast(t('toast.byokNoKey')); return; }
    const html = '' +
      '<div class="sheet-handle"></div>' +
      '<h3 class="sheet-title">' + esc(t('byok.consentTitle')) + '</h3>' +
      '<p class="sheet-body">' + esc(t('byok.consentBody')) + '</p>' +
      '<button type="button" class="btn btn-primary" data-act="byok-consent">' + esc(t('byok.consentAgree')) + '</button>' +
      '<button type="button" class="btn btn-ghost" data-act="close-modal">' + esc(t('byok.consentCancel')) + '</button>';
    UI.openModal(html);
  }

  async function runByok() {
    const key = UI.loadByokKey();
    const prov = ST.byok.provider;
    if (!prov || prov === 'none' || !key) { UI.toast(t('toast.byokNoKey')); return; }
    const d = ST.draft;
    const topic = SH.normalizeTopic(d.topic);
    if (!topic) { UI.toast(t('toast.needTopic')); return; }
    const btn = $('#byokRunBtn');
    if (btn) { btn.disabled = true; btn.textContent = '⏳ ' + t('more.byokRun') + '…'; }
    try {
      const data = await SH.callBYOK({ provider: prov, key: key, model: ST.byok.model, topic: topic, genre: d.genre, lang: d.lang, minSec: d.minSec });
      if (!script || script.topic !== topic || script.lang !== d.lang || script.genre !== d.genre) {
        script = SH.generate({ topic: topic, genre: d.genre, pack: 'none', lang: d.lang, seed: 1, hookIndex: 0, minSec: d.minSec });
      }
      SH.applyBYOK(script, data);
      persistCurrent();
      UI.toast(t('toast.byokDone'));
      render();
    } catch (err) {
      UI.toast(t('toast.byokFail', { msg: (err && err.message) ? err.message : 'error' }));
      render();
    }
  }

  /* ------------------------------------------------------------ events */
  function bind() {
    document.addEventListener('click', function (e) {
      const backdrop = e.target.closest ? e.target.closest('[data-close]') : null;
      if (backdrop && e.target === backdrop) { UI.closeModal(); return; }
      const el = e.target.closest ? e.target.closest('[data-act]') : null;
      if (!el) return;
      onAction(el);
    });

    $('#main').addEventListener('input', function (e) {
      if (e.target.id === 'topicInput') {
        ST.draft.topic = e.target.value;
        Store.save();
        return;
      }
      if (e.target.classList && e.target.classList.contains('beat-ta')) {
        const i = +e.target.dataset.beat;
        if (!script || !script.beats[i]) return;
        script.beats[i].narration = e.target.value;
        autoGrow(e.target);
        clearTimeout(editTimer);
        editTimer = setTimeout(function () {
          if (!script) return;
          SH.recount(script);
          persistCurrent();
          updateTimeBadges();
        }, 220);
      }
    });

    $('#main').addEventListener('change', function (e) {
      if (e.target.id === 'packSelect') {
        const v = e.target.value;
        if (v !== 'none' && !ST.pro) {
          e.target.value = script ? script.pack : 'none';
          openPaywall('locked');
          return;
        }
        ST.draft.pack = v;
        Store.save();
        if (script) {
          applyPack(v);
        }
        return;
      }
      if (e.target.id === 'byokProvider') {
        ST.byok.provider = e.target.value;
        Store.save();
        const mdl = $('#byokModel');
        if (mdl) mdl.placeholder = e.target.value === 'openai' ? 'gpt-4o-mini' : 'gemini-2.5-flash';
      }
    });

    $$('.nav-item').forEach(function (n) {
      n.addEventListener('click', function () { setTab(n.dataset.tab); });
    });

    $('#themeToggle').addEventListener('click', function () {
      UI.applyTheme(ST.theme === 'light' ? 'dark' : 'light');
      Store.save();
      render();
    });

    $('#planPill').addEventListener('click', function () { setTab('more'); });

    $('#langSelect').addEventListener('change', function (e) {
      const lang = e.target.value === 'en' ? 'en' : 'ko';
      I18N.set(lang);
      ST.draft.lang = lang;
      if (script) {
        // swap the script to the twin language so the whole screen matches the UI language
        const src = script.lang === lang ? script : script.twin;
        if (src) {
          script = SH.generate({ topic: script.topic, genre: script.genre, pack: script.pack, lang: lang, seed: script.seed, hookIndex: script.hookIndex, minSec: script.minSec });
          persistCurrent();
        }
      }
      Store.save();
      I18N.applyStatic();
      render();
    });
  }

  /* ------------------------------------------------------------ init */
  function init() {
    I18N.lang = ST.uiLang === 'en' ? 'en' : 'ko';
    document.documentElement.lang = I18N.lang;
    UI.applyTheme(ST.theme);
    I18N.applyStatic();
    restoreCurrent();
    if (!script && !(ST.history && ST.history.length) && !ST.seenSample) {
      /* first run: show one instant sample script (does not use quota or history) */
      try {
        const d = ST.draft;
        const ex = SH.CONTENT[d.genre][d.lang].examples[0];
        const s = SH.generate({ topic: ex, genre: d.genre, pack: 'none', lang: d.lang, seed: 1, hookIndex: 0, minSec: d.minSec });
        s.sample = true;
        script = s;
        ST.seenSample = true;
        Store.save();
      } catch (e) { /* ignore */ }
    }
    bind();
    render();
    refreshPro();
    document.addEventListener('click', function (e) {
      const a = e.target && e.target.closest ? e.target.closest('a[href*="play.google.com/store/account/subscriptions"]') : null;
      if (a && billNative()) {
        const b = PB();
        if (b && b.openSubscriptionManagement) { e.preventDefault(); b.openSubscriptionManagement({ productId: SUB_ID }); }
      }
    });
    try {
      if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
        navigator.serviceWorker.register('./sw.js').catch(function () {});
      }
    } catch (e) { /* ignore */ }
    window.__SH_APP = {
      getScript: function () { return script; },
      setTab: setTab,
      render: render
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
