/* ============================================================
   CareLog — app.js
   Baby & pet health log · one-page clinic summary report ·
   free / Pro gating · offline localStorage · JSON backup
   ============================================================ */
(function () {
  'use strict';

  /* build-mode switch: config.js / ?mode=production 에서는 테스트 UI를 숨깁니다 */
  function isProdBuild() { return String(window.JJUDRO_BUILD_MODE || '').toLowerCase() === 'production'; }

  var APP = window.APP_CONFIG;

  var TYPES = {
    symptom: { icon: '🩺', color: '#D95F43', bg: '#FFE7DC', chips: ['sym.fever', 'sym.cough', 'sym.runnynose', 'sym.vomit', 'sym.diarrhea', 'sym.rash', 'sym.lethargy', 'sym.appetite', 'sym.itch', 'sym.etc'] },
    temp: { icon: '🌡️', color: '#C07A12', bg: '#FFF1DA', chips: [] },
    meal: { icon: '🍚', color: '#178A72', bg: '#DDF5EE', chips: ['feed.good', 'feed.half', 'feed.refused', 'feed.snack', 'feed.water'] },
    poo: { icon: '💩', color: '#8A6A3B', bg: '#F3E8D8', chips: ['poo.normal', 'poo.soft', 'poo.hard', 'poo.mucus', 'poo.blood'] },
    med: { icon: '💊', color: '#5B6ED6', bg: '#E7EAFB', chips: ['med.fever', 'med.antibiotic', 'med.probiotic', 'med.antiparasitic', 'med.other'] },
    vaccine: { icon: '💉', color: '#B44E8F', bg: '#FBE3F2', chips: ['vac.flu', 'vac.distemper', 'vac.rabies', 'vac.hep', 'vac.pneumo', 'vac.other'] }
  };
  var TYPE_ORDER = ['symptom', 'temp', 'meal', 'poo', 'med', 'vaccine'];
  var SEVERITIES = ['mild', 'moderate', 'severe'];
  var TEMP_PRESETS = [36.5, 37.0, 37.5, 38.0, 38.5, 39.0];
  var FREE_HISTORY_DAYS = 7;

  var state = { profiles: [], records: [], activeProfileId: null, pro: false, seeded: false, reportRange: '7d' };
  var ui = { tab: 'home', form: null, timelineFilter: 'all' };

  /* ---------------- benefits (육아복지 혜택) state ---------------- */
  var BENEFITS = window.CARELOG_BENEFITS || null;
  var B_DEFAULT_COUNTRY = { ko: 'KR', ja: 'JP', de: 'DE', fr: 'FR' };
  var bState = { country: 'KR', region: 'all', age: 'all', favOnly: false, fav: [], onboarded: false, dismissed: false, kind: 'benefits', evRegion: 'all' };
  var EVENTS = window.CARELOG_EVENTS || null;
  function loadBenefits() {
    if (!BENEFITS) return;
    var savedCountry = store.get('benefitsCountry', null);
    var fallback = B_DEFAULT_COUNTRY[I18N.lang] || 'US';
    bState.country = (savedCountry && BENEFITS.data[savedCountry]) ? savedCountry : fallback;
    var r = store.get('benefitsRegion', 'all');
    bState.region = BENEFITS.krRegions.some(function (x) { return x.code === r; }) ? r : 'all';
    var a = store.get('benefitsAge', 'all');
    bState.age = (a === 'all' || BENEFITS.ages.indexOf(a) >= 0) ? a : 'all';
    bState.favOnly = store.get('benefitsFavOnly', false) === true;
    var f = store.get('benefitsFav', []);
    bState.fav = Array.isArray(f) ? f : [];
    bState.onboarded = store.get('benefitsOnboarded', false) === true;
    bState.dismissed = store.get('benefitsDismissed', false) === true;
    bState.kind = store.get('benefitsKind', 'benefits') === 'events' ? 'events' : 'benefits';
    var er = store.get('eventsRegion', 'all');
    bState.evRegion = (EVENTS && EVENTS.regions.some(function (x) { return x.code === er; })) ? er : 'all';
  }
  function saveBenefits() {
    store.set('benefitsCountry', bState.country);
    store.set('benefitsRegion', bState.region);
    store.set('benefitsAge', bState.age);
    store.set('benefitsFavOnly', bState.favOnly);
    store.set('benefitsFav', bState.fav);
    store.set('benefitsOnboarded', bState.onboarded);
    store.set('benefitsDismissed', bState.dismissed);
    store.set('benefitsKind', bState.kind);
    store.set('eventsRegion', bState.evRegion);
  }
  function bTxt(o) { return o ? (o[I18N.lang] || o.en || o.ko || '') : ''; }
  function bCountry(code) {
    if (!BENEFITS) return null;
    return BENEFITS.countries.filter(function (c) { return c.code === code; })[0] || BENEFITS.countries[0];
  }
  function bRegion(code) {
    if (!BENEFITS) return null;
    return BENEFITS.krRegions.filter(function (r) { return r.code === code; })[0] || BENEFITS.krRegions[0];
  }

  /* ---------------- state ---------------- */
  function load() {
    var s = store.get('state', null);
    if (s && Array.isArray(s.profiles) && Array.isArray(s.records)) {
      state.profiles = s.profiles;
      state.records = s.records;
      state.activeProfileId = s.activeProfileId || null;
      state.pro = !!s.pro;
      state.seeded = !!s.seeded;
      state.reportRange = s.reportRange || '7d';
      if (s.pro !== undefined) store.set('pro', !!s.pro);
    } else {
      seedSamples();
    }
    if (state.profiles.length && !state.profiles.some(function (p) { return p.id === state.activeProfileId; })) {
      state.activeProfileId = state.profiles[0].id;
    }
  }
  function save() {
    /* returns true only when BOTH writes really landed (storage full → false) */
    var okState = store.set('state', {
      profiles: state.profiles, records: state.records, activeProfileId: state.activeProfileId,
      pro: state.pro, seeded: state.seeded, reportRange: state.reportRange
    });
    var okPro = store.set('pro', !!state.pro);
    return okState && okPro;
  }
  function setPro(on) {
    state.pro = !!on;
    if (!state.pro && state.reportRange !== '7d') state.reportRange = '7d';
    save(); render();
  }
  function historyCutoff() { return state.pro ? 0 : startOfDay(Date.now()) - (FREE_HISTORY_DAYS - 1) * DAY; }

  function seedSamples() {
    var cid = 's_child', pid = 's_pet';
    var sp = [
      { id: cid, name: '@sample.childName', note: '@sample.childNote', type: 'child', sample: true },
      { id: pid, name: '@sample.petName', note: '@sample.petNote', type: 'pet', sample: true }
    ];
    sp.forEach(function (x) { if (!state.profiles.some(function (p) { return p.id === x.id; })) state.profiles.push(x); });

    function mk(profileId, type, ts, tags, value, memo, severity) {
      return { id: uid(), profileId: profileId, type: type, ts: ts, tags: tags || [], value: value === undefined ? null : value, memo: memo ? '@' + memo : '', severity: severity || null, photo: null, sample: true };
    }
    var recs = [
      mk(cid, 'temp', daysAgo(0, 7, 40), [], 37.1, 'sample.r_child_temp'),
      mk(cid, 'meal', daysAgo(0, 8, 5), ['feed.good'], null, 'sample.r_child_meal'),
      mk(cid, 'symptom', daysAgo(1, 19, 20), ['sym.fever', 'sym.cough'], null, 'sample.r_child_sym', 'moderate'),
      mk(cid, 'med', daysAgo(1, 20, 0), ['med.fever'], null, 'sample.r_child_med'),
      mk(cid, 'vaccine', daysAgo(3, 10, 30), ['vac.flu'], null, 'sample.r_child_vac'),
      mk(cid, 'poo', daysAgo(4, 15, 10), ['poo.soft'], null, 'sample.r_child_poo'),
      mk(cid, 'temp', daysAgo(4, 9, 0), [], 36.8, 'sample.r_child_temp'),
      mk(pid, 'meal', daysAgo(0, 7, 10), ['feed.good'], null, 'sample.r_pet_meal'),
      mk(pid, 'poo', daysAgo(0, 7, 30), ['poo.normal'], null, ''),
      mk(pid, 'symptom', daysAgo(1, 18, 0), ['sym.itch'], null, 'sample.r_pet_sym', 'mild'),
      mk(pid, 'med', daysAgo(1, 12, 0), ['med.antiparasitic'], null, 'sample.r_pet_med'),
      mk(pid, 'vaccine', daysAgo(5, 11, 0), ['vac.rabies'], null, 'sample.r_pet_vac'),
      mk(pid, 'temp', daysAgo(6, 9, 30), [], 38.3, 'sample.r_pet_temp'),
      mk(cid, 'vaccine', daysAgo(12, 10, 0), ['vac.hep'], null, 'sample.r_child_vac2'),
      mk(pid, 'symptom', daysAgo(15, 17, 30), ['sym.itch'], null, 'sample.r_pet_sym2', 'mild')
    ];
    state.records = state.records.filter(function (r) { return !r.sample; }).concat(recs);
    state.seeded = true;
    if (!state.activeProfileId || !state.profiles.some(function (p) { return p.id === state.activeProfileId; })) {
      state.activeProfileId = state.profiles[0].id;
    }
    save();
  }

  function ownProfiles() { return state.profiles.filter(function (p) { return !p.sample; }); }
  function activeProfile() {
    var p = state.profiles.filter(function (x) { return x.id === state.activeProfileId; })[0];
    return p || state.profiles[0] || null;
  }
  function profileName(p) { return loc(p.name); }
  function profileMeta(p) {
    var n = loc(p.note || '');
    return n || t(p.type === 'pet' ? 'profile.typePet' : 'profile.typeChild');
  }
  function profileEmoji(p) { return p.type === 'pet' ? '🐶' : '👶'; }

  function newForm(type) {
    return { editingId: null, profileId: state.activeProfileId, type: type || 'symptom', tags: [], severity: 'moderate', value: '', memo: '', photo: null, ts: Date.now() };
  }

  /* ---------------- helpers ---------------- */
  function dayHeader(ts) {
    var d = startOfDay(ts), today = startOfDay(Date.now());
    if (d === today) return t('c.today');
    if (d === today - DAY) return t('c.yesterday');
    return fmt.date(ts);
  }
  function recordValueText(r) {
    if (r.type === 'temp') return r.value != null && !isNaN(r.value) ? fmt.temp(Number(r.value)) : '';
    var parts = (r.tags || []).map(function (k) { return t(k); });
    if (r.type === 'symptom' && r.severity) parts.push(t('sev.' + r.severity));
    return parts.join(' · ');
  }
  /* Only a real base64 image data URL is allowed — nothing else can reach a src attribute. */
  function safePhoto(src) { return (typeof src === 'string' && /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(src)) ? src : ''; }

  /* ---------------- shared partials ---------------- */
  function profileStripSmall() {
    return state.profiles.map(function (pr) {
      var active = pr.id === activeProfile().id;
      return '<button class="profile-chip' + (active ? ' active' : '') + '" data-act="switchProfile" data-id="' + pr.id + '">' +
        '<span class="avatar ' + pr.type + '">' + profileEmoji(pr) + '</span>' +
        '<span class="pc-name">' + esc(profileName(pr)) + '</span>' +
        (pr.sample ? '<span class="dot-sample"></span>' : '') + '</button>';
    }).join('');
  }

  function recordCard(r, compact) {
    var T = TYPES[r.type] || TYPES.symptom;
    var val = recordValueText(r);
    var photo = safePhoto(r.photo);
    return '<article class="rec-card' + (r.sample ? ' is-sample' : '') + '">' +
      '<div class="rec-ico" style="background:' + T.bg + ';color:' + T.color + '">' + T.icon + '</div>' +
      '<div class="rec-main">' +
        '<div class="rec-top"><span class="rec-type" style="color:' + T.color + '">' + esc(t('type.' + r.type)) + '</span>' +
          (r.sample ? '<span class="badge sample">' + esc(t('c.sample')) + '</span>' : '') +
          '<span class="rec-time">' + (compact ? dayHeader(r.ts) + ' · ' : '') + fmt.time(r.ts) + '</span></div>' +
        (val ? '<div class="rec-val">' + esc(val) + '</div>' : '') +
        (r.memo ? '<div class="rec-memo">' + esc(loc(r.memo)) + '</div>' : '') +
        (photo ? '<img class="rec-photo" src="' + esc(photo) + '" alt="">' : '') +
      '</div>' +
      '<div class="rec-actions">' +
        '<button type="button" class="icon-btn sm" data-act="editRecord" data-id="' + r.id + '" aria-label="' + esc(t('c.edit')) + '">✎</button>' +
        '<button type="button" class="icon-btn sm danger" data-act="deleteRecord" data-id="' + r.id + '" aria-label="' + esc(t('c.delete')) + '">🗑</button>' +
      '</div>' +
    '</article>';
  }

  function viewNoProfiles() {
    return '<section class="view" id="view-' + ui.tab + '">' +
      '<div class="empty-card" style="margin-top:26px">' +
        '<div class="empty-emoji">👶🐶</div>' +
        '<div style="font-size:17px;font-weight:800;color:var(--ink)">' + esc(t('profile.none')) + '</div>' +
        '<p style="margin:6px 0 0">' + esc(t('profile.noneHint')) + '</p>' +
        '<button type="button" class="btn primary" data-act="openProfileSheet" data-id="">＋ ' + esc(t('profile.addCta')) + '</button>' +
      '</div></section>';
  }

  function disclaimerHTML() {
    return '<div class="med-disclaimer" role="note"><span aria-hidden="true">ⓘ</span> ' + esc(t('legal.disclaimer')) + '</div>';
  }

  /* ---------------- HOME ---------------- */
  function viewHome() {
    if (!state.profiles.length) return viewNoProfiles();
    var p = activeProfile();
    var cutoff = historyCutoff();
    var recs = state.records.filter(function (r) { return r.profileId === p.id && r.ts >= cutoff; }).sort(function (a, b) { return b.ts - a.ts; });
    var temps = recs.filter(function (r) { return r.type === 'temp' && r.value != null && !isNaN(r.value); });
    var days = {};
    recs.forEach(function (r) { days[startOfDay(r.ts)] = 1; });
    var hasSample = state.profiles.some(function (x) { return x.sample; }) || state.records.some(function (r) { return r.sample; });

    var profileChips = state.profiles.map(function (pr) {
      var active = pr.id === p.id;
      return '<button type="button" class="profile-chip' + (active ? ' active' : '') + '" data-act="switchProfile" data-id="' + pr.id + '">' +
        '<span class="avatar ' + pr.type + '">' + profileEmoji(pr) + '</span>' +
        '<span class="pc-name">' + esc(profileName(pr)) + '</span>' +
        (pr.sample ? '<span class="dot-sample"></span>' : '') + '</button>';
    }).join('') +
    '<button type="button" class="profile-chip add" data-act="openProfileSheet" data-id=""><span class="avatar add">＋</span><span class="pc-name">' + esc(t('profile.addCta')) + (!state.pro && ownProfiles().length >= 1 ? ' 🔒' : '') + '</span></button>';

    var quick = TYPE_ORDER.map(function (tp) {
      var T = TYPES[tp];
      return '<button type="button" class="quick-btn" data-act="quickType" data-type="' + tp + '" style="--qc:' + T.color + ';--qbg:' + T.bg + '">' +
        '<span class="quick-ico">' + T.icon + '</span><span>' + esc(t('type.' + tp)) + '</span></button>';
    }).join('');

    var recent = recs.slice(0, 3).map(function (r) { return recordCard(r, true); }).join('');

    return '<section class="view" id="view-home">' +
      '<div class="profile-strip" aria-label="' + esc(t('home.profileSelect')) + '">' + profileChips + '</div>' +
      (hasSample ? '<div class="sample-banner"><span class="badge sample">' + esc(t('c.sample')) + '</span><span style="flex:1">' + esc(t('home.sampleNote')) + '</span>' +
        '<button type="button" class="chip" style="min-height:44px;padding:0 12px;font-size:12px" data-act="removeSample">' + esc(t('c.removeSample')) + '</button></div>' : '') +
      benefitsBannerHTML() +
      '<div class="hero-card">' +
        '<div class="hero-top">' +
          '<div class="hero-avatar ' + p.type + '">' + profileEmoji(p) + '</div>' +
          '<div class="hero-info"><div class="hero-greet">' + esc(t('home.todayFor', { name: profileName(p) })) + '</div>' +
            '<div class="hero-meta">' + esc(profileMeta(p)) + '</div></div>' +
          '<button type="button" class="icon-btn" data-act="openProfileSheet" data-id="' + p.id + '" aria-label="' + esc(t('profile.edit')) + '">✎</button>' +
        '</div>' +
        '<div class="stat-row">' +
          '<div class="stat"><div class="stat-v">' + (temps.length ? fmt.temp(Number(temps[0].value)) : '—') + '</div><div class="stat-l">' + esc(t('home.latestTemp')) + '</div></div>' +
          '<div class="stat"><div class="stat-v">' + Object.keys(days).length + '<small>' + esc(t('home.unitDays')) + '</small></div><div class="stat-l">' + esc(t('home.daysTracked')) + '</div></div>' +
          '<div class="stat"><div class="stat-v">' + recs.length + '<small>' + esc(t('home.unitCount')) + '</small></div><div class="stat-l">' + esc(t('home.recordCount')) + '</div></div>' +
        '</div>' +
      '</div>' +
      '<h2 class="sec-title">' + esc(t('home.quickRecord')) + '</h2>' +
      '<div class="quick-grid">' + quick + '</div>' +
      '<div class="sec-head"><h2 class="sec-title">' + esc(t('home.recent')) + '</h2>' +
        '<button type="button" class="link-btn" data-act="goTab" data-tab="timeline">' + esc(t('home.viewAll')) + ' →</button></div>' +
      (recs.length ? '<div class="rec-list">' + recent + '</div>' : '<div class="empty-card"><div class="empty-emoji">🍃</div><p>' + esc(t('home.noRecords')) + '</p></div>') +
      disclaimerHTML() +
    '</section>';
  }

  /* ---------------- RECORD FORM ---------------- */
  function viewRecord() {
    if (!state.profiles.length) return viewNoProfiles();
    if (!ui.form) ui.form = newForm('symptom');
    var f = ui.form;
    var p = state.profiles.filter(function (x) { return x.id === f.profileId; })[0] || activeProfile();
    f.profileId = p.id;
    var T = TYPES[f.type];

    var profChips = state.profiles.map(function (pr) {
      var active = pr.id === p.id;
      return '<button type="button" class="profile-chip' + (active ? ' active' : '') + '" data-act="formProfile" data-id="' + pr.id + '">' +
        '<span class="avatar ' + pr.type + '">' + profileEmoji(pr) + '</span><span class="pc-name">' + esc(profileName(pr)) + '</span></button>';
    }).join('');

    var typeChips = TYPE_ORDER.map(function (tp) {
      var TT = TYPES[tp];
      return '<button type="button" class="type-chip' + (f.type === tp ? ' active' : '') + '" data-act="setType" data-type="' + tp + '" style="--tc:' + TT.color + ';--tbg:' + TT.bg + '">' +
        '<span>' + TT.icon + '</span>' + esc(t('type.' + tp)) + '</button>';
    }).join('');

    var body = '';
    if (f.type === 'symptom') {
      body += '<div class="field-label">' + esc(t('record.pick')) + '</div><div class="chips">' +
        T.chips.map(function (k) {
          return '<button type="button" class="chip' + (f.tags.indexOf(k) >= 0 ? ' active' : '') + '" data-act="toggleTag" data-key="' + k + '">' + esc(t(k)) + '</button>';
        }).join('') + '</div>' +
        '<div class="field-label">' + esc(t('record.severity')) + '</div><div class="chips">' +
        SEVERITIES.map(function (s) {
          return '<button type="button" class="chip sev' + (f.severity === s ? ' active' : '') + '" data-act="setSev" data-key="' + s + '">' + esc(t('sev.' + s)) + '</button>';
        }).join('') + '</div>';
    } else if (f.type === 'temp') {
      body += '<div class="field-label">' + esc(t('record.temp')) + '</div>' +
        '<div class="temp-row"><input id="fTemp" class="temp-input" type="number" inputmode="decimal" step="0.1" min="30" max="45" placeholder="' + esc(t('record.tempPh')) + '" value="' + esc(f.value) + '"><span class="temp-unit">°C</span></div>' +
        '<div class="chips">' + TEMP_PRESETS.map(function (v) {
          var on = String(v) === String(f.value);
          return '<button type="button" class="chip temp-chip' + (on ? ' active' : '') + '" data-act="setTemp" data-v="' + v + '">' + fmt.temp(v) + '</button>';
        }).join('') + '</div><p class="hint">' + esc(t('record.tempHint')) + '</p>';
    } else {
      body += '<div class="field-label">' + esc(t('record.pick')) + '</div><div class="chips">' +
        T.chips.map(function (k) {
          return '<button type="button" class="chip' + (f.tags.indexOf(k) >= 0 ? ' active' : '') + '" data-act="toggleTag" data-key="' + k + '">' + esc(t(k)) + '</button>';
        }).join('') + '</div>';
    }

    var photo = safePhoto(f.photo);
    return '<section class="view" id="view-record">' +
      '<h1 class="view-title">' + esc(t(f.editingId ? 'record.editTitle' : 'record.title')) + '</h1>' +
      '<div class="card">' +
        '<div class="field-label" style="margin-top:2px">' + esc(t('record.forWhom')) + '</div>' +
        '<div class="profile-strip small">' + profChips + '</div>' +
        '<div class="field-label">' + esc(t('record.kind')) + '</div>' +
        '<div class="type-grid">' + typeChips + '</div>' +
        body +
        '<div class="field-label">' + esc(t('record.time')) + '</div>' +
        '<div class="when-row"><input id="fWhen" type="datetime-local" value="' + toLocalInput(f.ts) + '">' +
          '<button type="button" class="chip" data-act="setNow">🕐 ' + esc(t('record.now')) + '</button></div>' +
        '<div class="field-label">' + esc(t('record.memo')) + ' <span class="opt">(' + esc(t('c.optional')) + ')</span></div>' +
        '<textarea id="fMemo" rows="2" maxlength="200" placeholder="' + esc(t('record.memoPh')) + '">' + esc(f.memo ? loc(f.memo) : '') + '</textarea>' +
        '<div class="field-label">' + esc(t('record.photo')) + ' <span class="opt">(' + esc(t('c.optional')) + ')</span></div>' +
        (photo
          ? '<div class="photo-preview"><img src="' + esc(photo) + '" alt=""><button type="button" class="btn ghost sm" data-act="removePhoto">' + esc(t('record.photoRemove')) + '</button></div>'
          : '<label class="photo-drop"><input id="fPhoto" type="file" accept="image/*" hidden><span>📷 ' + esc(t('record.photoAdd')) + '</span></label><p class="hint">' + esc(t('record.photoHint')) + '</p>') +
        '<div class="save-dock"><button type="button" class="btn primary big" data-act="saveRecord">' + esc(t(f.editingId ? 'record.update' : 'record.save')) + '</button></div>' +
      '</div>' +
    '</section>';
  }

  /* ---------------- TIMELINE ---------------- */
  function viewTimeline() {
    if (!state.profiles.length) return viewNoProfiles();
    var p = activeProfile();
    var filter = ui.timelineFilter;
    var cutoff = historyCutoff();
    var allRecs = state.records.filter(function (r) {
      return r.profileId === p.id && (filter === 'all' || r.type === filter);
    }).sort(function (a, b) { return b.ts - a.ts; });
    var recs = allRecs.filter(function (r) { return r.ts >= cutoff; });
    var lockedCount = allRecs.length - recs.length;

    var chips = '<button type="button" class="chip filter' + (filter === 'all' ? ' active' : '') + '" data-act="setFilter" data-key="all">' + esc(t('timeline.all')) + '</button>' +
      TYPE_ORDER.map(function (tp) {
        return '<button type="button" class="chip filter' + (filter === tp ? ' active' : '') + '" data-act="setFilter" data-key="' + tp + '">' + TYPES[tp].icon + ' ' + esc(t('type.' + tp)) + '</button>';
      }).join('');

    var list = '';
    var lastDay = null;
    recs.forEach(function (r) {
      var d = startOfDay(r.ts);
      if (d !== lastDay) { list += '<div class="day-sep"><span>' + esc(dayHeader(r.ts)) + '</span></div>'; lastDay = d; }
      list += recordCard(r, false);
    });

    return '<section class="view" id="view-timeline">' +
      '<h1 class="view-title">' + esc(t('timeline.title')) + ' <span class="count-pill">' + esc(t('c.count', { n: recs.length })) + '</span></h1>' +
      (!state.pro ? '<div class="plan-pill">✦ ' + esc(t('c.freePlan')) + ' · ' + esc(t('timeline.freeWindow')) + '</div>' : '') +
      '<div class="profile-strip small">' + profileStripSmall() + '</div>' +
      '<div class="chip-scroll">' + chips + '</div>' +
      (recs.length ? list : '<div class="empty-card"><div class="empty-emoji">🗂️</div><p>' + esc(t('timeline.empty')) + '</p></div>') +
      (state.pro ? '' :
        '<div class="lock-panel" id="timelineLock">' +
          '<div class="lock-ico">🔒</div>' +
          '<div class="lock-main"><div class="lock-t">' + esc(t('timeline.lockTitle')) + ' <span class="badge pro">Pro</span></div>' +
            '<div class="lock-s">' + esc(t(lockedCount > 0 ? 'timeline.lockBody' : 'timeline.lockBody0', { n: lockedCount })) + '</div></div>' +
          '<button type="button" class="btn primary sm" data-act="openPaywall">' + esc(t('c.upgrade')) + '</button>' +
        '</div>') +
    '</section>';
  }

  /* ---------------- REPORT ---------------- */
  function reportData(range) {
    var p = activeProfile();
    if (!p) return null;
    var now = Date.now();
    var from;
    if (range === '7d') from = startOfDay(now) - 6 * DAY;
    else if (range === '30d') from = startOfDay(now) - 29 * DAY;
    else from = 0;
    var recs = state.records.filter(function (r) { return r.profileId === p.id && r.ts >= from; }).sort(function (a, b) { return b.ts - a.ts; });
    var temps = recs.filter(function (r) { return r.type === 'temp' && r.value != null && !isNaN(r.value); })
      .map(function (r) { return { ts: r.ts, value: Number(r.value) }; })
      .sort(function (a, b) { return a.ts - b.ts; });
    var map = {};
    var symRecs = recs.filter(function (r) { return r.type === 'symptom'; });
    symRecs.forEach(function (r) { (r.tags || []).forEach(function (k) { map[k] = (map[k] || 0) + 1; }); });
    var syms = Object.keys(map).map(function (k) { return { k: k, n: map[k] }; }).sort(function (a, b) { return b.n - a.n; });
    var meds = recs.filter(function (r) { return r.type === 'med'; }).slice(0, 4);
    var vacs = recs.filter(function (r) { return r.type === 'vaccine'; }).slice(0, 4);
    var daySet = {};
    recs.forEach(function (r) { daySet[startOfDay(r.ts)] = 1; });
    var tMin = null, tMax = null, tAvg = null;
    if (temps.length) {
      var vals = temps.map(function (x) { return x.value; });
      tMin = Math.min.apply(null, vals); tMax = Math.max.apply(null, vals);
      tAvg = vals.reduce(function (a, b) { return a + b; }, 0) / vals.length;
    }
    return { profile: p, range: range, from: from, to: now, recs: recs, temps: temps, syms: syms, meds: meds, vacs: vacs, days: Object.keys(daySet).length, tMin: tMin, tMax: tMax, tAvg: tAvg };
  }

  function periodText(d) {
    if (d.range === 'all') return '~ ' + fmt.dateShort(d.to);
    return fmt.dateShort(d.from) + ' – ' + fmt.dateShort(d.to);
  }

  function tempChart(temps) {
    if (!temps.length) return '<p class="muted">' + esc(t('report.noTemp')) + '</p>';
    if (temps.length === 1) {
      return '<div class="temp-single">🌡️ ' + esc(fmt.temp(temps[0].value)) + '<span>' + esc(fmt.monthDay(temps[0].ts)) + '</span></div>';
    }
    var W = 320, H = 96, padX = 14, padY = 14;
    var vals = temps.map(function (x) { return x.value; });
    var min = Math.min.apply(null, vals), max = Math.max.apply(null, vals);
    if (max - min < 0.6) { var mid = (max + min) / 2; min = mid - 0.4; max = mid + 0.4; }
    var n = temps.length;
    var pts = temps.map(function (tr, i) {
      var x = padX + (W - 2 * padX) * (i / (n - 1));
      var y = padY + (H - 2 * padY) * (1 - (tr.value - min) / (max - min));
      return [x, y];
    });
    var poly = pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
    var area = 'M' + pts[0][0].toFixed(1) + ',' + (H - padY) + ' L' + pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' L') + ' L' + pts[n - 1][0].toFixed(1) + ',' + (H - padY) + ' Z';
    var dots = pts.map(function (p) { return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3.6" fill="#fff" stroke="#FF8E72" stroke-width="2.6"/>'; }).join('');
    return '<svg class="temp-chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(t('report.tempTrend')) + '">' +
      '<defs><linearGradient id="tgrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF8E72" stop-opacity=".35"/><stop offset="1" stop-color="#FF8E72" stop-opacity="0"/></linearGradient></defs>' +
      '<path d="' + area + '" fill="url(#tgrad)"/>' +
      '<polyline points="' + poly + '" fill="none" stroke="#FF8E72" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' + dots + '</svg>';
  }

  function reportCardHTML(d) {
    if (!d) return '';
    var p = d.profile;
    var maxSym = d.syms.length ? d.syms[0].n : 1;
    var symHTML = d.syms.length
      ? d.syms.slice(0, 5).map(function (s) {
          return '<div class="sym-row"><span class="sym-name">' + esc(t(s.k)) + '</span>' +
            '<div class="sym-bar"><i style="width:' + Math.max(12, Math.round(s.n / maxSym * 100)) + '%"></i></div>' +
            '<span class="sym-n">' + esc(t('report.symptomItem', { name: '', n: s.n }).trim()) + '</span></div>';
        }).join('')
      : '<p class="muted">' + esc(t('report.noSymptoms')) + '</p>';

    var tempHTML = d.temps.length
      ? tempChart(d.temps) + '<div class="temp-meta">' + esc(t('report.tempMinMax', { min: fmt.temp(d.tMin), max: fmt.temp(d.tMax), avg: fmt.temp(d.tAvg) })) + '</div>'
      : '<p class="muted">' + esc(t('report.noTemp')) + '</p>';

    function li(r) {
      return '<div class="rc-li"><span class="rc-li-date">' + esc(fmt.monthDay(r.ts)) + '</span>' +
        '<span class="rc-li-body"><b>' + esc(recordValueText(r)) + '</b>' + (r.memo ? ' <span class="rc-li-memo">— ' + esc(loc(r.memo)) + '</span>' : '') + '</span></div>';
    }
    var medHTML = d.meds.length ? d.meds.map(li).join('') : '<p class="muted">' + esc(t('report.noMeds')) + '</p>';
    var vacHTML = d.vacs.length ? d.vacs.map(li).join('') : '<p class="muted">' + esc(t('report.noVaccines')) + '</p>';
    var recentHTML = d.recs.slice(0, 6).map(function (r) {
      return '<div class="rc-li"><span class="rc-li-date">' + esc(fmt.monthDay(r.ts) + ' ' + fmt.time(r.ts)) + '</span>' +
        '<span class="rc-li-body"><b>' + esc(t('type.' + r.type)) + '</b> · ' + esc(recordValueText(r)) + (r.memo ? ' <span class="rc-li-memo">— ' + esc(loc(r.memo)) + '</span>' : '') + '</span></div>';
    }).join('');

    return '<div class="report-card" id="reportCard">' +
      '<div class="rc-head"><div class="rc-logo">CL</div><div><div class="rc-title">' + esc(t('report.cardTitle')) + '</div>' +
        '<div class="rc-sub">CareLog · ' + esc(t('report.generated')) + ' ' + esc(fmt.dateShort(d.to)) + '</div></div></div>' +
      '<div class="rc-for"><span class="avatar ' + p.type + '">' + profileEmoji(p) + '</span>' +
        '<div><div class="rc-for-name">' + esc(profileName(p)) + '</div><div class="rc-for-meta">' + esc(profileMeta(p)) + '</div></div>' +
        '<div class="rc-period">' + esc(t('report.period')) + '<br>' + esc(periodText(d)) + '</div></div>' +
      (d.recs.length === 0 ? '<p class="muted" style="text-align:center;padding:20px 0">' + esc(t('report.none')) + '</p>' : '') +
      '<div class="rc-sec"><h3 class="rc-sec-h">📋 ' + esc(t('report.summary')) + '</h3>' +
        '<div class="rc-kpis">' +
          '<div class="rc-kpi"><div class="rc-kpi-v">' + esc(t('report.recordsUnit', { n: d.recs.length })) + '</div><div class="rc-kpi-l">' + esc(t('report.totalRecords')) + '</div></div>' +
          '<div class="rc-kpi"><div class="rc-kpi-v">' + esc(t('report.daysUnit', { n: d.days })) + '</div><div class="rc-kpi-l">' + esc(t('report.daysRecorded')) + '</div></div>' +
        '</div></div>' +
      '<div class="rc-sec"><h3 class="rc-sec-h">🩺 ' + esc(t('report.topSymptoms')) + '</h3>' + symHTML + '</div>' +
      '<div class="rc-sec"><h3 class="rc-sec-h">🌡️ ' + esc(t('report.tempTrend')) + '</h3>' + tempHTML + '</div>' +
      '<div class="rc-sec"><h3 class="rc-sec-h">💊 ' + esc(t('report.meds')) + '</h3>' + medHTML + '</div>' +
      '<div class="rc-sec"><h3 class="rc-sec-h">💉 ' + esc(t('report.vaccines')) + '</h3>' + vacHTML + '</div>' +
      (d.recs.length ? '<div class="rc-sec"><h3 class="rc-sec-h">🕘 ' + esc(t('report.recent')) + '</h3>' + recentHTML + '</div>' : '') +
      '<div class="rc-foot">' + esc(t('report.disclaimer')) + '</div>' +
    '</div>';
  }

  function buildReportText(d) {
    if (!d) return '';
    var L = [];
    L.push('[' + t('report.cardTitle') + ' · CareLog]');
    L.push(t('report.forProfile') + ': ' + profileName(d.profile) + ' (' + profileMeta(d.profile) + ')');
    L.push(t('report.period') + ': ' + periodText(d));
    L.push(t('report.generated') + ': ' + fmt.dateShort(d.to));
    L.push('');
    L.push('■ ' + t('report.summary'));
    L.push('- ' + t('report.totalRecords') + ': ' + t('report.recordsUnit', { n: d.recs.length }) + ' · ' + t('report.daysRecorded') + ': ' + t('report.daysUnit', { n: d.days }));
    if (d.syms.length) L.push('- ' + t('report.topSymptoms') + ': ' + d.syms.slice(0, 5).map(function (s) { return t(s.k) + ' ' + t('report.times', { n: s.n }); }).join(', '));
    if (d.temps.length) L.push('- ' + t('report.tempTrend') + ': ' + t('report.tempMinMax', { min: fmt.temp(d.tMin), max: fmt.temp(d.tMax), avg: fmt.temp(d.tAvg) }));
    if (d.meds.length) {
      L.push('');
      L.push('■ ' + t('report.meds'));
      d.meds.forEach(function (r) { L.push('- ' + fmt.monthDay(r.ts) + ' ' + recordValueText(r) + (r.memo ? ' — ' + loc(r.memo) : '')); });
    }
    if (d.vacs.length) {
      L.push('');
      L.push('■ ' + t('report.vaccines'));
      d.vacs.forEach(function (r) { L.push('- ' + fmt.monthDay(r.ts) + ' ' + recordValueText(r) + (r.memo ? ' — ' + loc(r.memo) : '')); });
    }
    L.push('');
    L.push('■ ' + t('report.recent'));
    d.recs.slice(0, 6).forEach(function (r) {
      L.push('- ' + fmt.monthDay(r.ts) + ' ' + fmt.time(r.ts) + ' [' + t('type.' + r.type) + '] ' + recordValueText(r) + (r.memo ? ' — ' + loc(r.memo) : ''));
    });
    L.push('');
    L.push(t('report.disclaimer'));
    return L.join('\n');
  }

  function viewReport() {
    if (!state.profiles.length) return viewNoProfiles();
    var range = state.reportRange;
    if (range !== '7d' && !state.pro) range = state.reportRange = '7d';
    var d = reportData(range);
    var ranges = [
      { k: '7d', label: t('report.range7'), lock: false },
      { k: '30d', label: t('report.range30'), lock: !state.pro },
      { k: 'all', label: t('report.rangeAll'), lock: !state.pro }
    ].map(function (r) {
      return '<button type="button" class="chip' + (range === r.k ? ' active' : '') + '" data-act="setRange" data-key="' + r.k + '">' + esc(r.label) + (r.lock ? ' 🔒' : '') + '</button>';
    }).join('');

    if (!state.pro) {
      return '<section class="view" id="view-report">' +
        '<h1 class="view-title">' + esc(t('report.title')) + '</h1>' +
        '<p class="report-sub">' + esc(t('report.subtitle')) + '</p>' +
        '<div class="profile-strip small">' + profileStripSmall() + '</div>' +
        '<div class="chip-scroll">' + ranges + '</div>' +
        '<div class="lock-wrap report-lock">' +
          '<div class="lock-blur" aria-hidden="true">' + reportCardHTML(d) + '</div>' +
          '<div class="lock-overlay">' +
            '<div class="lock-ico big">🔒</div>' +
            '<div class="lock-t">' + esc(t('report.lockTitle')) + ' <span class="badge pro">Pro</span></div>' +
            '<div class="lock-s">' + esc(t('report.lockBody')) + '</div>' +
            '<button type="button" class="btn primary" data-act="openPaywall">' + esc(t('c.upgrade')) + ' · ' + esc(priceText()) + esc(t('c.perMonth')) + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="btn-row">' +
          '<button type="button" class="btn ghost" data-act="print">🖨️ ' + esc(t('report.print')) + ' 🔒</button>' +
          '<button type="button" class="btn ghost" data-act="share">📤 ' + esc(t('report.share')) + ' 🔒</button>' +
        '</div>' +
        '<button type="button" class="btn ghost wide" style="margin-top:8px" data-act="shareText">📋 ' + esc(t('report.shareText')) + ' 🔒</button>' +
        disclaimerHTML() +
      '</section>';
    }

    return '<section class="view" id="view-report">' +
      '<h1 class="view-title">' + esc(t('report.title')) + '</h1>' +
      '<p class="report-sub">' + esc(t('report.subtitle')) + '</p>' +
      '<div class="profile-strip small">' + profileStripSmall() + '</div>' +
      '<div class="chip-scroll">' + ranges + '</div>' +
      reportCardHTML(d) +
      '<div class="btn-row">' +
        '<button type="button" class="btn primary" data-act="print">🖨️ ' + esc(t('report.print')) + '</button>' +
        '<button type="button" class="btn ghost" data-act="shareText">📋 ' + esc(t('report.shareText')) + '</button>' +
      '</div>' +
      '<button type="button" class="btn ghost wide" style="margin-top:8px" data-act="share">📤 ' + esc(t('report.share')) + '</button>' +
      disclaimerHTML() +
    '</section>';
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

  /* ---------------- MORE ---------------- */
  function listRow(act, icon, title, sub, extra, locked) {
    return '<button type="button" class="list-row' + (extra === 'danger' ? ' danger' : '') + '" data-act="' + act + '">' +
      '<span class="lr-ico">' + icon + '</span>' +
      '<span class="lr-txt"><span class="lr-t">' + esc(title) + (locked ? ' <span class="badge pro">🔒 Pro</span>' : '') + '</span>' + (sub ? '<span class="lr-s">' + esc(sub) + '</span>' : '') + '</span>' +
      '<span class="lr-chev">›</span></button>';
  }

  function viewMore() {
    var pro = state.pro;
    var test = !isProdBuild() && Billing.isTestMode();
    return '<section class="view" id="view-more">' +
      '<h1 class="view-title">' + esc(t('more.title')) + '</h1>' +
      '<div class="pro-card' + (pro ? ' is-pro' : '') + '">' +
        '<div class="pro-top"><span class="pro-badge">' + (pro ? '★' : '✦') + ' ' + esc(t('c.pro')) + '</span>' +
          (pro ? '<span class="pro-on">' + esc(t('c.proActive')) + '</span>' : '') + '</div>' +
        '<div class="pro-title">' + esc(t('meta.proName')) + '</div>' +
        '<div class="pro-desc">' + esc(t(pro ? 'more.proCardDesc' : 'more.freeCardDesc')) + '</div>' +
        (pro
          ? '<div class="pro-actions"><button type="button" class="btn ghost sm" data-act="manageSub">' + esc(t('pay.manage')) + '</button></div>'
          : '<div class="pro-offer"><b>' + esc(t('pay.introBadge')) + '</b><span>' + esc(t('pay.introNote', { intro: introPriceText(), regular: priceText() })) + '</span></div>' +
            '<button type="button" class="btn primary" data-act="openPaywall">' + esc(t('c.upgrade')) + ' · ' + esc(priceText()) + esc(t('c.perMonth')) + '</button>') +
      '</div>' +
      compareTableHTML() +
      '<h2 class="sec-title">' + esc(t('c.settings')) + '</h2>' +
      '<div class="list-card">' +
        '<button type="button" class="list-row" data-act="openLang"><span class="lr-ico">🌐</span><span class="lr-txt"><span class="lr-t">' + esc(t('c.language')) + '</span></span><span class="lr-value">' + esc(t('lang.' + I18N.lang)) + '</span><span class="lr-chev">›</span></button>' +
        listRow('openGuide', '📖', t('c.guide')) +
        listRow('openFaq', '💬', t('c.faq')) +
      '</div>' +
      '<h2 class="sec-title">' + esc(t('more.data')) + '</h2>' +
      '<div class="list-card">' +
        listRow('backup', '⬇️', t('c.backup'), t('c.backupDesc'), null, !pro) +
        listRow('restorePick', '⬆️', t('c.restore'), t('c.restoreDesc'), null, !pro) +
        '<input type="file" id="restoreFile" accept="application/json,.json" hidden>' +
        listRow('restoreSample', '🔄', t('c.restoreSample')) +
        listRow('clearAll', '🗑️', t('c.clearAll'), '', 'danger') +
      '</div>' +
      '<h2 class="sec-title">' + esc(t('more.billing')) + '</h2>' +
      '<div class="notice-card" id="billingNotice" role="note">' +
        '<p>↻ ' + esc(t('more.restoreHint')) + '</p>' +
        '<p>🗑 ' + esc(t('more.appDeleteNote')) + '</p>' +
        '<p>💾 ' + esc(t('more.localStoreNote')) + '</p>' +
        '<a class="bc-link" href="https://play.google.com/store/account/subscriptions" target="_blank" rel="noopener noreferrer">↗ ' + esc(t('pay.manageLink')) + '</a>' +
      '</div>' +
      '<div class="list-card">' +
        (isProdBuild() ? '' :
        testPlanRow() +
        '<div class="list-row" style="cursor:default">' +
          '<span class="lr-ico">🧪</span>' +
          '<span class="lr-txt"><span class="lr-t">' + esc(t('c.testMode')) + (test ? ' <span class="badge sample">' + esc(t('more.testBadge')) + '</span>' : '') + '</span>' +
            '<span class="lr-s">' + esc(t('c.testModeDesc')) + '</span></span>' +
          '<button type="button" class="switch' + (test ? ' on' : '') + '" role="switch" aria-checked="' + (test ? 'true' : 'false') + '" aria-label="' + esc(t('c.testMode')) + '" data-act="toggleTest"><span></span></button>' +
        '</div>') +
      '</div>' +
      '<div class="about">' + esc(t('more.aboutText')) + '</div>' +
    '</section>';
  }

  /* ---------------- BENEFITS (육아복지 혜택) ---------------- */
  function benefitAgeBadges(it) {
    return (it.ages || []).map(function (a) {
      return '<span class="b-age">' + esc(t('benefits.age.' + a)) + '</span>';
    }).join('');
  }

  function benefitCardHTML(it) {
    var fav = bState.fav.indexOf(it.id) >= 0;
    return '<article class="benefit-card' + (fav ? ' is-fav' : '') + '" data-benefit="' + esc(it.id) + '">' +
      '<div class="bc-top">' +
        '<div class="bc-badges">' + benefitAgeBadges(it) +
          (it.status ? '<span class="b-status st-' + (it.status.indexOf('confirmed') === 0 ? 'confirmed' : it.status === 'pending_legislation' || it.status === 'pending' ? 'pending' : it.status === 'scheduled_2h_2027' ? 'scheduled' : 'ongoing') + '">' + esc(t('benefits.status.' + it.status)) + '</span>' : '') +
          (it.area ? '<span class="b-area">' + esc(bTxt(it.area)) + '</span>' : '') +
          (it.check ? '<span class="b-check">' + esc(t('benefits.checkBadge')) + '</span>' : '') +
        '</div>' +
        '<button type="button" class="fav-btn' + (fav ? ' on' : '') + '" data-act="toggleBenefitFav" data-id="' + esc(it.id) + '" aria-pressed="' + (fav ? 'true' : 'false') + '" aria-label="' + esc(t('benefits.fav')) + '">' + (fav ? '★' : '☆') + '</button>' +
      '</div>' +
      '<h3 class="bc-title">' + esc(bTxt(it.title)) + '</h3>' +
      '<div class="bc-amount">' + esc(bTxt(it.amount)) + '</div>' +
      (it.statusNote ? '<div class="bc-status-note">' + esc(bTxt(it.statusNote)) + '</div>' : '') +
      '<p class="bc-desc">' + esc(bTxt(it.desc)) + '</p>' +
      '<div class="bc-foot">' +
        '<span class="bc-source">' + esc(t('benefits.source')) + ': ' + esc(bTxt(it.source)) + '</span>' +
        '<a class="bc-link" href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer">↗ ' + esc(t('benefits.official')) + '</a>' +
      '</div>' +
    '</article>';
  }

  function benefitPass(it) {
    if (bState.age !== 'all' && it.ages.indexOf(bState.age) < 0) return false;
    if (bState.favOnly && bState.fav.indexOf(it.id) < 0) return false;
    return true;
  }

  function benefitsBannerHTML() {
    if (!BENEFITS || bState.onboarded || bState.dismissed) return '';
    var chips = BENEFITS.countries.map(function (c) {
      return '<button type="button" class="chip b-country" data-act="pickBenefitCountry" data-code="' + c.code + '">' + c.flag + ' ' + esc(bTxt(c.name)) + '</button>';
    }).join('');
    return '<section class="benefit-banner" id="benefitsBanner" aria-label="' + esc(t('benefits.bannerTitle')) + '">' +
      '<button type="button" class="banner-close" data-act="dismissBenefitsBanner" aria-label="' + esc(t('benefits.bannerAria')) + '">✕</button>' +
      '<div class="bb-title">🌍 ' + esc(t('benefits.bannerTitle')) + '</div>' +
      '<div class="bb-sub">' + esc(t('benefits.bannerSub')) + '</div>' +
      '<div class="chip-scroll bb-chips">' + chips + '</div>' +
      '<div class="bb-hint">' + esc(t('benefits.bannerPick')) + '</div>' +
    '</section>';
  }

  function viewBenefits() {
    if (!BENEFITS) return '<section class="view" id="view-benefits"></section>';
    var kind = bState.kind === 'events' ? 'events' : 'benefits';
    var kindSwitch = '<div class="b-kind" role="tablist" aria-label="' + esc(t('benefits.kindAria')) + '">' +
      '<button type="button" class="b-kind-btn' + (kind === 'benefits' ? ' active' : '') + '" role="tab" aria-selected="' + (kind === 'benefits') + '" data-act="setBenefitKind" data-kind="benefits">🎁 ' + esc(t('benefits.kindBenefits')) + '</button>' +
      '<button type="button" class="b-kind-btn' + (kind === 'events' ? ' active' : '') + '" role="tab" aria-selected="' + (kind === 'events') + '" data-act="setBenefitKind" data-kind="events">🎭 ' + esc(t('events.tab')) + '</button>' +
      '</div>';
    if (kind === 'events') {
      return '<section class="view" id="view-benefits">' +
        '<h1 class="view-title">🎭 ' + esc(t('events.title')) + '</h1>' +
        '<p class="report-sub">' + esc(t('events.subtitle')) + '</p>' +
        kindSwitch + viewEventsC() + '</section>';
    }
    var c = bCountry(bState.country);
    var countryChips = BENEFITS.countries.map(function (x) {
      var on = x.code === bState.country;
      return '<button type="button" class="chip b-country' + (on ? ' active' : '') + '" data-act="setBenefitCountry" data-code="' + x.code + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + x.flag + ' ' + esc(bTxt(x.name)) + '</button>';
    }).join('');

    var regionBlock = '';
    if (bState.country === 'KR') {
      regionBlock = '<div class="field-label">' + esc(t('benefits.regionLabel')) + '</div>' +
        '<div class="chip-scroll" id="bRegionRow">' + BENEFITS.krRegions.map(function (r) {
          var on = r.code === bState.region;
          return '<button type="button" class="chip b-region' + (on ? ' active' : '') + '" data-act="setBenefitRegion" data-code="' + r.code + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(bTxt(r.name)) + '</button>';
        }).join('') + '</div>';
    }

    var ageChips = '<button type="button" class="chip b-age-chip' + (bState.age === 'all' ? ' active' : '') + '" data-act="setBenefitAge" data-code="all" aria-pressed="' + (bState.age === 'all' ? 'true' : 'false') + '">' + esc(t('benefits.age.all')) + '</button>' +
      BENEFITS.ages.map(function (a) {
        var on = bState.age === a;
        return '<button type="button" class="chip b-age-chip' + (on ? ' active' : '') + '" data-act="setBenefitAge" data-code="' + a + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(t('benefits.age.' + a)) + '</button>';
      }).join('') +
      '<button type="button" class="chip b-fav-chip' + (bState.favOnly ? ' active' : '') + '" data-act="toggleBenefitFavOnly" aria-pressed="' + (bState.favOnly ? 'true' : 'false') + '">' + esc(t('benefits.favOnly')) + '</button>';

    var groups = [];
    if (bState.country === 'KR') {
      if (bState.region !== 'all') {
        var regItems = (BENEFITS.data.KR.regions[bState.region] || []).filter(benefitPass);
        if (regItems.length) groups.push({ title: t('benefits.regional') + ' · ' + bTxt(bRegion(bState.region).name), items: regItems });
      }
      var krCentral = BENEFITS.data.KR.central.filter(benefitPass);
      var krConfirmed = krCentral.filter(function (it) { return it.status === 'confirmed_jan1' || it.status === 'confirmed_jan21' || it.status === 'confirmed'; });
      var krOngoing = krCentral.filter(function (it) { return it.status === 'ongoing_existing'; });
      var krPending = krCentral.filter(function (it) { return it.status === 'pending_legislation' || it.status === 'scheduled_2h_2027' || it.status === 'pending'; });
      if (krConfirmed.length) groups.push({ title: t('benefits.group.confirmed'), items: krConfirmed });
      if (krOngoing.length) groups.push({ title: t('benefits.group.ongoing'), items: krOngoing });
      if (krPending.length) groups.push({ title: t('benefits.group.pending'), items: krPending });
    } else {
      groups.push({ title: t('benefits.central'), items: (BENEFITS.data[bState.country].items || []).filter(benefitPass) });
    }
    var total = groups.reduce(function (n, g) { return n + g.items.length; }, 0);

    var listHTML = total === 0
      ? '<div class="empty-card"><div class="empty-emoji">🔎</div><p>' + esc(t('benefits.empty')) + '</p></div>'
      : groups.filter(function (g) { return g.items.length; }).map(function (g) {
          return '<h2 class="sec-title b-group-title">' + esc(g.title) + ' <span class="count-pill">' + g.items.length + '</span></h2>' +
            '<div class="b-list">' + g.items.map(benefitCardHTML).join('') + '</div>';
        }).join('');

    return '<section class="view" id="view-benefits">' +
      '<h1 class="view-title">🌍 ' + esc(t('benefits.title')) + ' <span class="count-pill">' + esc(t('benefits.count', { n: total })) + '</span></h1>' +
      '<p class="report-sub">' + esc(t('benefits.subtitle')) + '</p>' +
      kindSwitch +
      '<div class="field-label">' + esc(t('benefits.countryLabel')) + '</div>' +
      '<div class="chip-scroll" id="bCountryRow">' + countryChips + '</div>' +
      regionBlock +
      '<div class="field-label">' + esc(t('benefits.ageLabel')) + '</div>' +
      '<div class="chip-scroll" id="bAgeRow">' + ageChips + '</div>' +
      '<div class="benefit-notice" role="note">' +
        '<span class="bn-ico">ⓘ</span>' +
        '<div class="bn-main"><div class="bn-text">' + esc(t('benefits.disclaimer')) + '</div>' +
          '<div class="bn-meta"><span class="badge sample">' + esc(t('benefits.basisDate')) + '</span>' + (bState.country === 'KR' ? '<span class="badge kr">' + esc(t('benefits.krTag')) + '</span>' : '') + '</div>' +
          '<a class="bc-link bn-portal" href="' + esc(c.portal.url) + '" target="_blank" rel="noopener noreferrer">↗ ' + esc(t('benefits.portal')) + ': ' + esc(bTxt(c.portal.name)) + '</a>' +
        '</div>' +
      '</div>' +
      listHTML +
      '<div class="benefit-foot">' + esc(t('benefits.disclaimer')) + '<br>' + esc(t('benefits.basisDate')) + '</div>' +
    '</section>';
  }


  /* ---------------- 공연·이벤트 (kids' performances & family programmes) ---------------- */
  function eventAgeBadges(it) {
    return (it.ages || []).map(function (a) { return '<span class="b-age">' + esc(t('benefits.age.' + a)) + '</span>'; }).join('');
  }
  function eventCardHTML(it) {
    var reg = EVENTS.regions.filter(function (r) { return r.code === it.region; })[0];
    return '<article class="event-card" data-event="' + esc(it.id) + '">' +
      '<div class="ev-badges"><span class="ev-kind">🎭 ' + esc(t('events.kindBadge')) + '</span><span class="b-age">' + esc(bTxt(reg ? reg.name : { ko: it.region, en: it.region })) + '</span>' + eventAgeBadges(it) + '</div>' +
      '<h3 class="ev-title">' + esc(bTxt(it.title)) + '</h3>' +
      '<div class="ev-row"><span class="ev-k">🗓 ' + esc(t('events.when')) + '</span><span>' + esc(bTxt(it.when)) + '</span></div>' +
      '<div class="ev-row"><span class="ev-k">📍 ' + esc(t('events.place')) + '</span><span>' + esc(bTxt(it.place)) + '</span></div>' +
      '<div class="ev-row"><span class="ev-k">🎟 ' + esc(t('events.cost')) + '</span><span>' + esc(bTxt(it.cost)) + '</span></div>' +
      '<p class="ev-desc">' + esc(bTxt(it.desc)) + '</p>' +
      '<div class="ev-foot"><span class="ev-src">' + esc(t('events.source')) + ': ' + esc(bTxt(it.source)) + '</span>' +
      '<span class="ev-links"><a class="bc-link" href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer">↗ ' + esc(t('events.official')) + '</a>' +
      (it.extraUrl ? '<a class="bc-link" href="' + esc(it.extraUrl) + '" target="_blank" rel="noopener noreferrer">↗ ' + esc(t('events.reserve')) + '</a>' : '') +
      '</span></div>' +
      '</article>';
  }
  function viewEventsC() {
    if (!EVENTS) return '<div class="empty-card">' + esc(t('events.empty')) + '</div>';
    var reg = bState.evRegion || 'all';
    var list = EVENTS.items.filter(function (e) { return reg === 'all' || e.region === reg; });
    var h = '<div class="benefit-notice" role="note">' +
      '<span class="bn-ico">ⓘ</span>' +
      '<div class="bn-main"><div class="bn-text">' + esc(t('events.disclaimer')) + '</div>' +
      '<div class="bn-meta"><span class="badge sample">' + esc(bTxt(EVENTS.notice)) + '</span></div></div>' +
      '</div>' +
      '<div class="chip-scroll" id="evRegionRow">' + EVENTS.regions.map(function (r) {
        var on = r.code === reg;
        return '<button type="button" class="chip b-region' + (on ? ' active' : '') + '" data-act="setEventRegion" data-code="' + r.code + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(bTxt(r.name)) + '</button>';
      }).join('') + '</div>';
    if (!list.length) {
      h += '<div class="empty-card"><div class="empty-emoji">🔎</div><p>' + esc(t('events.empty')) + '</p></div>';
    } else {
      h += '<h2 class="sec-title b-group-title">' + esc(t('events.group')) + ' <span class="count-pill">' + list.length + '</span></h2>' +
        '<div class="ev-list">' + list.map(eventCardHTML).join('') + '</div>';
    }
    h += '<div class="benefit-foot">' + esc(t('events.disclaimer')) + '<br>' + esc(bTxt(EVENTS.notice)) + '</div>';
    return h;
  }

  /* ---------------- render ---------------- */
  function render(opts) {
    opts = opts || {};
    var main = document.getElementById('main');
    if (!main) return;
    var y = opts.keepScroll ? window.scrollY : 0;
    var v;
    if (ui.tab === 'home') v = viewHome();
    else if (ui.tab === 'record') v = viewRecord();
    else if (ui.tab === 'timeline') v = viewTimeline();
    else if (ui.tab === 'report') v = viewReport();
    else if (ui.tab === 'benefits') v = viewBenefits();
    else v = viewMore();
    /* free-tier-only JJUDRO LABS house banner (auto-hidden while Pro is active) */
    main.innerHTML = v + (window.HouseAd ? HouseAd.html({ free: !state.pro, lang: I18N.lang }) : '');
    document.querySelectorAll('.nav-item').forEach(function (b) {
      var on = b.getAttribute('data-tab') === ui.tab;
      b.classList.toggle('active', on);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    window.scrollTo(0, y);
  }

  function setTab(tab) {
    if (tab === 'record' && !ui.form) ui.form = newForm('symptom');
    ui.tab = tab;
    render();
  }

  /* ---------------- actions ---------------- */
  function toggleTag(key) {
    var f = ui.form; if (!f) return;
    var i = f.tags.indexOf(key);
    if (i >= 0) f.tags.splice(i, 1); else f.tags.push(key);
    if (f.type === 'symptom' && key === 'sym.etc' && i < 0) f.tags = f.tags.filter(function (k) { return k === 'sym.etc'; });
    if (f.type !== 'symptom' && f.type !== 'temp') f.tags = f.tags.slice(-4);
    render({ keepScroll: true });
  }

  function editRecord(id) {
    var r = state.records.filter(function (x) { return x.id === id; })[0];
    if (!r) return;
    state.activeProfileId = r.profileId;
    ui.form = { editingId: r.id, profileId: r.profileId, type: r.type, tags: (r.tags || []).slice(), severity: r.severity || 'moderate', value: r.value != null ? String(r.value) : '', memo: r.memo || '', photo: r.photo || null, ts: r.ts };
    ui.tab = 'record';
    render();
  }

  function deleteRecord(id) {
    confirmSheet({
      title: t('c.delete'), message: t('timeline.deleteConfirm'), confirmLabel: t('c.delete'), danger: true,
      onConfirm: function () {
        state.records = state.records.filter(function (r) { return r.id !== id; });
        toast(t(save() ? 'c.deleted' : 'c.saveFailed')); render();
      }
    });
  }

  function saveRecord() {
    var f = ui.form;
    if (!f) return;
    var p = state.profiles.filter(function (x) { return x.id === f.profileId; })[0] || activeProfile();
    if (!p) { toast(t('record.profileFirst')); return; }
    if (f.type === 'temp') {
      var v = parseFloat(String(f.value).replace(',', '.'));
      if (isNaN(v) || v < 25 || v > 50) { toast(t('record.needValue')); return; }
      var recVal = Math.round(v * 10) / 10;
    } else if (!f.tags.length) {
      toast(t('record.needValue')); return;
    }
    var data = {
      id: f.editingId || uid(), profileId: p.id, type: f.type, ts: f.ts || Date.now(),
      tags: f.type === 'temp' ? [] : f.tags.slice(),
      value: f.type === 'temp' ? recVal : null,
      severity: f.type === 'symptom' ? f.severity : null,
      memo: f.memo || '', photo: f.photo || null, sample: false
    };
    var wasEdit = !!f.editingId;
    var beforeRecords = state.records.slice(), beforeActive = state.activeProfileId;
    if (wasEdit) {
      var idx = state.records.findIndex(function (r) { return r.id === f.editingId; });
      if (idx >= 0) state.records[idx] = Object.assign({}, state.records[idx], data);
      else state.records.push(data);
    } else {
      state.records.push(data);
    }
    state.activeProfileId = p.id;
    /* Storage full / write failed: roll the memory change back, keep the form open and say so — never show a success toast. */
    if (!save()) {
      state.records = beforeRecords; state.activeProfileId = beforeActive;
      toast(t('c.saveFailed'));
      return;
    }
    ui.form = newForm(f.type);
    ui.timelineFilter = 'all';
    toast(t(wasEdit ? 'record.updated' : 'record.saved'));
    ui.tab = 'timeline';
    render();
  }

  function handlePhoto(file) {
    if (!file || !/^image\//.test(file.type)) return;
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        try {
          var max = 520;
          var scale = Math.min(1, max / Math.max(img.width, img.height));
          var w = Math.max(1, Math.round(img.width * scale)), h = Math.max(1, Math.round(img.height * scale));
          var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
          cv.getContext('2d').drawImage(img, 0, 0, w, h);
          ui.form.photo = cv.toDataURL('image/jpeg', 0.72);
        } catch (e) { ui.form.photo = reader.result; }
        if (ui.tab === 'record') render({ keepScroll: true });
      };
      img.onerror = function () {};
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function openProfileSheet(id) {
    var editing = id ? state.profiles.filter(function (p) { return p.id === id; })[0] : null;
    if (!editing && !state.pro && ownProfiles().length >= 1) { openPaywall(); return; }
    var selType = editing ? editing.type : 'child';
    var html = '<div class="type-toggle">' +
        '<button type="button" class="toggle-opt' + (selType === 'child' ? ' active' : '') + '" data-pt="child">👶 ' + esc(t('profile.typeChild')) + '</button>' +
        '<button type="button" class="toggle-opt' + (selType === 'pet' ? ' active' : '') + '" data-pt="pet">🐶 ' + esc(t('profile.typePet')) + '</button>' +
      '</div>' +
      '<label class="field-label" for="pfName">' + esc(t('profile.name')) + '</label>' +
      '<input id="pfName" class="text-input" maxlength="30" placeholder="' + esc(t('profile.namePh')) + '" value="' + esc(editing ? loc(editing.name) : '') + '">' +
      '<label class="field-label" for="pfNote">' + esc(t('profile.note')) + '</label>' +
      '<input id="pfNote" class="text-input" maxlength="40" placeholder="' + esc(t('profile.notePh')) + '" value="' + esc(editing ? loc(editing.note || '') : '') + '">' +
      '<button type="button" class="btn primary big" id="pfSave">' + esc(t('c.save')) + '</button>' +
      (editing ? '<button type="button" class="btn ghost danger-text" style="width:100%;margin-top:8px" id="pfDelete">' + esc(t('profile.delete')) + '</button>' : '');

    openSheet({
      title: t(editing ? 'profile.edit' : 'profile.titleAdd'), html: html,
      onMount: function (body) {
        var type = selType;
        body.querySelectorAll('[data-pt]').forEach(function (b) {
          b.addEventListener('click', function () {
            type = b.getAttribute('data-pt');
            body.querySelectorAll('[data-pt]').forEach(function (x) { x.classList.toggle('active', x === b); });
          });
        });
        body.querySelector('#pfSave').addEventListener('click', function () {
          var name = body.querySelector('#pfName').value.trim();
          var note = body.querySelector('#pfNote').value.trim();
          if (!name) { toast(t('profile.required')); return; }
          if (editing) {
            editing.name = name; editing.note = note; editing.type = type;
          } else {
            var np = { id: uid(), name: name, note: note, type: type, sample: false };
            state.profiles.push(np);
            state.activeProfileId = np.id;
          }
          if (!save()) { toast(t('c.saveFailed')); return; }
          closeSheet(); toast(t('profile.saved'));
          ui.form = null; state.reportRange = '7d';
          render();
        });
        if (editing) {
          body.querySelector('#pfDelete').addEventListener('click', function () {
            closeSheet();
            confirmSheet({
              title: t('profile.delete'), message: t('profile.deleteConfirm'), danger: true,
              onConfirm: function () { removeProfile(editing.id); }
            });
          });
        }
      }
    });
  }

  function removeProfile(id) {
    state.profiles = state.profiles.filter(function (p) { return p.id !== id; });
    state.records = state.records.filter(function (r) { return r.profileId !== id; });
    if (state.activeProfileId === id) state.activeProfileId = state.profiles.length ? state.profiles[0].id : null;
    ui.form = null;
    toast(t(save() ? 'c.deleted' : 'c.saveFailed')); render();
  }

  function removeSample() {
    state.profiles = state.profiles.filter(function (p) { return !p.sample; });
    state.records = state.records.filter(function (r) { return !r.sample; });
    if (!state.profiles.some(function (p) { return p.id === state.activeProfileId; })) {
      state.activeProfileId = state.profiles.length ? state.profiles[0].id : null;
    }
    ui.form = null;
    toast(t(save() ? 'c.deleted' : 'c.saveFailed')); render();
  }

  function doRestoreSample() {
    state.profiles = state.profiles.filter(function (p) { return !p.sample; });
    state.records = state.records.filter(function (r) { return !r.sample; });
    seedSamples();
    ui.form = null;
    toast(t('c.restoredSample'));
    render();
  }

  function doClearAll() {
    confirmSheet({
      title: t('c.clearAll'), message: t('c.clearAllConfirm'), danger: true,
      onConfirm: function () {
        state.profiles = []; state.records = []; state.activeProfileId = null;
        ui.form = null; state.reportRange = '7d';
        toast(t(save() ? 'c.cleared' : 'c.saveFailed')); render();
      }
    });
  }

  function doBackup() {
    if (!state.pro) { openPaywall(); return; }
    var payload = {
      app: APP.id, version: 1, exportedAt: new Date().toISOString(),
      state: { profiles: state.profiles, records: state.records, activeProfileId: state.activeProfileId, reportRange: state.reportRange }
    };
    try {
      var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      var url = URL.createObjectURL(blob);
      var d = new Date();
      function p(n) { return (n < 10 ? '0' : '') + n; }
      a.href = url;
      a.download = 'carelog-backup-' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      toast(t('c.backupDone'));
    } catch (e) { toast(t('c.importError')); }
  }

  function handleRestoreFile(file) {
    if (!file) return;
    /* Pro-only feature: the UI button alone was bypassable through the hidden #restoreFile input — guard the handler too. */
    if (!state.pro) { openPaywall(); return; }
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var data = JSON.parse(String(reader.result));
        var st = data && data.state ? data.state : data;
        if (!st || !Array.isArray(st.profiles) || !Array.isArray(st.records)) throw new Error('bad');
        /* Only whitelisted, type-checked fields are kept from a backup file (photo must be a real base64 image). */
        state.profiles = st.profiles.filter(function (p) { return p && typeof p === 'object' && !Array.isArray(p); }).map(function (p) {
          return {
            id: (typeof p.id === 'string' && p.id) ? p.id.slice(0, 40) : uid(),
            name: typeof p.name === 'string' ? p.name.slice(0, 40) : '',
            note: typeof p.note === 'string' ? p.note.slice(0, 120) : '',
            type: p.type === 'pet' ? 'pet' : 'child',
            sample: !!p.sample
          };
        });
        state.records = st.records.filter(function (r) { return r && typeof r === 'object' && !Array.isArray(r); }).map(function (r) {
          return {
            id: (typeof r.id === 'string' && r.id) ? r.id.slice(0, 40) : uid(),
            profileId: typeof r.profileId === 'string' ? r.profileId.slice(0, 40) : null,
            type: TYPES[r.type] ? r.type : 'symptom',
            ts: (typeof r.ts === 'number' && isFinite(r.ts)) ? r.ts : Date.now(),
            tags: Array.isArray(r.tags) ? r.tags.filter(function (k) { return typeof k === 'string'; }).slice(0, 20) : [],
            value: (typeof r.value === 'number' && isFinite(r.value)) ? r.value : null,
            severity: SEVERITIES.indexOf(r.severity) >= 0 ? r.severity : null,
            memo: typeof r.memo === 'string' ? r.memo.slice(0, 400) : '',
            photo: safePhoto(r.photo) || null,
            sample: !!r.sample
          };
        });
        state.activeProfileId = st.activeProfileId || (state.profiles[0] && state.profiles[0].id) || null;
        if (!state.profiles.some(function (p) { return p.id === state.activeProfileId; })) {
          state.activeProfileId = state.profiles.length ? state.profiles[0].id : null;
        }
        ui.form = null; state.reportRange = '7d';
        toast(t(save() ? 'c.imported' : 'c.saveFailed')); render();
      } catch (e) { toast(t('c.importError')); }
    };
    reader.onerror = function () { toast(t('c.importError')); };
    reader.readAsText(file);
  }

  /* ---------------- report actions ---------------- */
  function setRange(r) {
    if (r !== '7d' && !state.pro) { openPaywall(); return; }
    state.reportRange = r; save(); render();
  }
  function doPrint() {
    if (!state.pro) { openPaywall(); return; }
    document.body.classList.add('printing');
    try { window.print(); } catch (e) {}
    toast(t('report.printHint'));
    setTimeout(function () { document.body.classList.remove('printing'); }, 600);
  }
  function openShareText() {
    if (!state.pro) { openPaywall(); return; }
    var d = reportData(state.reportRange === '7d' || state.pro ? state.reportRange : '7d');
    var txt = buildReportText(d);
    openSheet({
      title: t('report.textTitle'),
      html: '<textarea id="shareTxt" class="share-txt" rows="12" readonly>' + esc(txt) + '</textarea>' +
        '<button type="button" class="btn primary" id="shareCopy" style="width:100%;margin-top:10px">📋 ' + esc(t('report.shareText')) + '</button>',
      onMount: function (body) {
        body.querySelector('#shareCopy').addEventListener('click', function () {
          copyText(txt).then(function () { toast(t('report.copyDone')); });
        });
      }
    });
  }
  function doShare() {
    if (!state.pro) { openPaywall(); return; }
    var d = reportData(state.reportRange);
    var txt = buildReportText(d);
    try {
      if (navigator.share) {
        navigator.share({ title: t('report.cardTitle'), text: txt }).catch(function () {});
        return;
      }
    } catch (e) {}
    openShareText();
  }

  /* ---------------- paywall / billing ---------------- */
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
      '<div class="pay-terms" role="note"><div class="pt-title">' + esc(t('pay.termsTitle')) + '</div><ul>' +
        '<li>' + esc(t('pay.terms1', { intro: intro, regular: reg })) + '</li>' +
        '<li>' + esc(t('pay.terms2')) + '</li>' +
        '<li>' + esc(t('pay.terms3')) + '</li>' +
      '</ul></div>' +
      '<ul class="pay-list">' + feats + '</ul>' +
      compareTableHTML() +
      '<button type="button" class="btn primary big" id="pwBuy">' + esc(t('pay.ctaIntro', { price: intro })) + '</button>' +
      (isProdBuild() ? '' : '<button type="button" class="btn ghost" id="pwTestToggle">🧪 ' + esc(t('test.payBtn')) + '</button>') +
      '<button type="button" class="btn ghost" id="pwRestore">' + esc(t('pay.restore')) + '</button>' +
      '<a class="btn ghost" href="https://play.google.com/store/account/subscriptions" target="_blank" rel="noopener noreferrer">' + esc(t('pay.manageLink')) + ' →</a>' +
      note +
      '<div class="pay-fine">' + esc(t('pay.cancelAnytime')) + '<br>' + esc(t('pay.freeIncludes')) + '</div>';
    openSheet({
      title: t('pay.title', { app: APP.name }), html: html,
      onMount: function (body) {
        var buyBtn = body.querySelector('#pwBuy');
        buyBtn.addEventListener('click', function () {
          if (buyBtn.disabled) return;
          buyBtn.disabled = true;
          var old = buyBtn.textContent;
          buyBtn.textContent = t('pay.starting');
          Billing.purchase().then(function (res) {
            buyBtn.disabled = false; buyBtn.textContent = old;
            if (res.ok) { setPro(true); closeSheet(); toast(t('pay.success')); }
            else if (res.pending) { toast(t('pay.pending')); }
            else if (res.reason === 'canceled') { toast(t('pay.canceled')); }
            else if (res.reason === 'offer_not_found') { toast(t('pay.offerMissing')); }
            else { toast(t('pay.unavailable')); }
          });
        });
        body.querySelector('#pwRestore').addEventListener('click', function () {
          Billing.restore().then(function (res) {
            if (res.ok && res.owned) { setPro(true); closeSheet(); toast(t('pay.restored')); }
            else if (res.pending) { toast(t('pay.pending')); }
            else if (res.ok) { toast(t('pay.none')); }
            else { toast(t('pay.unavailable')); }
          });
        });
        var tt = body.querySelector('#pwTestToggle');
        if (tt) tt.addEventListener('click', function () {
          var next = !state.pro;
          closeSheet(); setPro(next); toast(t(next ? 'test.planOn' : 'test.planOff'));
        });
        var tb = body.querySelector('#pwTest');
        if (tb) tb.addEventListener('click', function () {
          Billing.setTestMode(true); closeSheet(); openPaywall();
        });
      }
    });
  }

  function openManageSub() {
    var test = Billing.isTestMode();
    var html = '<div class="pay-hero"><div class="pay-badge">★ ' + esc(t('c.proActive')) + '</div>' +
        '<div class="pay-price" style="font-size:24px">' + esc(t('meta.proName')) + '</div>' +
        '<p class="pay-sub">' + esc(t('more.proCardDesc')) + '</p></div>' +
      '<ul class="pay-list">' + ['pay.f1', 'pay.f2', 'pay.f3', 'pay.f4', 'pay.f5'].map(function (k) { return '<li>' + esc(t(k)) + '</li>'; }).join('') + '</ul>' +
      (test ? '<div class="note test">🧪 ' + esc(t('pay.testNote')) + '</div><button type="button" class="btn ghost danger-text" id="subCancel">' + esc(t('pay.cancelTest')) + '</button>' : '<div class="note">' + esc(t('pay.cancelAnytime')) + '</div>') +
      '<div class="pay-terms" role="note"><ul>' +
        '<li>' + esc(t('pay.terms1', { intro: introPriceText(), regular: priceText() })) + '</li>' +
        '<li>' + esc(t('pay.terms2')) + '</li>' +
      '</ul></div>' +
      (Billing.isNativeAvailable()
        ? '<button type="button" class="btn primary" id="subManage">' + esc(t('pay.manageLink')) + ' →</button>'
        : '<a class="btn ghost" href="https://play.google.com/store/account/subscriptions" target="_blank" rel="noopener noreferrer">' + esc(t('pay.manageLink')) + ' →</a>');
    openSheet({
      title: t('pay.manage'), html: html,
      onMount: function (body) {
        var sm = body.querySelector('#subManage');
        if (sm) sm.addEventListener('click', function () { Billing.openManage(); });
        var cb = body.querySelector('#subCancel');
        if (cb) cb.addEventListener('click', function () {
          state.pro = false; save(); closeSheet(); toast(t('pay.cancelled')); render();
        });
      }
    });
  }

  /* ---------------- guide / faq ---------------- */
  function openGuide() {
    var html = '<p class="sheet-lead">' + esc(t('guide.intro')) + '</p>' +
      ['1', '2', '3', '4'].map(function (n) {
        return '<div class="guide-step"><span class="gs-num">' + n + '</span><div><div class="gs-t">' + esc(t('guide.s' + n + 't')) + '</div><div class="gs-d">' + esc(t('guide.s' + n + 'd')) + '</div></div></div>';
      }).join('') +
      '<div class="note">💡 ' + esc(t('guide.tip')) + '</div>';
    openSheet({ title: t('c.guide'), html: html });
  }
  function openFaq() {
    var html = '';
    for (var i = 1; i <= 8; i++) {
      html += '<details class="faq-item"><summary>' + esc(t('faq.q' + i)) + '</summary><p>' + esc(t('faq.a' + i)) + '</p></details>';
    }
    openSheet({ title: t('c.faq'), html: html });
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
      case 'goTab': setTab(btn.getAttribute('data-tab')); break;
      case 'switchProfile':
      case 'formProfile': {
        var pid = btn.getAttribute('data-id');
        state.activeProfileId = pid; save();
        if (act === 'formProfile' && ui.form) ui.form.profileId = pid;
        render();
        break;
      }
      case 'openProfileSheet': openProfileSheet(btn.getAttribute('data-id')); break;
      case 'quickType':
        ui.form = newForm(btn.getAttribute('data-type'));
        ui.tab = 'record'; render(); break;
      case 'setType':
        if (!ui.form) ui.form = newForm('symptom');
        ui.form.type = btn.getAttribute('data-type');
        ui.form.tags = [];
        ui.form.severity = ui.form.type === 'symptom' ? 'moderate' : null;
        if (ui.form.type === 'temp') ui.form.value = '';
        render({ keepScroll: true }); break;
      case 'toggleTag': toggleTag(btn.getAttribute('data-key')); break;
      case 'setSev': ui.form.severity = btn.getAttribute('data-key'); render({ keepScroll: true }); break;
      case 'setTemp': ui.form.value = btn.getAttribute('data-v'); render({ keepScroll: true }); break;
      case 'setNow': ui.form.ts = Date.now(); render({ keepScroll: true }); break;
      case 'removePhoto': ui.form.photo = null; render({ keepScroll: true }); break;
      case 'saveRecord': saveRecord(); break;
      case 'editRecord': editRecord(btn.getAttribute('data-id')); break;
      case 'deleteRecord': deleteRecord(btn.getAttribute('data-id')); break;
      case 'setFilter': ui.timelineFilter = btn.getAttribute('data-key'); render({ keepScroll: true }); break;
      case 'setRange': setRange(btn.getAttribute('data-key')); break;
      case 'print': doPrint(); break;
      case 'shareText': openShareText(); break;
      case 'share': doShare(); break;
      case 'openPaywall': openPaywall(); break;
      case 'openGuide': openGuide(); break;
      case 'openFaq': openFaq(); break;
      case 'backup': doBackup(); break;
      case 'restorePick':
        if (!state.pro) { openPaywall(); break; }
        (function () { var f = document.getElementById('restoreFile'); if (f) f.click(); })();
        break;
      case 'restoreSample': doRestoreSample(); break;
      case 'clearAll': doClearAll(); break;
      case 'toggleTest': if (isProdBuild()) break; Billing.setTestMode(!Billing.isTestMode()); render(); break;
      case 'setPlanPro': if (isProdBuild()) break; setPro(true); toast(t('test.planOn')); break;
      case 'setPlanFree': if (isProdBuild()) break; setPro(false); toast(t('test.planOff')); break;
      case 'manageSub': openManageSub(); break;
      case 'removeSample': removeSample(); break;
      /* ---- benefits ---- */
      case 'pickBenefitCountry': {
        var pc = btn.getAttribute('data-code');
        if (!BENEFITS || !BENEFITS.data[pc]) break;
        bState.country = pc; bState.onboarded = true; saveBenefits();
        ui.tab = 'benefits'; render(); toast(t('benefits.pickToast', { country: bTxt(bCountry(pc).name) }));
        break;
      }
      case 'dismissBenefitsBanner':
        bState.dismissed = true; saveBenefits(); render({ keepScroll: true });
        break;
      case 'setBenefitCountry': {
        var sc = btn.getAttribute('data-code');
        if (!BENEFITS || !BENEFITS.data[sc]) break;
        bState.country = sc; bState.onboarded = true; saveBenefits(); render();
        break;
      }
      case 'setBenefitRegion':
        bState.region = btn.getAttribute('data-code'); saveBenefits(); render({ keepScroll: true });
        break;
      case 'setBenefitKind':
        bState.kind = btn.getAttribute('data-kind') === 'events' ? 'events' : 'benefits'; saveBenefits(); render();
        break;
      case 'setEventRegion':
        bState.evRegion = btn.getAttribute('data-code'); saveBenefits(); render({ keepScroll: true });
        break;
      case 'setBenefitAge':
        bState.age = btn.getAttribute('data-code'); saveBenefits(); render({ keepScroll: true });
        break;
      case 'toggleBenefitFavOnly':
        bState.favOnly = !bState.favOnly; saveBenefits(); render({ keepScroll: true });
        break;
      case 'toggleBenefitFav': {
        var fid = btn.getAttribute('data-id');
        var fi = bState.fav.indexOf(fid);
        if (fi >= 0) { bState.fav.splice(fi, 1); toast(t('benefits.favOff')); }
        else { bState.fav.push(fid); toast(t('benefits.favOn')); }
        saveBenefits(); render({ keepScroll: true });
        break;
      }
    }
  }

  function onInput(e) {
    var el = e.target;
    if (!ui.form) return;
    if (el.id === 'fMemo') ui.form.memo = el.value;
    if (el.id === 'fTemp') ui.form.value = el.value;
  }

  function onChange(e) {
    var el = e.target;
    if (el.id === 'fWhen' && ui.form) {
      var ts = new Date(el.value).getTime();
      if (!isNaN(ts)) ui.form.ts = ts;
    }
    if (el.id === 'fPhoto') { handlePhoto(el.files && el.files[0]); el.value = ''; }
    if (el.id === 'restoreFile') { handleRestoreFile(el.files && el.files[0]); el.value = ''; }
  }

  /* ---------------- init ---------------- */
  function init() {
    load();
    document.addEventListener('click', onClick);
    document.addEventListener('input', onInput);
    document.addEventListener('change', onChange);
    I18N.listeners.push(function () { render({ keepScroll: true }); });
    I18N.setLang(I18N.detect());
    loadBenefits();
    render();
    registerSW();
    /* Billing: preview test flag (stored) → shared bridge; then refresh the real Play subscription state. */
    if (!isProdBuild() && store.get('billingTest', false) === true && window.PlayBillingBridge) {
      try { window.PlayBillingBridge.setTestMode(true); } catch (e) {}
    }
    Billing.refresh().then(function (res) {
      if (res && res.owned && !state.pro) { setPro(true); }
    });
    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a[href*="play.google.com/store/account/subscriptions"]') : null;
      if (a && Billing.isNativeAvailable() && Billing.openManage()) e.preventDefault();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
