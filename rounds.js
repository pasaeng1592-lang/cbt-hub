/* 문제 파일 읽기
   페이지 폴더의 rounds/list.txt 에 적힌 이름대로 rounds/<이름>.txt 를 읽는다.
   파일 형식과 문제 추가 방법은 저장소 맨 위의 QUESTION_GUIDE.md 에 있다. */
window.CBTRounds = (function () {
  "use strict";
  const UNIT = /(\d) (?=(?:kJ|MJ|GJ|kW|MW|W|kPa|MPa|Pa|K|℃|℉|%|mm|cm²|cm|μm|km|m|L|kg|mg|g|ton|t\/h|kN|N|Nm³|m³|m²|ppm|ppb|rpm|toe|kgoe|kcal|Gcal|J|mV|mA|A|Ah|V|Ω|RT|PS|mol|vol%|wt%|MWh|kWh|Wh|mH₂O|mmHg|mbar|kgf)(?![A-Za-z가-힣]*[A-Za-z]))/g;
  const LAST = /^(셋 모두 같다|모두 같다|전부$|.*관계없이 같다$|모든 곳이 같다|필요 없다|어느 쪽이든|점도와 관계없다)/;   // 맨 뒤에 두는 보기
  // 문제 파일에서는 <b>와 <br>만 태그로 인정하고, 숫자와 단위가 줄 끝에서 떨어지지 않게 붙인다
  const tidy = t => t.replace(/&(?!(?:amp|lt|gt);)/g, "&amp;").replace(/<(?!\/?b>|br>)/g, "&lt;").replace(UNIT, "$1\u00a0");

  function seeded(name) {   // 파일 이름이 같으면 언제나 같은 순서가 나오는 난수
    let h = 2166136261;
    for (const c of name) h = Math.imul(h ^ c.codePointAt(0), 16777619);
    return () => {
      h = (h + 0x6D2B79F5) | 0;
      let t = Math.imul(h ^ (h >>> 15), 1 | h);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* 정답을 첫 칸에 쓴 문제는 정답 번호가 고르게 나오도록 섞는다. '*'가 붙은 문제는 적힌 순서를 그대로 쓴다. */
  function arrange(name, list) {
    const rnd = seeded(name), cnt = [0, 0, 0, 0], pos = [];
    for (const x of list) if (x.a >= 0) cnt[x.a]++;
    list.forEach((x, i) => {
      if (x.a >= 0) { pos.push(x.a); return; }
      const wrong = x.o.slice(1), tail = wrong.filter(o => LAST.test(o)), free = wrong.filter(o => !LAST.test(o));
      for (let k = free.length - 1; k > 0; k--) { const j = Math.floor(rnd() * (k + 1)); [free[k], free[j]] = [free[j], free[k]]; }
      const stuck = i > 1 && pos[i - 1] === pos[i - 2] ? pos[i - 1] : -1;   // 같은 번호가 세 번 이어지지 않게
      const p = (tail.length ? [0, 1, 2] : [0, 1, 2, 3]).filter(c => c !== stuck)
        .map(c => [cnt[c] + rnd() * 1.6, c]).sort((a, b) => a[0] - b[0])[0][1];
      const rest = free.concat(tail);
      x.o = rest.slice(0, p).concat(x.o[0], rest.slice(p));
      x.a = p; cnt[p]++; pos.push(p);
    });
  }

  function parse(name, text) {
    const m = name.match(/^([a-z]+)-(\d{4}|set\d+)-(\d+)$/) || [name, "", "", "0"];
    const R = { name, kind: m[1], year: m[2], no: +m[3], id: m[2] + "-" + m[3], t: "", note: "기출 재구성", qs: [] }, bad = [];
    let s = 1, n = 0;
    text.replace(/^\uFEFF/, "").split(/\r?\n/).forEach((raw, i) => {
      const line = raw.trim();
      if (!line || line.startsWith("//")) return;
      if (/^제목\s*\|/.test(line)) { const f = line.split("|").map(v => v.trim()); R.t = f[1] || ""; R.note = f[2] || R.note; return; }
      const sm = line.match(/^#\s*(\d)/);
      if (sm) { s = +sm[1]; return; }
      n++;   // 형식이 틀린 줄도 번호는 세어 둔다: 나중에 고쳐도 다른 문제의 풀이 기록이 밀리지 않는다
      const f = line.split(" | ").map(v => v.trim());
      if (f[f.length - 1].startsWith("@")) f.pop();
      const o = f.slice(1, 5), star = o.findIndex(v => v.startsWith("*"));
      if (f.length !== 6 || f.some(v => !v)) { bad.push(i + 1); return; }
      R.qs.push({ n, s, q: f[0], o: o.map(v => v.replace(/^\*\s*/, "")), a: star, ex: f[5] });
    });
    arrange(name, R.qs);
    for (const x of R.qs) { x.q = tidy(x.q); x.o = x.o.map(tidy); x.a++; x.ex = tidy(x.ex); }
    if (bad.length) console.warn(`${name}.txt 형식이 틀린 줄: ${bad.join(", ")}`);
    return R;
  }

  async function text(url, opt) {
    const r = await fetch(url, opt);
    if (!r.ok) throw new Error(`${url} ${r.status}`);
    return r.text();
  }
  const list = async () => (await text("./rounds/list.txt", { cache: "no-cache" })).split(/\r?\n/).map(v => v.trim()).filter(v => /^[a-z]+-\w+-\d+$/.test(v));

  /* 이름 목록을 받아 { rounds, failed } 를 돌려준다. 한 파일이 없어도 나머지는 보여 준다. */
  async function load(names) {
    const rounds = [], failed = [];
    const got = await Promise.allSettled(names.map(async v => parse(v, await text(`./rounds/${v}.txt`))));
    got.forEach((g, i) => { if (g.status === "fulfilled" && g.value.qs.length) rounds.push(g.value); else failed.push(names[i]); });
    const per = {};
    for (const R of rounds) per[R.year] = (per[R.year] || 0) + 1;
    for (const R of rounds) {
      R.label = !/^\d{4}$/.test(R.year) ? R.t : per[R.year] > 1 ? `${R.year}년 ${R.no}회분` : `${R.year}년`;   // 연도가 없는 연습 묶음은 제목을 그대로 쓴다
    }
    return { rounds, failed };
  }
  return { list, load, parse };
})();
