/* ============================================================
   BizPocket — app.js
   Daily revenue · delivery fee · cost → net profit & margin
   Profit calendar · VAT (10%) estimate · smart review reply generator
   ============================================================ */
(function () {
  'use strict';

  /* build-mode switch: config.js / ?mode=production 에서는 테스트 UI를 숨깁니다 */
  function isProdBuild() { return String(window.JJUDRO_BUILD_MODE || '').toLowerCase() === 'production'; }


  var APP = window.APP_CONFIG;
  var FREE_PRODUCT_LIMIT = 3;
  var FREE_REVIEW_LIMIT = 2;
  var FEE_PRESETS = [0, 6.8, 9.8, 12, 15, 20];
  var COST_PRESETS = [30, 35, 40, 45, 50];
  var TONES = ['polite', 'friendly', 'short', 'apology'];
  var KW = ['taste', 'amount', 'delivery', 'late', 'packaging', 'kind'];

  var state = {
    entries: [], reviews: [], products: [], storeName: '', pro: false, seeded: false,
    uses: { date: '', count: 0 }, vatInput: 0,
    settings: { apiEnabled: false, apiEndpoint: 'https://api.openai.com/v1/chat/completions', apiModel: 'gpt-4o-mini', apiKey: '' }
  };
  var ui = { tab: 'dash', form: null, calMonth: null, review: { rating: 5, text: '', tone: 'polite', customTone: '', result: null } };

  /* ---------------- date helpers ---------------- */
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function dstr(d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function todayStr() { return dstr(new Date()); }
  function monthKey(d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1); }
  function firstOfMonth(d) { return new Date(d.getFullYear(), d.getMonth(), 1); }
  function addMonths(d, n) { return new Date(d.getFullYear(), d.getMonth() + n, 1); }

  /* ---------------- state ---------------- */
  function load() {
    var s = store.get('state', null);
    if (s && Array.isArray(s.entries)) {
      state.entries = s.entries;
      state.reviews = Array.isArray(s.reviews) ? s.reviews : [];
      state.products = Array.isArray(s.products) ? s.products : [];
      state.storeName = s.storeName || '';
      state.pro = !!s.pro;
      state.seeded = !!s.seeded;
      if (s.uses) state.uses = s.uses;
      state.vatInput = Number(s.vatInput) || 0;
      if (s.settings) state.settings = Object.assign(state.settings, s.settings);
    } else {
      seedSamples();
    }
    rollover();
    if (state.pro) store.set('pro', true);
  }
  function save() {
    store.set('state', {
      entries: state.entries, reviews: state.reviews, products: state.products, storeName: state.storeName, pro: state.pro, seeded: state.seeded,
      uses: state.uses, vatInput: state.vatInput, settings: state.settings
    });
    store.set('pro', !!state.pro);
  }
  function rollover() {
    var t = todayStr();
    if (state.uses.date !== t) state.uses = { date: t, count: 0 };
  }
  function setPro(on) { state.pro = !!on; save(); render(); }

  function seedSamples() {
    var now = Date.now();
    function mk(date, rev, feeRate, costRate, other, note) {
      return { id: uid(), date: date, revenue: rev, feeRate: feeRate, costRate: costRate, other: other, note: note || '', sample: true, createdAt: now };
    }
    var recs = [];
    var cur = new Date();
    var offsets = [
      [0, 820000, 9.8, 38, 45000, '@sample.note1'],
      [1, 760000, 9.8, 40, 40000, ''],
      [2, 910000, 12, 37, 52000, '@sample.note2'],
      [3, 540000, 9.8, 42, 30000, ''],
      [4, 880000, 9.8, 39, 48000, '@sample.note1'],
      [5, 1020000, 12, 36, 60000, '@sample.note3'],
      [6, 690000, 6.8, 41, 35000, ''],
      [7, 730000, 9.8, 40, 38000, ''],
      [8, 610000, 9.8, 43, 30000, ''],
      [10, 950000, 12, 38, 50000, ''],
      [11, 480000, 9.8, 45, 28000, ''],
      [12, 870000, 9.8, 39, 42000, ''],
      [13, 790000, 6.8, 40, 36000, ''],
      [15, 1050000, 12, 37, 58000, '@sample.note3'],
      [16, 660000, 9.8, 41, 34000, ''],
      [18, 720000, 9.8, 40, 36000, ''],
      [20, 840000, 12, 38, 44000, ''],
      [22, 590000, 9.8, 42, 31000, '']
    ];
    offsets.forEach(function (o) {
      var d = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate() - o[0]);
      recs.push(mk(dstr(d), o[1], o[2], o[3], o[4], o[5]));
    });
    // previous month (days 1..28) for month-over-month comparison
    var pm = addMonths(firstOfMonth(cur), -1);
    var dim = new Date(pm.getFullYear(), pm.getMonth() + 1, 0).getDate();
    for (var day = 1; day <= Math.min(28, dim); day++) {
      var rev = 610000 + ((day * 137) % 420) * 1000;
      var fee = day % 3 === 0 ? 12 : 9.8;
      var cost = 38 + (day % 4);
      recs.push(mk(pm.getFullYear() + '-' + p2(pm.getMonth() + 1) + '-' + p2(day), rev, fee, cost, 34000 + (day % 5) * 2000, ''));
    }
    state.entries = state.entries.filter(function (e) { return !e.sample; }).concat(recs);
    state.products = [
      { id: 'sp1', name: '@sample.p1', price: 12000, feeRate: 9.8, costRate: 38, sample: true },
      { id: 'sp2', name: '@sample.p2', price: 6000, feeRate: 9.8, costRate: 35, sample: true }
    ];
    state.seeded = true;
    if (!state.storeName) state.storeName = '@sample.store';
    save();
  }

  /* ---------------- menu / products ---------------- */
  function ownProducts() { return state.products.filter(function (p) { return !p.sample; }); }
  function calcProduct(p) {
    return calc({ revenue: Number(p.price) || 0, feeRate: Number(p.feeRate) || 0, costRate: Number(p.costRate) || 0, other: 0 });
  }
  function productName(p) { return loc(p.name || ''); }

  /* ---------------- calculations ---------------- */
  function calc(e) {
    var rev = Number(e.revenue) || 0;
    var fee = Math.round(rev * (Number(e.feeRate) || 0) / 100);
    var cost = Math.round(rev * (Number(e.costRate) || 0) / 100);
    var other = Math.round(Number(e.other) || 0);
    var net = rev - fee - cost - other;
    var margin = rev > 0 ? net / rev * 100 : 0;
    return { rev: rev, fee: fee, cost: cost, other: other, net: net, margin: margin };
  }
  function cur(n) { return fmt.currency(n, priceCurrency()); }
  function compact(n) {
    try { return new Intl.NumberFormat(I18N.LOCALES[I18N.lang] || 'en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n); }
    catch (e) { return String(Math.round(n)); }
  }
  function signedCompact(n) {
    if (n > 0) return '+' + compact(n);
    if (n < 0) return '−' + compact(Math.abs(n));
    return compact(0);
  }
  function entryByDate(date) { return state.entries.filter(function (e) { return e.date === date; })[0] || null; }
  function totalsFor(ym) {
    var list = state.entries.filter(function (e) { return e.date.indexOf(ym) === 0; });
    var t = { rev: 0, fee: 0, cost: 0, other: 0, net: 0, days: list.length, count: list.length };
    list.forEach(function (e) { var c = calc(e); t.rev += c.rev; t.fee += c.fee; t.cost += c.cost; t.other += c.other; t.net += c.net; });
    t.margin = t.rev > 0 ? t.net / t.rev * 100 : 0;
    return t;
  }
  function last7Series() {
    var out = [];
    var now = new Date();
    for (var i = 6; i >= 0; i--) {
      var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      var e = entryByDate(dstr(d));
      out.push({ date: dstr(d), ts: d.getTime(), net: e ? calc(e).net : 0, rev: e ? calc(e).rev : 0, has: !!e });
    }
    return out;
  }

  /* ---------------- review reply generator ---------------- */
  function detectKeywords(text) {
    var found = [];
    KW.forEach(function (k) {
      var key = 'rg.match.' + k;
      var pat = (I18N.dict[I18N.lang] && I18N.dict[I18N.lang][key]) || (I18N.dict.en && I18N.dict.en[key]) || '';
      if (!pat) return;
      try {
        var m = new RegExp('(?:' + pat + ')', 'i').exec(text);
        if (m) found.push({ k: k, i: m.index });
      } catch (e) {}
    });
    found.sort(function (a, b) { return a.i - b.i; });
    return found.map(function (x) { return x.k; });
  }
  function generateLocal(opt) {
    var lang = I18N.lang;
    var senti = opt.rating >= 4 ? 'pos' : (opt.rating === 3 ? 'mid' : 'neg');
    var store = (opt.store || '').trim() || APP.name;
    var tone = opt.tone === 'custom' ? 'friendly' : opt.tone;
    var parts = [t('rg.open.' + tone + '.' + senti, { store: store })];
    var kws = detectKeywords(opt.text);
    kws.slice(0, 2).forEach(function (k) {
      var sk = 'rg.sorry.' + k;
      var lk = 'rg.line.' + k;
      if (opt.rating <= 3 && I18N.has(lang, sk)) parts.push(t(sk));
      else parts.push(t(lk));
    });
    if (opt.tone === 'custom' && String(opt.custom || '').trim()) parts.push(String(opt.custom).trim());
    parts.push(t('rg.close.' + tone));
    parts.push(t('rg.sign', { store: store }));
    return { reply: parts.join(' '), keywords: kws };
  }
  function generateWithAI(opt) {
    var s = state.settings;
    var toneTxt = opt.tone === 'custom' ? ('friendly, following this custom style/tone: ' + String(opt.custom || '').trim()) : opt.tone;
    var prompt = 'You are a helpful store owner replying to a customer review. Write ONLY the reply text, no quotes or commentary. ' +
      'Language: ' + I18N.lang + '. Tone: ' + toneTxt + '. Store name: ' + (opt.store || APP.name) + '. Rating: ' + opt.rating + '/5. ' +
      'Be specific to the review, apologise and offer a fix when the rating is 3 or lower, invite them back when 4 or higher. 2-4 short sentences.';
    return fetch(s.apiEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + s.apiKey },
      body: JSON.stringify({ model: s.apiModel || 'gpt-4o-mini', temperature: 0.6, messages: [{ role: 'system', content: prompt }, { role: 'user', content: opt.text }] })
    }).then(function (res) { if (!res.ok) throw new Error('http ' + res.status); return res.json(); })
      .then(function (data) {
        var content = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
        if (!content) throw new Error('empty');
        return { reply: String(content).trim(), keywords: detectKeywords(opt.text) };
      });
  }

  function doGenerate() {
    var r = ui.review;
    var text = String(r.text || '').trim();
    if (!text.length) { toast(t('review.empty')); return; }
    rollover();
    if (!state.pro && state.uses.count >= FREE_REVIEW_LIMIT) { openPaywall(); return; }
    if (!state.pro && r.tone !== 'polite') { r.tone = 'polite'; openPaywall(); return; }
    if (r.tone === 'custom' && !String(r.customTone || '').trim()) { toast(t('review.customNeed')); return; }
    state.uses.count += 1; save();
    var opt = { rating: r.rating, text: text, tone: r.tone, custom: r.customTone || '', store: state.storeName ? loc(state.storeName) : '' };
    var s = state.settings;
    if (state.pro && s.apiEnabled && s.apiKey && s.apiEndpoint) {
      toast(t('review.organizing'));
      generateWithAI(opt).then(function (res) {
        r.result = res; render({ keepScroll: true });
        toast(t('review.apiUsed'));
      }).catch(function () {
        r.result = generateLocal(opt); render({ keepScroll: true });
        toast(t('review.fallbackAI'));
      });
    } else {
      r.result = generateLocal(opt);
      render({ keepScroll: true });
      toast(t('review.localUsed'));
    }
  }

  function saveReply() {
    var r = ui.review;
    if (!r.result) return;
    state.reviews.unshift({ id: uid(), rating: r.rating, text: r.text, tone: r.tone, customTone: r.tone === 'custom' ? r.customTone : '', reply: r.result.reply, createdAt: Date.now() });
    save(); toast(t('review.saved')); render({ keepScroll: true });
  }

  /* ---------------- entry form ---------------- */
  function newEntryForm(date, preset) {
    var e = preset || null;
    return {
      editingId: e ? e.id : null,
      date: date || todayStr(),
      revenue: e ? String(e.revenue) : '',
      feeRate: e ? e.feeRate : 9.8,
      costRate: e ? e.costRate : 40,
      other: e ? String(e.other) : '',
      note: e ? (e.note || '') : ''
    };
  }

  function saveEntry() {
    var f = ui.form;
    if (!f) return;
    var rev = parseFloat(String(f.revenue).replace(/[^0-9.]/g, ''));
    if (isNaN(rev) || rev <= 0) { toast(t('entry.needRevenue')); return; }
    var date = f.date || todayStr();
    var existing = entryByDate(date);
    var data = {
      id: existing ? existing.id : uid(), date: date, revenue: rev,
      feeRate: Math.min(100, Math.max(0, parseFloat(f.feeRate) || 0)),
      costRate: Math.min(100, Math.max(0, parseFloat(f.costRate) || 0)),
      other: Math.max(0, parseFloat(f.other) || 0), note: f.note || '',
      sample: false, createdAt: existing ? existing.createdAt : Date.now()
    };
    if (existing) state.entries = state.entries.map(function (e) { return e.id === existing.id ? data : e; });
    else state.entries.push(data);
    save();
    toast(t(existing ? 'entry.updated' : 'entry.saved'));
    ui.form = newEntryForm(date);
    ui.tab = 'dash';
    render();
  }

  /* ---------------- menu / product sheet ---------------- */
  function openProductSheet(id) {
    var editing = id ? state.products.filter(function (p) { return p.id === id; })[0] : null;
    if (!editing && !state.pro && ownProducts().length >= FREE_PRODUCT_LIMIT) {
      toast(t('product.limitFree', { n: FREE_PRODUCT_LIMIT })); openPaywall(); return;
    }
    var p = editing || { name: '', price: '', feeRate: 9.8, costRate: 38 };
    var html = '<label class="field-label" for="pdName">' + esc(t('product.name')) + '</label>' +
      '<input type="text" id="pdName" maxlength="30" placeholder="' + esc(t('product.namePh')) + '" value="' + esc(editing ? productName(editing) : '') + '">' +
      '<label class="field-label" for="pdPrice">' + esc(t('product.price')) + '</label>' +
      '<input type="number" id="pdPrice" inputmode="decimal" min="0" step="100" placeholder="' + esc(t('product.pricePh')) + '" value="' + esc(editing ? p.price : '') + '">' +
      '<div class="field-label">' + esc(t('product.costRate')) + '</div>' +
      '<div class="chips" id="pdCostChips">' + COST_PRESETS.map(function (v) {
        return '<button type="button" class="chip' + (Number(p.costRate) === v ? ' active' : '') + '" data-pcost="' + v + '">' + v + '%</button>';
      }).join('') + '</div>' +
      '<div class="rate-row"><input type="number" id="pdCost" class="rate-input" inputmode="decimal" min="0" max="100" step="0.1" value="' + esc(p.costRate) + '"><span class="rate-pct">%</span></div>' +
      '<div class="field-label">' + esc(t('product.feeRate')) + '</div>' +
      '<div class="rate-row"><input type="number" id="pdFee" class="rate-input" inputmode="decimal" min="0" max="100" step="0.1" value="' + esc(p.feeRate) + '"><span class="rate-pct">%</span></div>' +
      '<div class="live-card" id="pdLive" style="margin-top:12px"></div>' +
      '<button type="button" class="btn primary big" id="pdSave">' + esc(t('c.save')) + '</button>' +
      (editing ? '<button type="button" class="btn ghost danger-text" style="width:100%;margin-top:8px" id="pdDel">' + esc(t('c.delete')) + '</button>' : '');
    openSheet({
      title: t(editing ? 'product.edit' : 'product.add'), html: html,
      onMount: function (body) {
        function readForm() {
          return {
            price: parseFloat(String(body.querySelector('#pdPrice').value).replace(/[^0-9.]/g, '')) || 0,
            costRate: parseFloat(body.querySelector('#pdCost').value) || 0,
            feeRate: parseFloat(body.querySelector('#pdFee').value) || 0
          };
        }
        function drawLive() {
          var v = readForm();
          var c = calc({ revenue: v.price, feeRate: v.feeRate, costRate: v.costRate, other: 0 });
          body.querySelector('#pdLive').innerHTML = liveCardHTML(c);
        }
        ['#pdPrice', '#pdCost', '#pdFee'].forEach(function (sel) {
          body.querySelector(sel).addEventListener('input', function () {
            body.querySelectorAll('#pdCostChips .chip').forEach(function (b) { b.classList.toggle('active', Number(b.getAttribute('data-pcost')) === (parseFloat(body.querySelector('#pdCost').value) || 0)); });
            drawLive();
          });
        });
        body.querySelectorAll('#pdCostChips .chip').forEach(function (b) {
          b.addEventListener('click', function () {
            body.querySelector('#pdCost').value = b.getAttribute('data-pcost');
            body.querySelectorAll('#pdCostChips .chip').forEach(function (x) { x.classList.toggle('active', x === b); });
            drawLive();
          });
        });
        drawLive();
        body.querySelector('#pdSave').addEventListener('click', function () {
          var name = body.querySelector('#pdName').value.trim();
          var v = readForm();
          if (!name) { toast(t('product.needName')); return; }
          if (!(v.price > 0)) { toast(t('product.needPrice')); return; }
          var item = { id: editing ? editing.id : uid(), name: name, price: v.price, feeRate: Math.min(100, Math.max(0, v.feeRate)), costRate: Math.min(100, Math.max(0, v.costRate)), sample: editing ? !!editing.sample : false };
          if (editing) {
            state.products = state.products.map(function (x) { return x.id === editing.id ? item : x; });
          } else {
            state.products.push(item);
          }
          save(); closeSheet(); toast(t('product.saved')); render({ keepScroll: true });
        });
        if (editing) {
          body.querySelector('#pdDel').addEventListener('click', function () {
            closeSheet();
            confirmSheet({
              title: t('c.delete'), message: t('product.deleteConfirm'), danger: true,
              onConfirm: function () { state.products = state.products.filter(function (x) { return x.id !== editing.id; }); save(); toast(t('c.deleted')); render({ keepScroll: true }); }
            });
          });
        }
      }
    });
  }

  function productsSectionHTML() {
    var list = state.products;
    var own = ownProducts().length;
    var rows = list.length ? list.map(function (p) {
      var c = calcProduct(p);
      return '<button type="button" class="product-row" data-act="editProduct" data-id="' + p.id + '">' +
        '<span class="pr-main"><span class="pr-name">' + esc(productName(p)) + (p.sample ? ' <span class="badge sample">' + esc(t('c.sample')) + '</span>' : '') + '</span>' +
          '<span class="pr-meta">' + esc(cur(c.rev)) + ' · ' + esc(t('product.costRate')) + ' ' + esc(fmt.num(p.costRate, 1)) + '%</span></span>' +
        '<span class="pr-net"><b class="' + (c.net < 0 ? 'neg' : '') + '">' + esc(cur(c.net)) + '</b><span>' + esc(fmt.pct(c.margin, 1)) + '</span></span>' +
        '<span class="lr-chev">›</span></button>';
    }).join('') : '<p class="muted" style="margin:8px 2px 4px">' + esc(t('product.empty')) + '</p>';
    return '<h2 class="sec-title">🍽️ ' + esc(t('product.sectionTitle')) + ' <span class="limit-pill">' + esc(state.pro ? t('product.unlimited') : t('product.freeCount', { n: own, limit: FREE_PRODUCT_LIMIT })) + '</span></h2>' +
      '<div class="card product-card">' + rows +
        '<button type="button" class="btn ghost" style="width:100%;margin-top:10px" data-act="addProduct">＋ ' + esc(t('product.add')) + (!state.pro && own >= FREE_PRODUCT_LIMIT ? ' 🔒 Pro' : '') + '</button>' +
      '</div>';
  }

  /* ---------------- backup / csv ---------------- */
  function download(name, text, type) {
    try {
      var blob = new Blob([text], { type: type });
      var a = document.createElement('a');
      var url = URL.createObjectURL(blob);
      a.href = url; a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      return true;
    } catch (e) { return false; }
  }
  function doBackup() {
    if (!state.pro) { openPaywall(); return; }
    var payload = { app: APP.id, version: 1, exportedAt: new Date().toISOString(), state: { entries: state.entries, reviews: state.reviews, products: state.products, storeName: state.storeName, uses: state.uses, vatInput: state.vatInput, settings: state.settings } };
    var d = new Date();
    if (download('bizpocket-backup-' + d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()) + '.json', JSON.stringify(payload, null, 2), 'application/json')) toast(t('c.backupDone'));
    else toast(t('c.importError'));
  }
  function doCsv() {
    if (!state.pro) { openPaywall(); return; }
    var ym = monthKey(new Date());
    var rows = state.entries.filter(function (e) { return e.date.indexOf(ym) === 0; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    var lines = ['date,revenue,fee,fee_rate,cost,cost_rate,other,net,margin_percent'];
    rows.forEach(function (e) { var c = calc(e); lines.push([e.date, c.rev, c.fee, e.feeRate, c.cost, e.costRate, c.other, c.net, c.margin.toFixed(2)].join(',')); });
    if (download('bizpocket-report-' + ym + '.csv', '\ufeff' + lines.join('\n'), 'text/csv;charset=utf-8')) toast(t('more.csvDone'));
  }
  function handleRestoreFile(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var data = JSON.parse(String(reader.result));
        var st = data && data.state ? data.state : data;
        if (!st || !Array.isArray(st.entries)) throw new Error('bad');
        state.entries = st.entries.map(function (x) { return Object.assign({}, x); });
        state.reviews = Array.isArray(st.reviews) ? st.reviews.map(function (x) { return Object.assign({}, x); }) : [];
        if (Array.isArray(st.products)) state.products = st.products.map(function (x) { return Object.assign({}, x); });
        if (st.storeName) state.storeName = st.storeName;
        if (st.settings) state.settings = Object.assign(state.settings, st.settings);
        rollover();
        save(); toast(t('c.imported')); render();
      } catch (e) { toast(t('c.importError')); }
    };
    reader.onerror = function () { toast(t('c.importError')); };
    reader.readAsText(file);
  }

  /* ---------------- free / pro compare ---------------- */
  function compareTableHTML() {
    var rows = [
      ['cmp.h1', 'cmp.r1f', 'cmp.r1p'],
      ['cmp.h2', 'cmp.r2f', 'cmp.r2p'],
      ['cmp.h3', 'cmp.r3f', 'cmp.r3p'],
      ['cmp.h4', 'cmp.r4f', 'cmp.r4p'],
      ['cmp.h5', 'cmp.r5f', 'cmp.r5p']
    ].map(function (r) {
      return '<div class="cmp-row"><span class="cmp-h">' + esc(t(r[0])) + '</span>' +
        '<span class="cmp-free">' + esc(t(r[1])) + '</span>' +
        '<span class="cmp-pro">' + esc(t(r[2])) + '</span></div>';
    }).join('');
    return '<div class="cmp-card" id="planCompare">' +
      '<div class="cmp-title">📊 ' + esc(t('cmp.title')) + '</div>' +
      '<div class="cmp-row cmp-headrow"><span class="cmp-h">' + esc(t('cmp.feature')) + '</span><b class="cmp-free">' + esc(t('cmp.free')) + '</b><b class="cmp-pro">✦ Pro</b></div>' +
      rows + '</div>';
  }
  function testPlanRow() {
    return '<div class="list-row" style="cursor:default" id="testPlanRow">' +
      '<span class="lr-ico">🧪</span>' +
      '<span class="lr-txt"><span class="lr-t">' + esc(t('test.plan')) + ' <span class="badge sample">TEST</span></span>' +
        '<span class="lr-s">' + esc(t('test.planDesc')) + '</span></span>' +
      '<span class="seg-toggle" role="group" aria-label="' + esc(t('test.plan')) + '">' +
        '<button type="button" class="seg-btn' + (!state.pro ? ' on' : '') + '" data-act="setPlanFree" aria-pressed="' + (!state.pro ? 'true' : 'false') + '">Free</button>' +
        '<button type="button" class="seg-btn pro' + (state.pro ? ' on' : '') + '" data-act="setPlanPro" aria-pressed="' + (state.pro ? 'true' : 'false') + '">Pro</button>' +
      '</span></div>';
  }

  /* ---------------- paywall & sheets ---------------- */
  function openPaywall() {
    var test = !isProdBuild() && Billing.isTestMode();
    var feats = ['pay.f1', 'pay.f2', 'pay.f3', 'pay.f4', 'pay.f5'].map(function (k) { return '<li>' + esc(t(k)) + '</li>'; }).join('');
    var note = isProdBuild()
      ? ''
      : (test
        ? '<div class="note test">🧪 ' + esc(t('pay.testNote')) + '</div>'
        : '<div class="note">' + esc(t('pay.unavailable')) + '</div><button type="button" class="btn ghost" id="pwTest">' + esc(t('pay.enableTest')) + '</button>');
    var intro = introPriceText(), reg = priceText();
    var html = '<div class="pay-hero">' +
        '<div class="pay-badge">✦ ' + esc(t('c.pro')) + ' · ' + esc(t('pay.monthly')) + '</div>' +
        '<div class="pay-intro-badge">' + esc(t('pay.introBadge')) + '</div>' +
        '<div class="pay-price"><s class="pay-was">' + esc(reg) + '</s>' + esc(intro) + '<span>' + esc(t('c.perMonth')) + '</span></div>' +
        '<div class="pay-intro-note">' + esc(t('pay.introNote', { intro: intro, regular: reg })) + '</div>' +
        '<p class="pay-sub">' + esc(t('pay.subtitle')) + '</p></div>' +
      '<ul class="pay-list">' + feats + '</ul>' +
      compareTableHTML() +
      '<button type="button" class="btn primary big" id="pwBuy">' + esc(t('pay.ctaIntro', { price: intro })) + '</button>' +
      (isProdBuild() ? '' : '<button type="button" class="btn ghost" id="pwTestToggle">🧪 ' + esc(t('test.payBtn')) + '</button>') +
      '<button type="button" class="btn ghost" id="pwRestore">' + esc(t('pay.restore')) + '</button>' + note +
      '<div class="pay-fine">' + esc(t('pay.cancelAnytime')) + '<br>' + esc(t('pay.freeIncludes')) + '</div>';
    openSheet({
      title: t('pay.title', { app: APP.name }), html: html,
      onMount: function (body) {
        var buyBtn = body.querySelector('#pwBuy');
        buyBtn.addEventListener('click', function () {
          if (buyBtn.disabled) return;
          buyBtn.disabled = true; var old = buyBtn.textContent; buyBtn.textContent = t('pay.starting');
          Billing.purchase().then(function (res) {
            buyBtn.disabled = false; buyBtn.textContent = old;
            if (res.ok) { setPro(true); closeSheet(); toast(t('pay.success')); }
            else toast(t('pay.unavailable'));
          });
        });
        body.querySelector('#pwRestore').addEventListener('click', function () {
          Billing.restore().then(function (res) {
            if (res.ok && res.owned) { setPro(true); closeSheet(); toast(t('pay.restored')); }
            else if (res.ok) toast(t('pay.none'));
            else toast(t('pay.unavailable'));
          });
        });
        var tt = body.querySelector('#pwTestToggle');
        if (tt) tt.addEventListener('click', function () {
          var next = !state.pro;
          closeSheet(); setPro(next); toast(t(next ? 'test.planOn' : 'test.planOff'));
        });
        var tb = body.querySelector('#pwTest');
        if (tb) tb.addEventListener('click', function () { Billing.setTestMode(true); closeSheet(); openPaywall(); });
      }
    });
  }
  function openManageSub() {
    var test = Billing.isTestMode();
    var html = '<div class="pay-hero"><div class="pay-badge">★ ' + esc(t('c.proActive')) + '</div>' +
        '<div class="pay-price" style="font-size:24px">' + esc(t('meta.proName')) + '</div>' +
        '<p class="pay-sub">' + esc(t('more.proCardDesc')) + '</p></div>' +
      '<ul class="pay-list">' + ['pay.f1', 'pay.f2', 'pay.f3', 'pay.f4', 'pay.f5'].map(function (k) { return '<li>' + esc(t(k)) + '</li>'; }).join('') + '</ul>' +
      (test ? '<div class="note test">🧪 ' + esc(t('pay.testNote')) + '</div><button type="button" class="btn ghost danger-text" id="subCancel">' + esc(t('pay.cancelTest')) + '</button>' : '<div class="note">' + esc(t('pay.cancelAnytime')) + '</div>');
    openSheet({
      title: t('pay.manage'), html: html,
      onMount: function (body) {
        var cb = body.querySelector('#subCancel');
        if (cb) cb.addEventListener('click', function () { state.pro = false; save(); closeSheet(); toast(t('pay.cancelled')); render(); });
      }
    });
  }

  function openVatSheet() {
    if (!state.pro) { openPaywall(); return; }
    var ym = monthKey(new Date());
    var m = totalsFor(ym);
    var supply = m.rev / 1.1;
    var output = m.rev - supply;
    var input = Number(state.vatInput) || 0;
    var due = output - input;
    var html = '<p class="sheet-lead">' + esc(t('vat.subtitle')) + '</p>' +
      '<label class="field-label" for="vatSales">' + esc(t('vat.sales')) + '</label>' +
      '<div class="vat-box">' +
        '<div class="vat-row"><span>' + esc(t('vat.sales')) + '</span><b>' + esc(cur(m.rev)) + '</b></div>' +
        '<div class="vat-row"><span>' + esc(t('vat.supply')) + '</span><b>' + esc(cur(Math.round(supply))) + '</b></div>' +
        '<div class="vat-row"><span>' + esc(t('vat.output')) + '</span><b>' + esc(cur(Math.round(output))) + '</b></div>' +
        '<div class="vat-due"><span class="t" id="vatDueLbl">' + esc(due >= 0 ? t('vat.due') : t('vat.refund')) + '</span>' +
          '<span class="v' + (due < 0 ? ' refund' : '') + '" id="vatDue">' + esc(cur(Math.abs(Math.round(due)))) + '</span></div>' +
      '</div>' +
      '<label class="field-label" for="vatInp">' + esc(t('vat.input')) + '</label>' +
      '<input type="number" id="vatInp" inputmode="numeric" min="0" step="10" value="' + esc(input) + '" placeholder="0">' +
      '<p style="font-size:11.5px;color:var(--muted);font-weight:600;margin:6px 2px 0">' + esc(t('vat.inputHint')) + '</p>' +
      '<div class="note">' + esc(t('vat.note')) + '</div>';
    openSheet({
      title: t('vat.title'), html: html,
      onMount: function (body) {
        var inp = body.querySelector('#vatInp');
        inp.addEventListener('input', function () {
          var v = Math.max(0, parseFloat(inp.value) || 0);
          state.vatInput = v; save();
          var d = output - v;
          var dueEl = body.querySelector('#vatDue');
          var lbl = body.querySelector('#vatDueLbl');
          if (dueEl) { dueEl.textContent = cur(Math.abs(Math.round(d))); dueEl.classList.toggle('refund', d < 0); }
          if (lbl) lbl.textContent = d >= 0 ? t('vat.due') : t('vat.refund');
        });
      }
    });
  }

  function openDaySheet(date) {
    var e = entryByDate(date);
    var html;
    if (e) {
      var c = calc(e);
      html = '<div class="vat-box">' +
          '<div class="vat-row"><span>' + esc(t('entry.revenue')) + '</span><b>' + esc(cur(c.rev)) + '</b></div>' +
          '<div class="vat-row"><span>' + esc(t('entry.feeAmount')) + ' (' + esc(fmt.num(e.feeRate, 1)) + '%)</span><b>−' + esc(cur(c.fee)) + '</b></div>' +
          '<div class="vat-row"><span>' + esc(t('entry.costAmount')) + ' (' + esc(fmt.num(e.costRate, 1)) + '%)</span><b>−' + esc(cur(c.cost)) + '</b></div>' +
          '<div class="vat-row"><span>' + esc(t('entry.other')) + '</span><b>−' + esc(cur(c.other)) + '</b></div>' +
          '<div class="vat-due"><span class="t">' + esc(t('entry.netProfit')) + '</span><span class="v' + (c.net < 0 ? ' refund' : '') + '">' + esc(cur(c.net)) + '</span></div>' +
        '</div>' +
        '<div class="vat-row" style="color:var(--muted);padding:8px 2px 0;display:flex"><span>' + esc(t('entry.marginRate')) + '</span><b style="color:var(--ink)">' + esc(fmt.pct(c.margin, 1)) + '</b></div>' +
        (e.note ? '<div class="note">📝 ' + esc(loc(e.note)) + '</div>' : '') +
        '<div class="sheet-actions" style="margin-top:14px">' +
          '<button type="button" class="btn ghost" id="dzEdit">✎ ' + esc(t('c.edit')) + '</button>' +
          '<button type="button" class="btn danger" id="dzDel">🗑 ' + esc(t('c.delete')) + '</button>' +
        '</div>';
    } else {
      html = '<div class="empty-card"><div class="empty-emoji">📭</div><div>' + esc(t('cal.noEntry')) + '</div></div>' +
        '<button type="button" class="btn primary big" id="dzAdd">＋ ' + esc(t('cal.addForDay')) + '</button>';
    }
    openSheet({
      title: t('cal.dayDetail', { date: fmt.date(tsOf(date), { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' }) }), html: html,
      onMount: function (body) {
        if (e) {
          body.querySelector('#dzEdit').addEventListener('click', function () {
            closeSheet(); ui.form = newEntryForm(date, e); ui.tab = 'entry'; render();
          });
          body.querySelector('#dzDel').addEventListener('click', function () {
            closeSheet();
            confirmSheet({
              title: t('c.delete'), message: t('cal.deleteConfirm'), danger: true,
              onConfirm: function () { state.entries = state.entries.filter(function (x) { return x.id !== e.id; }); save(); toast(t('c.deleted')); render(); }
            });
          });
        } else {
          body.querySelector('#dzAdd').addEventListener('click', function () {
            closeSheet(); ui.form = newEntryForm(date); ui.tab = 'entry'; render();
          });
        }
      }
    });
  }
  function tsOf(dateStr) { var a = dateStr.split('-'); return new Date(+a[0], +a[1] - 1, +a[2], 12).getTime(); }

  function openAiSheet() {
    var s = state.settings;
    var html = '<p class="sheet-lead">' + esc(t('ai.desc')) + '</p>' +
      (!state.pro ? '<div class="note test">✦ ' + esc(t('ai.proOnly')) + '</div>' : '') +
      '<div class="list-row" style="cursor:default;border-radius:14px;border:1.5px solid var(--line)">' +
        '<span class="lr-txt"><span class="lr-t">' + esc(t('ai.enable')) + '</span></span>' +
        '<button type="button" class="switch' + (s.apiEnabled ? ' on' : '') + '" role="switch" aria-checked="' + (s.apiEnabled ? 'true' : 'false') + '" id="aiEnable"><span></span></button>' +
      '</div>' +
      '<label class="field-label" for="aiEp">' + esc(t('ai.endpoint')) + '</label>' +
      '<input type="url" id="aiEp" value="' + esc(s.apiEndpoint) + '" placeholder="https://api.openai.com/v1/chat/completions">' +
      '<label class="field-label" for="aiModel">' + esc(t('ai.model')) + '</label>' +
      '<input type="text" id="aiModel" value="' + esc(s.apiModel) + '" placeholder="gpt-4o-mini">' +
      '<label class="field-label" for="aiKey">' + esc(t('ai.key')) + '</label>' +
      '<input type="password" id="aiKey" value="' + esc(s.apiKey) + '" placeholder="' + esc(t('ai.keyPh')) + '" autocomplete="off">' +
      '<p style="font-size:11.5px;color:var(--muted);font-weight:600;margin:6px 2px 0">' + esc(t('ai.hint')) + '</p>' +
      '<button type="button" class="btn primary big" id="aiSave">' + esc(t('c.save')) + '</button>';
    openSheet({
      title: t('ai.title'), html: html,
      onMount: function (body) {
        var enabled = s.apiEnabled;
        var sw = body.querySelector('#aiEnable');
        sw.addEventListener('click', function () { enabled = !enabled; sw.classList.toggle('on', enabled); sw.setAttribute('aria-checked', enabled ? 'true' : 'false'); });
        body.querySelector('#aiSave').addEventListener('click', function () {
          if (!state.pro) { closeSheet(); openPaywall(); return; }
          state.settings.apiEnabled = enabled;
          state.settings.apiEndpoint = body.querySelector('#aiEp').value.trim() || s.apiEndpoint;
          state.settings.apiModel = body.querySelector('#aiModel').value.trim() || 'gpt-4o-mini';
          state.settings.apiKey = body.querySelector('#aiKey').value.trim();
          save(); closeSheet(); toast(t('ai.saved')); render();
        });
      }
    });
  }
  function openGuide() {
    var html = '<p class="sheet-lead">' + esc(t('guide.intro')) + '</p>' +
      ['1', '2', '3', '4'].map(function (n) {
        return '<div class="guide-step"><span class="gs-num">' + n + '</span><div><div class="gs-t">' + esc(t('guide.s' + n + 't')) + '</div><div class="gs-d">' + esc(t('guide.s' + n + 'd')) + '</div></div></div>';
      }).join('') + '<div class="note">💡 ' + esc(t('guide.tip')) + '</div>';
    openSheet({ title: t('c.guide'), html: html });
  }
  function openFaq() {
    var html = '';
    for (var i = 1; i <= 6; i++) html += '<details class="faq-item"><summary>' + esc(t('faq.q' + i)) + '</summary><p>' + esc(t('faq.a' + i)) + '</p></details>';
    openSheet({ title: t('c.faq'), html: html });
  }

  /* ============================================================
     VIEWS
     ============================================================ */
  function barChart(series) {
    var W = 320, H = 118, top = 16, bottom = 8;
    var vals = series.map(function (s) { return s.net; });
    var maxV = Math.max.apply(null, vals.concat([0]));
    var minV = Math.min.apply(null, vals.concat([0]));
    var zeroY;
    if (minV < 0) {
      var total = (maxV - minV) || 1;
      zeroY = top + (H - top - bottom) * (maxV / total);
    } else zeroY = H - bottom;
    var scaleUp = maxV > 0 ? (zeroY - top) / maxV : 0;
    var scaleDown = minV < 0 ? (H - bottom - zeroY) / (-minV) : 0;
    var slot = W / 7, bw = 26;
    var bars = series.map(function (s, i) {
      var cx = slot * i + slot / 2;
      var h = s.net >= 0 ? s.net * scaleUp : (-s.net) * scaleDown;
      if (s.has && Math.abs(s.net) > 0 && h < 3) h = 3;
      var y = s.net >= 0 ? zeroY - h : zeroY;
      var fill = !s.has ? '#E2E8F0' : (s.net < 0 ? '#F87171' : 'url(#bgrad)');
      var label = s.has ? '<text x="' + cx.toFixed(1) + '" y="' + (s.net >= 0 ? Math.max(10, y - 4) : Math.min(H - 1, y + h + 10)).toFixed(1) + '" text-anchor="middle" font-size="9" font-weight="700" fill="#64748B">' + esc(compact(s.net)) + '</text>' : '';
      return '<rect x="' + (cx - bw / 2).toFixed(1) + '" y="' + (s.has ? y : zeroY - 2).toFixed(1) + '" width="' + bw + '" height="' + (s.has ? Math.max(2, h) : 2).toFixed(1) + '" rx="6" fill="' + fill + '"/>' + label;
    }).join('');
    return '<svg class="bar-chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(t('dash.last7')) + '">' +
      '<defs><linearGradient id="bgrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34D399"/><stop offset="1" stop-color="#059669"/></linearGradient></defs>' +
      '<line x1="0" y1="' + zeroY.toFixed(1) + '" x2="' + W + '" y2="' + zeroY.toFixed(1) + '" stroke="#E2E8F0" stroke-width="1.5"/>' + bars + '</svg>' +
      '<div class="bar-labels">' + series.map(function (s) { return '<span>' + esc(fmt.weekdayNarrow(s.ts)) + '</span>'; }).join('') + '</div>';
  }

  function viewDash() {
    if (!state.pro) return viewDashFree();
    var now = new Date();
    var ym = monthKey(now);
    var m = totalsFor(ym);
    var pm = totalsFor(monthKey(addMonths(firstOfMonth(now), -1)));
    var todayE = entryByDate(todayStr());
    var todayNet = todayE ? calc(todayE).net : null;
    var series = last7Series();
    var weekSum = series.reduce(function (a, s) { return a + s.net; }, 0);
    var hasSample = state.entries.some(function (e) { return e.sample; });
    var vatDue = m.rev - m.rev / 1.1 - (Number(state.vatInput) || 0);

    var deltaHTML = '';
    if (pm.net !== 0) {
      var dPct = (m.net - pm.net) / Math.abs(pm.net) * 100;
      var good = dPct >= 0;
      deltaHTML = '<span>' + esc(t('dash.vsPrev')) + ' ' + (good ? '▲ ' : '▼ ') + esc(fmt.num(Math.abs(dPct), 1)) + '%</span>';
    } else {
      deltaHTML = '<span>' + esc(t('dash.vsPrev')) + ' —</span>';
    }
    var insight;
    if (m.rev > 0) {
      if (m.margin >= 20) insight = '✅ ' + t('dash.insightGood', { p: fmt.num(m.margin, 1) });
      else insight = '💡 ' + t('dash.insightGap', { p: fmt.num(m.margin, 1), gap: fmt.num(Math.max(0, 20 - m.margin), 1) });
    } else {
      insight = '💡 ' + t('dash.noData');
    }
    var best = null;
    state.entries.filter(function (e) { return e.date.indexOf(ym) === 0; }).forEach(function (e) {
      var c = calc(e);
      if (!best || c.net > best.net) best = { date: e.date, net: c.net };
    });

    return '<section class="view" id="view-dash">' +
      '<h1 class="view-title">' + esc(t('dash.title')) + '</h1>' +
      '<div class="month-line">📅 ' + esc(fmt.monthYear(now.getTime())) + '</div>' +
      (hasSample ? '<div class="banner sample"><span class="badge sample">' + esc(t('c.sample')) + '</span><span style="flex:1">' + esc(t('dash.sampleNote')) + '</span>' +
        '<button type="button" class="chip" style="min-height:44px;padding:0 10px;font-size:12px;border-color:#FDE68A" data-act="removeSample">' + esc(t('c.removeSample')) + '</button></div>' : '') +
      '<div class="kpi-banner" style="margin-top:12px">' +
        '<div class="kpi-label">' + esc(t('dash.netProfit')) + '</div>' +
        '<div class="kpi-net">' + esc(cur(m.net)) + '</div>' +
        '<div class="kpi-chips">' + deltaHTML + '<span>' + esc(t('dash.margin')) + ' ' + esc(fmt.pct(m.margin, 1)) + '</span><span>' + esc(t('dash.dayCount')) + ' ' + m.days + '</span></div>' +
        '<div class="kpi-grid">' +
          '<div class="kpi-cell"><div class="kg-l">' + esc(t('dash.revenue')) + '</div><div class="kg-v">' + esc(cur(m.rev)) + '</div></div>' +
          '<div class="kpi-cell"><div class="kg-l">' + esc(t('dash.cost')) + '</div><div class="kg-v">' + esc(cur(m.fee + m.cost + m.other)) + '</div></div>' +
          '<div class="kpi-cell"><div class="kg-l">' + esc(t('dash.todayProfit')) + '</div><div class="kg-v em">' + esc(todayNet != null ? cur(todayNet) : '—') + '</div></div>' +
        '</div>' +
      '</div>' +
      '<div class="insight">' + esc(insight) + '</div>' +
      productsSectionHTML() +
      '<h2 class="sec-title">📊 ' + esc(t('dash.last7')) + '</h2>' +
      '<div class="card chart-card">' +
        '<div class="chart-total"><span>' + esc(t('dash.weekTotal')) + '</span><b>' + esc(cur(weekSum)) + '</b></div>' +
        barChart(series) +
      '</div>' +
      '<div class="card vat-mini" role="button" tabindex="0" data-act="openVat">' +
        '<span class="vm-ico">🧾</span>' +
        '<span><span class="vm-t" style="display:block">' + esc(t('dash.vat')) + '</span><span class="vm-s">' + esc(t('dash.vatDesc')) + '</span></span>' +
        '<span class="vm-v">' + esc(cur(Math.round(vatDue))) + '</span><span class="lr-chev">›</span>' +
      '</div>' +
      '<button type="button" class="btn primary big" data-act="goEntry">＋ ' + esc(t('dash.quickAdd')) + '</button>' +
      '<div class="stat3">' +
        '<div class="stat"><div class="stat-v">' + esc(fmt.num(m.margin, 1)) + '%</div><div class="stat-l">' + esc(t('dash.avgMargin')) + '</div></div>' +
        '<div class="stat"><div class="stat-v">' + esc(best ? fmt.monthDay(tsOf(best.date)) : '—') + '</div><div class="stat-l">' + esc(t('dash.bestDay')) + '</div></div>' +
        '<div class="stat"><div class="stat-v">' + esc(cur(best ? best.net : 0)) + '</div><div class="stat-l">' + esc(t('dash.bestNet')) + '</div></div>' +
      '</div>' +
    '</section>';
  }

  function viewDashFree() {
    var now = new Date();
    var ym = monthKey(now);
    var m = totalsFor(ym);
    var pm = totalsFor(monthKey(addMonths(firstOfMonth(now), -1)));
    var todayE = entryByDate(todayStr());
    var tc = todayE ? calc(todayE) : null;
    var series = last7Series();
    var hasSample = state.entries.some(function (e) { return e.sample; });
    var vatDue = m.rev - m.rev / 1.1 - (Number(state.vatInput) || 0);
    var deltaHTML;
    if (pm.net !== 0) {
      var dPct = (m.net - pm.net) / Math.abs(pm.net) * 100;
      deltaHTML = '<span>' + esc(t('dash.vsPrev')) + ' ' + (dPct >= 0 ? '▲ ' : '▼ ') + esc(fmt.num(Math.abs(dPct), 1)) + '%</span>';
    } else deltaHTML = '<span>' + esc(t('dash.vsPrev')) + ' —</span>';
    var insight;
    if (m.rev > 0) {
      if (m.margin >= 20) insight = '✅ ' + t('dash.insightGood', { p: fmt.num(m.margin, 1) });
      else insight = '💡 ' + t('dash.insightGap', { p: fmt.num(m.margin, 1), gap: fmt.num(Math.max(0, 20 - m.margin), 1) });
    } else insight = '💡 ' + t('dash.noData');
    var preview = '<div class="kpi-banner" style="margin:0">' +
        '<div class="kpi-label">' + esc(t('dash.netProfit')) + '</div>' +
        '<div class="kpi-net">' + esc(cur(m.net)) + '</div>' +
        '<div class="kpi-chips">' + deltaHTML + '<span>' + esc(t('dash.margin')) + ' ' + esc(fmt.pct(m.margin, 1)) + '</span><span>' + esc(t('dash.dayCount')) + ' ' + m.days + '</span></div>' +
        '<div class="kpi-grid">' +
          '<div class="kpi-cell"><div class="kg-l">' + esc(t('dash.revenue')) + '</div><div class="kg-v">' + esc(cur(m.rev)) + '</div></div>' +
          '<div class="kpi-cell"><div class="kg-l">' + esc(t('dash.cost')) + '</div><div class="kg-v">' + esc(cur(m.fee + m.cost + m.other)) + '</div></div>' +
          '<div class="kpi-cell"><div class="kg-l">' + esc(t('dash.todayProfit')) + '</div><div class="kg-v em">' + esc(tc != null ? cur(tc.net) : '—') + '</div></div>' +
        '</div></div>' +
      '<div class="insight" style="margin:10px 0 0">' + esc(insight) + '</div>' +
      '<div class="card chart-card" style="margin-top:10px"><div class="chart-total"><span>' + esc(t('dash.last7')) + '</span><b>' + esc(cur(series.reduce(function (a, s) { return a + s.net; }, 0))) + '</b></div>' + barChart(series) + '</div>' +
      '<div class="card vat-mini" style="margin-top:10px"><span class="vm-ico">🧾</span><span><span class="vm-t" style="display:block">' + esc(t('dash.vat')) + '</span><span class="vm-s">' + esc(t('dash.vatDesc')) + '</span></span><span class="vm-v">' + esc(cur(Math.round(vatDue))) + '</span></div>';

    return '<section class="view" id="view-dash">' +
      '<h1 class="view-title">' + esc(t('dash.freeTitle')) + '</h1>' +
      '<div class="month-line">📅 ' + esc(fmt.monthYear(now.getTime())) + '</div>' +
      (hasSample ? '<div class="banner sample"><span class="badge sample">' + esc(t('c.sample')) + '</span><span style="flex:1">' + esc(t('dash.sampleNote')) + '</span>' +
        '<button type="button" class="chip" style="min-height:44px;padding:0 10px;font-size:12px;border-color:#FDE68A" data-act="removeSample">' + esc(t('c.removeSample')) + '</button></div>' : '') +
      '<div class="card today-card" id="todayCard" style="margin-top:12px">' +
        '<div class="tc-head"><span class="sec-title" style="margin:0">🧮 ' + esc(t('dash.todayTitle')) + '</span><span class="tc-date">' + esc(fmt.date(now.getTime())) + '</span></div>' +
        (tc ? '<div style="margin-top:8px">' + liveCardHTML(tc) + '</div>' : '<p class="muted" style="margin:6px 0 2px">' + esc(t('dash.todayEmpty')) + '</p>') +
        '<button type="button" class="btn primary" style="width:100%;margin-top:10px" data-act="goEntry">＋ ' + esc(t('dash.quickAdd')) + '</button>' +
      '</div>' +
      productsSectionHTML() +
      '<h2 class="sec-title">📊 ' + esc(t('dash.proTitle')) + ' <span class="badge pro">🔒 Pro</span></h2>' +
      '<div class="lock-wrap dash-lock" id="dashLock">' +
        '<div class="lock-blur" aria-hidden="true">' + preview + '</div>' +
        '<div class="lock-overlay">' +
          '<div class="lock-ico big">🔒</div>' +
          '<div class="lock-t">' + esc(t('dash.proTitle')) + '</div>' +
          '<div class="lock-s">' + esc(t('dash.lockBody')) + '</div>' +
          '<button type="button" class="btn primary" data-act="openPaywall">' + esc(t('c.upgrade')) + ' · ' + esc(priceText()) + esc(t('c.perMonth')) + '</button>' +
        '</div>' +
      '</div>' +
    '</section>';
  }

  function viewEntry() {
    if (!ui.form) ui.form = newEntryForm(todayStr());
    var f = ui.form;
    var live = calc({ revenue: parseFloat(String(f.revenue).replace(/[^0-9.]/g, '')) || 0, feeRate: f.feeRate, costRate: f.costRate, other: f.other });
    var feeChips = FEE_PRESETS.map(function (v) {
      return '<button type="button" class="chip' + (Math.abs(Number(f.feeRate) - v) < 0.01 ? ' active' : '') + '" data-act="setFee" data-v="' + v + '">' + fmt.num(v, 1) + '%</button>';
    }).join('');
    var costChips = COST_PRESETS.map(function (v) {
      return '<button type="button" class="chip' + (Math.abs(Number(f.costRate) - v) < 0.01 ? ' active' : '') + '" data-act="setCost" data-v="' + v + '">' + v + '%</button>';
    }).join('');

    return '<section class="view" id="view-entry">' +
      '<h1 class="view-title">' + esc(t(f.editingId ? 'entry.editTitle' : 'entry.title')) + '</h1>' +
      '<div class="card" style="margin-top:10px">' +
        '<label class="field-label" for="eDate" style="margin-top:0">' + esc(t('entry.date')) + '</label>' +
        '<input type="date" id="eDate" value="' + esc(f.date) + '">' +
        '<label class="field-label" for="eRev">' + esc(t('entry.revenue')) + '</label>' +
        '<input type="number" id="eRev" class="money-input" inputmode="decimal" min="0" step="1000" placeholder="' + esc(t('entry.revenuePh')) + '" value="' + esc(f.revenue) + '">' +
        '<div class="field-label">' + esc(t('entry.feeRate')) + '<span class="fv" id="feeAmtLabel">' + esc(cur(live.fee)) + '</span></div>' +
        '<div class="chips" style="margin-bottom:8px">' + feeChips + '</div>' +
        '<div class="rate-row"><input type="number" id="eFee" class="rate-input" inputmode="decimal" min="0" max="100" step="0.1" value="' + esc(f.feeRate) + '"><span class="rate-pct">%</span>' +
          '<span class="hint" style="margin:0 0 0 auto;font-size:11.5px;color:var(--muted);font-weight:600">' + esc(t('entry.presets')) + '</span></div>' +
        '<div class="field-label">' + esc(t('entry.costRate')) + '<span class="fv" id="costAmtLabel">' + esc(cur(live.cost)) + '</span></div>' +
        '<div class="chips" style="margin-bottom:8px">' + costChips + '</div>' +
        '<div class="rate-row"><input type="number" id="eCost" class="rate-input" inputmode="decimal" min="0" max="100" step="0.1" value="' + esc(f.costRate) + '"><span class="rate-pct">%</span></div>' +
        '<label class="field-label" for="eOther">' + esc(t('entry.other')) + '</label>' +
        '<input type="number" id="eOther" inputmode="decimal" min="0" step="100" placeholder="' + esc(t('entry.otherPh')) + '" value="' + esc(f.other) + '">' +
        '<label class="field-label" for="eNote">' + esc(t('entry.note')) + '</label>' +
        '<input type="text" id="eNote" maxlength="60" placeholder="' + esc(t('entry.notePh')) + '" value="' + esc(f.note) + '">' +
        '<div class="live-card" id="liveCard">' + liveCardHTML(live) + '</div>' +
        '<button type="button" class="btn primary big" data-act="saveEntry">' + esc(t(f.editingId ? 'entry.update' : 'entry.save')) + '</button>' +
        (f.editingId ? '<button type="button" class="btn ghost" style="width:100%;margin-top:8px" data-act="cancelEdit">' + esc(t('c.cancel')) + '</button>' : '') +
      '</div>' +
    '</section>';
  }
  function liveCardHTML(c) {
    return '<div class="lv-row"><span>' + esc(t('entry.revenue')) + '</span><b>' + esc(cur(c.rev)) + '</b></div>' +
      '<div class="lv-row minus"><span>' + esc(t('entry.feeAmount')) + '</span><b>−' + esc(cur(c.fee)) + '</b></div>' +
      '<div class="lv-row minus"><span>' + esc(t('entry.costAmount')) + '</span><b>−' + esc(cur(c.cost)) + '</b></div>' +
      '<div class="lv-row minus"><span>' + esc(t('entry.other')) + '</span><b>−' + esc(cur(c.other)) + '</b></div>' +
      '<div class="lv-total"><span class="t">' + esc(t('entry.netProfit')) + '</span><span class="v' + (c.net < 0 ? ' neg' : '') + '">' + esc(cur(c.net)) + '</span></div>' +
      '<div class="lv-margin">' + esc(t('entry.marginRate')) + ' ' + esc(fmt.pct(c.margin, 1)) + '</div>';
  }
  function updateLive() {
    var f = ui.form; if (!f) return;
    var c = calc({ revenue: parseFloat(String(f.revenue).replace(/[^0-9.]/g, '')) || 0, feeRate: parseFloat(f.feeRate) || 0, costRate: parseFloat(f.costRate) || 0, other: parseFloat(f.other) || 0 });
    var lc = document.getElementById('liveCard');
    if (lc) lc.innerHTML = liveCardHTML(c);
    var fl = document.getElementById('feeAmtLabel'); if (fl) fl.textContent = cur(c.fee);
    var cl = document.getElementById('costAmtLabel'); if (cl) cl.textContent = cur(c.cost);
  }

  function viewCalendar() {
    var today = new Date();
    if (!ui.calMonth) ui.calMonth = firstOfMonth(today);
    var m = ui.calMonth;
    var ym = monthKey(m);
    var totals = totalsFor(ym);
    var dim = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
    var firstDow = new Date(m.getFullYear(), m.getMonth(), 1).getDay();
    var maxNet = 0;
    state.entries.forEach(function (e) { if (e.date.indexOf(ym) === 0) { var n = calc(e).net; if (n > maxNet) maxNet = n; } });

    var dows = '';
    var sundayTs = new Date(2024, 0, 7).getTime();
    for (var i = 0; i < 7; i++) {
      var dd = new Date(2024, 0, 7 + i);
      dows += '<div class="cal-dow' + (i === 0 ? ' sun' : '') + '">' + esc(fmt.weekdayNarrow(dd.getTime())) + '</div>';
    }
    var cells = '';
    for (var b = 0; b < firstDow; b++) cells += '<div class="cal-cell blank"></div>';
    for (var day = 1; day <= dim; day++) {
      var ds = m.getFullYear() + '-' + p2(m.getMonth() + 1) + '-' + p2(day);
      var e = entryByDate(ds);
      var cls = 'cal-cell';
      var val = '';
      if (e) {
        var c = calc(e);
        if (c.net < 0) cls += ' loss';
        else if (maxNet > 0) {
          var r = c.net / maxNet;
          cls += r <= 0.25 ? ' heat1' : r <= 0.5 ? ' heat2' : r <= 0.8 ? ' heat3' : ' heat4';
        } else cls += ' heat0';
        cls += ' has';
        val = '<span class="cal-val">' + esc(signedCompact(c.net)) + '</span>';
      } else {
        cls += ' heat0';
      }
      if (ds === todayStr()) cls += ' today';
      cells += '<button type="button" class="' + cls + '" data-act="openDay" data-date="' + ds + '"><span class="cal-day">' + day + '</span>' + val + '</button>';
    }

    var inner = '<div class="cal-head">' +
        '<button type="button" class="cal-nav" data-act="calPrev" aria-label="' + esc(t('cal.prev')) + '">‹</button>' +
        '<div class="cal-title">' + esc(fmt.monthYear(m.getTime())) + '</div>' +
        '<button type="button" class="cal-nav" data-act="calNext" aria-label="' + esc(t('cal.next')) + '">›</button>' +
      '</div>' +
      '<div class="cal-total">' + esc(t('cal.monthTotal', { amount: cur(totals.net) })) + ' · ' + esc(t('cal.daysCount', { n: totals.days })) + '</div>' +
      '<div class="cal-grid">' + dows + cells + '</div>' +
      '<div class="cal-legend">' +
        '<span><i class="cal-sw" style="background:#FEE2E2"></i>' + esc(t('cal.loss')) + '</span>' +
        '<span><i class="cal-sw" style="background:#D1FAE5"></i>' + esc(t('cal.low')) + '</span>' +
        '<span><i class="cal-sw" style="background:#6EE7B7"></i>' + esc(t('cal.mid')) + '</span>' +
        '<span><i class="cal-sw" style="background:#10B981"></i>' + esc(t('cal.high')) + '</span>' +
        '<span><i class="cal-sw" style="background:#047857"></i>' + esc(t('cal.best')) + '</span>' +
      '</div>' +
      '<p class="cal-hint">💡 ' + esc(t('cal.tapHint')) + '</p>';
    if (!state.pro) {
      return '<section class="view" id="view-calendar">' +
        '<h1 class="view-title">' + esc(t('cal.title')) + ' <span class="badge pro">🔒 Pro</span></h1>' +
        '<div class="lock-wrap cal-lock" id="calLock">' +
          '<div class="lock-blur" aria-hidden="true">' + inner + '</div>' +
          '<div class="lock-overlay">' +
            '<div class="lock-ico big">🔒</div>' +
            '<div class="lock-t">' + esc(t('cal.proTitle')) + '</div>' +
            '<div class="lock-s">' + esc(t('cal.lockBody')) + '</div>' +
            '<button type="button" class="btn primary" data-act="openPaywall">' + esc(t('c.upgrade')) + ' · ' + esc(priceText()) + esc(t('c.perMonth')) + '</button>' +
          '</div>' +
        '</div>' +
      '</section>';
    }
    return '<section class="view" id="view-calendar">' +
      '<h1 class="view-title">' + esc(t('cal.title')) + '</h1>' +
      inner +
    '</section>';
  }

  function viewReview() {
    var r = ui.review;
    rollover();
    var stars = '';
    for (var s = 1; s <= 5; s++) {
      stars += '<button type="button" class="star-btn' + (s <= r.rating ? ' on' : '') + '" data-act="setStar" data-v="' + s + '" aria-label="' + esc(t('review.r' + s)) + '">★</button>';
    }
    var tones = TONES.map(function (tn) {
      var locked = !state.pro && tn !== 'polite';
      return '<button type="button" class="tone-chip' + (r.tone === tn ? ' active' : '') + (locked ? ' locked' : '') + '" data-act="setTone" data-v="' + tn + '">' + esc(t('review.tone.' + tn)) + (locked ? ' 🔒' : '') + '</button>';
    }).join('');
    var customLocked = !state.pro;
    tones += '<button type="button" class="tone-chip' + (r.tone === 'custom' ? ' active' : '') + (customLocked ? ' locked' : '') + '" data-act="setTone" data-v="custom">' + esc(t('review.tone.custom')) + (customLocked ? ' 🔒 Pro' : '') + '</button>';
    var customBox = '';
    if (state.pro) {
      customBox = '<div class="custom-tone" id="customToneBox">' +
        '<label class="field-label" for="rvCustom">' + esc(t('review.customLabel')) + ' <span class="opt">(' + esc(t('c.optional')) + ')</span></label>' +
        '<input type="text" id="rvCustom" maxlength="60" placeholder="' + esc(t('review.customPh')) + '" value="' + esc(r.customTone || '') + '">' +
        '<p class="hint" style="font-size:11.5px;color:var(--muted);font-weight:600;margin:6px 2px 0">' + esc(t('review.customHint')) + '</p></div>';
    } else {
      customBox = '<div class="custom-tone locked" id="customToneBox"><span>🔒 ' + esc(t('review.customProOnly')) + '</span></div>';
    }
    var resultHTML = '';
    if (r.result) {
      resultHTML = '<div class="reply-card">' +
        '<div class="reply-head">✨ ' + esc(t('review.result')) + '</div>' +
        '<div class="reply-text" id="replyText">' + esc(r.result.reply) + '</div>' +
        (r.result.keywords && r.result.keywords.length ? '<div class="kw-row">' + r.result.keywords.map(function (k) { return '<span class="kw">#' + esc(t('review.kw.' + k)) + '</span>'; }).join('') + '</div>' : '') +
        '<div class="reply-actions">' +
          '<button type="button" class="btn dark sm" data-act="copyReply">📋 ' + esc(t('review.copy')) + '</button>' +
          '<button type="button" class="btn ghost sm" data-act="saveReply">💾 ' + esc(t('review.save')) + '</button>' +
        '</div>' +
        '<button type="button" class="btn ghost sm" style="width:100%;margin-top:8px" data-act="regenerate">↻ ' + esc(t('review.regenerate')) + '</button>' +
      '</div>';
    }
    var hist = state.reviews.length ? state.reviews.map(function (h) {
      return '<div class="hist-item">' +
        '<div class="hist-top">' + '★'.repeat(h.rating) + '<span style="color:#CBD5E1">' + '★'.repeat(5 - h.rating) + '</span>' +
          '<span class="hist-tone">' + esc(t('review.tone.' + (h.tone || 'polite'))) + '</span></div>' +
        '<div class="hist-review">🗨 ' + esc(h.text) + '</div>' +
        '<div class="hist-reply">' + esc(h.reply) + '</div>' +
        '<div class="hist-actions">' +
          '<button type="button" class="icon-btn" data-act="copyHist" data-id="' + h.id + '" aria-label="' + esc(t('review.copy')) + '">📋</button>' +
          '<button type="button" class="icon-btn danger" data-act="delHist" data-id="' + h.id + '" aria-label="' + esc(t('c.delete')) + '">🗑</button>' +
        '</div></div>';
    }).join('') : '<div class="empty-card"><div class="empty-emoji">💬</div><div>' + esc(t('review.historyEmpty')) + '</div></div>';

    return '<section class="view" id="view-review">' +
      '<h1 class="view-title">' + esc(t('review.title')) + '</h1>' +
      '<p class="view-sub">' + esc(t('review.subtitle')) + '</p>' +
      '<div class="card">' +
        '<div class="field-label" style="margin-top:0">' + esc(t('review.rating')) + '</div>' +
        '<div class="star-row">' + stars + '<span class="rating-label">' + esc(t('review.r' + r.rating)) + '</span></div>' +
        '<label class="field-label" for="rvText">' + esc(t('review.text')) + '</label>' +
        '<textarea id="rvText" rows="3" maxlength="400" placeholder="' + esc(t('review.ph')) + '">' + esc(r.text) + '</textarea>' +
        '<div class="field-label">' + esc(t('review.tone')) + (state.pro ? '' : ' <span class="badge pro">🔒 ' + esc(t('review.toneProNote')) + '</span>') + '</div>' +
        '<div class="tone-grid">' + tones + '</div>' +
        customBox +
        '<label class="field-label" for="rvStore">' + esc(t('review.store')) + '</label>' +
        '<input type="text" id="rvStore" maxlength="30" placeholder="' + esc(t('review.storePh')) + '" value="' + esc(state.storeName ? loc(state.storeName) : '') + '">' +
        '<button type="button" class="btn primary big" data-act="generate">✨ ' + esc(t('review.generate')) + '</button>' +
        '<div class="usage-row"><span>' + esc(state.pro ? t('review.usedPro', { used: state.uses.count }) : t('review.used', { used: state.uses.count, limit: FREE_REVIEW_LIMIT })) + '</span><span>' + (state.pro ? '✦ Pro' : '— ' + esc(t('c.freePlan'))) + '</span></div>' +
      '</div>' +
      resultHTML +
      '<h2 class="sec-title">🗂️ ' + esc(t('review.history')) + '</h2>' +
      hist +
    '</section>';
  }

  function viewMore() {
    var pro = state.pro;
    var test = !isProdBuild() && Billing.isTestMode();
    var s = state.settings;
    function row(act, icon, title, sub, cls, locked) {
      return '<button type="button" class="list-row' + (cls ? ' ' + cls : '') + '" data-act="' + act + '"><span class="lr-ico">' + icon + '</span><span class="lr-txt"><span class="lr-t">' + esc(title) + (locked ? ' <span class="badge pro">🔒 Pro</span>' : '') + '</span>' + (sub ? '<span class="lr-s">' + esc(sub) + '</span>' : '') + '</span><span class="lr-chev">›</span></button>';
    }
    return '<section class="view" id="view-more">' +
      '<h1 class="view-title">' + esc(t('more.title')) + '</h1>' +
      '<div class="pro-card">' +
        '<div class="pro-top"><span class="pro-badge">' + (pro ? '★' : '✦') + ' ' + esc(t('c.pro')) + '</span>' + (pro ? '<span class="pro-badge">' + esc(t('c.proActive')) + '</span>' : '') + '</div>' +
        '<div class="pro-title">' + esc(t('meta.proName')) + '</div>' +
        '<div class="pro-desc">' + esc(t(pro ? 'more.proCardDesc' : 'more.freeCardDesc')) + '</div>' +
        (pro ? '<div class="pro-actions"><button type="button" class="btn ghost" data-act="manageSub">' + esc(t('pay.manage')) + '</button></div>'
             : '<div class="pro-offer"><b>' + esc(t('pay.introBadge')) + '</b><span>' + esc(t('pay.introNote', { intro: introPriceText(), regular: priceText() })) + '</span></div>' +
               '<button type="button" class="btn primary" data-act="openPaywall">' + esc(t('c.upgrade')) + ' · ' + esc(priceText()) + esc(t('c.perMonth')) + '</button>') +
      '</div>' +
      compareTableHTML() +
      '<h2 class="sec-title">' + esc(t('c.settings')) + '</h2>' +
      '<div class="list-card">' +
        '<button type="button" class="list-row" data-act="openLang"><span class="lr-ico">🌐</span><span class="lr-txt"><span class="lr-t">' + esc(t('c.language')) + '</span></span><span class="lr-value">' + esc(t('lang.' + I18N.lang)) + '</span><span class="lr-chev">›</span></button>' +
        '<button type="button" class="list-row" data-act="openAi"><span class="lr-ico">🤖</span><span class="lr-txt"><span class="lr-t">' + esc(t('ai.title')) + '</span><span class="lr-s">' + esc(s.apiEnabled && s.apiKey ? t('ai.statusOn') : t('ai.statusOff')) + '</span></span>' + (pro ? '' : '<span class="badge pro">🔒 Pro</span>') + '<span class="lr-chev">›</span></button>' +
        row('openGuide', '📖', t('c.guide')) +
        row('openFaq', '💬', t('c.faq')) +
      '</div>' +
      '<h2 class="sec-title">' + esc(t('more.data')) + '</h2>' +
      '<div class="list-card">' +
        row('csv', '📊', t('more.csv'), t('more.csvDesc'), null, !pro) +
        row('backup', '⬇️', t('c.backup'), t('c.backupDesc'), null, !pro) +
        row('restorePick', '⬆️', t('c.restore'), t('c.restoreDesc'), null, !pro) +
        '<input type="file" id="restoreFile" accept="application/json,.json" hidden>' +
        row('restoreSample', '🔄', t('c.restoreSample')) +
        row('clearAll', '🗑️', t('c.clearAll'), '', 'danger') +
      '</div>' +
      '<h2 class="sec-title">' + esc(t('more.billing')) + '</h2>' +
      '<div class="list-card">' +
        (isProdBuild() ? '' :
        testPlanRow() +
        '<div class="list-row" style="cursor:default">' +
          '<span class="lr-ico">🧪</span><span class="lr-txt"><span class="lr-t">' + esc(t('c.testMode')) + (test ? ' <span class="badge sample">' + esc(t('more.testBadge')) + '</span>' : '') + '</span><span class="lr-s">' + esc(t('c.testModeDesc')) + '</span></span>' +
          '<button type="button" class="switch' + (test ? ' on' : '') + '" role="switch" aria-checked="' + (test ? 'true' : 'false') + '" aria-label="' + esc(t('c.testMode')) + '" data-act="toggleTest"><span></span></button>' +
        '</div>') +
      '</div>' +
      '<div class="about">' + esc(t('more.aboutText')) + '</div>' +
    '</section>';
  }

  function render(opts) {
    opts = opts || {};
    var main = document.getElementById('main');
    if (!main) return;
    var y = opts.keepScroll ? window.scrollY : 0;
    var v;
    if (ui.tab === 'dash') v = viewDash();
    else if (ui.tab === 'entry') v = viewEntry();
    else if (ui.tab === 'calendar') v = viewCalendar();
    else if (ui.tab === 'review') v = viewReview();
    else v = viewMore();
    main.innerHTML = v;
    document.querySelectorAll('.nav-item').forEach(function (b) {
      var on = b.getAttribute('data-tab') === ui.tab;
      b.classList.toggle('active', on);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    window.scrollTo(0, y);
  }
  function setTab(tab) {
    if (tab === 'entry' && !ui.form) ui.form = newEntryForm(todayStr());
    ui.tab = tab; render();
  }

  /* ---------------- events ---------------- */
  function onClick(e) {
    var nav = e.target.closest('.nav-item');
    if (nav) { setTab(nav.getAttribute('data-tab')); return; }
    var btn = e.target.closest('[data-act]');
    if (!btn) return;
    var act = btn.getAttribute('data-act');
    switch (act) {
      case 'openLang': openLanguageSheet(); break;
      case 'goEntry':
        ui.form = newEntryForm(todayStr()); ui.tab = 'entry'; render(); break;
      case 'setFee':
        ui.form.feeRate = parseFloat(btn.getAttribute('data-v')); render({ keepScroll: true }); break;
      case 'setCost':
        ui.form.costRate = parseFloat(btn.getAttribute('data-v')); render({ keepScroll: true }); break;
      case 'saveEntry': saveEntry(); break;
      case 'cancelEdit': ui.form = newEntryForm(todayStr()); render({ keepScroll: true }); break;
      case 'calPrev': ui.calMonth = addMonths(ui.calMonth || firstOfMonth(new Date()), -1); render(); break;
      case 'calNext': ui.calMonth = addMonths(ui.calMonth || firstOfMonth(new Date()), 1); render(); break;
      case 'openDay': openDaySheet(btn.getAttribute('data-date')); break;
      case 'openVat': if (!state.pro) { openPaywall(); break; } openVatSheet(); break;
      case 'setStar': ui.review.rating = parseInt(btn.getAttribute('data-v'), 10); render({ keepScroll: true }); break;
      case 'setTone': {
        var tv = btn.getAttribute('data-v');
        if (!state.pro && tv !== 'polite') { openPaywall(); break; }
        ui.review.tone = tv; render({ keepScroll: true }); break;
      }
      case 'addProduct': openProductSheet(null); break;
      case 'editProduct': openProductSheet(btn.getAttribute('data-id')); break;
      case 'setPlanPro': setPro(true); toast(t('test.planOn')); break;
      case 'setPlanFree': setPro(false); toast(t('test.planOff')); break;
      case 'generate': doGenerate(); break;
      case 'regenerate': doGenerate(); break;
      case 'saveReply': saveReply(); break;
      case 'copyReply':
        if (ui.review.result) copyText(ui.review.result.reply).then(function () { toast(t('review.copied')); });
        break;
      case 'copyHist': {
        var h = state.reviews.filter(function (x) { return x.id === btn.getAttribute('data-id'); })[0];
        if (h) copyText(h.reply).then(function () { toast(t('review.copied')); });
        break;
      }
      case 'delHist': {
        var hid = btn.getAttribute('data-id');
        confirmSheet({
          title: t('c.delete'), message: t('review.deleteConfirm'), danger: true,
          onConfirm: function () { state.reviews = state.reviews.filter(function (x) { return x.id !== hid; }); save(); toast(t('c.deleted')); render({ keepScroll: true }); }
        });
        break;
      }
      case 'openPaywall': openPaywall(); break;
      case 'manageSub': openManageSub(); break;
      case 'openAi': openAiSheet(); break;
      case 'openGuide': openGuide(); break;
      case 'openFaq': openFaq(); break;
      case 'csv': doCsv(); break;
      case 'backup': doBackup(); break;
      case 'restorePick':
        if (!state.pro) { openPaywall(); break; }
        (function () { var f = document.getElementById('restoreFile'); if (f) f.click(); })();
        break;
      case 'restoreSample':
        state.entries = state.entries.filter(function (e) { return !e.sample; });
        seedSamples(); toast(t('c.restoredSample')); render(); break;
      case 'removeSample':
        state.entries = state.entries.filter(function (e) { return !e.sample; });
        save(); toast(t('c.deleted')); render(); break;
      case 'clearAll':
        confirmSheet({
          title: t('c.clearAll'), message: t('c.clearAllConfirm'), danger: true,
          onConfirm: function () { state.entries = []; state.reviews = []; state.vatInput = 0; save(); toast(t('c.cleared')); render(); }
        });
        break;
      case 'toggleTest': Billing.setTestMode(!Billing.isTestMode()); render({ keepScroll: true }); break;
    }
  }
  function onInput(e) {
    var el = e.target;
    if (ui.tab === 'entry' && ui.form) {
      if (el.id === 'eRev') { ui.form.revenue = el.value; updateLive(); }
      else if (el.id === 'eFee') { ui.form.feeRate = el.value; updateLive(); }
      else if (el.id === 'eCost') { ui.form.costRate = el.value; updateLive(); }
      else if (el.id === 'eOther') { ui.form.other = el.value; updateLive(); }
      else if (el.id === 'eNote') ui.form.note = el.value;
    }
    if (el.id === 'rvText') ui.review.text = el.value;
    if (el.id === 'rvCustom') ui.review.customTone = el.value;
    if (el.id === 'rvStore') state.storeName = el.value;
  }
  function onChange(e) {
    var el = e.target;
    if (el.id === 'eDate' && ui.form) { ui.form.date = el.value; }
    if (el.id === 'restoreFile') { handleRestoreFile(el.files && el.files[0]); el.value = ''; }
    if (el.id === 'rvStore') save();
  }

  function init() {
    load();
    document.addEventListener('click', onClick);
    document.addEventListener('input', onInput);
    document.addEventListener('change', onChange);
    I18N.listeners.push(function () { render({ keepScroll: true }); });
    I18N.setLang(I18N.detect());
    render();
    registerSW();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
