/* AIBIT BYO-ROM emulator demo cartridges (100% original homebrew, pixel canvas 160x144)
   No ROM distribution / streaming: only local metadata + original demo carts run in this sandbox. */
(function () {
  'use strict';
  var CARTS = {
    bytebrick: {
      id: 'bytebrick', console: 'GB', nameKey: 'emu.demo1.name', descKey: 'emu.demo1.desc',
      palette: { bg: '#0b1a14', bg2: '#123026', a: '#34d399', b: '#f43f5e', c: '#fbbf24', ink: '#e6fff5' }
    },
    starhopper: {
      id: 'starhopper', console: 'GB', nameKey: 'emu.demo2.name', descKey: 'emu.demo2.desc',
      palette: { bg: '#140a1e', bg2: '#2a123f', a: '#fbbf24', b: '#f43f5e', c: '#22d3ee', ink: '#fff7dc' }
    }
  };
  var CHEAT_SAMPLES = [
    { id: 'coin2', name: 'COIN x2', code: 'AIB-2XCOIN', effect: 'coin2' },
    { id: 'shield', name: 'SHIELD ON', code: 'AIB-SHIELD', effect: 'shield' },
    { id: 'slow', name: 'SLOW BALL', code: 'AIB-SLOWBL', effect: 'slow' }
  ];
  function cheatFlags(list) {
    var f = { coin2: false, shield: false, slow: false, active: 0 };
    for (var i = 0; i < (list || []).length; i++) {
      var c = list[i]; if (!c || !c.on) continue;
      f.active++;
      var s = ((c.name || '') + ' ' + (c.code || '')).toUpperCase();
      if (/COIN|X2|2X|DOUBLE/.test(s)) f.coin2 = true;
      if (/SHIELD|INVINC/.test(s)) f.shield = true;
      if (/SLOW/.test(s)) f.slow = true;
    }
    return f;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function createEmu(canvas, cartId, opts) {
    opts = opts || {};
    var cart = CARTS[cartId] || CARTS.bytebrick;
    var pal = cart.palette;
    var ctx = canvas.getContext('2d');
    var W = 160, H = 144;
    canvas.width = W; canvas.height = H;
    ctx.imageSmoothingEnabled = false;

    var running = false, raf = 0, last = 0, acc = 0;
    var speed = opts.speed || 1, paused = false;
    var flags = cheatFlags(opts.cheats || []);
    var keys = { left: false, right: false, jump: false };
    var jumpQueued = false;
    var history = []; // rewind snapshots
    var histT = 0;
    var s = {}; // cart state
    var over = false;

    function rnd(a, b) { return a + Math.random() * (b - a); }
    function flag(k) { return !!flags[k]; }
    function px(x, y, w, h, col) { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }

    /* ---------- cart 1: BYTE BRICK (breakout) ---------- */
    function initByteBrick() {
      s = { cart: 'bytebrick', score: 0, coins: 0, lives: 3, level: 1, paddleX: 80, ball: { x: 80, y: 120, vx: 0, vy: 0, stuck: true }, bricks: [], launchT: 0.6, el: 0 };
      buildBricks(); resetBall();
    }
    function buildBricks() {
      s.bricks = [];
      var rows = 4, cols = 7, bw = 18, bh = 6, left = 8, top = 14, pad = 2;
      for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) s.bricks.push({ x: left + c * (bw + pad), y: top + r * (bh + pad), w: bw, h: bh, hp: (r + c) % 5 === 0 ? 2 : 1 });
    }
    function resetBall() {
      var spd = 78 + (s.level - 1) * 8;
      s.ball = { x: s.paddleX, y: 126, vx: spd * rnd(-0.5, 0.5), vy: -spd, stuck: true };
      s.launchT = 0.7;
    }
    function updateByteBrick(dt) {
      var k = (flag('slow') ? 0.6 : 1) * dt;
      s.el += dt; s.paddleX = clamp(s.paddleX + ((keys.right ? 1 : 0) - (keys.left ? 1 : 0)) * 95 * k, 16, W - 16);
      var b = s.ball;
      if (b.stuck) {
        b.x = s.paddleX; b.y = 126; s.launchT -= dt;
        if (s.launchT <= 0 || jumpQueued) b.stuck = false;
        jumpQueued = false; return;
      }
      jumpQueued = false;
      b.x += b.vx * k; b.y += b.vy * k;
      if (b.x < 4) { b.x = 4; b.vx = Math.abs(b.vx); }
      if (b.x > W - 4) { b.x = W - 4; b.vx = -Math.abs(b.vx); }
      if (b.y < 4) { b.y = 4; b.vy = Math.abs(b.vy); }
      if (b.vy > 0 && b.y >= 130 && b.y <= 140 && Math.abs(b.x - s.paddleX) < 18) {
        var off = clamp((b.x - s.paddleX) / 15, -1, 1), spd = Math.max(70, Math.hypot(b.vx, b.vy)), ang = off * 1.0;
        b.vx = Math.sin(ang) * spd; b.vy = -Math.cos(ang) * spd; b.y = 128;
      }
      if (b.y > H + 4) {
        if (flag('shield')) { b.y = 138; b.vy = -Math.abs(b.vy); }
        else { s.lives--; if (s.lives <= 0) { gameOver(); return; } resetBall(); return; }
      }
      for (var i = 0; i < s.bricks.length; i++) {
        var r = s.bricks[i];
        if (b.x + 3 > r.x && b.x - 3 < r.x + r.w && b.y + 3 > r.y && b.y - 3 < r.y + r.h) {
          var ox = Math.min(b.x + 3 - r.x, r.x + r.w - (b.x - 3)), oy = Math.min(b.y + 3 - r.y, r.y + r.h - (b.y - 3));
          if (ox < oy) b.vx = -b.vx; else b.vy = -b.vy;
          r.hp--; if (r.hp <= 0) { s.bricks.splice(i, 1); gain(10, 1); } 
          if (s.bricks.length === 0) { s.level++; buildBricks(); resetBall(); }
          break;
        }
      }
    }
    function drawByteBrick() {
      px(0, 0, W, H, pal.bg);
      px(0, 0, W, 2, pal.bg2); px(0, H - 2, W, 2, pal.bg2);
      var cols = [pal.a, pal.b, pal.c, pal.a];
      for (var i = 0; i < s.bricks.length; i++) { var r = s.bricks[i]; px(r.x, r.y, r.w, r.h, cols[(i + r.y) % cols.length]); if (r.hp > 1) px(r.x + 6, r.y + 2, 6, 2, pal.ink); }
      px(s.paddleX - 16, 131, 32, 4, pal.a); px(s.paddleX - 16, 131, 32, 1, pal.ink);
      var b = s.ball; px(b.x - 2, b.y - 2, 4, 4, pal.ink); px(b.x - 2, b.y - 2, 2, 2, pal.c);
      if (flag('shield')) { px(0, 141, W, 2, pal.c); }
    }

    /* ---------- cart 2: STAR HOPPER (jumper) ---------- */
    function initStarHopper() {
      s = { cart: 'starhopper', score: 0, coins: 0, lives: 3, level: 1, px: 28, py: 118, vy: 0, onG: true, obs: [], coinsArr: [], spawnT: 0.8, coinT: 0.4, el: 0, inv: 0 };
      keys.left = false; keys.right = false;
    }
    function updateStarHopper(dt) {
      var k = (flag('slow') ? 0.6 : 1);
      s.el += dt; if (s.inv > 0) s.inv -= dt;
      if (jumpQueued && s.onG) { s.vy = -178; s.onG = false; }
      jumpQueued = false;
      var d = dt * k;
      s.vy += 520 * d; s.py += s.vy * d;
      if (s.py >= 118) { s.py = 118; s.vy = 0; s.onG = true; }
      var scroll = (54 + s.level * 4) * d;
      s.spawnT -= d;
      if (s.spawnT <= 0) {
        s.spawnT = rnd(0.8, 1.25);
        var w = rnd(8, 13), h = rnd(10, 18);
        s.obs.push({ x: W + w, w: w, h: h });
        if (Math.random() < 0.75) s.coinsArr.push({ x: W + w + 28 + rnd(0, 22), y: 118 - rnd(34, 56) });
      }
      for (var i = 0; i < s.obs.length; i++) s.obs[i].x -= scroll;
      for (var c = 0; c < s.coinsArr.length; c++) s.coinsArr[c].x -= scroll;
      s.obs = s.obs.filter(function (o) { return o.x + o.w > -6; });
      s.coinsArr = s.coinsArr.filter(function (cn) { return cn.x > -8; });
      for (var q = 0; q < s.coinsArr.length; q++) {
        var cn = s.coinsArr[q];
        if (Math.abs(cn.x - s.px) < 9 && Math.abs(cn.y - (s.py - 8)) < 10) { s.coinsArr.splice(q, 1); gain(10, 1); q--; }
      }
      for (var j = 0; j < s.obs.length; j++) {
        var o = s.obs[j];
        if (s.px + 5 > o.x && s.px - 5 < o.x + o.w && s.py > 118 - o.h + 2 && s.py - 12 < 118) {
          if (!flag('shield') && s.inv <= 0) { s.lives--; s.inv = 1.1; if (s.lives <= 0) { gameOver(); return; } }
        }
      }
    }
    function drawStarHopper() {
      px(0, 0, W, H, pal.bg);
      for (var i = 0; i < 14; i++) px((i * 37 + 11) % W, (i * 29 + 7) % 110, 1, 1, pal.bg2);
      px(0, 118, W, H - 118, pal.bg2); px(0, 118, W, 2, pal.a);
      for (var k = 0; k < s.obs.length; k++) { var o = s.obs[k]; px(o.x, 118 - o.h, o.w, o.h, pal.b); px(o.x, 118 - o.h, o.w, 2, pal.ink); }
      for (var c = 0; c < s.coinsArr.length; c++) { var cn = s.coinsArr[c]; px(cn.x - 3, cn.y - 3, 6, 6, pal.c); px(cn.x - 1, cn.y - 1, 2, 2, pal.bg); }
      var blink = s.inv > 0 && Math.floor(s.inv * 12) % 2 === 0;
      if (!blink) { px(s.px - 5, s.py - 12, 10, 12, pal.a); px(s.px - 4, s.py - 15, 3, 4, pal.ink); px(s.px + 1, s.py - 15, 3, 4, pal.ink); px(s.px - 6, s.py - 11, 2, 4, pal.a); px(s.px + 4, s.py - 11, 2, 4, pal.a); }
      if (flag('shield')) { px(s.px - 8, s.py - 17, 16, 1, pal.c); px(s.px - 8, s.py + 1, 16, 1, pal.c); px(s.px - 9, s.py - 16, 1, 16, pal.c); px(s.px + 8, s.py - 16, 1, 16, pal.c); }
    }

    function gain(pts, coins) {
      var m = flag('coin2') ? 2 : 1;
      s.score += pts * m; s.coins += coins * m;
      if (opts.onStats) opts.onStats(stats());
    }
    function gameOver() { over = true; if (opts.onOver) opts.onOver(stats()); }
    function stats() { return { cart: cart.id, score: s.score || 0, coins: s.coins || 0, lives: s.lives || 0, level: s.level || 1, over: over, cheats: flags }; }
    function step(dt) {
      if (over) return;
      if (cart.id === 'bytebrick') updateByteBrick(dt); else updateStarHopper(dt);
    }
    function draw() {
      ctx.save(); ctx.clearRect(0, 0, W, H);
      if (cart.id === 'bytebrick') drawByteBrick(); else drawStarHopper();
      ctx.restore();
    }
    function snapshot() { return JSON.stringify(s); }
    function restore(str) { try { var o = JSON.parse(str); if (o && o.cart === cart.id) { s = o; over = !isFinite(s.score) ? true : false; over = false; } } catch (e) { } }

    function frame(ts) {
      if (!running) return;
      if (!last) last = ts;
      var rdt = (ts - last) / 1000; last = ts; if (rdt > 0.05) rdt = 0.05; if (rdt < 0) rdt = 0;
      if (!paused && !over) {
        var total = rdt * speed;
        var steps = Math.min(24, Math.max(1, Math.ceil(total / 0.016)));
        for (var i = 0; i < steps && !over; i++) step(total / steps);
        if (opts.onStats && Math.floor(ts / 250) !== Math.floor((ts - rdt * 1000) / 250)) opts.onStats(stats());
        histT += rdt;
        if (histT >= 0.08) { histT = 0; history.push(snapshot()); if (history.length > 100) history.shift(); }
      }
      draw();
      if (running) raf = requestAnimationFrame(frame);
    }
    function start() { if (running) return; running = true; last = 0; raf = requestAnimationFrame(frame); }
    function stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }

    if (cart.id === 'bytebrick') initByteBrick(); else initStarHopper();

    return {
      cartId: cart.id, stats: stats,
      start: start, stop: stop,
      setPaused: function (p) { paused = !!p; },
      setSpeed: function (x) { speed = Number(x) || 1; },
      setCheats: function (list) { flags = cheatFlags(list); },
      setKey: function (action, down) {
        if (over) return;
        var isFace = (action === 'a' || action === 'b' || action === 'x' || action === 'y' || action === 'z' || action === 'c' ||
          action === 'tri' || action === 'cir' || action === 'cro' || action === 'sq' ||
          action === 'c-up' || action === 'c-down' || action === 'c-left' || action === 'c-right');
        if (down && (action === 'jump' || isFace)) jumpQueued = true;
        if (action === 'left' || action === 'right' || action === 'jump' || isFace) keys[action === 'jump' || isFace ? 'jump' : action] = !!down;
        if (down && action === 'up') jumpQueued = true;
      },
      exportState: function () { return snapshot(); },
      importState: function (str) { restore(str); if (opts.onStats) opts.onStats(stats()); },
      rewind: function (back) {
        if (!history.length) return false;
        var idx = Math.max(0, history.length - 1 - (back || 5));
        restore(history[idx]); history = history.slice(0, idx + 1);
        if (opts.onStats) opts.onStats(stats());
        return true;
      },
      debug: function () { return { cart: cart.id, speed: speed, paused: paused, flags: flags, over: over, stats: stats(), history: history.length }; },
      forceOver: function () { over = true; if (opts.onOver) opts.onOver(stats()); },
      addStats: function (pts) { gain(pts || 0, 0); }
    };
  }

  window.AIBIT_EMU = { CARTS: CARTS, CHEAT_SAMPLES: CHEAT_SAMPLES, createEmu: createEmu, cheatFlags: cheatFlags };
})();
