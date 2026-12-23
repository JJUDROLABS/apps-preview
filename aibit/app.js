/* AIBIT app: views (play/create/emu/community/more), game screen, emu screen, controls modal */
(function () {
  'use strict';
  var BT = window.BT, t = BT.t, esc = BT.esc, state = BT.state;
  var G = window.AIBIT_GAMES, E = window.AIBIT_EMU;
  var EMOJI = G.EMOJI;

  /* build-mode switch: config.js / ?mode=production 에서는 테스트 UI를 숨깁니다 */
  function isProdBuild() { return String(window.JJUDRO_BUILD_MODE || '').toLowerCase() === 'production'; }

  var SEEDS = [
    { id: 's1', engine: 'dodge', theme: 'neon', speed: 1.0, objMul: 1.0, difficulty: 2, reward: 6, pattern: 'wave', nameKey: 'game.seed1.name', descKey: 'game.seed1.desc', promptKey: 'game.seed1.prompt', creator: 'RetroWolf', base: { day: [1280, 96], week: [7420, 512], month: [28400, 1870] } },
    { id: 's2', engine: 'shooter', theme: 'space', speed: 1.0, objMul: 1.0, difficulty: 2, reward: 6, pattern: 'drift', nameKey: 'game.seed5.name', descKey: 'game.seed5.desc', promptKey: 'game.seed5.prompt', creator: 'ArcadeOwl', base: { day: [1100, 88], week: [6100, 430], month: [22100, 1520] } },
    { id: 's3', engine: 'shooter', theme: 'cyber', speed: 1.2, objMul: 1.1, difficulty: 3, reward: 7, pattern: 'zigzag', nameKey: 'game.seed7.name', descKey: 'game.seed7.desc', promptKey: 'game.seed7.prompt', creator: 'NeonMoth', base: { day: [860, 74], week: [5100, 388], month: [19800, 1290] } },
    { id: 's4', engine: 'jumper', theme: 'pond', speed: 1.0, objMul: 0.9, difficulty: 1, reward: 5, pattern: 'flat', nameKey: 'game.seed3.name', descKey: 'game.seed3.desc', promptKey: 'game.seed3.prompt', creator: 'PixelFox', base: { day: [1420, 121], week: [8300, 640], month: [31200, 2280] } },
    { id: 's5', engine: 'jumper', theme: 'lava', speed: 1.25, objMul: 1.1, difficulty: 3, reward: 7, pattern: 'pit', nameKey: 'game.seed8.name', descKey: 'game.seed8.desc', promptKey: 'game.seed8.prompt', creator: 'BitSmith', base: { day: [790, 66], week: [4600, 352], month: [17400, 1130] } },
    { id: 's6', engine: 'breakout', theme: 'retro', speed: 1.0, objMul: 1.0, difficulty: 2, reward: 6, pattern: 'grid', nameKey: 'game.seed2.name', descKey: 'game.seed2.desc', promptKey: 'game.seed2.prompt', creator: 'RetroWolf', base: { day: [1330, 104], week: [7900, 560], month: [30100, 2040] } },
    { id: 's7', engine: 'breakout', theme: 'neon', speed: 1.1, objMul: 1.0, difficulty: 2, reward: 6, pattern: 'checker', nameKey: 'game.seed9.name', descKey: 'game.seed9.desc', promptKey: 'game.seed9.prompt', creator: 'NeonMoth', base: { day: [980, 83], week: [5900, 410], month: [21500, 1480] } },
    { id: 's8', engine: 'breakout', theme: 'ocean', speed: 1.2, objMul: 1.1, difficulty: 3, reward: 7, pattern: 'armor', nameKey: 'game.seed10.name', descKey: 'game.seed10.desc', promptKey: 'game.seed10.prompt', creator: 'ArcadeOwl', base: { day: [720, 61], week: [4300, 322], month: [16100, 1050] } },
    { id: 's9', engine: 'snake', theme: 'cyber', speed: 1.0, objMul: 1.0, difficulty: 2, reward: 6, pattern: 'classic', nameKey: 'game.seed4.name', descKey: 'game.seed4.desc', promptKey: 'game.seed4.prompt', creator: 'PixelFox', base: { day: [1210, 95], week: [7200, 498], month: [27900, 1830] } },
    { id: 's10', engine: 'dodge', theme: 'lava', genre: 'survival', speed: 1.2, objMul: 1.15, difficulty: 3, reward: 7, pattern: 'rain', nameKey: 'game.seed11.name', descKey: 'game.seed11.desc', promptKey: 'game.seed11.prompt', creator: 'BitSmith', base: { day: [690, 58], week: [4100, 301], month: [15200, 990] } },
    { id: 's11', engine: 'catcher', theme: 'gold', speed: 1.0, objMul: 0.9, difficulty: 1, reward: 5, pattern: 'classic', nameKey: 'game.seed6.name', descKey: 'game.seed6.desc', promptKey: 'game.seed6.prompt', creator: 'RetroWolf', base: { day: [1500, 130], week: [8700, 690], month: [32600, 2410] } },
    { id: 's12', engine: 'catcher', theme: 'ocean', speed: 1.15, objMul: 1.0, difficulty: 2, reward: 6, pattern: 'gust', nameKey: 'game.seed12.name', descKey: 'game.seed12.desc', promptKey: 'game.seed12.prompt', creator: 'ArcadeOwl', base: { day: [880, 72], week: [5300, 372], month: [20100, 1330] } }
  ];
  var PROMPTS = [
    { id: 'p1', cost: 15, uses: 1240, creator: 'NeonMoth', spec: { engine: 'dodge', theme: 'cyber', speed: 1.1, objMul: 1.05, difficulty: 2, reward: 6, pattern: 'wave' } },
    { id: 'p2', cost: 20, uses: 980, creator: 'RetroWolf', spec: { engine: 'breakout', theme: 'retro', speed: 1.0, objMul: 1.0, difficulty: 2, reward: 6, pattern: 'grid' } },
    { id: 'p3', cost: 15, uses: 1510, creator: 'PixelFox', spec: { engine: 'jumper', theme: 'pond', speed: 0.95, objMul: 0.9, difficulty: 1, reward: 5, pattern: 'flat' } },
    { id: 'p4', cost: 25, uses: 860, creator: 'BitSmith', spec: { engine: 'snake', theme: 'cyber', speed: 1.05, objMul: 1.0, difficulty: 2, reward: 6, pattern: 'classic' } },
    { id: 'p5', cost: 30, uses: 720, creator: 'ArcadeOwl', spec: { engine: 'shooter', theme: 'space', speed: 1.1, objMul: 1.05, difficulty: 2, reward: 6, pattern: 'drift' } },
    { id: 'p6', cost: 20, uses: 1330, creator: 'RetroWolf', spec: { engine: 'catcher', theme: 'gold', speed: 0.95, objMul: 0.9, difficulty: 1, reward: 5, pattern: 'classic' } }
  ];
  var TIER_KEY = { LITE: 'lite', STANDARD: 'std', ULTRA: 'ultra' };
  var FILTERS = ['default', 'crt', 'lcd', 'bezel'];
  var SPEEDS_PRO = [0.5, 1, 1.5, 2, 3, 4, 8];

  var ui = { tab: 'play', feedFilter: 'all', createGenre: 'shoot', commView: 'prompts', rankPeriod: 'day', moreView: 'friends', lastGen: null, createDraft: '', remixCredit: null };
  var GS = null; // running mini-game screen
  var ES = null; // running emulator screen

  /* ---------- helpers ---------- */
  function fmt(n) { return BT.fmtNum(n); }
  function tierKey() { return TIER_KEY[state.tier || 'STANDARD'] || 'std'; }
  function currentTier() { return state.tier || 'STANDARD'; }
  function haptic(ms) { if (state.controls.haptics && navigator.vibrate) { try { navigator.vibrate(ms || 8); } catch (e) { } } }
  function copyText(txt, okMsg) {
    function fallback() {
      try { var ta = document.createElement('textarea'); ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); } catch (e) { }
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { BT.toast(okMsg || t('common.copied')); }, function () { fallback(); BT.toast(okMsg || t('common.copied')); });
      else { fallback(); BT.toast(okMsg || t('common.copied')); }
    } catch (e) { fallback(); BT.toast(okMsg || t('common.copied')); }
  }
  function fmtBytes(n) { if (n > 1048576) return (n / 1048576).toFixed(1) + ' MB'; if (n > 1024) return Math.round(n / 1024) + ' KB'; return n + ' B'; }

  function seedSpec(s) {
    var r = G.sanitizeGameSpec({ v: 1, engine: s.engine, theme: s.theme, speed: s.speed, objMul: s.objMul, difficulty: s.difficulty, reward: s.reward, pattern: s.pattern, genre: s.genre, controls: BT.CONTROL_DEFAULTS });
    return r.spec;
  }
  function allDefs() {
    var list = SEEDS.map(function (s) { return { id: s.id, seed: true, spec: seedSpec(s), nameKey: s.nameKey, descKey: s.descKey, promptKey: s.promptKey, creator: s.creator, base: s.base }; });
    state.created.forEach(function (c) { list.push({ id: c.id, seed: false, spec: c.spec, prompt: c.prompt, creator: 'YOU', credit: c.credit || null, base: null, ts: c.ts, published: !!c.published }); });
    return list;
  }
  function findDef(id) { var a = allDefs(); for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return null; }
  function gameName(d) { if (d.seed) return t(d.nameKey); return t('gen.nameFmt', { a: t('theme.' + d.spec.theme), b: t('game.engine.' + d.spec.engine) }); }
  function gameDesc(d) { if (d.seed) return t(d.descKey); return t('game.gen.' + d.spec.engine); }
  function gamePrompt(d) { if (d.seed) return t(d.promptKey); return d.prompt || ('[SAFE SPEC] ' + t('game.engine.' + d.spec.engine)); }
  function shareLimit() { return (state.pro ? 20 : 2) + (state.pro ? 0 : state.adShares.n); }
  function promptSpec(p) { return G.sanitizeGameSpec(Object.assign({ v: 1, controls: BT.CONTROL_DEFAULTS }, p.spec)).spec; }
  function promptUnlocked(p) { return state.pro || state.unlocked.indexOf(p.id) >= 0 || state.adUnlocked.indexOf(p.id) >= 0; }
  function periodOf(def, period) {
    var base = def.base ? def.base[period] : [0, 0];
    var plays = base[0] + Number(state.plays[def.id] || 0) * (period === 'day' ? 1 : period === 'week' ? 2 : 4);
    var likes = base[1] + (state.likes[def.id] ? 1 : 0) * (period === 'day' ? 1 : period === 'week' ? 2 : 4);
    return { plays: plays, likes: likes };
  }

  /* ---------- device tier ---------- */
  function runBenchmark() {
    return new Promise(function (resolve) {
      var frames = 0, start = performance.now(), lastT = start, worst = 0;
      function tick(now) {
        frames++; var d = now - lastT; if (d > worst) worst = d; lastT = now;
        if (now - start < 600) requestAnimationFrame(tick);
        else resolve({ fps: Math.round(frames / ((now - start) / 1000)), worst: Math.round(worst) });
      }
      requestAnimationFrame(tick);
    });
  }
  function computeTier() {
    return runBenchmark().then(function (b) {
      var mem = Number(navigator.deviceMemory) || 0, cores = Number(navigator.hardwareConcurrency) || 0;
      var sw = screen.width, sh = screen.height, dpr = window.devicePixelRatio || 1;
      var score = 0;
      if (mem >= 8) score += 2; else if (mem >= 4) score += 1;
      if (cores >= 8) score += 2; else if (cores >= 4) score += 1;
      if (sw * dpr * sh * dpr >= 4000000) score += 1;
      if (b.fps >= 55) score += 1; else if (b.fps < 30) score -= 1;
      var tier = score >= 5 ? 'ULTRA' : score <= 1 ? 'LITE' : 'STANDARD';
      state.tier = tier;
      state.tierInfo = { mem: mem || null, cores: cores || null, res: sw + '×' + sh, dpr: dpr, fps: b.fps, worst: b.worst, score: score, at: Date.now() };
      BT.save();
      return tier;
    });
  }

  /* ---------- render root ---------- */
  function render() {
    BT.i18n.applyStatic(document);
    BT.$$('.nav-item').forEach(function (b) {
      var on = b.getAttribute('data-tab') === ui.tab;
      b.classList.toggle('active', on);
      b.setAttribute('aria-current', on ? 'page' : 'false');
    });
    var main = document.getElementById('main');
    main.className = 'main tab-' + ui.tab;
    if (ui.tab === 'play') renderPlay(main);
    else if (ui.tab === 'create') renderCreate(main);
    else if (ui.tab === 'emu') renderEmu(main);
    else if (ui.tab === 'community') renderCommunity(main);
    else renderMore(main);
    var cc = document.getElementById('coinCount'); if (cc) cc.textContent = fmt(state.coins);
    var ls = document.getElementById('langSelect');
    if (ls) {
      BT.LANGS.forEach(function (c) { var o = ls.querySelector('option[value="' + c + '"]'); if (o) o.textContent = (c === 'ko' && BT.i18n.lang !== 'ko') ? t('lang.ko') : BT.LANG_LABELS[c]; });
      ls.value = BT.i18n.lang;
    }
    main.scrollTop = 0;
    window.scrollTo(0, 0);
  }
  function rerenderKeepScroll() {
    var main = document.getElementById('main'); var top = main ? main.scrollTop : 0;
    render(); if (main) main.scrollTop = top;
  }
  BT.go = function (tab, sub) { ui.tab = tab; if (tab === 'more' && sub) ui.moreView = sub; render(); };
  BT.refresh = function () { rerenderKeepScroll(); };

  /* =========================================================
     PLAY TAB — showcase feed with genre filter
     ========================================================= */
  function fitFeed() {
    var main = document.getElementById('main'); if (!main) return;
    var hh = document.querySelector('.app-header').offsetHeight || 56;
    var nh = document.querySelector('.bottom-nav').offsetHeight || 62;
    var top = main.querySelector('.play-top'); var th = top ? top.offsetHeight : 0;
    var vh = window.innerHeight;
    var h = Math.max(420, vh - hh - nh - th - 12);
    main.style.setProperty('--card-h', h + 'px');
  }
  function feedDefs() { var all = allDefs(); if (ui.feedFilter === 'all') return all; return all.filter(function (d) { return d.spec.genre === ui.feedFilter; }); }

  function renderPlay(main) {
    var defs = feedDefs(), limit = shareLimit();
    var filters = ['all', 'shoot', 'jump', 'brick', 'survival', 'coin'];
    var html = '<div class="play-top">' +
      '<div class="view-head"><div><h2>' + esc(t('feed.title')) + '</h2><p class="sub hero-sub">' + esc(t('hero.copy')) + '</p></div>' +
      '<span class="share-left" id="shareLeft">' + esc(t('feed.left', { n: Math.max(0, limit - state.shares.count) })) + '</span></div>' +
      '<div class="chips row-scroll genre-filter">' + filters.map(function (f) {
        return '<button type="button" class="chip' + (ui.feedFilter === f ? ' active' : '') + '" data-filter="' + f + '">' + esc(t('genre.' + f)) + '</button>';
      }).join('') + '</div></div>';
    html += '<div class="feed" id="feed">';
    if (!defs.length) html += '<div class="empty-card">' + esc(t('rank.empty')) + '</div>';
    defs.forEach(function (d, i) {
      var best = state.high[d.id] || 0, liked = !!state.likes[d.id];
      var st = periodOf(d, 'day');
      var stars = new Array(d.spec.difficulty + 1).join('●') + new Array(4 - d.spec.difficulty).join('○');
      html += '<article class="feed-card theme-' + d.spec.theme + (d.seed ? '' : ' mine') + '" data-id="' + d.id + '">' +
        '<div class="fc-top"><span class="badge ' + (d.seed ? 'badge-seed' : 'badge-mine') + '">' + (d.seed ? esc(t('feed.seed')) : esc(t('feed.mine'))) + '</span><span class="fc-idx">' + (i + 1) + ' / ' + defs.length + '</span></div>' +
        '<div class="fc-art"><span class="fc-emoji">' + EMOJI[d.spec.engine] + '</span><span class="fc-glow"></span><span class="fc-engine">' + esc(t('game.engine.' + d.spec.engine)) + '</span></div>' +
        '<div class="fc-body">' +
        '<div class="fc-tags"><span class="tag">' + esc(t('genre.' + d.spec.genre)) + '</span><span class="tag">' + esc(t('theme.' + d.spec.theme)) + '</span><span class="tag stars">' + stars + ' ' + esc(t('game.diff' + d.spec.difficulty)) + '</span>' + (d.credit ? '<span class="tag credit-tag">✨ ' + esc(t('credit.origin', { name: d.credit })) + '</span>' : '') + '</div>' +
        '<h3 class="fc-title">' + esc(gameName(d)) + '</h3>' +
        '<p class="fc-desc">' + esc(gameDesc(d)) + '</p>' +
        '<div class="fc-prompt"><span class="k">' + esc(t('feed.prompt')) + '</span> <span class="v">“' + esc(gamePrompt(d)) + '”</span></div>' +
        '<div class="fc-meta"><span>🏆 ' + esc(t('feed.bestScore')) + ' <b>' + best + '</b></span><span>👤 ' + esc(d.creator === 'YOU' ? t('rank.you') : d.creator) + '</span><span>▶ ' + fmt(st.plays) + '</span><span>❤ ' + fmt(st.likes) + '</span></div>' +
        '<div class="safe-line"><span class="safe-badge">🛡 ' + esc(t('comm.safeBadge')) + '</span><span class="safe-note">' + esc(t('comm.safeNote')) + '</span></div>' +
        '</div>' +
        '<div class="fc-actions">' +
        '<button type="button" class="btn btn-primary btn-play" data-act="play" data-id="' + d.id + '">▶ ' + esc(t('common.play')) + '</button>' +
        '<button type="button" class="btn btn-ghost btn-share" data-act="share" data-id="' + d.id + '">📤 ' + esc(t('common.share')) + ' <b data-share-count>' + state.shares.count + '/' + limit + '</b></button>' +
        '<button type="button" class="btn btn-ghost icon-btn like-btn' + (liked ? ' liked' : '') + '" data-act="like" data-id="' + d.id + '" aria-label="like">' + (liked ? '❤' : '🤍') + '</button>' +
        '</div></article>';
    });
    html += '</div>';
    main.innerHTML = html;
    fitFeed();
    main.querySelectorAll('.genre-filter .chip').forEach(function (b) { b.addEventListener('click', function () { ui.feedFilter = b.getAttribute('data-filter'); BT.sfx('click'); render(); }); });
    main.querySelectorAll('[data-act="play"]').forEach(function (b) { b.addEventListener('click', function () { playGame(b.getAttribute('data-id')); }); });
    main.querySelectorAll('[data-act="share"]').forEach(function (b) { b.addEventListener('click', function () { onShareClick(b.getAttribute('data-id')); }); });
    main.querySelectorAll('[data-act="like"]').forEach(function (b) { b.addEventListener('click', function () { toggleLike(b.getAttribute('data-id')); }); });
  }

  function updateShareUI() {
    var main = document.getElementById('main'); if (!main) return;
    var limit = shareLimit(), left = Math.max(0, limit - state.shares.count);
    main.querySelectorAll('[data-share-count]').forEach(function (e) { e.textContent = state.shares.count + '/' + limit; });
    var sl = document.getElementById('shareLeft'); if (sl) sl.textContent = t('feed.left', { n: left });
  }
  function toggleLike(id) {
    if (state.likes[id]) delete state.likes[id]; else state.likes[id] = true;
    BT.save(); BT.sfx('coin'); rerenderKeepScroll();
  }
  function onShareClick(defId) {
    if (state.shares.count >= shareLimit()) { openLimitModal(defId); return; }
    openFriendPicker(defId);
  }
  function openLimitModal(defId) {
    if (state.pro) { openFriendPicker(defId); return; }
    var body = '<p>' + esc(t('feed.limitBody')) + '</p>' +
      '<div class="killer-banner"><b>💡 ' + esc(t('pro.killer', { price: BT.priceInfo().monthly })) + '</b><small>' + esc(t('pro.killerSub')) + '</small></div>' +
      '<div class="limit-bar"><b>' + state.shares.count + '/' + shareLimit() + '</b><span>' + esc(t('pro.statusFree')) + '</span></div>' +
      (state.adShares.n < 3
        ? '<button type="button" class="btn btn-ad btn-block" id="mAdShare">🎬 ' + esc(t('ad.watchShare')) + ' <small>(' + state.adShares.n + '/3)</small></button>'
        : '<div class="notice">⚠️ ' + esc(t('ad.shareCap')) + '</div>') +
      '<div class="notice">⚠️ ' + esc(t('notice.ad.b')) + '</div>';
    var m = BT.modal({
      title: t('feed.limitTitle'), body: body, buttons: [
        { label: '👑 ' + t('feed.upgrade'), kind: 'primary', testid: 'limitUpgrade', onClick: function (close) { close(); openProPurchaseModal('share'); } },
        { label: t('common.close'), kind: 'ghost' }
      ]
    });
    var adBtn = m.card.querySelector('#mAdShare');
    if (adBtn) adBtn.addEventListener('click', function () {
      m.close();
      BT.rewardedAd(function () {
        state.adShares.n++; BT.save(); BT.toast(t('ad.rewardShare')); BT.sfx('coin');
        openFriendPicker(defId);
      });
    });
  }
  function openFriendPicker(defId) {
    var fr = state.friends;
    if (!fr.length) { BT.toast(t('feed.noFriends')); return; }
    var body = '<div class="pick-list">' + fr.map(function (f, i) {
      return '<button type="button" class="pick-item" data-i="' + i + '"><span class="avatar">' + esc((f.name || '?').slice(0, 1).toUpperCase()) + '</span><span class="pick-name">' + esc(f.name) + '<small>' + esc(f.code) + '</small></span><span class="pick-go">📤</span></button>';
    }).join('') + '</div>';
    var m = BT.modal({ title: t('feed.chooseFriend'), body: body, buttons: [{ label: t('common.cancel'), kind: 'ghost' }] });
    m.card.querySelectorAll('.pick-item').forEach(function (b) {
      b.addEventListener('click', function () {
        var f = fr[Number(b.getAttribute('data-i'))];
        state.shares.count++; state.mySharesTotal++; BT.save();
        m.close(); BT.sfx('unlock');
        BT.toast(t('feed.shareOk', { name: f.name, n: state.shares.count, max: shareLimit() }));
        updateShareUI();
      });
    });
  }

  /* =========================================================
     CREATE TAB — AI prompt game maker + genre tips
     ========================================================= */
  function recentCreatedHtml() {
    var list = state.created.slice(0, 8);
    if (!list.length) return '<div class="empty-line">' + esc(t('create.noRecent')) + '</div>';
    return '<div class="recent-list">' + list.map(function (c) {
      var d = { id: c.id, seed: false, spec: c.spec, prompt: c.prompt };
      return '<div class="recent-item"><span class="ri-emoji">' + EMOJI[c.spec.engine] + '</span><div class="ri-info"><b>' + esc(gameName(d)) + '</b><small>' + esc(gamePrompt(d)) + '</small></div>' +
        (c.published ? '<span class="mini-badge">✔ ' + esc(t('comm.registered')) + '</span>' : '') +
        '<button type="button" class="btn btn-ghost btn-sm" data-recentplay="' + c.id + '">▶</button></div>';
    }).join('') + '</div>';
  }
  function genResultHtml() {
    var c = null; for (var i = 0; i < state.created.length; i++) if (state.created[i].id === ui.lastGen) c = state.created[i];
    if (!c) return '';
    var d = { id: c.id, seed: false, spec: c.spec, prompt: c.prompt };
    return '<section class="card gen-result" id="genResultCard">' +
      '<div class="gr-head"><h3>✅ ' + esc(t('create.done')) + '</h3><span class="safe-badge">🛡 ' + esc(t('comm.safeBadge')) + '</span></div>' +
      '<div class="gr-name">' + EMOJI[c.spec.engine] + ' ' + esc(gameName(d)) + '</div>' +
      (c.credit ? '<div class="credit-line">✨ ' + esc(t('credit.remixed', { name: c.credit })) + '</div>' : '') +
      '<p class="gr-desc">' + esc(gameDesc(d)) + '</p>' +
      '<div class="fc-tags"><span class="tag">' + esc(t('create.engine')) + ': ' + esc(t('game.engine.' + c.spec.engine)) + '</span><span class="tag">' + esc(t('create.theme')) + ': ' + esc(t('theme.' + c.spec.theme)) + '</span><span class="tag">' + esc(t('game.diff' + c.spec.difficulty)) + '</span><span class="tag">🎮 ' + esc(t('ctrl.badge')) + '</span></div>' +
      '<details class="spec-box"><summary>' + esc(t('comm.specLabel')) + '</summary><pre>' + esc(JSON.stringify(c.spec)) + '</pre></details>' +
      '<div class="gr-actions">' +
      '<button type="button" class="btn btn-primary btn-lg btn-block" data-act="gplay" data-id="' + c.id + '">' + esc(t('create.playNow')) + '</button>' +
      '<div class="gr-row">' +
      '<button type="button" class="btn btn-ghost" data-act="gfeed">📜 ' + esc(t('create.toFeed')) + '</button>' +
      (c.published ? '<span class="btn btn-ghost is-done">✔ ' + esc(t('comm.registered')) + '</span>' : '<button type="button" class="btn btn-ghost" data-act="gpublish" data-id="' + c.id + '">📢 ' + esc(t('create.publish', { n: 10 })) + '</button>') +
      '<button type="button" class="btn btn-ghost btn-export" data-act="gexport" data-id="' + c.id + '">📤 ' + esc(t('export.btn')) + '</button>' +
      '<button type="button" class="btn btn-ghost" data-act="gagain">✏️ ' + esc(t('create.again')) + '</button>' +
      '</div></div>' +
      '<div class="notice">⚠️ ' + esc(t('notice.create.b')) + '</div>' +
      '</section>';
  }
  function renderCreate(main) {
    var g = ui.createGenre;
    main.innerHTML = '<div class="view-head"><div><h2>' + esc(t('create.title')) + '</h2><p class="sub">' + esc(t('create.sub')) + '</p></div></div>' +
      '<section class="card prompt-card">' +
      '<label class="field-label" for="promptInput">' + esc(t('feed.prompt')) + '</label>' +
      '<textarea id="promptInput" class="prompt-input" rows="2" maxlength="120" placeholder="' + esc(t('create.ph')) + '">' + esc(ui.createDraft) + '</textarea>' +
      '<div class="preset-row">' + [1, 2, 3, 4].map(function (n) {
        var ex = t('create.preset' + n);
        return '<button type="button" class="chip fill-chip" data-fill="' + esc(ex) + '">✨ ' + esc(ex) + '</button>';
      }).join('') + '</div>' +
      '<button type="button" class="btn btn-primary btn-lg btn-block" id="genBtn">' + esc(t('create.btn')) + '</button>' +
      '<div class="device-line">📱 ' + esc(t('create.deviceFor', { tier: t('tier.' + tierKey() + '.name') })) + ' · ' + esc(t('create.tierOpt', { opt: t('tier.' + tierKey() + '.opt') })) + '</div>' +
      '</section>' +
      '<section class="card genre-tips">' +
      '<h3>🧭 ' + esc(t('create.genreTitle')) + '</h3>' +
      '<div class="chips row-scroll genre-tabs">' + ['shoot', 'jump', 'brick', 'survival', 'coin'].map(function (x) {
        return '<button type="button" class="chip' + (g === x ? ' active' : '') + '" data-genre="' + x + '">' + esc(t('genre.' + x)) + '</button>';
      }).join('') + '</div>' +
      '<div class="tip-box"><div class="tip-formula">💡 ' + esc(t('create.formula')) + '</div><p class="tip-text">' + esc(t('create.tip.' + g)) + '</p>' +
      '<div class="ex-list">' + [1, 2, 3].map(function (n) {
        var ex = t('create.ex.' + g + '.' + n);
        return '<button type="button" class="ex-btn fill-chip" data-fill="' + esc(ex) + '"><span>➕</span> ' + esc(ex) + '</button>';
      }).join('') + '</div></div>' +
      '<div class="notice">⚠️ ' + esc(t('notice.create.b')) + '</div>' +
      '</section>' +
      '<div id="genResult">' + genResultHtml() + '</div>' +
      '<section class="card llm-note"><h3>⚡ ' + esc(t('create.llmTitle')) + '</h3><p>' + esc(t('create.llmBody')) + '</p></section>' +
      '<section class="recent"><h3>' + esc(t('create.recent')) + '</h3>' + recentCreatedHtml() + '</section>';

    function fillPrompt(v) {
      var ta = document.getElementById('promptInput'); if (!ta) return;
      ta.value = v; ui.createDraft = v; ui.remixCredit = null; BT.sfx('click');
      try { ta.focus(); ta.setSelectionRange(v.length, v.length); } catch (e) { }
    }
    main.querySelectorAll('.fill-chip').forEach(function (b) { b.addEventListener('click', function () { fillPrompt(b.getAttribute('data-fill')); }); });
    var ta = main.querySelector('#promptInput'); if (ta) ta.addEventListener('input', function () { ui.createDraft = ta.value; });
    main.querySelectorAll('.genre-tabs .chip').forEach(function (b) { b.addEventListener('click', function () { ui.createGenre = b.getAttribute('data-genre'); BT.sfx('click'); render(); }); });
    var genBtn = main.querySelector('#genBtn'); if (genBtn) genBtn.addEventListener('click', doGenerate);
    main.querySelectorAll('[data-recentplay]').forEach(function (b) { b.addEventListener('click', function () { playGame(b.getAttribute('data-recentplay')); }); });
    bindGenResult(main);
  }
  function bindGenResult(root) {
    root.querySelectorAll('[data-act="gplay"]').forEach(function (b) { b.addEventListener('click', function () { playGame(b.getAttribute('data-id')); }); });
    root.querySelectorAll('[data-act="gfeed"]').forEach(function (b) { b.addEventListener('click', function () { ui.tab = 'play'; ui.feedFilter = 'all'; render(); setTimeout(function () { var el = document.querySelector('.feed-card[data-id="' + state.created[0].id + '"]'); if (el && el.scrollIntoView) try { el.scrollIntoView({ block: 'start' }); } catch (e) { } }, 50); }); });
    root.querySelectorAll('[data-act="gpublish"]').forEach(function (b) { b.addEventListener('click', function () {
      var id = b.getAttribute('data-id'), c = null; for (var i = 0; i < state.created.length; i++) if (state.created[i].id === id) c = state.created[i];
      if (c && !c.published) { c.published = true; BT.save(); BT.addCoins(10); BT.sfx('unlock'); BT.toast(t('create.published')); render(); }
    }); });
    root.querySelectorAll('[data-act="gexport"]').forEach(function (b) { b.addEventListener('click', function () { openExportModal(b.getAttribute('data-id')); }); });
    root.querySelectorAll('[data-act="gagain"]').forEach(function (b) { b.addEventListener('click', function () { ui.lastGen = null; var ta = document.getElementById('promptInput'); if (ta) { try { ta.focus(); } catch (e) { } ta.scrollIntoView({ block: 'center' }); } else render(); var gr = document.getElementById('genResult'); if (gr) gr.innerHTML = ''; }); });
  }
  function doGenerate() {
    var ta = document.getElementById('promptInput'); var text = ta ? (ta.value || '').trim() : '';
    if (!text) { BT.toast(t('create.empty')); return; }
    var btn = document.getElementById('genBtn'); btn.disabled = true; btn.textContent = t('create.generating'); btn.classList.add('busy');
    setTimeout(function () {
      var spec = G.parsePrompt(text, state.controls);
      var c = { id: 'g' + Date.now().toString(36), spec: spec, prompt: text, ts: Date.now(), published: false, credit: ui.remixCredit || null };
      state.created.unshift(c); BT.save(); BT.addCoins(3);
      ui.lastGen = c.id; ui.createDraft = ''; ui.remixCredit = null; BT.sfx('unlock');
      BT.toast(t('create.reward', { n: 3 }));
      render();
      setTimeout(function () { var el = document.getElementById('genResult'); if (el && el.scrollIntoView) try { el.scrollIntoView({ block: 'start' }); } catch (e) { } }, 30);
    }, 460);
  }

  /* =========================================================
     COMMUNITY TAB — prompts / safe spec / ranking
     ========================================================= */
  function commPromptsHtml() {
    var html = '<div class="notice notice-ad">🛡 ' + esc(t('comm.safeBadge')) + ' · ' + esc(t('comm.safeNote')) + '</div>';
    html += '<h3 class="sec-title">🔥 ' + esc(t('comm.popular')) + '</h3><div class="prompt-list">';
    PROMPTS.forEach(function (p) {
      var un = promptUnlocked(p), spec = promptSpec(p), sp = JSON.stringify(spec);
      html += '<article class="prompt-card" data-pid="' + p.id + '">' +
        '<div class="pc-head"><h4>' + esc(t('comm.' + p.id + '.t')) + '</h4><span class="safe-badge">🛡 ' + esc(t('comm.safeBadge')) + '</span></div>' +
        '<p class="pc-desc">' + esc(t('comm.' + p.id + '.d')) + '</p>' +
        (un
          ? '<blockquote class="pc-q">“' + esc(t('comm.' + p.id + '.q')) + '”</blockquote>' +
          '<details class="spec-box"><summary>' + esc(t('comm.specLabel')) + '</summary><pre>' + esc(sp) + '</pre></details>' +
          '<div class="pc-meta">' + esc(t('comm.usedBy', { n: fmt(p.uses) })) + ' · ' + p.cost + ' 🪙 · <b class="unlocked-tag">🔓 ' + esc(t('comm.unlocked')) + '</b></div>' +
          '<div class="pc-actions">' +
          '<button type="button" class="btn btn-ghost btn-sm" data-pact="copy" data-id="' + p.id + '">📋 ' + esc(t('comm.copyPrompt')) + '</button>' +
          '<button type="button" class="btn btn-ghost btn-sm" data-pact="spec" data-id="' + p.id + '">🛡 ' + esc(t('comm.specCopy')) + '</button>' +
          '<button type="button" class="btn btn-ghost btn-sm" data-pact="remix" data-id="' + p.id + '">✨ ' + esc(t('comm.remix')) + '</button>' +
          '<button type="button" class="btn btn-primary btn-sm" data-pact="import" data-id="' + p.id + '">📥 ' + esc(t('comm.importBtn')) + '</button>' +
          '</div>'
          : '<div class="pc-locked">🔒 ' + esc(t('comm.lockedHint')) + '</div>' +
          '<div class="pc-meta">' + esc(t('comm.usedBy', { n: fmt(p.uses) })) + ' · <b>' + p.cost + ' 🪙</b></div>' +
          '<div class="pc-actions">' +
          '<button type="button" class="btn btn-primary btn-sm" data-pact="unlock" data-id="' + p.id + '">🔓 ' + esc(t('comm.unlock', { n: p.cost })) + '</button>' +
          (state.pro ? '' : '<button type="button" class="btn btn-ad btn-sm" data-pact="adunlock" data-id="' + p.id + '">🎬 ' + esc(t('comm.freeWatch')) + '</button>') +
          '</div>') +
        '<div class="safe-note">🛡 ' + esc(t('comm.safeNote')) + '</div>' +
        '</article>';
    });
    html += '</div>';

    html += '<section class="card import-card"><h3>📥 ' + esc(t('comm.importTitle')) + '</h3>' +
      '<textarea id="specInput" class="prompt-input mono" rows="3" maxlength="900" placeholder="' + esc(t('comm.importPh')) + '"></textarea>' +
      '<button type="button" class="btn btn-primary btn-block" id="importBtn">' + esc(t('comm.importBtn')) + '</button>' +
      '<div class="hint-line">🛡 ' + esc(t('comm.safeNote')) + '</div>' +
      '<div class="notice">⚠️ ' + esc(t('notice.community.b')) + '</div></section>';

    html += '<h3 class="sec-title">📝 ' + esc(t('comm.mine')) + '</h3>';
    if (!state.created.length) html += '<div class="empty-line">' + esc(t('comm.noMine')) + '</div>';
    else {
      html += '<div class="mine-list">' + state.created.map(function (c) {
        var d = { id: c.id, seed: false, spec: c.spec, prompt: c.prompt };
        return '<article class="prompt-card mine-card"><div class="pc-head"><h4>' + EMOJI[c.spec.engine] + ' ' + esc(gameName(d)) + '</h4><span class="safe-badge">🛡 ' + esc(t('comm.safeBadge')) + '</span></div>' +
          '<p class="pc-desc">“' + esc(gamePrompt(d)) + '”' + (c.credit ? ' <span class="credit-tag">✨ ' + esc(t('credit.origin', { name: c.credit })) + '</span>' : '') + '</p>' +
          '<details class="spec-box"><summary>' + esc(t('comm.specLabel')) + '</summary><pre>' + esc(JSON.stringify(c.spec)) + '</pre></details>' +
          '<div class="pc-meta">' + esc(t('game.diff' + c.spec.difficulty)) + ' · ' + (c.published ? '<b>✔ ' + esc(t('comm.registered')) + ' · 15 🪙</b>' : '<span>' + esc(t('comm.registeredTag')) + '</span>') + ' · ' + esc(t('comm.safeNote')) + '</div>' +
          '<div class="pc-actions"><button type="button" class="btn btn-primary btn-sm" data-mplay="' + c.id + '">▶ ' + esc(t('common.play')) + '</button>' +
          (c.published ? '' : '<button type="button" class="btn btn-ghost btn-sm" data-mpub="' + c.id + '">📢 ' + esc(t('comm.register', { n: 10 })) + '</button>') +
          '<button type="button" class="btn btn-ghost btn-sm btn-export" data-mexport="' + c.id + '">📤 ' + esc(t('export.btn')) + '</button></div></article>';
      }).join('') + '</div>';
    }
    return html;
  }

  function commRankHtml() {
    var period = ui.rankPeriod;
    var defs = allDefs().map(function (d) { var s = periodOf(d, period); return { d: d, plays: s.plays, likes: s.likes }; });
    defs.sort(function (a, b) { return (b.plays + b.likes * 8) - (a.plays + a.likes * 8); });
    var top = defs.slice(0, 12);
    var html = '<div class="seg-tabs period-tabs" role="tablist">' + ['day', 'week', 'month'].map(function (p) {
      return '<button type="button" class="seg' + (period === p ? ' active' : '') + '" data-period="' + p + '">' + esc(t('rank.' + p)) + '</button>';
    }).join('') + '</div>';
    html += '<h3 class="sec-title">🔥 ' + esc(t('rank.games')) + '</h3><ol class="rank-list">';
    top.forEach(function (x, i) {
      var d = x.d, liked = !!state.likes[d.id];
      html += '<li class="rank-row' + (i < 3 ? ' top' + (i + 1) : '') + '">' +
        '<span class="rank-num">' + (i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : (i + 1)) + '</span>' +
        '<span class="rank-emoji">' + EMOJI[d.spec.engine] + '</span>' +
        '<div class="rank-info"><b>' + esc(gameName(d)) + (i === 0 ? ' <span class="hot-badge">' + esc(t('rank.badgeHot')) + '</span>' : '') + '</b>' +
        '<small>' + esc(t('genre.' + d.spec.genre)) + ' · ▶ ' + esc(t('rank.plays', { n: fmt(x.plays) })) + ' · ❤ ' + esc(t('rank.likes', { n: fmt(x.likes) })) + '</small></div>' +
        '<button type="button" class="btn btn-ghost icon-btn like-btn' + (liked ? ' liked' : '') + '" data-rlike="' + d.id + '" aria-label="like">' + (liked ? '❤' : '🤍') + '</button>' +
        '<button type="button" class="btn btn-primary btn-sm" data-rplay="' + d.id + '">▶ ' + esc(t('rank.playBtn')) + '</button>' +
        '</li>';
    });
    html += '</ol>';

    // creators
    var creators = {};
    SEEDS.forEach(function (s) {
      var b = s.base[period];
      if (!creators[s.creator]) creators[s.creator] = { name: s.creator, games: 0, plays: 0, likes: 0, shares: 0, coins: 0 };
      var c = creators[s.creator]; c.games++; c.plays += b[0]; c.likes += b[1]; c.shares += Math.round(b[1] * 0.7); c.coins += Math.round(b[1] * 0.25);
    });
    var mine = { name: t('rank.you'), you: true, games: state.created.length, plays: 0, likes: 0, shares: state.mySharesTotal, coins: state.coins };
    state.created.forEach(function (c) { mine.plays += Number(state.plays[c.id] || 0); if (state.likes[c.id]) mine.likes++; });
    var arr = Object.keys(creators).map(function (k) { return creators[k]; });
    arr.push(mine);
    arr.sort(function (a, b) { return (b.likes * 8 + b.plays + b.shares * 3) - (a.likes * 8 + a.plays + a.shares * 3); });
    html += '<h3 class="sec-title">⭐ ' + esc(t('rank.creators')) + '</h3><ol class="rank-list creators">';
    arr.forEach(function (c, i) {
      html += '<li class="rank-row' + (c.you ? ' you' : '') + (i < 3 ? ' top' + (i + 1) : '') + '">' +
        '<span class="rank-num">' + (i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : (i + 1)) + '</span>' +
        '<span class="avatar sm">' + esc((c.name || '?').slice(0, 1).toUpperCase()) + '</span>' +
        '<div class="rank-info"><b>' + esc(c.name) + (c.you ? ' <span class="hot-badge you-badge">YOU</span>' : '') + '</b>' +
        '<small><span class="cr-badge">🎮 ' + esc(t('rank.gamesBadge', { n: c.games })) + '</span> <span class="cr-badge">📤 ' + esc(t('rank.sharesBadge', { n: fmt(c.shares) })) + '</span> <span class="cr-badge">❤ ' + esc(t('rank.likesBadge', { n: fmt(c.likes) })) + '</span> <span class="cr-badge coin">🪙 ' + esc(t('rank.coinBadge', { n: fmt(c.coins) })) + '</span></small></div>' +
        '</li>';
    });
    html += '</ol>';
    return html;
  }

  function renderCommunity(main) {
    var html = '<div class="view-head"><div><h2>' + esc(t('comm.title')) + '</h2><p class="sub">' + esc(t('comm.sub')) + '</p></div></div>' +
      '<div class="seg-tabs" role="tablist">' +
      '<button type="button" class="seg' + (ui.commView === 'prompts' ? ' active' : '') + '" data-cview="prompts">📚 ' + esc(t('comm.tabPrompts')) + '</button>' +
      '<button type="button" class="seg' + (ui.commView === 'rank' ? ' active' : '') + '" data-cview="rank">🏆 ' + esc(t('comm.tabRank')) + '</button>' +
      '</div>';
    html += ui.commView === 'prompts' ? commPromptsHtml() : commRankHtml();
    main.innerHTML = html;
    main.querySelectorAll('[data-cview]').forEach(function (b) { b.addEventListener('click', function () { ui.commView = b.getAttribute('data-cview'); BT.sfx('click'); render(); }); });
    main.querySelectorAll('[data-period]').forEach(function (b) { b.addEventListener('click', function () { ui.rankPeriod = b.getAttribute('data-period'); BT.sfx('click'); render(); }); });
    main.querySelectorAll('[data-rplay]').forEach(function (b) { b.addEventListener('click', function () { playGame(b.getAttribute('data-rplay')); }); });
    main.querySelectorAll('[data-rlike]').forEach(function (b) { b.addEventListener('click', function () { toggleLike(b.getAttribute('data-rlike')); }); });
    if (ui.commView === 'prompts') bindCommPrompts(main);
  }
  function bindCommPrompts(main) {
    function pById(id) { for (var i = 0; i < PROMPTS.length; i++) if (PROMPTS[i].id === id) return PROMPTS[i]; return null; }
    main.querySelectorAll('[data-pact]').forEach(function (b) {
      b.addEventListener('click', function () {
        var act = b.getAttribute('data-pact'), p = pById(b.getAttribute('data-id')); if (!p) return;
        if (act === 'unlock') {
          if (state.coins < p.cost) { BT.toast(t('comm.notEnough')); return; }
          BT.addCoins(-p.cost); state.unlocked.push(p.id); BT.save(); BT.sfx('unlock'); BT.toast(t('comm.unlockedToast')); render();
        } else if (act === 'adunlock') {
          BT.rewardedAd(function () { if (state.adUnlocked.indexOf(p.id) < 0) state.adUnlocked.push(p.id); BT.save(); BT.toast(t('ad.rewardPrompt')); render(); });
        } else if (act === 'copy') {
          copyText(t('comm.' + p.id + '.q'), t('comm.copied'));
        } else if (act === 'spec') {
          copyText(JSON.stringify(promptSpec(p)), t('comm.copied'));
        } else if (act === 'remix') {
          ui.createDraft = t('comm.' + p.id + '.q'); ui.remixCredit = p.creator || null; ui.tab = 'create'; render(); BT.toast(t('comm.remixSet') + (p.creator ? ' · ' + t('credit.origin', { name: p.creator }) : ''));
        } else if (act === 'import') {
          importSpecToMine(promptSpec(p));
        }
      });
    });
    var imp = main.querySelector('#importBtn');
    if (imp) imp.addEventListener('click', function () {
      var ta = main.querySelector('#specInput'); var val = ta ? (ta.value || '').trim() : '';
      if (!val) return;
      var res = G.sanitizeGameSpec(val);
      if (!res.ok) { BT.sfx('hit'); BT.toast(t('comm.importBlocked') + ' (' + res.error + ')'); return; }
      importSpecToMine(res.spec);
      if (ta) ta.value = '';
    });
    main.querySelectorAll('[data-mplay]').forEach(function (b) { b.addEventListener('click', function () { playGame(b.getAttribute('data-mplay')); }); });
    main.querySelectorAll('[data-mpub]').forEach(function (b) { b.addEventListener('click', function () {
      var id = b.getAttribute('data-mpub'), c = null; for (var i = 0; i < state.created.length; i++) if (state.created[i].id === id) c = state.created[i];
      if (c && !c.published) { c.published = true; BT.save(); BT.addCoins(10); BT.sfx('unlock'); BT.toast(t('create.published')); render(); }
    }); });
    main.querySelectorAll('[data-mexport]').forEach(function (b) { b.addEventListener('click', function () { openExportModal(b.getAttribute('data-mexport')); }); });
  }
  function importSpecToMine(spec) {
    var res = G.sanitizeGameSpec(Object.assign({}, spec, { controls: state.controls }));
    if (!res.ok) { BT.toast(t('comm.importBlocked')); return; }
    var c = { id: 'g' + Date.now().toString(36), spec: res.spec, prompt: '[SAFE SPEC] ' + t('game.engine.' + res.spec.engine), ts: Date.now(), published: false };
    state.created.unshift(c); BT.save(); BT.sfx('unlock'); BT.toast(t('comm.importOk')); render();
  }

  /* =========================================================
     MORE TAB — friends/specs | coin·PRO | guide (notices)
     ========================================================= */
  function cmpTableHtml() {
    var rows = [
      ['pro.cmpExt', 'pro.cmpExtFree', 'pro.cmpExtPro'],
      ['pro.cmpSaves', 'pro.cmpSavesFree', 'pro.cmpSavesPro'],
      ['pro.cmpSpeed', 'pro.cmpSpeedFree', 'pro.cmpSpeedPro'],
      ['pro.cmpFilter', 'pro.cmpFilterFree', 'pro.cmpFilterPro'],
      ['pro.cmpCheat', 'pro.cmpCheatFree', 'pro.cmpCheatPro'],
      ['pro.cmpKeys', 'pro.cmpKeysFree', 'pro.cmpKeysPro']
    ];
    return '<table class="cmp-table"><thead><tr><th>' + esc(t('pro.cmpFeature')) + '</th><th>' + esc(t('pro.cmpFree')) + '</th><th class="pro-col">' + esc(t('pro.cmpPro')) + '</th></tr></thead><tbody>' +
      rows.map(function (r) { return '<tr><td>' + esc(t(r[0])) + '</td><td>' + esc(t(r[1])) + '</td><td class="pro-col">' + esc(t(r[2])) + '</td></tr>'; }).join('') +
      '</tbody></table>';
  }
  function renderMore(main) {
    var html = '<div class="seg-tabs more-tabs" role="tablist">' +
      '<button type="button" class="seg' + (ui.moreView === 'friends' ? ' active' : '') + '" data-mview="friends">👥 ' + esc(t('more.friends')) + '</button>' +
      '<button type="button" class="seg' + (ui.moreView === 'pro' ? ' active' : '') + '" data-mview="pro">🪙 ' + esc(t('more.pro')) + '</button>' +
      '<button type="button" class="seg' + (ui.moreView === 'guide' ? ' active' : '') + '" data-mview="guide">📢 ' + esc(t('more.guide')) + '</button>' +
      '</div><div id="moreBody"></div>';
    main.innerHTML = html;
    main.querySelectorAll('[data-mview]').forEach(function (b) { b.addEventListener('click', function () { ui.moreView = b.getAttribute('data-mview'); BT.sfx('click'); render(); }); });
    var body = main.querySelector('#moreBody');
    if (ui.moreView === 'friends') renderFriends(body);
    else if (ui.moreView === 'pro') renderPro(body);
    else renderGuide(body);
  }

  function renderFriends(root) {
    var fr = state.friends, ti = state.tierInfo || {};
    var html = '<section class="card code-card"><div class="code-label">' + esc(t('friends.myCode')) + '</div>' +
      '<div class="code-row"><b id="myCode">' + esc(state.myCode) + '</b><button type="button" class="btn btn-primary btn-sm" id="copyCode">📋 ' + esc(t('friends.copyCode')) + '</button></div></section>';
    html += '<section class="card"><h3>➕ ' + esc(t('friends.addTitle')) + '</h3>' +
      '<div class="add-row"><input id="friendInput" class="text-input" type="text" maxlength="8" placeholder="' + esc(t('friends.addPh')) + '" autocapitalize="characters" autocomplete="off"><button type="button" class="btn btn-primary" id="addFriendBtn">' + esc(t('friends.addBtn')) + '</button></div>' +
      '<div class="notice notice-soft">' + esc(t('notice.community.b')) + '</div></section>';
    html += '<section class="card"><h3>👥 ' + esc(t('friends.list', { n: fr.length })) + '</h3>';
    if (!fr.length) html += '<div class="empty-line">' + esc(t('friends.emptyFriends')) + '</div>';
    else html += '<ul class="friend-list">' + fr.map(function (f, i) {
      return '<li class="friend-item"><span class="avatar">' + esc((f.name || '?').slice(0, 1).toUpperCase()) + '</span><div class="friend-info"><b>' + esc(f.name) + (f.sample ? ' <span class="mini-badge">' + esc(t('friends.sample')) + '</span>' : '') + '</b><small>' + esc(f.code) + '</small></div><button type="button" class="btn btn-ghost btn-sm" data-delfriend="' + i + '">' + esc(t('common.delete')) + '</button></li>';
    }).join('') + '</ul>';
    html += '</section>';

    var tk = tierKey();
    html += '<section class="card spec-card"><h3>📱 ' + esc(t('friends.specTitle')) + '</h3><p class="sub">' + esc(t('friends.specSub')) + '</p>' +
      '<div class="tier-banner tier-' + tk + '"><span class="tier-label">' + esc(t('friends.tierNow')) + '</span><span class="tier-name">' + esc(t('tier.' + tk + '.name')) + '</span><span class="tier-cap">' + esc(t('tier.' + tk + '.cap')) + '</span></div>' +
      '<div class="spec-grid">' +
      '<div class="spec-item"><small>' + esc(t('friends.mem')) + '</small><b>' + (ti.mem ? esc(t('friends.memVal', { v: ti.mem })) : esc(t('friends.unknown'))) + '</b></div>' +
      '<div class="spec-item"><small>' + esc(t('friends.cores')) + '</small><b>' + (ti.cores ? esc(t('friends.coreVal', { v: ti.cores })) : esc(t('friends.unknown'))) + '</b></div>' +
      '<div class="spec-item"><small>' + esc(t('friends.res')) + '</small><b>' + esc(ti.res || '—') + '</b></div>' +
      '<div class="spec-item"><small>' + esc(t('friends.dpr')) + '</small><b>×' + (ti.dpr || 1) + '</b></div>' +
      '<div class="spec-item wide"><small>' + esc(t('friends.fps')) + '</small><b>' + (ti.fps ? esc(t('friends.fpsVal', { fps: ti.fps, s: ti.score })) : '…') + '</b></div>' +
      '</div>' +
      '<button type="button" class="btn btn-ghost btn-block" id="retestBtn">🔄 ' + esc(t('friends.retest')) + '</button>' +
      '<h4 class="sub-title">' + esc(t('friends.tierTable')) + '</h4><div class="tier-table">' + ['lite', 'std', 'ultra'].map(function (k) {
        return '<div class="tier-row' + (tk === k ? ' current' : '') + '"><div class="tier-row-head"><b>' + esc(t('tier.' + k + '.name')) + '</b>' + (tk === k ? '<span class="mini-badge">●</span>' : '') + '</div><small>' + esc(t('tier.' + k + '.cap')) + '</small><small class="tier-opt">' + esc(t('friends.optTitle')) + ': ' + esc(t('tier.' + k + '.opt')) + '</small><small>' + esc(t('tier.' + k + '.best')) + '</small></div>';
      }).join('') + '</div></section>';

    root.innerHTML = html;
    root.querySelector('#copyCode').addEventListener('click', function () { copyText(state.myCode, t('friends.codeCopied')); });
    root.querySelector('#addFriendBtn').addEventListener('click', function () {
      var inp = root.querySelector('#friendInput'); var code = (inp.value || '').trim().toUpperCase();
      if (!/^AIB-[A-Z0-9]{4}$/.test(code)) { BT.toast(t('friends.invalid')); return; }
      if (state.friends.some(function (f) { return f.code === code; })) { BT.toast(t('friends.exists')); return; }
      if (code === state.myCode) { BT.toast(t('friends.invalid')); return; }
      state.friends.push({ code: code, name: 'Player ' + code.slice(4) }); BT.save(); BT.sfx('unlock'); BT.toast(t('friends.added')); render();
    });
    root.querySelectorAll('[data-delfriend]').forEach(function (b) { b.addEventListener('click', function () { var i = Number(b.getAttribute('data-delfriend')); state.friends.splice(i, 1); BT.save(); BT.toast(t('friends.removed')); render(); }); });
    root.querySelector('#retestBtn').addEventListener('click', function () { BT.toast('…', 600); computeTier().then(function () { render(); }); });
  }

  function renderPro(root) {
    var p = BT.priceInfo(), pro = state.pro, tk = BT.todayKey();
    var checkedIn = state.checkin === tk;
    var html = '<section class="balance-card"><div class="bal-label">' + esc(t('pro.balance')) + '</div><div class="bal-val">🪙 <b>' + fmt(state.coins) + '</b></div><div class="status-chip ' + (pro ? 'pro' : 'free') + '">' + (pro ? '👑 ' + esc(t('pro.statusPro')) : esc(t('pro.statusFree'))) + '</div></section>';
    html += '<section class="card checkin-card"><div class="ci-info"><h3>📅 ' + esc(t('pro.checkTitle')) + '</h3><p>' + esc(t('pro.checkBody')) + '</p></div><button type="button" class="btn btn-primary" id="checkinBtn"' + (checkedIn ? ' disabled' : '') + '>' + (checkedIn ? esc(t('pro.checkAlready')) : esc(t('pro.checkBtn'))) + '</button></section>';

    if (pro) {
      html += '<section class="card ad-card"><h3>🎬 ' + esc(t('ad.coinTitle')) + '</h3><p class="pro-no-ads">✨ ' + esc(t('ad.proNoAds')) + '</p><div class="notice notice-soft">⚠️ ' + esc(t('notice.ad.b')) + '</div></section>';
    } else {
      var used = state.adCoins.count, lim = 5;
      html += '<section class="card ad-card"><h3>🎬 ' + esc(t('ad.coinTitle')) + '</h3><p>' + esc(t('ad.coinBody')) + '</p>' +
        '<button type="button" class="btn btn-primary btn-block" id="adCoinBtn"' + (used >= lim ? ' disabled' : '') + '>' + (used >= lim ? esc(t('ad.limit', { n: used, max: lim })) : '🎬 ' + esc(t('ad.watchCoin', { n: used, max: lim }))) + '</button>' +
        '<div class="notice">⚠️ ' + esc(t('notice.ad.b')) + '</div></section>';
    }
    html += '<section class="card"><h3>🪙 ' + esc(t('pro.earnTitle')) + '</h3><ul class="earn-list">' + [1, 2, 3, 4, 5].map(function (n) { return '<li>' + esc(t('pro.earn' + n)) + '</li>'; }).join('') + '</ul><div class="notice">⚠️ ' + esc(t('notice.coin.b')) + '</div></section>';
    html += '<section class="card sound-row"><span>🔊 ' + esc(t('pro.sound')) + '</span><button type="button" class="toggle-btn' + (state.sound ? ' on' : '') + '" id="soundToggle" role="switch" aria-checked="' + (state.sound) + '">' + (state.sound ? esc(t('common.soundOn')) : esc(t('common.soundOff'))) + '</button></section>';

    if (pro) {
      html += '<section class="card pro-card active"><div class="pro-top"><span class="pro-crown">👑</span><span class="pro-name">' + esc(t('pro.name')) + '</span></div><h3>' + esc(t('pro.active')) + '</h3><p>' + esc(t('pro.activeBody')) + '</p><ul class="benefit-list">' + ['b1', 'b2', 'b3', 'b4', 'b5', 'b6'].map(function (k) { return '<li>✔ ' + esc(t('pro.' + k)) + '</li>'; }).join('') + '</ul>' + (isProdBuild() ? '' : '<button type="button" class="btn btn-ghost btn-block" id="cancelPro">' + esc(t('pro.cancel')) + '</button>') + (isProdBuild() ? '' : '<div class="notice">⚠️ ' + esc(t('notice.pro.b')) + '</div>') + '</section>';
    } else {
      html += '<section class="card pro-card"><div class="pro-top"><span class="pro-crown">👑</span><span class="pro-name">' + esc(t('pro.name')) + '</span><span class="save-badge">' + esc(t('pro.save')) + '</span></div>' +
        '<div class="discount-line">🎉 ' + esc(t('pro.discount')) + '</div>' +
        '<div class="price-row"><div class="price-orig"><s>' + esc(t('pro.original', { price: p.monthly })) + '</s></div><div class="price-now">' + p.first + '<small>' + esc(t('pro.perMonth')) + '</small></div><div class="price-note">' + esc(t('pro.first2', { price: p.first })) + ' · ' + esc(t('pro.priceAfter', { price: p.monthly })) + '</div></div>' +
        '<ul class="benefit-list">' + ['b1', 'b2', 'b3', 'b4', 'b5', 'b6'].map(function (k) { return '<li>✔ ' + esc(t('pro.' + k)) + '</li>'; }).join('') + '</ul>' +
        '<button type="button" class="btn btn-primary btn-lg btn-block" id="proBuyBtn">👑 ' + esc(t('pro.cta')) + '</button>' +
        '<button type="button" class="btn btn-ghost btn-block" id="proRestoreBtn">' + esc(t('pro.restore')) + '</button>' +
        (isProdBuild() ? '' : '<div class="notice">⚠️ ' + esc(t('notice.pro.b')) + '</div>') + '</section>';
    }
    if (!isProdBuild()) {
      html += '<section class="card test-card"><div class="test-row"><div><b>' + esc(t('pro.testTitle')) + '</b><small>' + esc(t('pro.testBody')) + '</small></div>' +
        '<button type="button" class="switch' + (pro ? ' on' : '') + '" id="proTestToggle" role="switch" aria-checked="' + pro + '" aria-label="' + esc(t('pro.ariaToggle')) + '"><span class="switch-knob"></span></button></div>' +
        '<div class="test-note">🧪 ' + esc(t('pro.testNote')) + '</div></section>';
    }
    html += '<section class="card cmp-card"><h3>⚖️ ' + esc(t('pro.cmpTitle')) + '</h3>' + cmpTableHtml() + '</section>';
    html += roadmapHtml();

    root.innerHTML = html;
    var ci = root.querySelector('#checkinBtn');
    if (ci) ci.addEventListener('click', function () { if (state.checkin === BT.todayKey()) return; state.checkin = BT.todayKey(); BT.save(); BT.addCoins(10); BT.sfx('coin'); BT.toast(t('pro.checkDone')); render(); });
    var acb = root.querySelector('#adCoinBtn');
    if (acb) acb.addEventListener('click', function () { if (state.adCoins.count >= 5) return; BT.rewardedAd(function () { state.adCoins.count++; BT.save(); BT.addCoins(30); BT.toast(t('ad.rewardCoin')); render(); }); });
    var st = root.querySelector('#soundToggle');
    if (st) st.addEventListener('click', function () { state.sound = !state.sound; BT.save(); BT.sfx('click'); render(); });
    var pb = root.querySelector('#proBuyBtn'); if (pb) pb.addEventListener('click', function () { openProPurchaseModal('pro'); });
    var pr = root.querySelector('#proRestoreBtn'); if (pr) pr.addEventListener('click', function () { window.PlayBillingBridge.restore().then(function () { BT.toast(t(isProdBuild() ? 'pro.restoredReal' : 'pro.restored')); }); });
    var cp = root.querySelector('#cancelPro'); if (cp) cp.addEventListener('click', function () { state.pro = false; BT.save(); BT.toast(t('pro.cancel')); render(); });
    var pt = root.querySelector('#proTestToggle');
    if (pt) pt.addEventListener('click', function () { state.pro = !state.pro; BT.save(); BT.sfx('unlock'); BT.toast(state.pro ? t('pro.statusPro') : t('pro.statusFree')); render(); });
  }

  function renderGuide(root) {
    var keys = ['emu', 'cheat', 'speed', 'create', 'community', 'coin', 'ad', 'pro'];
    root.innerHTML = '<div class="view-head"><div><h2>' + esc(t('notice.allTitle')) + '</h2><p class="sub">' + esc(t('notice.allSub')) + '</p></div></div>' +
      heroHtml() +
      '<section class="card offline-card"><span class="safe-badge">🛡 ' + esc(t('offline.badge')) + '</span><h3>📴 ' + esc(t('offline.title')) + '</h3><p>' + esc(t('offline.body')) + '</p></section>' +
      '<div class="guide-list">' + keys.map(function (k, i) {
        return '<section class="card guide-card"><h3>' + (i + 1) + '. ' + esc(t('notice.' + k + '.t')) + '</h3><p>' + esc(t('notice.' + k + '.b')) + '</p></section>';
      }).join('') + '</div>' + roadmapHtml();
    var hb = root.querySelector('#heroCopyBtn');
    if (hb) hb.addEventListener('click', function () { copyText(t('hero.share'), t('hero.copied')); });
  }

  function openProPurchaseModal(from) {
    var p = BT.priceInfo();
    var prodBuild = isProdBuild();
    var buyLine = t('pro.buyBody', { price: p.monthly });
    if (prodBuild) buyLine = buyLine.split('\n')[0]; /* production: 테스트 문구 줄은 제외 */
    var m = BT.modal({
      title: t('pro.buyTitle'), id: 'proBuyModal',
      body: '<div class="buy-box"><div class="killer-banner"><b>💡 ' + esc(t('pro.killer', { price: p.monthly })) + '</b><small>' + esc(t('pro.killerSub')) + '</small></div>' +
        '<div class="buy-prod">👑 ' + esc(t('pro.name')) + '</div>' +
        '<div class="buy-price"><s>' + esc(t('pro.original', { price: p.monthly })) + '</s> <b>' + esc(t('pro.first2', { price: p.first })) + '</b></div>' +
        '<p>' + esc(buyLine).replace(/\n/g, '<br>') + '</p>' +
        (isProdBuild() ? '' : '<div class="notice">⚠️ ' + esc(t('notice.pro.b')) + '</div>') + '</div>',
      buttons: [
        { label: '👑 ' + (prodBuild ? t('pro.cta') : t('pro.buyOk')), kind: 'primary', testid: 'proBuyOk', onClick: function (close) {
            close();
            window.PlayBillingBridge.purchase('aibit_pro_monthly').then(function (r) {
              if (r && r.ok) { state.pro = true; BT.save(); BT.sfx('unlock'); BT.toast(t(prodBuild ? 'pro.buyDoneReal' : 'pro.buyDone')); rerenderKeepScroll(); }
            });
          } },
        { label: t('common.cancel'), kind: 'ghost' }
      ]
    });
    return m;
  }

  /* =========================================================
     EXPORT — SAFE SPEC JSON (Free via rewarded ad / Pro unlimited) & standalone HTML5 (Pro)
     ========================================================= */
  function downloadFile(name, content, mime) {
    try {
      var blob = new Blob([content], { type: mime || 'application/octet-stream' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a'); a.href = url; a.download = name; a.style.display = 'none';
      document.body.appendChild(a); a.click();
      setTimeout(function () { try { a.remove(); URL.revokeObjectURL(url); } catch (e) { } }, 500);
      return true;
    } catch (e) { return false; }
  }
  function exportBaseName(def) {
    var n = gameName(def).replace(/[^\w\uac00-\ud7a3\-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32) || 'aibit-game';
    return 'aibit-' + n;
  }
  function doExportJson(id) {
    var def = findDef(id); if (!def) return;
    var ok = downloadFile(exportBaseName(def) + '.safe-spec.json', JSON.stringify(def.spec, null, 2), 'application/json');
    if (!ok) { BT.toast(t('export.fail')); return; }
    state.exports = Number(state.exports || 0) + 1; BT.save(); BT.sfx('unlock');
    BT.toast(t('export.doneJson'));
  }
  function standaloneBoot(spec, L) {
    var lines = [
      '(function(){',
      'var spec=' + JSON.stringify(spec) + '; var L=' + JSON.stringify(L) + ';',
      'var cv=document.getElementById("cv"), runner=null, coins=0, best=0;',
      'function tone(kind){try{var C=window.AudioContext||window.webkitAudioContext;if(!C)return;if(!tone.a)tone.a=new C();var a=tone.a;if(a.state==="suspended")a.resume();var f={coin:[880,1320],jump:[330,660],hit:[180,90],over:[330,110],clear:[523,1047],click:[520,620],laser:[900,500]}[kind]||[520,620];var t0=a.currentTime;var o=a.createOscillator(),g=a.createGain();o.type="square";o.frequency.setValueAtTime(f[0],t0);o.frequency.exponentialRampToValueAtTime(f[1],t0+0.12);g.gain.setValueAtTime(0.06,t0);g.gain.exponentialRampToValueAtTime(0.0001,t0+0.13);o.connect(g);g.connect(a.destination);o.start(t0);o.stop(t0+0.15);}catch(e){}}',
      'var over=document.getElementById("over");',
      'function newRun(){ if(runner){try{runner.stop();}catch(e){}} over.hidden=true; coins=0; document.getElementById("c").textContent="0"; runner=AIBIT_GAMES.createGame(cv,spec,{tier:"STANDARD",sfx:tone,haptic:function(){if(navigator.vibrate)navigator.vibrate(8);},onScore:function(s){document.getElementById("s").textContent=s;},onLives:function(n){document.getElementById("l").textContent=n;},onCoin:function(n){coins+=n;document.getElementById("c").textContent=coins;tone("coin");},onClear:function(){tone("clear");},onOver:function(res){if(res.score>best){best=res.score;document.getElementById("b").textContent=best;}document.getElementById("fs").textContent=res.score;document.getElementById("fc").textContent=coins;over.hidden=false;tone("over");}}); runner.start(); }',
      'document.getElementById("again").addEventListener("click",newRun);',
      'var ctrl=document.getElementById("ctrl"); var single=(spec.engine==="jumper");',
      'if(single){ctrl.innerHTML="<button data-key=jump>\u2b52 "+L.jump+"</button>";}else{ctrl.innerHTML="<button data-key=left>\u25c0</button><button data-key=right>\u25b6</button>";}',
      'Array.prototype.forEach.call(ctrl.querySelectorAll("[data-key]"),function(b){var k=b.getAttribute("data-key");function d(e){e.preventDefault();runner.setKey(k,true);}function u(e){runner.setKey(k,false);}b.addEventListener("pointerdown",d);b.addEventListener("pointerup",u);b.addEventListener("pointerleave",u);b.addEventListener("pointercancel",u);});',
      'var active=false; function pos(e){var r=cv.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top};}',
      'cv.addEventListener("pointerdown",function(e){active=true;var p=pos(e);runner.setPointer(p.x,p.y,"down");});',
      'cv.addEventListener("pointermove",function(e){if(!active)return;var p=pos(e);runner.setPointer(p.x,p.y,"move");});',
      'function up(){if(!active)return;active=false;runner.setPointer(0,0,"up");}',
      'cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);',
      'document.addEventListener("keydown",function(e){var k=e.key;var a=(k==="ArrowLeft"||k==="a"||k==="A")?"left":(k==="ArrowRight"||k==="d"||k==="D")?"right":(k==="ArrowUp"||k==="w"||k==="W")?"up":(k==="ArrowDown"||k==="s"||k==="S")?"down":(k===" "||k==="Spacebar")?"jump":null;if(a){e.preventDefault();runner.setKey(a,true);}});',
      'document.addEventListener("keyup",function(e){var k=e.key;var a=(k==="ArrowLeft"||k==="a"||k==="A")?"left":(k==="ArrowRight"||k==="d"||k==="D")?"right":(k==="ArrowUp"||k==="w"||k==="W")?"up":(k==="ArrowDown"||k==="s"||k==="S")?"down":(k===" "||k==="Spacebar")?"jump":null;if(a){runner.setKey(a,false);}});',
      'newRun();',
      '})();'
    ];
    return lines.join('\n');
  }
  function buildStandaloneHtml(def, gamesSource) {
    var specObj = G.sanitizeGameSpec(def.spec).spec;
    var L = {
      score: t('hud.score'), best: t('hud.best'), lives: t('hud.lives'), over: t('game.over'), final: t('game.finalScore'),
      again: t('common.again'), coinTotal: t('game.coinTotal').replace(/\{n\}/g, '').trim(), ctrl: t('game.ctrl.' + specObj.engine),
      left: t('ctrl.left'), right: t('ctrl.right'), jump: t('ctrl.jump'), badge: t('offline.badge')
    };
    var src = String(gamesSource || '').replace(/<\/script/gi, '<\\/script');
    var boot = standaloneBoot(specObj, L).replace(/<\/script/gi, '<\\/script');
    var css = [
      '*{box-sizing:border-box}html,body{margin:0;height:100%;background:#0b0f1e;color:#e8f1ff;font-family:-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif;overflow:hidden}',
      '#wrap{display:flex;flex-direction:column;height:100dvh;max-width:520px;margin:0 auto;padding:8px}',
      '#hud{display:flex;justify-content:space-between;gap:6px;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:11px;color:#93a4c8;padding:4px 4px 6px;flex-wrap:wrap}',
      '#hud b{color:#fff;font-size:14px}#hud .coin{color:#fbbf24}',
      '#stage{flex:1;min-height:0;position:relative;border-radius:16px;overflow:hidden;border:1px solid rgba(34,211,238,.3);background:#080c1c}',
      'canvas{display:block;width:100%;height:100%;touch-action:none}',
      '#over{position:absolute;inset:0;background:rgba(5,8,20,.85);display:flex;align-items:center;justify-content:center;text-align:center;padding:12px}#over[hidden]{display:none}',
      '.ot{font-family:ui-monospace,Menlo,monospace;font-size:24px;font-weight:800;color:#f43f5e;margin-bottom:8px}.os b{font-family:ui-monospace,Menlo,monospace;font-size:26px;color:#fbbf24}',
      '.oc{color:#fbbf24;margin:6px 0 12px;font-size:13px}',
      'button{font-family:inherit;cursor:pointer;border-radius:14px;border:1px solid rgba(34,211,238,.4);background:#182048;color:#e8f1ff;font-weight:800;min-height:50px;padding:0 18px;font-size:15px}',
      '.primary{background:linear-gradient(135deg,#22d3ee,#0ea5e9);color:#04121c;border:0}',
      '#ctrl{display:flex;justify-content:center;gap:16px;padding:10px 4px 4px}#ctrl button{width:110px;height:68px;font-size:24px;font-family:ui-monospace,Menlo,monospace;touch-action:none;user-select:none}',
      '#hint{text-align:center;font-size:11px;color:#93a4c8;padding:2px 6px 8px;line-height:1.4}'
    ].join('\n');
    return '<!DOCTYPE html>\n<html lang="' + BT.i18n.lang + '">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n' +
      '<title>AIBIT · ' + esc(gameName(def)) + '</title>\n<style>\n' + css + '\n</style>\n</head>\n<body>\n<div id="wrap">\n' +
      '<div id="hud"><span>' + esc(L.score) + ' <b id="s">0</b></span><span>' + esc(L.best) + ' <b id="b">0</b></span><span>' + esc(L.lives) + ' <b id="l">3</b></span><span class="coin">🪙 <b id="c">0</b></span></div>\n' +
      '<div id="stage"><canvas id="cv"></canvas><div id="over" hidden><div><div class="ot">' + esc(L.over) + '</div><div class="os">' + esc(L.final) + ' <b id="fs">0</b></div><div class="oc">' + esc(L.coinTotal) + ' <span id="fc">0</span></div><button class="primary" id="again">' + esc(L.again) + '</button></div></div></div>\n' +
      '<div id="ctrl"></div>\n<div id="hint">' + esc(L.ctrl) + '</div>\n</div>\n' +
      '<script>\nwindow.BT={state:{controls:' + JSON.stringify(BT.sanitizeControls(state.controls)) + '},sanitizeControls:function(){return {mode:"bigbtn",hand:"right",size:"M",opacity:100,bottom:"normal",haptics:true};}};\n<\/script>\n' +
      '<script>\n' + src + '\n<\/script>\n' +
      '<script>\n' + boot + '\n<\/script>\n</body>\n</html>\n';
  }
  function doExportHtml(id) {
    var def = findDef(id); if (!def) return;
    fetch('./games.js').then(function (r) { if (!r.ok) throw new Error('fetch'); return r.text(); }).then(function (src) {
      var html = buildStandaloneHtml(def, src);
      var ok = downloadFile(exportBaseName(def) + '.html', html, 'text/html');
      if (!ok) { BT.toast(t('export.fail')); return; }
      state.exports = Number(state.exports || 0) + 1; BT.save(); BT.sfx('unlock'); BT.toast(t('export.doneHtml'));
    }).catch(function () { BT.toast(t('export.fail')); });
  }
  function openExportModal(id) {
    var def = findDef(id); if (!def) return;
    var c = null; for (var i = 0; i < state.created.length; i++) if (state.created[i].id === id) c = state.created[i];
    if (!c) return;
    var p = BT.priceInfo(), name = gameName(def);
    var creditLine = c.credit ? '<div class="credit-line">✨ ' + esc(t('credit.remixed', { name: c.credit })) + '</div>' : '';
    if (state.pro) {
      BT.modal({
        title: '📤 ' + t('export.title'), id: 'exportModal',
        body: '<div class="export-head"><b>' + EMOJI[c.spec.engine] + ' ' + esc(name) + '</b>' + creditLine + '</div>' +
          '<div class="killer-banner"><b>👑 ' + esc(t('export.htmlTitle')) + '</b><small>' + esc(t('export.proNote')) + '</small></div>' +
          '<details class="spec-box" open><summary>' + esc(t('export.specPreview')) + '</summary><pre>' + esc(JSON.stringify(def.spec)) + '</pre></details>' +
          '<div class="notice">⚠️ ' + esc(t('notice.create.b')) + '</div>',
        buttons: [
          { label: '⬇ ' + t('export.htmlBtn'), kind: 'primary', testid: 'exportHtmlBtn', onClick: function (close) { doExportHtml(id); close(); } },
          { label: '⬇ ' + t('export.jsonPro'), kind: 'ghost', testid: 'exportJsonBtn', onClick: function (close) { doExportJson(id); close(); } },
          { label: t('common.close'), kind: 'ghost' }
        ]
      });
    } else {
      BT.modal({
        title: '📤 ' + t('export.title'), id: 'exportModal',
        body: '<div class="export-head"><b>' + EMOJI[c.spec.engine] + ' ' + esc(name) + '</b>' + creditLine + '</div>' +
          '<p class="sub">' + esc(t('export.freeNote')) + '</p>' +
          '<details class="spec-box" open><summary>' + esc(t('export.specPreview')) + '</summary><pre>' + esc(JSON.stringify(def.spec, null, 2)) + '</pre></details>' +
          '<div class="killer-banner"><b>💡 ' + esc(t('pro.killer', { price: p.monthly })) + '</b><small>' + esc(t('pro.killerSub')) + '</small></div>' +
          '<div class="notice">⚠️ ' + esc(t('notice.create.b')) + '</div>',
        buttons: [
          { label: '🎬 ' + t('export.jsonBtn'), kind: 'primary', testid: 'exportJsonAdBtn', onClick: function (close) { close(); BT.rewardedAd(function () { doExportJson(id); }); } },
          { label: '👑 ' + t('export.htmlBtn') + ' → PRO', kind: 'ghost', testid: 'exportHtmlProBtn', onClick: function (close) { close(); openProPurchaseModal('export'); } },
          { label: t('common.close'), kind: 'ghost' }
        ]
      });
    }
  }
  function roadmapHtml() {
    return '<section class="card road-card"><div class="road-head"><h3>🗺️ ' + esc(t('road.title')) + '</h3><span class="road-badge">🔄 ' + esc(t('road.badge')) + '</span></div>' +
      '<ul class="road-list"><li class="now"><b>' + esc(t('road.v10')) + '</b></li><li>' + esc(t('road.v11')) + '</li><li>' + esc(t('road.v12')) + '</li></ul>' +
      '<div class="road-promise">🤝 ' + esc(t('road.promise')) + '</div>' +
      '<div class="road-note">' + esc(t('road.disclaimer')) + '</div></section>';
  }
  function heroHtml() {
    return '<section class="card hero-card"><div class="hero-badge">🕹️ AIBIT · ' + esc(t('offline.badge')) + '</div><p class="hero-copy">' + esc(t('hero.copy')) + '</p>' +
      '<button type="button" class="btn btn-ghost btn-sm" id="heroCopyBtn">📋 ' + esc(t('hero.copyBtn')) + '</button></section>';
  }

  /* =========================================================
     CONTROLS (key layout customization) — shared by mini-game & emulator
     ========================================================= */
  function controlsMarkup(kind, c) {
    c = BT.sanitizeControls(c);
    var cls = 'ctrls mode-' + c.mode + ' hand-' + c.hand;
    var style = '--btn-scale:' + (BT.SIZE_PCT[c.size] / 100) + ';--ctrl-op:' + (c.opacity / 100) + ';';
    if (c.mode === 'swipe') {
      return '<div class="' + cls + '" style="' + style + '"><div class="ctrl-swipe-hint">👆 ' + esc(t('ctrl.swipeHint')) + '</div></div>';
    }
    var single = (kind === 'jumper' || kind === 'emujump');
    if (c.mode === 'bigbtn' && !single && kind !== 'snake') {
      return '<div class="' + cls + ' bigbtn-row" style="' + style + '">' +
        '<button type="button" class="ctrl-btn pad-btn" data-key="left" aria-label="' + esc(t('ctrl.left')) + '">◀</button>' +
        '<button type="button" class="ctrl-btn pad-btn" data-key="right" aria-label="' + esc(t('ctrl.right')) + '">▶</button>' +
        '</div>';
    }
    if (c.mode === 'bigbtn' && single) {
      return '<div class="' + cls + ' bigbtn-row" style="' + style + '">' +
        '<button type="button" class="ctrl-btn pad-btn jump-btn" data-key="jump">⤒ ' + esc(t('ctrl.jump')) + '</button>' +
        '</div>';
    }
    // D-Pad (or snake bigbtn = 4 big direction buttons)
    return '<div class="' + cls + '" style="' + style + '"><div class="dpad">' +
      '<button type="button" class="ctrl-btn pad-btn pad-up" data-key="up" aria-label="' + esc(t('ctrl.up')) + '">▲</button>' +
      '<button type="button" class="ctrl-btn pad-btn pad-left" data-key="left" aria-label="' + esc(t('ctrl.left')) + '">◀</button>' +
      (single ? '' : '<button type="button" class="ctrl-btn pad-btn pad-down" data-key="down" aria-label="' + esc(t('ctrl.down')) + '">▼</button>') +
      '<button type="button" class="ctrl-btn pad-btn pad-right" data-key="right" aria-label="' + esc(t('ctrl.right')) + '">▶</button>' +
      '</div></div>';
  }
  function bindControls(root, onKey, settings) {
    root.querySelectorAll('[data-key]').forEach(function (b) {
      var k = b.getAttribute('data-key');
      function down(e) { e.preventDefault(); b.classList.add('pressed'); if (settings && settings.haptics !== false) haptic(8); onKey(k, true); }
      function up(e) { b.classList.remove('pressed'); onKey(k, false); }
      b.addEventListener('pointerdown', down);
      b.addEventListener('pointerup', up);
      b.addEventListener('pointerleave', up);
      b.addEventListener('pointercancel', up);
      b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    });
  }

  function openControlsModal(onChange, titleKey) {
    var cur = BT.sanitizeControls(state.controls);
    function previewInner(c) { return '<div class="ctrl-preview-label">' + esc(t('ctrl.preview')) + '</div><div class="ctrl-preview-box">' + controlsMarkup('dodge', c) + '</div>'; }
    function seg(attr, val, label, active, testid) {
      return '<button type="button" class="seg' + (active ? ' active' : '') + '" data-' + attr + '="' + val + '"' + (testid ? ' data-testid="' + testid + '"' : '') + '>' + esc(label) + '</button>';
    }
    function bodyInner(c) {
      return '<div class="ctrl-preview" id="ctrlPreview">' + previewInner(c) + '</div>' +
        '<div class="ctrl-field"><div class="ctrl-label">' + esc(t('ctrl.mode')) + '</div><div class="seg-tabs wrap" id="ctrlModes">' +
        seg('mode', 'dpad', t('ctrl.mode.dpad'), c.mode === 'dpad', 'ctrlModeDpad') + seg('mode', 'bigbtn', t('ctrl.mode.bigbtn'), c.mode === 'bigbtn', 'ctrlModeBig') + seg('mode', 'swipe', t('ctrl.mode.swipe'), c.mode === 'swipe', 'ctrlModeSwipe') + '</div></div>' +
        '<div class="ctrl-field"><div class="ctrl-label">' + esc(t('ctrl.hand')) + '</div><div class="seg-tabs" id="ctrlHands">' +
        seg('hand', 'right', t('ctrl.hand.right'), c.hand === 'right', 'ctrlHandRight') + seg('hand', 'left', t('ctrl.hand.left'), c.hand === 'left', 'ctrlHandLeft') + '</div></div>' +
        '<div class="ctrl-field"><div class="ctrl-label">' + esc(t('ctrl.size')) + '</div><div class="seg-tabs" id="ctrlSizes">' +
        BT.SIZES.map(function (s) { return seg('size', s, t('ctrl.size.' + s), c.size === s, 'ctrlSize' + s); }).join('') + '</div></div>' +
        '<div class="ctrl-field"><div class="ctrl-label">' + esc(t('ctrl.opacity')) + ' <b id="ctrlOpacityVal">' + c.opacity + '%</b></div>' +
        '<input type="range" id="ctrlOpacity" class="range" min="40" max="100" step="5" value="' + c.opacity + '" aria-label="' + esc(t('ctrl.opacity')) + '"></div>' +
        '<div class="ctrl-field"><div class="ctrl-label">' + esc(t('ctrl.bottom')) + '</div><div class="seg-tabs" id="ctrlBottoms">' +
        BT.BOTTOMS.map(function (b) { return seg('bottom', b, t('ctrl.bottom.' + b), c.bottom === b, 'ctrlBottom' + b); }).join('') + '</div></div>' +
        '<div class="ctrl-field toggle-field"><div class="ctrl-label">' + esc(t('ctrl.haptics')) + '</div>' +
        '<button type="button" class="toggle-btn' + (c.haptics ? ' on' : '') + '" id="ctrlHaptics" role="switch" aria-checked="' + c.haptics + '" data-testid="ctrlHaptics">' + (c.haptics ? esc(t('ctrl.on')) : esc(t('ctrl.off'))) + '</button></div>';
    }
    var m = BT.modal({
      title: '⚙️ ' + t('ctrl.title'), wide: true, cls: 'controls-modal', id: 'controlsModal',
      body: bodyInner(cur),
      buttons: [
        { label: '🔄 ' + t('ctrl.reset'), kind: 'ghost', testid: 'ctrlReset', onClick: function () { cur = BT.sanitizeControls(null); commit(); rebuild(); BT.toast(t('ctrl.resetDone')); } },
        { label: '✔ ' + t('ctrl.apply'), kind: 'primary', testid: 'ctrlApply', onClick: function (close) { commit(); close(); BT.toast(t('ctrl.saved')); } }
      ]
    });
    function commit() {
      state.controls = BT.sanitizeControls(cur); BT.save();
      if (onChange) onChange(state.controls);
    }
    function refreshPreview() {
      var pv = m.card.querySelector('#ctrlPreview'); if (pv) pv.innerHTML = previewInner(cur);
      var ov = m.card.querySelector('#ctrlOpacityVal'); if (ov) ov.textContent = cur.opacity + '%';
      m.card.querySelectorAll('[data-mode]').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-mode') === cur.mode); });
      m.card.querySelectorAll('[data-hand]').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-hand') === cur.hand); });
      m.card.querySelectorAll('[data-size]').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-size') === cur.size); });
      m.card.querySelectorAll('[data-bottom]').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-bottom') === cur.bottom); });
      var hb = m.card.querySelector('#ctrlHaptics'); if (hb) { hb.classList.toggle('on', cur.haptics); hb.textContent = cur.haptics ? t('ctrl.on') : t('ctrl.off'); hb.setAttribute('aria-checked', cur.haptics); }
    }
    function bind() {
      m.card.querySelectorAll('[data-mode]').forEach(function (b) { b.addEventListener('click', function () { cur.mode = b.getAttribute('data-mode'); commit(); refreshPreview(); }); });
      m.card.querySelectorAll('[data-hand]').forEach(function (b) { b.addEventListener('click', function () { cur.hand = b.getAttribute('data-hand'); commit(); refreshPreview(); }); });
      m.card.querySelectorAll('[data-size]').forEach(function (b) { b.addEventListener('click', function () { cur.size = b.getAttribute('data-size'); commit(); refreshPreview(); }); });
      m.card.querySelectorAll('[data-bottom]').forEach(function (b) { b.addEventListener('click', function () { cur.bottom = b.getAttribute('data-bottom'); commit(); refreshPreview(); }); });
      var rng = m.card.querySelector('#ctrlOpacity');
      if (rng) rng.addEventListener('input', function () { cur.opacity = Math.round(Number(rng.value) || 100); commit(); refreshPreview(); });
      var hb = m.card.querySelector('#ctrlHaptics');
      if (hb) hb.addEventListener('click', function () { cur.haptics = !cur.haptics; commit(); refreshPreview(); });
    }
    function rebuild() { var body = m.card.querySelector('.modal-body'); body.innerHTML = bodyInner(cur); bind(); }
    bind();
    return m;
  }

  /* =========================================================
     MINI-GAME SCREEN
     ========================================================= */
  function closeGame() {
    if (!GS) return;
    if (GS.runner) { try { GS.runner.stop(); } catch (e) { } }
    if (GS.el && GS.el.parentNode) GS.el.remove();
    document.body.classList.remove('locked');
    GS = null;
    rerenderKeepScroll();
  }
  function playGame(id) {
    var def = findDef(id); if (!def) return;
    state.plays[id] = Number(state.plays[id] || 0) + 1; BT.save();
    BT.sfx('click');
    if (GS) { if (GS.runner) GS.runner.stop(); if (GS.el) GS.el.remove(); GS = null; }
    if (ES) closeEmu();

    var el = document.createElement('div'); el.className = 'game-screen'; el.id = 'gameScreen';
    var best0 = state.high[id] || 0;
    el.innerHTML = '<div class="gs-top"><button type="button" class="icon-btn" id="gsBack" aria-label="' + esc(t('common.exit')) + '">✕</button>' +
      '<div class="gs-title"><b>' + esc(gameName(def)) + '</b><small>' + esc(t('genre.' + def.spec.genre)) + ' · ' + esc(t('theme.' + def.spec.theme)) + '</small></div>' +
      '<button type="button" class="icon-btn" id="gsKeys" aria-label="' + esc(t('ctrl.open')) + '">⚙️</button></div>' +
      '<div class="gs-hud"><span>' + esc(t('hud.score')) + ' <b id="gsScore">0</b></span><span>' + esc(t('hud.best')) + ' <b id="gsBest">' + best0 + '</b></span><span>' + esc(t('hud.lives')) + ' <b id="gsLives">' + (def.spec.difficulty >= 3 ? 2 : 3) + '</b></span><span class="gs-coin" id="gsCoin">🪙 0</span></div>' +
      '<div class="gs-stage"><canvas id="gameCanvas"></canvas><div class="gs-over" id="gsOver" hidden></div><div class="gs-flash" id="gsFlash" hidden></div></div>' +
      '<div class="gs-ctrl-wrap" id="gsCtrlWrap"><div class="gs-ctrl" id="gsCtrl"></div></div>' +
      '<div class="gs-hint" id="gsHint"></div>';
    document.body.appendChild(el); document.body.classList.add('locked');

    var runCoins = 0, spec = JSON.parse(JSON.stringify(def.spec)), canvas = el.querySelector('#gameCanvas');
    var runner = null;

    function updateCtrlBar() {
      var c = BT.sanitizeControls(state.controls);
      spec.controls = c;
      if (!def.seed) { for (var i = 0; i < state.created.length; i++) if (state.created[i].id === id) state.created[i].spec.controls = c; BT.save(); }
      var wrap = el.querySelector('#gsCtrlWrap'); wrap.className = 'gs-ctrl-wrap bottom-' + c.bottom;
      var ctrl = el.querySelector('#gsCtrl');
      ctrl.innerHTML = controlsMarkup(spec.engine, c);
      bindControls(ctrl, function (k, down) { if (runner && !runner.isOver()) runner.setKey(k, down); }, c);
      var hint = el.querySelector('#gsHint');
      hint.textContent = c.mode === 'swipe' ? '👆 ' + t('ctrl.swipeHint') : t('game.ctrl.' + spec.engine);
    }
    function flash(msg) {
      var f = el.querySelector('#gsFlash'); if (!f) return;
      f.textContent = msg; f.hidden = false; f.classList.remove('pop'); void f.offsetWidth; f.classList.add('pop');
      clearTimeout(flash._t); flash._t = setTimeout(function () { f.hidden = true; }, 1400);
    }
    function startRunner() {
      if (runner) { try { runner.stop(); } catch (e) { } }
      runCoins = 0;
      el.querySelector('#gsOver').hidden = true;
      el.querySelector('#gsScore').textContent = '0';
      el.querySelector('#gsCoin').textContent = '🪙 0';
      var localSpec = JSON.parse(JSON.stringify(spec));
      runner = G.createGame(canvas, localSpec, {
        tier: currentTier(), sfx: BT.sfx, haptic: haptic,
        onScore: function (s) { var e = el.querySelector('#gsScore'); if (e) e.textContent = s; },
        onLives: function (n) { var e = el.querySelector('#gsLives'); if (e) e.textContent = n; },
        onCoin: function (n) { runCoins += n; BT.addCoins(n); var e = el.querySelector('#gsCoin'); if (e) e.textContent = '🪙 ' + runCoins; BT.sfx('coin'); flash('+' + n + ' 🪙'); },
        onClear: function () {
          var first = !state.clears[id]; state.clears[id] = true; var bonus = first ? spec.reward : 2; BT.save(); BT.addCoins(bonus); BT.sfx('clear'); flash(t('game.clearBonus', { n: bonus }));
        },
        onOver: function (res) { onOver(res); }
      });
      GS.runner = runner;
      runner.start();
      updateCtrlBar();
    }
    function onOver(res) {
      var prev = state.high[id] || 0, isNew = res.score > prev;
      if (isNew) { state.high[id] = res.score; }
      BT.save(); BT.sfx('over');
      el.querySelector('#gsBest').textContent = state.high[id] || 0;
      var ov = el.querySelector('#gsOver'); ov.hidden = false;
      ov.innerHTML = '<div class="over-card"><div class="over-title">' + esc(t('game.over')) + '</div>' +
        '<div class="over-score">' + esc(t('game.finalScore')) + ' <b>' + res.score + '</b>' + (isNew ? ' <span class="new-best">' + esc(t('game.newBest')) + '</span>' : '') + '</div>' +
        '<div class="over-coins">' + esc(t('game.coinTotal', { n: runCoins })) + '</div>' +
        '<div class="over-actions"><button type="button" class="btn btn-primary btn-lg" id="gsRetry">' + esc(t('common.again')) + '</button>' +
        '<button type="button" class="btn btn-ghost" id="gsExit2">' + esc(t('common.exit')) + '</button></div></div>';
      ov.querySelector('#gsRetry').addEventListener('click', function () { startRunner(); });
      ov.querySelector('#gsExit2').addEventListener('click', function () { closeGame(); });
    }

    // canvas pointer (drag/tap/swipe)
    var activePtr = false;
    function cpos(e) { var r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    canvas.addEventListener('pointerdown', function (e) { activePtr = true; try { canvas.setPointerCapture(e.pointerId); } catch (x) { } var p = cpos(e); if (runner && !runner.isOver()) runner.setPointer(p.x, p.y, 'down'); haptic(6); });
    canvas.addEventListener('pointermove', function (e) { if (!activePtr) return; var p = cpos(e); if (runner && !runner.isOver()) runner.setPointer(p.x, p.y, 'move'); });
    function ptrUp() { if (!activePtr) return; activePtr = false; if (runner && !runner.isOver()) runner.setPointer(0, 0, 'up'); }
    canvas.addEventListener('pointerup', ptrUp); canvas.addEventListener('pointercancel', ptrUp);

    el.querySelector('#gsBack').addEventListener('click', function () { closeGame(); });
    el.querySelector('#gsKeys').addEventListener('click', function () {
      openControlsModal(function () { updateCtrlBar(); });
    });

    GS = { id: id, def: def, el: el, spec: spec, runner: null, startRunner: startRunner, close: closeGame };
    // wait a frame so layout is measured before canvas sizing
    requestAnimationFrame(function () { if (GS && GS.el === el) startRunner(); });
  }

  /* =========================================================
     EMULATOR TAB + SCREEN
     ========================================================= */
  function renderEmu(main) {
    var lib = state.emuLib || [];
    var html = '<div class="view-head"><div><h2>' + esc(t('emu.title')) + '</h2><p class="sub">' + esc(t('emu.sub')) + '</p></div></div>' +
      '<section class="card legal-card"><div class="legal-head"><span class="legal-badge">⛔ ' + esc(t('emu.legalTitle')) + '</span><span class="safe-badge">🛡 ' + esc(t('emu.safeBadge')) + '</span></div>' +
      '<p class="legal-body">' + esc(t('emu.legalBody')) + '</p></section>' +
      '<section class="card"><h3>📁 ' + esc(t('emu.library')) + '</h3>' +
      '<label class="btn btn-primary btn-block file-btn">📂 ' + esc(t('emu.addFile')) + '<input type="file" id="romFile" accept=".gb,.gbc,.nes,.gba,.sfc,.smc,.zip" hidden></label>' +
      '<div class="hint-line">' + esc(t('emu.addHint')) + ' · ' + esc(t('emu.localOnly')) + '</div>';
    if (lib.length) {
      html += '<ul class="rom-list">' + lib.map(function (r, i) {
        return '<li class="rom-item"><div class="rom-info"><b>' + esc(r.name) + '</b><small>' + esc(t('emu.console.' + r.console)) + ' · ' + esc(String(r.ext).toUpperCase()) + ' · ' + esc(fmtBytes(r.size)) + ' · <span class="local-badge">' + esc(t('emu.localOnly')) + '</span></small></div>' +
          '<div class="rom-actions"><button type="button" class="btn btn-ghost btn-sm" data-romplay="' + i + '">▶ ' + esc(t('emu.play')) + '</button><button type="button" class="btn btn-ghost btn-sm" data-romdel="' + i + '">' + esc(t('common.delete')) + '</button></div></li>';
      }).join('') + '</ul>';
    } else {
      html += '<div class="empty-line">' + esc(t('emu.empty')) + '</div>';
    }
    html += '</section>';
    html += '<section class="card"><h3>🎮 ' + esc(t('emu.demoTitle')) + '</h3><div class="demo-grid">' + ['bytebrick', 'starhopper'].map(function (cid) {
      var c = E.CARTS[cid];
      return '<article class="demo-card pc-' + cid + '"><div class="demo-art">' + (cid === 'bytebrick' ? '🧱' : '🌟') + '</div><div class="demo-info"><span class="demo-tag">' + esc(t('emu.demoTag')) + ' · GB</span><b>' + esc(t(c.nameKey)) + '</b><small>' + esc(t(c.descKey)) + '</small></div>' +
        '<button type="button" class="btn btn-primary btn-block" data-cart="' + cid + '">▶ ' + esc(t('emu.play')) + '</button></article>';
    }).join('') + '</div></section>';
    html += '<section class="card cmp-card"><h3>⚖️ ' + esc(t('pro.cmpTitle')) + '</h3>' + cmpTableHtml() + '</section>';
    html += '<section class="card"><h3>🧪 ' + esc(t('emu.cheat.title')) + '</h3><p class="sub">' + esc(t('emu.cheat.samples')) + '</p><div class="sample-cheats">' +
      E.CHEAT_SAMPLES.map(function (s) { return '<span class="cheat-chip">' + esc(s.name) + ' <code>' + esc(s.code) + '</code></span>'; }).join('') + '</div>' +
      '<div class="notice">⚠️ ' + esc(t('notice.cheat.b')) + '</div>' +
      '<div class="notice">⚠️ ' + esc(t('notice.speed.b')) + '</div></section>';
    main.innerHTML = html;

    var fi = main.querySelector('#romFile');
    if (fi) fi.addEventListener('change', function () {
      var f = fi.files && fi.files[0]; fi.value = '';
      if (!f) return;
      var ext = (f.name.split('.').pop() || '').toLowerCase();
      var map = { gb: 'gb', gbc: 'gb', nes: 'nes', gba: 'gba', sfc: 'sfc', smc: 'sfc', zip: 'unknown' };
      if (!map[ext]) { BT.toast(t('friends.invalid')); return; }
      var consoleKey = map[ext];
      var freeExt = (ext === 'gb' || ext === 'gbc' || ext === 'nes');
      if (!freeExt && !state.pro) {
        BT.modal({
          title: '👑 ' + t('emu.proExtTitle'), body: '<p>' + esc(t('emu.proExtBody', { ext: ext.toUpperCase() })) + '</p><p class="sub">' + esc(t('emu.addHint')) + '</p><div class="notice">⚠️ ' + esc(t('notice.emu.b')) + '</div>',
          buttons: [{ label: '👑 ' + t('feed.upgrade'), kind: 'primary', testid: 'emuExtUpgrade', onClick: function (c) { c(); openProPurchaseModal('emu'); } }, { label: t('common.close'), kind: 'ghost' }]
        });
        return;
      }
      state.emuLib.push({ name: f.name, size: f.size, ext: ext, console: consoleKey, ts: Date.now() });
      BT.save(); BT.sfx('unlock'); BT.toast(t('emu.added')); render();
    });
    main.querySelectorAll('[data-romdel]').forEach(function (b) { b.addEventListener('click', function () { state.emuLib.splice(Number(b.getAttribute('data-romdel')), 1); BT.save(); BT.toast(t('emu.removed')); render(); }); });
    main.querySelectorAll('[data-romplay]').forEach(function (b) {
      b.addEventListener('click', function () {
        var r = state.emuLib[Number(b.getAttribute('data-romplay'))]; if (!r) return;
        BT.modal({
          title: '🛡 ' + t('emu.sandbox'), body: '<div class="rom-meta"><b>' + esc(r.name) + '</b><br><small>' + esc(t('emu.console.' + r.console)) + ' · ' + esc(r.ext.toUpperCase()) + ' · ' + esc(fmtBytes(r.size)) + ' · ' + esc(t('emu.localOnly')) + ' (0 B sent)</small></div><p>' + esc(t('emu.sandboxNote')) + '</p><div class="notice">⚠️ ' + esc(t('notice.emu.b')) + '</div>',
          buttons: [{ label: '▶ ' + t('emu.demoTitle'), kind: 'primary', onClick: function (c) { c(); startEmu('bytebrick'); } }, { label: t('common.close'), kind: 'ghost' }]
        });
      });
    });
    main.querySelectorAll('[data-cart]').forEach(function (b) { b.addEventListener('click', function () { startEmu(b.getAttribute('data-cart')); }); });
  }

  function closeEmu() {
    if (!ES) return;
    try { ES.runtime.stop(); } catch (e) { }
    if (state.pro && ES.runtime) { try { state.emuSaves[ES.cartId + ':auto'] = { ts: Date.now(), data: ES.runtime.exportState() }; BT.save(); } catch (e) { } }
    if (ES.el && ES.el.parentNode) ES.el.remove();
    document.body.classList.remove('locked');
    ES = null;
    rerenderKeepScroll();
  }
  function emuCheats() { return state.emuCheats[ES.cartId] || []; }
  function cheatSlotLimit() { return state.pro ? 999 : 1 + (state.emuTrial.cheat ? 1 : 0); }
  function activeCheats() { return emuCheats().filter(function (c) { return c.on; }); }
  function applyEmuCheats() { if (ES && ES.runtime) ES.runtime.setCheats(activeCheats()); updateEmuStatus(); }
  function updateEmuStatus() {
    if (!ES) return;
    var el = ES.el, st = ES.runtime.stats();
    var sc = el.querySelector('#stScore'); if (sc) sc.textContent = '🏆 ' + st.score;
    var ch = el.querySelector('#stCheat'); if (ch) ch.textContent = '🧪 ' + activeCheats().length;
    var sp = el.querySelector('#stSpeed'); if (sp) sp.textContent = '⏩ ' + ES.speed + '×';
    var fl = el.querySelector('#stFilter'); if (fl) fl.textContent = '📺 ' + t('emu.filter.' + ES.filter);
    var sl = el.querySelector('#stSlot'); if (sl) sl.textContent = '💾 ' + ES.slot;
  }
  function emuSetSpeed(x) {
    if (!ES) return;
    ES.speed = x; ES.runtime.setSpeed(x);
    ES.el.querySelectorAll('[data-tool="speed"]').forEach(function (b) { b.innerHTML = '<span>⏩</span><small>' + x + '×</small>'; });
    updateEmuStatus();
  }
  function fitEmuCanvas() {
    if (!ES) return;
    var bezel = ES.el.querySelector('.emu-bezel'), cv = ES.el.querySelector('#emuCanvas');
    if (!bezel || !cv) return;
    var w = bezel.clientWidth - 8, h = bezel.clientHeight - 8;
    if (w <= 0 || h <= 0) return;
    var scale = Math.min(w / 160, h / 144);
    var cw = Math.max(160, Math.floor(160 * scale)), ch = Math.max(144, Math.floor(144 * scale));
    cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
  }
  function emuSetFilter(f) {
    if (!ES) return;
    ES.filter = f; state.emuFilter = f; BT.save();
    var stage = ES.el.querySelector('.emu-stage');
    stage.className = 'emu-stage filter-' + f;
    ES.el.querySelectorAll('[data-tool="filter"]').forEach(function (b) { b.innerHTML = '<span>📺</span><small>' + esc(t('emu.filter.' + f)) + '</small>'; });
    setTimeout(fitEmuCanvas, 30);
    updateEmuStatus();
  }
  function startEmu(cartId) {
    var cart = E.CARTS[cartId]; if (!cart) return;
    if (ES) closeEmu();
    BT.sfx('click');
    var el = document.createElement('div'); el.className = 'emu-screen'; el.id = 'emuScreen';
    var filter = state.emuFilter || 'default';
    if (!state.pro && filter !== 'default' && !(filter === 'crt' && state.emuTrial.crt)) filter = 'default';
    el.innerHTML = '<div class="gs-top"><button type="button" class="icon-btn" id="emuBack" aria-label="' + esc(t('common.exit')) + '">✕</button>' +
      '<div class="gs-title"><b>' + esc(t(cart.nameKey)) + '</b><small>' + esc(t('emu.demoTag')) + ' · GB 160×144</small></div>' +
      '<button type="button" class="icon-btn" id="emuKeys" aria-label="' + esc(t('ctrl.open')) + '">⚙️</button></div>' +
      '<div class="emu-status"><span class="st-chip" id="stSlot">💾 1</span><span class="st-chip" id="stSpeed">⏩ 1×</span><span class="st-chip" id="stFilter">📺</span><span class="st-chip" id="stCheat">🧪 0</span><span class="st-chip st-score" id="stScore">🏆 0</span></div>' +
      '<div class="emu-stage filter-' + filter + '"><div class="emu-bezel"><canvas id="emuCanvas" width="160" height="144"></canvas></div><div class="gs-over" id="emuOver" hidden></div></div>' +
      '<div class="emu-tools">' +
      '<button type="button" data-tool="saves" data-testid="emuToolSaves"><span>💾</span><small>' + esc(t('emu.screen.saves')) + '</small></button>' +
      '<button type="button" data-tool="speed" data-testid="emuToolSpeed"><span>⏩</span><small>1×</small></button>' +
      '<button type="button" data-tool="filter" data-testid="emuToolFilter"><span>📺</span><small>' + esc(t('emu.filter.' + filter)) + '</small></button>' +
      '<button type="button" data-tool="cheat" data-testid="emuToolCheat"><span>🧪</span><small>' + esc(t('emu.screen.cheats')) + '</small></button>' +
      '<button type="button" data-tool="rewind" data-testid="emuToolRewind"><span>↺</span><small>' + esc(t('emu.screen.rewind')) + '</small></button>' +
      '</div>' +
      '<div class="gs-ctrl-wrap" id="emuCtrlWrap"><div class="gs-ctrl" id="emuCtrl"></div></div>' +
      '<div class="gs-hint" id="emuHint"></div>';
    document.body.appendChild(el); document.body.classList.add('locked');
    var canvas = el.querySelector('#emuCanvas');
    var hasJump = cartId === 'starhopper';
    var runtime = E.createEmu(canvas, cartId, {
      speed: 1,
      cheats: state.emuCheats[cartId] || [],
      onStats: function () { if (ES) updateEmuStatus(); },
      onOver: function (st) {
        if (!ES) return;
        var ov = ES.el.querySelector('#emuOver'); ov.hidden = false;
        ov.innerHTML = '<div class="over-card"><div class="over-title">GAME OVER</div><div class="over-score">' + esc(t('emu.score')) + ' <b>' + st.score + '</b> · ' + esc(t('emu.coins')) + ' ' + st.coins + '</div>' +
          '<div class="over-actions"><button type="button" class="btn btn-primary btn-lg" id="emuRetry">' + esc(t('common.again')) + '</button><button type="button" class="btn btn-ghost" id="emuExit2">' + esc(t('common.exit')) + '</button></div></div>';
        ov.querySelector('#emuRetry').addEventListener('click', function () { closeEmu(); startEmu(cartId); });
        ov.querySelector('#emuExit2').addEventListener('click', function () { closeEmu(); });
      }
    });
    ES = { cartId: cartId, el: el, runtime: runtime, speed: 1, filter: filter, slot: state.emuSlot || 1, hasJump: hasJump };
    function updateCtrlBar() {
      var c = BT.sanitizeControls(state.controls);
      var wrap = el.querySelector('#emuCtrlWrap'); wrap.className = 'gs-ctrl-wrap bottom-' + c.bottom;
      var ctrl = el.querySelector('#emuCtrl');
      ctrl.innerHTML = controlsMarkup(hasJump ? 'emujump' : 'emupaddle', c);
      bindControls(ctrl, function (k, down) { if (ES && ES.runtime) ES.runtime.setKey(k, down); }, c);
      el.querySelector('#emuHint').textContent = c.mode === 'swipe' ? '👆 ' + t('ctrl.swipeHint') : (hasJump ? t('game.ctrl.' + 'jumper') : t('game.ctrl.' + 'breakout'));
    }
    updateCtrlBar();
    // canvas pointer
    var activePtr = false;
    function cpos(e) { var r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, rw: r.width }; }
    canvas.addEventListener('pointerdown', function (e) {
      activePtr = true; try { canvas.setPointerCapture(e.pointerId); } catch (x) { }
      var p = cpos(e); haptic(6);
      if (hasJump) { runtime.setKey('jump', true); setTimeout(function () { runtime.setKey('jump', false); }, 60); }
      else if (ES && state.controls.mode === 'swipe') { runtime.setKey(p.x < p.rw / 2 ? 'left' : 'right', true); }
      else if (ES) { runtime.setKey('jump', true); setTimeout(function () { runtime.setKey('jump', false); }, 50); }
    });
    canvas.addEventListener('pointerup', function () { activePtr = false; if (ES) { runtime.setKey('left', false); runtime.setKey('right', false); } });
    canvas.addEventListener('pointercancel', function () { activePtr = false; if (ES) { runtime.setKey('left', false); runtime.setKey('right', false); } });

    el.querySelector('#emuBack').addEventListener('click', function () { closeEmu(); });
    el.querySelector('#emuKeys').addEventListener('click', function () {
      openControlsModal(function () { if (ES) updateCtrlBar(); });
    });
    el.querySelectorAll('.emu-tools [data-tool]').forEach(function (b) {
      b.addEventListener('click', function () {
        var tool = b.getAttribute('data-tool');
        if (tool === 'saves') openSavesModal();
        else if (tool === 'speed') openSpeedModal();
        else if (tool === 'filter') openFilterModal();
        else if (tool === 'cheat') openCheatModal();
        else if (tool === 'rewind') doRewind();
      });
    });
    runtime.start();
    updateEmuStatus();
    el.querySelectorAll('[data-tool="speed"]').forEach(function (b) { b.innerHTML = '<span>⏩</span><small>1×</small>'; });
    requestAnimationFrame(fitEmuCanvas);
    setTimeout(fitEmuCanvas, 80);
  }

  function doRewind() {
    if (!ES) return;
    if (!state.pro) { BT.toast(t('emu.rewindPro')); openProPurchaseModal('emu'); return; }
    if (ES.runtime.rewind(8)) { BT.sfx('click'); updateEmuStatus(); }
  }
  function openSpeedModal() {
    if (!ES) return;
    var pro = state.pro, cur = ES.speed, trialOk = state.emuTrial.speed;
    var opts = pro ? SPEEDS_PRO : [1, 1.5, 2];
    var html = '<div class="opt-list">' + opts.map(function (x) {
      var locked = !pro && x !== 1 && !trialOk;
      var tag = x === 1 ? '' : pro ? ' <span class="mini-badge pro">PRO</span>' : (locked ? ' <span class="mini-badge pro">👑 PRO</span>' : ' <span class="mini-badge trial">🎬 ' + esc(t('emu.speed.trial')) + '</span>');
      return '<button type="button" class="opt-row' + (cur === x ? ' active' : '') + '" data-speed="' + x + '"' + (locked ? ' data-locked="1"' : '') + '><b>' + x + '×</b>' + tag + '</button>';
    }).join('') + '</div>';
    if (!pro) html += '<div class="notice">⚠️ ' + esc(t('notice.speed.b')) + '</div>';
    if (!pro && !trialOk) html += '<button type="button" class="btn btn-ad btn-block" id="spAdBtn">🎬 ' + esc(t('emu.trial2x')) + ' (1.5× / 2×)</button>';
    if (!pro) html += '<div class="notice notice-soft">👑 ' + esc(t('pro.cmpSpeedPro')) + '</div>';
    var m = BT.modal({ title: '⏩ ' + t('emu.screen.speed'), body: html, buttons: [{ label: t('common.close'), kind: 'ghost' }] });
    m.card.querySelectorAll('[data-speed]').forEach(function (b) {
      b.addEventListener('click', function () {
        var x = Number(b.getAttribute('data-speed'));
        if (b.getAttribute('data-locked')) { m.close(); openProPurchaseModal('emu'); return; }
        emuSetSpeed(x); m.close(); BT.toast('⏩ ' + x + '×');
      });
    });
    var ad = m.card.querySelector('#spAdBtn');
    if (ad) ad.addEventListener('click', function () { m.close(); BT.rewardedAd(function () { state.emuTrial.speed = true; BT.save(); BT.toast(t('emu.trialUnlocked').replace('{x}', '1.5× / 2×')); openSpeedModal(); }); });
  }
  function openFilterModal() {
    if (!ES) return;
    var pro = state.pro, cur = ES.filter, trialOk = state.emuTrial.crt;
    var html = '<div class="opt-list">' + FILTERS.map(function (f) {
      var locked = !pro && f !== 'default' && !(f === 'crt' && trialOk);
      var tag = f === 'default' ? '' : pro ? ' <span class="mini-badge pro">PRO</span>' : (locked ? ' <span class="mini-badge pro">👑 PRO</span>' : ' <span class="mini-badge trial">🎬 ' + esc(t('emu.speed.trial')) + '</span>');
      return '<button type="button" class="opt-row' + (cur === f ? ' active' : '') + '" data-filter="' + f + '"' + (locked ? ' data-locked="1"' : '') + '><b>' + esc(t('emu.filter.' + f)) + '</b>' + tag + '</button>';
    }).join('') + '</div>';
    if (!pro && !trialOk) html += '<button type="button" class="btn btn-ad btn-block" id="flAdBtn">🎬 ' + esc(t('emu.trialCRT')) + '</button>';
    var m = BT.modal({ title: '📺 ' + t('emu.screen.filter'), body: html, buttons: [{ label: t('common.close'), kind: 'ghost' }] });
    m.card.querySelectorAll('[data-filter]').forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.getAttribute('data-filter');
        if (b.getAttribute('data-locked')) { m.close(); openProPurchaseModal('emu'); return; }
        emuSetFilter(f); m.close();
      });
    });
    var ad = m.card.querySelector('#flAdBtn');
    if (ad) ad.addEventListener('click', function () { m.close(); BT.rewardedAd(function () { state.emuTrial.crt = true; BT.save(); BT.toast(t('emu.trialUnlocked').replace('{x}', t('emu.filter.crt'))); emuSetFilter('crt'); openFilterModal(); }); });
  }
  function openSavesModal() {
    if (!ES) return;
    var pro = state.pro, cid = ES.cartId;
    var slots = pro ? 10 : 1;
    var html = '<div class="slot-grid">';
    for (var i = 1; i <= 10; i++) {
      var locked = i > slots;
      var sv = state.emuSaves[cid + ':' + i];
      html += '<button type="button" class="slot-btn' + (ES.slot === i ? ' active' : '') + (locked ? ' locked' : '') + (sv ? ' filled' : '') + '" data-slot="' + i + '"' + (locked ? ' data-locked="1"' : '') + ' data-testid="emuSlot' + i + '">' +
        '<b>' + esc(t('emu.slot', { n: i })) + '</b><small>' + (locked ? '👑 PRO' : sv ? new Date(sv.ts).toLocaleTimeString(BT.i18n.lang === 'ko' ? 'ko-KR' : BT.i18n.lang, { hour: '2-digit', minute: '2-digit' }) : esc(t('emu.slot.empty'))) + '</small></button>';
    }
    html += '</div>';
    if (pro) {
      var auto = state.emuSaves[cid + ':auto'];
      html += '<div class="auto-save-note">💾 ' + esc(t('emu.slot.auto')) + (auto ? ' · ' + new Date(auto.ts).toLocaleTimeString() : '') + '</div>';
    } else {
      html += '<div class="notice">👑 ' + esc(t('emu.proSlots')) + '</div>';
    }
    var m = BT.modal({ title: '💾 ' + t('emu.screen.saves'), body: html, buttons: [{ label: t('common.close'), kind: 'ghost' }] });
    m.card.querySelectorAll('[data-slot]').forEach(function (b) {
      b.addEventListener('click', function () {
        var i = Number(b.getAttribute('data-slot'));
        if (b.getAttribute('data-locked')) { m.close(); openProPurchaseModal('emu'); return; }
        m.close(); openSlotActions(i);
      });
    });
  }
  function openSlotActions(slot) {
    var cid = ES.cartId, key = cid + ':' + slot, sv = state.emuSaves[key];
    var html = '<p>' + esc(t('emu.slot', { n: slot })) + ' · ' + (sv ? new Date(sv.ts).toLocaleString() : esc(t('emu.slot.empty'))) + '</p>' +
      '<div class="slot-actions"><button type="button" class="btn btn-primary btn-block" id="slotSave">💾 ' + esc(t('emu.screen.save')) + '</button>' +
      '<button type="button" class="btn btn-ghost btn-block" id="slotLoad"' + (sv ? '' : ' disabled') + '>📂 ' + esc(t('emu.screen.load')) + '</button></div>';
    var m = BT.modal({ title: '💾 ' + t('emu.slot', { n: slot }), body: html, buttons: [{ label: t('common.close'), kind: 'ghost' }] });
    m.card.querySelector('#slotSave').addEventListener('click', function () {
      state.emuSaves[key] = { ts: Date.now(), data: ES.runtime.exportState() }; state.emuSlot = slot; ES.slot = slot; BT.save(); BT.sfx('unlock'); BT.toast(t('emu.slot.saved', { n: slot })); m.close(); updateEmuStatus();
    });
    m.card.querySelector('#slotLoad').addEventListener('click', function () {
      if (!state.emuSaves[key]) return;
      ES.runtime.importState(state.emuSaves[key].data); ES.slot = slot; state.emuSlot = slot; BT.save(); BT.sfx('unlock'); BT.toast(t('emu.slot.loaded', { n: slot })); m.close(); updateEmuStatus();
      var ov = ES.el.querySelector('#emuOver'); if (ov) ov.hidden = true;
    });
  }

  /* ---------- cheat panel ---------- */
  function effectLabel(code, name) {
    var s = ((name || '') + ' ' + (code || '')).toUpperCase();
    if (/COIN|X2|2X|DOUBLE/.test(s)) return t('emu.cheat.effect.coin2');
    if (/SHIELD|INVINC/.test(s)) return t('emu.cheat.effect.shield');
    if (/SLOW/.test(s)) return t('emu.cheat.effect.slow');
    return t('emu.cheat.effect.unknown');
  }
  function openCheatModal() {
    if (!ES) return;
    var cid = ES.cartId, list = state.emuCheats[cid] || [];
    var pro = state.pro, lim = cheatSlotLimit(), active = list.filter(function (c) { return c.on; }).length;
    var html = '<div class="cheat-head"><span>' + (pro ? '👑 ' + esc(t('emu.cheat.proUnlimited')) : '🆓 ' + esc(t('emu.cheat.slots', { n: list.length, max: lim }))) + '</span></div>';
    html += '<div class="notice">⚠️ ' + esc(t('notice.cheat.b')) + '</div>';
    if (!list.length) html += '<div class="empty-line">' + esc(t('emu.cheat.empty')) + '</div>';
    else html += '<ul class="cheat-list">' + list.map(function (c) {
      return '<li class="cheat-item' + (c.on ? ' on' : '') + '"><div class="cheat-info"><b>' + esc(c.name) + '</b><code>' + esc(c.code) + '</code><small>' + esc(effectLabel(c.code, c.name)) + '</small></div>' +
        '<button type="button" class="toggle-btn' + (c.on ? ' on' : '') + '" data-cheat-toggle="' + c.id + '" role="switch" aria-checked="' + !!c.on + '">' + (c.on ? 'ON' : 'OFF') + '</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-cheat-del="' + c.id + '">🗑</button></li>';
    }).join('') + '</ul>';
    html += '<div class="cheat-add"><input id="cheatName" class="text-input" type="text" maxlength="20" placeholder="' + esc(t('emu.cheat.name')) + '" data-testid="cheatName"><input id="cheatCode" class="text-input mono" type="text" maxlength="24" placeholder="' + esc(t('emu.cheat.code')) + '" data-testid="cheatCode"><button type="button" class="btn btn-primary" id="cheatAddBtn" data-testid="cheatAdd">➕ ' + esc(t('emu.cheat.add')) + '</button></div>';
    html += '<h4 class="sub-title">' + esc(t('emu.cheat.samples')) + '</h4><div class="sample-cheats">' + E.CHEAT_SAMPLES.map(function (s, i) {
      return '<button type="button" class="ex-btn sample-cheat" data-sample="' + i + '"><span>➕</span> ' + esc(s.name) + ' <code>' + esc(s.code) + '</code></button>';
    }).join('') + '</div>';
    if (pro) {
      html += '<h4 class="sub-title">' + esc(t('emu.cheat.presets')) + '</h4><div class="preset-row"><button type="button" class="btn btn-ghost btn-sm" id="savePreset">⭐ ' + esc(t('emu.cheat.savePreset')) + '</button></div>';
      if (state.emuCheatPresets.length) html += '<ul class="preset-list">' + state.emuCheatPresets.map(function (p, i) {
        return '<li><span>' + esc(p.name) + ' (' + p.cheats.length + ')</span><button type="button" class="btn btn-ghost btn-sm" data-papply="' + i + '">' + esc(t('emu.cheat.loadPreset')) + '</button><button type="button" class="btn btn-ghost btn-sm" data-pdel="' + i + '">🗑</button></li>';
      }).join('') + '</ul>';
    }
    var m = BT.modal({ title: '🧪 ' + t('emu.cheat.title'), wide: true, cls: 'cheat-modal', id: 'cheatModal', body: html, buttons: [{ label: t('common.close'), kind: 'ghost' }], dismissible: true });

    function rerender() { m.close(); openCheatModal(); }
    function limitModal() {
      var body = '<p>' + esc(t('emu.cheat.freeLimitBody')) + '</p><div class="killer-banner"><b>💡 ' + esc(t('pro.killer', { price: BT.priceInfo().monthly })) + '</b><small>' + esc(t('pro.killerSub')) + '</small></div><div class="notice">⚠️ ' + esc(t('notice.cheat.b')) + '</div>' +
        (state.emuTrial.cheat ? '' : '<button type="button" class="btn btn-ad btn-block" id="chAdBtn">🎬 ' + esc(t('emu.cheat.adSlot')) + '</button>');
      var lm = BT.modal({
        title: t('emu.cheat.freeLimitTitle'), body: body, buttons: [
          { label: '👑 ' + t('feed.upgrade'), kind: 'primary', testid: 'cheatUpgrade', onClick: function (c) { c(); m.close(); openProPurchaseModal('emu'); } },
          { label: t('common.close'), kind: 'ghost' }
        ]
      });
      var ad = lm.card.querySelector('#chAdBtn');
      if (ad) ad.addEventListener('click', function () { lm.close(); m.close(); BT.rewardedAd(function () { state.emuTrial.cheat = true; BT.save(); BT.toast(t('emu.cheat.slotAdded')); openCheatModal(); }); });
    }
    function addCheat(name, code) {
      name = String(name || '').trim(); code = String(code || '').trim().toUpperCase();
      if (!name || !code) { BT.toast(t('emu.cheat.needBoth')); return; }
      if (!/^[A-Z0-9\- ]{3,24}$/.test(code)) { BT.toast(t('comm.importBlocked')); return; }
      list = state.emuCheats[cid] || [];
      if (list.length >= cheatSlotLimit()) { limitModal(); return; }
      list.push({ id: 'c' + Date.now().toString(36) + Math.floor(Math.random() * 100), name: name.slice(0, 20), code: code, on: true });
      state.emuCheats[cid] = list; BT.save(); applyEmuCheats(); BT.sfx('unlock'); rerender();
    }
    function toggleCheat(id) {
      list = state.emuCheats[cid] || [];
      var c = list.filter(function (x) { return x.id === id; })[0]; if (!c) return;
      var act = list.filter(function (x) { return x.on; }).length;
      if (!c.on && act >= cheatSlotLimit()) { limitModal(); return; }
      c.on = !c.on; BT.save(); applyEmuCheats(); BT.sfx('click'); rerender();
    }
    m.card.querySelectorAll('[data-cheat-toggle]').forEach(function (b) { b.addEventListener('click', function () { toggleCheat(b.getAttribute('data-cheat-toggle')); }); });
    m.card.querySelectorAll('[data-cheat-del]').forEach(function (b) { b.addEventListener('click', function () {
      var id = b.getAttribute('data-cheat-del'); state.emuCheats[cid] = (state.emuCheats[cid] || []).filter(function (x) { return x.id !== id; }); BT.save(); applyEmuCheats(); rerender();
    }); });
    var addBtn = m.card.querySelector('#cheatAddBtn');
    if (addBtn) addBtn.addEventListener('click', function () { addCheat(m.card.querySelector('#cheatName').value, m.card.querySelector('#cheatCode').value); });
    m.card.querySelectorAll('[data-sample]').forEach(function (b) { b.addEventListener('click', function () { var s = E.CHEAT_SAMPLES[Number(b.getAttribute('data-sample'))]; addCheat(s.name, s.code); }); });
    if (pro) {
      var sp = m.card.querySelector('#savePreset');
      if (sp) sp.addEventListener('click', function () {
        var l = state.emuCheats[cid] || []; var name = t('emu.cheat.presetName', { n: state.emuCheatPresets.length + 1 });
        state.emuCheatPresets.push({ name: name, cart: cid, cheats: JSON.parse(JSON.stringify(l)) }); BT.save(); BT.toast(t('emu.cheat.presetSaved')); rerender();
      });
      m.card.querySelectorAll('[data-papply]').forEach(function (b) { b.addEventListener('click', function () {
        var p = state.emuCheatPresets[Number(b.getAttribute('data-papply'))]; if (!p) return;
        state.emuCheats[cid] = JSON.parse(JSON.stringify(p.cheats)).map(function (c) { c.on = true; return c; }); BT.save(); applyEmuCheats(); rerender();
      }); });
      m.card.querySelectorAll('[data-pdel]').forEach(function (b) { b.addEventListener('click', function () { state.emuCheatPresets.splice(Number(b.getAttribute('data-pdel')), 1); BT.save(); BT.toast(t('emu.cheat.presetDeleted')); rerender(); }); });
    }
  }

  /* ---------- keyboard for mini-game & emu ---------- */
  function mapKey(k) {
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') return 'left';
    if (k === 'ArrowRight' || k === 'd' || k === 'D') return 'right';
    if (k === 'ArrowUp' || k === 'w' || k === 'W') return 'up';
    if (k === 'ArrowDown' || k === 's' || k === 'S') return 'down';
    if (k === ' ' || k === 'Spacebar') return 'jump';
    return null;
  }
  function onKeyDown(e) {
    if (document.querySelector('.modal-backdrop, .ad-backdrop')) return;
    var a = mapKey(e.key); if (!a) return;
    if (GS && GS.runner) { e.preventDefault(); if (!GS.runner.isOver()) GS.runner.setKey(a, true); }
    else if (ES && ES.runtime) { e.preventDefault(); ES.runtime.setKey(a, true); }
  }
  function onKeyUp(e) {
    var a = mapKey(e.key); if (!a) return;
    if (GS && GS.runner) GS.runner.setKey(a, false);
    else if (ES && ES.runtime) ES.runtime.setKey(a, false);
  }

  /* ---------- init ---------- */
  function init() {
    BT.i18n.set(BT.i18n.lang);
    var sel = document.getElementById('langSelect');
    sel.innerHTML = BT.LANGS.map(function (c) { return '<option value="' + c + '">' + esc(BT.LANG_LABELS[c]) + '</option>'; }).join('');
    sel.value = BT.i18n.lang;
    sel.addEventListener('change', function () { BT.i18n.set(sel.value); BT.closeAllModals(); render(); });
    BT.$$('.nav-item').forEach(function (b) {
      b.addEventListener('click', function () { BT.sfx('click'); ui.tab = b.getAttribute('data-tab'); if (ui.tab === 'more' && !ui.moreView) ui.moreView = 'friends'; if (GS) closeGame(); if (ES) closeEmu(); render(); });
    });
    var pill = document.getElementById('coinPill');
    if (pill) pill.addEventListener('click', function () { ui.tab = 'more'; ui.moreView = 'pro'; render(); });
    document.getElementById('coinCount').textContent = fmt(state.coins);
    window.addEventListener('resize', function () { if (ui.tab === 'play') fitFeed(); if (ES) fitEmuCanvas(); });
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);
    window.addEventListener('aibit:coins', function () { var cc = document.getElementById('coinCount'); if (cc) cc.textContent = fmt(state.coins); });
    render();
    computeTier().then(function () { if (!GS && !ES) rerenderKeepScroll(); });
  }

  window.AIBIT_APP = {
    ui: ui, render: render, playGame: playGame, closeGame: closeGame, startEmu: startEmu, closeEmu: closeEmu,
    allDefs: allDefs, findDef: findDef, shareLimit: shareLimit, openControlsModal: openControlsModal,
    openProPurchaseModal: openProPurchaseModal, computeTier: computeTier, sanitizeGameSpec: G.sanitizeGameSpec,
    parsePrompt: G.parsePrompt, openCheatModal: openCheatModal, S: function () { return GS; }, E: function () { return ES; },
    SEEDS: SEEDS, PROMPTS: PROMPTS
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
