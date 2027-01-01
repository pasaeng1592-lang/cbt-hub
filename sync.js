/* 학습 기록 합치기 — 여러 기기에서 푼 기록을 구글 계정으로 하나로 합친다. 모든 문제집이 이 파일 하나를 같이 쓴다.
   - 켜 둔 기기에서만 움직인다. 켜 두지 않은 기기에서는 곧바로 끝나고, 화면도 인터넷도 건드리지 않는다.
   - 기록은 지금처럼 이 기기에 먼저 남는다. 합치기가 실패해도 기록은 그대로이고 다음에 다시 합친다.
   - 늘 '받아서 → 합쳐서 → 올린다'. 한쪽 기록으로 다른 쪽을 덮어쓰지 않는다.
   - 합치는 것: 푼 기록, 모의고사 결과, 북마크·형광펜, 개념·기초 확인, AICE 답안, 제어판 연습 시간
   - 합치지 않는 것: Gemini 키, 화면 설정, 이어서 풀기 위치, 타이머, 제어판 배선·회로도 그림
   저장 모양과 Firebase 설정은 README의 '학습 기록 합치기'에 적어 두었다. */
(() => {
  "use strict";

  /* ---------- 1. 무엇을 어떻게 합치나 ---------- */
  const obj = v => v && typeof v === "object" && !Array.isArray(v) ? v : {};
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined;
  const num = v => Number.isFinite(+v) ? +v : 0;
  const okId = k => /^[\w.:-]{1,100}$/.test(k) && k !== "__proto__";   // 회차·문제·개념 번호에 쓰는 글자만 받는다
  const json = t => { try { return JSON.parse(t); } catch (e) { return null; } };
  const both = (a, b) => new Set([...Object.keys(a), ...Object.keys(b)]);
  const count = o => Object.keys(o).length;
  /* 적힌 순서가 달라도 내용이 같으면 같은 글자가 된다 */
  const flat = v => Array.isArray(v) ? "[" + v.map(flat).join() + "]"
    : v && typeof v === "object" ? "{" + Object.keys(v).sort().map(k => JSON.stringify(k) + ":" + flat(v[k])).join() + "}"
    : JSON.stringify(v === undefined ? null : v);
  /* 칸마다 fn으로 다듬고, 쓸 수 없는 칸(undefined)은 뺀다 */
  function pick(v, fn) {
    const out = {};
    for (const k of Object.keys(obj(v))) { const x = okId(k) ? fn(v[k], k) : undefined; if (x !== undefined) out[k] = x; }
    return out;
  }
  /* 지운 것까지 맞추는 합치기. old는 지난번에 합친 모습이라, 거기서 달라진 쪽을 따른다.
     양쪽이 다 달라졌으면 남아 있는 쪽을, 둘 다 남아 있으면 choose가 고른 것을 쓴다 */
  function join3(mine, cloud, old, choose) {
    const out = {}, text = v => v === undefined ? undefined : flat(v);
    for (const k of both(mine, cloud)) {
      const a = own(mine, k), b = own(cloud, k), A = text(a), B = text(b), O = text(own(old, k));
      const v = A === B || A === O ? b : B === O ? a : a === undefined ? b : b === undefined ? a : choose(a, b);
      if (v !== undefined) out[k] = v;
    }
    return out;
  }
  /* 푼 기록 한 칸은 [푼 횟수, 맞힌 횟수, 마지막 정답, 시각, 고른 답]. 같은 문제는 나중에 푼 쪽이 이기고 횟수는 큰 쪽을 쓴다 */
  function later(a, b) {
    if (!a || !b) return a || b;
    const last = e => e[2] * 10 + (e[4] || 0), w = (a[3] > b[3] || (a[3] === b[3] && last(a) >= last(b)) ? a : b).slice();
    w[0] = Math.max(a[0], b[0]); w[1] = Math.max(a[1], b[1]);
    return w;
  }
  const byPlace = (x, y) => x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : x[1] - y[1];
  const answer = x => {
    const e = {};
    if (/^(ok|ng)$/.test(obj(x).status)) e.status = x.status;
    if (typeof obj(x).code === "string") e.code = x.code.slice(0, 20000);
    return count(e) ? e : undefined;
  };

  /* open: 이 기기에 적힌 모양 → 합칠 모양, save: 합친 모양 → 이 기기에 적을 모양 (나머지 칸은 그대로 둔다)
     clean: 밖에서 온 것 다듬기, split·unite: 구글에 올리는 조각으로 나누고 모으기 (푼 기록은 회차마다 한 조각) */
  const KINDS = {
    hist: {
      open: v => pick(v, box => {
        const q = pick(box, (e, n) => /^\d+$/.test(n) && Array.isArray(e) && e.length > 2
          ? [num(e[0]), num(e[1]), e[2] ? 1 : 0, num(e[3])].concat(e.length > 4 ? num(e[4]) : []) : undefined);
        return count(q) ? q : undefined;
      }),
      join(a, b) {
        const out = {};
        for (const r of both(a, b)) {
          const x = own(a, r) || {}, y = own(b, r) || {};
          out[r] = {};
          for (const n of both(x, y)) out[r][n] = later(own(x, n), own(y, n));
        }
        return out;
      },
      save: m => m,
      size: m => Object.values(m).reduce((n, box) => n + count(box), 0),
      split: m => { const p = {}; for (const r of Object.keys(m)) p[r] = flat(m[r]); return p; },
      unite: p => KINDS.hist.open(pick(p, json))
    },
    mock: {
      open(v) {
        const by = new Map();
        for (const x of Array.isArray(v) ? v : []) if (x && num(x.ts) > 0) {
          by.set(x.ts, pick(x, y => /^(number|boolean)$/.test(typeof y) ? y : Array.isArray(y) ? y.map(num) : undefined));
        }
        return [...by.values()].sort((x, y) => x.ts - y.ts).slice(-30);
      },
      join: (a, b) => KINDS.mock.open(a.concat(b)),
      save: m => m,
      size: m => m.length
    },
    tools: {
      none: { b: {}, h: {} },
      open: v => ({
        b: pick(obj(v).b, t => num(t) > 0 ? num(t) : undefined),
        h: pick(obj(v).h, list => {
          const a = (Array.isArray(list) ? list : [])
            .filter(x => Array.isArray(x) && x.length > 4 && /^[a-z]\w{0,3}$/.test(x[0]) && num(x[2]) > num(x[1]) && /^[a-z]$/.test(x[3]))
            .map(x => [x[0], num(x[1]), num(x[2]), x[3], String(x[4])]).sort(byPlace);
          return a.length ? a : undefined;
        })
      }),
      join: (a, b, old) => ({
        b: join3(a.b, b.b, old.b, Math.max),
        h: join3(a.h, b.h, old.h, (x, y) => x.concat(y.filter(k => !x.some(m => m[0] === k[0] && m[1] < k[2] && k[1] < m[2]))).sort(byPlace))
      }),
      save: (m, was) => Object.assign({ t: null }, obj(was), m),
      size: m => count(m.b) + count(m.h)
    },
    set: {
      none: {},
      open: v => pick(Array.isArray(v) ? Object.fromEntries(v.map(x => [String(x), 1])) : v, x => x ? 1 : undefined),
      join: (a, b, old) => join3(a, b, old, () => 1),
      save: m => Object.keys(m),
      size: count
    },
    intro: {
      none: { at: "", results: {} },
      open: v => ({ at: okId(String(obj(v).at || "")) ? String(v.at) : "", results: pick(obj(v).results, x => !!x) }),
      join: (a, b, old) => ({ at: a.at && a.at !== old.at ? a.at : b.at || a.at, results: join3(a.results, b.results, old.results, (x, y) => x || y) }),
      save: (m, was) => Object.assign({}, obj(was), m.at ? m : { results: m.results }),
      size: m => count(m.results) + (m.at ? 1 : 0)
    },
    aice: {
      none: {},
      open(v) {
        const out = {};
        for (const s of Object.keys(obj(v))) for (const n of Object.keys(obj(v[s]))) out[s + ":" + n] = v[s][n];
        return KINDS.aice.clean(out);
      },
      clean: v => pick(v, answer),
      join: (a, b, old) => join3(a, b, old, x => x),
      save(m) {
        const out = {};
        for (const k of Object.keys(m)) { const i = k.lastIndexOf(":"), s = k.slice(0, i); (out[s] = own(out, s) || {})[k.slice(i + 1)] = m[k]; }
        return out;
      },
      size: count
    },
    recs: {
      none: {},
      open: v => KINDS.recs.clean(Object.fromEntries((Array.isArray(obj(v).recs) ? v.recs : []).map(x => [String(num(obj(x).at)), x]))),
      clean: v => pick(v, (x, at) => num(at) > 0 && num(obj(x).ms) > 0 ? { pn: num(x.pn), ms: num(x.ms), at: num(at), sc: String(x.sc || ""), mode: x.mode === "up" ? "up" : "down" } : undefined),
      join: (a, b, old) => join3(a, b, old, x => x),
      save: (m, was) => Object.assign({}, obj(was), { recs: Object.values(m).sort((x, y) => y.at - x.at).slice(0, 40) }),
      size: count
    }
  };
  for (const K of Object.values(KINDS)) {
    K.clean = K.clean || K.open;
    K.split = K.split || (m => ({ v: flat(m) }));
    K.unite = K.unite || (p => K.clean(json(own(p, "v"))));
  }
  const RULES = [
    [/^[a-z0-9-]+-quiz-h-v1$/, "hist"], [/^[a-z0-9-]+-quiz-mock-v1$/, "mock"], [/^cbt-tools-v1-[\w-]+$/, "tools"],
    [/^cbt-concept-done-[\w-]+$/, "set"], [/^cbt-intro-v1-[\w-]+$/, "intro"], [/^aice-state-v1$/, "aice"], [/^jgg-panel-sim-v2-timer$/, "recs"]
  ];
  const kindOf = key => { const r = RULES.find(([re]) => re.test(key)); return r ? KINDS[r[1]] : null; };
  /* old로 삼을 지난번 모습. 한쪽이 갑자기 텅 비었으면 지운 것이 아니라 잃어버린 것으로 보고, 지우지 않고 더하기만 한다 */
  function oldOf(K, old, mine, cloud, here) {
    if (!K.none) return null;
    const o = old ? K.clean(old) : K.none;
    return !here || (K.size(o) > 7 && (!K.size(mine) || !K.size(cloud))) ? K.none : o;
  }

  if (typeof document === "undefined") { module.exports = { KINDS, kindOf, join3, later, flat, oldOf }; return; }   // 시험할 때

  /* ---------- 2. 이 기기에 적어 두는 것 ---------- */
  const ME = "cbt-sync-v1", OLD = "cbt-sync-base-v1", BEFORE = "cbt-sync-before-v1";
  const read = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  /* show 단추를 보일지, on 합치는 중인지, uid·who 로그인한 계정, seen 어디까지 받았는지, at 마지막으로 합친 때,
     lh 기록마다 마지막으로 합친 모습의 지문, rest 한도를 넘어 쉬는 때 */
  const load = () => Object.assign({ show: 0, on: 0, uid: "", who: "", seen: "", at: 0, lh: {}, rest: 0 }, obj(json(read(ME))));
  let st = load();
  const keep = () => { try { localStorage.setItem(ME, JSON.stringify(st)); } catch (e) {} };
  const me = document.currentScript, panel = me && "panel" in me.dataset;
  if (panel && /[?&]sync\b/.test(location.search)) {   // 첫 화면 주소 끝에 ?sync를 붙여 열면 그 기기에 단추가 생긴다
    st.show = 1; keep();
    history.replaceState(null, "", location.pathname + location.hash);
  }
  if (!st.show && !st.on) return;

  const keysHere = () => Object.keys(localStorage).filter(kindOf).sort();
  const openHere = key => kindOf(key).open(json(read(key)));
  function hash(text) {   // 53비트 지문 (cyrb53)
    let a = 0xdeadbeef, b = 0x41c6ce57;
    for (let i = 0; i < text.length; i++) { const c = text.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
    b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
  }
  const print = parts => hash(flat(parts));
  /* 지난번에 합친 뒤로 달라진 기록 */
  const looked = new Map();
  function changed() {
    return keysHere().filter(key => {
      const raw = read(key); let was = looked.get(key);
      if (!was || was.raw !== raw) looked.set(key, was = { raw, h: print(kindOf(key).split(openHere(key))) });
      return was.h !== st.lh[key];
    });
  }

  /* ---------- 3. 구글 로그인과 저장소 (Firebase 무료 요금제) ----------
     아래 값은 비밀번호가 아니라 누구에게나 보이는 웹 앱 번호다. 누가 읽고 쓸 수 있는지는 Firestore 규칙이 정한다. */
  const APP = { apiKey: "AIzaSyAgL_OnFAeIZyr8z-VeaM0Ylt23NEMnU5A", authDomain: "cbt-records.firebaseapp.com", projectId: "cbt-records", appId: "1:938103341040:web:505db152e632b68463e735" };
  const SDK = "https://www.gstatic.com/firebasejs/13.5.1/";
  const ROOT = `projects/${APP.projectId}/databases/(default)/documents`, DOCS = "https://firestore.googleapis.com/v1/" + ROOT;
  let A = null, auth = null, user = null, loading = null;
  function loadAuth(forLogin) {
    return loading = loading || (async () => {
      const [app, a] = await Promise.all([import(SDK + "firebase-app.js"), import(SDK + "firebase-auth.js")]);
      const opt = { persistence: [a.indexedDBLocalPersistence, a.browserLocalPersistence] };
      if (forLogin) opt.popupRedirectResolver = a.browserPopupRedirectResolver;   // 로그인 창을 미리 준비해 휴대폰에서 막히지 않게
      const at = a.initializeAuth(app.initializeApp(APP), opt);
      at.languageCode = "ko";
      await at.authStateReady();
      A = a; auth = at; user = at.currentUser;
      a.onAuthStateChanged(at, u => { user = u; if (!u && st.on && !leaving) lost(); });
    })().catch(e => { loading = null; throw e; });
  }
  const fail = (code, more) => Object.assign(new Error(code), { code }, more);
  async function api(path, body, hurry) {
    const text = body && JSON.stringify(body);
    for (let i = 0; ; i++) {
      if (!user) throw fail("UNAUTHENTICATED");
      const token = await user.getIdToken(i > 0), stop = new AbortController(), clock = setTimeout(() => stop.abort(), 25000);
      let r, j;
      try {
        r = await fetch(DOCS + path, {
          method: body ? "POST" : "GET", body: text, signal: stop.signal,
          headers: Object.assign({ Authorization: "Bearer " + token }, body ? { "Content-Type": "application/json" } : {}),
          keepalive: !!hurry && !!text && new Blob([text]).size < 60000   // 화면을 닫는 중에도 끝까지 보낸다
        });
        j = await r.json().catch(() => null);
      } catch (e) { throw fail("OFFLINE"); } finally { clearTimeout(clock); }
      const err = obj((Array.isArray(j) ? obj(j[0]) : obj(j)).error);
      if (r.ok && !err.status) return j;
      if (r.status === 401 && !i) continue;
      throw fail(err.status || "HTTP_" + r.status);
    }
  }
  const NONE = { u: "", p: {} };
  function docOf(d) {
    const f = obj(d.fields), p = {}, map = obj(obj(obj(f.p).mapValue).fields);
    for (const k of Object.keys(map)) if (typeof obj(map[k]).stringValue === "string") p[k] = map[k].stringValue;
    return { key: d.name.split("/").pop(), name: d.name, u: d.updateTime, s: obj(f.s).timestampValue, p };
  }
  async function getDoc(key) {
    try { return docOf(await api(`/users/${user.uid}/keys/${key}`)); } catch (e) { if (e.code === "NOT_FOUND") return NONE; throw e; }
  }
  /* 달라진 조각만 올린다. 그사이 다른 기기가 올렸으면(u가 다르면) 구글이 받지 않으므로 다시 받아 합친다 */
  async function put(key, parts, names, u, hurry) {
    const fields = {};
    for (const n of names) fields[n] = { stringValue: parts[n] };
    const j = await api(":commit", { writes: [{
      update: { name: `${ROOT}/users/${user.uid}/keys/${key}`, fields: { p: { mapValue: { fields } } } },
      updateMask: { fieldPaths: names.map(n => "p.`" + n + "`") },
      updateTransforms: [{ fieldPath: "s", setToServerValue: "REQUEST_TIME" }],
      currentDocument: u ? { updateTime: u } : { exists: false }
    }] }, hurry);
    return j.writeResults[0].updateTime;
  }

  /* ---------- 4. 합치기 ---------- */
  const cloud = new Map();   // 기록 이름 → 구글에 있는 모습. null은 다시 받아야 한다는 뜻
  let full = false, busy = false, again = "", pulled = 0, joined = 0, fails = 0, waitUntil = 0, trouble = "", leaving = false;
  const nap = ms => new Promise(ok => setTimeout(ok, ms));

  /* 지난번 뒤로 바뀐 것만 받는다. 거의 같은 때 올라온 것을 놓치지 않게 90초 겹쳐 묻는다 */
  async function pull(keys) {
    let last = null, seen = st.seen;
    const q = { from: [{ collectionId: "keys" }], orderBy: [{ field: { fieldPath: "s" } }, { field: { fieldPath: "__name__" } }], limit: 30 };
    if (st.seen) q.where = { fieldFilter: { field: { fieldPath: "s" }, op: "GREATER_THAN_OR_EQUAL", value: { timestampValue: new Date(Date.parse(st.seen.slice(0, 19) + "Z") - 90000).toISOString() } } };
    for (;;) {
      if (last) q.startAt = { before: false, values: [{ timestampValue: last.s }, { referenceValue: last.name }] };
      const rows = (await api(`/users/${user.uid}:runQuery`, { structuredQuery: q })).filter(r => r.document).map(r => docOf(r.document));
      for (const d of rows) if (kindOf(d.key)) { cloud.set(d.key, d); keys.add(d.key); }
      if (rows.length) { last = rows[rows.length - 1]; seen = last.s; }
      if (rows.length < q.limit) break;
    }
    if (!st.seen) full = true;   // 모두 받아 봤으니, 받은 것에 없으면 구글에도 없다
    pulled = Date.now();
    return seen;
  }
  function setOld(key, K, model) {
    if (!K.none) return;
    const all = obj(json(read(OLD)));
    all[key] = model;
    localStorage.setItem(OLD, JSON.stringify(all));
  }
  /* 기록 하나를 합친다. 이 기기의 기록이 달라졌으면 true */
  async function joinKey(key, hurry) {
    const K = kindOf(key);
    let moved = false;
    for (let i = 0; i < 6; i++) {
      let c = cloud.get(key);
      if (!c) { c = full && c !== null ? NONE : await getDoc(key); cloud.set(key, c); }
      /* 여기부터 올리기 전까지는 한 번에 끝나서, 그사이 푼 문제가 빠지지 않는다 */
      const raw = read(key), mine = K.open(json(raw)), theirs = K.unite(c.p);
      const now = c.u ? K.join(mine, theirs, oldOf(K, own(obj(json(read(OLD))), key), mine, theirs, raw !== null)) : mine, parts = K.split(now);
      if (flat(parts) !== flat(K.split(mine))) {
        localStorage.setItem(key, JSON.stringify(K.save(now, json(raw))));
        toPage(key, now); moved = true;
      }
      const names = Object.keys(parts).filter(n => parts[n] !== own(c.p, n));
      const done = () => { setOld(key, K, now); st.lh[key] = print(parts); keep(); return moved; };
      if (!names.length || (!c.u && !K.size(now))) return done();
      setOld(key, K, theirs);
      try {
        const u = await put(key, parts, names, c.u, hurry);
        cloud.set(key, { u, p: Object.assign({}, c.p, parts) });
        return done();
      } catch (e) {
        if (e.code === "INVALID_ARGUMENT") { console.warn("합치지 못한 기록", key); return done(); }
        if (!/^(ABORTED|ALREADY_EXISTS|FAILED_PRECONDITION|NOT_FOUND)$/.test(e.code)) throw e;
        cloud.set(key, null);
        if (i) await nap(300 * i * Math.random());
      }
    }
    throw fail("ABORTED");
  }
  async function work(why) {
    st = load();   // 다른 탭이 바꿔 둔 것을 다시 읽는다
    if (!st.on || !user || user.uid !== st.uid) return false;
    if (st.at !== joined) {   // 그사이 다른 탭이 합쳤으면 이 탭이 기억하는 구글 쪽 모습은 낡은 것이다
      full = false;
      for (const k of [...cloud.keys()]) if (kindOf(k).none) cloud.delete(k);
    }
    const keys = new Set(), moved = [];
    let seen = "";
    if (why !== "hide" && (why !== "push" || Date.now() - pulled > 3e5)) seen = await pull(keys);
    for (const k of changed()) keys.add(k);
    if (why === "hide") await Promise.all([...keys].map(async k => { if (await joinKey(k, true)) moved.push(k); }));   // 닫히기 전에 한꺼번에 보낸다
    else for (const k of keys) if (await joinKey(k)) moved.push(k);
    if (seen) st.seen = seen;
    st.at = joined = Date.now(); keep();
    if (moved.length) refresh(moved);
    return true;
  }
  /* 탭을 여러 개 열어도 한 번에 한 곳만 합친다. 다른 탭이 오래 붙잡고 있으면 그냥 한다 (겹쳐도 기록은 안전하다) */
  async function alone(fn) {
    for (let i = 0; navigator.locks && i < 4; i++) {
      let mine = false;
      const r = await navigator.locks.request("cbt-sync", { ifAvailable: true }, lock => { if (lock) { mine = true; return fn(); } });
      if (mine) return r;
      await nap(1500);
    }
    return fn();
  }
  const resting = () => Date.now() < Math.max(waitUntil, st.rest);
  /* 화면을 덮거나 닫는 순간. 곧 멈출 수 있으니 차례를 기다리지 않고 바로 보낸다. 못 보내면 다음에 열 때 올린다 */
  let bidding = false;
  function bye() {
    if (bidding || !st.on || !user || resting() || !changed().length) return;
    bidding = true;
    work("hide").catch(() => {}).then(() => { bidding = false; paint(); });
  }
  async function run(why) {
    const asked = why === "login" || why === "click";
    if (!st.on || !user) return false;
    if (busy) { again = again || why; return false; }
    if (!asked && resting()) return false;
    busy = true; paint();
    let ok = false;
    try {
      ok = await alone(() => work(why));
      trouble = ""; fails = 0; waitUntil = 0;
      if (st.rest) { st.rest = 0; keep(); }
    } catch (e) {
      trouble = e.code === "PERMISSION_DENIED" ? "denied" : e.code === "RESOURCE_EXHAUSTED" ? "rest" : /OFFLINE|network/.test(e.code) ? "offline" : e.name === "QuotaExceededError" ? "space" : "wait";
      if (trouble === "rest") { st.rest = Date.now() + 36e5; keep(); }
      waitUntil = Date.now() + Math.min(9e5, 3e4 * 2 ** fails++);
      console.warn("기록 합치기", e.code || e);
    }
    busy = false; paint();
    if (again) { const w = again; again = ""; if (ok) run(w === "login" ? "push" : w); }
    return ok;
  }

  /* ---------- 5. 열려 있는 문제집 화면 ---------- */
  const $ = id => document.getElementById(id);
  /* 화면이 이미 읽어 둔 기록(H·MOCK·ST·TMR)에도 바로 넣는다. 넣지 않으면 다음 문제를 풀 때 옛 기록으로 덮어쓴다 */
  function toPage(key, m) {
    try {
      if (typeof LS !== "undefined" && key === LS.h && typeof H !== "undefined") {
        for (const r of Object.keys(m)) { const box = H[r] = H[r] || {}; for (const n of Object.keys(m[r])) box[n] = later(box[n], m[r][n]); }
      } else if (typeof LS !== "undefined" && key === LS.m && typeof MOCK !== "undefined") MOCK = KINDS.mock.join(MOCK, m);
      else if (key === "aice-state-v1" && typeof ST !== "undefined") { const v = KINDS.aice.save(m); for (const s of Object.keys(v)) ST[s] = Object.assign({}, ST[s], v[s]); }
      else if (key === "jgg-panel-sim-v2-timer" && typeof TMR !== "undefined") { TMR.recs = KINDS.recs.save(m).recs; if ($("tmrRecs")) window.tmrRenderRecs(); }
    } catch (e) { console.warn(e); }
  }
  /* 첫 화면을 보고 있으면 다시 그린다. 글을 쓰는 중이거나 문제를 푸는 중이면 그대로 두고, 가려진 탭은 다시 볼 때 그린다 */
  let stale = false;
  function refresh(keys) {
    document.dispatchEvent(new CustomEvent("cbt-sync", { detail: { keys } }));
    if (stale = document.hidden) return;
    const home = $("home"), on = document.activeElement;
    if (!home || home.hidden || typeof window.renderHome !== "function" || (on && /^(INPUT|TEXTAREA|SELECT)$/.test(on.tagName))) return;
    if (typeof ALL !== "undefined" && !ALL.length) return;   // 문제를 아직 불러오는 중
    try { window.renderHome(); } catch (e) { console.warn(e); }
  }
  let chipOn = false;
  const ill = () => trouble || (st.rest > Date.now() ? "rest" : "");
  function paint() {
    if (door.onpaint) door.onpaint();
    const box = $("save"), text = $("saveText");
    if (!box || !text || (!st.on && !chipOn)) return;
    chipOn = !!st.on;
    const [s, t] = !st.on ? ["local", "이 기기에 자동 저장"] : busy ? ["connecting", "기록 합치는 중…"]
      : ill() ? ["wait", "이 기기에 저장됨 · 합치기는 잠시 뒤에"] : changed().length ? ["local", "이 기기에 저장됨 · 곧 올려요"] : ["db", "구글 계정에도 저장됨"];
    box.dataset.s = s; text.textContent = t;
  }
  function after(name, fn) {
    const f = window[name];
    if (typeof f === "function") window[name] = function () { const r = f.apply(this, arguments); try { fn(); } catch (e) {} return r; };
  }
  let soonT = 0, since = 0, started = false;
  /* 첫 문제를 풀면 구글 쪽 모습을 미리 받아 둔다. 그래야 곧바로 화면을 닫아도 바로 보낼 수 있다 */
  function warm() {
    const k = typeof LS !== "undefined" && LS.h;
    if (!k || !st.on || !user || resting() || cloud.get(k)) return;
    getDoc(k).then(c => { if (!cloud.get(k)) cloud.set(k, c); }, () => {});
  }
  const soon = ms => { clearTimeout(soonT); soonT = setTimeout(() => { if (changed().length) run("push"); }, ms); };
  function tick() {
    if (document.hidden || !st.on) return;
    if (!user) { begin(); return; }
    const now = Date.now();
    if (!changed().length) since = 0;
    else if (!since) since = now;
    else if (now - since >= 45000) { since = 0; run("push"); }   // 쉬지 않고 풀면 1분쯤마다 한 번씩
    if (now - pulled > 3e5) run("load");
  }
  function watch() {
    if (started) return;
    started = true;
    after("loadCert", paint);
    after("setSave", paint);
    after("record", warm);
    after("showHome", () => { paint(); soon(2000); });
    after("showResult", () => soon(2000));
    setInterval(tick, 15000);
    document.addEventListener("visibilitychange", () => {
      if (!st.on) return;
      if (document.hidden) { bye(); return; }
      if (stale) refresh([]);
      if (Date.now() - pulled > 60000) run("load");
    });
    window.addEventListener("pagehide", bye);
    window.addEventListener("online", () => { waitUntil = 0; if (st.on) (user ? run("load") : begin()); });
    window.addEventListener("storage", e => {   // 다른 탭에서 풀거나 합친 기록
      if (e.key === ME) { const was = st.on; st = load(); if (was !== st.on) { if (st.on) begin(); paint(); } return; }
      const K = e.key && e.newValue && st.on && kindOf(e.key);
      if (K) { toPage(e.key, K.open(json(e.newValue))); refresh([e.key]); }
    });
  }
  let beginning = false;
  async function begin() {   // 켜 둔 기기에서 화면을 열 때마다
    if (beginning || !st.on) return;
    beginning = true; watch(); paint();
    const fresh = !auth;
    try {
      await loadAuth(false);
      for (let i = 0; !fresh && !user && i < 10; i++) await nap(500);   // 다른 탭에서 막 로그인했으면 이 탭에 전해질 때까지 기다린다
      if (user && user.uid === st.uid) { trouble = ""; await run("load"); } else if (fresh) lost();
    } catch (e) { trouble = "offline"; paint(); }
    beginning = false;
  }
  function lost() { st = load(); st.on = 0; trouble = "again"; keep(); paint(); }   // 로그인이 풀렸다. 기록은 이 기기에 그대로 있다

  /* ---------- 6. 첫 화면 단추가 쓰는 기능 (sync-panel.js) ---------- */
  async function login() {
    const p = new A.GoogleAuthProvider();
    p.setCustomParameters({ prompt: "select_account" });
    const r = await A.signInWithPopup(auth, p, A.browserPopupRedirectResolver);
    user = r.user;
    st = Object.assign(load(), { show: 1, on: 1, uid: user.uid, who: user.email || "", seen: "", at: 0, lh: {}, rest: 0 });
    localStorage.removeItem(OLD);
    if (!read(BEFORE)) {   // 처음 합치기 전 모습을 한 벌 남겨 둔다
      const keys = {}; let size = 0;
      for (const k of keysHere()) size += (keys[k] = read(k)).length;
      if (size < 6e5) localStorage.setItem(BEFORE, JSON.stringify({ at: new Date().toISOString(), keys }));
    }
    cloud.clear(); full = false; trouble = ""; keep(); watch();
    const ok = await run("login");
    if (!ok && trouble === "denied") {   // 허락된 계정이 아니면 로그아웃하고, 방금 생긴 로그인 정보는 지운다
      leaving = true; st.on = 0; st.uid = st.who = ""; keep();
      if (obj(A.getAdditionalUserInfo(r)).isNewUser) await A.deleteUser(user).catch(() => {});
      await A.signOut(auth).catch(() => {});
      user = null; leaving = false; paint();
      throw fail("denied");
    }
    return ok;
  }
  async function logout() {
    if (changed().length) await run("click");
    leaving = true;
    await A.signOut(auth);
    st = Object.assign(load(), { on: 0, uid: "", who: "", seen: "", at: 0, lh: {}, rest: 0 });
    localStorage.removeItem(OLD); cloud.clear(); full = false; trouble = "";
    keep(); user = null; leaving = false; paint();
  }
  function toFile() {
    const keys = {}, d = new Date(), two = n => String(n).padStart(2, "0"), a = document.createElement("a");
    for (const k of keysHere()) { const K = kindOf(k), m = openHere(k); if (K.size(m)) keys[k] = K.split(m); }
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: "cbt-records", v: 1, at: d.toISOString(), keys })], { type: "application/json" }));
    a.download = `CBT 학습기록 ${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}.json`;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    return count(keys);
  }
  async function fromFile(file) {   // 파일에 있는 기록을 이 기기의 기록에 더한다 (지우지 않는다)
    const f = obj(json(await file.text())), moved = [];
    if (f.app !== "cbt-records") throw fail("file");
    for (const k of Object.keys(obj(f.keys))) {
      const K = kindOf(k); if (!K) continue;
      const raw = read(k), mine = K.open(json(raw)), now = K.join(mine, K.unite(obj(f.keys[k])), K.none);
      if (flat(now) === flat(mine)) continue;
      localStorage.setItem(k, JSON.stringify(K.save(now, json(raw)))); moved.push(k);
    }
    if (moved.length) { refresh(moved); run("push"); }
    paint();
    return moved.length;
  }
  function sums() {
    const list = [], all = { solved: 0, wrong: 0, marks: 0, mocks: 0 };
    for (const k of keysHere()) {
      const m = openHere(k);
      if (/-quiz-h-v1$/.test(k)) {
        const e = Object.values(m).flatMap(Object.values), wrong = e.filter(x => !x[2]).length;
        if (e.length) list.push({ id: k.slice(0, -10), solved: e.length, wrong });
        all.solved += e.length; all.wrong += wrong;
      } else if (/-quiz-mock-v1$/.test(k)) all.mocks += m.length;
      else if (/^cbt-tools-/.test(k)) all.marks += count(m.b);
    }
    return { list: list.sort((a, b) => b.solved - a.solved), all };
  }
  const door = window.CBTSync = {
    onpaint: null, prepare: () => loadAuth(!st.on), login, logout, toFile, fromFile, sums, now: () => run("click"),
    get view() { return { on: !!st.on, who: st.who, at: st.at, busy, trouble: ill(), ready: !!auth }; }
  };
  if (panel) { const s = document.createElement("script"); s.src = new URL("sync-panel.js", me.src).href; document.head.append(s); }
  if (st.on) setTimeout(begin, 300);
})();
