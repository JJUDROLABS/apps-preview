/* AIBIT app: views (play/create/emu/community/more), game screen, emu screen, controls modal */
(function () {
  'use strict';
  var BT = window.BT, t = BT.t, esc = BT.esc, state = BT.state;
  var G = window.AIBIT_GAMES, E = window.AIBIT_EMU;
  var EMOJI = G.EMOJI;

  /* build-mode switch: config.js / ?mode=production 에서는 테스트 UI를 숨깁니다 */
  function isProdBuild() { return String(window.JJUDRO_BUILD_MODE || '').toLowerCase() === 'production'; }

  /* ---------- v1.6: app-wide theme (dark / light) + Delta-style 9-console handheld skins ---------- */
  var THEME_KEY = 'uiTheme';
  var SKIN_KEY = 'emuSkin';
  var SKINS = [
    { id: 'classic', pro: false, labelKey: 'emu.skin.classic' },
    { id: 'gray',    pro: false, labelKey: 'emu.skin.gray' },
    { id: 'pink',    pro: true,  labelKey: 'emu.skin.pink' },
    { id: 'purple',  pro: true,  labelKey: 'emu.skin.purple' },
    { id: 'cyber',   pro: true,  labelKey: 'emu.skin.cyber' }
  ];
  var SKIN_MAP = {};
  SKINS.forEach(function (s) { SKIN_MAP[s.id] = s; });
  var DEVICE_TAG = { gb: 'DOT MATRIX · 8-BIT', gbc: 'COLOR · 8-BIT', nes: '8-BIT HOME', md: '16-BIT ARCADE', gba: 'ADVANCE · 32-BIT', sfc: 'SUPER · 16-BIT', nds: 'DUAL SCREEN', n64: '64-BIT · ANALOG', ps1: 'DUALSHOCK · 32-BIT' };

  function curTheme() {
    var th = null;
    try { th = document.documentElement.getAttribute('data-theme'); } catch (e) { }
    if (th !== 'light' && th !== 'dark') th = state.uiTheme === 'light' ? 'light' : 'dark';
    return th;
  }
  function applyTheme(th, silent) {
    th = th === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', th);
    state.uiTheme = th;
    try { localStorage.setItem(THEME_KEY, th); } catch (e) { }
    var mt = document.querySelector('meta[name="theme-color"]'); if (mt) mt.setAttribute('content', th === 'light' ? '#F4F6FA' : '#0b0f1e');
    if (!silent) BT.save();
    updateThemeButtons();
  }
  function updateThemeButtons() {
    var th = curTheme();
    var lbl = t('theme.toggleAria');
    BT.$$('[data-theme-toggle]').forEach(function (b) {
      b.setAttribute('aria-label', lbl); b.setAttribute('title', lbl);
      var ic = b.querySelector('.theme-ico'); if (ic) ic.textContent = th === 'light' ? '🌙' : '☀️';
    });
    BT.$$('[data-set-theme]').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-set-theme') === th); });
    BT.$$('.theme-now').forEach(function (n) { n.textContent = t('theme.current', { name: t('theme.' + th) }); });
  }
  function toggleTheme() {
    applyTheme(curTheme() === 'light' ? 'dark' : 'light');
    BT.sfx('click');
    if (!ES) BT.toast(t('theme.saved', { name: t('theme.' + curTheme()) }));
  }
  function curEmuSkin() {
    var id = state.emuSkin;
    if (!SKIN_MAP[id]) { try { id = localStorage.getItem(SKIN_KEY); } catch (e) { id = null; } }
    if (!SKIN_MAP[id]) id = 'classic';
    if (SKIN_MAP[id].pro && !state.pro) id = 'classic';
    return id;
  }
  function applySkinUI() {
    var id = curEmuSkin();
    var dev = document.getElementById('emuDevice'); if (dev) dev.setAttribute('data-skin', id);
    var sc = document.getElementById('emuScreen'); if (sc) sc.setAttribute('data-skin', id);
    var chip = document.getElementById('stSkin'); if (chip) chip.textContent = '🎨 ' + t(SKIN_MAP[id].labelKey);
    BT.$$('.skin-card[data-skin]').forEach(function (c) { c.classList.toggle('active', c.getAttribute('data-skin') === id); });
    BT.$$('[data-cskin]').forEach(function (c) { c.classList.toggle('skin-on', c.getAttribute('data-cskin') === id); });
  }
  function setEmuSkin(id) {
    if (!SKIN_MAP[id]) return false;
    if (SKIN_MAP[id].pro && !state.pro) return false;
    state.emuSkin = id; BT.save();
    try { localStorage.setItem(SKIN_KEY, id); } catch (e) { }
    applySkinUI();
    return true;
  }
  function skinCardsHtml() {
    var cur = curEmuSkin();
    return SKINS.map(function (s) {
      var locked = s.pro && !state.pro, active = cur === s.id;
      return '<button type="button" class="skin-card skin-' + s.id + (active ? ' active' : '') + (locked ? ' locked' : '') + '" data-skin="' + s.id + '" data-testid="skinCard-' + s.id + '" aria-label="' + esc(t(s.labelKey)) + '">' +
        '<span class="skin-swatch"><span class="sw-screen"></span><span class="sw-dpad"></span><span class="sw-btn"></span><span class="sw-btn"></span></span>' +
        '<span class="skin-meta"><b>' + esc(t(s.labelKey)) + '</b><span class="mini-badge ' + (s.pro ? 'pro' : 'trial') + '">' + esc(s.pro ? '👑 ' + t('emu.skin.pro') : t('emu.skin.free')) + '</span></span>' +
        '</button>';
    }).join('');
  }
  function tryPickSkin(id) {
    if (!SKIN_MAP[id]) return;
    if (SKIN_MAP[id].pro && !state.pro) { BT.sfx('click'); BT.toast(t('emu.skin.proToast', { name: t(SKIN_MAP[id].labelKey) })); openProPurchaseModal('emu'); return; }
    if (setEmuSkin(id)) { BT.sfx('unlock'); BT.toast(t('emu.skin.saved', { name: t(SKIN_MAP[id].labelKey) })); }
  }
  function bindSkinCards(root) {
    root.querySelectorAll('.skin-card[data-skin]').forEach(function (c) {
      c.addEventListener('click', function () { tryPickSkin(c.getAttribute('data-skin')); });
    });
  }
  function openSkinModal() {
    var body = '<p class="sub">' + esc(t('emu.skin.sub')) + '</p><div class="skin-grid" id="skinGrid">' + skinCardsHtml() + '</div>' +
      (state.pro ? '' : '<div class="notice notice-soft">👑 ' + esc(t('emu.skin.proNote')) + '</div>');
    var m = BT.modal({ title: '🎨 ' + t('emu.skin.title'), body: body, id: 'skinModal', cls: 'skin-modal', buttons: [{ label: t('common.close'), kind: 'ghost' }] });
    bindSkinCards(m.card);
    return m;
  }
  function skinChipsHtml() {
    var cur = curEmuSkin();
    return SKINS.map(function (s) {
      var locked = s.pro && !state.pro;
      return '<button type="button" class="chip' + (cur === s.id ? ' skin-on' : '') + (locked ? ' locked' : '') + '" data-cskin="' + s.id + '" data-testid="skinChip-' + s.id + '">' + esc(t(s.labelKey)) + (locked ? ' 🔒' : '') + '</button>';
    }).join('');
  }
  function bindSkinChips(root) {
    root.querySelectorAll('[data-cskin]').forEach(function (c) {
      c.addEventListener('click', function () { tryPickSkin(c.getAttribute('data-cskin')); });
    });
  }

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
    { id: 's12', engine: 'catcher', theme: 'ocean', speed: 1.15, objMul: 1.0, difficulty: 2, reward: 6, pattern: 'gust', nameKey: 'game.seed12.name', descKey: 'game.seed12.desc', promptKey: 'game.seed12.prompt', creator: 'ArcadeOwl', base: { day: [880, 72], week: [5300, 372], month: [20100, 1330] } },
    { id: 's13', engine: 'rpg', theme: 'retro', speed: 1.0, objMul: 1.0, difficulty: 2, reward: 7, pattern: 'dungeon', nameKey: 'game.seed13.name', descKey: 'game.seed13.desc', promptKey: 'game.seed13.prompt', creator: 'PixelFox', base: { day: [1180, 102], week: [6900, 530], month: [26400, 1920] } },
    { id: 's14', engine: 'rpg', theme: 'space', speed: 1.1, objMul: 1.05, difficulty: 3, reward: 8, pattern: 'space', nameKey: 'game.seed14.name', descKey: 'game.seed14.desc', promptKey: 'game.seed14.prompt', creator: 'NeonMoth', base: { day: [940, 86], week: [5700, 448], month: [21800, 1610] } },
    { id: 's15', engine: 'sidescroller', theme: 'cyber', speed: 1.05, objMul: 1.0, difficulty: 2, reward: 7, pattern: 'street', nameKey: 'game.seed15.name', descKey: 'game.seed15.desc', promptKey: 'game.seed15.prompt', creator: 'ArcadeOwl', base: { day: [1260, 110], week: [7400, 566], month: [28700, 2040] } },
    { id: 's16', engine: 'sidescroller', theme: 'retro', speed: 1.0, objMul: 0.95, difficulty: 1, reward: 6, pattern: 'castle', nameKey: 'game.seed16.name', descKey: 'game.seed16.desc', promptKey: 'game.seed16.prompt', creator: 'RetroWolf', base: { day: [1520, 128], week: [8800, 672], month: [33100, 2470] } }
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

  /* ---------- emulator supported consoles (v1.5: 9 consoles — 5 FREE incl. GBA, 4 PRO — auto-fit key layouts, pad auto-registration) ---------- */
  var CONSOLE_IDS = ['gb', 'gbc', 'nes', 'md', 'gba', 'sfc', 'nds', 'n64', 'ps1'];
  var CONSOLES = {
    gb:  { id: 'gb',  short: 'GB',   nameKey: 'emu.console.gb',  extKey: 'emu.support.ext.gb',  keysKey: 'emu.support.keys.gb',  exts: ['gb'],       free: true,  shoulder: false, diamond: false, dual: false },
    gbc: { id: 'gbc', short: 'GBC',  nameKey: 'emu.console.gbc', extKey: 'emu.support.ext.gbc', keysKey: 'emu.support.keys.gbc', exts: ['gbc'],      free: true,  shoulder: false, diamond: false, dual: false },
    nes: { id: 'nes', short: 'NES',  nameKey: 'emu.console.nes', extKey: 'emu.support.ext.nes', keysKey: 'emu.support.keys.nes', exts: ['nes'],      free: true,  shoulder: false, diamond: false, dual: false },
    md:  { id: 'md',  short: 'MD',   nameKey: 'emu.console.md',  extKey: 'emu.support.ext.md',  keysKey: 'emu.support.keys.md',  exts: ['md', 'gen', 'smd'], free: true, shoulder: false, diamond: false, dual: false, six: true, noBios: true },
    gba: { id: 'gba', short: 'GBA',  nameKey: 'emu.console.gba', extKey: 'emu.support.ext.gba', keysKey: 'emu.support.keys.gba', exts: ['gba'],      free: true,  shoulder: true,  diamond: false, dual: false },
    sfc: { id: 'sfc', short: 'SNES', nameKey: 'emu.console.sfc', extKey: 'emu.support.ext.sfc', keysKey: 'emu.support.keys.sfc', exts: ['sfc', 'smc'], free: false, shoulder: true,  diamond: true,  dual: false },
    nds: { id: 'nds', short: 'NDS',  nameKey: 'emu.console.nds', extKey: 'emu.support.ext.nds', keysKey: 'emu.support.keys.nds', exts: ['nds'],      free: false, shoulder: true,  diamond: true,  dual: true },
    n64: { id: 'n64', short: 'N64',  nameKey: 'emu.console.n64', extKey: 'emu.support.ext.n64', keysKey: 'emu.support.keys.n64', exts: ['n64', 'z64', 'v64'], free: false, shoulder: false, diamond: false, dual: false, analog: true, cpad: true, noBios: true },
    ps1: { id: 'ps1', short: 'PS1',  nameKey: 'emu.console.ps1', extKey: 'emu.support.ext.ps1', keysKey: 'emu.support.keys.ps1', exts: ['chd', 'cue', 'bin', 'iso'], free: false, shoulder: false, diamond: false, dual: false, dualShock: true, bios: true }
  };
  var EXT_TO_CONSOLE = { gb: 'gb', gbc: 'gbc', nes: 'nes', md: 'md', gen: 'md', smd: 'md', gba: 'gba', sfc: 'sfc', smc: 'sfc', nds: 'nds', n64: 'n64', z64: 'n64', v64: 'n64', chd: 'ps1', cue: 'ps1', bin: 'ps1', iso: 'ps1' };
  var SEL_KEY = 'selectedConsole';
  function curEmuConsole() {
    var c = state.selectedConsole || state.emuConsole;
    if (typeof c !== 'string' || !CONSOLES[c]) { try { c = localStorage.getItem(SEL_KEY); } catch (e) { c = null; } }
    return CONSOLES[c] ? c : 'gb';
  }
  /* v1.5: selecting a console registers it as selectedConsole (state + localStorage) so that console's dedicated pad always comes up first */
  function setSelectedConsole(id) {
    if (!CONSOLES[id]) return false;
    state.selectedConsole = id; state.emuConsole = id; BT.save();
    try { localStorage.setItem(SEL_KEY, id); } catch (e) { }
    return true;
  }
  function rpgLabels() {
    return {
      e_slime: t('rpg.enemy.slime'), e_bat: t('rpg.enemy.bat'), e_golem: t('rpg.enemy.golem'),
      enc: t('rpg.msg.enc'), hit: t('rpg.msg.hit'), defend: t('rpg.msg.defend'), heal: t('rpg.msg.heal'), noMp: t('rpg.msg.noMp'),
      ehit: t('rpg.msg.ehit'), ko: t('rpg.msg.ko'), lvup: t('rpg.msg.lvup'), flee: t('rpg.msg.flee'), fleeFail: t('rpg.msg.fleeFail'),
      chest: t('rpg.msg.chest'), exitLocked: t('rpg.msg.exitLocked'), over: t('rpg.msg.over'), turn: t('rpg.msg.turn'), eturn: t('rpg.msg.eturn'),
      battleTitle: t('rpg.battle.title'), hp: t('hud.hp'), mp: t('hud.mp'), lv: t('hud.level'), exp: t('hud.exp'), gold: t('hud.gold'),
      bAttack: t('rpg.battle.attack'), bDefend: t('rpg.battle.defend'), bHeal: t('rpg.battle.heal'), bFlee: t('rpg.battle.flee')
    };
  }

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
    updateThemeButtons();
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
    var filters = ['all', 'shoot', 'jump', 'brick', 'survival', 'coin', 'rpg', 'action'];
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
      '<div class="preset-row">' + [1, 2, 3, 4, 5, 6].map(function (n) {
        var ex = t('create.preset' + n);
        return '<button type="button" class="chip fill-chip" data-fill="' + esc(ex) + '">✨ ' + esc(ex) + '</button>';
      }).join('') + '</div>' +
      '<button type="button" class="btn btn-primary btn-lg btn-block" id="genBtn">' + esc(t('create.btn')) + '</button>' +
      '<div class="device-line">📱 ' + esc(t('create.deviceFor', { tier: t('tier.' + tierKey() + '.name') })) + ' · ' + esc(t('create.tierOpt', { opt: t('tier.' + tierKey() + '.opt') })) + '</div>' +
      '</section>' +
      '<section class="card genre-tips">' +
      '<h3>🧭 ' + esc(t('create.genreTitle')) + '</h3>' +
      '<div class="chips row-scroll genre-tabs">' + ['shoot', 'jump', 'brick', 'survival', 'coin', 'rpg', 'action'].map(function (x) {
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
      '<button type="button" class="seg' + (ui.moreView === 'settings' ? ' active' : '') + '" data-mview="settings" aria-label="' + esc(t('more.settings')) + '" title="' + esc(t('more.settings')) + '">⚙️</button>' +
      '</div><div id="moreBody"></div>';
    main.innerHTML = html;
    main.querySelectorAll('[data-mview]').forEach(function (b) { b.addEventListener('click', function () { ui.moreView = b.getAttribute('data-mview'); BT.sfx('click'); render(); }); });
    var body = main.querySelector('#moreBody');
    if (ui.moreView === 'friends') renderFriends(body);
    else if (ui.moreView === 'pro') renderPro(body);
    else if (ui.moreView === 'settings') renderSettings(body);
    else renderGuide(body);
  }

  function renderSettings(root) {
    var th = curTheme();
    var html = '<div class="view-head"><div><h2>⚙️ ' + esc(t('more.settings')) + '</h2><p class="sub">' + esc(t('theme.sub')) + '</p></div></div>' +
      '<section class="card theme-card"><h3>🌗 ' + esc(t('theme.title')) + '</h3>' +
      '<div class="theme-seg" role="group" aria-label="' + esc(t('theme.title')) + '">' +
      '<button type="button" class="seg' + (th === 'dark' ? ' active' : '') + '" data-set-theme="dark" data-testid="themeDark">🌙 ' + esc(t('theme.dark')) + '</button>' +
      '<button type="button" class="seg' + (th === 'light' ? ' active' : '') + '" data-set-theme="light" data-testid="themeLight">☀️ ' + esc(t('theme.light')) + '</button>' +
      '</div><div class="theme-now">' + esc(t('theme.current', { name: t('theme.' + th) })) + '</div></section>' +
      '<section class="card"><h3>🎨 ' + esc(t('emu.skin.title')) + '</h3><p class="sub">' + esc(t('emu.skin.sub')) + '</p>' +
      '<div class="skin-grid" id="settingsSkinGrid">' + skinCardsHtml() + '</div>' +
      (state.pro ? '' : '<div class="notice notice-soft">👑 ' + esc(t('emu.skin.proNote')) + '</div>') + '</section>' +
      '<section class="card"><p class="sub">' + esc(t('emu.skin.autoSave')) + '</p></section>';
    root.innerHTML = html;
    root.querySelectorAll('[data-set-theme]').forEach(function (b) {
      b.addEventListener('click', function () {
        var th2 = b.getAttribute('data-set-theme');
        applyTheme(th2); BT.sfx('click'); BT.toast(t('theme.saved', { name: t('theme.' + th2) }));
        root.querySelectorAll('[data-set-theme]').forEach(function (x) { x.classList.toggle('active', x.getAttribute('data-set-theme') === th2); });
        var nw = root.querySelector('.theme-now'); if (nw) nw.textContent = t('theme.current', { name: t('theme.' + th2) });
      });
    });
    bindSkinCards(root);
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
    var pr = root.querySelector('#proRestoreBtn'); if (pr) pr.addEventListener('click', function () { window.PlayBillingBridge.restore().then(function () { BT.toast(t('pro.restored')); }); });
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
      'function setTxt(id,v){var e=document.getElementById(id);if(e)e.textContent=v;}',
      'function renderCtrl(ph){var ctrl=document.getElementById("ctrl");var h="";function B(k,t){return "<button data-key=\\\""+k+"\\\">"+t+"</button>";}',
      ' if(spec.engine==="rpg"){ if(ph==="battle"){ h=B("attack","⚔ "+L.bAttack)+B("defend","🛡 "+L.bDefend)+B("heal","✨ "+L.bHeal)+B("flee","🏃 "+L.bFlee); } else { h=B("up","▲")+B("left","◀")+B("down","▼")+B("right","▶"); } }',
      ' else if(spec.engine==="sidescroller"){ h=B("left","◀")+B("right","▶")+B("jump","⤒ "+L.jump)+B("attack","⚔ "+L.attack); }',
      ' else if(spec.engine==="jumper"){ h=B("jump","⤒ "+L.jump); }',
      ' else { h=B("left","◀")+B("right","▶"); }',
      ' ctrl.innerHTML=h; Array.prototype.forEach.call(ctrl.querySelectorAll("[data-key]"),function(b){var k=b.getAttribute("data-key");function d(e){e.preventDefault();b.classList.add("pressed");runner.setKey(k,true);}function u(e){b.classList.remove("pressed");runner.setKey(k,false);}b.addEventListener("pointerdown",d);b.addEventListener("pointerup",u);b.addEventListener("pointerleave",u);b.addEventListener("pointercancel",u);});}',
      'function onStats(st){ if(spec.engine==="rpg"){ setTxt("s",st.hp+"/"+st.maxHp); setTxt("b",st.lv); setTxt("l",st.mp+"/"+st.maxMp); setTxt("c",st.gold); } }',
      'function onPhase(ph){ renderCtrl(ph); }',
      'function newRun(){ if(runner){try{runner.stop();}catch(e){}} over.hidden=true; coins=0; document.getElementById("c").textContent="0"; if(spec.engine!=="rpg"){ document.getElementById("s").textContent="0"; } runner=AIBIT_GAMES.createGame(cv,spec,{tier:"STANDARD",sfx:tone,haptic:function(){if(navigator.vibrate)navigator.vibrate(8);},L:L,onStats:onStats,onPhase:onPhase,onScore:function(s){if(spec.engine!=="rpg")document.getElementById("s").textContent=s;},onLives:function(n){if(spec.engine!=="rpg")document.getElementById("l").textContent=n;},onCoin:function(n){coins+=n;if(spec.engine!=="rpg")document.getElementById("c").textContent=coins;tone("coin");},onClear:function(){tone("clear");},onOver:function(res){if(res.score>best){best=res.score;if(spec.engine!=="rpg")document.getElementById("b").textContent=best;}document.getElementById("fs").textContent=res.score;document.getElementById("fc").textContent=coins;var ot=document.querySelector(".ot");if(ot&&res.cleared)ot.textContent=L.clear;over.hidden=false;tone("over");}}); runner.start(); renderCtrl(spec.engine==="rpg"?"map":"play"); }',
      'document.getElementById("again").addEventListener("click",newRun);',
      'var active=false; function pos(e){var r=cv.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top};}',
      'cv.addEventListener("pointerdown",function(e){active=true;var p=pos(e);runner.setPointer(p.x,p.y,"down");});',
      'cv.addEventListener("pointermove",function(e){if(!active)return;var p=pos(e);runner.setPointer(p.x,p.y,"move");});',
      'function up(){if(!active)return;active=false;runner.setPointer(0,0,"up");}',
      'cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);',
      'document.addEventListener("keydown",function(e){var k=e.key;var a=(k==="ArrowLeft"||k==="a"||k==="A")?"left":(k==="ArrowRight"||k==="d"||k==="D")?"right":(k==="ArrowUp"||k==="w"||k==="W")?"up":(k==="ArrowDown"||k==="s"||k==="S")?"down":(k===" "||k==="Spacebar")?"jump":(k==="z"||k==="Z"||k==="j")?"attack":(k==="x"||k==="X"||k==="k")?"defend":(k==="c"||k==="C"||k==="l")?"heal":(k==="v"||k==="V")?"flee":null;if(a){e.preventDefault();runner.setKey(a,true);}});',
      'document.addEventListener("keyup",function(e){var k=e.key;var a=(k==="ArrowLeft"||k==="a"||k==="A")?"left":(k==="ArrowRight"||k==="d"||k==="D")?"right":(k==="ArrowUp"||k==="w"||k==="W")?"up":(k==="ArrowDown"||k==="s"||k==="S")?"down":(k===" "||k==="Spacebar")?"jump":null;if(a){runner.setKey(a,false);}});',
      'newRun();',
      '})();'
    ];
    return lines.join('\n');
  }
  function buildStandaloneHtml(def, gamesSource) {
    var specObj = G.sanitizeGameSpec(def.spec).spec;
    var L = {
      score: t('hud.score'), best: t('hud.best'), lives: t('hud.lives'), over: t('game.over'), clear: t('game.clear'), final: t('game.finalScore'),
      again: t('common.again'), coinTotal: t('game.coinTotal').replace(/\{n\}/g, '').trim(), ctrl: t('game.ctrl.' + specObj.engine),
      left: t('ctrl.left'), right: t('ctrl.right'), jump: t('ctrl.jump'), attack: t('ctrl.attack'), up: t('ctrl.up'), down: t('ctrl.down'), badge: t('offline.badge')
    };
    if (specObj.engine === 'rpg') { var rl = rpgLabels(); for (var rk in rl) if (Object.prototype.hasOwnProperty.call(rl, rk)) L[rk] = rl[rk]; }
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
      'button{font-family:inherit;cursor:pointer;border-radius:14px;border:1px solid rgba(34,211,238,.4);background:#182048;color:#e8f1ff;font-weight:800;min-height:50px;padding:0 14px;font-size:15px}',
      '.primary{background:linear-gradient(135deg,#22d3ee,#0ea5e9);color:#04121c;border:0}',
      '#ctrl{display:flex;justify-content:center;flex-wrap:wrap;gap:8px;padding:10px 4px 4px}#ctrl button{flex:1 1 0;min-width:64px;max-width:120px;height:60px;font-size:18px;font-family:ui-monospace,Menlo,monospace;touch-action:none;user-select:none;padding:0 6px}',
      '#ctrl button.pressed{background:rgba(34,211,238,.3)}',
      '#hint{text-align:center;font-size:11px;color:#93a4c8;padding:2px 6px 8px;line-height:1.4}'
    ].join('\n');
    var hudHtml = specObj.engine === 'rpg'
      ? '<span>' + esc(L.hp) + ' <b id="s">20/20</b></span><span>' + esc(L.lv) + ' <b id="b">1</b></span><span>' + esc(L.mp) + ' <b id="l">8/8</b></span><span class="coin">🪙 <b id="c">0</b></span>'
      : '<span>' + esc(L.score) + ' <b id="s">0</b></span><span>' + esc(L.best) + ' <b id="b">0</b></span><span>' + esc(L.lives) + ' <b id="l">3</b></span><span class="coin">🪙 <b id="c">0</b></span>';
    return '<!DOCTYPE html>\n<html lang="' + BT.i18n.lang + '">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n' +
      '<title>AIBIT · ' + esc(gameName(def)) + '</title>\n<style>\n' + css + '\n</style>\n</head>\n<body>\n<div id="wrap">\n' +
      '<div id="hud">' + hudHtml + '</div>\n' +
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
  function controlsMarkup(kind, c, extra, mopts) {
    c = BT.sanitizeControls(c);
    mopts = mopts || {};
    var isStatic = !!mopts.static;
    var ctag = isStatic ? 'span' : 'button';
    var cls = 'ctrls mode-' + c.mode + ' hand-' + c.hand + ' kind-' + kind;
    var scale = BT.SIZE_PCT[c.size] / 100 * (mopts.scale || 1);
    var style = '--btn-scale:' + scale + ';--ctrl-op:' + (c.opacity / 100) + ';';
    function btn(key, text, aria, extraCls) {
      return '<' + ctag + (isStatic ? '' : ' type="button"') + ' class="ctrl-btn ' + (extraCls || '') + '" data-key="' + key + '" aria-label="' + esc(aria || text) + '">' + esc(text) + '</' + ctag + '>';
    }
    if (kind === 'emu') {
      var cid = CONSOLES[extra] ? extra : 'gb';
      var cd = CONSOLES[cid];
      if (cd.analog) {
        /* v1.4: N64 is the tallest layout — cap its button scale so L/XL still fit without crushing the game stage */
        var vw = (typeof window !== 'undefined' && window.innerWidth) || 390;
        var cap = vw <= 375 ? 1.08 : vw <= 400 ? 1.15 : 1.3;
        if (scale > cap) style = '--btn-scale:' + cap + ';--ctrl-op:' + (c.opacity / 100) + ';';
      }
      var html = '<div class="' + cls + ' emu-ctrl console-' + cid + '" style="' + style + '" data-console="' + cid + '">';
      var dpadHtml = '<div class="dpad emu-dpad">' +
        btn('up', '▲', t('ctrl.up'), 'pad-btn pad-up') + btn('left', '◀', t('ctrl.left'), 'pad-btn pad-left') +
        btn('down', '▼', t('ctrl.down'), 'pad-btn pad-down') + btn('right', '▶', t('ctrl.right'), 'pad-btn pad-right') + '</div>';
      if (cd.shoulder) {
        html += '<div class="emu-shoulders">' + btn('l', t('ctrl.l'), t('ctrl.l'), 'shoulder-btn') + btn('r', t('ctrl.r'), t('ctrl.r'), 'shoulder-btn') + '</div>';
      }
      /* ---- MD / Genesis (v1.4): D-Pad + 6 buttons A·B·C / X·Y·Z + START ---- */
      if (cd.six) {
        html += '<div class="emu-main">' + dpadHtml +
          '<div class="emu-faces md6">' +
          btn('x', 'X', t('ctrl.x'), 'face-btn md-x') + btn('y', 'Y', t('ctrl.y'), 'face-btn md-y') + btn('z', 'Z', t('ctrl.z'), 'face-btn md-z') +
          btn('a', 'A', t('ctrl.a'), 'face-btn md-a') + btn('b', 'B', t('ctrl.b'), 'face-btn md-b') + btn('c', 'C', t('ctrl.c'), 'face-btn md-c') +
          '</div></div>';
        html += '<div class="emu-system">' + btn('start', 'START', t('ctrl.start'), 'sys-btn') + '</div>';
        html += '</div>';
        return html;
      }
      /* ---- N64 (v1.4): analog stick (left) + D-Pad + L·Z·R + A·B + yellow C buttons + START ---- */
      if (cd.analog) {
        html += '<div class="emu-shoulders n64-trig">' +
          btn('l', 'L', t('ctrl.l'), 'shoulder-btn') + btn('z', 'Z', t('ctrl.z'), 'shoulder-btn trig-btn') + btn('r', 'R', t('ctrl.r'), 'shoulder-btn') + '</div>';
        html += '<div class="emu-main n64-main">';
        html += '<div class="emu-n64-left">' +
          '<div class="emu-stick" data-stick="n64" role="application" aria-label="' + esc(t('ctrl.analog')) + '"><span class="emu-stick-knob"></span></div>' +
          dpadHtml + '</div>';
        html += '<div class="emu-n64-right">' +
          '<div class="emu-faces ab n64-ab">' + btn('b', 'B', t('ctrl.b'), 'face-btn') + btn('a', 'A', t('ctrl.a'), 'face-btn') + '</div>' +
          '<div class="emu-faces cpad">' +
          btn('c-up', '▲', t('ctrl.cup'), 'c-btn c-up') + btn('c-left', '◀', t('ctrl.cleft'), 'c-btn c-left') +
          btn('c-right', '▶', t('ctrl.cright'), 'c-btn c-right') + btn('c-down', '▼', t('ctrl.cdown'), 'c-btn c-down') + '</div>';
        html += '</div></div>';
        html += '<div class="emu-system">' + btn('start', 'START', t('ctrl.start'), 'sys-btn') + '</div>';
        html += '</div>';
        return html;
      }
      /* ---- PS1 (v1.4): DualShock — L2/L1 · R1/R2 + D-Pad + △ ○ × □ + SELECT·START + bottom analog sticks ---- */
      if (cd.dualShock) {
        html += '<div class="emu-shoulders ds">' +
          '<div class="sh-group sh-left">' + btn('l2', 'L2', t('ctrl.l2'), 'shoulder-btn ds-btn') + btn('l1', 'L1', t('ctrl.l1'), 'shoulder-btn ds-btn') + '</div>' +
          '<div class="sh-group sh-right">' + btn('r1', 'R1', t('ctrl.r1'), 'shoulder-btn ds-btn') + btn('r2', 'R2', t('ctrl.r2'), 'shoulder-btn ds-btn') + '</div>' +
          '</div>';
        html += '<div class="emu-main">' + dpadHtml +
          '<div class="emu-faces diamond ps-faces">' +
          btn('tri', '△', t('ctrl.triangle'), 'face-btn ps-tri face-x') + btn('sq', '□', t('ctrl.square'), 'face-btn ps-sq face-y') +
          btn('cir', '○', t('ctrl.circle'), 'face-btn ps-cir face-a') + btn('cro', '×', t('ctrl.cross'), 'face-btn ps-cro face-b') +
          '</div></div>';
        html += '<div class="emu-system">' + btn('select', 'SELECT', t('ctrl.select'), 'sys-btn') + btn('start', 'START', t('ctrl.start'), 'sys-btn') + '</div>';
        html += '<div class="emu-analog-row" aria-hidden="true"><span class="emu-analog"><i></i></span><span class="emu-analog"><i></i></span></div>';
        html += '</div>';
        return html;
      }
      html += '<div class="emu-main">';
      html += dpadHtml;
      html += '<div class="emu-faces ' + (cd.diamond ? 'diamond' : 'ab') + '">';
      if (cd.diamond) {
        html += btn('x', 'X', t('ctrl.x'), 'face-btn face-x') + btn('y', 'Y', t('ctrl.y'), 'face-btn face-y') +
          btn('a', 'A', t('ctrl.a'), 'face-btn face-a') + btn('b', 'B', t('ctrl.b'), 'face-btn face-b');
      } else {
        html += btn('b', 'B', t('ctrl.b'), 'face-btn') + btn('a', 'A', t('ctrl.a'), 'face-btn');
      }
      html += '</div></div>';
      html += '<div class="emu-system">' + btn('select', 'SELECT', t('ctrl.select'), 'sys-btn') + btn('start', 'START', t('ctrl.start'), 'sys-btn') + '</div>';
      html += '</div>';
      return html;
    }
    if (kind === 'rpg') {
      var phase = extra || 'map';
      if (phase === 'battle') {
        return '<div class="' + cls + ' rpg-battle-ctrls" style="' + style + '">' +
          btn('attack', '⚔ ' + t('rpg.battle.attack'), t('rpg.battle.attack'), 'rpg-cmd cmd-attack') +
          btn('defend', '🛡 ' + t('rpg.battle.defend'), t('rpg.battle.defend'), 'rpg-cmd cmd-defend') +
          btn('heal', '✨ ' + t('rpg.battle.heal'), t('rpg.battle.heal'), 'rpg-cmd cmd-heal') +
          btn('flee', '🏃 ' + t('rpg.battle.flee'), t('rpg.battle.flee'), 'rpg-cmd cmd-flee') +
          '</div>';
      }
      return '<div class="' + cls + '" style="' + style + '"><div class="dpad">' +
        btn('up', '▲', t('ctrl.up'), 'pad-btn pad-up') + btn('left', '◀', t('ctrl.left'), 'pad-btn pad-left') +
        btn('down', '▼', t('ctrl.down'), 'pad-btn pad-down') + btn('right', '▶', t('ctrl.right'), 'pad-btn pad-right') +
        '</div></div>';
    }
    if (kind === 'sidescroller') {
      var aBtn = btn('attack', '⚔ ' + t('ctrl.attack'), t('ctrl.attack'), 'sc-btn sc-attack');
      var jBtn = btn('jump', '⤒ ' + t('ctrl.jump'), t('ctrl.jump'), 'sc-btn sc-jump');
      if (c.mode === 'dpad') {
        return '<div class="' + cls + ' sc-ctrls" style="' + style + '"><div class="dpad">' +
          btn('up', '▲', t('ctrl.jump'), 'pad-btn pad-up') + btn('left', '◀', t('ctrl.left'), 'pad-btn pad-left') +
          btn('down', '▼', t('ctrl.down'), 'pad-btn pad-down') + btn('right', '▶', t('ctrl.right'), 'pad-btn pad-right') +
          '</div><div class="sc-actions">' + aBtn + '</div></div>';
      }
      if (c.mode === 'swipe') {
        return '<div class="' + cls + ' sc-ctrls" style="' + style + '"><div class="sc-actions">' + jBtn + aBtn + '</div>' +
          '<div class="ctrl-swipe-hint">👆 ' + esc(t('ctrl.swipeHint')) + '</div></div>';
      }
      return '<div class="' + cls + ' sc-ctrls" style="' + style + '">' +
        '<div class="sc-move">' + btn('left', '◀', t('ctrl.left'), 'sc-btn') + btn('right', '▶', t('ctrl.right'), 'sc-btn') + '</div>' +
        '<div class="sc-actions">' + jBtn + aBtn + '</div></div>';
    }
    if (c.mode === 'swipe') {
      return '<div class="' + cls + '" style="' + style + '"><div class="ctrl-swipe-hint">👆 ' + esc(t('ctrl.swipeHint')) + '</div></div>';
    }
    var single = (kind === 'jumper' || kind === 'emujump');
    if (c.mode === 'bigbtn' && !single && kind !== 'snake') {
      return '<div class="' + cls + ' bigbtn-row" style="' + style + '">' +
        btn('left', '◀', t('ctrl.left'), 'pad-btn') + btn('right', '▶', t('ctrl.right'), 'pad-btn') +
        '</div>';
    }
    if (c.mode === 'bigbtn' && single) {
      return '<div class="' + cls + ' bigbtn-row" style="' + style + '">' +
        btn('jump', '⤒ ' + t('ctrl.jump'), t('ctrl.jump'), 'pad-btn jump-btn') +
        '</div>';
    }
    // D-Pad (or snake bigbtn = 4 big direction buttons)
    return '<div class="' + cls + '" style="' + style + '"><div class="dpad">' +
      btn('up', '▲', t('ctrl.up'), 'pad-btn pad-up') + btn('left', '◀', t('ctrl.left'), 'pad-btn pad-left') +
      (single ? '' : btn('down', '▼', t('ctrl.down'), 'pad-btn pad-down')) + btn('right', '▶', t('ctrl.right'), 'pad-btn pad-right') +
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
    /* v1.4: N64 virtual analog stick — circular drag + direction reaction (left/right/up/down → jump) */
    root.querySelectorAll('[data-stick]').forEach(function (st) {
      var knob = st.querySelector('.emu-stick-knob');
      var active = false;
      var dirs = { left: false, right: false, up: false, down: false };
      function setDir(d, on) {
        if (dirs[d] === on) return;
        dirs[d] = on; st.classList.toggle('dir-' + d, on); onKey(d, on);
      }
      function move(e) {
        var r = st.getBoundingClientRect();
        var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        var max = r.width * 0.26;
        var dx = e.clientX - cx, dy = e.clientY - cy;
        var len = Math.sqrt(dx * dx + dy * dy) || 1;
        var cl = Math.min(len, max);
        dx = dx / len * cl; dy = dy / len * cl;
        if (knob) knob.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)';
        var th = max * 0.32;
        st.classList.toggle('active', len > th);
        setDir('left', dx < -th); setDir('right', dx > th); setDir('up', dy < -th); setDir('down', dy > th);
      }
      function end(e) {
        if (!active) return;
        active = false;
        if (knob) knob.style.transform = '';
        st.classList.remove('active');
        setDir('left', false); setDir('right', false); setDir('up', false); setDir('down', false);
      }
      st.addEventListener('pointerdown', function (e) { e.preventDefault(); active = true; try { st.setPointerCapture(e.pointerId); } catch (x) { } if (settings && settings.haptics !== false) haptic(8); move(e); });
      st.addEventListener('pointermove', function (e) { if (active) { e.preventDefault(); move(e); } });
      st.addEventListener('pointerup', end);
      st.addEventListener('pointercancel', end);
      st.addEventListener('lostpointercapture', end);
      st.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    });
  }

  function openControlsModal(onChange, ctx) {
    ctx = ctx || {};
    var cur = BT.sanitizeControls(state.controls);
    var curConsole = ctx.kind === 'emu' ? (CONSOLES[ctx.console] ? ctx.console : curEmuConsole()) : null;
    function previewTarget() {
      if (ctx.kind === 'emu') return { kind: 'emu', extra: curConsole, scale: 0.82 };
      if (ctx.kind === 'game' && ctx.engine) return { kind: ctx.engine, extra: ctx.getPhase ? ctx.getPhase() : (ctx.phase || 'map'), scale: 0.86 };
      return { kind: 'dodge', extra: null, scale: 0.9 };
    }
    function previewInner(c) {
      var pt = previewTarget();
      return '<div class="ctrl-preview-label">' + esc(t('ctrl.preview')) + '</div><div class="ctrl-preview-box' + (ctx.kind === 'emu' ? ' emu-preview' : '') + '">' + controlsMarkup(pt.kind, c, pt.extra, { static: true, scale: pt.scale }) + '</div>';
    }
    function consoleRowHtml() {
      if (ctx.kind !== 'emu') return '';
      return '<div class="ctrl-field"><div class="ctrl-label">' + esc(t('emu.support.selectTitle')) + '</div><div class="chips console-chips" id="ctrlConsoles">' +
        CONSOLE_IDS.map(function (id) {
          return '<button type="button" class="chip' + (curConsole === id ? ' active' : '') + '" data-cconsole="' + id + '">' + esc(CONSOLES[id].short) + '</button>';
        }).join('') + '</div></div>';
    }
    function skinRowHtml() {
      if (ctx.kind !== 'emu') return '';
      return '<div class="ctrl-field"><div class="ctrl-label">🎨 ' + esc(t('emu.skin.title')) + '</div><div class="skin-row" id="ctrlSkins">' + skinChipsHtml() + '</div></div>';
    }
    function seg(attr, val, label, active, testid) {
      return '<button type="button" class="seg' + (active ? ' active' : '') + '" data-' + attr + '="' + val + '"' + (testid ? ' data-testid="' + testid + '"' : '') + '>' + esc(label) + '</button>';
    }
    function bodyInner(c) {
      return '<div class="ctrl-preview" id="ctrlPreview">' + previewInner(c) + '</div>' +
        consoleRowHtml() + skinRowHtml() +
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
      m.card.querySelectorAll('[data-cconsole]').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-cconsole') === curConsole); });
      var hb = m.card.querySelector('#ctrlHaptics'); if (hb) { hb.classList.toggle('on', cur.haptics); hb.textContent = cur.haptics ? t('ctrl.on') : t('ctrl.off'); hb.setAttribute('aria-checked', cur.haptics); }
    }
    function bind() {
      bindSkinChips(m.card);
      m.card.querySelectorAll('[data-cconsole]').forEach(function (b) {
        b.addEventListener('click', function () {
          var id = b.getAttribute('data-cconsole'); if (!CONSOLES[id]) return;
          curConsole = id; BT.sfx('click');
          if (ctx.onConsole) ctx.onConsole(id); else setSelectedConsole(id);
          refreshPreview();
        });
      });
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
    var eng0 = def.spec.engine;
    var hudHtml;
    if (eng0 === 'rpg') {
      hudHtml = '<span>' + esc(t('hud.hp')) + ' <b id="gsHp">20/20</b></span><span>' + esc(t('hud.mp')) + ' <b id="gsMp">8/8</b></span><span>' + esc(t('hud.level')) + ' <b id="gsLv">1</b></span><span>EXP <b id="gsExp">0/10</b></span><span class="gs-coin" id="gsCoin">🪙 0</span>';
    } else {
      hudHtml = '<span>' + esc(t('hud.score')) + ' <b id="gsScore">0</b></span><span>' + esc(t('hud.best')) + ' <b id="gsBest">' + best0 + '</b></span><span>' + esc(t('hud.lives')) + ' <b id="gsLives">' + (def.spec.difficulty >= 3 ? 2 : 3) + '</b></span>' +
        (eng0 === 'sidescroller' ? '<span>🏁 <b id="gsProg">0%</b></span>' : '') + '<span class="gs-coin" id="gsCoin">🪙 0</span>';
    }
    el.innerHTML = '<div class="gs-top"><button type="button" class="icon-btn" id="gsBack" aria-label="' + esc(t('common.exit')) + '">✕</button>' +
      '<div class="gs-title"><b>' + esc(gameName(def)) + '</b><small>' + esc(t('genre.' + def.spec.genre)) + ' · ' + esc(t('theme.' + def.spec.theme)) + '</small></div>' +
      '<button type="button" class="icon-btn" id="gsKeys" aria-label="' + esc(t('ctrl.open')) + '">⚙️</button></div>' +
      '<div class="gs-hud">' + hudHtml + '</div>' +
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
      var dbg = (runner && runner.debug) ? runner.debug() : null;
      var phase = dbg && dbg.phase ? dbg.phase : 'map';
      ctrl.innerHTML = controlsMarkup(spec.engine, c, phase);
      bindControls(ctrl, function (k, down) { if (runner && !runner.isOver()) runner.setKey(k, down); }, c);
      var hint = el.querySelector('#gsHint');
      if (spec.engine === 'rpg') hint.textContent = phase === 'battle' ? t('rpg.hint.battle') : t('rpg.hint.map');
      else if (spec.engine === 'sidescroller') hint.textContent = t('game.ctrl.sidescroller');
      else hint.textContent = c.mode === 'swipe' ? '👆 ' + t('ctrl.swipeHint') : t('game.ctrl.' + spec.engine);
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
      var sc0 = el.querySelector('#gsScore'); if (sc0) sc0.textContent = '0';
      el.querySelector('#gsCoin').textContent = '🪙 0';
      var localSpec = JSON.parse(JSON.stringify(spec));
      runner = G.createGame(canvas, localSpec, {
        tier: currentTier(), sfx: BT.sfx, haptic: haptic,
        L: spec.engine === 'rpg' ? rpgLabels() : null,
        onScore: function (s) { var e = el.querySelector('#gsScore'); if (e) e.textContent = s; },
        onLives: function (n) { var e = el.querySelector('#gsLives'); if (e) e.textContent = n; },
        onStats: function (stt) {
          if (spec.engine === 'rpg') {
            var hp = el.querySelector('#gsHp'); if (hp) hp.textContent = stt.hp + '/' + stt.maxHp;
            var mp = el.querySelector('#gsMp'); if (mp) mp.textContent = stt.mp + '/' + stt.maxMp;
            var lv = el.querySelector('#gsLv'); if (lv) lv.textContent = stt.lv;
            var ex = el.querySelector('#gsExp'); if (ex) ex.textContent = stt.exp + '/' + stt.expNext;
          } else if (spec.engine === 'sidescroller') {
            var pr = el.querySelector('#gsProg'); if (pr) pr.textContent = (stt.progress || 0) + '%';
          }
        },
        onPhase: function () { updateCtrlBar(); },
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
      BT.save(); if (!res.cleared) BT.sfx('over');
      var bEl = el.querySelector('#gsBest'); if (bEl) bEl.textContent = state.high[id] || 0;
      var ov = el.querySelector('#gsOver'); ov.hidden = false;
      ov.innerHTML = '<div class="over-card"><div class="over-title' + (res.cleared ? ' clear' : '') + '">' + esc(res.cleared ? t('game.clear') : t('game.over')) + '</div>' +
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
      openControlsModal(function () { updateCtrlBar(); }, {
        kind: 'game', engine: spec.engine,
        getPhase: function () { try { var d = runner && runner.debug(); return d && d.phase ? d.phase : 'map'; } catch (e) { return 'map'; } }
      });
    });

    GS = { id: id, def: def, el: el, spec: spec, runner: null, startRunner: startRunner, close: closeGame };
    // wait a frame so layout is measured before canvas sizing
    requestAnimationFrame(function () { if (GS && GS.el === el) startRunner(); });
  }

  /* =========================================================
     EMULATOR TAB + SCREEN
     ========================================================= */
  function emuBiosLineHtml(id) {
    var d = CONSOLES[id] || CONSOLES.gb;
    if (d.bios) return '<div class="support-bios-line bios-warn" id="supportBios">⚠️ ' + esc(t('emu.support.bios.ps1')) + '</div>';
    if (d.noBios) return '<div class="support-bios-line" id="supportBios">✅ ' + esc(t('emu.support.bios.notRequired')) + '</div>';
    return '<div class="support-bios-line" id="supportBios" hidden></div>';
  }
  function emuSupportHtml() {
    var cur = curEmuConsole(), cd = CONSOLES[cur];
    var chips = CONSOLE_IDS.map(function (id) {
      return '<button type="button" class="chip' + (cur === id ? ' active' : '') + '" data-console="' + id + '" data-testid="consoleChip-' + id + '">' + esc(CONSOLES[id].short) + '</button>';
    }).join('');
    var cards = CONSOLE_IDS.map(function (id) {
      var d = CONSOLES[id], on = cur === id;
      return '<button type="button" class="console-card' + (on ? ' active' : '') + '" data-console-card="' + id + '" data-testid="consoleCard-' + id + '">' +
        '<span class="cc-top"><b class="cc-name">' + esc(t(d.nameKey)) + '</b><span class="mini-badge ' + (d.free ? 'trial' : 'pro') + '">' + esc(d.free ? t('emu.support.free') : '👑 ' + t('emu.support.pro')) + '</span></span>' +
        '<small class="cc-ext">' + esc(t(d.extKey)) + '</small>' +
        '<small class="cc-keys">' + esc(t(d.keysKey)) + '</small>' +
        (d.bios ? '<small class="cc-bios">' + esc(t('emu.support.bios.badge')) + '</small>' : '') +
        '</button>';
    }).join('');
    return '<section class="card support-card" id="emuSupport">' +
      '<h3>🎮 ' + esc(t('emu.support.title')) + '</h3>' +
      '<p class="sub">' + esc(t('emu.support.sub')) + '</p>' +
      '<div class="notice notice-soft support-honest">⚖️ ' + esc(t('emu.support.honest')) + '</div>' +
      '<div class="support-preview" id="consolePreviewWrap">' +
      '<div class="support-preview-head"><span>🎛️ ' + esc(t('emu.support.selectTitle')) + '</span><b class="mini-badge" id="supportName">' + esc(cd.short) + '</b></div>' +
      '<div class="support-padreg" id="padRegBadge" data-testid="padRegBadge">' + esc(t('emu.support.padReg', { name: cd.short })) + '</div>' +
      '<div class="chips row-scroll console-chips" id="consoleChips">' + chips + '</div>' +
      '<div class="support-preview-box" id="consolePreview">' + controlsMarkup('emu', state.controls, cur, { static: true, scale: 0.82 }) + '</div>' +
      '<div class="support-keys-line" id="supportKeys">⌨️ ' + esc(t(cd.keysKey)) + '</div>' +
      emuBiosLineHtml(cur) +
      '<button type="button" class="btn btn-primary btn-block" id="emuTryBtn" data-console="' + cur + '">▶ ' + esc(t('emu.support.tryBtn')) + '</button>' +
      '</div>' +
      '<div class="console-grid">' + cards + '</div>' +
      '</section>';
  }
  /* v1.5: best-effort peek inside a .zip (file names are stored in plain text) to detect the ROM extension → console */
  function peekZipExt(file, cb) {
    try {
      var fr = new FileReader();
      fr.onload = function () {
        try {
          var bytes = new Uint8Array(fr.result || new ArrayBuffer(0)); var s = '';
          for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
          var m = /([a-z0-9_\-]+)\.(gba|gbc|gb|nes|gen|smd|sfc|smc|nds|n64|z64|v64|chd|cue|bin|iso)/i.exec(s);
          if (!m) {
            /* .md is shared with markdown — accept it only when the base name is not a doc file (README.md etc.) */
            var re = /([a-z0-9_\-]+)\.md/ig, mm, cand = null;
            while ((mm = re.exec(s))) { if (!/^(readme|license|licence|info|notes)$/i.test(mm[1])) { cand = mm; break; } }
            cb(cand ? 'md' : null);
          } else { cb(m[2].toLowerCase()); }
        } catch (e) { cb(null); }
      };
      fr.onerror = function () { cb(null); };
      fr.readAsArrayBuffer(file.slice(0, 131072));
    } catch (e) { cb(null); }
  }
  function addZipRom(f) {
    var selCid = curEmuConsole();
    var entry = { name: f.name, size: f.size, ext: 'zip', console: selCid, ts: Date.now() };
    state.emuLib.push(entry);
    setSelectedConsole(selCid);
    BT.save(); BT.sfx('unlock');
    BT.toast(t('emu.zipAdded', { name: CONSOLES[selCid].short }));
    render();
    peekZipExt(f, function (innerExt) {
      var cid = innerExt ? EXT_TO_CONSOLE[innerExt] : null;
      if (!cid || !CONSOLES[cid]) return;
      if (!CONSOLES[cid].free && !state.pro) return;
      if (state.emuLib.indexOf(entry) < 0) return; /* user deleted it meanwhile */
      entry.console = cid; entry.inner = innerExt;
      setSelectedConsole(cid);
      BT.save();
      BT.toast(t('emu.zipDetected', { ext: innerExt.toUpperCase(), name: CONSOLES[cid].short }));
      if (ui.tab === 'emu' && !ES) render();
    });
  }
  function renderEmu(main) {
    var lib = state.emuLib || [];
    var html = '<div class="view-head"><div><h2>' + esc(t('emu.title')) + '</h2><p class="sub">' + esc(t('emu.sub')) + '</p></div></div>' +
      emuSupportHtml() +
      '<section class="card legal-card"><div class="legal-head"><span class="legal-badge">⛔ ' + esc(t('emu.legalTitle')) + '</span><span class="safe-badge">🛡 ' + esc(t('emu.safeBadge')) + '</span></div>' +
      '<p class="legal-body">' + esc(t('emu.legalBody')) + '</p></section>' +
      '<section class="card"><h3>📁 ' + esc(t('emu.library')) + '</h3>' +
      '<div class="rom-apply-badge" id="romApplyBadge" data-testid="romApplyBadge">' + esc(t('emu.applyBadge', { name: CONSOLES[curEmuConsole()].short, exts: t(CONSOLES[curEmuConsole()].extKey) })) + '</div>' +
      '<label class="btn btn-primary btn-block file-btn">📂 ' + esc(t('emu.addFile')) + '<input type="file" id="romFile" hidden></label>' +
      '<div class="hint-line">' + esc(t('emu.addHint')) + ' · ' + esc(t('emu.localOnly')) + '</div>' +
      '<div class="hint-line emu-ios-tip">' + esc(t('emu.iosTip')) + '</div>';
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
      if (ext === 'zip') { addZipRom(f); return; } /* v1.5: .zip is always accepted — linked to the selected console, inner ext auto-detected */
      var consoleKey = EXT_TO_CONSOLE[ext];
      if (!consoleKey) { BT.toast(t('friends.invalid')); return; }
      var freeExt = !!CONSOLES[consoleKey].free; /* v1.5: GBA is free — free consoles = GB·GBC·NES·MD·GBA, PRO = SNES·NDS·N64·PS1 */
      if (!freeExt && !state.pro) {
        BT.modal({
          title: '👑 ' + t('emu.proExtTitle'), body: '<p>' + esc(t('emu.proExtBody', { ext: ext.toUpperCase() })) + '</p><p class="sub">' + esc(t('emu.addHint')) + '</p><div class="notice">⚠️ ' + esc(t('notice.emu.b')) + '</div>',
          buttons: [{ label: '👑 ' + t('feed.upgrade'), kind: 'primary', testid: 'emuExtUpgrade', onClick: function (c) { c(); openProPurchaseModal('emu'); } }, { label: t('common.close'), kind: 'ghost' }]
        });
        return;
      }
      state.emuLib.push({ name: f.name, size: f.size, ext: ext, console: consoleKey, ts: Date.now() });
      setSelectedConsole(consoleKey);
      BT.sfx('unlock');
      BT.toast(t('emu.added'));
      if (CONSOLES[consoleKey]) setTimeout(function () { BT.toast(t('emu.support.autoSwitched', { name: CONSOLES[consoleKey].short })); }, 150);
      render();
    });
    main.querySelectorAll('[data-romdel]').forEach(function (b) { b.addEventListener('click', function () { state.emuLib.splice(Number(b.getAttribute('data-romdel')), 1); BT.save(); BT.toast(t('emu.removed')); render(); }); });
    main.querySelectorAll('[data-romplay]').forEach(function (b) {
      b.addEventListener('click', function () {
        var r = state.emuLib[Number(b.getAttribute('data-romplay'))]; if (!r) return;
        BT.modal({
          title: '🛡 ' + t('emu.sandbox'), body: '<div class="rom-meta"><b>' + esc(r.name) + '</b><br><small>' + esc(t('emu.console.' + r.console)) + ' · ' + esc(r.ext.toUpperCase()) + ' · ' + esc(fmtBytes(r.size)) + ' · ' + esc(t('emu.localOnly')) + ' (0 B sent)</small></div><p>' + esc(t('emu.sandboxNote')) + '</p><div class="notice">⚠️ ' + esc(t('notice.emu.b')) + '</div>',
          buttons: [{ label: '▶ ' + t('emu.demoTitle'), kind: 'primary', onClick: function (c) { c(); startEmu('bytebrick', CONSOLES[r.console] ? r.console : curEmuConsole()); } }, { label: t('common.close'), kind: 'ghost' }]
        });
      });
    });
    main.querySelectorAll('[data-cart]').forEach(function (b) { b.addEventListener('click', function () { startEmu(b.getAttribute('data-cart'), curEmuConsole()); }); });
    function selectConsole(id) {
      if (!CONSOLES[id]) return;
      setSelectedConsole(id); BT.sfx('click');
      main.querySelectorAll('#consoleChips [data-console]').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-console') === id); });
      main.querySelectorAll('[data-console-card]').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-console-card') === id); });
      var pv = main.querySelector('#consolePreview'); if (pv) pv.innerHTML = controlsMarkup('emu', state.controls, id, { static: true, scale: 0.82 });
      var kl = main.querySelector('#supportKeys'); if (kl) kl.textContent = '⌨️ ' + t(CONSOLES[id].keysKey);
      var bl = main.querySelector('#supportBios');
      if (bl) { var tmp = document.createElement('div'); tmp.innerHTML = emuBiosLineHtml(id); bl.parentNode.replaceChild(tmp.firstChild, bl); }
      var nm = main.querySelector('#supportName'); if (nm) nm.textContent = CONSOLES[id].short;
      var pr = main.querySelector('#padRegBadge'); if (pr) pr.textContent = t('emu.support.padReg', { name: CONSOLES[id].short });
      var rb = main.querySelector('#romApplyBadge'); if (rb) rb.textContent = t('emu.applyBadge', { name: CONSOLES[id].short, exts: t(CONSOLES[id].extKey) });
      var tr = main.querySelector('#emuTryBtn'); if (tr) tr.setAttribute('data-console', id);
      BT.toast(t('emu.support.padRegistered', { name: CONSOLES[id].short }));
    }
    main.querySelectorAll('#consoleChips [data-console]').forEach(function (b) { b.addEventListener('click', function () { selectConsole(b.getAttribute('data-console')); }); });
    main.querySelectorAll('[data-console-card]').forEach(function (b) { b.addEventListener('click', function () { selectConsole(b.getAttribute('data-console-card')); }); });
    var tryBtn = main.querySelector('#emuTryBtn');
    if (tryBtn) tryBtn.addEventListener('click', function () { startEmu('bytebrick', tryBtn.getAttribute('data-console') || curEmuConsole()); });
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
    var sk = el.querySelector('#stSkin'); if (sk) sk.textContent = '🎨 ' + t(SKIN_MAP[curEmuSkin()].labelKey);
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
    var dual = CONSOLES[ES.console] && CONSOLES[ES.console].dual;
    stage.className = 'emu-stage filter-' + f + (dual ? ' dual' : '');
    ES.el.querySelectorAll('[data-tool="filter"]').forEach(function (b) { b.innerHTML = '<span>📺</span><small>' + esc(t('emu.filter.' + f)) + '</small>'; });
    setTimeout(fitEmuCanvas, 30);
    updateEmuStatus();
  }
  function startEmu(cartId, consoleId) {
    var cart = E.CARTS[cartId]; if (!cart) return;
    if (ES) closeEmu();
    BT.sfx('click');
    var cid = CONSOLES[consoleId] ? consoleId : curEmuConsole();
    var cd = CONSOLES[cid];
    setSelectedConsole(cid);
    var el = document.createElement('div'); el.className = 'emu-screen'; el.id = 'emuScreen';
    var filter = state.emuFilter || 'default';
    if (!state.pro && filter !== 'default' && !(filter === 'crt' && state.emuTrial.crt)) filter = 'default';
    var skin0 = curEmuSkin(), theme0 = curTheme();
    el.setAttribute('data-skin', skin0);
    el.innerHTML = '<div class="gs-top"><button type="button" class="icon-btn" id="emuBack" aria-label="' + esc(t('common.exit')) + '">✕</button>' +
      '<div class="gs-title"><b id="emuTitle">' + esc(t(cart.nameKey)) + '</b><small id="emuSub">' + esc(t(cd.nameKey)) + ' · ' + esc(t(cd.extKey)) + ' · 160×144</small></div>' +
      '<button type="button" class="icon-btn theme-btn" id="emuThemeBtn" data-theme-toggle data-testid="emuThemeBtn" aria-label="' + esc(t('theme.toggleAria')) + '"><span class="theme-ico">' + (theme0 === 'light' ? '🌙' : '☀️') + '</span></button>' +
      '<button type="button" class="icon-btn" id="emuSkinBtn" data-testid="emuSkinBtn" aria-label="' + esc(t('emu.skin.customize')) + '">🎨</button>' +
      '<button type="button" class="icon-btn" id="emuKeys" aria-label="' + esc(t('ctrl.open')) + '">⚙️</button></div>' +
      '<div class="emu-status"><span class="st-chip" id="stSlot">💾 1</span><span class="st-chip" id="stSpeed">⏩ 1×</span><span class="st-chip" id="stFilter">📺</span><span class="st-chip" id="stCheat">🧪 0</span><span class="st-chip st-score" id="stScore">🏆 0</span><span class="st-chip" id="stSkin" data-testid="stSkin">🎨 ' + esc(t(SKIN_MAP[skin0].labelKey)) + '</span></div>' +
      '<div class="emu-device" id="emuDevice" data-console="' + cid + '" data-skin="' + skin0 + '">' +
      '<div class="emu-device-head"><span class="emu-power-led"></span><span class="emu-brand">AIBIT</span><span class="emu-device-sub" id="emuDeviceSub">' + esc(cd.short + ' · ' + (DEVICE_TAG[cid] || '')) + '</span></div>' +
      '<div class="emu-stage filter-' + filter + (cd.dual ? ' dual' : '') + '" id="emuStage">' +
      '<span class="nds-label nds-top-label" id="ndsTopLabel"' + (cd.dual ? '' : ' hidden') + '>' + esc(t('emu.nds.top')) + '</span>' +
      '<div class="emu-bezel"><canvas id="emuCanvas" width="160" height="144"></canvas></div>' +
      '<div class="nds-touch" id="ndsTouch"' + (cd.dual ? '' : ' hidden') + '><span class="nds-label">' + esc(t('emu.nds.bottom')) + '</span><span class="nds-touch-hint" id="ndsTouchHint">' + esc(t('emu.nds.touch')) + '</span></div>' +
      '<div class="gs-over" id="emuOver" hidden></div></div>' +
      '<div class="gs-ctrl-wrap" id="emuCtrlWrap"><div class="gs-ctrl" id="emuCtrl"></div></div>' +
      '</div>' +
      '<div class="emu-tools">' +
      '<button type="button" data-tool="saves" data-testid="emuToolSaves"><span>💾</span><small>' + esc(t('emu.screen.saves')) + '</small></button>' +
      '<button type="button" data-tool="speed" data-testid="emuToolSpeed"><span>⏩</span><small>1×</small></button>' +
      '<button type="button" data-tool="filter" data-testid="emuToolFilter"><span>📺</span><small>' + esc(t('emu.filter.' + filter)) + '</small></button>' +
      '<button type="button" data-tool="cheat" data-testid="emuToolCheat"><span>🧪</span><small>' + esc(t('emu.screen.cheats')) + '</small></button>' +
      '<button type="button" data-tool="rewind" data-testid="emuToolRewind"><span>↺</span><small>' + esc(t('emu.screen.rewind')) + '</small></button>' +
      '</div>' +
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
        ov.querySelector('#emuRetry').addEventListener('click', function () { var cc = ES ? ES.console : cid; closeEmu(); startEmu(cartId, cc); });
        ov.querySelector('#emuExit2').addEventListener('click', function () { closeEmu(); });
      }
    });
    ES = { cartId: cartId, el: el, runtime: runtime, speed: 1, filter: filter, slot: state.emuSlot || 1, hasJump: hasJump, console: cid, touches: 0, paused: false };
    function emuHandleKey(k, down) {
      if (!ES || !ES.runtime) return;
      var rt = ES.runtime;
      if (k === 'left' || k === 'right' || k === 'up' || k === 'down') { rt.setKey(k, down); return; }
      if (k === 'z' && ES.console === 'n64') { if (down) { BT.sfx('click'); BT.toast('Z', 700); } return; }
      if (k === 'a' || k === 'b' || k === 'jump' || k === 'x' || k === 'y' || k === 'z' || k === 'c' || k === 'tri' || k === 'cir' || k === 'cro' || k === 'sq' || k === 'c-up' || k === 'c-down' || k === 'c-left' || k === 'c-right') { rt.setKey(k, down); return; }
      if (!down) return;
      if (k === 'start') {
        ES.paused = !ES.paused; rt.setPaused(ES.paused); BT.sfx('click');
        BT.toast(ES.paused ? '⏸ ' + t('emu.paused') : '▶ ' + t('emu.resumed'), 1100);
      } else if (k === 'select') { BT.sfx('click'); BT.toast('SELECT', 700); }
      else if (k === 'l' || k === 'r' || k === 'l1' || k === 'l2' || k === 'r1' || k === 'r2') { BT.sfx('click'); BT.toast(k.toUpperCase(), 700); }
    }
    ES.handleKey = emuHandleKey;
    function updateCtrlBar() {
      var c = BT.sanitizeControls(state.controls);
      var wrap = el.querySelector('#emuCtrlWrap'); wrap.className = 'gs-ctrl-wrap bottom-' + c.bottom;
      var ctrl = el.querySelector('#emuCtrl');
      var cidNow = ES ? ES.console : cid;
      ctrl.innerHTML = controlsMarkup('emu', c, cidNow);
      bindControls(ctrl, function (k, down) { emuHandleKey(k, down); }, c);
      /* v1.6: Delta-style bottom pill row — MENU · SELECT · START */
      var sysRow = ctrl.querySelector('.emu-system');
      if (sysRow) {
        var mb = document.createElement('button');
        mb.type = 'button'; mb.className = 'ctrl-btn sys-btn emu-menu-btn'; mb.id = 'emuMenuBtn'; mb.setAttribute('data-testid', 'emuMenuBtn');
        mb.setAttribute('aria-label', t('emu.skin.customize')); mb.textContent = t('emu.skin.menu');
        mb.addEventListener('click', function () { BT.sfx('click'); openSkinModal(); });
        sysRow.insertBefore(mb, sysRow.firstChild);
      }
      var cdNow = CONSOLES[cidNow];
      el.querySelector('#emuHint').textContent = '🎮 ' + t(cdNow.nameKey) + ' · ' + t(cdNow.keysKey) + (cdNow.bios ? ' · ⚠️ ' + t('emu.support.bios.ps1') : '');
    }
    function applyConsoleUI(newCid) {
      if (!CONSOLES[newCid]) return;
      ES.console = newCid; setSelectedConsole(newCid);
      var cd2 = CONSOLES[newCid];
      var sub = el.querySelector('#emuSub'); if (sub) sub.textContent = t(cd2.nameKey) + ' · ' + t(cd2.extKey) + ' · 160×144';
      var stage = el.querySelector('#emuStage'); if (stage) stage.classList.toggle('dual', !!cd2.dual);
      var dt = el.querySelector('#ndsTouch'); if (dt) dt.hidden = !cd2.dual;
      var tl = el.querySelector('#ndsTopLabel'); if (tl) tl.hidden = !cd2.dual;
      var dev = el.querySelector('#emuDevice'); if (dev) dev.setAttribute('data-console', newCid);
      var dsub = el.querySelector('#emuDeviceSub'); if (dsub) dsub.textContent = cd2.short + ' · ' + (DEVICE_TAG[newCid] || '');
      updateCtrlBar();
      requestAnimationFrame(fitEmuCanvas); setTimeout(fitEmuCanvas, 40);
    }
    ES.applyConsoleUI = applyConsoleUI;
    var ndsTouch = el.querySelector('#ndsTouch');
    ndsTouch.addEventListener('pointerdown', function (e) {
      if (!ES) return;
      var r = ndsTouch.getBoundingClientRect();
      var dot = document.createElement('span'); dot.className = 'nds-ripple';
      dot.style.left = (e.clientX - r.left) + 'px'; dot.style.top = (e.clientY - r.top) + 'px';
      ndsTouch.appendChild(dot); setTimeout(function () { try { dot.remove(); } catch (x) { } }, 520);
      ES.touches++; haptic(8); BT.sfx('click');
      var hint = el.querySelector('#ndsTouchHint'); if (hint) hint.textContent = t('emu.nds.touch') + ' ×' + ES.touches;
    });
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
    el.querySelector('#emuThemeBtn').addEventListener('click', function () { toggleTheme(); });
    el.querySelector('#emuSkinBtn').addEventListener('click', function () { BT.sfx('click'); openSkinModal(); });
    el.querySelector('#emuKeys').addEventListener('click', function () {
      openControlsModal(function () { if (ES) updateCtrlBar(); }, {
        kind: 'emu', console: ES.console,
        onConsole: function (id) { if (ES) applyConsoleUI(id); }
      });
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
    if (k === 'z' || k === 'Z' || k === 'j') return 'attack';
    if (k === 'x' || k === 'X' || k === 'k') return 'defend';
    if (k === 'c' || k === 'C' || k === 'l') return 'heal';
    if (k === 'v' || k === 'V') return 'flee';
    return null;
  }
  function onKeyDown(e) {
    if (document.querySelector('.modal-backdrop, .ad-backdrop')) return;
    var a = mapKey(e.key); if (!a) return;
    if (GS && GS.runner) { e.preventDefault(); if (!GS.runner.isOver()) GS.runner.setKey(a, true); }
    else if (ES && ES.runtime) {
      e.preventDefault();
      if (ES.handleKey) ES.handleKey(a === 'jump' || a === 'attack' ? 'a' : a === 'defend' ? 'b' : a, true);
      else ES.runtime.setKey(a, true);
    }
  }
  function onKeyUp(e) {
    var a = mapKey(e.key); if (!a) return;
    if (GS && GS.runner) GS.runner.setKey(a, false);
    else if (ES && ES.runtime) ES.runtime.setKey(a, false);
  }

  /* ---------- init ---------- */
  function init() {
    BT.i18n.set(BT.i18n.lang);
    applyTheme(curTheme(), true); /* v1.6: sync data-theme + meta theme-color from localStorage['uiTheme'] */
    var themeBtn = document.getElementById('themeToggle');
    if (themeBtn) themeBtn.addEventListener('click', toggleTheme);
    setSelectedConsole(curEmuConsole()); /* v1.5: normalise the registered console on every visit */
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
    SEEDS: SEEDS, PROMPTS: PROMPTS, CONSOLES: CONSOLES, CONSOLE_IDS: CONSOLE_IDS, controlsMarkup: controlsMarkup,
    selectedConsole: curEmuConsole, setSelectedConsole: setSelectedConsole,
    SKINS: SKINS, curEmuSkin: curEmuSkin, setEmuSkin: setEmuSkin, curTheme: curTheme, applyTheme: applyTheme, toggleTheme: toggleTheme,
    openSkinModal: openSkinModal
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
