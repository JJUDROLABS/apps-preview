#!/usr/bin/env python3
"""store-assets feature graphics generator (1024x500 PNG × 7 apps).
Requires: python3 + playwright (chromium). Run from the repo root:
    python3 store-assets/tools/generate_feature_graphics.py
On the Pickle work machine the bundled browser/libs need:
    PLAYWRIGHT_BROWSERS_PATH=/workspace/.pw-browsers \
    LD_LIBRARY_PATH=/workspace/.pwlibs/root/usr/lib/x86_64-linux-gnu \
    python3 store-assets/tools/generate_feature_graphics.py
"""
import base64, os
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = f"{ROOT}/store-assets/feature-graphics"
os.makedirs(OUT, exist_ok=True)

APPS = [
 dict(key="carelog", name="CareLog", tag="BABY & PET HEALTH LOG",
      h1="3초 만에 남기는<br>아이·반려동물 건강 기록",
      sub="Baby &amp; Pet Health Log · One-page clinic summary report",
      chips=["증상·체온·식단·투약", "병원 제출용 1장 요약 리포트", "100% 오프라인 · 10개국어"],
      bg="linear-gradient(135deg,#33c8a7 0%,#1a9a85 52%,#0e6f66 100%)",
      glow1="rgba(255,142,114,.50)", glow2="rgba(255,255,255,.22)", motif="🩺",
      chipBg="rgba(255,255,255,.20)", chipInk="#ffffff", accent="#ffe7dc", accentInk="#7c2d12"),
 dict(key="voiceflow", name="VoiceFlow", tag="VOICE AI ACTION ASSISTANT",
      h1="말하거나 적으면<br>오늘 할 일 3가지와 시간표로",
      sub="Voice AI Action Assistant &amp; Focus Timer",
      chips=["음성·메모 → 핵심 3 + 시간표", "포모도로 집중 타이머", "미룬 일 재정리"],
      bg="linear-gradient(135deg,#25246b 0%,#312e81 50%,#17153f 100%)",
      glow1="rgba(34,211,238,.38)", glow2="rgba(129,140,248,.42)", motif="🎙️",
      chipBg="rgba(255,255,255,.14)", chipInk="#e0e7ff", accent="#a5f3fc", accentInk="#0e2a33"),
 dict(key="bizpocket", name="BizPocket", tag="MARGIN TRACKER FOR OWNERS & SELLERS",
      h1="사장님·셀러의<br>순이익·마진을 3초에",
      sub="Margin Tracker &amp; AI Review Replies",
      chips=["순이익·마진율 계산", "수익 캘린더 · 부가세 예상", "AI 리뷰 답글"],
      bg="linear-gradient(135deg,#10b981 0%,#047857 55%,#064e3b 100%)",
      glow1="rgba(251,191,36,.36)", glow2="rgba(255,255,255,.18)", motif="📈",
      chipBg="rgba(255,255,255,.18)", chipInk="#ffffff", accent="#fef3c7", accentInk="#78350f"),
 dict(key="tcg-packlog-pro", name="TCG PackLog Pro", tag="PACK OPENING LOG · COLLECTION · PRICE TRACKER",
      h1="팩 개봉 기록부터<br>컬렉션 시세까지 한곳에",
      sub="8 trading card games · 10 languages",
      chips=["8종 TCG · 10개국어", "컬렉션 바인더", "거래 시세 추적"],
      bg="linear-gradient(135deg,#1e3a8a 0%,#172a63 50%,#0b1229 100%)",
      glow1="rgba(251,191,36,.42)", glow2="rgba(96,165,250,.38)", motif="🃏",
      chipBg="rgba(255,255,255,.14)", chipInk="#fef3c7", accent="#fbbf24", accentInk="#3b2400"),
 dict(key="k-local-pass", name="K-Local Pass", tag="KOREA LOCAL TRAVEL GUIDE & DAY PASS",
      h1="외국인·국내여행객을 위한<br>K-로컬 여행 가이드 &amp; 패스",
      sub="Korea Local Travel Guide &amp; Day Pass · 10 languages",
      chips=["K-로컬 명소 44곳", "보여주기 한국어 카드 36종", "3·7·14일 여행 패스"],
      bg="linear-gradient(135deg,#22335c 0%,#16233f 55%,#0c1426 100%)",
      glow1="rgba(217,78,59,.48)", glow2="rgba(96,165,250,.28)", motif="🗺️",
      chipBg="rgba(255,255,255,.13)", chipInk="#e2e8f0", accent="#ffb4a2", accentInk="#4a1208"),
 dict(key="aibit", name="AIBIT", tag="RETRO AI PROMPT MINI-GAME ARCADE · OFFLINE",
      h1="한 줄 프롬프트면<br>내 게임이 뚝딱",
      sub="Retro AI Prompt Mini-Game Arcade · Offline PWA · No login",
      chips=["전시 게임 16종", "BYO-ROM 홈브루 데모", "치트 · 배속 · 커스텀 키"],
      bg="linear-gradient(135deg,#151a33 0%,#0b0f1e 55%,#1a0f2e 100%)",
      glow1="rgba(34,211,238,.40)", glow2="rgba(244,114,182,.34)", motif="🕹️",
      chipBg="rgba(34,211,238,.14)", chipInk="#a5f3fc", accent="#22d3ee", accentInk="#062a30"),
 dict(key="autopost-studio", name="AutoPost Studio", tag="SCRIPTS · CARDS · WEEKLY PLAN",
      h1="키워드 하나로<br>숏폼 대본·카드뉴스·주간 플랜",
      sub="Scripts, cards &amp; a weekly plan for faceless channels",
      chips=["훅·타임코드 대본", "1080px 카드 이미지", "10개국어 · 무료 3회/일"],
      bg="linear-gradient(135deg,#7c7cf8 0%,#4f46e5 55%,#2e2a8f 100%)",
      glow1="rgba(251,191,36,.34)", glow2="rgba(255,255,255,.20)", motif="🎬",
      chipBg="rgba(255,255,255,.18)", chipInk="#ffffff", accent="#e0e7ff", accentInk="#1e1b4b"),
]

def icon_uri(key):
    p = f"{ROOT}/store-assets/icons/{key}-icon-512.png"
    return "data:image/png;base64," + base64.b64encode(open(p, "rb").read()).decode()

def html(a):
    chips = "".join(f'<span class="chip">{c}</span>' for c in a["chips"])
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>
*{{box-sizing:border-box;margin:0;padding:0}}
html,body{{width:1024px;height:500px;overflow:hidden}}
body{{font-family:"Liberation Sans","Noto Sans CJK KR","Noto Color Emoji",sans-serif;}}
.frame{{position:relative;width:1024px;height:500px;overflow:hidden;background:{a['bg']};color:#fff;}}
.blob{{position:absolute;border-radius:50%;filter:blur(2px);}}
.b1{{width:520px;height:520px;right:-150px;top:-190px;background:radial-gradient(circle,{a['glow1']} 0%,rgba(0,0,0,0) 68%);}}
.b2{{width:460px;height:460px;left:-170px;bottom:-230px;background:radial-gradient(circle,{a['glow2']} 0%,rgba(0,0,0,0) 68%);}}
.grid{{position:absolute;inset:0;opacity:.10;
  background-image:linear-gradient(rgba(255,255,255,.5) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.5) 1px,transparent 1px);
  background-size:44px 44px;mask-image:linear-gradient(120deg,transparent 20%,#000 100%);-webkit-mask-image:linear-gradient(120deg,transparent 20%,#000 100%);}}
.motif{{position:absolute;right:22px;bottom:-52px;font-size:300px;line-height:1;opacity:.13;transform:rotate(-8deg);}}
.content{{position:absolute;inset:0;padding:46px 56px 42px;display:flex;flex-direction:column;justify-content:space-between;}}
.top{{display:flex;align-items:center;gap:26px;}}
.iconbox{{flex:0 0 150px;width:150px;height:150px;border-radius:34px;overflow:hidden;
  box-shadow:0 18px 40px rgba(0,0,0,.38),0 0 0 1px rgba(255,255,255,.16);background:#fff;}}
.iconbox img{{width:100%;height:100%;display:block;object-fit:cover;}}
.head{{min-width:0;}}
.tag{{font-size:13.5px;font-weight:700;letter-spacing:.14em;opacity:.86;margin-bottom:8px;word-break:keep-all;}}
.name{{font-size:25px;font-weight:800;letter-spacing:-.01em;margin-bottom:8px;display:inline-flex;align-items:center;gap:10px;word-break:keep-all;}}
.name .bar{{display:inline-block;width:26px;height:4px;border-radius:4px;background:{a['accent']};}}
.h1{{font-size:42px;line-height:1.22;font-weight:800;letter-spacing:-.02em;text-shadow:0 3px 18px rgba(0,0,0,.25);word-break:keep-all;}}
.bottom{{display:flex;flex-direction:column;gap:14px;}}
.sub{{font-size:17.5px;font-weight:600;opacity:.88;letter-spacing:.01em;word-break:keep-all;}}
.chips{{display:flex;gap:10px;flex-wrap:wrap;}}
.chip{{font-size:15.5px;font-weight:700;padding:9px 16px;border-radius:999px;background:{a['chipBg']};color:{a['chipInk']};word-break:keep-all;
  border:1px solid rgba(255,255,255,.20);backdrop-filter:blur(4px);white-space:nowrap;}}
.brand{{position:absolute;right:28px;top:24px;font-size:11.5px;letter-spacing:.16em;font-weight:700;opacity:.55;}}
</style></head><body>
<div class="frame">
  <div class="blob b1"></div><div class="blob b2"></div><div class="grid"></div>
  <div class="motif">{a['motif']}</div>
  <div class="brand">JJUDROLABS</div>
  <div class="content">
    <div class="top">
      <div class="iconbox"><img src="{icon_uri(a['key'])}" alt=""></div>
      <div class="head">
        <div class="tag">{a['tag']}</div>
        <div class="name"><span class="bar"></span>{a['name']}</div>
        <div class="h1">{a['h1']}</div>
      </div>
    </div>
    <div class="bottom">
      <div class="sub">{a['sub']}</div>
      <div class="chips">{chips}</div>
    </div>
  </div>
</div>
</body></html>"""

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 1024, "height": 500}, device_scale_factor=1)
    for a in APPS:
        pg.set_content(html(a), wait_until="load")
        pg.wait_for_timeout(150)
        # fit check: ensure no horizontal overflow of content
        ov = pg.evaluate("document.documentElement.scrollWidth - 1024")
        lines = pg.evaluate("Math.round(document.querySelector('.h1').getBoundingClientRect().height / (42*1.22))")
        chipw = pg.evaluate("Math.round(document.querySelector('.chips').getBoundingClientRect().height)")
        out = f"{OUT}/{a['key']}-feature-1024x500.png"
        pg.screenshot(path=out, clip={"x": 0, "y": 0, "width": 1024, "height": 500})
        print(a["key"], "overflow", ov, "h1lines", lines, "chipsH", chipw, os.path.getsize(out) // 1024, "KB")
    b.close()
