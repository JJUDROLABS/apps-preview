/* AutoPost Studio — app engine (vanilla JS, no build step) */
(function () {
  "use strict";

  /* build-mode switch: config.js / ?mode=production 에서는 테스트 UI를 숨깁니다 */
  function isProdBuild() { return String(window.JJUDRO_BUILD_MODE || "").toLowerCase() === "production"; }

  var I18N = Object.assign({}, window.AP_I18N_A || {}, window.AP_I18N_B || {});
  var TPL = Object.assign({}, window.AP_TEMPLATES_A || {}, window.AP_TEMPLATES_B || {});
  var LANGS = ["ko", "en", "ja", "zh-CN", "zh-TW", "es", "de", "fr", "pt", "vi"];
  var NICHE_ICON = { food: "🍜", mystery: "🕯️", history: "🏛️", money: "📈", shop: "🛍️" };
  var USD = { starter: "$19", pro: "$39", agency: "$99" };
  var USD_YEAR = { starter: "$182", pro: "$374", agency: "$950" };
  var CHECKOUT_URL = ""; /* ← put your Lemon Squeezy checkout URL here after launch */
  var LIMIT_FREE = 3;

  var LS = { lang: "ap_lang", api: "ap_api_v1", cal: "ap_cal_v1", limit: "ap_limit_v1", pro: "ap_pro_v1" };

  var NEED_KW = {
    ko: "키워드를 한 줄 입력해 주세요.",
    en: "Add a one-line keyword first.",
    ja: "キーワードを一行入力してください。",
    "zh-CN": "请先输入一行关键词。",
    "zh-TW": "請先輸入一行關鍵字。",
    es: "Escribe primero una palabra clave.",
    de: "Bitte zuerst ein Stichwort eingeben.",
    fr: "Ajoutez d'abord un mot-clé.",
    pt: "Digite uma palavra-chave primeiro.",
    vi: "Hãy nhập một từ khóa trước."
  };

  var state = {
    lang: "en",
    niche: "food",
    platform: "shorts",
    length: 45,
    keyword: "",
    billing: "monthly",
    testMode: !isProdBuild(),
    size: 1080,
    theme: "a",
    result: null,
    cardAuto: true
  };

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------- storage ---------- */
  function store(key, value) {
    try {
      if (value === undefined) { var v = localStorage.getItem(key); return v ? JSON.parse(v) : null; }
      localStorage.setItem(key, JSON.stringify(value)); return value;
    } catch (e) { return null; }
  }
  function storeStr(key, value) {
    try { localStorage.setItem(key, value); } catch (e) {}
  }
  function getStr(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }

  /* ---------- i18n ---------- */
  function detectLang() {
    var q = new URLSearchParams(location.search).get("lang");
    if (q && LANGS.indexOf(q) !== -1) return q;
    var saved = getStr(LS.lang);
    if (saved && LANGS.indexOf(saved) !== -1) return saved;
    var nav = ((navigator.languages && navigator.languages[0]) || navigator.language || "en").toLowerCase();
    if (nav.indexOf("zh") === 0) return /hant|tw|hk|mo/.test(nav) ? "zh-TW" : "zh-CN";
    for (var i = 0; i < LANGS.length; i++) {
      if (nav.indexOf(LANGS[i].toLowerCase()) === 0) return LANGS[i];
    }
    if (nav.indexOf("pt") === 0) return "pt";
    return "en";
  }
  function t(path) {
    var packs = [I18N[state.lang], I18N.en];
    for (var i = 0; i < packs.length; i++) {
      if (!packs[i]) continue;
      var cur = packs[i];
      var parts = path.split(".");
      for (var j = 0; j < parts.length; j++) {
        if (cur == null) { cur = null; break; }
        cur = cur[parts[j]];
      }
      if (cur !== undefined && cur !== null) return cur;
    }
    return undefined;
  }
  function tpl() { return TPL[state.lang] || TPL.en; }
  function fill(str, vars) {
    return String(str).replace(/\{(\w+)\}/g, function (m, k) { return vars[k] !== undefined ? vars[k] : m; });
  }
  function esc(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function applyStatic() {
    var guide = (window.AP_GUIDE && (window.AP_GUIDE[state.lang] || window.AP_GUIDE.en)) || null;
    if (guide) {
      $$("[data-guide]").forEach(function (el) {
        var v = guide[el.getAttribute("data-guide")];
        if (v) el.textContent = v;
      });
    }
    document.documentElement.lang = (I18N[state.lang] && I18N[state.lang].meta.html) || state.lang;
    $$("[data-i18n]").forEach(function (el) {
      var val = t(el.getAttribute("data-i18n"));
      if (typeof val === "string") el.textContent = val;
    });
    var kw = $("#keyword");
    kw.placeholder = t("studio.keywordPh");
    kw.value = state.keyword;
    $("#calIdea").placeholder = t("cal.ideaPh");
    $("#apiKey").placeholder = t("studio.apiKeyPh");
    var ps = $("#calPlatform");
    ps.options[0].textContent = t("platforms.shorts");
    ps.options[1].textContent = t("platforms.reels");
    ps.options[2].textContent = t("platforms.threads");
    var st = $("#calStatus");
    st.options[0].textContent = t("cal.planned");
    st.options[1].textContent = t("cal.done");
    $("#calAddBtn").textContent = t("cal.add");
    $("#calExport").textContent = t("cal.exportJson");
    $("#calImportBtn").textContent = t("cal.importJson");
    $("#calReset").textContent = t("cal.reset");
    $("#cardDownload").textContent = t("card.download");
    $("#generateBtn").textContent = t("studio.generate");
    $("#freeLeft").textContent = freeLabel();
    document.title = "AutoPost Studio — " + t("hero.h1b");
  }

  /* ---------- chips ---------- */
  function chipHTML(value, label, group, checked, locked) {
    return '<button type="button" class="chip' + (locked ? " locked" : "") + '" role="radio" aria-checked="' + (checked ? "true" : "false") +
      '" data-group="' + group + '" data-value="' + esc(value) + '">' + label +
      (locked ? ' <span class="chip-lock">🔒 Pro</span>' : "") + "</button>";
  }
  function renderChips() {
    var pack = tpl();
    var niches = Object.keys(pack.niches);
    $("#nicheChips").innerHTML = niches.map(function (k) {
      return chipHTML(k, NICHE_ICON[k] + " " + esc(pack.niches[k].label), "niche", state.niche === k);
    }).join("");

    $("#platformChips").innerHTML = ["shorts", "reels", "threads"].map(function (k) {
      return chipHTML(k, esc(t("platforms." + k)), "platform", state.platform === k);
    }).join("");

    $("#lengthChips").innerHTML = [30, 45, 60].map(function (n) {
      return chipHTML(String(n), n + "s", "length", state.length === n);
    }).join("");

    $("#sizeChips").innerHTML =
      chipHTML("1080", esc(t("card.square")), "size", state.size === 1080) +
      chipHTML("1920", esc(t("card.story")), "size", state.size === 1920, !isPro());

    $("#themeChips").innerHTML =
      chipHTML("a", esc(t("card.themeA")), "theme", state.theme === "a") +
      chipHTML("b", esc(t("card.themeB")), "theme", state.theme === "b", !isPro()) +
      chipHTML("c", esc(t("card.themeC")), "theme", state.theme === "c", !isPro());
  }

  function bindChipGroups() {
    ["#nicheChips", "#platformChips", "#lengthChips", "#sizeChips", "#themeChips"].forEach(function (sel) {
      $(sel).addEventListener("click", function (e) {
        var btn = e.target.closest(".chip");
        if (!btn) return;
        var group = btn.getAttribute("data-group");
        var value = btn.getAttribute("data-value");
        if (group === "size" && value === "1920" && !isPro()) { openLock("size"); return; }
        if (group === "theme" && value !== "a" && !isPro()) { openLock("theme"); return; }
        $$(".chip", $(sel)).forEach(function (b) { b.setAttribute("aria-checked", "false"); });
        btn.setAttribute("aria-checked", "true");
        if (group === "niche") state.niche = value;
        if (group === "platform") state.platform = value;
        if (group === "length") state.length = parseInt(value, 10);
        if (group === "size") { state.size = parseInt(value, 10); drawCard(); }
        if (group === "theme") { state.theme = value; drawCard(); }
        if (group === "niche" || group === "platform" || group === "length") {
          if (state.result) generate(false, true);
        }
      });
    });
  }

  /* ---------- script engine ---------- */
  function buildScript(opts) {
    var pack = TPL[opts.lang] || TPL.en;
    var niche = pack.niches[opts.niche] || pack.niches.food;
    var kw = opts.keyword;
    var isThreads = opts.platform === "threads";
    var hooks = niche.hooks.map(function (h) { return fill(h, { kw: kw }); });
    var beats = niche.beats.map(function (b) { return { s: fill(b.s, { kw: kw }), v: b.v }; });
    beats.push({ s: fill(niche.cta, { kw: kw }), v: null });
    var total = opts.length;
    var scenes = [];
    if (isThreads) {
      beats.forEach(function (b, i) {
        scenes.push({ label: "POST " + (i + 1) + "/" + beats.length, line: b.s, visual: null });
      });
    } else {
      var per = total / beats.length;
      beats.forEach(function (b, i) {
        var from = Math.round(i * per);
        var to = i === beats.length - 1 ? total : Math.round((i + 1) * per);
        scenes.push({ label: fmtTime(from) + " – " + fmtTime(to), line: b.s, visual: b.v });
      });
    }
    var tags = niche.tags.map(function (tag) { return fill(tag, { kw: kw }).replace(/\s+/g, ""); });
    var checklist = (t("checklist") || []).map(function (c) {
      return fill(c, { platform: t("platforms." + opts.platform) });
    });
    return {
      title: fill(niche.title, { kw: kw }),
      hooks: hooks,
      scenes: scenes,
      tags: tags,
      checklist: checklist,
      niche: niche.label,
      nicheKey: opts.niche,
      platform: opts.platform,
      length: total,
      keyword: kw,
      lang: opts.lang,
      source: "template"
    };
  }

  function fmtTime(sec) {
    var m = Math.floor(sec / 60), s = Math.round(sec % 60);
    return m + ":" + (s < 10 ? "0" + s : s);
  }

  function nicheLabel() {
    var pack = TPL[state.lang] || TPL.en;
    return (pack.niches[state.niche] || pack.niches.food).label;
  }

  /* ---------- optional AI ---------- */
  function apiConfig() { return store(LS.api); }

  function aiPrompt(opts) {
    var pack = TPL[opts.lang] || TPL.en;
    var label = (pack.niches[opts.niche] || pack.niches.food).label;
    return [
      "You are a short-form video scriptwriter.",
      "Write in this language: " + (I18N[opts.lang] ? I18N[opts.lang].meta.name : "English") + ".",
      "Niche: " + label + ". Keyword: " + opts.keyword + ".",
      "Platform: " + opts.platform + ". Target length: " + opts.length + " seconds.",
      "Return strict JSON only, no markdown, with keys:",
      '{ "title": string, "hooks": [string, string, string], "scenes": [{"label": string, "line": string, "visual": string}], "tags": [string] }',
      "Rules: 3 hooks with different angles, 6 scenes covering the full length with timecodes like 0:00 – 0:08, natural spoken sentences, 6 hashtags starting with #, no emojis, no claims that need proof."
    ].join("\n");
  }

  function callAI(opts, cfg) {
    var prompt = aiPrompt(opts);
    if (cfg.provider === "gemini") {
      return fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" + encodeURIComponent(cfg.key), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.8 } })
      }).then(function (r) {
        if (!r.ok) throw new Error("gemini " + r.status);
        return r.json();
      }).then(function (data) {
        var text = (((data.candidates || [])[0] || {}).content || {}).parts.map(function (p) { return p.text; }).join("");
        return parseAIJson(text);
      });
    }
    return fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + cfg.key },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.8,
        messages: [{ role: "system", content: "Return strict JSON only." }, { role: "user", content: prompt }]
      })
    }).then(function (r) {
      if (!r.ok) throw new Error("openai " + r.status);
      return r.json();
    }).then(function (data) {
      return parseAIJson(data.choices[0].message.content);
    });
  }

  function parseAIJson(text) {
    var s = String(text || "").trim();
    var start = s.indexOf("{"), end = s.lastIndexOf("}");
    if (start === -1 || end === -1) throw new Error("no json");
    var obj = JSON.parse(s.slice(start, end + 1));
    if (!obj || !obj.hooks || !obj.scenes) throw new Error("bad shape");
    return obj;
  }

  function mergeAI(base, ai) {
    return {
      title: ai.title || base.title,
      hooks: (ai.hooks || []).slice(0, 3).map(String),
      scenes: (ai.scenes || []).map(function (s) {
        return { label: s.label || "", line: s.line || "", visual: s.visual || "" };
      }).slice(0, 8),
      tags: (ai.tags || base.tags).slice(0, 8).map(function (tag) { return String(tag).replace(/\s+/g, ""); }),
      checklist: base.checklist,
      niche: base.niche,
      nicheKey: base.nicheKey,
      platform: base.platform,
      length: base.length,
      keyword: base.keyword,
      lang: base.lang,
      source: "ai"
    };
  }

  /* ---------- free limit ---------- */
  function todayKey() { return new Date().toISOString().slice(0, 10); }
  function limitState() {
    var rec = store(LS.limit);
    if (!rec || rec.date !== todayKey()) { rec = { date: todayKey(), used: 0 }; store(LS.limit, rec); }
    return rec;
  }
  function isPro() { return store(LS.pro) === true; }
  function freeRemaining() {
    if (isPro()) return LIMIT_FREE;
    return Math.max(0, LIMIT_FREE - limitState().used);
  }
  function freeLabel() {
    if (isPro()) return ((t("pricing.plans") || [])[1] || {}).name ? ((t("pricing.plans") || [])[1].name + " · ∞") : "Pro";
    return fill(t("studio.freeLeft"), { n: freeRemaining() });
  }
  function consumeFree() {
    var rec = limitState();
    rec.used += 1;
    store(LS.limit, rec);
  }

  /* ---------- generate + render ---------- */
  function generate(useApi, auto) {
    var kw = ($("#keyword").value || "").trim();
    if (!kw) {
      $("#keyword").focus();
      $("#keyword").style.borderColor = "#f87171";
      toast(NEED_KW[state.lang] || NEED_KW.en);
      setTimeout(function () { $("#keyword").style.borderColor = ""; }, 1400);
      return;
    }
    if (!auto && !isPro() && freeRemaining() <= 0) { openLimit(); return; }
    state.keyword = kw;
    $("#generateBtn").disabled = true;
    $("#generateBtn").textContent = t("studio.generating");

    var opts = { niche: state.niche, platform: state.platform, length: state.length, keyword: kw, lang: state.lang };
    var base = buildScript(opts);
    var cfg = apiConfig();

    var finish = function (res) {
      if (!auto && !isPro()) consumeFree();
      state.result = res;
      renderResult();
      if (state.cardAuto || !$("#cardHead").value.trim()) {
        $("#cardHead").value = res.hooks[0] || res.title;
        $("#cardSub").value = res.niche + " · " + res.keyword;
        state.cardAuto = true;
      }
      drawCard();
      $("#generateBtn").disabled = false;
      $("#generateBtn").textContent = t("studio.generate");
      $("#freeLeft").textContent = freeLabel();
      $("#output").scrollIntoView({ behavior: "smooth", block: "nearest" });
    };

    if (useApi !== false && isPro() && cfg && cfg.key) {
      callAI(opts, cfg).then(function (ai) {
        finish(mergeAI(base, ai));
      }).catch(function () {
        toast(t("studio.apiWarn"));
        finish(base);
      });
    } else {
      setTimeout(function () { finish(base); }, 260);
    }
  }

  function renderResult() {
    var r = state.result;
    if (!r) return;
    $("#outEmpty").hidden = true;
    var box = $("#outBody");
    box.hidden = false;
    var isThreads = r.platform === "threads";
    var sourceBadge = r.source === "ai"
      ? '<span class="badge-soft">' + esc(t("out.customApi")) + "</span>"
      : '<span class="badge-soft alt">' + esc(t("out.templateBadge")) + "</span>";

    var html = "";
    html += '<div class="out-head"><div><div class="out-title">' + esc(r.title) + "</div>" +
      '<div class="out-sub">' + esc(r.niche) + " · " + esc(t("platforms." + r.platform)) + " · " +
      (isThreads ? esc(r.scenes.length + " " + t("out.scenes")) : esc(r.length + "s")) + "</div></div>" + sourceBadge + "</div>";

    html += '<div class="out-block"><h4>' + esc(t("out.hooks")) + "</h4>" +
      '<p class="out-sub" style="margin:-6px 0 10px">' + esc(t("out.titleTip")) + ": " + esc(r.title) + "</p>" +
      '<div class="hook-list">';
    r.hooks.forEach(function (h, i) {
      html += '<div class="hook"><p>' + esc(h) + '</p><button class="btn btn-ghost btn-sm" type="button" data-hook="' + i + '">' + esc(t("out.pick")) + "</button></div>";
    });
    html += "</div></div>";

    html += '<div class="out-block"><h4>' + esc(t("out.script")) + "</h4><div class=\"script-list\">";
    r.scenes.forEach(function (s) {
      html += '<div class="scene"><div class="scene-time">' + esc(s.label) + "</div><div><div class=\"scene-line\">" + esc(s.line) + "</div>" +
        (s.visual ? '<div class="scene-visual">▸ ' + esc(s.visual) + "</div>" : "") + "</div></div>";
    });
    html += "</div></div>";

    html += '<div class="out-block"><h4>' + esc(t("out.tags")) + "</h4><div class=\"tag-list\">" +
      r.tags.map(function (tag) { return '<span class="tag">' + esc(tag) + "</span>"; }).join("") + "</div></div>";

    if (r.checklist && r.checklist.length) {
      html += '<div class="out-block"><h4>' + esc(t("out.checklist")) + "</h4><ul class=\"check-list\">" +
        r.checklist.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ul></div>";
    }

    html += '<div class="out-actions">' +
      '<button class="btn btn-ghost btn-sm" type="button" id="copyAll">' + esc(t("out.copyAll")) + "</button>" +
      '<button class="btn btn-ghost btn-sm" type="button" id="downloadTxt">' + esc(t("out.downloadTxt")) + "</button>" +
      '<button class="btn btn-primary btn-sm" type="button" id="toCard">' + esc(t("out.makeCard")) + "</button>" +
      "</div>";

    box.innerHTML = html;

    $$("[data-hook]", box).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var i = parseInt(btn.getAttribute("data-hook"), 10);
        $("#cardHead").value = r.hooks[i];
        $("#cardSub").value = r.niche + " · " + r.keyword;
        state.cardAuto = false;
        drawCard();
        location.hash = "#card";
      });
    });
    $("#copyAll").addEventListener("click", function () { copyText(scriptText(r)); });
    $("#downloadTxt").addEventListener("click", function () { downloadTxt(r); });
    $("#toCard").addEventListener("click", function () {
      $("#cardHead").value = r.hooks[0] || r.title;
      $("#cardSub").value = r.niche + " · " + r.keyword;
      state.cardAuto = false;
      drawCard();
      location.hash = "#card";
    });
  }

  function scriptText(r) {
    var lines = [];
    lines.push(r.title);
    lines.push("(" + r.niche + " · " + t("platforms." + r.platform) + (r.platform === "threads" ? "" : " · " + r.length + "s") + ")");
    lines.push("");
    lines.push("[" + t("out.hooks") + "]");
    r.hooks.forEach(function (h, i) { lines.push((i + 1) + ". " + h); });
    lines.push("");
    lines.push("[" + t("out.script") + "]");
    r.scenes.forEach(function (s) {
      lines.push(s.label + "  " + s.line + (s.visual ? "  | " + s.visual : ""));
    });
    lines.push("");
    lines.push("[" + t("out.tags") + "] " + r.tags.join(" "));
    lines.push("");
    lines.push("[" + t("out.checklist") + "]");
    (r.checklist || []).forEach(function (c) { lines.push("□ " + c); });
    return lines.join("\n");
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast(t("toast.copied")); }, function () { legacyCopy(text); });
    } else legacyCopy(text);
  }
  function legacyCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); toast(t("toast.copied")); } catch (e) { toast(t("toast.error")); }
    document.body.removeChild(ta);
  }
  function downloadTxt(r) {
    var blob = new Blob([scriptText(r)], { type: "text/plain;charset=utf-8" });
    triggerDownload(URL.createObjectURL(blob), "autopost-" + r.nicheKey + "-" + Date.now() + ".txt");
    toast(t("toast.downloaded"));
  }
  function triggerDownload(href, name) {
    var a = document.createElement("a");
    a.href = href; a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { document.body.removeChild(a); }, 400);
  }

  /* ---------- card canvas ---------- */
  var THEMES = {
    a: { bg: ["#4f46e5", "#7c3aed", "#c026d3"], text: "#ffffff", sub: "#e9e5ff", chip: "rgba(255,255,255,.18)", accent: "#fbbf24", url: "rgba(255,255,255,.72)" },
    b: { bg: ["#080a14", "#151a3a", "#1e1b4b"], text: "#f8faff", sub: "#b8bff0", chip: "rgba(129,140,248,.18)", accent: "#a5b4fc", url: "rgba(184,191,240,.7)" },
    c: { bg: ["#faf7f0", "#efe9dc", "#e6ddc9"], text: "#15161f", sub: "#4b4a52", chip: "rgba(21,22,31,.08)", accent: "#4338ca", url: "rgba(21,22,31,.55)" }
  };

  function isCJK(text) { return /[\u3000-\u9fff\uac00-\ud7af\u3040-\u30ff]/.test(text || ""); }

  function wrapLines(ctx, text, maxWidth) {
    var out = [];
    var paragraphs = String(text).split(/\n/);
    paragraphs.forEach(function (para) {
      var charWrap = /[\u3400-\u9fff\u3040-\u30ff]/.test(para) || (para.indexOf(" ") === -1 && /[\uac00-\ud7af]/.test(para));
      if (charWrap) {
        var line = "";
        for (var i = 0; i < para.length; i++) {
          var test = line + para[i];
          if (ctx.measureText(test).width > maxWidth && line) { out.push(line); line = para[i]; }
          else line = test;
        }
        if (line) out.push(line);
      } else {
        var words = para.split(/\s+/);
        var cur = "";
        words.forEach(function (w) {
          if (ctx.measureText(w).width > maxWidth) {
            if (cur) { out.push(cur); cur = ""; }
            var chunk = "";
            for (var k = 0; k < w.length; k++) {
              var t2 = chunk + w[k];
              if (ctx.measureText(t2).width > maxWidth && chunk) { out.push(chunk); chunk = w[k]; }
              else chunk = t2;
            }
            cur = chunk;
            return;
          }
          var test = cur ? cur + " " + w : w;
          if (ctx.measureText(test).width > maxWidth && cur) { out.push(cur); cur = w; }
          else cur = test;
        });
        if (cur) out.push(cur);
      }
    });
    return out;
  }

  function roundRect(ctx, x, y, w, h, r) {
    if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); return; }
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  function drawCard() {
    var canvas = $("#cardCanvas");
    if (!canvas) return;
    var W = 1080, H = state.size === 1920 ? 1920 : 1080;
    canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext("2d");
    var th = THEMES[state.theme] || THEMES.a;
    var pad = Math.round(W * 0.085);
    var fontStack = '"Pretendard","Inter",-apple-system,"Segoe UI","Noto Sans KR","Noto Sans CJK KR","Apple SD Gothic Neo","Hiragino Sans","Microsoft YaHei",sans-serif';

    /* background */
    var g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, th.bg[0]); g.addColorStop(0.55, th.bg[1]); g.addColorStop(1, th.bg[2]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    /* decorative shapes */
    ctx.save();
    ctx.globalAlpha = state.theme === "c" ? 0.5 : 0.22;
    var r1 = ctx.createRadialGradient(W * 0.85, H * 0.1, 0, W * 0.85, H * 0.1, W * 0.75);
    r1.addColorStop(0, state.theme === "c" ? "#c7b8ff" : "#a5b4fc"); r1.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = r1; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = state.theme === "c" ? 0.35 : 0.16;
    ctx.strokeStyle = th.accent; ctx.lineWidth = 2;
    for (var i = 0; i < 7; i++) {
      ctx.beginPath(); ctx.arc(W * 0.9, H * 0.88, 120 + i * 78, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();

    /* top brand chip */
    ctx.save();
    roundRect(ctx, pad, pad, 330, 74, 37);
    ctx.fillStyle = th.chip; ctx.fill();
    ctx.fillStyle = th.text;
    ctx.beginPath(); ctx.moveTo(pad + 30, pad + 22); ctx.lineTo(pad + 54, pad + 37); ctx.lineTo(pad + 30, pad + 52); ctx.closePath(); ctx.fill();
    ctx.font = "600 30px " + fontStack;
    ctx.textBaseline = "middle";
    ctx.fillText("AutoPost Studio", pad + 68, pad + 38);
    ctx.restore();

    /* niche label */
    var niche = nicheLabel();
    ctx.save();
    ctx.font = "700 28px " + fontStack;
    ctx.fillStyle = th.accent;
    ctx.textBaseline = "alphabetic";
    var nicheY = pad + 150;
    ctx.fillText(niche.toUpperCase(), pad, nicheY);
    ctx.restore();

    /* headline + subtext + keyword pill, fitted above the footer bar */
    var head = ($("#cardHead").value || t("card.emptyHead")).trim();
    var sub = ($("#cardSub").value || "").trim();
    var maxW = W - pad * 2;
    var vertical = state.size === 1920;
    var blockTop = vertical ? H * 0.26 : H * 0.3;
    var barY = H - pad - 96;
    var maxBottom = barY - 46;
    var sizes = vertical ? [104, 96, 88, 80, 72, 64, 56, 48, 42] : [92, 84, 78, 72, 66, 60, 54, 48, 42];
    var maxLines = vertical ? 7 : 5;
    var chosen = sizes[sizes.length - 1], lines = [], subLines = [], lineH = 0;

    for (var si = 0; si < sizes.length; si++) {
      ctx.font = "800 " + sizes[si] + "px " + fontStack;
      lines = wrapLines(ctx, head, maxW);
      lineH = sizes[si] * 1.22;
      subLines = [];
      if (sub) { ctx.font = "500 34px " + fontStack; subLines = wrapLines(ctx, sub, maxW).slice(0, 2); }
      var need = lines.length * lineH + (sub ? 30 + subLines.length * 46 : 0) + (state.keyword ? 74 : 0);
      if (lines.length <= maxLines && blockTop + need <= maxBottom) { chosen = sizes[si]; break; }
    }

    ctx.font = "800 " + chosen + "px " + fontStack;
    lines = wrapLines(ctx, head, maxW);
    lineH = chosen * 1.22;
    if (vertical) {
      var blockH = lines.length * lineH + (sub ? 30 + subLines.length * 46 : 0) + (state.keyword ? 74 : 0);
      var centered = (barY - blockH) / 2;
      blockTop = Math.max(pad + 190, Math.min(centered, maxBottom - blockH));
    }
    ctx.fillStyle = th.text;
    ctx.textBaseline = "top";
    lines.forEach(function (line, i) {
      ctx.fillText(line, pad, blockTop + i * lineH);
    });

    var y = blockTop + lines.length * lineH;
    if (sub) {
      ctx.font = "500 34px " + fontStack;
      subLines = wrapLines(ctx, sub, maxW).slice(0, 2);
      ctx.fillStyle = th.sub;
      subLines.forEach(function (line, i) { ctx.fillText(line, pad, y + 30 + i * 46); });
      y += 30 + subLines.length * 46;
    }

    if (state.keyword) {
      var kwText = "#" + state.keyword.replace(/\s+/g, "");
      ctx.font = "600 26px " + fontStack;
      var pillW = Math.min(maxW, ctx.measureText(kwText).width + 56);
      if (y + 74 <= maxBottom + 40) {
        roundRect(ctx, pad, y + 20, pillW, 54, 27);
        ctx.fillStyle = th.chip; ctx.fill();
        ctx.fillStyle = th.sub; ctx.textBaseline = "middle";
        ctx.fillText(kwText, pad + 28, y + 48);
        ctx.textBaseline = "top";
      }
    }

    /* footer bar */
    ctx.save();
    ctx.strokeStyle = th.url; ctx.globalAlpha = 0.3; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(pad, barY - 26); ctx.lineTo(W - pad, barY - 26); ctx.stroke();
    ctx.restore();

    ctx.font = "600 30px " + fontStack;
    ctx.fillStyle = th.url;
    ctx.textBaseline = "middle";
    ctx.fillText("autopoststudio.app", pad, barY + 26);
    ctx.textAlign = "right";
    ctx.fillText(state.size === 1920 ? "1080 × 1920" : "1080 × 1080", W - pad, barY + 26);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
  }

  function downloadCard() {
    var canvas = $("#cardCanvas");
    var url = canvas.toDataURL("image/png");
    triggerDownload(url, "autopost-card-" + (state.size === 1920 ? "1080x1920" : "1080x1080") + "-" + Date.now() + ".png");
    toast(t("toast.downloaded"));
  }

  /* ---------- free / pro gate ---------- */
  function normalizePlanState() {
    if (!isPro()) {
      if (state.size === 1920) state.size = 1080;
      if (state.theme !== "a") state.theme = "a";
    }
  }
  function openLock(kind) {
    var key = "gate.lock." + kind;
    var modal = $("#checkoutModal");
    $("#checkoutTitle").textContent = t(key + ".title");
    $("#checkoutBody").textContent = t(key + ".body");
    $("#coPlan").textContent = (t("pricing.plans")[1] || {}).name || "Pro";
    $("#coPrice").textContent = priceOf("pro");
    $("#coDone").hidden = true;
    $("#coSim").disabled = false;
    $("#coSim").dataset.plan = "pro";
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function renderGate() {
    var rows = t("gate.rows") || [];
    var pc = $("#planCompare");
    if (pc) {
      pc.innerHTML = '<div class="cmp-title">' + esc(t("gate.compareTitle")) + "</div>" +
        '<div class="cmp-row cmp-headrow"><span class="cmp-h">' + esc(t("gate.feature")) + '</span><b class="cmp-free">Free</b><b class="cmp-pro">✦ Pro</b></div>' +
        rows.map(function (r) {
          return '<div class="cmp-row"><span class="cmp-h">' + esc(r[0]) + '</span><span class="cmp-free">' + esc(r[1]) + '</span><span class="cmp-pro">' + esc(r[2]) + "</span></div>";
        }).join("");
    }
    $$("#planSeg .seg-btn").forEach(function (b) {
      var on = (b.getAttribute("data-plan-set") === "pro") === isPro();
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    var note = $("#apiLockNote");
    if (note) {
      note.hidden = isPro();
      note.textContent = isPro() ? "" : "🔒 " + t("gate.lock.api.title") + " — " + t("gate.lock.api.body");
    }
    var sec = $("#planner");
    if (sec) sec.classList.toggle("is-locked", !isPro());
  }
  function syncGateUI() {
    normalizePlanState();
    renderChips();
    drawCard();
    renderCalendar();
    renderGate();
    var fl = $("#freeLeft");
    if (fl) fl.textContent = freeLabel();
  }
  function setTestPlan(pro) {
    store(LS.pro, !!pro);
    syncGateUI();
    toast(t(pro ? "gate.testOn" : "gate.testOff"));
  }

  /* ---------- calendar ---------- */
  function mondayOf(d) {
    var x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    var day = (x.getDay() + 6) % 7;
    x.setDate(x.getDate() - day);
    return x;
  }
  function iso(d) {
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + "-" + (m < 10 ? "0" + m : m) + "-" + (day < 10 ? "0" + day : day);
  }
  function seedCalendar() {
    var mon = mondayOf(new Date());
    var items = [];
    [2, 4].forEach(function (offset, idx) {
      var d = new Date(mon); d.setDate(mon.getDate() + offset);
      items.push({ id: "sample" + (idx + 1), sample: idx + 1, title: "", date: iso(d), platform: idx === 0 ? "shorts" : "reels", done: false });
    });
    return items;
  }
  function getCalendar() {
    var data = store(LS.cal);
    if (!data || !Array.isArray(data.items)) { data = { version: 1, items: seedCalendar() }; store(LS.cal, data); }
    return data;
  }
  function saveCalendar(data) { store(LS.cal, data); }

  function renderCalendar() {
    var data = getCalendar();
    var mon = mondayOf(new Date());
    var todayIso = iso(new Date());
    var wd = t("cal.weekdays") || ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    var html = "";
    for (var i = 0; i < 7; i++) {
      var d = new Date(mon); d.setDate(mon.getDate() + i);
      var key = iso(d);
      var dayItems = data.items.filter(function (it) { return it.date === key; });
      html += '<div class="day' + (key === todayIso ? " today" : "") + '">';
      html += '<div class="day-head"><span class="day-name">' + esc(wd[i]) + '</span><span class="day-date">' +
        (d.getMonth() + 1) + "/" + d.getDate() + "</span></div>";
      dayItems.forEach(function (it) {
        var title = it.sample ? t("cal.sample" + it.sample) : it.title;
        html += '<div class="item' + (it.done ? " done" : "") + '" data-id="' + esc(it.id) + '">' +
          '<div class="item-top">' +
          '<button class="item-toggle" type="button" data-act="toggle" aria-label="' + esc(t("cal.done")) + '">✓</button>' +
          '<div class="item-title">' + esc(title) + "</div>" +
          '<button class="item-del" type="button" data-act="del" aria-label="' + esc(t("cal.del")) + '">✕</button>' +
          "</div>" +
          '<div class="item-foot">' +
          '<span class="item-tag status' + (it.done ? " done" : "") + '">' + esc(it.done ? t("cal.done") : t("cal.planned")) + "</span>" +
          '<span class="item-tag">' + esc(t("platforms." + it.platform)) + "</span>" +
          "</div></div>";
      });
      html += "</div>";
    }
    if (!isPro()) {
      $("#week").innerHTML = '<div class="lock-wrap planner-lock" style="grid-column:1/-1"><div class="lock-blur" aria-hidden="true"><div class="week week-inner">' + html + '</div></div><div class="lock-overlay"><div class="lock-ico">🔒</div><div class="lock-t">' + esc(t("gate.lock.planner.title")) + '</div><div class="lock-s">' + esc(t("gate.lock.planner.body")) + '</div><button class="btn btn-primary" type="button" data-open-lock="planner">' + esc(t("gate.upgrade")) + '</button></div></div>';
      $("#calProgress").textContent = t("gate.freeLocked");
      $("#calEmpty").hidden = true;
      return;
    }
    $("#week").innerHTML = html;

    var total = data.items.length;
    var done = data.items.filter(function (it) { return it.done; }).length;
    $("#calProgress").textContent = fill(t("cal.progress"), { d: done, t: total });
    $("#calEmpty").hidden = total > 0;
    $("#calEmpty").textContent = t("cal.empty");

    $$("#week .item").forEach(function (el) {
      var id = el.getAttribute("data-id");
      el.addEventListener("click", function (e) {
        var btn = e.target.closest("button");
        if (!btn) return;
        var act = btn.getAttribute("data-act");
        var data2 = getCalendar();
        if (act === "toggle") {
          data2.items.forEach(function (it) { if (it.id === id) it.done = !it.done; });
        } else if (act === "del") {
          data2.items = data2.items.filter(function (it) { return it.id !== id; });
        }
        saveCalendar(data2);
        renderCalendar();
      });
    });
  }

  function addCalendarItem(e) {
    e.preventDefault();
    if (!isPro()) { openLock("planner"); return; }
    var title = $("#calIdea").value.trim();
    var date = $("#calDate").value;
    if (!title || !date) { $("#calIdea").focus(); return; }
    var data = getCalendar();
    data.items.push({
      id: "i" + Date.now() + Math.random().toString(36).slice(2, 6),
      title: title,
      date: date,
      platform: $("#calPlatform").value,
      done: $("#calStatus").value === "done"
    });
    saveCalendar(data);
    $("#calIdea").value = "";
    renderCalendar();
    toast(t("toast.saved"));
  }

  function exportCalendar() {
    if (!isPro()) { openLock("planner"); return; }
    var data = getCalendar();
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    triggerDownload(URL.createObjectURL(blob), "autopost-calendar-" + todayKey() + ".json");
    toast(t("toast.downloaded"));
  }

  function importCalendar(file) {
    if (!isPro()) { openLock("planner"); return; }
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(String(reader.result));
        var items = Array.isArray(parsed) ? parsed : parsed.items;
        if (!Array.isArray(items)) throw new Error("bad");
        var clean = items.map(function (it) {
          return {
            id: String(it.id || "i" + Date.now() + Math.random().toString(36).slice(2, 6)),
            title: String(it.title || ""),
            date: String(it.date || todayKey()),
            platform: ["shorts", "reels", "threads"].indexOf(it.platform) !== -1 ? it.platform : "shorts",
            done: !!it.done
          };
        });
        saveCalendar({ version: 1, items: clean });
        renderCalendar();
        toast(t("cal.importOk"));
      } catch (err) {
        toast(t("cal.importErr"));
      }
    };
    reader.readAsText(file);
  }

  /* ---------- pricing ---------- */
  function introPriceOf(key) {
    if (state.billing !== "monthly") return null;
    var pack = I18N[state.lang] || I18N.en;
    return (pack.meta.intro && pack.meta.intro[key]) || null;
  }

  function renderPlans() {
    var pack = I18N[state.lang] || I18N.en;
    var plans = t("pricing.plans") || [];
    var banner = $("#introBanner");
    if (banner) {
      banner.innerHTML = state.billing === "monthly"
        ? '<b>' + esc(t("pricing.introBadge")) + '</b><span>' + esc(fill(t("pricing.introNote"), { intro: (pack.meta.intro || {}).pro || "", regular: pack.meta.price.pro })) + '</span>'
        : '<b>' + esc(t("pricing.annual")) + '</b><span>' + esc(t("pricing.introAnnualNote")) + '</span>';
    }
    var html = "";
    plans.forEach(function (p, idx) {
      var key = ["starter", "pro", "agency"][idx];
      var price = state.billing === "annual" ? pack.meta.annual[key] : pack.meta.price[key];
      var intro = introPriceOf(key);
      var usd = state.billing === "annual" ? USD_YEAR[key] : USD[key];
      var suffix = state.billing === "annual" ? t("pricing.perYear") : t("pricing.perMonth");
      var localLine = state.lang === "en" ? "USD · billed in USD" : "USD " + usd + " " + suffix;
      html += '<div class="plan' + (key === "pro" ? " featured" : "") + '">' +
        (key === "pro" ? '<span class="plan-badge">' + esc(t("pricing.popular")) + "</span>" : "") +
        "<div><h3>" + esc(p.name) + "</h3><div class=\"plan-tag\">" + esc(p.tag) + "</div></div>" +
        '<div class="price">' + (intro ? '<s class="price-was">' + esc(price) + '</s><strong>' + esc(intro) + '</strong>' : '<strong>' + esc(price) + '</strong>') + "<span>" + esc(suffix) + "</span></div>" +
        (intro ? '<div class="price-intro">' + esc(fill(t("pricing.introNote"), { intro: intro, regular: price })) + '</div>' : "") +
        '<div class="price-local">' + esc(localLine) + "</div>" +
        "<ul>" + p.features.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + "</ul>" +
        '<button class="btn ' + (key === "pro" ? "btn-primary" : "btn-ghost") + ' btn-block" type="button" data-plan="' + key + '">' +
        esc(t("pricing.cta")) + "</button></div>";
    });
    $("#plans").innerHTML = html;
    $$("#plans [data-plan]").forEach(function (btn) {
      btn.addEventListener("click", function () { openCheckout(btn.getAttribute("data-plan")); });
    });
  }

  function priceOf(key) {
    var pack = I18N[state.lang] || I18N.en;
    return state.billing === "annual" ? pack.meta.annual[key] : pack.meta.price[key];
  }

  function openCheckout(key) {
    var modal = $("#checkoutModal");
    var name = (t("pricing.plans")[["starter", "pro", "agency"].indexOf(key)] || {}).name || key;
    $("#checkoutTitle").textContent = t("checkout.title");
    $("#checkoutBody").textContent = t("checkout.body");
    $("#coPlan").textContent = name;
    var intro = introPriceOf(key);
    $("#coPrice").textContent = intro || priceOf(key);
    var coIntro = $("#coIntro");
    if (coIntro) {
      coIntro.hidden = !intro;
      if (intro) coIntro.textContent = fill(t("pricing.introNote"), { intro: intro, regular: priceOf(key) });
    }
    $("#coDone").hidden = true;
    $("#coSim").disabled = false;
    $("#coSim").dataset.plan = key;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    if (CHECKOUT_URL && !state.testMode) {
      window.open(CHECKOUT_URL + "?plan=" + key, "_blank", "noopener");
    }
  }

  function openLimit() {
    var modal = $("#checkoutModal");
    $("#checkoutTitle").textContent = t("limit.title");
    $("#checkoutBody").textContent = t("limit.body");
    $("#coPlan").textContent = (t("pricing.plans")[1] || {}).name || "Pro";
    var proIntro = introPriceOf("pro");
    $("#coPrice").textContent = proIntro || priceOf("pro");
    var proIntroEl = $("#coIntro");
    if (proIntroEl) {
      proIntroEl.hidden = !proIntro;
      if (proIntro) proIntroEl.textContent = fill(t("pricing.introNote"), { intro: proIntro, regular: priceOf("pro") });
    }
    $("#coDone").hidden = true;
    $("#coSim").dataset.plan = "pro";
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModals() {
    $$(".modal").forEach(function (m) { m.hidden = true; });
    document.body.style.overflow = "";
  }

  /* ---------- FAQ / legal ---------- */
  function renderFAQ() {
    var items = t("faq.items") || [];
    $("#faqList").innerHTML = items.map(function (it) {
      return '<details class="faq-item"><summary>' + esc(it.q) + "</summary><p>" + esc(it.a) + "</p></details>";
    }).join("");
  }
  function openLegal(which) {
    var title = t("legal." + which + "Title");
    var body = t("legal." + which + "Body") || [];
    $("#legalTitle").textContent = title;
    $("#legalBody").innerHTML = body.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("");
    $("#legalModal").hidden = false;
    document.body.style.overflow = "hidden";
  }

  /* ---------- toast ---------- */
  var toastTimer = null;
  function toast(msg) {
    var el = $("#toast");
    el.textContent = msg;
    el.hidden = false;
    requestAnimationFrame(function () { el.classList.add("show"); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove("show");
      setTimeout(function () { el.hidden = true; }, 220);
    }, 2200);
  }

  /* ---------- language switch ---------- */
  function buildLangSelect() {
    var sel = $("#langSelect");
    sel.innerHTML = LANGS.map(function (code) {
      var meta = (I18N[code] && I18N[code].meta) || { name: code };
      return '<option value="' + code + '">' + esc(meta.name) + "</option>";
    }).join("");
    sel.value = state.lang;
  }

  function applyLang(code, persist) {
    state.lang = code;
    if (persist !== false) storeStr(LS.lang, code);
    applyStatic();
    renderChips();
    renderFAQ();
    renderPlans();
    renderGate();
    renderCalendar();
    if (state.result) {
      state.result = buildScript({
        niche: state.result.nicheKey, platform: state.result.platform,
        length: state.result.length, keyword: state.result.keyword, lang: state.lang
      });
      renderResult();
      if (state.cardAuto) {
        $("#cardHead").value = state.result.hooks[0] || state.result.title;
        $("#cardSub").value = state.result.niche + " · " + state.result.keyword;
      }
    } else {
      $("#cardSub").value = nicheLabel();
    }
    drawCard();
    var sel = $("#langSelect");
    if (sel) sel.value = state.lang;
  }

  /* ---------- init ---------- */
  function init() {
    state.lang = detectLang();
    var cal = store(LS.cal);
    if (!cal || !Array.isArray(cal.items) || cal.items.length === 0) store(LS.cal, { version: 1, items: seedCalendar() });

    buildLangSelect();
    $("#langSelect").addEventListener("change", function (e) { applyLang(e.target.value); });

    bindChipGroups();
    applyLang(state.lang, false);

    $("#genForm").addEventListener("submit", function (e) { e.preventDefault(); generate(true); });
    $("#keyword").addEventListener("input", function (e) {
      state.keyword = e.target.value;
      $("#freeLeft").textContent = freeLabel();
    });

    $("#apiSave").addEventListener("click", function () {
      if (!isPro()) { openLock("api"); return; }
      var key = $("#apiKey").value.trim();
      if (!key) { $("#apiKey").focus(); return; }
      store(LS.api, { provider: $("#apiProvider").value, key: key });
      $("#apiStatus").hidden = false;
      $("#apiStatus").textContent = t("studio.apiSaved");
      toast(t("toast.saved"));
    });
    $("#apiClear").addEventListener("click", function () {
      try { localStorage.removeItem(LS.api); } catch (e) {}
      $("#apiKey").value = "";
      $("#apiStatus").hidden = true;
      toast(t("toast.reset"));
    });
    var cfg = apiConfig();
    if (cfg && cfg.key) { $("#apiProvider").value = cfg.provider || "openai"; }

    $("#cardHead").addEventListener("input", function () { state.cardAuto = false; drawCard(); });
    $("#cardSub").addEventListener("input", drawCard);
    $("#cardDownload").addEventListener("click", downloadCard);
    $("#canvasWrap").addEventListener("click", function () {
      $("#cardCanvas").classList.toggle("zoom");
    });

    $("#calForm").addEventListener("submit", addCalendarItem);
    $("#calExport").addEventListener("click", exportCalendar);
    $("#calImportBtn").addEventListener("click", function () { $("#calImport").click(); });
    $("#calImport").addEventListener("change", function (e) {
      if (e.target.files && e.target.files[0]) importCalendar(e.target.files[0]);
      e.target.value = "";
    });
    $("#calReset").addEventListener("click", function () {
      if (!isPro()) { openLock("planner"); return; }
      if (!window.confirm(t("cal.resetConfirm"))) return;
      saveCalendar({ version: 1, items: seedCalendar() });
      renderCalendar();
      toast(t("toast.reset"));
    });

    $$("#billingToggle .seg").forEach(function (btn) {
      btn.addEventListener("click", function () {
        $$("#billingToggle .seg").forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        state.billing = btn.getAttribute("data-billing");
        renderPlans();
      });
    });
    var tmBox = $("#testMode");
    if (tmBox) {
      tmBox.checked = state.testMode;
      tmBox.addEventListener("change", function (e) { state.testMode = e.target.checked; });
    }

    $$("[data-legal]").forEach(function (btn) {
      btn.addEventListener("click", function () { openLegal(btn.getAttribute("data-legal")); });
    });
    $$("[data-close]").forEach(function (el) { el.addEventListener("click", closeModals); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeModals(); });

    $("#coSim").addEventListener("click", function () {
      store(LS.pro, true);
      $("#coDone").hidden = false;
      $("#coSim").disabled = true;
      syncGateUI();
      closeModals();
      toast(t("checkout.success"));
    });

    $$("#planSeg .seg-btn").forEach(function (b) {
      b.addEventListener("click", function () { setTestPlan(b.getAttribute("data-plan-set") === "pro"); });
    });
    document.addEventListener("click", function (e) {
      var b = e.target.closest("[data-open-lock]");
      if (b) openLock(b.getAttribute("data-open-lock"));
    });

    normalizePlanState();
    renderGate();
    drawCard();
    var d = new Date();
    $("#calDate").value = iso(d);
    $("#calStatus").value = "planned";
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else init();
})();
