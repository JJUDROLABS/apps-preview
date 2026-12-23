/* AIBIT mini-game engine: safe spec schema + keyword prompt parser + 6 HTML5 canvas engines */
(function () {
  'use strict';
  var THEMES = {
    neon: { bg: '#0b0f1e', bg2: '#161b3d', a: '#22d3ee', b: '#f43f5e', c: '#fbbf24' },
    space: { bg: '#080b1a', bg2: '#141a3c', a: '#818cf8', b: '#f472b6', c: '#fde047' },
    retro: { bg: '#140f08', bg2: '#2a1d0b', a: '#fbbf24', b: '#f97316', c: '#34d399' },
    cyber: { bg: '#12061a', bg2: '#2a0b3a', a: '#f43f5e', b: '#22d3ee', c: '#a3e635' },
    pond: { bg: '#06201c', bg2: '#0c3a30', a: '#34d399', b: '#fbbf24', c: '#22d3ee' },
    lava: { bg: '#1a0806', bg2: '#3b0f0a', a: '#fb923c', b: '#ef4444', c: '#fde047' },
    gold: { bg: '#1a1405', bg2: '#3a2c07', a: '#fbbf24', b: '#f59e0b', c: '#fef3c7' },
    ocean: { bg: '#051b2a', bg2: '#0a3350', a: '#38bdf8', b: '#2dd4bf', c: '#fbbf24' },
    forest: { bg: '#06190f', bg2: '#0d3320', a: '#4ade80', b: '#fbbf24', c: '#a3e635' }
  };
  var GENRE_OF = { shooter: 'shoot', dodge: 'shoot', jumper: 'jump', breakout: 'brick', snake: 'survival', catcher: 'coin', rpg: 'rpg', sidescroller: 'action' };
  var ENGINES = ['dodge', 'breakout', 'jumper', 'snake', 'shooter', 'catcher', 'rpg', 'sidescroller'];
  var GENRES = ['shoot', 'jump', 'brick', 'survival', 'coin', 'rpg', 'action'];
  var PATTERNS = {
    dodge: ['straight', 'wave', 'rain'], breakout: ['grid', 'checker', 'armor'], jumper: ['classic', 'flat', 'pit'],
    snake: ['classic'], shooter: ['drift', 'zigzag', 'classic'], catcher: ['classic', 'gust'],
    rpg: ['dungeon', 'space'], sidescroller: ['street', 'castle']
  };
  var EMOJI = { dodge: '🚀', breakout: '🧱', jumper: '🐸', snake: '🐍', shooter: '👾', catcher: '🪙', rpg: '🗡️', sidescroller: '🥷' };
  var CODE_RE = /[<>`]|javascript:|<\s*script|eval\(|function\s*\(|=>/i;

  function num(v, lo, hi, d) { var n = Number(v); if (!isFinite(n)) return d; return Math.min(hi, Math.max(lo, n)); }

  /* Whitelisted safe game spec: only genre/engine, theme, speed, obstacle density, difficulty, reward, pattern, controls */
  function sanitizeGameSpec(input) {
    var o = input;
    if (typeof input === 'string') {
      if (input.length > 900) return { ok: false, error: 'too_long' };
      if (CODE_RE.test(input)) return { ok: false, error: 'code_blocked' };
      try { o = JSON.parse(input); } catch (e) { return { ok: false, error: 'bad_json' }; }
    }
    if (!o || typeof o !== 'object' || Array.isArray(o)) return { ok: false, error: 'bad_object' };
    var allowed = ['v', 'engine', 'theme', 'speed', 'objMul', 'difficulty', 'reward', 'pattern', 'genre', 'controls'];
    for (var i = 0; i < Object.keys(o).length; i++) {
      var k = Object.keys(o)[i];
      if (allowed.indexOf(k) < 0) return { ok: false, error: 'unknown_field:' + k };
    }
    for (var j = 0; j < Object.keys(o).length; j++) {
      var kk = Object.keys(o)[j];
      if (typeof o[kk] === 'string' && CODE_RE.test(o[kk])) return { ok: false, error: 'code_blocked' };
    }
    if (o.v !== undefined && Number(o.v) !== 1) return { ok: false, error: 'version' };
    var engine = String(o.engine || '');
    if (ENGINES.indexOf(engine) < 0) return { ok: false, error: 'engine' };
    var theme = o.theme === undefined ? 'neon' : String(o.theme);
    if (!THEMES[theme]) return { ok: false, error: 'theme' };
    var pats = PATTERNS[engine];
    var pattern = pats.indexOf(o.pattern) >= 0 ? o.pattern : pats[0];
    var controls = BT.sanitizeControls(o.controls);
    var genre = GENRE_OF[engine];
    if (o.genre !== undefined) {
      if (GENRES.indexOf(o.genre) < 0) return { ok: false, error: 'genre' };
      if (o.genre === GENRE_OF[engine] || (engine === 'dodge' && o.genre === 'survival')) genre = o.genre;
    }
    return {
      ok: true, spec: {
        v: 1, engine: engine, theme: theme,
        speed: Math.round(num(o.speed, 0.6, 1.6, 1) * 100) / 100,
        objMul: Math.round(num(o.objMul, 0.5, 1.5, 1) * 100) / 100,
        difficulty: Math.round(num(o.difficulty, 1, 3, 2)),
        reward: Math.round(num(o.reward, 1, 20, 5)),
        pattern: pattern, genre: genre, controls: controls
      }
    };
  }

  /* ---------- keyword parser (8 languages) ---------- */
  var KW = {
    sidescroller: ['횡스크롤', '횡 스크롤', '가로 스크롤', '액션', '기사', '닌자', '플랫포머', 'sidescroll', 'side-scroll', 'side scroll', 'platformer', 'action', 'knight', 'ninja', '横スクロール', 'アクション', '騎士', '忍者', '横版', '横版动作', '骑士', '十字键', '橫向', '橫版', '動作', 'caballero', 'ninja', 'acción', 'accion', 'plataformas', 'seitenscroller', 'seiten-scroller', 'ritter', 'action', 'chevalier', 'cavaleiro', 'ação', 'acao', 'plataforma', 'jogo de ação'],
    rpg: ['rpg', '롤플레잉', '롤플레이', '던전', '슬라임', '드래곤', '미니 rpg', '모험', 'role-playing', 'role playing', 'roleplaying', 'dungeon', 'slime', 'dragon', 'roguelike', 'ロールプレイング', 'ダンジョン', 'スライム', 'ドラゴン', '冒険', '冒险', '地下城', '史莱姆', '龙', 'rol', 'mazmorra', 'calabozo', 'juego de rol', 'dungeon', 'schleim', 'drache', 'abenteuer', 'rollenspiel', 'donjon', 'aventure', 'jeu de rôle', 'masmorra', 'aventura', 'jogo de rpg', 'cruzada', 'dragão', 'dragao', 'calabozo'],
    snake: ['뱀', '스네이크', 'snake', 'serpent', 'cobra', 'serpiente', 'schlange', 'serpente', '蛇', 'スネーク', 'スネイク'],
    breakout: ['벽돌', '브릭', 'brick', 'breakout', 'block breaker', 'ブロック', '崩し', '砖', '磚', 'ladrillo', 'brique', 'tijolo', 'ziegel', 'stein', 'briques'],
    jumper: ['점프', '개구리', '뛰', 'jump', 'frog', 'hopper', 'ジャンプ', 'カエル', '跳', '青蛙', 'salto', 'saltar', 'rana', 'springen', 'frosch', 'sprung', 'sauter', 'saut', 'grenouille', 'pular', 'pulo', 'sapo'],
    dodge: ['운석', '소행성', '피하', '피하기', 'meteor', 'asteroid', 'dodge', 'avoid', 'evade', '隕石', '避け', '陨石', '躲避', '躲', 'meteorito', 'meteoros', 'esquivar', 'desviar', 'meteoriten', 'ausweichen', 'météorite', 'météorites', 'météores', 'esquiver', 'meteoro', 'survival', '생존', '서바이벌', 'survive', 'sobreviv', 'überleben', 'survie', 'survivre', 'サバイバル', '生存'],
    catcher: ['받기', '캐처', '바구니', '동전 줍', '코인 러너', '러너', 'catch', 'catcher', 'basket', 'collect coins', 'runner', 'coin runner', 'キャッチ', 'キャッチャー', 'ランナー', '接', '篮子', 'atrapar', 'cesta', 'panier', 'fangen', 'korb', 'fänger', 'attraper', 'pegar', 'pega moedas'],
    shooter: ['슈팅', '사격', '격추', '외계', '레이저', '우주선', 'shoot', 'shooter', 'shooting', 'laser', 'invader', 'alien', 'spaceship', 'シューティング', '射撃', '撃墜', '宇宙船', '宇宙人', '射击', '外星', '飞船', 'disparar', 'nave', 'aliens', 'schießen', 'raumschiff', 'absch', 'tirer', 'vaisseau', 'abattre', 'atirar', 'derrubar', 'nave']
  };
  var THEME_KW = {
    neon: ['네온', 'neon', 'ネオン', '霓虹', 'néon'],
    cyber: ['사이버', 'cyber', 'サイバー', '赛博', 'ciber', 'cyberpunk', 'サイバーパンク'],
    space: ['우주', '별빛', 'space', 'space', '宇宙', '太空', 'espacial', 'weltraum', 'spatial', 'sideral'],
    retro: ['레트로', 'retro', 'rétro', 'レトロ', '复古', '復古', 'arcade'],
    pond: ['연못', '개구리', 'pond', 'frog', '池', 'カエル', '池塘', '青蛙', 'estanque', 'rana', 'teich', 'frosch', 'étang', 'grenouille', 'lagoa', 'sapo'],
    lava: ['용암', 'lava', '溶岩', '熔岩', 'lave'],
    ocean: ['바다', '심해', 'ocean', 'sea', 'deep sea', '海', '深海', 'mar', 'ozean', 'océan', 'oceano', 'tiefsee', 'mar profundo'],
    forest: ['숲', 'forest', 'forêt', 'floresta', 'wald', '森', '森林'],
    gold: ['황금', 'golden', 'gold', '黄金', 'ゴールド', 'dorado', 'dourado', 'goldmünzen', 'pièces dorées', 'moedas douradas', '황금 동전']
  };
  var FAST_KW = ['빠른', '빠르게', '어려운', '어려', 'hard', 'difficult', 'fast', '難しい', '困難', '困难', 'rápido', 'difícil', 'schnell', 'schwer', 'rapide', 'difficile', 'difícil', 'veloz'];
  var EASY_KW = ['쉬운', '느린', '느긋', 'easy', 'slow', 'relaxed', 'calm', 'かんたん', '簡単', 'のんびり', '简单', '悠闲', 'fácil', 'lento', 'leicht', 'langsam', 'facile', 'lent', 'tranquill', 'lento'];
  var DEFAULT_THEME = { dodge: 'space', shooter: 'space', jumper: 'pond', breakout: 'retro', snake: 'cyber', catcher: 'gold', rpg: 'retro', sidescroller: 'cyber' };
  var DEFAULT_PATTERN = { dodge: 'straight', shooter: 'drift', jumper: 'classic', breakout: 'grid', snake: 'classic', catcher: 'classic', rpg: 'dungeon', sidescroller: 'street' };

  function hasAny(text, arr) { for (var i = 0; i < arr.length; i++) if (text.indexOf(arr[i]) >= 0) return true; return false; }
  function parsePrompt(prompt, controls) {
    var raw = String(prompt || '').trim();
    var s = raw.toLowerCase();
    var engine = null;
    var order = ['sidescroller', 'rpg', 'snake', 'breakout', 'jumper', 'dodge', 'catcher', 'shooter'];
    for (var i = 0; i < order.length && !engine; i++) if (hasAny(s, KW[order[i]])) engine = order[i];
    if (!engine) engine = 'dodge';
    var theme = null, tk = Object.keys(THEME_KW);
    for (var j = 0; j < tk.length && !theme; j++) if (hasAny(s, THEME_KW[tk[j]])) theme = tk[j];
    var themeExplicit = !!theme;
    if (!theme) theme = DEFAULT_THEME[engine];
    if (engine === 'shooter' && hasAny(s, ['사이버', 'cyber', 'サイバー', '赛博', 'ciber'])) theme = 'cyber';
    if (engine === 'sidescroller' && !themeExplicit && hasAny(s, ['성', '기사', '성채', 'castle', 'knight', 'fortress', 'castillo', 'schloss', 'ritter', 'château', 'chevalier', 'castelo', '城', '骑士', '騎士'])) theme = 'retro';
    if (engine === 'rpg' && hasAny(s, ['우주', '기지', 'space', 'station', '宇宙', '太空', 'espacial', 'weltraum', 'spatial', 'sideral'])) theme = 'space';
    var hard = hasAny(s, FAST_KW), easy = hasAny(s, EASY_KW);
    var diff = hard ? 3 : easy ? 1 : 2;
    var speed = hard ? 1.25 : easy ? 0.9 : 1.0;
    var pattern = DEFAULT_PATTERN[engine];
    if (engine === 'dodge' && hasAny(s, ['서바이벌', '생존', 'survival', 'surviv', 'überleben', 'survie', 'サバイバル', '生存'])) pattern = 'rain';
    if (engine === 'shooter' && theme === 'cyber') pattern = 'zigzag';
    if (engine === 'breakout' && hasAny(s, ['퍼즐', 'puzzle', 'puzle', 'puzzle'])) pattern = 'checker';
    if (engine === 'breakout' && ['ocean', 'lava'].indexOf(theme) >= 0) pattern = 'armor';
    if (engine === 'jumper' && theme === 'lava') pattern = 'pit';
    if (engine === 'catcher' && ['ocean', 'gold'].indexOf(theme) >= 0) pattern = 'gust';
    if (engine === 'dodge' && theme === 'neon') pattern = 'wave';
    if (engine === 'rpg') pattern = ['space', 'cyber', 'neon'].indexOf(theme) >= 0 ? 'space' : 'dungeon';
    if (engine === 'sidescroller') pattern = ['retro', 'gold', 'forest'].indexOf(theme) >= 0 ? 'castle' : 'street';
    var genre = GENRE_OF[engine];
    if (engine === 'dodge' && hasAny(s, ['서바이벌', '생존', 'survival', 'surviv', 'überleben', 'survie', 'サバイバル', '生存'])) genre = 'survival';
    var spec = { v: 1, engine: engine, theme: theme, speed: speed, objMul: diff === 3 ? 1.15 : diff === 1 ? 0.85 : 1.0, difficulty: diff, reward: 4 + diff, pattern: pattern, genre: genre, controls: BT.sanitizeControls(controls || BT.state.controls) };
    var res = sanitizeGameSpec(spec);
    if (!res.ok) {
      spec = { v: 1, engine: engine, theme: 'neon', speed: 1, objMul: 1, difficulty: 2, reward: 6, pattern: PATTERNS[engine][0], genre: GENRE_OF[engine], controls: BT.sanitizeControls(null) };
      res = sanitizeGameSpec(spec);
    }
    return res.spec;
  }

  /* ---------- runner ---------- */
  function createGame(canvas, specRaw, opts) {
    opts = opts || {};
    var res = sanitizeGameSpec(specRaw);
    if (!res.ok) throw new Error('INVALID_SPEC:' + res.error);
    var spec = res.spec, th = THEMES[spec.theme];
    var ctx = canvas.getContext('2d');
    var rect = canvas.getBoundingClientRect();
    var W = Math.max(240, Math.round(rect.width || 340));
    var H = Math.max(260, Math.round(rect.height || 420));
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var tier = opts.tier || 'STANDARD';
    var fx = tier !== 'LITE';
    var fxMul = tier === 'LITE' ? 0.72 : tier === 'ULTRA' ? 1.28 : 1;
    var diff = spec.difficulty;
    var speedK = spec.speed * (0.9 + (diff - 1) * 0.1) * (tier === 'LITE' ? 0.9 : tier === 'ULTRA' ? 1.05 : 1);
    var objK = spec.objMul * fxMul;
    var maxLives = diff >= 3 ? 2 : 3;

    var over = false, running = false, raf = 0, last = 0, t = 0;
    var score = 0, coinCount = 0, lives = maxLives, level = 1;
    var keys = { left: false, right: false, up: false, down: false, jump: false };
    var pointer = null, jumpQueued = false, attackQueued = false, parts = [], st = {};
    var engine = spec.engine;
    var L = opts.L || {};
    function rpgL(key, d) { return L[key] != null ? L[key] : d; }
    function rpgFmt(str, o) { return String(str).replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? String(o[k]) : m; }); }

    function rnd(a, b) { return a + Math.random() * (b - a); }
    function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
    function sfx(k) { if (opts.sfx) opts.sfx(k); }
    function addScore(n) {
      score += n;
      if (opts.onScore) opts.onScore(Math.floor(score));
      var m = Math.floor(score / 100);
      while (coinCount < m) { coinCount++; if (opts.onCoin) opts.onCoin(1); }
    }
    function setLives(n) { lives = n; if (opts.onLives) opts.onLives(lives); }
    function burst(x, y, color, n) {
      if (!fx) return;
      var cnt = tier === 'ULTRA' ? n : Math.max(2, Math.ceil(n * 0.6));
      for (var i = 0; i < cnt; i++) parts.push({ x: x, y: y, vx: rnd(-90, 90), vy: rnd(-120, 30), life: rnd(0.25, 0.6), col: color });
    }
    function drawCoin(x, y, r, col) {
      ctx.save();
      ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = fx ? 10 : 0;
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
      ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(x, y, r * 0.62, 0, 6.283); ctx.fill();
      ctx.fillStyle = col; ctx.fillRect(x - r * 0.16, y - r * 0.42, r * 0.32, r * 0.84);
      ctx.restore();
    }
    function drawStars(move) {
      for (var i = 0; i < st.stars.length; i++) {
        var s = st.stars[i];
        if (move) { s.y += (s.v || 0.6) * move; if (s.y > H) { s.y = 0; s.x = rnd(0, W); } }
        ctx.globalAlpha = s.a * (0.55 + 0.45 * Math.sin(t * 2 + s.x));
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    /* ===== DODGE ===== */
    function initDodge() {
      st.player = { x: W / 2, y: H - 46, w: 32, h: 26 };
      st.obs = []; st.coins = []; st.spawnT = 0.5; st.coinT = 1.6; st.el = 0; st.pattern = spec.pattern;
      st.stars = []; for (var i = 0; i < 36; i++) st.stars.push({ x: rnd(0, W), y: rnd(0, H), r: rnd(0.6, 1.8), a: rnd(0.25, 0.9), v: rnd(0.2, 1.1) });
      st.spawnGap = st.pattern === 'rain' ? 0.4 : st.pattern === 'wave' ? 0.58 : 0.66;
    }
    function updateDodge(dt) {
      st.el += dt; addScore(dt * 11 * speedK);
      var p = st.player, dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      if (pointer !== null) p.x += clamp(pointer.x - p.x, -360 * dt, 360 * dt);
      p.x = clamp(p.x + dir * 320 * dt, 20, W - 20);
      var fall = (115 + st.el * 3.2) * speedK;
      st.spawnT -= dt;
      if (st.spawnT <= 0) {
        st.spawnT = st.spawnGap / Math.max(0.6, objK) * rnd(0.8, 1.2);
        var r = rnd(9, 17), x = rnd(r + 4, W - r - 4);
        st.obs.push({ x: x, baseX: x, y: -r * 2, r: r, vy: fall * rnd(0.85, 1.2), ph: rnd(0, 6.28) });
      }
      for (var i = 0; i < st.obs.length; i++) {
        var o = st.obs[i]; o.y += o.vy * dt;
        if (st.pattern === 'wave') o.x = clamp(o.baseX + Math.sin(o.ph + st.el * 2.6) * 28, o.r + 2, W - o.r - 2);
      }
      st.obs = st.obs.filter(function (o) { return o.y - o.r < H + 12; });
      st.coinT -= dt;
      if (st.coinT <= 0) { st.coinT = rnd(2.6, 4.2); st.coins.push({ x: rnd(20, W - 20), y: -14, vy: fall * 0.8, ph: rnd(0, 6.28) }); }
      for (var c = 0; c < st.coins.length; c++) { var cn = st.coins[c]; cn.y += cn.vy * dt; cn.x = clamp(cn.x + Math.sin(st.el * 3 + cn.ph) * 22 * dt, 14, W - 14); }
      st.coins = st.coins.filter(function (cn) {
        if (cn.y > H + 14) return false;
        if (Math.hypot(cn.x - p.x, cn.y - (p.y - 4)) < 24) { addScore(25); sfx('coin'); burst(cn.x, cn.y, th.c, 8); return false; }
        return true;
      });
      for (var k = 0; k < st.obs.length; k++) {
        if (Math.hypot(st.obs[k].x - p.x, st.obs[k].y - p.y) < st.obs[k].r + 15) { burst(p.x, p.y, th.a, 14); sfx('hit'); endGame(); return; }
      }
    }
    function drawDodge() {
      drawStars(0);
      for (var c = 0; c < st.coins.length; c++) drawCoin(st.coins[c].x, st.coins[c].y, 10, th.c);
      for (var i = 0; i < st.obs.length; i++) {
        var o = st.obs[i]; ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.ph + t);
        ctx.fillStyle = th.b; ctx.shadowColor = th.b; ctx.shadowBlur = fx ? 14 : 0;
        ctx.beginPath();
        for (var k = 0; k < 7; k++) { var a = k / 7 * 6.283, rr = o.r * (k % 2 ? 0.75 : 1.08); if (k === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
        ctx.closePath(); ctx.fill(); ctx.restore();
      }
      var p = st.player; ctx.save(); ctx.translate(p.x, p.y);
      ctx.shadowColor = th.a; ctx.shadowBlur = fx ? 18 : 0; ctx.fillStyle = th.a;
      ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(15, 14); ctx.lineTo(0, 8); ctx.lineTo(-15, 14); ctx.closePath(); ctx.fill();
      ctx.shadowBlur = 0; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, -2, 4, 0, 6.283); ctx.fill(); ctx.restore();
    }

    /* ===== CATCHER ===== */
    function initCatcher() {
      st.player = { x: W / 2, y: H - 42, w: 66, h: 18 }; st.items = []; st.spawnT = 0.5; st.el = 0; st.flash = 0;
      st.stars = []; for (var i = 0; i < 24; i++) st.stars.push({ x: rnd(0, W), y: rnd(0, H - 60), r: rnd(0.6, 1.6), a: rnd(0.2, 0.7), v: 0 });
    }
    function updateCatcher(dt) {
      st.el += dt; st.flash = Math.max(0, st.flash - dt);
      var p = st.player, dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      if (pointer !== null) p.x += clamp(pointer.x - p.x, -360 * dt, 360 * dt);
      p.x = clamp(p.x + dir * 330 * dt, 36, W - 36);
      var fall = (105 + st.el * 3.6) * speedK;
      st.spawnT -= dt;
      if (st.spawnT <= 0) {
        st.spawnT = (0.58 / Math.max(0.65, objK)) * rnd(0.8, 1.2);
        var bomb = Math.random() < 0.34;
        st.items.push({ x: rnd(24, W - 24), y: -16, vy: fall * rnd(0.9, 1.2), bomb: bomb, ph: rnd(0, 6.28), vx: spec.pattern === 'gust' ? rnd(-1, 1) * 42 : 0 });
      }
      for (var i = 0; i < st.items.length; i++) {
        var it = st.items[i]; it.y += it.vy * dt;
        if (spec.pattern === 'gust') it.x = clamp(it.x + Math.sin(st.el * 1.7 + it.ph) * 26 * dt + it.vx * dt, 16, W - 16);
      }
      var dead = false;
      st.items = st.items.filter(function (it) {
        if (it.y > H + 16) return false;
        if (it.y > p.y - 14 && it.y < p.y + 16 && Math.abs(it.x - p.x) < p.w / 2 + 10) {
          if (it.bomb) { sfx('hit'); burst(it.x, it.y, th.b, 12); st.flash = 0.25; setLives(lives - 1); if (lives <= 0) { dead = true; } }
          else { addScore(10); sfx('coin'); burst(it.x, it.y, th.c, 8); }
          return false;
        }
        return true;
      });
      if (dead) { endGame(); return; }
    }
    function drawCatcher() {
      ctx.globalAlpha = st.flash > 0 ? 0.85 : 1; drawStars(0); ctx.globalAlpha = 1;
      for (var i = 0; i < st.items.length; i++) {
        var it = st.items[i];
        if (it.bomb) {
          ctx.save(); ctx.fillStyle = th.b; ctx.shadowColor = th.b; ctx.shadowBlur = fx ? 10 : 0;
          ctx.beginPath(); ctx.arc(it.x, it.y, 11, 0, 6.283); ctx.fill(); ctx.shadowBlur = 0;
          ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(it.x + 4, it.y - 10); ctx.lineTo(it.x + 10, it.y - 17); ctx.stroke(); ctx.restore();
        } else drawCoin(it.x, it.y, 11, th.c);
      }
      var p = st.player; ctx.save();
      ctx.fillStyle = th.a; ctx.shadowColor = th.a; ctx.shadowBlur = fx ? 12 : 0;
      ctx.beginPath(); ctx.roundRect(p.x - p.w / 2, p.y - p.h / 2, p.w, p.h, 6); ctx.fill();
      ctx.shadowBlur = 0; ctx.fillStyle = th.bg; ctx.fillRect(p.x - p.w / 2 + 6, p.y - 2, p.w - 12, 3); ctx.restore();
    }

    /* ===== BREAKOUT ===== */
    function initBreakout(lv) {
      st.paddle = { x: W / 2, w: 78, h: 12, y: H - 34 }; st.bricks = []; st.ball = null; st.lv = lv || 1; st.el = 0;
      buildBricks(); resetBall();
    }
    function buildBricks() {
      var rows = Math.min(6, 4 + (st.lv - 1)), cols = 6, pad = 4, left = 10, top = 22;
      var bw = (W - left * 2 - (cols - 1) * pad) / cols, bh = 18;
      for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
        if (spec.pattern === 'checker' && (r + c) % 2 === 1 && r % 2 === 1) continue;
        var hp = 1; if (spec.pattern === 'armor' && (r + c) % 4 === 0) hp = 2;
        st.bricks.push({ x: left + c * (bw + pad), y: top + r * (bh + pad + 2), w: bw, h: bh, hp: hp, row: r });
      }
    }
    function resetBall() {
      var spd = (215 + (st.lv - 1) * 18) * speedK;
      st.ball = { x: st.paddle.x, y: st.paddle.y - 12, vx: spd * rnd(-0.55, 0.55), vy: -spd, r: 6.5, stuck: true };
      st.launchT = 0.7;
    }
    function updateBreakout(dt) {
      st.el += dt; var p = st.paddle, dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      if (pointer !== null) p.x += clamp(pointer.x - p.x, -420 * dt, 420 * dt);
      p.x = clamp(p.x + dir * 360 * dt, p.w / 2 + 4, W - p.w / 2 - 4);
      var b = st.ball; if (!b) return;
      if (b.stuck) {
        b.x = p.x; b.y = p.y - 12; st.launchT -= dt;
        if (st.launchT <= 0 || jumpQueued) b.stuck = false;
        jumpQueued = false; return;
      }
      jumpQueued = false;
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx); sfx('click'); }
      if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx); sfx('click'); }
      if (b.y < b.r) { b.y = b.r; b.vy = Math.abs(b.vy); sfx('click'); }
      if (b.vy > 0 && b.y + b.r >= p.y && b.y + b.r <= p.y + 22 && Math.abs(b.x - p.x) < p.w / 2 + b.r) {
        var off = clamp((b.x - p.x) / (p.w / 2), -1, 1), spd = Math.min(440, Math.hypot(b.vx, b.vy) * 1.015), ang = off * 1.02;
        b.vx = Math.sin(ang) * spd; b.vy = -Math.cos(ang) * spd; b.y = p.y - b.r - 1; sfx('jump');
      }
      if (b.y - b.r > H) { sfx('hit'); setLives(lives - 1); if (lives <= 0) { endGame(); return; } resetBall(); return; }
      for (var i = 0; i < st.bricks.length; i++) {
        var k = st.bricks[i];
        if (b.x + b.r > k.x && b.x - b.r < k.x + k.w && b.y + b.r > k.y && b.y - b.r < k.y + k.h) {
          var ox = Math.min(b.x + b.r - k.x, k.x + k.w - (b.x - b.r)), oy = Math.min(b.y + b.r - k.y, k.y + k.h - (b.y - b.r));
          if (ox < oy) b.vx = -b.vx; else b.vy = -b.vy;
          k.hp--;
          if (k.hp <= 0) { st.bricks.splice(i, 1); addScore(10); sfx('hit'); burst(k.x + k.w / 2, k.y + k.h / 2, th.c, 8); }
          else sfx('click');
          if (st.bricks.length === 0) {
            if (opts.onClear) opts.onClear({ score: Math.floor(score), level: st.lv });
            sfx('clear'); st.lv++; buildBricks(); resetBall();
          }
          break;
        }
      }
    }
    function drawBreakout() {
      var cols = [th.a, th.b, th.c, th.a];
      for (var i = 0; i < st.bricks.length; i++) {
        var k = st.bricks[i]; ctx.globalAlpha = k.hp > 1 ? 1 : 0.86;
        ctx.fillStyle = cols[k.row % cols.length]; ctx.fillRect(k.x, k.y, k.w, k.h);
        if (k.hp > 1) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.strokeRect(k.x + 1.5, k.y + 1.5, k.w - 3, k.h - 3); }
        ctx.globalAlpha = 1;
      }
      var p = st.paddle; ctx.fillStyle = th.a; ctx.shadowColor = th.a; ctx.shadowBlur = fx ? 12 : 0;
      ctx.beginPath(); ctx.roundRect(p.x - p.w / 2, p.y - p.h / 2, p.w, p.h, 6); ctx.fill(); ctx.shadowBlur = 0;
      var b = st.ball; if (b) { ctx.fillStyle = '#ffffff'; ctx.shadowColor = th.c; ctx.shadowBlur = fx ? 14 : 0; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.283); ctx.fill(); ctx.shadowBlur = 0; }
    }

    /* ===== JUMPER ===== */
    function initJumper() {
      st.ground = H - 64;
      st.p = { x: Math.max(54, W * 0.22), y: st.ground, w: 28, h: 24, vy: 0, onG: true };
      st.obs = []; st.coins = []; st.spawnT = 1.0; st.el = 0; st.stars = [];
      for (var i = 0; i < 18; i++) st.stars.push({ x: rnd(0, W), y: rnd(16, H - 96), r: rnd(1, 2.2), a: rnd(0.3, 0.8), v: 0 });
    }
    function jumpNow() {
      var p = st.p; if (p.onG && !over) { p.vy = -610; p.onG = false; sfx('jump'); if (opts.haptic) opts.haptic(8); }
    }
    function updateJumper(dt) {
      st.el += dt; addScore(dt * 5 * speedK);
      var p = st.p;
      if (jumpQueued) { jumpQueued = false; jumpNow(); }
      p.vy += 1900 * dt; p.y += p.vy * dt;
      if (p.y >= st.ground) { p.y = st.ground; p.vy = 0; p.onG = true; }
      var scroll = (180 + st.el * 2.2) * speedK;
      var gap = spec.pattern === 'flat' ? 1.55 : spec.pattern === 'pit' ? 1.12 : 1.32;
      st.spawnT -= dt;
      if (st.spawnT <= 0) {
        st.spawnT = gap / Math.max(0.7, objK) * rnd(0.85, 1.2);
        var big = spec.pattern === 'pit' || Math.random() < 0.25;
        var w = big ? rnd(26, 38) : rnd(18, 26), h = big ? rnd(34, 46) : rnd(24, 34);
        st.obs.push({ x: W + w, w: w, h: h });
        if (Math.random() < 0.8) st.coins.push({ x: W + w + 70 + rnd(0, 40), y: st.ground - rnd(72, 118), r: 9 });
      }
      for (var i = 0; i < st.obs.length; i++) st.obs[i].x -= scroll * dt;
      for (var c = 0; c < st.coins.length; c++) st.coins[c].x -= scroll * dt;
      st.obs = st.obs.filter(function (o) { return o.x + o.w > -10; });
      st.coins = st.coins.filter(function (cn) { return cn.x > -20; });
      var px0 = p.x - 13, py0 = p.y - 26, pw = 26, ph = 26;
      for (var k = 0; k < st.obs.length; k++) {
        var o = st.obs[k], ox = o.x, oy = st.ground - o.h;
        if (px0 < ox + o.w - 4 && px0 + pw > ox + 4 && py0 < oy + 0 + o.h && py0 + ph > oy + 4) { burst(p.x, p.y - 12, th.b, 12); sfx('hit'); endGame(); return; }
      }
      var hitCoin = false;
      st.coins = st.coins.filter(function (cn) {
        if (Math.hypot(cn.x - p.x, cn.y - (p.y - 14)) < 22) { hitCoin = true; return false; }
        return true;
      });
      if (hitCoin) { addScore(10); sfx('coin'); burst(p.x, p.y - 30, th.c, 8); }
    }
    function drawJumper() {
      drawStars(0);
      ctx.fillStyle = th.a; ctx.globalAlpha = 0.22; ctx.fillRect(0, st.ground, W, H - st.ground); ctx.globalAlpha = 1;
      ctx.fillStyle = th.a; ctx.fillRect(0, st.ground, W, 3);
      for (var i = 0; i < st.obs.length; i++) {
        var o = st.obs[i], oy = st.ground - o.h;
        ctx.fillStyle = th.b; ctx.shadowColor = th.b; ctx.shadowBlur = fx ? 10 : 0;
        ctx.beginPath(); ctx.roundRect(o.x, oy, o.w, o.h, 5); ctx.fill(); ctx.shadowBlur = 0;
      }
      for (var c = 0; c < st.coins.length; c++) drawCoin(st.coins[c].x, st.coins[c].y, st.coins[c].r, th.c);
      var p = st.p; ctx.save(); ctx.translate(p.x, p.y - 13);
      ctx.fillStyle = th.a; ctx.shadowColor = th.a; ctx.shadowBlur = fx ? 12 : 0;
      ctx.beginPath(); ctx.roundRect(-13, -12, 26, 22, 8); ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-6, -11, 4, 0, 6.283); ctx.arc(6, -11, 4, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#0b0f1e'; ctx.beginPath(); ctx.arc(-6, -11, 1.8, 0, 6.283); ctx.arc(6, -11, 1.8, 0, 6.283); ctx.fill();
      ctx.restore();
    }

    /* ===== SNAKE ===== */
    function initSnake() {
      var cell = Math.floor(Math.min(W / 16, (H - 8) / 17));
      st.cell = cell; st.cols = Math.floor(W / cell); st.rows = Math.floor((H - 4) / cell);
      st.ox = (W - st.cols * cell) / 2; st.oy = (H - st.rows * cell) / 2;
      var cy = Math.floor(st.rows / 2);
      st.snake = [{ x: Math.max(2, Math.floor(st.cols / 2) - 1), y: cy }, { x: Math.max(1, Math.floor(st.cols / 2) - 2), y: cy }, { x: Math.max(0, Math.floor(st.cols / 2) - 3), y: cy }];
      st.dir = { x: 1, y: 0 }; st.next = { x: 1, y: 0 }; st.stepT = 0; st.interval = Math.max(0.075, 0.175 / speedK); st.food = null; st.el = 0; st.swipe = null;
      placeFood();
    }
    function placeFood() {
      for (var i = 0; i < 200; i++) {
        var x = Math.floor(Math.random() * st.cols), y = Math.floor(Math.random() * st.rows);
        if (!st.snake.some(function (s) { return s.x === x && s.y === y; })) { st.food = { x: x, y: y }; return; }
      }
      st.food = { x: 0, y: 0 };
    }
    function setDir(dx, dy) {
      if (over) return;
      if ((dx === -st.dir.x && dy === -st.dir.y) || (dx === st.dir.x && dy === st.dir.y)) return;
      st.next = { x: dx, y: dy };
    }
    function updateSnake(dt) {
      st.el += dt; st.stepT += dt;
      if (st.stepT < st.interval) return;
      st.stepT -= st.interval; st.dir = st.next;
      var head = st.snake[0], nx = head.x + st.dir.x, ny = head.y + st.dir.y;
      if (nx < 0 || ny < 0 || nx >= st.cols || ny >= st.rows) { sfx('hit'); endGame(); return; }
      for (var i = 0; i < st.snake.length - 1; i++) if (st.snake[i].x === nx && st.snake[i].y === ny) { sfx('hit'); endGame(); return; }
      st.snake.unshift({ x: nx, y: ny });
      if (st.food && nx === st.food.x && ny === st.food.y) {
        addScore(10); sfx('coin'); burst(st.ox + nx * st.cell + st.cell / 2, st.oy + ny * st.cell + st.cell / 2, th.c, 8);
        st.interval = Math.max(0.065, st.interval * 0.96); placeFood();
      } else st.snake.pop();
    }
    function drawSnake() {
      var cell = st.cell;
      ctx.strokeStyle = th.a; ctx.globalAlpha = 0.08; ctx.lineWidth = 1;
      for (var x = 0; x <= st.cols; x++) { ctx.beginPath(); ctx.moveTo(st.ox + x * cell, st.oy); ctx.lineTo(st.ox + x * cell, st.oy + st.rows * cell); ctx.stroke(); }
      for (var y = 0; y <= st.rows; y++) { ctx.beginPath(); ctx.moveTo(st.ox, st.oy + y * cell); ctx.lineTo(st.ox + st.cols * cell, st.oy + y * cell); ctx.stroke(); }
      ctx.globalAlpha = 1;
      if (st.food) drawCoin(st.ox + st.food.x * cell + cell / 2, st.oy + st.food.y * cell + cell / 2, cell * 0.36, th.c);
      for (var i = st.snake.length - 1; i >= 0; i--) {
        var s = st.snake[i], pad = i === 0 ? 1.5 : 3;
        ctx.fillStyle = i === 0 ? th.a : (i % 2 ? th.b : th.a);
        ctx.globalAlpha = i === 0 ? 1 : Math.max(0.45, 0.95 - i * 0.02);
        ctx.shadowColor = th.a; ctx.shadowBlur = (i === 0 && fx) ? 12 : 0;
        ctx.beginPath(); ctx.roundRect(st.ox + s.x * cell + pad, st.oy + s.y * cell + pad, cell - pad * 2, cell - pad * 2, 5); ctx.fill();
      }
      ctx.globalAlpha = 1; ctx.shadowBlur = 0;
    }

    /* ===== SHOOTER ===== */
    function initShooter() {
      st.p = { x: W / 2, y: H - 40, w: 28, h: 20 }; st.bullets = []; st.enemies = []; st.fireT = 0; st.el = 0; st.wave = 1; st.waveT = 0; st.waveClearing = false;
      st.stars = []; for (var i = 0; i < 30; i++) st.stars.push({ x: rnd(0, W), y: rnd(0, H), r: rnd(0.5, 1.7), a: rnd(0.25, 0.8), v: rnd(14, 40) });
      spawnWave();
    }
    function spawnWave() {
      var cols = 6, rows = Math.min(4, 2 + st.wave), cw = (W - 30) / cols, top = 30;
      st.enemies = [];
      for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
        var bx = 15 + cw * c + cw / 2;
        st.enemies.push({ bx: bx, x: bx, y: top + r * 28, ph: c * 0.7 + r * 1.1, hp: 1 });
      }
    }
    function updateShooter(dt) {
      st.el += dt; var p = st.p, dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      if (pointer !== null) p.x += clamp(pointer.x - p.x, -400 * dt, 400 * dt);
      p.x = clamp(p.x + dir * 340 * dt, 18, W - 18);
      st.fireT -= dt;
      if (st.fireT <= 0 && !over) { st.fireT = 0.25; st.bullets.push({ x: p.x, y: p.y - 14 }); sfx('laser'); }
      for (var i = 0; i < st.bullets.length; i++) st.bullets[i].y -= 470 * dt;
      st.bullets = st.bullets.filter(function (b) { return b.y > -10; });
      var sway = spec.pattern === 'zigzag' ? 26 : 14, swS = spec.pattern === 'zigzag' ? 2.6 : 1.3;
      var desc = (7.5 + st.wave * 1.6) * speedK * (spec.pattern === 'zigzag' ? 1.5 : 1);
      for (var e = 0; e < st.enemies.length; e++) { var en = st.enemies[e]; en.ph += dt * swS; en.y += desc * dt; en.x = clamp(en.bx + Math.sin(en.ph) * sway, 14, W - 14); }
      for (var b = 0; b < st.bullets.length; b++) {
        var bl = st.bullets[b];
        for (var k = 0; k < st.enemies.length; k++) {
          var em = st.enemies[k];
          if (Math.abs(bl.x - em.x) < 16 && Math.abs(bl.y - em.y) < 14) { st.enemies.splice(k, 1); bl.dead = true; addScore(15); sfx('hit'); burst(em.x, em.y, th.b, 8); break; }
        }
      }
      st.bullets = st.bullets.filter(function (b) { return !b.dead; });
      for (var q = st.enemies.length - 1; q >= 0; q--) {
        if (st.enemies[q].y > H - 56) { st.enemies.splice(q, 1); sfx('hit'); setLives(lives - 1); if (lives <= 0) { endGame(); return; } }
      }
      if (st.enemies.length === 0 && !st.waveClearing) {
        st.waveClearing = true; if (opts.onClear) opts.onClear({ score: Math.floor(score), level: st.wave });
        sfx('clear'); st.wave++; st.waveT = 0.9;
      }
      if (st.waveClearing) { st.waveT -= dt; if (st.waveT <= 0) { st.waveClearing = false; spawnWave(); } }
    }
    function drawShooter() {
      drawStars(1);
      for (var i = 0; i < st.bullets.length; i++) { var b = st.bullets[i]; ctx.fillStyle = th.c; ctx.shadowColor = th.c; ctx.shadowBlur = fx ? 8 : 0; ctx.fillRect(b.x - 2, b.y - 10, 4, 12); ctx.shadowBlur = 0; }
      for (var k = 0; k < st.enemies.length; k++) {
        var e = st.enemies[k]; ctx.save(); ctx.translate(e.x, e.y); ctx.fillStyle = th.b; ctx.shadowColor = th.b; ctx.shadowBlur = fx ? 10 : 0;
        ctx.fillRect(-11, -8, 22, 12); ctx.fillRect(-15, -4, 6, 6); ctx.fillRect(9, -4, 6, 6); ctx.fillRect(-8, -13, 6, 5); ctx.fillRect(2, -13, 6, 5);
        ctx.shadowBlur = 0; ctx.fillStyle = '#fff'; ctx.fillRect(-6, -4, 4, 4); ctx.fillRect(2, -4, 4, 4); ctx.restore();
      }
      var p = st.p; ctx.save(); ctx.translate(p.x, p.y); ctx.fillStyle = th.a; ctx.shadowColor = th.a; ctx.shadowBlur = fx ? 14 : 0;
      ctx.beginPath(); ctx.moveTo(0, -17); ctx.lineTo(15, 12); ctx.lineTo(0, 6); ctx.lineTo(-15, 12); ctx.closePath(); ctx.fill();
      ctx.shadowBlur = 0; ctx.fillStyle = '#fff'; ctx.fillRect(-2, -6, 4, 8); ctx.restore();
    }

    /* ===== MINI RPG (top-down tile map + turn-based battle) ===== */
    var RPG_MAP = [
      '#############',
      '#...........#',
      '#.##.###.##.#',
      '#.#C.....C#.#',
      '#.#.###.#.#.#',
      '#...#1#.#...#',
      '###.#.#.###.#',
      '#...#...#...#',
      '#.#.###.#.#.#',
      '#.#.....2.#.#',
      '#.###.###.#.#',
      '#.....3...#.#',
      '#.#.###.###.#',
      '#.#.#...#...#',
      '#.#.#.#.#.#.#',
      '#...S...#..E#',
      '#############'
    ];
    var RPG_MON = {
      '3': { type: 'slime', hp: 14, atk: 4, def: 0, exp: 8, gold: 3, color: '#4ade80' },
      '2': { type: 'bat', hp: 20, atk: 6, def: 1, exp: 14, gold: 5, color: '#a78bfa' },
      '1': { type: 'golem', hp: 26, atk: 6, def: 1, exp: 22, gold: 8, color: '#fb923c' }
    };
    function rpgEnemyName(type) { return rpgL('e_' + type, ({ slime: 'Slime', bat: 'Bat', golem: 'Golem' })[type] || type); }
    function rpgExpNext(lv) { return 10 + (lv - 1) * 15; }
    function rpgTileX(tx) { return st.ox + tx * st.tile + st.tile / 2; }
    function rpgTileY(ty) { return st.oy + ty * st.tile + st.tile / 2; }
    function rpgWalkable(x, y) { return x >= 0 && y >= 0 && x < st.cols && y < st.rows && st.grid[y][x] !== '#'; }
    function rpgMonsterAt(x, y) { for (var i = 0; i < st.monsters.length; i++) { var m = st.monsters[i]; if (m.alive && m.tx === x && m.ty === y) return m; } return null; }
    function rpgMonstersLeft() { return st.monsters.filter(function (m) { return m.alive; }).length; }
    function rpgStat() {
      var p = st.player;
      return {
        engine: 'rpg', phase: st.phase, hp: p.hp, maxHp: p.maxHp, mp: p.mp, maxMp: p.maxMp, lv: p.lv, exp: p.exp, expNext: rpgExpNext(p.lv), gold: p.gold,
        monstersLeft: st.monsters ? rpgMonstersLeft() : 0,
        battle: st.battle ? { monster: st.battle.m.type, monsterHp: st.battle.m.hp, monsterMaxHp: st.battle.m.maxHp, turn: st.battle.turn } : null
      };
    }
    function rpgEmit() { if (opts.onStats) opts.onStats(rpgStat()); if (opts.onLives) opts.onLives(st.player.hp); }
    function rpgSay(str, sec) { st.msg = str; st.msgT = sec || 2.2; }
    function rpgSetPhase(ph) { st.phase = ph; rpgEmit(); if (opts.onPhase) opts.onPhase(ph); }
    function initRpg() {
      st.cols = RPG_MAP[0].length; st.rows = RPG_MAP.length;
      st.tile = Math.floor(Math.min(W / st.cols, H / st.rows));
      st.ox = Math.floor((W - st.cols * st.tile) / 2);
      st.oy = Math.floor((H - st.rows * st.tile) / 2);
      st.grid = RPG_MAP.map(function (r) { return r.split(''); });
      st.monsters = []; st.chests = []; st.exit = null; var startX = 4, startY = 15;
      for (var y = 0; y < st.rows; y++) for (var x = 0; x < st.cols; x++) {
        var ch = st.grid[y][x];
        if (ch === 'S') { startX = x; startY = y; st.grid[y][x] = '.'; }
        else if (ch === 'C') { st.chests.push({ x: x, y: y, open: false }); st.grid[y][x] = '.'; }
        else if (ch === 'E') { st.exit = { x: x, y: y }; st.grid[y][x] = '.'; }
        else if (ch >= '1' && ch <= '3') {
          var md = RPG_MON[ch];
          st.monsters.push({ id: ch, type: md.type, tx: x, ty: y, x: x, y: y, fx: x, fy: y, mt: 0, moving: false, hp: md.hp, maxHp: md.hp, atk: md.atk, def: md.def, exp: md.exp, gold: md.gold, alive: true, moveT: 0.7 + Math.random() * 0.9 });
          st.grid[y][x] = '.';
        }
      }
      st.player = { tx: startX, ty: startY, x: startX, y: startY, fx: startX, fy: startY, mt: 0, moving: false, dir: 'down', atk: 7, def: 2, hp: 20, maxHp: 20, mp: 8, maxMp: 8, lv: 1, exp: 0, gold: 0, inv: 0 };
      st.phase = 'map'; st.battle = null; st.msg = ''; st.msgT = 0; st.anim = 0; st.btns = []; st.hitFlash = 0; st.mHit = 0; st.doneT = 0; st.grace = 0;
      rpgEmit();
    }
    function rpgSayExitLocked() {
      var left = rpgMonstersLeft();
      rpgSay(rpgFmt(rpgL('exitLocked', 'Defeat all monsters ({n} left) to open the exit!'), { n: left }), 2.4);
    }
    function rpgStartMove(dir) {
      if (st.phase !== 'map' || st.player.moving) return;
      var p = st.player, dx = dir === 'left' ? -1 : dir === 'right' ? 1 : 0, dy = dir === 'up' ? -1 : dir === 'down' ? 1 : 0;
      p.dir = dir;
      var nx = p.tx + dx, ny = p.ty + dy;
      if (!rpgWalkable(nx, ny)) { return; }
      if (st.exit && nx === st.exit.x && ny === st.exit.y && rpgMonstersLeft() > 0) { sfx('hit'); rpgSayExitLocked(); return; }
      p.fx = p.tx; p.fy = p.ty; p.tx = nx; p.ty = ny; p.mt = 0; p.moving = true; sfx('click');
    }
    function rpgArrive() {
      var p = st.player; p.moving = false; p.x = p.tx; p.y = p.ty;
      for (var i = 0; i < st.chests.length; i++) {
        var c = st.chests[i];
        if (!c.open && c.x === p.tx && c.y === p.ty) {
          c.open = true; var g = 5 + Math.floor(Math.random() * 4); p.gold += g; addScore(20); sfx('coin'); burst(rpgTileX(c.x), rpgTileY(c.y), th.c, 10);
          rpgSay(rpgFmt(rpgL('chest', 'Treasure chest! +{n} gold'), { n: g }), 2.2); if (opts.onCoin) opts.onCoin(1);
        }
      }
      var m = rpgMonsterAt(p.tx, p.ty);
      if (m) { rpgStartBattle(m); return; }
      if (st.exit && p.tx === st.exit.x && p.ty === st.exit.y && rpgMonstersLeft() === 0) { rpgClear(); return; }
      rpgEmit();
    }
    function rpgStartBattle(m) {
      st.battle = { m: m, turn: 'player', defending: false, timer: 0, pending: null, log: rpgFmt(rpgL('enc', '{name} appeared!'), { name: rpgEnemyName(m.type) }) };
      st.mHit = 0; st.hitFlash = 0; st.doneT = 0;
      rpgSetPhase('battle'); sfx('hit');
    }
    function rpgBattleAct(act) {
      var b = st.battle; if (!b || b.turn !== 'player' || b.pending || b.turn === 'done') return;
      var p = st.player, m = b.m, nm = rpgEnemyName(m.type);
      if (act === 'attack') {
        var dmg = Math.max(1, Math.round(p.atk * rnd(0.85, 1.15)) - m.def);
        m.hp = Math.max(0, m.hp - dmg); st.mHit = 0.25; b.log = rpgFmt(rpgL('hit', 'Attack! {n} damage to {name}'), { n: dmg, name: nm }); sfx('hit'); burst(W / 2, H / 2 + 10, th.b, 10);
        if (m.hp <= 0) { rpgMonsterDown(m); return; }
      } else if (act === 'defend') {
        b.defending = true; b.log = rpgL('defend', 'Guard up! Incoming damage halved'); sfx('click');
      } else if (act === 'heal') {
        if (p.mp < 4) { b.log = rpgL('noMp', 'Not enough MP!'); sfx('hit'); return; }
        p.mp -= 4; var h = Math.min(p.maxHp - p.hp, 10 + Math.floor(p.maxHp * 0.3)); p.hp += h;
        b.log = rpgFmt(rpgL('heal', 'Heal! HP +{n}'), { n: h }); sfx('unlock'); burst(rpgTileX(p.tx), rpgTileY(p.ty), th.a, 8);
      } else if (act === 'flee') {
        if (Math.random() < 0.55) {
          st.battle = null; sfx('click'); rpgSay(rpgL('flee', 'Escaped!'), 1.6);
          var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
          for (var di = 0; di < dirs.length; di++) {
            var nx = p.tx + dirs[di][0], ny = p.ty + dirs[di][1];
            if (rpgWalkable(nx, ny) && !rpgMonsterAt(nx, ny) && !(st.exit && nx === st.exit.x && ny === st.exit.y)) { p.tx = nx; p.ty = ny; p.x = nx; p.y = ny; p.fx = nx; p.fy = ny; p.moving = false; break; }
          }
          st.grace = 1.3; rpgSetPhase('map'); return;
        }
        b.log = rpgL('fleeFail', 'Could not escape!'); sfx('hit');
      } else { return; }
      b.turn = 'enemy'; b.pending = 'enemy'; b.timer = 0.62; rpgEmit();
    }
    function rpgMonsterDown(m) {
      var b = st.battle, p = st.player; m.alive = false; m.hp = 0;
      var exp = m.exp, gold = m.gold; p.gold += gold; addScore(exp * 5); sfx('clear'); burst(W / 2, H / 2 + 10, th.c, 16);
      p.exp += exp; var ups = 0;
      while (p.exp >= rpgExpNext(p.lv)) { p.exp -= rpgExpNext(p.lv); p.lv++; ups++; p.maxHp += 6; p.hp = p.maxHp; p.maxMp += 3; p.mp = p.maxMp; p.atk += 2; p.def += 1; }
      if (opts.onCoin) opts.onCoin(2);
      b.log = rpgFmt(rpgL('ko', '{name} defeated! EXP +{n}'), { name: rpgEnemyName(m.type), n: exp }) + (ups ? ' · ' + rpgFmt(rpgL('lvup', 'LEVEL UP! LV {lv}'), { lv: p.lv }) : '');
      b.turn = 'done'; b.pending = null; st.doneT = 1.25; rpgEmit();
    }
    function rpgEnemyTurn() {
      var b = st.battle; if (!b) return; var p = st.player, m = b.m;
      var edmg = Math.max(1, Math.round(m.atk * rnd(0.85, 1.15)) - p.def);
      if (b.defending) edmg = Math.max(1, Math.ceil(edmg * 0.45));
      p.hp = Math.max(0, p.hp - edmg); b.defending = false; st.hitFlash = 0.28; b.turn = 'player'; b.pending = null;
      b.log = rpgFmt(rpgL('ehit', '{name} attacks! {n} damage'), { name: rpgEnemyName(m.type), n: edmg }); sfx('hit');
      if (p.hp <= 0) { b.log = rpgL('over', 'HP reached 0... GAME OVER'); st.phase = 'over'; rpgEmit(); endGame(); return; }
      rpgEmit();
    }
    function rpgClear() {
      st.phase = 'clear'; rpgEmit();
      if (opts.onClear) opts.onClear({ score: Math.floor(score), level: st.player.lv });
      sfx('clear'); endGame({ cleared: true });
    }
    function updateRpg(dt) {
      var p = st.player; st.anim += dt;
      if (st.msgT > 0) st.msgT -= dt;
      if (st.hitFlash > 0) st.hitFlash -= dt;
      if (st.mHit > 0) st.mHit -= dt;
      if (st.grace > 0) st.grace -= dt;
      if (st.phase === 'map') {
        if (p.moving) {
          p.mt += dt * 7.5;
          if (p.mt >= 1) { p.mt = 1; p.x = p.tx; p.y = p.ty; rpgArrive(); }
          else { p.x = p.fx + (p.tx - p.fx) * p.mt; p.y = p.fy + (p.ty - p.fy) * p.mt; }
        } else {
          var dir = keys.left ? 'left' : keys.right ? 'right' : keys.up ? 'up' : keys.down ? 'down' : null;
          if (dir) rpgStartMove(dir);
        }
        if (st.phase !== 'map') return;
        for (var i = 0; i < st.monsters.length; i++) {
          var m = st.monsters[i]; if (!m.alive) continue;
          if (m.moving) {
            m.mt += dt * 4.4;
            if (m.mt >= 1) { m.moving = false; m.x = m.tx; m.y = m.ty; if (st.grace <= 0 && m.tx === p.tx && m.ty === p.ty && !p.moving) { rpgStartBattle(m); return; } }
            else { m.x = m.fx + (m.tx - m.fx) * m.mt; m.y = m.fy + (m.ty - m.fy) * m.mt; }
            continue;
          }
          if (st.grace <= 0 && m.tx === p.tx && m.ty === p.ty && !p.moving) { rpgStartBattle(m); return; }
          m.moveT -= dt;
          if (m.moveT <= 0) {
            m.moveT = rnd(0.9, 1.7) / Math.max(0.8, speedK);
            var cand = null, dxp = p.tx - m.tx, dyp = p.ty - m.ty;
            if (Math.random() < 0.45 && !p.moving) {
              var pref = Math.abs(dxp) > Math.abs(dyp) ? [[dxp > 0 ? 1 : -1, 0], [0, dyp > 0 ? 1 : -1]] : [[0, dyp > 0 ? 1 : -1], [dxp > 0 ? 1 : -1, 0]];
              for (var k = 0; k < pref.length && !cand; k++) {
                var cx = m.tx + pref[k][0], cy = m.ty + pref[k][1];
                if (rpgWalkable(cx, cy) && !rpgMonsterAt(cx, cy) && !(st.exit && cx === st.exit.x && cy === st.exit.y)) cand = pref[k];
              }
            }
            if (!cand) {
              var opts4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], sh = opts4[Math.floor(Math.random() * 4)];
              var sx = m.tx + sh[0], sy = m.ty + sh[1];
              if (rpgWalkable(sx, sy) && !rpgMonsterAt(sx, sy) && !(st.exit && sx === st.exit.x && sy === st.exit.y)) cand = sh;
            }
            if (cand) { m.fx = m.tx; m.fy = m.ty; m.tx += cand[0]; m.ty += cand[1]; m.mt = 0; m.moving = true; }
          }
        }
      } else if (st.phase === 'battle' && st.battle) {
        var b = st.battle;
        if (b.pending === 'enemy') { b.timer -= dt; if (b.timer <= 0) rpgEnemyTurn(); }
        else if (b.turn === 'done') { st.doneT -= dt; if (st.doneT <= 0) { st.battle = null; rpgSetPhase('map'); rpgSay(rpgL('turn', 'Your turn'), 0.01); rpgEmit(); } }
      }
    }
    function rpgRound(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
    function rpgWrap(text, x, y, maxW, lh, maxLines) {
      var s = String(text), line = '', lines = 0;
      for (var i = 0; i < s.length; i++) {
        var ch = s[i], test = line + ch;
        if (ctx.measureText(test).width > maxW && line) {
          var sp = line.lastIndexOf(' ');
          if (sp > 0 && ch !== ' ') { ctx.fillText(line.slice(0, sp), x, y + lines * lh); lines++; line = line.slice(sp + 1) + ch; }
          else { ctx.fillText(line, x, y + lines * lh); lines++; line = ch === ' ' ? '' : ch; }
          if (lines >= maxLines) return lines;
        } else line = test;
      }
      if (line && lines < maxLines) { ctx.fillText(line, x, y + lines * lh); lines++; }
      return lines;
    }
    function rpgDrawMonster(type, cx, cy, s) {
      ctx.save(); ctx.translate(cx, cy);
      if (type === 'slime') {
        ctx.fillStyle = '#4ade80'; ctx.shadowColor = '#4ade80'; ctx.shadowBlur = fx ? 12 : 0;
        ctx.beginPath(); ctx.moveTo(-s, s * 0.6); ctx.quadraticCurveTo(-s, -s * 0.8, 0, -s * 0.85); ctx.quadraticCurveTo(s, -s * 0.8, s, s * 0.6); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
        ctx.fillStyle = '#052e1b'; ctx.fillRect(-s * 0.38, -s * 0.15, s * 0.22, s * 0.3); ctx.fillRect(s * 0.16, -s * 0.15, s * 0.22, s * 0.3);
      } else if (type === 'bat') {
        ctx.fillStyle = '#a78bfa'; ctx.shadowColor = '#a78bfa'; ctx.shadowBlur = fx ? 12 : 0;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-s * 1.2, -s * 0.5); ctx.lineTo(-s * 0.7, s * 0.1); ctx.lineTo(-s * 1.1, s * 0.4); ctx.lineTo(0, s * 0.5); ctx.lineTo(s * 1.1, s * 0.4); ctx.lineTo(s * 0.7, s * 0.1); ctx.lineTo(s * 1.2, -s * 0.5); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
        ctx.fillStyle = '#1e1b4b'; ctx.beginPath(); ctx.arc(0, s * 0.05, s * 0.42, 0, 6.283); ctx.fill(); ctx.fillStyle = '#fde047'; ctx.fillRect(-s * 0.22, -s * 0.02, s * 0.14, s * 0.16); ctx.fillRect(s * 0.08, -s * 0.02, s * 0.14, s * 0.16);
      } else {
        ctx.fillStyle = '#fb923c'; ctx.shadowColor = '#fb923c'; ctx.shadowBlur = fx ? 12 : 0;
        ctx.fillRect(-s * 0.85, -s * 0.85, s * 1.7, s * 1.5); ctx.shadowBlur = 0;
        ctx.fillStyle = '#7c2d12'; ctx.fillRect(-s * 0.6, -s * 0.45, s * 1.2, s * 0.18);
        ctx.fillStyle = '#fde047'; ctx.fillRect(-s * 0.42, -s * 0.15, s * 0.26, s * 0.26); ctx.fillRect(s * 0.16, -s * 0.15, s * 0.26, s * 0.26);
        ctx.fillStyle = '#fb923c'; ctx.fillRect(-s * 1.05, -s * 0.55, s * 0.25, s * 0.9); ctx.fillRect(s * 0.8, -s * 0.55, s * 0.25, s * 0.9);
      }
      ctx.restore();
    }
    function drawRpg() {
      var p = st.player, T = st.tile, ox = st.ox, oy = st.oy;
      /* tiles */
      for (var y = 0; y < st.rows; y++) for (var x = 0; x < st.cols; x++) {
        var tx0 = ox + x * T, ty0 = oy + y * T, wall = st.grid[y][x] === '#';
        if (wall) {
          ctx.fillStyle = th.bg2; ctx.fillRect(tx0, ty0, T, T);
          ctx.fillStyle = th.a; ctx.globalAlpha = 0.62; ctx.fillRect(tx0, ty0, T, Math.max(2, T * 0.14)); ctx.globalAlpha = 1;
          ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(tx0, ty0, Math.max(2, T * 0.1), T);
          ctx.fillStyle = 'rgba(0,0,0,.42)'; ctx.fillRect(tx0, ty0 + T - Math.max(2, T * 0.16), T, Math.max(2, T * 0.16));
          ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(tx0, ty0 + T * 0.5); ctx.lineTo(tx0 + T * 0.5, ty0 + T * 0.5); ctx.moveTo(tx0 + T * 0.5, ty0 + T * 0.14); ctx.lineTo(tx0 + T * 0.5, ty0 + T * 0.86); ctx.moveTo(tx0 + T * 0.5, ty0 + T * 0.5); ctx.lineTo(tx0 + T, ty0 + T * 0.5); ctx.moveTo(tx0 + T * 0.25, ty0 + T * 0.5); ctx.lineTo(tx0 + T * 0.25, ty0 + T * 0.86); ctx.moveTo(tx0 + T * 0.75, ty0 + T * 0.5); ctx.lineTo(tx0 + T * 0.75, ty0 + T * 0.86); ctx.stroke();
        } else {
          ctx.fillStyle = th.bg; ctx.fillRect(tx0, ty0, T, T);
          ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fillRect(tx0 + T / 2 - 1, ty0 + T / 2 - 1, 2, 2);
          ctx.strokeStyle = 'rgba(255,255,255,.045)'; ctx.lineWidth = 1; ctx.strokeRect(tx0 + 0.5, ty0 + 0.5, T - 1, T - 1);
        }
      }
      /* exit portal */
      if (st.exit) {
        var ex = rpgTileX(st.exit.x), ey = rpgTileY(st.exit.y), unlocked = rpgMonstersLeft() === 0;
        ctx.save(); ctx.translate(ex, ey);
        if (unlocked) {
          ctx.fillStyle = th.a; ctx.shadowColor = th.a; ctx.shadowBlur = fx ? 16 : 0;
          ctx.beginPath(); ctx.ellipse(0, 0, T * 0.3, T * 0.38, 0, 0, 6.283); ctx.fill(); ctx.shadowBlur = 0;
          ctx.fillStyle = '#e0fbff'; ctx.beginPath(); ctx.ellipse(0, 0, T * 0.14, T * 0.24, 0, 0, 6.283); ctx.fill();
        } else {
          ctx.strokeStyle = th.b; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, T * 0.3, 0, 6.283); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-T * 0.22, -T * 0.22); ctx.lineTo(T * 0.22, T * 0.22); ctx.moveTo(T * 0.22, -T * 0.22); ctx.lineTo(-T * 0.22, T * 0.22); ctx.stroke();
        }
        ctx.restore();
      }
      /* chests */
      for (var c = 0; c < st.chests.length; c++) {
        var ch = st.chests[c], cx = rpgTileX(ch.x), cy = rpgTileY(ch.y), s = T * 0.32;
        ctx.save(); ctx.translate(cx, cy); ctx.globalAlpha = ch.open ? 0.4 : 1;
        ctx.fillStyle = th.c; ctx.shadowColor = th.c; ctx.shadowBlur = (!ch.open && fx) ? 10 : 0;
        ctx.fillRect(-s, -s * 0.7, s * 2, s * 1.4); ctx.shadowBlur = 0;
        ctx.fillStyle = '#7c4a03'; ctx.fillRect(-s, -s * 0.1, s * 2, s * 0.22); ctx.fillRect(-s * 0.18, -s * 0.3, s * 0.36, s * 0.6);
        ctx.restore();
      }
      /* monsters */
      for (var mi = 0; mi < st.monsters.length; mi++) {
        var m = st.monsters[mi]; if (!m.alive) continue;
        var mx = rpgTileX(m.x), my = rpgTileY(m.y) + Math.sin(st.anim * 4 + mi) * 1.5;
        rpgDrawMonster(m.type, mx, my, T * 0.36);
        if (m.hp < m.maxHp) {
          ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(mx - T * 0.3, my - T * 0.5, T * 0.6, 4);
          ctx.fillStyle = th.b; ctx.fillRect(mx - T * 0.3, my - T * 0.5, T * 0.6 * (m.hp / m.maxHp), 4);
        }
      }
      /* player */
      if (st.phase !== 'over' || p.hp > 0) {
        var px0 = rpgTileX(p.x), py0 = rpgTileY(p.y) + (p.moving ? 0 : Math.sin(st.anim * 4) * 1.2);
        var bob = p.dir === 'up' ? -1 : 0; ctx.save(); ctx.translate(px0, py0 + bob);
        ctx.fillStyle = th.a; ctx.shadowColor = th.a; ctx.shadowBlur = fx ? 10 : 0;
        rpgRound(-T * 0.28, -T * 0.28, T * 0.56, T * 0.6, 6); ctx.fill(); ctx.shadowBlur = 0;
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(-T * 0.2, -T * 0.3, T * 0.4, T * 0.2);
        ctx.fillStyle = p.dir === 'up' ? th.a : '#0b0f1e'; ctx.fillRect(-T * 0.12, -T * 0.1, T * 0.09, T * 0.1); ctx.fillRect(T * 0.03, -T * 0.1, T * 0.09, T * 0.1);
        /* little sword */
        ctx.strokeStyle = th.c; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p.dir === 'left' ? -T * 0.3 : T * 0.3, 0); ctx.lineTo(p.dir === 'left' ? -T * 0.48 : T * 0.48, -T * 0.22); ctx.stroke();
        ctx.restore();
      }
      /* map message banner */
      if (st.phase !== 'battle' && st.msgT > 0 && st.msg) {
        ctx.fillStyle = 'rgba(5,8,20,.88)'; rpgRound(ox + 6, oy + st.rows * T - 44, st.cols * T - 12, 34, 10); ctx.fill();
        ctx.strokeStyle = 'rgba(34,211,238,.4)'; ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = '#e8f1ff'; ctx.font = '600 11px -apple-system,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(String(st.msg).slice(0, 46), ox + st.cols * T / 2, oy + st.rows * T - 27);
      }
      /* battle panel */
      if (st.phase === 'battle' && st.battle) {
        var b = st.battle, bm = b.m;
        ctx.fillStyle = 'rgba(4,7,18,.8)'; ctx.fillRect(0, 0, W, H);
        var pw = Math.min(W - 20, 340), ph = Math.min(H - 16, 386), bx0 = (W - pw) / 2, by0 = (H - ph) / 2;
        ctx.fillStyle = '#121a38'; rpgRound(bx0, by0, pw, ph, 18); ctx.fill();
        ctx.strokeStyle = st.hitFlash > 0 ? th.b : 'rgba(34,211,238,.45)'; ctx.lineWidth = 2; ctx.stroke();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = th.c; ctx.font = '700 12px ui-monospace,Menlo,monospace';
        ctx.fillText(rpgL('battleTitle', 'BATTLE!'), W / 2, by0 + 20);
        /* monster */
        var jx = st.mHit > 0 ? (Math.random() - 0.5) * 8 : 0;
        rpgDrawMonster(bm.type, W / 2 + jx, by0 + 78, 28);
        ctx.fillStyle = '#fff'; ctx.font = '700 13px -apple-system,sans-serif';
        ctx.fillText(rpgEnemyName(bm.type), W / 2, by0 + 112);
        /* monster hp bar */
        var mbw = pw - 96, mhx = bx0 + 48, mhy = by0 + 124;
        ctx.fillStyle = 'rgba(255,255,255,.12)'; rpgRound(mhx, mhy, mbw, 10, 5); ctx.fill();
        ctx.fillStyle = th.b; rpgRound(mhx, mhy, Math.max(2, mbw * (bm.hp / bm.maxHp)), 10, 5); ctx.fill();
        ctx.fillStyle = '#cbd5e1'; ctx.font = '600 10px ui-monospace,Menlo,monospace';
        ctx.fillText(rpgL('hp', 'HP') + ' ' + bm.hp + '/' + bm.maxHp, W / 2, by0 + 142);
        /* player bars */
        ctx.fillStyle = '#e2e8f0'; ctx.font = '600 11px ui-monospace,Menlo,monospace';
        ctx.fillText(rpgL('lv', 'LV') + ' ' + p.lv + ' · ' + rpgL('exp', 'EXP') + ' ' + p.exp + '/' + rpgExpNext(p.lv) + ' · ' + rpgL('gold', 'GOLD') + ' ' + p.gold, W / 2, by0 + 160);
        ctx.textAlign = 'left';
        ctx.fillText(rpgL('hp', 'HP') + ' ' + p.hp + '/' + p.maxHp, bx0 + 16, by0 + 182);
        ctx.fillStyle = 'rgba(255,255,255,.12)'; rpgRound(bx0 + 16, by0 + 190, pw - 32, 8, 4); ctx.fill();
        ctx.fillStyle = th.a; rpgRound(bx0 + 16, by0 + 190, Math.max(2, (pw - 32) * (p.hp / p.maxHp)), 8, 4); ctx.fill();
        ctx.fillStyle = '#e2e8f0'; ctx.fillText(rpgL('mp', 'MP') + ' ' + p.mp + '/' + p.maxMp, bx0 + 16, by0 + 212);
        ctx.fillStyle = 'rgba(255,255,255,.12)'; rpgRound(bx0 + 16, by0 + 220, pw - 32, 8, 4); ctx.fill();
        ctx.fillStyle = '#818cf8'; rpgRound(bx0 + 16, by0 + 220, Math.max(2, (pw - 32) * (p.mp / p.maxMp)), 8, 4); ctx.fill();
        /* log */
        ctx.fillStyle = '#fde68a'; ctx.font = '600 11.5px -apple-system,sans-serif'; ctx.textAlign = 'center';
        rpgWrap(b.log, W / 2, by0 + 246, pw - 40, 15, 2);
        /* turn */
        var turnTxt = b.turn === 'done' ? '★' : (b.turn === 'player' && !b.pending ? rpgL('turn', 'YOUR TURN') : rpgL('eturn', 'ENEMY TURN...'));
        ctx.fillStyle = (b.turn === 'player' && !b.pending) ? th.a : '#fca5a5'; ctx.font = '700 10.5px ui-monospace,Menlo,monospace';
        ctx.fillText(turnTxt, W / 2, by0 + 281);
        /* 2x2 canvas command buttons */
        st.btns = [];
        var labels = [['attack', '⚔ ' + rpgL('bAttack', 'Attack')], ['defend', '🛡 ' + rpgL('bDefend', 'Defend')], ['heal', '✨ ' + rpgL('bHeal', 'Heal')], ['flee', '🏃 ' + rpgL('bFlee', 'Flee')]];
        var bw = (pw - 36) / 2, bh = 36, gx0 = bx0 + 12, gy0 = by0 + 296;
        for (var bi = 0; bi < 4; bi++) {
          var bxx = gx0 + (bi % 2) * (bw + 12), byy = gy0 + Math.floor(bi / 2) * (bh + 6);
          st.btns.push({ act: labels[bi][0], x: bxx, y: byy, w: bw, h: bh });
          var dis = b.turn !== 'player' || b.pending || b.turn === 'done';
          ctx.fillStyle = dis ? 'rgba(255,255,255,.06)' : 'rgba(34,211,238,.16)'; rpgRound(bxx, byy, bw, bh, 10); ctx.fill();
          ctx.strokeStyle = dis ? 'rgba(148,163,184,.3)' : 'rgba(34,211,238,.55)'; ctx.lineWidth = 1.5; ctx.stroke();
          ctx.fillStyle = dis ? '#94a3b8' : '#e8f1ff'; ctx.font = '700 12px -apple-system,sans-serif'; ctx.textAlign = 'center';
          ctx.fillText(labels[bi][1], bxx + bw / 2, byy + bh / 2 + 1);
        }
      }
    }

    /* ===== SIDESCROLLER ACTION ===== */
    function scStat() { return { engine: 'sidescroller', progress: st.progress || 0, enemiesLeft: st.enemies ? st.enemies.filter(function (e) { return e.alive; }).length : 0, onGround: st.p ? st.p.onGround : false }; }
    function initSidescroller() {
      var groundY = H - 54;
      st.groundY = groundY; st.el = 0; st.camX = 0; st.levelW = 2640; st.flagX = 2500; st.progress = 0; st.phase = 'play';
      st.platforms = []; st.coins = []; st.enemies = []; st.projectiles = []; st.stars = [];
      var segs = [[0, 420], [520, 940], [1040, 1520], [1620, 2180], [2280, 2640]];
      segs.forEach(function (s) { st.platforms.push({ x: s[0], y: groundY, w: s[1] - s[0], h: H - groundY + 20, ground: true }); });
      var plats = [[250, groundY - 96, 110], [620, groundY - 108, 130], [860, groundY - 190, 100], [1180, groundY - 100, 120], [1380, groundY - 196, 110], [1720, groundY - 104, 130], [1980, groundY - 190, 100], [2340, groundY - 110, 110]];
      plats.forEach(function (a) { st.platforms.push({ x: a[0], y: a[1], w: a[2], h: 14, ground: false }); });
      for (var i = 0; i < 28; i++) {
        var cx = 140 + i * 88 + (i % 3) * 20;
        var baseY = groundY - 44 - (i % 4 === 0 ? 70 : 0) - (i % 5 === 0 ? 90 : 0);
        st.coins.push({ x: cx, y: clamp(baseY, 70, groundY - 28), r: 8, got: false });
      }
      var edef = [[300, 300, 410], [700, 540, 920], [1280, 1060, 1500], [1800, 1640, 2140], [2420, 2300, 2620]];
      edef.forEach(function (e, k) { st.enemies.push({ x: e[0], y: groundY, minX: e[1], maxX: e[2], dir: k % 2 ? -1 : 1, w: 24, h: 24, hp: spec.difficulty >= 3 ? 2 : 1, alive: true, anim: Math.random() * 6 }); });
      st.enemies.push({ x: 660, y: groundY - 108, minX: 630, maxX: 730, dir: 1, w: 22, h: 22, hp: 1, alive: true, anim: 0 });
      st.p = { x: 60, y: groundY, w: 22, h: 30, vx: 0, vy: 0, onGround: true, face: 1, inv: 0, atkCd: 0, slash: 0, safeX: 60, safeY: groundY };
      for (var s2 = 0; s2 < 30; s2++) st.stars.push({ x: rnd(0, W), y: rnd(0, H * 0.75), r: rnd(0.6, 1.7), a: rnd(0.2, 0.75) });
      st.safeT = 0;
      if (opts.onStats) opts.onStats(scStat());
    }
    function scAttack() {
      var p = st.p; if (p.atkCd > 0 || over) return;
      p.atkCd = 0.34; p.slash = 0.18; sfx('laser');
      st.projectiles.push({ x: p.x + p.face * 18, y: p.y - 16, vx: p.face * 330, life: 1.3, face: p.face });
      for (var i = 0; i < st.enemies.length; i++) {
        var en = st.enemies[i]; if (!en.alive) continue;
        var dx = (en.x - p.x) * p.face;
        if (dx > -6 && dx < 46 && Math.abs((en.y - en.h / 2) - (p.y - 16)) < 36) {
          en.hp--; sfx('hit'); burst(en.x, en.y - en.h / 2, th.b, 12); addScore(15);
          if (en.hp <= 0) { en.alive = false; addScore(25); if (opts.onCoin) opts.onCoin(1); sfx('coin'); }
        }
      }
    }
    function scHurt(pit) {
      var p = st.p; if (p.inv > 0 || over) return;
      p.inv = 1.3; sfx('hit'); setLives(lives - 1);
      if (lives <= 0) { st.phase = 'over'; endGame(); return; }
      if (pit) { p.x = p.safeX; p.y = p.safeY - 20; p.vy = 0; } else { p.vy = -330; p.x -= p.face * 24; }
    }
    function updateSidescroller(dt) {
      st.el += dt; var p = st.p; addScore(dt * 6 * speedK);
      var spd = 200 * speedK, dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      if (dir) { p.face = dir; p.vx = dir * spd; } else p.vx = 0;
      if (jumpQueued) { jumpQueued = false; if (p.onGround && !over) { p.vy = -560; p.onGround = false; sfx('jump'); if (opts.haptic) opts.haptic(8); } }
      if (attackQueued) { attackQueued = false; scAttack(); }
      if (p.atkCd > 0) p.atkCd -= dt; if (p.slash > 0) p.slash -= dt; if (p.inv > 0) p.inv -= dt;
      p.vy += 1500 * dt; p.x = clamp(p.x + p.vx * dt, 12, st.levelW - 12); p.y += p.vy * dt;
      var prevY = st.p.onGround ? p.y : p.y - p.vy * dt; p.onGround = false;
      if (p.vy >= 0) {
        for (var i = 0; i < st.platforms.length; i++) {
          var pl = st.platforms[i];
          if (p.x + p.w / 2 > pl.x && p.x - p.w / 2 < pl.x + pl.w && prevY <= pl.y + 2 && p.y >= pl.y) {
            p.y = pl.y; p.vy = 0; p.onGround = true;
            if (pl.ground) { p.safeX = p.x; p.safeY = p.y; }
            break;
          }
        }
      }
      if (p.y > H + 40) scHurt(true);
      if (over) return;
      var camT = clamp(p.x - W * 0.36, 0, st.levelW - W);
      st.camX += (camT - st.camX) * Math.min(1, dt * 6);
      for (var e = 0; e < st.enemies.length; e++) {
        var en = st.enemies[e]; if (!en.alive) continue;
        en.anim += dt * 5; en.x += en.dir * 46 * dt * speedK;
        if (en.x < en.minX) { en.x = en.minX; en.dir = 1; } if (en.x > en.maxX) { en.x = en.maxX; en.dir = -1; }
        if (p.inv <= 0 && Math.abs(p.x - en.x) < (p.w + en.w) / 2 - 4 && p.y > en.y - en.h - 2 && p.y - p.h < en.y) { scHurt(false); if (over) return; }
      }
      for (var k = st.projectiles.length - 1; k >= 0; k--) {
        var pr = st.projectiles[k]; pr.x += pr.vx * dt; pr.life -= dt;
        if (pr.life <= 0) continue;
        for (var m = 0; m < st.enemies.length; m++) {
          var em = st.enemies[m]; if (!em.alive) continue;
          if (Math.abs(pr.x - em.x) < 18 && pr.y > em.y - em.h - 8 && pr.y < em.y + 8) {
            em.hp--; pr.life = 0; burst(em.x, em.y - em.h / 2, th.b, 10); sfx('hit'); addScore(15);
            if (em.hp <= 0) { em.alive = false; addScore(25); if (opts.onCoin) opts.onCoin(1); sfx('coin'); }
            break;
          }
        }
      }
      st.projectiles = st.projectiles.filter(function (x) { return x.life > 0; });
      for (var c = 0; c < st.coins.length; c++) {
        var cn = st.coins[c]; if (cn.got) continue;
        if (Math.abs(cn.x - p.x) < 22 && Math.abs(cn.y - (p.y - 16)) < 26) { cn.got = true; addScore(10); sfx('coin'); burst(cn.x, cn.y, th.c, 6); }
      }
      if (p.x >= st.flagX && p.onGround && Math.abs(p.y - st.groundY) < 4) {
        st.progress = 100; if (opts.onClear) opts.onClear({ score: Math.floor(score), level: 1 }); sfx('clear'); st.phase = 'clear'; endGame({ cleared: true }); return;
      }
      st.progress = Math.round(clamp(p.x / st.flagX, 0, 1) * 100);
      if (opts.onStats && Math.floor(st.el * 8) !== Math.floor((st.el - dt) * 8)) opts.onStats(scStat());
    }
    function drawSidescroller() {
      var p = st.p, g = st.groundY, cam = st.camX;
      /* stars */
      for (var i = 0; i < st.stars.length; i++) {
        var s = st.stars[i], sx = (s.x - cam * 0.2) % W; if (sx < 0) sx += W;
        ctx.globalAlpha = s.a; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(sx, s.y, s.r, 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1;
      /* parallax skyline */
      ctx.save(); ctx.translate(-(cam * 0.35) % 360, 0);
      for (var b = -1; b < 5; b++) {
        var bx = b * 90, bh = ((b + 4) % 3 + 2) * 26 + 60;
        ctx.fillStyle = 'rgba(34,211,238,.08)'; ctx.fillRect(bx, g - bh, 70, bh);
        ctx.fillStyle = 'rgba(251,191,36,.25)'; for (var wy = 0; wy < 4; wy++) for (var wx = 0; wx < 3; wx++) if ((b + wy + wx) % 3 === 0) ctx.fillRect(bx + 10 + wx * 18, g - bh + 10 + wy * 18, 7, 7);
      }
      ctx.restore();
      ctx.save(); ctx.translate(-cam, 0);
      /* platforms */
      for (var k = 0; k < st.platforms.length; k++) {
        var pl = st.platforms[k];
        if (pl.ground) {
          ctx.fillStyle = 'rgba(34,211,238,.14)'; ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
          ctx.fillStyle = th.a; ctx.shadowColor = th.a; ctx.shadowBlur = fx ? 8 : 0; ctx.fillRect(pl.x, pl.y, pl.w, 3); ctx.shadowBlur = 0;
          ctx.fillStyle = 'rgba(255,255,255,.05)'; for (var rx = pl.x + 8; rx < pl.x + pl.w - 8; rx += 26) ctx.fillRect(rx, pl.y + 10, 12, 2);
        } else {
          ctx.fillStyle = th.b; ctx.shadowColor = th.b; ctx.shadowBlur = fx ? 8 : 0; rpgRound(pl.x, pl.y, pl.w, pl.h, 6); ctx.fill(); ctx.shadowBlur = 0;
          ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(pl.x + 4, pl.y + 2, pl.w - 8, 1.5);
        }
      }
      /* coins */
      for (var c = 0; c < st.coins.length; c++) { var cn = st.coins[c]; if (cn.got) continue; drawCoin(cn.x, cn.y + Math.sin(st.el * 4 + c) * 2, cn.r, th.c); }
      /* flag */
      if (st.flagX) {
        var fy = g;
        ctx.strokeStyle = th.c; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(st.flagX, fy); ctx.lineTo(st.flagX, fy - 86); ctx.stroke();
        ctx.fillStyle = th.b; ctx.shadowColor = th.b; ctx.shadowBlur = fx ? 10 : 0;
        ctx.beginPath(); ctx.moveTo(st.flagX, fy - 86); ctx.lineTo(st.flagX + 36, fy - 74); ctx.lineTo(st.flagX, fy - 60); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
        ctx.fillStyle = '#fff'; ctx.font = '700 13px ui-monospace,Menlo,monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('★', st.flagX + 14, fy - 73);
        ctx.fillStyle = th.c; ctx.globalAlpha = 0.28 + 0.15 * Math.sin(st.el * 4); ctx.fillRect(st.flagX - 3, fy - 90, 6, 90); ctx.globalAlpha = 1;
      }
      /* enemies */
      for (var e = 0; e < st.enemies.length; e++) {
        var en = st.enemies[e]; if (!en.alive) continue;
        var bobE = Math.sin(en.anim) * 1.5, ex = en.x, ey = en.y;
        ctx.save(); ctx.translate(ex, ey - en.h / 2 + bobE);
        ctx.fillStyle = th.b; ctx.shadowColor = th.b; ctx.shadowBlur = fx ? 10 : 0;
        rpgRound(-en.w / 2, -en.h / 2, en.w, en.h, 7); ctx.fill(); ctx.shadowBlur = 0;
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-5, -4, 3.4, 0, 6.283); ctx.arc(5, -4, 3.4, 0, 6.283); ctx.fill();
        ctx.fillStyle = '#0b0f1e'; ctx.beginPath(); ctx.arc(-5 + en.dir * 1.2, -4, 1.6, 0, 6.283); ctx.arc(5 + en.dir * 1.2, -4, 1.6, 0, 6.283); ctx.fill();
        if (en.hp > 1) { ctx.fillStyle = th.c; ctx.fillRect(-en.w / 2, -en.h / 2 - 8, en.w, 3); }
        ctx.restore();
      }
      /* projectiles */
      for (var pr = 0; pr < st.projectiles.length; pr++) {
        var q = st.projectiles[pr]; ctx.save(); ctx.fillStyle = th.c; ctx.shadowColor = th.c; ctx.shadowBlur = fx ? 14 : 0;
        ctx.beginPath(); ctx.arc(q.x, q.y, 7, 0, 6.283); ctx.fill(); ctx.fillStyle = '#fff7cc'; ctx.beginPath(); ctx.arc(q.x, q.y, 3, 0, 6.283); ctx.fill();
        ctx.restore();
      }
      /* player */
      var blink = p.inv > 0 && Math.floor(p.inv * 14) % 2 === 0;
      if (!blink) {
        ctx.save(); ctx.translate(p.x, p.y - p.h / 2);
        ctx.fillStyle = th.a; ctx.shadowColor = th.a; ctx.shadowBlur = fx ? 12 : 0;
        rpgRound(-p.w / 2, -p.h / 2, p.w, p.h, 8); ctx.fill(); ctx.shadowBlur = 0;
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(-p.w / 2 + 2, -p.h / 2 + 5, p.w - 4, 5);
        ctx.fillStyle = '#0b0f1e'; ctx.fillRect(-6 + p.face * 3, -p.h / 2 + 6, 3, 3); ctx.fillRect(2 + p.face * 3, -p.h / 2 + 6, 3, 3);
        if (p.slash > 0) {
          ctx.strokeStyle = th.c; ctx.lineWidth = 4; ctx.shadowColor = th.c; ctx.shadowBlur = 12; ctx.beginPath();
          ctx.arc(p.face * 14, -4, 26, p.face > 0 ? -0.9 : Math.PI - 0.9, p.face > 0 ? 0.9 : Math.PI + 0.9); ctx.stroke();
        }
        ctx.restore();
      }
      ctx.restore();
      /* progress bar */
      var bw = W - 32, bx = 16, byy = 10;
      ctx.fillStyle = 'rgba(5,8,20,.7)'; rpgRound(bx, byy, bw, 12, 6); ctx.fill();
      ctx.fillStyle = th.a; rpgRound(bx, byy, Math.max(4, bw * clamp(p.x / st.flagX, 0, 1)), 12, 6); ctx.fill();
      ctx.fillStyle = '#e8f1ff'; ctx.font = '700 10px ui-monospace,Menlo,monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🏁 ' + st.progress + '%', W / 2, byy + 6);
    }

    function initAll() {
      if (engine === 'dodge') initDodge();
      else if (engine === 'catcher') initCatcher();
      else if (engine === 'breakout') initBreakout(1);
      else if (engine === 'jumper') initJumper();
      else if (engine === 'snake') initSnake();
      else if (engine === 'shooter') initShooter();
      else if (engine === 'rpg') initRpg();
      else initSidescroller();
      level = 1;
    }
    function update(dt) {
      if (engine === 'dodge') updateDodge(dt);
      else if (engine === 'catcher') updateCatcher(dt);
      else if (engine === 'breakout') updateBreakout(dt);
      else if (engine === 'jumper') updateJumper(dt);
      else if (engine === 'snake') updateSnake(dt);
      else if (engine === 'shooter') updateShooter(dt);
      else if (engine === 'rpg') updateRpg(dt);
      else updateSidescroller(dt);
      for (var i = 0; i < parts.length; i++) { var p = parts[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 200 * dt; p.life -= dt; }
      parts = parts.filter(function (p) { return p.life > 0; });
    }
    function draw() {
      var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, th.bg2); g.addColorStop(1, th.bg);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      if (engine === 'dodge') drawDodge();
      else if (engine === 'catcher') drawCatcher();
      else if (engine === 'breakout') drawBreakout();
      else if (engine === 'jumper') drawJumper();
      else if (engine === 'snake') drawSnake();
      else if (engine === 'shooter') drawShooter();
      else if (engine === 'rpg') drawRpg();
      else drawSidescroller();
      for (var i = 0; i < parts.length; i++) { var p = parts[i]; ctx.globalAlpha = Math.max(0, p.life * 2); ctx.fillStyle = p.col; ctx.fillRect(p.x - 2, p.y - 2, 4, 4); }
      ctx.globalAlpha = 1;
    }
    function frame(ts) {
      if (!running) return;
      if (!last) last = ts;
      var dt = (ts - last) / 1000; last = ts;
      if (dt > 0.05) dt = 0.05; if (dt < 0) dt = 0;
      t += dt;
      if (!over) update(dt);
      draw();
      if (running) raf = requestAnimationFrame(frame);
    }
    function start() { if (running) return; running = true; last = 0; raf = requestAnimationFrame(frame); }
    function stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }
    function endGame(extra) {
      if (over) return;
      over = true;
      var res = { score: Math.floor(score), coins: coinCount, level: st.lv || st.wave || (st.player ? st.player.lv : 1) };
      if (extra) for (var k in extra) if (Object.prototype.hasOwnProperty.call(extra, k)) res[k] = extra[k];
      if (opts.onOver) opts.onOver(res);
    }
    function setKey(action, down) {
      if (over) return;
      if (engine === 'rpg') {
        if (action === 'left' || action === 'right' || action === 'up' || action === 'down') { keys[action] = !!down; return; }
        if (!down) return;
        var act = (action === 'a' || action === 'jump') ? 'attack' : action === 'b' ? 'defend' : action;
        if (st.phase === 'battle') rpgBattleAct(act);
        return;
      }
      if (engine === 'sidescroller') {
        if (action === 'left' || action === 'right') { keys[action] = !!down; return; }
        if (!down) return;
        if (action === 'jump' || action === 'up' || action === 'a') jumpQueued = true;
        else if (action === 'attack' || action === 'b') attackQueued = true;
        return;
      }
      if (down) {
        if (action === 'jump') { jumpQueued = true; if (keys.jump === true) return; }
        if (action === 'left' || action === 'right' || action === 'up' || action === 'down' || action === 'jump') keys[action] = true;
        if (engine === 'snake') { if (action === 'left') setDir(-1, 0); else if (action === 'right') setDir(1, 0); else if (action === 'up') setDir(0, -1); else if (action === 'down') setDir(0, 1); }
      } else if (action === 'left' || action === 'right' || action === 'up' || action === 'down' || action === 'jump') keys[action] = false;
    }
    function setPointer(x, y, phase) {
      if (over) return;
      if (engine === 'rpg') {
        if (phase !== 'down') return;
        if (st.phase === 'battle' && st.battle) {
          for (var i = 0; i < st.btns.length; i++) { var b = st.btns[i]; if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { rpgBattleAct(b.act); return; } }
          return;
        }
        if (st.phase === 'map' && st.player && !st.player.moving) {
          var gx = Math.floor((x - st.ox) / st.tile), gy = Math.floor((y - st.oy) / st.tile);
          var dxp = gx - st.player.tx, dyp = gy - st.player.ty;
          if (Math.abs(dxp) + Math.abs(dyp) === 1) { if (dxp === -1) rpgStartMove('left'); else if (dxp === 1) rpgStartMove('right'); else if (dyp === -1) rpgStartMove('up'); else rpgStartMove('down'); }
        }
        return;
      }
      if (engine === 'sidescroller') {
        if (phase === 'down') jumpQueued = true;
        return;
      }
      if (phase === 'down') {
        pointer = { x: x };
        if (engine === 'jumper') jumpQueued = true;
        if (engine === 'snake') st.swipe = { x: x, y: y };
      } else if (phase === 'move') {
        if (pointer) pointer.x = x;
        if (engine === 'snake' && st.swipe) {
          var dx = x - st.swipe.x, dy = y - st.swipe.y;
          if (Math.hypot(dx, dy) > 22) { if (Math.abs(dx) > Math.abs(dy)) setDir(dx > 0 ? 1 : -1, 0); else setDir(0, dy > 0 ? 1 : -1); st.swipe = null; }
        }
      } else { pointer = null; }
    }

    initAll();
    if (opts.onLives) opts.onLives(maxLives);
    if (opts.onScore) opts.onScore(0);

    return {
      spec: spec, engine: engine, W: W, H: H, start: start, stop: stop, setKey: setKey, setPointer: setPointer, endGame: endGame,
      isOver: function () { return over; },
      debug: function () {
        var base = {
          engine: engine, score: Math.floor(score), coins: coinCount, lives: lives, over: over, level: st.lv || st.wave || (st.player ? st.player.lv : 1),
          px: st.player ? st.player.x : st.p ? st.p.x : (st.paddle ? st.paddle.x : null),
          enemies: st.enemies ? st.enemies.length : null, bricks: st.bricks ? st.bricks.length : null, snakeLen: st.snake ? st.snake.length : null
        };
        if (engine === 'rpg' && st.player) {
          base.phase = st.phase; base.hp = st.player.hp; base.maxHp = st.player.maxHp; base.mp = st.player.mp; base.maxMp = st.player.maxMp;
          base.lv = st.player.lv; base.exp = st.player.exp; base.gold = st.player.gold; base.ptx = st.player.tx; base.pty = st.player.ty;
          base.monstersLeft = rpgMonstersLeft(); base.monsters = st.monsters.filter(function (m) { return m.alive; }).map(function (m) { return { type: m.type, tx: m.tx, ty: m.ty, hp: m.hp, maxHp: m.maxHp }; });
          base.grid = st.grid.map(function (r) { return r.join(''); }); base.chests = st.chests.map(function (c) { return { x: c.x, y: c.y, open: c.open }; }); base.exit = st.exit;
          if (st.battle) base.battle = { monster: st.battle.m.type, monsterHp: st.battle.m.hp, monsterMaxHp: st.battle.m.maxHp, turn: st.battle.turn, pending: st.battle.pending, defending: st.battle.defending, log: st.battle.log };
        }
        if (engine === 'sidescroller' && st.p) {
          base.py = st.p.y; base.vy = st.p.vy; base.onGround = st.p.onGround; base.face = st.p.face; base.camX = st.camX;
          base.progress = st.progress; base.projectiles = st.projectiles.length; base.enemiesAlive = st.enemies.filter(function (e) { return e.alive; }).length;
          base.flagX = st.flagX; base.slash = st.p.slash;
        }
        return base;
      },
      grantScore: function (n) { addScore(n); },
      forceOver: function () { endGame(); }
    };
  }

  window.AIBIT_GAMES = {
    THEMES: THEMES, ENGINES: ENGINES, PATTERNS: PATTERNS, EMOJI: EMOJI, GENRE_OF: GENRE_OF,
    sanitizeGameSpec: sanitizeGameSpec, parsePrompt: parsePrompt, createGame: createGame
  };
})();
