/* 숨은 LP 플레이어 — 첫 화면에서 제작자 이름을 누르면 제목("자격증 분야 선택") 옆에 작은 턴테이블이 나오고
   Skeeter Davis의 The End of the World가 재생된다. 이름이나 턴테이블을 다시 누르면 멈춘다.
   음원 파일은 이 저장소에 두지 않는다. 음반사가 유튜브에 올린 공식 음원을 유튜브 플레이어로 튼다.
   유튜브 규정: 플레이어는 200×200px 이상으로 보이고, 위에 아무것도 덮지 않는다. 그래서 가장 작은 200×200으로 함께 보여 주고, 닫으면 음악도 멈춘다.
   쓰는 법: LP.toggle(누른 단추), LP.close() */
(() => {
  "use strict";
  const VIDEO = "xHa6a3FtPJg";                      // Skeeter Davis - Topic (RCA Records Label Nashville 제공)
  const TURN = 1800;                                // 33⅓회전: 한 바퀴에 1.8초
  const calm = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

  const CSS = `
.lp-on { position: relative; }
.lp-on::after { content: ""; display: block; clear: both; }
.intro:not(.lp-on) :is(.lp-deck, .lp-now) { display: none; }
.lp-on .lp-deck { animation: lp-in .4s cubic-bezier(.2, .9, .25, 1); }
.lp-on .lp-now { animation: lp-fade .4s; }   /* transform을 쓰면 안쪽 유튜브 화면의 기준 위치가 잠깐 바뀐다 */
@keyframes lp-in { from { opacity: 0; transform: translateY(8px) scale(.94); } }
@keyframes lp-fade { from { opacity: 0; } }
/* 턴테이블 */
.lp-deck { float: right; position: relative; width: 132px; aspect-ratio: 300 / 250; margin: 4px 0 8px 14px; padding: 0; border: 0; border-radius: 7px; cursor: pointer;
  background: linear-gradient(178deg, rgba(255, 226, 180, .22), rgba(0, 0, 0, .28)), linear-gradient(96deg, #7d4a28, #96603a 30%, #7a4526 62%, #8b532e);
  box-shadow: inset 0 1px 0 rgba(255, 236, 205, .5), inset 0 -2px 3px rgba(30, 12, 2, .45), 0 3px 9px rgba(8, 6, 4, .35); }
.lp-deck:focus-visible, .lp-now button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.lp-top { position: absolute; inset: 3.6% 3% 7.6%; border-radius: 5px; background: linear-gradient(160deg, #f3ecdd, #ddd2bd); box-shadow: inset 0 0 0 .5px rgba(96, 74, 44, .45); }
.lp-platter { position: absolute; left: 6%; top: 8.4%; width: 66%; aspect-ratio: 1; border-radius: 50%; background: repeating-conic-gradient(#f1f1ee 0 3deg, #85868a 3deg 6deg); box-shadow: 0 1px 4px rgba(20, 12, 4, .55); }
.lp-disc, .lp-sheen { position: absolute; inset: 3.4%; border-radius: 50%; }
.lp-disc { will-change: transform; background: conic-gradient(from 10deg, rgba(255, 255, 255, .09), transparent 9%, transparent 46%, rgba(255, 255, 255, .07) 52%, transparent 62%), radial-gradient(circle closest-side, #17171b 0 45%, transparent 46%), radial-gradient(circle closest-side, transparent 60%, #2b2b31 61% 63%, transparent 64% 79%, #2b2b31 80% 82%, transparent 83% 96%, #303036 98%), repeating-radial-gradient(circle, #0b0b0d 0 .9px, #1d1d22 1.3px 1.9px); }
.lp-disc svg { position: absolute; inset: 31%; width: 38%; height: 38%; display: block; border-radius: 50%; }
.lp-sheen { background: conic-gradient(from 28deg, transparent, rgba(255, 255, 255, .28) 6%, transparent 13% 50%, rgba(255, 255, 255, .2) 57%, transparent 65%); -webkit-mask: radial-gradient(circle closest-side, transparent 39%, #000 41%); mask: radial-gradient(circle closest-side, transparent 39%, #000 41%); }
.lp-rig { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.lp-arm { transform-origin: 252px 54px; transform: rotate(var(--arm, 8deg)); transition: transform 1s cubic-bezier(.45, .05, .3, 1); }
.lp-arm.track { transition-duration: .6s; transition-timing-function: linear; }
.lp-led { fill: #7b2a20; transition: fill .3s; }
.lp-play-on .lp-led { fill: #ff5a3c; }
/* 유튜브 화면과 단추 */
.lp-now { display: flex; gap: 14px; margin-bottom: 18px; }
.lead + .lp-now { margin-top: 0; }
[data-screen="bridge"] .lp-now { margin: 14px 0 0; }
.lp-tv { position: relative; flex: none; width: 200px; height: 200px; background: #0b0d10; scroll-margin: 74px 0 14px; }
.lp-tv iframe, .lp-tv > div { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; display: block; }
.lp-info { min-width: 0; display: flex; flex-direction: column; justify-content: center; gap: 3px; font-size: 13.5px; line-height: 1.5; color: var(--muted); word-break: keep-all; }
.lp-title { color: var(--ink); font-weight: 700; }
.lp-time { font-variant-numeric: tabular-nums; }
.lp-ctl { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }
.lp-ctl button { font: inherit; font-weight: 600; padding: 3px 12px; border: 1px solid var(--line); border-radius: 999px; background: var(--card); color: var(--ink); cursor: pointer; white-space: nowrap; }
.lp-ctl button:hover { border-color: var(--accent); color: var(--accent); }
.lp-msg { margin: 6px 0 0; font-size: 13px; color: var(--ink); }
.lp-msg:empty { display: none; }
.lp-msg a { color: var(--accent); font-weight: 700; }
@media (max-width: 480px) { .lp-deck { width: 104px; } .lp-on .credit .mail { display: inline-block; word-break: normal; } }
@media (min-width: 720px) {   /* 넓으면 유튜브 화면을 글 오른쪽 끝에 둔다 */
  .intro.lp-on { padding-right: calc(var(--px, 0px) + 218px); min-height: calc(200px + 2 * var(--py, 0px)); }
  .lp-tv { position: absolute; top: var(--py, 0px); right: var(--px, 0px); }
  .lp-on .lead { margin-bottom: 10px !important; }
  .lp-now, [data-screen="bridge"] .lp-now { margin: 0; }
  .lp-info { flex-flow: row wrap; align-items: center; justify-content: flex-start; gap: 2px 10px; }
  .lp-ctl { margin: 0; } .lp-msg { flex-basis: 100%; margin: 0; }
}
@media (min-width: 720px) { html:not([data-screen="bridge"]) .intro.lp-on { margin-bottom: 18px; } }
@media (prefers-reduced-motion: reduce) { .lp-on :is(.lp-deck, .lp-now) { animation: none; } .lp-arm { transition: none; } }`;

  const DECK = `
<span class="lp-top"></span>
<span class="lp-platter">
  <span class="lp-disc"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="#0e6a8c"/><circle cx="50" cy="50" r="44" fill="none" stroke="#f3ecdd" stroke-width="2"/><path d="M8 62q14 4 24-17 18 27 38-6 6 14 22 19" fill="none" stroke="#f0835f" stroke-width="4"/><path d="M8 64h84" stroke="#f0835f" stroke-width="4"/><path fill="#f0835f" d="M29 41h6v29h-6zM67 35h7v36h-7z"/><circle cx="50" cy="50" r="7" fill="#f3ecdd"/></svg></span>
  <span class="lp-sheen"></span>
</span>
<svg class="lp-rig" viewBox="0 0 300 250">
  <defs>
    <linearGradient id="lpTube" x1="0" x2="1"><stop offset="0" stop-color="#8d9096"/><stop offset=".45" stop-color="#fbfbfa"/><stop offset="1" stop-color="#7c7f85"/></linearGradient>
    <radialGradient id="lpKnob" cx=".38" cy=".32"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#c9cacb"/><stop offset="1" stop-color="#7d7f84"/></radialGradient>
  </defs>
  <circle cx="117" cy="120" r="4" fill="url(#lpKnob)"/>
  <circle cx="252" cy="54" r="24" fill="#cbbfa8" stroke="#a99a7e"/><circle cx="252" cy="54" r="15" fill="url(#lpKnob)" stroke="#77797d"/>
  <circle cx="270" cy="206" r="11" fill="url(#lpKnob)" stroke="#8a8c90"/><circle class="lp-led" cx="243" cy="206" r="5"/>
  <g class="lp-arm">
    <rect x="243" y="19" width="18" height="20" rx="3" fill="#4b4d52"/><rect x="248.5" y="36" width="7" height="146" rx="3.5" fill="url(#lpTube)" stroke="#5f6268" stroke-width=".6"/>
    <circle cx="252" cy="54" r="8" fill="url(#lpKnob)" stroke="#6e7075"/>
    <path transform="rotate(12 252 180)" d="M245 176h14l-2 28q-5 3-10 0z" fill="#c8452f" stroke="#2b2d31" stroke-width="2"/>
  </g>
</svg>`;
  const NOW = `
<div class="lp-tv"><div></div></div>
<div class="lp-info">
  <span class="lp-title">The End of the World</span><span>Skeeter Davis</span><span class="lp-time">0:00</span>
  <span class="lp-ctl"><button class="lp-play" type="button">재생</button><button class="lp-x" type="button">닫기</button></span>
  <p class="lp-msg" role="status"></p>
</div>`;

  /* 바늘 각도: 축(252,54)에서 판 중심(117,120)까지의 거리로 홈 위치를 계산한다 */
  const ARM = 149, DX = 117 - 252, DY = 120 - 54, FAR = Math.hypot(DX, DY), REST = 7;
  const armAt = part => {                           // part: 0(시작) ~ 1(끝)
    const r = 88 - part * 48;
    return Math.atan2(DY, DX) * 180 / Math.PI - Math.acos((ARM * ARM + FAR * FAR - r * r) / (2 * ARM * FAR)) * 180 / Math.PI - 90;
  };
  const mmss = s => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");

  let intro, deck, now, $, caller, player, ready = false, want = false, playing = false, spin, ramp = 0, watch = 0, hint = 0, api, block = 0;

  function build() {
    const st = document.createElement("style"); st.textContent = CSS; document.head.append(st);
    intro = document.querySelector(".intro");
    deck = document.createElement("button"); deck.type = "button"; deck.className = "lp-deck"; deck.innerHTML = DECK;
    [...deck.children].forEach(e => e.setAttribute("aria-hidden", "true"));
    now = document.createElement("div"); now.className = "lp-now"; now.innerHTML = NOW;
    intro.querySelector("h1").before(deck); intro.append(now);
    $ = q => intro.querySelector(q);
    deck.onclick = $(".lp-play").onclick = () => want ? stop() : play();
    $(".lp-x").onclick = close;
    intro.addEventListener("keydown", e => { if (e.key === "Escape" && isOpen()) close(); });
    if (!calm && $(".lp-disc").animate) { spin = $(".lp-disc").animate([{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }], { duration: TURN, iterations: Infinity }); spin.pause(); }
    arm(REST);
  }
  const isOpen = () => !!intro && intro.classList.contains("lp-on");
  const arm = (deg, track) => { const a = $(".lp-arm"); a.classList.toggle("track", !!track); a.style.setProperty("--arm", deg.toFixed(2) + "deg"); };
  const say = html => { $(".lp-msg").innerHTML = html || ""; };

  /* 판은 천천히 돌기 시작하고 천천히 멈춘다 */
  function turn(on) {
    if (!spin) return;
    cancelAnimationFrame(ramp);
    const from = spin.playState === "running" ? spin.playbackRate : 0, to = on ? 1 : 0, t0 = performance.now(), ms = on ? 700 : 1300;
    if (from === to) return;
    if (on) { spin.playbackRate = Math.max(from, .02); spin.play(); }
    const step = t1 => {
      const t = Math.min(1, (t1 - t0) / ms), rate = from + (to - from) * (1 - (1 - t) ** 2);
      if (t < 1) { spin.playbackRate = Math.max(.02, rate); ramp = requestAnimationFrame(step); }
      else if (on) spin.playbackRate = 1; else spin.pause();
    };
    ramp = requestAnimationFrame(step);
  }
  function paint() {                                // 단추와 불은 '틀어 달라고 했는지'를 따른다
    intro.classList.toggle("lp-play-on", want);
    $(".lp-play").textContent = want ? "정지" : "재생";
    deck.setAttribute("aria-label", "The End of the World " + (want ? "정지" : "재생"));
  }
  function follow() {                               // 재생 위치에 맞춰 시간과 바늘을 옮긴다
    clearInterval(watch); if (!playing) return;
    const tick = () => { const d = player.getDuration() || 0, t = player.getCurrentTime() || 0; $(".lp-time").textContent = mmss(t) + (d ? " / " + mmss(d) : ""); if (d) arm(armAt(Math.min(1, t / d)), t > 2); };
    tick(); watch = setInterval(tick, 500);
  }

  function loadApi() {
    return api = api || new Promise((ok, no) => {
      if (window.YT && YT.Player) return ok();
      const old = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = () => { if (old) old(); ok(); };
      const s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; s.onerror = no; document.head.append(s);
      setTimeout(no, 12000);
    }).catch(() => { api = null; throw new Error("youtube"); });
  }
  const fail = () => { want = playing = false; paint(); turn(false); arm(REST); clearTimeout(hint); say(`지금은 여기서 재생할 수 없어요. <a href="https://www.youtube.com/watch?v=${VIDEO}" target="_blank" rel="noopener">유튜브에서 듣기</a>`); };
  const askTap = () => { if (want && !playing) { turn(false); say("브라우저가 소리를 막았어요. 영상의 재생 단추를 한 번 눌러 주세요."); } };

  function play() {
    want = true; block = 0; say(""); paint(); turn(true);
    clearTimeout(hint); hint = setTimeout(askTap, 9000);
    if (ready) return player.playVideo();
    if (player) return;                             // 준비되면 onReady에서 튼다
    loadApi().then(() => {
      if (player) return;
      player = new YT.Player($(".lp-tv > div"), {
        host: "https://www.youtube-nocookie.com", width: "200", height: "200", videoId: VIDEO,
        playerVars: { autoplay: want ? 1 : 0, playsinline: 1, rel: 0, hl: "ko", origin: location.origin },
        events: {
          onReady() { ready = true; if (want) player.playVideo(); else player.pauseVideo(); },
          onStateChange: ({ data }) => changed(data),
          onAutoplayBlocked: askTap,
          onError: fail
        }
      });
    }).catch(fail);
  }
  function changed(s) {                             // 유튜브 화면에서 직접 눌러도 LP가 따라간다
    if (s === 1) { if (!isOpen() || performance.now() < block) return player.pauseVideo(); want = playing = true; clearTimeout(hint); say(""); paint(); turn(true); follow(); }
    else if (s === 2 || s === 0) { if (s === 2 && want && !playing) return; want = playing = false; clearInterval(watch); paint(); turn(false); arm(REST); if (s === 0) $(".lp-time").textContent = "0:00"; }
  }
  function stop() {
    if (!playing) block = performance.now() + 4000; // 불러오는 중에 정지를 눌렀다면 뒤늦은 자동 재생을 막는다
    want = playing = false; clearTimeout(hint); clearInterval(watch); paint(); turn(false); arm(REST);
    if (ready) player.pauseVideo();
  }
  function open() {
    intro.classList.add("lp-on"); if (caller) caller.setAttribute("aria-expanded", "true"); play();
    $(".lp-tv").scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });   // 유튜브 화면이 머리말이나 화면 밖에 가리지 않게
  }
  function close() {
    if (!isOpen()) return;
    stop(); say(""); intro.classList.remove("lp-on");
    if (caller) { caller.setAttribute("aria-expanded", "false"); caller.focus({ preventScroll: true }); }
  }

  window.LP = {
    toggle(btn) { if (!intro) build(); caller = btn || caller; if (!isOpen()) open(); else if (want) stop(); else play(); },
    close,
    get state() { return { open: isOpen(), want, playing, ready }; }
  };
})();
