/* 숨은 LP 플레이어 — 첫 화면에서 제작자 이름을 누르면 턴테이블이 나오고
   Skeeter Davis의 The End of the World가 재생된다. 한 번 더 누르면 멈춘다.
   음원 파일은 이 저장소에 두지 않는다. 음반사가 유튜브에 올린 공식 음원을 유튜브 플레이어로 튼다.
   유튜브 규정: 플레이어는 200×200px 이상으로 보이고, 위에 아무것도 덮지 않는다. 그래서 창을 닫으면 음악도 멈춘다.
   쓰는 법: LP.toggle(누른 단추), LP.close() */
(() => {
  "use strict";
  const VIDEO = "xHa6a3FtPJg";                      // Skeeter Davis - Topic (RCA Records Label Nashville 제공)
  const TURN = 1800;                                // 33⅓회전: 한 바퀴에 1.8초
  const calm = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

  const CSS = `
.lp { position: fixed; z-index: 20; left: 50%; bottom: 16px; width: min(716px, calc(100vw - 16px)); display: grid; grid-template-columns: 318px minmax(0, 1fr); gap: 18px; align-items: center; padding: 18px; background: var(--card); color: var(--ink); border: 1px solid var(--line); border-radius: 18px; box-shadow: 0 18px 50px rgba(6, 12, 22, .38); transform: translate(-50%, 0); transition: transform .45s cubic-bezier(.2, .9, .25, 1), opacity .3s; }
.lp.off { transform: translate(-50%, 46px); opacity: 0; visibility: hidden; transition: transform .35s, opacity .3s, visibility 0s .35s; }
.lp button { font: inherit; }
.lp :focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.lp-x { position: absolute; top: 10px; right: 10px; width: 32px; height: 32px; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--muted); cursor: pointer; }
.lp-x:hover { background: var(--accent-soft); color: var(--accent); }
.lp-x svg { width: 14px; height: 14px; display: block; margin: auto; }
.lp-side { min-width: 0; }
.lp-title { margin: 0; padding-right: 34px; font-family: var(--font-display); font-size: 19px; font-weight: 700; line-height: 1.35; }
.lp-by { margin: 0 0 10px; font-size: 13.5px; color: var(--muted); }
.lp-tv { position: relative; height: 200px; background: #0b0d10; }
.lp-tv iframe, .lp-tv > div { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; display: block; }
.lp-ctl { display: flex; align-items: center; gap: 12px; min-height: 42px; margin-top: 10px; }
.lp-play { display: inline-flex; align-items: center; gap: 8px; flex: none; padding: 7px 18px 7px 14px; border: 0; border-radius: 999px; background: var(--accent); color: var(--card); font-weight: 700 !important; font-size: 14.5px !important; cursor: pointer; }
.lp-play:hover { filter: brightness(1.08); }
.lp-play svg { width: 13px; height: 13px; fill: currentColor; }
.lp-play .st, .lp.on .lp-play .pl { display: none; }
.lp.on .lp-play .st { display: block; }
.lp-time { font-size: 13px; color: var(--muted); font-variant-numeric: tabular-nums; white-space: nowrap; }
.lp-msg { margin: 6px 0 0; font-size: 13px; line-height: 1.5; color: var(--ink); word-break: keep-all; }
.lp-msg:empty { display: none; }
.lp-msg a { color: var(--accent); font-weight: 700; }
@media (min-width: 1560px) { [data-screen="bridge"] .lp { left: calc((100vw - var(--side) - 740px) / 2); } }   /* 금문교 화면: 오른쪽 목록을 가리지 않게 사진 위로 */
/* 턴테이블 */
.lp-deck { position: relative; width: 100%; aspect-ratio: 300 / 250; border-radius: 12px; cursor: pointer;
  background: linear-gradient(178deg, rgba(255, 226, 180, .22), rgba(0, 0, 0, .28)), repeating-linear-gradient(91.2deg, rgba(52, 22, 6, .2) 0 1.5px, transparent 1.5px 5px, rgba(255, 200, 140, .07) 5px 7px, transparent 7px 13px), linear-gradient(96deg, #7d4a28, #925a33 30%, #7a4526 62%, #8b532e);
  box-shadow: inset 0 1px 0 rgba(255, 236, 205, .5), inset 0 -3px 6px rgba(30, 12, 2, .45), 0 8px 18px rgba(8, 6, 4, .35); }
.lp-top { position: absolute; inset: 3.4% 2.8% 7.4%; border-radius: 9px; background: linear-gradient(160deg, #f3ecdd, #ddd2bd); box-shadow: inset 0 1px 0 #fff, inset 0 0 0 1px rgba(96, 74, 44, .3), 0 1px 2px rgba(0, 0, 0, .35); }
.lp-platter { position: absolute; left: 6%; top: 8.4%; width: 66%; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle, transparent 68.4%, rgba(0, 0, 0, .3) 70.4%), repeating-conic-gradient(#f1f1ee 0 1.6deg, #85868a 1.6deg 3.2deg); box-shadow: 0 3px 8px rgba(20, 12, 4, .5), inset 0 0 0 1px rgba(70, 70, 74, .6); }
.lp-disc, .lp-sheen { position: absolute; inset: 3.1%; border-radius: 50%; }
.lp-disc { will-change: transform; box-shadow: 0 1px 3px rgba(0, 0, 0, .7);
  background: conic-gradient(from 10deg, rgba(255, 255, 255, .055), transparent 7%, transparent 47%, rgba(255, 255, 255, .045) 52%, transparent 60%),
    radial-gradient(circle closest-side, #17171b 0 45%, transparent 45.6%),
    radial-gradient(circle closest-side, transparent 61%, #26262b 61.4% 62.2%, transparent 62.6% 79%, #26262b 79.4% 80.2%, transparent 80.6% 97%, #2c2c31 97.6% 100%),
    repeating-radial-gradient(circle closest-side, #0a0a0c 0 .7%, #1c1c21 1.1% 1.5%); }
.lp-disc svg { position: absolute; inset: 31%; width: 38%; height: 38%; display: block; border-radius: 50%; }
.lp-sheen { pointer-events: none; background: conic-gradient(from 28deg, transparent, rgba(255, 255, 255, .26) 6%, transparent 13% 50%, rgba(255, 255, 255, .19) 57%, transparent 65%); -webkit-mask: radial-gradient(circle closest-side, transparent 39%, #000 40% 98%, transparent 99%); mask: radial-gradient(circle closest-side, transparent 39%, #000 40% 98%, transparent 99%); }
.lp-pin { position: absolute; left: 50%; top: 50%; width: 3.2%; aspect-ratio: 1; margin: -1.6%; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #fff, #a9abb0 55%, #5d5f65); }
.lp-rig { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
.lp-arm { transform-origin: 252px 54px; transform: rotate(var(--arm, 8deg)); transition: transform 1s cubic-bezier(.45, .05, .3, 1); filter: drop-shadow(-2px 4px 2px rgba(20, 12, 4, .4)); }
.lp-arm.track { transition-duration: .6s; transition-timing-function: linear; }
.lp-led { fill: #7b2a20; transition: fill .3s; }
.lp.on .lp-led { fill: #ff5a3c; filter: drop-shadow(0 0 3px #ff7a52); }
@media (max-width: 727px) {
  .lp { width: min(400px, calc(100vw - 16px)); bottom: 8px; grid-template-columns: minmax(0, 1fr); gap: 0; padding: 12px; }
  .lp-side { display: contents; }
  .lp-head { order: -1; padding-left: 2px; }
  .lp-by { margin-bottom: 8px; }
  .lp-deck { width: min(100%, 264px); margin: 0 auto 10px; }
  .lp-tv { order: 1; } .lp-ctl { order: 2; margin-top: 8px; } .lp-msg { order: 3; margin-top: 2px; }
}
@media (max-width: 727px) and (max-height: 720px) { .lp-deck { width: 188px; } }
@media (prefers-reduced-motion: reduce) { .lp, .lp.off, .lp-arm { transition: none; } }
@media print { .lp { display: none; } }`;

  const HTML = `
<div class="lp-deck">
  <div class="lp-top"></div>
  <div class="lp-platter">
    <div class="lp-disc"><svg viewBox="0 0 100 100" aria-hidden="true">
      <defs><path id="lpArcTop" d="M14 50a36 36 0 0 1 72 0"/><path id="lpArcLow" d="M9.5 50a40.5 40.5 0 0 0 81 0"/></defs>
      <circle cx="50" cy="50" r="50" fill="#0e6a8c"/><circle cx="50" cy="50" r="47" fill="none" stroke="#f3ecdd" stroke-width=".7"/>
      <path d="M8 58q14 4 24-15 18 25 38-5 6 12 22 17M6 60h88" fill="none" stroke="#f0835f" stroke-width="1.5"/><path fill="#f0835f" d="M30.5 41h3v25h-3zM68 36h4v31h-4z"/>
      <circle cx="50" cy="50" r="8" fill="#f3ecdd"/>
      <g fill="#f3ecdd" font-family="'Noto Sans KR', sans-serif" font-weight="700" text-anchor="middle">
        <text font-size="7.6" letter-spacing=".5"><textPath href="#lpArcTop" startOffset="50%">THE END OF THE WORLD</textPath></text>
        <text font-size="7.2" letter-spacing=".9"><textPath href="#lpArcLow" startOffset="50%">SKEETER DAVIS</textPath></text>
        <text x="50" y="79" font-size="6.4" font-weight="500">33⅓</text>
      </g></svg></div>
    <div class="lp-sheen"></div><i class="lp-pin"></i>
  </div>
  <svg class="lp-rig" viewBox="0 0 300 250" aria-hidden="true">
    <defs>
      <linearGradient id="lpTube" x1="0" x2="1"><stop offset="0" stop-color="#8d9096"/><stop offset=".45" stop-color="#fbfbfa"/><stop offset="1" stop-color="#7c7f85"/></linearGradient>
      <radialGradient id="lpKnob" cx=".38" cy=".32"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#c9cacb"/><stop offset="1" stop-color="#7d7f84"/></radialGradient>
    </defs>
    <circle cx="252" cy="54" r="24" fill="#cbbfa8" stroke="#a99a7e"/><circle cx="252" cy="54" r="15" fill="url(#lpKnob)" stroke="#77797d" stroke-width=".8"/>
    <circle cx="271" cy="203" r="10" fill="url(#lpKnob)" stroke="#8a8c90" stroke-width=".8"/><path d="M271 195v7" stroke="#55575c" stroke-width="1.6" stroke-linecap="round"/>
    <circle class="lp-led" cx="246" cy="203" r="3"/>
    <text x="24" y="226.5" font-size="7.8" fill="#7a6745" font-family="'Noto Sans KR', sans-serif" font-weight="500">이동현의 턴테이블</text>
    <text x="246" y="219" font-size="6" fill="#7a6745" text-anchor="middle" font-family="'Noto Sans KR', sans-serif">33</text><text x="271" y="222" font-size="6" fill="#7a6745" text-anchor="middle" font-family="'Noto Sans KR', sans-serif">회전</text>
    <g class="lp-arm">
      <rect x="244.5" y="20" width="15" height="19" rx="3" fill="#4b4d52"/><path d="M247 20v19M250.5 20v19M254 20v19M257 20v19" stroke="#2e3034" stroke-width=".8"/>
      <rect x="249.7" y="36" width="4.6" height="146" rx="2.3" fill="url(#lpTube)"/>
      <circle cx="252" cy="54" r="7.5" fill="url(#lpKnob)" stroke="#6e7075" stroke-width=".8"/>
      <g transform="rotate(12 252 180)"><path d="M246.5 178h11l-1.5 25q-4 3-8 0z" fill="#2b2d31"/><path d="M248.5 182h7l-.9 14h-5.2z" fill="#c8452f"/><path d="M257 184l6-3" stroke="#c9cacb" stroke-width="1.6" stroke-linecap="round"/></g>
    </g>
  </svg>
</div>
<div class="lp-side">
  <div class="lp-head"><p class="lp-title">The End of the World</p><p class="lp-by">Skeeter Davis · 1962</p></div>
  <div class="lp-tv"><div></div></div>
  <div class="lp-ctl">
    <button class="lp-play" type="button"><svg class="pl" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 .8v10.4L11 6z"/></svg><svg class="st" viewBox="0 0 12 12" aria-hidden="true"><path d="M1.5 1.5h9v9h-9z"/></svg><span>재생</span></button>
    <span class="lp-time">0:00</span>
  </div>
  <p class="lp-msg" role="status"></p>
</div>
<button class="lp-x" type="button" aria-label="LP 플레이어 닫기"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M1 1l12 12M13 1L1 13" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>`;

  /* 바늘 각도: 축(252,54)에서 판 중심(117,120)까지의 거리로 홈 위치를 계산한다 */
  const ARM = 149, DX = 117 - 252, DY = 120 - 54, FAR = Math.hypot(DX, DY), REST = 7;
  const armAt = part => {                           // part: 0(시작) ~ 1(끝)
    const r = 88 - part * 48;
    return Math.atan2(DY, DX) * 180 / Math.PI - Math.acos((ARM * ARM + FAR * FAR - r * r) / (2 * ARM * FAR)) * 180 / Math.PI - 90;
  };
  const mmss = s => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");

  let el, $, caller, player, ready = false, want = false, playing = false, spin, ramp = 0, watch = 0, hint = 0, api, block = 0;

  function build() {
    const st = document.createElement("style"); st.textContent = CSS; document.head.append(st);
    el = document.createElement("section"); el.className = "lp off"; el.id = "lp"; el.setAttribute("aria-label", "LP 플레이어"); el.innerHTML = HTML;
    document.body.append(el);
    $ = q => el.querySelector(q);
    $(".lp-play").onclick = $(".lp-deck").onclick = () => want ? stop() : play();
    $(".lp-x").onclick = close;
    document.addEventListener("keydown", e => { if (e.key === "Escape" && isOpen()) close(); });
    if (!calm && $(".lp-disc").animate) { spin = $(".lp-disc").animate([{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }], { duration: TURN, iterations: Infinity }); spin.pause(); }
    arm(REST);
  }
  const isOpen = () => !!el && !el.classList.contains("off");
  const arm = (deg, track) => { const a = $(".lp-arm"); a.classList.toggle("track", !!track); a.style.setProperty("--arm", deg.toFixed(2) + "deg"); };
  const say = html => { $(".lp-msg").innerHTML = html || ""; };

  /* 판은 천천히 돌기 시작하고 천천히 멈춘다 */
  function turn(on) {
    if (!spin) return;
    cancelAnimationFrame(ramp);
    const from = spin.playState === "running" ? spin.playbackRate : 0, to = on ? 1 : 0, t0 = performance.now(), ms = on ? 700 : 1300;
    if (from === to) return;
    if (on) { spin.playbackRate = Math.max(from, .02); spin.play(); }
    const step = now => {
      const t = Math.min(1, (now - t0) / ms), rate = from + (to - from) * (1 - (1 - t) ** 2);
      if (t < 1) { spin.playbackRate = Math.max(.02, rate); ramp = requestAnimationFrame(step); }
      else if (on) spin.playbackRate = 1; else spin.pause();
    };
    ramp = requestAnimationFrame(step);
  }
  function paint() {                                // 단추와 불은 '틀어 달라고 했는지'를 따른다
    el.classList.toggle("on", want);
    $(".lp-play span").textContent = want ? "정지" : "재생";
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
  const askTap = () => { if (want && !playing) { turn(false); say("브라우저가 소리를 막았어요. 위 영상의 재생 단추를 한 번 눌러 주세요."); } };

  function play() {
    want = true; block = 0; say(""); paint(); turn(true);
    clearTimeout(hint); hint = setTimeout(askTap, 9000);
    if (ready) return player.playVideo();
    if (player) return;                             // 준비되면 onReady에서 튼다
    loadApi().then(() => {
      if (player) return;
      player = new YT.Player($(".lp-tv > div"), {
        host: "https://www.youtube-nocookie.com", width: "100%", height: "200", videoId: VIDEO,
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
  function open() { el.offsetWidth; el.classList.remove("off"); if (caller) caller.setAttribute("aria-expanded", "true"); play(); $(".lp-play").focus({ preventScroll: true }); }
  function close() {
    if (!isOpen()) return;
    stop(); say(""); el.classList.add("off");
    if (caller) { caller.setAttribute("aria-expanded", "false"); caller.focus({ preventScroll: true }); }
  }

  window.LP = {
    toggle(btn) { if (!el) build(); caller = btn || caller; if (!isOpen()) open(); else if (want) stop(); else play(); },
    close,
    get state() { return { open: isOpen(), want, playing, ready }; }
  };
})();
