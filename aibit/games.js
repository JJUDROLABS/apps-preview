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
  var GENRE_OF = { shooter: 'shoot', dodge: 'shoot', jumper: 'jump', breakout: 'brick', snake: 'survival', catcher: 'coin' };
  var ENGINES = ['dodge', 'breakout', 'jumper', 'snake', 'shooter', 'catcher'];
  var PATTERNS = {
    dodge: ['straight', 'wave', 'rain'], breakout: ['grid', 'checker', 'armor'], jumper: ['classic', 'flat', 'pit'],
    snake: ['classic'], shooter: ['drift', 'zigzag', 'classic'], catcher: ['classic', 'gust']
  };
  var EMOJI = { dodge: '🚀', breakout: '🧱', jumper: '🐸', snake: '🐍', shooter: '👾', catcher: '🪙' };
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
    var GENRES = ['shoot', 'jump', 'brick', 'survival', 'coin'];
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
  var DEFAULT_THEME = { dodge: 'space', shooter: 'space', jumper: 'pond', breakout: 'retro', snake: 'cyber', catcher: 'gold' };
  var DEFAULT_PATTERN = { dodge: 'straight', shooter: 'drift', jumper: 'classic', breakout: 'grid', snake: 'classic', catcher: 'classic' };

  function hasAny(text, arr) { for (var i = 0; i < arr.length; i++) if (text.indexOf(arr[i]) >= 0) return true; return false; }
  function parsePrompt(prompt, controls) {
    var raw = String(prompt || '').trim();
    var s = raw.toLowerCase();
    var engine = null;
    var order = ['snake', 'breakout', 'jumper', 'dodge', 'catcher', 'shooter'];
    for (var i = 0; i < order.length && !engine; i++) if (hasAny(s, KW[order[i]])) engine = order[i];
    if (!engine) engine = 'dodge';
    var theme = null, tk = Object.keys(THEME_KW);
    for (var j = 0; j < tk.length && !theme; j++) if (hasAny(s, THEME_KW[tk[j]])) theme = tk[j];
    if (!theme) theme = DEFAULT_THEME[engine];
    if (engine === 'shooter' && hasAny(s, ['사이버', 'cyber', 'サイバー', '赛博', 'ciber'])) theme = 'cyber';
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
    var pointer = null, jumpQueued = false, parts = [], st = {};
    var engine = spec.engine;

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

    function initAll() {
      if (engine === 'dodge') initDodge();
      else if (engine === 'catcher') initCatcher();
      else if (engine === 'breakout') initBreakout(1);
      else if (engine === 'jumper') initJumper();
      else if (engine === 'snake') initSnake();
      else initShooter();
      level = 1;
    }
    function update(dt) {
      if (engine === 'dodge') updateDodge(dt);
      else if (engine === 'catcher') updateCatcher(dt);
      else if (engine === 'breakout') updateBreakout(dt);
      else if (engine === 'jumper') updateJumper(dt);
      else if (engine === 'snake') updateSnake(dt);
      else updateShooter(dt);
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
      else drawShooter();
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
    function endGame() {
      if (over) return;
      over = true;
      if (opts.onOver) opts.onOver({ score: Math.floor(score), coins: coinCount, level: st.lv || st.wave || 1 });
    }
    function setKey(action, down) {
      if (over) return;
      if (down) {
        if (action === 'jump') { jumpQueued = true; if (keys.jump === true) return; }
        if (action === 'left' || action === 'right' || action === 'up' || action === 'down' || action === 'jump') keys[action] = true;
        if (engine === 'snake') { if (action === 'left') setDir(-1, 0); else if (action === 'right') setDir(1, 0); else if (action === 'up') setDir(0, -1); else if (action === 'down') setDir(0, 1); }
      } else if (action === 'left' || action === 'right' || action === 'up' || action === 'down' || action === 'jump') keys[action] = false;
    }
    function setPointer(x, y, phase) {
      if (over) return;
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
        return {
          engine: engine, score: Math.floor(score), coins: coinCount, lives: lives, over: over, level: st.lv || st.wave || 1,
          px: st.player ? st.player.x : st.p ? st.p.x : (st.paddle ? st.paddle.x : null),
          enemies: st.enemies ? st.enemies.length : null, bricks: st.bricks ? st.bricks.length : null, snakeLen: st.snake ? st.snake.length : null
        };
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
