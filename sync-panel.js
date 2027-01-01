/* 첫 화면의 '학습 기록 합치기' 칸. 켜 둔 기기에서만 sync.js가 불러온다. 합치는 일은 모두 sync.js가 하고 여기서는 보여 주기만 한다 */
(() => {
  "use strict";
  const sync = window.CBTSync, place = document.getElementById("plan");
  if (!sync || !place || document.getElementById("rec")) return;
  const NAMES = {
    sanan: "산업안전기사", haz: "위험물산업기사", forklift: "지게차운전기능사",
    "mech-eng": "일반기계기사", "mech-ind": "기계설계산업기사", "mech-tech": "전산응용기계제도기능사",
    "elec-master": "전기기능장", "elec-eng": "전기기사", "elec-ind": "전기산업기사", "elec-tech": "전기기능사",
    "gas-eng": "가스기사", "gas-ind": "가스산업기사", "gas-tech": "가스기능사",
    "weld-eng": "용접기사", "weld-arc": "피복아크용접기능사", "weld-co2": "CO₂용접기능사",
    "energy-eng": "에너지관리기사", "energy-ind": "에너지관리산업기사", "energy-tech": "에너지관리기능사"
  };
  const WHY = {
    "auth/popup-blocked": "브라우저가 로그인 창을 막았어요. 한 번 더 누르거나 팝업을 허용해 주세요.",
    "auth/popup-closed-by-user": "로그인 창이 닫혔어요. 다시 눌러 주세요.",
    "auth/cancelled-popup-request": "로그인 창이 닫혔어요. 다시 눌러 주세요.",
    "auth/network-request-failed": "인터넷 연결을 확인하고 다시 눌러 주세요.",
    "auth/operation-not-supported-in-this-environment": "이 앱 안에서는 로그인할 수 없어요. 크롬이나 사파리에서 열어 주세요.",
    "auth/web-storage-unsupported": "브라우저가 저장을 막고 있어요. 시크릿 창이 아닌 보통 창에서 열어 주세요.",
    "auth/admin-restricted-operation": "지금은 허락된 계정만 쓸 수 있어요.",
    denied: "지금은 허락된 계정만 쓸 수 있어요. 로그인 정보는 남기지 않았어요."
  };
  const TROUBLE = {
    offline: "인터넷이 끊겨 있어요", rest: "무료 한도를 넘어 쉬는 중이에요", space: "이 기기의 저장 공간이 모자라요", wait: "잠시 뒤에 다시 합쳐요", again: "로그인이 풀렸어요", denied: "쓸 수 없는 계정이에요"
  };
  const style = document.createElement("style");
  style.textContent = `
.rec { margin-top: 0; }
.rec summary { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; cursor: pointer; list-style: none; border-radius: 6px; }
.rec summary::-webkit-details-marker { display: none; }
.rec summary b { font-size: 15.5px; }
.rec summary span { font-size: 13px; color: var(--muted); text-align: right; font-variant-numeric: tabular-nums; }
.rec summary span::after { content: ""; display: inline-block; width: 7px; height: 7px; margin: 0 2px 3px 9px; border: solid var(--accent); border-width: 0 2px 2px 0; transform: rotate(45deg); }
.rec[open] summary span::after { margin-bottom: -1px; transform: rotate(225deg); }
.rec summary:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
.rec-in { display: grid; gap: 10px; padding-top: 10px; }
.rec ul { margin: 0; padding: 0; list-style: none; border-top: 1px solid var(--line); font-size: 14px; font-variant-numeric: tabular-nums; }
.rec li { display: flex; justify-content: space-between; gap: 10px; padding: 5px 0; border-bottom: 1px solid var(--line); }
.rec li span { color: var(--muted); white-space: nowrap; }
.rec-b { display: flex; flex-wrap: wrap; gap: 6px; }
.planbox .rec-b .go, .planbox .rec-b .go:hover { background: var(--accent); border-color: var(--accent); color: var(--card); }
.planbox .rec-b button:disabled { opacity: .55; cursor: default; }
.planbox .rec-say { color: var(--ink); font-weight: 700; }
.rec-say:empty { display: none; }`;
  document.head.append(style);

  const box = document.createElement("details");
  box.className = "planbox rec"; box.id = "rec";
  box.innerHTML = `<summary><b>학습 기록 합치기</b><span></span></summary><div class="rec-in"><p class="rec-who"></p><ul></ul><p class="rec-sum"></p><div class="rec-b"></div><p class="rec-say" role="status"></p><p class="rec-tip"></p></div><input type="file" accept=".json,application/json" hidden>`;
  place.after(box);
  const $ = q => box.querySelector(q), say = t => { $(".rec-say").textContent = t; };
  const ago = ts => {
    const s = (Date.now() - ts) / 1000, d = new Date(ts), two = n => String(n).padStart(2, "0");
    return !ts ? "" : s < 60 ? "방금 합쳤어요" : s < 3600 ? `${Math.floor(s / 60)}분 전에 합쳤어요` : `${d.getMonth() + 1}월 ${d.getDate()}일 ${two(d.getHours())}:${two(d.getMinutes())}에 합쳤어요`;
  };
  let working = false, unready = "";
  const BTN = {
    login: () => `<button class="go" type="button" data-do="login"${working || !sync.view.ready ? " disabled" : ""}>${working ? "로그인하는 중…" : sync.view.ready || unready ? "구글로 로그인" : "준비하는 중…"}</button>`,
    now: () => `<button class="go" type="button" data-do="now"${sync.view.busy ? " disabled" : ""}>${sync.view.busy ? "합치는 중…" : "지금 합치기"}</button>`,
    save: () => `<button type="button" data-do="save">파일로 내려받기</button>`,
    open: () => `<button type="button" data-do="open">파일에서 불러오기</button>`,
    logout: () => `<button type="button" data-do="logout">로그아웃</button>`
  };
  function draw() {
    const v = sync.view, { list, all } = sync.sums(), focus = box.contains(document.activeElement) && document.activeElement.dataset.do;
    $("summary span").textContent = v.busy ? "합치는 중…" : v.trouble ? TROUBLE[v.trouble] || "" : v.on ? ago(v.at) || "켜져 있어요" : "로그인 전";
    $(".rec-who").textContent = v.on ? `${v.who} 계정으로 합치고 있어요. 문제를 풀면 1분쯤 뒤에 저절로 올라가요.`
      : "구글 계정으로 로그인해 두면 PC와 휴대폰에서 푼 기록이 저절로 합쳐져요. 기록은 지금처럼 이 기기에도 그대로 남아요.";
    $("ul").hidden = !list.length;
    $("ul").innerHTML = list.map(() => "<li><b></b><span></span></li>").join("");
    [...box.querySelectorAll("li")].forEach((li, i) => {
      li.firstChild.textContent = NAMES[list[i].id] || "기타 (" + list[i].id + ")";
      li.lastChild.textContent = `푼 문제 ${list[i].solved.toLocaleString("ko-KR")} · 오답 ${list[i].wrong.toLocaleString("ko-KR")}`;
    });
    $(".rec-sum").textContent = `이 기기의 기록: 푼 문제 ${all.solved.toLocaleString("ko-KR")}개 · 모의고사 ${all.mocks}번 · 북마크 ${all.marks}개` + (v.on ? "\n다른 기기에서도 이 숫자가 같으면 다 합쳐진 거예요." : "");
    $(".rec-b").innerHTML = (v.on ? ["now", "save", "open", "logout"] : ["login", "save", "open"]).map(k => BTN[k]()).join("");
    $(".rec-tip").textContent = "같은 문제를 두 기기에서 풀었으면 나중에 푼 기록이 남아요. 이어서 풀기 위치, 타이머, 제어판 배선·회로도 그림, Gemini 키는 합치지 않고 기기마다 따로 둬요.";
    if (focus) { const b = $(`[data-do="${focus}"]`) || $(".rec-b button"); if (b) b.focus(); }
  }
  function prepare() {
    if (sync.view.on || sync.view.ready) return;
    unready = ""; draw();
    sync.prepare().then(draw, () => { unready = "1"; say("로그인 도구를 불러오지 못했어요. 인터넷 연결을 확인하고 새로고침해 주세요."); draw(); });
  }
  const DO = {
    async login() {
      working = true; say(""); draw();
      const had = sync.sums().all.solved;
      try {
        const ok = await sync.login(), came = sync.sums().all.solved - had;
        say(!ok ? "로그인했어요. 기록은 잠시 뒤에 합쳐요." : came ? `로그인했어요. 다른 기기에서 푼 ${came.toLocaleString("ko-KR")}문제가 들어왔어요.` : "로그인하고 이 기기의 기록을 올렸어요. 다른 기기에서도 로그인하면 이 기록이 나와요.");
      }
      catch (e) { say(WHY[e.code] || `로그인하지 못했어요 (${e.code || e.message}).`); }
      working = false;
    },
    async now() { say(""); if (await sync.now()) say("합쳤어요."); },
    save() { say(sync.toFile() ? "이 기기의 기록을 파일로 내려받았어요." : "아직 내려받을 기록이 없어요."); },
    open() { $("input").click(); },
    async logout() { await sync.logout(); say("로그아웃했어요. 기록은 이 기기와 구글에 그대로 있어요."); prepare(); }
  };
  box.addEventListener("click", async e => {
    const b = e.target.closest("[data-do]"); if (!b) return;
    try { await DO[b.dataset.do](); } catch (err) { say("하지 못했어요. 잠시 뒤에 다시 눌러 주세요."); }
    draw();
  });
  $("input").onchange = async e => {
    const f = e.target.files[0]; e.target.value = ""; if (!f) return;
    try { const n = await sync.fromFile(f); say(n ? `파일에 있던 기록을 이 기기의 기록에 더했어요 (${n}가지).` : "파일에 있는 기록이 이 기기에 이미 다 있어요."); }
    catch (err) { say("이 사이트에서 내려받은 기록 파일이 아니에요."); }
    draw();
  };
  box.addEventListener("toggle", () => { if (box.open) { draw(); prepare(); } });
  sync.onpaint = draw;
  setInterval(() => { if (!document.hidden) draw(); }, 30000);
  draw();
  if (!sync.view.on) box.open = true;
})();
