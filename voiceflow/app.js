/* ============================================================
   VoiceFlow — app.js
   Speak / type a brain dump → smart local parser → top 3 + timetable
   Pomodoro focus timer · postponed replanning · Pro gating
   ============================================================ */
(function () {
  'use strict';

  /* build-mode switch: config.js / ?mode=production 에서는 테스트 UI를 숨깁니다 */
  function isProdBuild() { return String(window.JJUDRO_BUILD_MODE || '').toLowerCase() === 'production'; }


  var APP = window.APP_CONFIG;
  var FREE_ORGANIZE_LIMIT = 3;
  var REC_LANG = { ko: 'ko-KR', en: 'en-US', ja: 'ja-JP', 'zh-CN': 'zh-CN', 'zh-TW': 'zh-TW', es: 'es-ES', de: 'de-DE', fr: 'fr-FR', pt: 'pt-BR', vi: 'vi-VN' };
  var MODE_MIN = { focus: 25, short: 5, long: 15 };
  var ROUTINE_MIN = { r1: 25, r2: 50, r3: 15 };
  var ROUTINE_IDS = ['r1', 'r2', 'r3'];

  var state = {
    items: [], pro: false, seeded: false, weekPlan: null,
    sessions: { date: '', count: 0, minutes: 0, totalMinutes: 0 },
    uses: { date: '', count: 0 },
    settings: { apiEnabled: false, apiEndpoint: 'https://api.openai.com/v1/chat/completions', apiModel: 'gpt-4o-mini', apiKey: '' }
  };
  var ui = { tab: 'today', capText: '', listening: false, recognition: null, timerTaskId: null };
  var timer = { mode: 'focus', total: 25 * 60, remaining: 25 * 60, running: false, iv: null, routine: null };

  /* ---------------- date helpers ---------------- */
  function dstr(d) {
    var x = d || new Date();
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return x.getFullYear() + '-' + p(x.getMonth() + 1) + '-' + p(x.getDate());
  }
  function today() { return dstr(new Date()); }
  function yesterdayStr() { var d = new Date(); d.setDate(d.getDate() - 1); return dstr(d); }
  function yesterdayTs() { var d = new Date(); d.setDate(d.getDate() - 1); d.setHours(18, 0, 0, 0); return d.getTime(); }

  /* ---------------- state ---------------- */
  function load() {
    var s = store.get('state', null);
    if (s && Array.isArray(s.items)) {
      state.items = s.items;
      state.pro = !!s.pro;
      state.seeded = !!s.seeded;
      if (s.sessions) state.sessions = s.sessions;
      if (s.uses) state.uses = s.uses;
      if (s.settings) state.settings = Object.assign(state.settings, s.settings);
      if (s.weekPlan) state.weekPlan = s.weekPlan;
    } else {
      seedSamples();
    }
    rolloverCounters();
    if (state.pro) store.set('pro', true);
  }
  function save() {
    store.set('state', {
      items: state.items, pro: state.pro, seeded: state.seeded, weekPlan: state.weekPlan,
      sessions: state.sessions, uses: state.uses, settings: state.settings
    });
    store.set('pro', !!state.pro);
  }
  function rolloverCounters() {
    var t = today();
    if (state.sessions.date !== t) { state.sessions = { date: t, count: 0, minutes: 0, totalMinutes: state.sessions.totalMinutes || 0 }; }
    if (state.uses.date !== t) { state.uses = { date: t, count: 0 }; }
  }
  function setPro(on) { state.pro = !!on; save(); render(); }
  function weekDates() {
    var d = new Date();
    var mon = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    mon.setDate(mon.getDate() - ((mon.getDay() + 6) % 7));
    var out = [];
    for (var i = 0; i < 7; i++) { var x = new Date(mon); x.setDate(mon.getDate() + i); out.push(dstr(x)); }
    return out;
  }
  function fmtHM(mins) { var h = Math.floor(mins / 60), m = mins % 60; return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m; }
  function shortDate(ds) { var p = ds.split('-'); return (+p[1]) + '/' + (+p[2]); }

  function seedSamples() {
    var t = today(), y = yesterdayStr();
    var now = Date.now();
    function mk(date, key, time, dur, prio, ts) {
      return { id: uid(), date: date, title: '@sample.' + key, time: time || null, durationMin: dur, priority: prio, done: false, sample: true, createdAt: ts };
    }
    var recs = [
      mk(t, 't1', '09:00', 30, 1, now - 5000),
      mk(t, 't2', '14:00', 15, 2, now - 4000),
      mk(t, 't3', '19:00', 30, 3, now - 3000),
      mk(t, 't4', '12:00', 60, 0, now - 2000),
      mk(t, 't5', '16:00', 30, 0, now - 1000),
      mk(y, 't6', null, 40, 0, yesterdayTs())
    ];
    state.items = state.items.filter(function (i) { return !i.sample; }).concat(recs);
    state.seeded = true;
    save();
  }

  function itemsOf(dateStr) { return state.items.filter(function (i) { return i.date === dateStr; }); }
  function todayItems() { return itemsOf(today()); }
  function postponedItems() {
    var t = today();
    return state.items.filter(function (i) { return i.date < t && !i.done; });
  }
  function sortByTime(list) {
    return list.slice().sort(function (a, b) {
      var at = a.time || '99:99', bt = b.time || '99:99';
      if (at !== bt) return at < bt ? -1 : 1;
      return (a.priority || 0) === (b.priority || 0) ? (a.createdAt || 0) - (b.createdAt || 0) : (b.priority || 0) - (a.priority || 0);
    });
  }
  function top3() {
    return todayItems().filter(function (i) { return i.priority >= 1 && i.priority <= 3; })
      .sort(function (a, b) { return a.priority - b.priority; });
  }
  function titleOf(i) { return loc(i.title); }
  function prioLabel(p) { return p >= 1 && p <= 3 ? t('schedule.p' + p) : t('schedule.normal'); }
  function categoryIcon(title) {
    var P = I18N.dict[I18N.lang] && I18N.dict[I18N.lang].parser;
    if (!P) P = I18N.dict.en.parser || {};
    var cats = [['cWork', '💼'], ['cHealth', '❤️'], ['cErrand', '🛒'], ['cStudy', '📚'], ['cPersonal', '🌿']];
    for (var i = 0; i < cats.length; i++) {
      var pat = P[cats[i][0]];
      if (!pat) continue;
      try { if (new RegExp('(?:' + pat + ')', 'i').test(title)) return cats[i][1]; } catch (e) {}
    }
    return '📌';
  }

  /* ============================================================
     LOCAL SMART PARSER (10 languages)
     ============================================================ */
  function extractTime(str) {
    var m;
    // 14:30 / 9h30 / 9h / 9:05
    m = str.match(/(\d{1,2})\s*[:hH]\s*(\d{2})/);
    if (m) return { hour: +m[1], min: +m[2], idx: m.index, len: m[0].length };
    // 9시 / 9時 / 9点 / 9點 / 9 Uhr / 9 giờ / 9시 30분
    m = str.match(/(\d{1,2})\s*(?:시|時|时|点|點|Uhr|uhr|giờ|gio|h)\s*(?:(\d{1,2})\s*(?:분|分|min|phút))?/);
    if (m) return { hour: +m[1], min: m[2] ? +m[2] : 0, idx: m.index, len: m[0].length };
    // 9am / 9 pm
    m = str.match(/(\d{1,2})\s*(a\.?m\.?|p\.?m\.?)/i);
    if (m) return { hour: +m[1], min: 0, ampm: m[2].toLowerCase().indexOf('p') === 0 ? 'pm' : 'am', idx: m.index, len: m[0].length };
    // at 9 / a las 9 / às 9 / um 9 Uhr / vào lúc 9
    m = str.match(/(?:at|a las|às|à|as|um|om|vào lúc|lúc)\s+(\d{1,2})(?:[.:](\d{2}))?/i);
    if (m) return { hour: +m[1], min: m[2] ? +m[2] : 0, idx: m.index, len: m[0].length };
    return null;
  }
  var AM_WORDS = /(?:오전|아침|새벽|아침에|午前|朝|上午|早上|清晨|morning|a\.m\.|mañana|morgens|vormittags|matin|manhã|sáng)/i;
  var PM_WORDS = /(?:오후|점심|저녁|밤|낮|午後|夕方|夜|下午|晚上|傍晚|中午|afternoon|evening|night|p\.m\.|tarde|noche|nachmittags|abends|après-midi|soir|noite|chiều|tối|trưa)/i;

  function normalizeTime(tv, beforeText) {
    var h = tv.hour, min = tv.min || 0;
    if (isNaN(h) || h > 24 || min > 59) return null;
    var am = AM_WORDS.test(beforeText), pm = PM_WORDS.test(beforeText);
    if (tv.ampm === 'pm') pm = true; else if (tv.ampm === 'am') am = true;
    if (pm && h < 12) h += 12;
    else if (am && h === 12) h = 0;
    else if (!tv.ampm && !am && !pm && h >= 1 && h <= 6) h += 12; // "2시" → 14:00 heuristic
    if (h === 24) h = 0;
    if (h > 23) return null;
    return (h < 10 ? '0' : '') + h + ':' + (min < 10 ? '0' : '') + min;
  }

  function extractDuration(str) {
    var m = str.match(/(\d+(?:\.\d+)?)\s*(?:시간|hours?|hrs?|Stunden?|heures?|horas?|時間|小时|小時|tiếng|tieng|giờ)/i);
    if (m) return { min: Math.round(parseFloat(m[1]) * 60), idx: m.index, len: m[0].length };
    m = str.match(/(\d+)\s*(?:분|min(?:ute)?s?|Minuten?|minutes?|minutos?|分|分鐘|分钟|phút|phut)/i);
    if (m) return { min: parseInt(m[1], 10), idx: m.index, len: m[0].length };
    return null;
  }

  function isUrgent(str) {
    var P = I18N.dict[I18N.lang] && I18N.dict[I18N.lang].parser;
    if (!P || !P.urgent) return false;
    try { return new RegExp('(?:' + P.urgent + ')', 'i').test(str); } catch (e) { return false; }
  }

  function cleanTitle(s) {
    return s.replace(/^[\s\-•*·]+/, '').replace(/^[,;.]+\s*/, '')
      .replace(/\s{2,}/g, ' ').replace(/^[,;:\-–—\s]+|[,;:\-–—\s]+$/g, '').trim();
  }

  function parseNotes(text) {
    var t0 = text.replace(/\r/g, '');
    // split into rough pieces
    var pieces = t0.split(/\n+|[;；。、，,]+|\s+(?:and then|and|그리고|및|それから|そして|然后|然後|y luego|y|und dann|und|et puis|et|e depois|e|và|rồi)\s+/i);
    var out = [];
    pieces.forEach(function (raw, order) {
      var s = String(raw || '').trim();
      if (!s || s.length < 2) return;
      var urgent = isUrgent(s);
      var tv = extractTime(s);
      var timeStr = null;
      if (tv) {
        timeStr = normalizeTime(tv, s.slice(0, tv.idx));
        s = (s.slice(0, tv.idx) + ' ' + s.slice(tv.idx + tv.len));
      }
      var dv = extractDuration(s);
      var durMin = dv ? dv.min : 0;
      if (dv) s = (s.slice(0, dv.idx) + ' ' + s.slice(dv.idx + dv.len));
      var title = cleanTitle(s);
      if (!title) return;
      if (title.length > 80) title = title.slice(0, 80).trim();
      if (!durMin || durMin < 5) durMin = 30;
      if (durMin > 480) durMin = 480;
      out.push({ tempId: 'p' + order, title: title, time: timeStr, durationMin: durMin, urgent: urgent, order: order });
    });

    // ranking: urgent first → explicit time earlier → original order
    var ranked = out.slice().sort(function (a, b) {
      if (a.urgent !== b.urgent) return a.urgent ? -1 : 1;
      if (!!a.time !== !!b.time) return a.time ? -1 : 1;
      if (a.time && b.time && a.time !== b.time) return a.time < b.time ? -1 : 1;
      return a.order - b.order;
    });
    var maxPrio = Math.min(3, ranked.length);
    var result = out.map(function (it) {
      var r = ranked.indexOf(it);
      var prio = r < maxPrio ? r + 1 : 0;
      return { id: uid(), date: today(), title: it.title, time: it.time, durationMin: it.durationMin, priority: prio, done: false, sample: false, createdAt: Date.now() + it.order };
    });
    return result.sort(function (a, b) { return (a.priority || 99) - (b.priority || 99); });
  }

  function organizeWithAI(text) {
    var s = state.settings;
    var prompt = 'You are a planning assistant. Turn the user\'s brain dump into ONLY a JSON object (no markdown, no commentary) shaped like: ' +
      '{"items":[{"title":"...","time":"HH:MM" or null,"durationMin":30,"priority":1}]} . ' +
      'Write titles in this language: ' + I18N.lang + '. Max 8 items. Top 3 most important get priority 1..3, the rest priority 0. Use 24-hour times.';
    return fetch(s.apiEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + s.apiKey },
      body: JSON.stringify({ model: s.apiModel || 'gpt-4o-mini', temperature: 0.2, messages: [{ role: 'system', content: prompt }, { role: 'user', content: text }] })
    }).then(function (res) {
      if (!res.ok) throw new Error('http ' + res.status);
      return res.json();
    }).then(function (data) {
      var content = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
      if (!content) throw new Error('empty');
      var json = JSON.parse(String(content).replace(/```json|```/g, '').trim());
      var arr = (json && (json.items || json.tasks)) || [];
      if (!arr.length) throw new Error('no items');
      var now = Date.now();
      return arr.slice(0, 8).map(function (it, idx) {
        var tm = typeof it.time === 'string' && /^\d{1,2}:\d{2}$/.test(it.time) ? (it.time.length === 4 ? '0' + it.time : it.time) : null;
        return { id: uid(), date: today(), title: String(it.title || '').slice(0, 80), time: tm, durationMin: Math.max(5, Math.min(480, parseInt(it.durationMin, 10) || 30)), priority: [1, 2, 3].indexOf(parseInt(it.priority, 10)) >= 0 ? parseInt(it.priority, 10) : 0, done: false, sample: false, createdAt: now + idx };
      });
    });
  }

  function applyOrganized(items) {
    var t = today();
    state.items = state.items.filter(function (i) { return i.date !== t || i.done; }).concat(items);
    state.items.forEach(function (i) { if (i.date === t && items.indexOf(i) >= 0) i.date = t; });
    // remove old unfinished/sample items of today
    var ids = {}; items.forEach(function (i) { ids[i.id] = 1; });
    state.items = state.items.filter(function (i) { return i.date !== t || i.done || ids[i.id]; });
    ui.capText = '';
    save();
    ui.tab = 'today';
    render();
  }

  /* ---------------- actions ---------------- */
  function bumpUse() { rolloverCounters(); state.uses.count += 1; save(); }
  function usesToday() { rolloverCounters(); return state.uses.count; }

  function doOrganize() {
    var text = String(ui.capText || '').trim();
    if (!text) { toast(t('capture.needText')); return; }
    if (!state.pro && usesToday() >= FREE_ORGANIZE_LIMIT) { openPaywall(); return; }
    bumpUse();
    var s = state.settings;
    var useAI = state.pro && s.apiEnabled && s.apiKey && s.apiEndpoint;
    if (useAI) {
      toast(t('capture.organizing'));
      organizeWithAI(text).then(function (items) {
        applyOrganized(items);
        toast(t('capture.apiUsed'));
      }).catch(function () {
        applyOrganized(parseNotes(text));
        toast(t('capture.fallbackAI'));
      });
    } else {
      applyOrganized(parseNotes(text));
      toast(t('capture.localUsed'));
    }
  }

  function replanPostponed() {
    var post = postponedItems();
    if (!post.length) return;
    var td = today();
    // assign times to postponed items if they lack one: after the last timed today item
    var todays = sortByTime(todayItems()).filter(function (i) { return i.time; });
    var cursor = 9 * 60;
    if (todays.length) {
      var last = todays[todays.length - 1];
      var parts = last.time.split(':');
      cursor = Math.min(22 * 60, (+parts[0]) * 60 + (+parts[1]) + (last.durationMin || 30));
    }
    post.sort(function (a, b) { return (a.createdAt || 0) - (b.createdAt || 0); });
    post.forEach(function (it, idx) {
      it.date = td;
      if (!it.time) {
        var h = Math.floor(cursor / 60), m = cursor % 60;
        it.time = (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
        cursor = Math.min(23 * 60 + 30, cursor + (it.durationMin || 30) + 10);
      }
      var hasTop = todayItems().filter(function (x) { return x.priority >= 1 && x.priority <= 3; }).length;
      if (idx === 0 && hasTop < 3) it.priority = hasTop + 1;
    });
    save();
    toast(t('today.replanned'));
    render();
  }

  function toggleDone(id) {
    var it = state.items.filter(function (x) { return x.id === id; })[0];
    if (!it) return;
    it.done = !it.done; save(); render({ keepScroll: true });
  }

  function removeSample() {
    state.items = state.items.filter(function (i) { return !i.sample; });
    save(); toast(t('c.deleted')); render();
  }
  function restoreSample() {
    state.items = state.items.filter(function (i) { return !i.sample; });
    seedSamples();
    toast(t('c.restoredSample')); render();
  }
  function clearAll() {
    confirmSheet({
      title: t('c.clearAll'), message: t('c.clearAllConfirm'), danger: true,
      onConfirm: function () {
        state.items = []; state.sessions = { date: today(), count: 0, minutes: 0, totalMinutes: 0 }; state.uses = { date: today(), count: 0 };
        save(); toast(t('c.cleared')); render();
      }
    });
  }

  function openItemSheet(id, presetTime) {
    var editing = id ? state.items.filter(function (x) { return x.id === id; })[0] : null;
    var selPrio = editing ? editing.priority : 0;
    var html =
      '<label class="field-label" for="itTitle">' + esc(t('schedule.itemTitle')) + '</label>' +
      '<input type="text" id="itTitle" maxlength="80" placeholder="' + esc(t('schedule.itemTitlePh')) + '" value="' + esc(editing ? titleOf(editing) : '') + '">' +
      '<div class="field-label">' + esc(t('schedule.startTime')) + '</div>' +
      '<input type="time" id="itTime" value="' + esc(editing && editing.time ? editing.time : (presetTime || '')) + '">' +
      '<div class="field-label">' + esc(t('schedule.durationMin')) + '</div>' +
      '<input type="number" id="itDur" inputmode="numeric" min="5" max="480" step="5" placeholder="30" value="' + esc(editing ? editing.durationMin : 30) + '">' +
      '<div class="field-label">' + esc(t('schedule.priority')) + '</div>' +
      '<div class="chips" id="itPrio">' +
        [1, 2, 3, 0].map(function (p) {
          return '<button type="button" class="chip' + (selPrio === p ? ' active' : '') + '" data-p="' + p + '">' + esc(t(p ? 'schedule.p' + p : 'schedule.normal')) + '</button>';
        }).join('') +
      '</div>' +
      '<button type="button" class="btn primary big" id="itSave">' + esc(t('c.save')) + '</button>' +
      (editing ? '<button type="button" class="btn ghost danger-text" style="width:100%;margin-top:8px" id="itDel">' + esc(t('c.delete')) + '</button>' : '');
    openSheet({
      title: t(editing ? 'schedule.editItem' : 'schedule.addItem'), html: html,
      onMount: function (body) {
        var prio = selPrio;
        body.querySelectorAll('#itPrio .chip').forEach(function (b) {
          b.addEventListener('click', function () {
            prio = parseInt(b.getAttribute('data-p'), 10);
            body.querySelectorAll('#itPrio .chip').forEach(function (x) { x.classList.toggle('active', x === b); });
          });
        });
        body.querySelector('#itSave').addEventListener('click', function () {
          var title = body.querySelector('#itTitle').value.trim();
          if (!title) { toast(t('schedule.needTitle')); return; }
          var tm = body.querySelector('#itTime').value || null;
          var dur = parseInt(body.querySelector('#itDur').value, 10) || 30;
          dur = Math.max(5, Math.min(480, dur));
          if (editing) {
            editing.title = title; editing.time = tm; editing.durationMin = dur; editing.priority = prio;
            save(); closeSheet(); toast(t('schedule.updated')); render();
          } else {
            state.items.push({ id: uid(), date: today(), title: title, time: tm, durationMin: dur, priority: prio, done: false, sample: false, createdAt: Date.now() });
            save(); closeSheet(); toast(t('schedule.saved')); render();
          }
        });
        if (editing) body.querySelector('#itDel').addEventListener('click', function () {
          closeSheet();
          confirmSheet({
            title: t('c.delete'), message: t('schedule.deleteConfirm'), danger: true,
            onConfirm: function () { state.items = state.items.filter(function (x) { return x.id !== editing.id; }); save(); toast(t('c.deleted')); render(); }
          });
        });
      }
    });
  }

  /* ---------------- timer ---------------- */
  function fmtClock(sec) {
    var m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }
  function stopInterval() { if (timer.iv) { clearInterval(timer.iv); timer.iv = null; } }
  function timerSetMode(mode) {
    stopInterval(); timer.running = false; timer.routine = null;
    timer.mode = mode; timer.total = MODE_MIN[mode] * 60; timer.remaining = timer.total;
    render({ keepScroll: true });
  }
  function applyRoutine(id) {
    if (!state.pro) { openPaywall(); return; }
    if (!ROUTINE_MIN[id]) return;
    stopInterval(); timer.running = false;
    timer.mode = 'focus'; timer.routine = id;
    timer.total = ROUTINE_MIN[id] * 60; timer.remaining = timer.total;
    render({ keepScroll: true });
    toast(t('focus.routineOn', { name: t('routine.' + id) }));
  }
  function timerToggle() {
    if (timer.running) {
      stopInterval(); timer.running = false; render({ keepScroll: true }); return;
    }
    if (timer.remaining <= 0) { timer.remaining = timer.total; }
    timer.running = true;
    timer.iv = setInterval(tick, 1000);
    render({ keepScroll: true });
  }
  function timerReset() {
    stopInterval(); timer.running = false; timer.remaining = timer.total;
    render({ keepScroll: true });
  }
  function tick() {
    timer.remaining = Math.max(0, timer.remaining - 1);
    var tt = document.getElementById('timerTime');
    if (tt) tt.textContent = fmtClock(timer.remaining);
    var fg = document.getElementById('timerFg');
    if (fg) {
      var C = 2 * Math.PI * 112;
      fg.style.strokeDasharray = C.toFixed(1);
      fg.style.strokeDashoffset = (C * (1 - timer.remaining / timer.total)).toFixed(1);
    }
    if (timer.remaining <= 0) timerFinished();
  }
  function chime() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      var ac = new AC();
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.value = 880;
      g.gain.setValueAtTime(0.0001, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.2, ac.currentTime + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.9);
      o.connect(g); g.connect(ac.destination);
      o.start(); o.stop(ac.currentTime + 1.0);
    } catch (e) {}
  }
  function timerFinished() {
    stopInterval(); timer.running = false; timer.routine = null;
    chime();
    rolloverCounters();
    if (timer.mode === 'focus') {
      var mins = Math.round(timer.total / 60);
      state.sessions.count += 1;
      state.sessions.minutes += mins;
      state.sessions.totalMinutes = (state.sessions.totalMinutes || 0) + mins;
      save();
      var task = state.items.filter(function (x) { return x.id === ui.timerTaskId; })[0];
      toast(t('focus.doneBody', { task: task ? titleOf(task) : t('focus.noTask') }));
      timer.mode = 'short'; timer.total = MODE_MIN.short * 60; timer.remaining = timer.total;
    } else {
      toast(t('focus.breakDone'));
      timer.mode = 'focus'; timer.total = MODE_MIN.focus * 60; timer.remaining = timer.total;
    }
    if (ui.tab === 'focus') render({ keepScroll: true });
  }

  /* ---------------- voice ---------------- */
  function toggleMic() {
    if (ui.recognition) { try { ui.recognition.stop(); } catch (e) {} return; }
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { toast(t('capture.micUnsupported')); return; }
    try {
      var rec = new SR();
      rec.lang = REC_LANG[I18N.lang] || 'en-US';
      rec.interimResults = true;
      rec.continuous = false;
      rec.onresult = function (ev) {
        var txt = '';
        for (var i = ev.resultIndex; i < ev.results.length; i++) txt += ev.results[i][0].transcript;
        ui.capText = txt;
        var ta = document.getElementById('capText');
        if (ta) ta.value = txt;
      };
      rec.onerror = function () { ui.listening = false; ui.recognition = null; toast(t('capture.micUnsupported')); if (ui.tab === 'capture') render({ keepScroll: true }); };
      rec.onend = function () { ui.recognition = null; if (ui.listening) { ui.listening = false; if (ui.tab === 'capture') render({ keepScroll: true }); } };
      ui.recognition = rec; ui.listening = true;
      rec.start();
      render({ keepScroll: true });
    } catch (e) {
      ui.recognition = null; ui.listening = false;
      toast(t('capture.micUnsupported'));
    }
  }

  /* ---------------- backup ---------------- */
  function doBackup() {
    if (!state.pro) { openPaywall(); return; }
    var payload = { app: APP.id, version: 1, exportedAt: new Date().toISOString(), state: { items: state.items, sessions: state.sessions, uses: state.uses, settings: state.settings } };
    try {
      var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      var url = URL.createObjectURL(blob);
      var d = new Date();
      function p(n) { return (n < 10 ? '0' : '') + n; }
      a.href = url; a.download = 'voiceflow-backup-' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      toast(t('c.backupDone'));
    } catch (e) { toast(t('c.importError')); }
  }
  function handleRestoreFile(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var data = JSON.parse(String(reader.result));
        var st = data && data.state ? data.state : data;
        if (!st || !Array.isArray(st.items)) throw new Error('bad');
        state.items = st.items.map(function (x) { return Object.assign({}, x); });
        if (st.sessions) state.sessions = st.sessions;
        if (st.settings) state.settings = Object.assign(state.settings, st.settings);
        rolloverCounters();
        save(); toast(t('c.imported')); render();
      } catch (e) { toast(t('c.importError')); }
    };
    reader.onerror = function () { toast(t('c.importError')); };
    reader.readAsText(file);
  }

  /* ---------------- week plan / export ---------------- */
  function buildWeekPlan() {
    var dates = weekDates();
    var days = dates.map(function (ds) {
      var list = sortByTime(state.items.filter(function (i) { return i.date === ds && !i.done; }));
      var cursor = 9 * 60, blocks = [];
      list.forEach(function (it) {
        var start;
        if (it.time) {
          var p = it.time.split(':');
          start = Math.min(23 * 60, (+p[0]) * 60 + (+p[1]));
          if (start < cursor) start = cursor;
        } else start = cursor;
        var dur = it.durationMin || 30;
        if (start + dur > 24 * 60) dur = Math.max(10, 24 * 60 - start);
        blocks.push({ id: it.id, start: start, end: start + dur, dur: dur, title: titleOf(it), priority: it.priority || 0, sample: !!it.sample });
        cursor = Math.min(23 * 60 + 30, start + dur + 10);
      });
      return { date: ds, blocks: blocks };
    });
    state.weekPlan = { generatedAt: Date.now(), days: days };
    save();
    toast(t('week.ready'));
    render({ keepScroll: true });
  }
  function doExportCsv() {
    if (!state.pro) { openPaywall(); return; }
    var dates = weekDates();
    var lines = ['date,time,duration_min,priority,title,done'];
    dates.forEach(function (ds) {
      sortByTime(state.items.filter(function (i) { return i.date === ds; })).forEach(function (it) {
        var title = String(titleOf(it)).replace(/"/g, '""').replace(/\n/g, ' ');
        lines.push([ds, it.time || '', it.durationMin || 30, it.priority || 0, '"' + title + '"', it.done ? 'yes' : 'no'].join(','));
      });
    });
    try {
      var blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
      var a = document.createElement('a');
      var url = URL.createObjectURL(blob);
      var d = new Date();
      function p(n) { return (n < 10 ? '0' : '') + n; }
      a.href = url; a.download = 'voiceflow-timetable-' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '.csv';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      toast(t('export.csvDone'));
    } catch (e) { toast(t('c.importError')); }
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
      '<span class="lr-txt"><span class="lr-t">' + esc(t('test.plan')) + ' <span class="badge prio">TEST</span></span>' +
        '<span class="lr-s">' + esc(t('test.planDesc')) + '</span></span>' +
      '<span class="seg-toggle" role="group" aria-label="' + esc(t('test.plan')) + '">' +
        '<button type="button" class="seg-btn' + (!state.pro ? ' on' : '') + '" data-act="setPlanFree" aria-pressed="' + (!state.pro ? 'true' : 'false') + '">Free</button>' +
        '<button type="button" class="seg-btn pro' + (state.pro ? ' on' : '') + '" data-act="setPlanPro" aria-pressed="' + (state.pro ? 'true' : 'false') + '">Pro</button>' +
      '</span></div>';
  }

  /* ---------------- paywall ---------------- */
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
          buyBtn.disabled = true;
          var old = buyBtn.textContent; buyBtn.textContent = t('pay.starting');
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

  /* ---------------- AI settings / guide / faq ---------------- */
  function openAiSheet() {
    var s = state.settings;
    var html = '<p class="sheet-lead">' + esc(t('ai.desc')) + '</p>' +
      (!state.pro ? '<div class="note test">✦ ' + esc(t('ai.proOnly')) + '</div>' : '') +
      '<div class="list-row" style="cursor:default;border-radius:16px;border:1px solid var(--glass-line);background:rgba(255,255,255,.04)">' +
        '<span class="lr-txt"><span class="lr-t">' + esc(t('ai.enable')) + '</span></span>' +
        '<button type="button" class="switch' + (s.apiEnabled ? ' on' : '') + '" role="switch" aria-checked="' + (s.apiEnabled ? 'true' : 'false') + '" id="aiEnable"><span></span></button>' +
      '</div>' +
      '<label class="field-label" for="aiEp">' + esc(t('ai.endpoint')) + '</label>' +
      '<input type="url" id="aiEp" value="' + esc(s.apiEndpoint) + '" placeholder="https://api.openai.com/v1/chat/completions">' +
      '<label class="field-label" for="aiModel">' + esc(t('ai.model')) + '</label>' +
      '<input type="text" id="aiModel" value="' + esc(s.apiModel) + '" placeholder="gpt-4o-mini">' +
      '<label class="field-label" for="aiKey">' + esc(t('ai.key')) + '</label>' +
      '<input type="password" id="aiKey" value="' + esc(s.apiKey) + '" placeholder="' + esc(t('ai.keyPh')) + '" autocomplete="off">' +
      '<p class="hint">' + esc(t('ai.hint')) + '</p>' +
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
     RENDER
     ============================================================ */
  function tlRow(it, opts) {
    opts = opts || {};
    var timeTxt = it.time || '--:--';
    return '<div class="tl-item">' +
      '<div class="tl-time">' + esc(timeTxt) + '</div>' +
      '<div class="tl-rail"><span class="tl-dot"></span><span class="tl-line"></span></div>' +
      '<div class="tl-card' + (it.done ? ' done' : '') + '">' +
        '<span class="tl-ico">' + categoryIcon(titleOf(it)) + '</span>' +
        '<div class="tl-main"><div class="tl-title">' + esc(titleOf(it)) + '</div>' +
          '<div class="tl-meta">' + esc(t('schedule.durShort', { m: it.durationMin })) + ' · ' + esc(prioLabel(it.priority)) + (it.sample ? ' · ' + esc(t('c.sample')) : '') + '</div></div>' +
        '<button type="button" class="icon-btn" data-act="toggleDone" data-id="' + it.id + '" aria-label="' + esc(t('c.done')) + '">' + (it.done ? '✅' : '⭕') + '</button>' +
        (opts.actions ? '<button type="button" class="icon-btn" data-act="editItem" data-id="' + it.id + '" aria-label="' + esc(t('c.edit')) + '">✎</button>' +
          '<button type="button" class="icon-btn danger" data-act="deleteItem" data-id="' + it.id + '" aria-label="' + esc(t('c.delete')) + '">🗑</button>' : '') +
      '</div>' +
    '</div>';
  }

  function viewToday() {
    var t3 = top3();
    var todays = todayItems();
    var doneCount = t3.filter(function (i) { return i.done; }).length;
    var total = 3;
    var C = 2 * Math.PI * 24;
    var frac = doneCount / total;
    var post = postponedItems();
    var hasSample = state.items.some(function (i) { return i.sample; });

    var topHTML = t3.length ? t3.map(function (it, idx) {
      var p = it.priority || (idx + 1);
      return '<div class="p-card p' + p + (it.done ? ' done' : '') + '">' +
        '<div class="p-num">' + p + '</div>' +
        '<div class="p-body"><div class="p-title">' + esc(titleOf(it)) + '</div>' +
          '<div class="p-meta"><span>🕘 ' + esc(it.time || t('schedule.untimed')) + '</span><span>⏱ ' + esc(t('schedule.durShort', { m: it.durationMin })) + '</span></div></div>' +
        '<button type="button" class="p-focus" data-act="focusItem" data-id="' + it.id + '" aria-label="' + esc(t('today.focusThis')) + '">▶</button>' +
        '<button type="button" class="p-check" data-act="toggleDone" data-id="' + it.id + '" aria-label="' + esc(t('c.done')) + '">✓</button>' +
      '</div>';
    }).join('') : '<div class="empty-card"><div class="empty-emoji">🎙️</div><div>' + esc(t('today.empty')) + '</div><div class="hint">' + esc(t('today.emptyHint')) + '</div>' +
        '<button type="button" class="btn primary" style="margin-top:14px" data-act="goTab" data-tab="capture">🎤 ' + esc(t('tab.capture')) + '</button></div>';

    var timelineHTML = todays.length ? sortByTime(todays).map(function (it) { return tlRow(it, {}); }).join('')
      : '<div class="empty-card"><div class="empty-emoji">🗓️</div><div>' + esc(t('schedule.empty')) + '</div></div>';

    return '<section class="view" id="view-today">' +
      '<h1 class="view-title">' + esc(t('today.title')) + '</h1>' +
      '<div class="date-line">📅 ' + esc(fmt.dateLong(Date.now())) + '</div>' +
      '<div class="glass progress-card">' +
        '<svg class="progress-ring" viewBox="0 0 60 60" aria-hidden="true"><defs><linearGradient id="pgrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#818CF8"/><stop offset="1" stop-color="#22D3EE"/></linearGradient></defs>' +
          '<circle class="pr-bg" cx="30" cy="30" r="24"/><circle class="pr-fg" cx="30" cy="30" r="24" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - frac)).toFixed(1) + '"/></svg>' +
        '<div class="progress-txt"><div class="progress-v">' + esc(t('today.progress', { done: doneCount, total: total })) + '</div>' +
          '<div class="progress-l">' + esc(t('today.top3')) + '</div></div>' +
        '<button type="button" class="btn primary sm progress-focus" data-act="goTab" data-tab="focus">⏱ ' + esc(t('tab.focus')) + '</button>' +
      '</div>' +
      (hasSample ? '<div class="banner sample"><span class="badge sample">' + esc(t('c.sample')) + '</span><span>' + esc(t('today.sampleNote')) + '</span>' +
        '<button type="button" class="chip" style="min-height:44px;padding:0 12px;font-size:12px" data-act="removeSample">' + esc(t('c.removeSample')) + '</button></div>' : '') +
      (post.length ? '<div class="banner postponed"><span>⏳ ' + esc(t('today.postponed', { n: post.length })) + '</span>' +
        '<button type="button" class="btn sm primary" data-act="replanPostponed">' + esc(t('today.replan')) + '</button></div>' : '') +
      '<div class="top3" style="margin-top:14px">' + topHTML + '</div>' +
      '<h2 class="sec-title">🕘 ' + esc(t('today.timeline')) + '</h2>' +
      timelineHTML +
    '</section>';
  }

  function viewCapture() {
    var used = usesToday();
    var tpls = ['1', '2', '3'].map(function (n) {
      return '<button type="button" class="tpl-chip" style="width:100%;justify-content:flex-start;display:flex" data-act="useTpl" data-i="' + n + '">' + esc(t('capture.tpl' + n)) + '</button>';
    }).join('');
    return '<section class="view" id="view-capture">' +
      '<h1 class="view-title">' + esc(t('capture.title')) + '</h1>' +
      '<p class="view-sub">' + esc(t('capture.subtitle')) + '</p>' +
      '<div class="mic-wrap">' +
        '<button type="button" class="mic-btn' + (ui.listening ? ' listening' : '') + '" data-act="mic" aria-label="' + esc(ui.listening ? t('capture.micListening') : t('capture.micIdle')) + '">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2.5" width="6" height="12" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0"/><path d="M12 18v3.5"/></svg></button>' +
        '<div class="mic-label">' + esc(ui.listening ? t('capture.micListening') : t('capture.micIdle')) + '</div>' +
        '<div class="mic-hint">' + esc(t('capture.micHint')) + '</div>' +
      '</div>' +
      '<div class="glass cap-card">' +
        '<div class="field-label" style="margin-top:0">' + esc(t('capture.orType')) + '</div>' +
        '<textarea id="capText" rows="4" maxlength="600" placeholder="' + esc(t('capture.placeholder')) + '">' + esc(ui.capText) + '</textarea>' +
        '<button type="button" class="btn primary big" data-act="organize">✨ ' + esc(t('capture.organize')) + '</button>' +
        '<div class="usage-row"><span>' + esc(state.pro ? t('capture.usedPro', { used: used }) : t('capture.used', { used: used, limit: FREE_ORGANIZE_LIMIT })) + '</span>' +
          '<span>' + (state.pro ? '✦ Pro' : '— ' + esc(t('c.freePlan'))) + '</span></div>' +
      '</div>' +
      '<h2 class="sec-title">⚡ ' + esc(t('capture.templates')) + '</h2>' +
      '<div style="display:flex;flex-direction:column;gap:8px">' + tpls + '</div>' +
      '<div class="note">' + esc(t('capture.localNote')) + '</div>' +
    '</section>';
  }

  function routineSectionHTML() {
    var cards = ROUTINE_IDS.map(function (id) {
      var on = timer.routine === id;
      return '<button type="button" class="routine-card' + (on ? ' on' : '') + (!state.pro ? ' locked' : '') + '" data-act="applyRoutine" data-id="' + id + '">' +
        '<span class="rc-top"><b>' + esc(t('routine.' + id)) + '</b>' + (state.pro ? (on ? '<span class="rc-on">●</span>' : '') : ' <span class="badge prio">🔒 Pro</span>') + '</span>' +
        '<span class="rc-min">' + ROUTINE_MIN[id] + ' min</span>' +
        '<span class="rc-d">' + esc(t('routine.' + id + 'd')) + '</span></button>';
    }).join('');
    return '<h2 class="sec-title">⚡ ' + esc(t('routine.title')) + (state.pro ? '' : ' <span class="badge prio">🔒 Pro</span>') + '</h2>' +
      '<div class="routine-grid">' + cards + '</div>';
  }

  function weekPlanHTML() {
    var head = '<h2 class="sec-title">🗓️ ' + esc(t('week.title')) + (state.pro ? '' : ' <span class="badge prio">🔒 Pro</span>') + '</h2>';
    if (!state.pro) {
      var fake = weekDates().map(function (ds, i) {
        var bars = [1, 2, 3].map(function (k) { return '<i style="width:' + (38 + ((i * 17 + k * 23) % 52)) + '%"></i>'; }).join('');
        return '<div class="wk-day"><span class="wk-dn">' + esc(fmt.weekdayShort(new Date(ds + 'T12:00:00').getTime())) + '</span><div class="wk-bars">' + bars + '</div></div>';
      }).join('');
      return head +
        '<div class="lock-wrap wk-lock">' +
          '<div class="lock-blur" aria-hidden="true"><div class="wk-grid">' + fake + '</div></div>' +
          '<div class="lock-overlay">' +
            '<div class="lock-ico big">🔒</div>' +
            '<div class="lock-t">' + esc(t('week.lockTitle')) + '</div>' +
            '<div class="lock-s">' + esc(t('week.lockBody')) + '</div>' +
            '<button type="button" class="btn primary" data-act="openPaywall">' + esc(t('c.upgrade')) + ' · ' + esc(priceText()) + esc(t('c.perMonth')) + '</button>' +
          '</div>' +
        '</div>';
    }
    var html = head + '<div class="glass wk-card">' +
      '<button type="button" class="btn primary big" data-act="genWeekPlan" style="margin-top:0">✨ ' + esc(t(state.weekPlan ? 'week.regen' : 'week.generate')) + '</button>';
    if (state.weekPlan && state.weekPlan.days) {
      html += '<div class="wk-list">' + state.weekPlan.days.map(function (d) {
        var ts = new Date(d.date + 'T12:00:00').getTime();
        var isToday = d.date === today();
        var blocks = d.blocks.length ? d.blocks.map(function (b) {
          return '<div class="wk-block' + (b.priority >= 1 && b.priority <= 3 ? ' p' : '') + '">' +
            '<span class="wk-time">' + fmtHM(b.start) + '–' + fmtHM(b.end) + '</span>' +
            '<span class="wk-title">' + esc(b.title) + '</span>' +
            '<span class="wk-dur">' + esc(t('schedule.durShort', { m: b.dur })) + '</span></div>';
        }).join('') : '<div class="wk-empty">' + esc(t('week.free')) + '</div>';
        return '<div class="wk-dayrow' + (isToday ? ' today' : '') + '">' +
          '<div class="wk-date"><b>' + esc(fmt.weekdayShort(ts)) + '</b><span>' + shortDate(d.date) + '</span></div>' +
          '<div class="wk-blocks">' + blocks + '</div></div>';
      }).join('') + '</div>';
    }
    html += '<p class="hint" style="margin:10px 4px 0">' + esc(t('week.hint')) + '</p></div>';
    return html;
  }

  function viewSchedule() {
    var todays = todayItems();
    var timed = sortByTime(todays).filter(function (i) { return !!i.time; });
    var untimed = sortByTime(todays).filter(function (i) { return !i.time; });
    var html = '';
    if (timed.length) html += timed.map(function (it) { return tlRow(it, { actions: true }); }).join('');
    if (untimed.length) {
      html += '<h2 class="sec-title">🕘 ' + esc(t('schedule.untimed')) + '</h2>' + untimed.map(function (it) { return tlRow(it, { actions: true }); }).join('');
    }
    if (!todays.length) html = '<div class="empty-card"><div class="empty-emoji">🗓️</div><div>' + esc(t('schedule.empty')) + '</div></div>';
    return '<section class="view" id="view-schedule">' +
      '<h1 class="view-title">' + esc(t('schedule.title')) + '</h1>' +
      '<p class="view-sub">📅 ' + esc(fmt.dateLong(Date.now())) + ' · ' + esc(t('schedule.subtitle')) + '</p>' +
      '<div class="chip-scroll" style="margin-bottom:8px">' +
        '<button type="button" class="chip active" data-act="addItem">＋ ' + esc(t('schedule.addItem')) + '</button>' +
        (postponedItems().length ? '<button type="button" class="chip" data-act="replanPostponed">⏳ ' + esc(t('today.replan')) + ' (' + postponedItems().length + ')</button>' : '') +
      '</div>' +
      html +
      weekPlanHTML() +
    '</section>';
  }

  function viewFocus() {
    var t3 = top3();
    var task = state.items.filter(function (x) { return x.id === ui.timerTaskId; })[0];
    var C = 2 * Math.PI * 112;
    var offset = C * (1 - timer.remaining / timer.total);
    var modes = [['focus', t('focus.modeFocus')], ['short', t('focus.modeShort')], ['long', t('focus.modeLong')]].map(function (m) {
      return '<button type="button" class="chip' + (timer.mode === m[0] ? ' active' : '') + '" data-act="timerMode" data-mode="' + m[0] + '">' + esc(m[1]) + '</button>';
    }).join('');
    var taskChips = '<button type="button" class="chip' + (!ui.timerTaskId ? ' active' : '') + '" data-act="pickTask" data-id="">' + esc(t('focus.noTask')) + '</button>' +
      t3.map(function (it) {
        return '<button type="button" class="chip' + (ui.timerTaskId === it.id ? ' active' : '') + '" data-act="pickTask" data-id="' + it.id + '">' + esc(titleOf(it)) + '</button>';
      }).join('');
    return '<section class="view" id="view-focus">' +
      '<h1 class="view-title">' + esc(t('focus.title')) + '</h1>' +
      '<p class="view-sub">' + esc(t('focus.subtitle')) + '</p>' +
      '<div class="glass timer-card">' +
        '<div class="chip-scroll" style="justify-content:center;margin-bottom:6px">' + modes + '</div>' +
        '<div class="timer-wrap">' +
          '<svg class="timer-svg" viewBox="0 0 260 260" aria-hidden="true"><defs><linearGradient id="tgrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#818CF8"/><stop offset=".55" stop-color="#A78BFA"/><stop offset="1" stop-color="#22D3EE"/></linearGradient></defs>' +
            '<circle class="timer-bg" cx="130" cy="130" r="112"/>' +
            '<circle id="timerFg" class="timer-fg" cx="130" cy="130" r="112" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + offset.toFixed(1) + '"/></svg>' +
          '<div class="timer-center"><div class="timer-time" id="timerTime">' + fmtClock(timer.remaining) + '</div>' +
            '<div class="timer-mode">' + esc(timer.routine ? t('routine.' + timer.routine) : (timer.mode === 'focus' ? t('focus.modeFocusFull') : (timer.mode === 'short' ? t('focus.modeShortFull') : t('focus.modeLongFull')))) + '</div>' +
            '<div class="timer-task">' + esc(task ? titleOf(task) : t('focus.noTask')) + '</div></div>' +
        '</div>' +
        '<div class="timer-controls">' +
          '<button type="button" class="btn primary" data-act="timerToggle">' + (timer.running ? '⏸ ' + esc(t('focus.pause')) : '▶ ' + esc(timer.remaining < timer.total ? t('focus.resume') : t('focus.start'))) + '</button>' +
          '<button type="button" class="btn ghost" data-act="timerReset">↺ ' + esc(t('focus.reset')) + '</button>' +
        '</div>' +
      '</div>' +
      '<h2 class="sec-title">🎯 ' + esc(t('focus.selectTask')) + '</h2>' +
      '<div class="chips">' + taskChips + '</div>' +
      routineSectionHTML() +
      '<div class="stat-row">' +
        '<div class="glass stat"><div class="stat-v">' + state.sessions.count + '</div><div class="stat-l">' + esc(t('focus.todayCount')) + '</div></div>' +
        '<div class="glass stat"><div class="stat-v">' + state.sessions.minutes + '<small style="font-size:12px;color:var(--muted)"> ' + esc(t('focus.minUnit')) + '</small></div><div class="stat-l">' + esc(t('focus.todayMinutes')) + '</div></div>' +
      '</div>' +
      '<div class="note">' + esc(t('focus.note')) + '</div>' +
    '</section>';
  }

  function viewMore() {
    var pro = state.pro;
    var test = !isProdBuild() && Billing.isTestMode();
    var s = state.settings;
    return '<section class="view" id="view-more">' +
      '<h1 class="view-title">' + esc(t('more.title')) + '</h1>' +
      '<div class="pro-card' + (pro ? ' is-pro' : '') + '">' +
        '<div class="pro-top"><span class="pro-badge">' + (pro ? '★' : '✦') + ' ' + esc(t('c.pro')) + '</span>' +
          (pro ? '<span class="pro-badge">' + esc(t('c.proActive')) + '</span>' : '') + '</div>' +
        '<div class="pro-title">' + esc(t('meta.proName')) + '</div>' +
        '<div class="pro-desc">' + esc(t(pro ? 'more.proCardDesc' : 'more.freeCardDesc')) + '</div>' +
        (pro ? '<div class="pro-actions"><button type="button" class="btn ghost" data-act="manageSub">' + esc(t('pay.manage')) + '</button></div>'
             : '<div class="pro-offer"><b>' + esc(t('pay.introBadge')) + '</b><span>' + esc(t('pay.introNote', { intro: introPriceText(), regular: priceText() })) + '</span></div>' +
               '<button type="button" class="btn primary" data-act="openPaywall">' + esc(t('c.upgrade')) + ' · ' + esc(priceText()) + esc(t('c.perMonth')) + '</button>') +
      '</div>' +
      compareTableHTML() +
      '<h2 class="sec-title">' + esc(t('c.settings')) + '</h2>' +
      '<div class="glass list-card">' +
        '<button type="button" class="list-row" data-act="openLang"><span class="lr-ico">🌐</span><span class="lr-txt"><span class="lr-t">' + esc(t('c.language')) + '</span></span><span class="lr-value">' + esc(t('lang.' + I18N.lang)) + '</span><span class="lr-chev">›</span></button>' +
        '<button type="button" class="list-row" data-act="openAi"><span class="lr-ico">🤖</span><span class="lr-txt"><span class="lr-t">' + esc(t('ai.title')) + '</span><span class="lr-s">' + esc(s.apiEnabled && s.apiKey ? t('ai.statusOn') : t('ai.statusOff')) + '</span></span>' + (pro ? '' : '<span class="badge prio">🔒 Pro</span>') + '<span class="lr-chev">›</span></button>' +
        '<button type="button" class="list-row" data-act="openGuide"><span class="lr-ico">📖</span><span class="lr-txt"><span class="lr-t">' + esc(t('c.guide')) + '</span></span><span class="lr-chev">›</span></button>' +
        '<button type="button" class="list-row" data-act="openFaq"><span class="lr-ico">💬</span><span class="lr-txt"><span class="lr-t">' + esc(t('c.faq')) + '</span></span><span class="lr-chev">›</span></button>' +
      '</div>' +
      '<h2 class="sec-title">' + esc(t('more.data')) + '</h2>' +
      '<div class="glass list-card">' +
        '<button type="button" class="list-row" data-act="exportCsv"><span class="lr-ico">📤</span><span class="lr-txt"><span class="lr-t">' + esc(t('export.csv')) + (pro ? '' : ' <span class="badge prio">🔒 Pro</span>') + '</span><span class="lr-s">' + esc(t('export.csvDesc')) + '</span></span><span class="lr-chev">›</span></button>' +
        '<button type="button" class="list-row" data-act="backup"><span class="lr-ico">⬇️</span><span class="lr-txt"><span class="lr-t">' + esc(t('c.backup')) + (pro ? '' : ' <span class="badge prio">🔒 Pro</span>') + '</span><span class="lr-s">' + esc(t('c.backupDesc')) + '</span></span><span class="lr-chev">›</span></button>' +
        '<button type="button" class="list-row" data-act="restorePick"><span class="lr-ico">⬆️</span><span class="lr-txt"><span class="lr-t">' + esc(t('c.restore')) + (pro ? '' : ' <span class="badge prio">🔒 Pro</span>') + '</span><span class="lr-s">' + esc(t('c.restoreDesc')) + '</span></span><span class="lr-chev">›</span></button>' +
        '<input type="file" id="restoreFile" accept="application/json,.json" hidden>' +
        '<button type="button" class="list-row" data-act="restoreSample"><span class="lr-ico">🔄</span><span class="lr-txt"><span class="lr-t">' + esc(t('c.restoreSample')) + '</span></span><span class="lr-chev">›</span></button>' +
        '<button type="button" class="list-row danger" data-act="clearAll"><span class="lr-ico">🗑️</span><span class="lr-txt"><span class="lr-t">' + esc(t('c.clearAll')) + '</span></span><span class="lr-chev">›</span></button>' +
      '</div>' +
      '<h2 class="sec-title">' + esc(t('more.billing')) + '</h2>' +
      '<div class="glass list-card">' +
        (isProdBuild() ? '' :
        testPlanRow() +
        '<div class="list-row" style="cursor:default">' +
          '<span class="lr-ico">🧪</span><span class="lr-txt"><span class="lr-t">' + esc(t('c.testMode')) + (test ? ' <span class="badge prio">' + esc(t('more.testBadge')) + '</span>' : '') + '</span><span class="lr-s">' + esc(t('c.testModeDesc')) + '</span></span>' +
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
    if (ui.tab === 'today') v = viewToday();
    else if (ui.tab === 'capture') v = viewCapture();
    else if (ui.tab === 'schedule') v = viewSchedule();
    else if (ui.tab === 'focus') v = viewFocus();
    else v = viewMore();
    main.innerHTML = v;
    document.querySelectorAll('.nav-item').forEach(function (b) {
      var on = b.getAttribute('data-tab') === ui.tab;
      b.classList.toggle('active', on);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    window.scrollTo(0, y);
  }
  function setTab(tab) { ui.tab = tab; render(); }

  /* ---------------- events ---------------- */
  function onClick(e) {
    var nav = e.target.closest('.nav-item');
    if (nav) { setTab(nav.getAttribute('data-tab')); return; }
    var btn = e.target.closest('[data-act]');
    if (!btn) return;
    var act = btn.getAttribute('data-act');
    switch (act) {
      case 'openLang': openLanguageSheet(); break;
      case 'goTab': setTab(btn.getAttribute('data-tab')); break;
      case 'toggleDone': toggleDone(btn.getAttribute('data-id')); break;
      case 'focusItem':
        ui.timerTaskId = btn.getAttribute('data-id');
        if (timer.mode !== 'focus') timerSetMode('focus');
        setTab('focus');
        break;
      case 'replanPostponed': replanPostponed(); break;
      case 'removeSample': removeSample(); break;
      case 'mic': toggleMic(); break;
      case 'organize': doOrganize(); break;
      case 'useTpl':
        ui.capText = t('capture.tpl' + btn.getAttribute('data-i'));
        render({ keepScroll: true });
        break;
      case 'addItem': openItemSheet(null, ''); break;
      case 'editItem': openItemSheet(btn.getAttribute('data-id')); break;
      case 'deleteItem': {
        var did = btn.getAttribute('data-id');
        confirmSheet({
          title: t('c.delete'), message: t('schedule.deleteConfirm'), danger: true,
          onConfirm: function () { state.items = state.items.filter(function (x) { return x.id !== did; }); save(); toast(t('c.deleted')); render(); }
        });
        break;
      }
      case 'timerMode': timerSetMode(btn.getAttribute('data-mode')); break;
      case 'applyRoutine': applyRoutine(btn.getAttribute('data-id')); break;
      case 'genWeekPlan': buildWeekPlan(); break;
      case 'exportCsv': doExportCsv(); break;
      case 'setPlanPro': setPro(true); toast(t('test.planOn')); break;
      case 'setPlanFree': setPro(false); toast(t('test.planOff')); break;
      case 'timerToggle': timerToggle(); break;
      case 'timerReset': timerReset(); break;
      case 'pickTask': ui.timerTaskId = btn.getAttribute('data-id') || null; render({ keepScroll: true }); break;
      case 'openPaywall': openPaywall(); break;
      case 'manageSub': openManageSub(); break;
      case 'openAi': openAiSheet(); break;
      case 'openGuide': openGuide(); break;
      case 'openFaq': openFaq(); break;
      case 'backup': doBackup(); break;
      case 'restorePick':
        if (!state.pro) { openPaywall(); break; }
        (function () { var f = document.getElementById('restoreFile'); if (f) f.click(); })();
        break;
      case 'restoreSample': restoreSample(); break;
      case 'clearAll': clearAll(); break;
      case 'toggleTest': Billing.setTestMode(!Billing.isTestMode()); render({ keepScroll: true }); break;
    }
  }
  function onInput(e) {
    var el = e.target;
    if (el.id === 'capText') ui.capText = el.value;
  }
  function onChange(e) {
    var el = e.target;
    if (el.id === 'restoreFile') { handleRestoreFile(el.files && el.files[0]); el.value = ''; }
  }

  function init() {
    load();
    document.addEventListener('click', onClick);
    document.addEventListener('input', onInput);
    document.addEventListener('change', onChange);
    I18N.listeners.push(function () {
      if (timer.running) { stopInterval(); timer.running = false; }
      if (ui.recognition) { try { ui.recognition.stop(); } catch (e) {} ui.recognition = null; ui.listening = false; }
      render({ keepScroll: true });
    });
    I18N.setLang(I18N.detect());
    render();
    registerSW();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
