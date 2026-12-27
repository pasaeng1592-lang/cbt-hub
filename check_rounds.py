#!/usr/bin/env python3
"""rounds 폴더의 문제 파일 검사.
  python3 check_rounds.py eng-2019-2    새로 만든 파일을 검사하고, 같은 종목의 다른 파일과 겹치는지 본다
  python3 check_rounds.py               전체 파일의 형식을 검사한다
  python3 check_rounds.py --counts      목록에 있는 문제 수를 세어 certs.json 의 숫자를 고친다
형식과 규칙은 QUESTION_GUIDE.md 에 있다."""
import json, math, os, re, sys
ROOT = os.path.dirname(os.path.abspath(__file__))
KIND = {  # 이름 앞부분: (폴더, 과목·영역 수, 하나에 들어가는 문제 수)
    'eng': ('energy-cbt', 4, 20), 'ind': ('energy-cbt', 4, 20), 'tech': ('energy-cbt', 3, 20), 'fork': ('forklift-cbt', 6, 10)}
SUP = str.maketrans('⁰¹²³⁴⁵⁶⁷⁸⁹⁻', '0123456789-')
def A0(C=0, H=0, O=0, S=0): return (1.867*C + 5.6*(H - O/8) + 0.7*S)/0.21     # 이론공기량 Nm³/kg
def A0m(C=0, H=0, O=0, S=0): return (2.667*C + 8*(H - O/8) + S)/0.232         # 이론공기량 kg/kg
def lmtd(a, b): return (a - b)/math.log(a/b) if a != b else a                 # 대수평균온도차
ENV = {k: getattr(math, k) for k in dir(math) if k[0] != '_'} | dict(A0=A0, A0m=A0m, lmtd=lmtd, abs=abs, min=min, max=max, round=round)

def folder(name): return os.path.join(ROOT, KIND[name.split('-')[0]][0], 'rounds')
def names_in(site):
    p = os.path.join(ROOT, site, 'rounds', 'list.txt')
    return [x.strip() for x in open(p, encoding='utf-8') if x.strip()] if os.path.exists(p) else []
def parse(name):
    s, title, out = 0, None, []
    for ln, l in enumerate(open(os.path.join(folder(name), name + '.txt'), encoding='utf-8-sig'), 1):
        l = l.strip()
        if not l or l.startswith('//'): continue
        if re.match(r'제목\s*\|', l): title = [x.strip() for x in l.split('|')][1:]; continue
        if re.match(r'#\s*\d', l): s = int(re.match(r'#\s*(\d)', l)[1]); continue
        f = [x.strip() for x in l.split(' | ')]
        ex = f.pop()[1:].strip() if f[-1].startswith('@') else None
        out.append(dict(ln=ln, s=s, f=f, calc=ex, raw=l))
    return title, out
def num(t):
    t = t.lstrip('* ').replace(',', '').replace('−', '-')
    m = re.search(r'(-?\d+(?:\.\d+)?)\s*[×x]\s*10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)', t)
    if m: return float(m[1])*10**int(m[2].translate(SUP))
    m = re.search(r'-?\d+(?:\.\d+)?', t)
    return float(m[0]) if m else None
def grams(t):
    t = re.sub(r'<[^>]+>|[^가-힣A-Za-z0-9<]', '', t)
    return {t[i:i+2] for i in range(len(t) - 1)}
def answer(q):
    o = q['f'][1:5]; star = [i for i, v in enumerate(o) if v.startswith('*')]
    return star[0] if star else 0
def check(name):
    bad = []; say = lambda w, m: bad.append(f'{name}.txt {w}: {m}')
    _, subj, per = KIND[name.split('-')[0]]
    title, qs = parse(name)
    if not title or len(title) < 2: say('첫 줄', "'제목 | … | 기출 재구성(또는 CBT 대비)' 줄이 필요하다")
    cnt = {s: sum(q['s'] == s for q in qs) for s in range(1, subj + 1)}
    if re.search(r'-\d{4}-', name):      # 연도가 없는 연습 묶음(fork-set1-01)은 영역이 섞여 있다
        if any(v != per for v in cnt.values()) or len(qs) != subj*per: say('문제 수', f'{cnt} (번호마다 {per}문제여야 한다)')
        if [q['s'] for q in qs] != sorted(q['s'] for q in qs): say('순서', '#1, #2 … 순서대로 적어야 한다')
    longest = 0
    for q in qs:
        w, f = f"{q['ln']}줄", q['f']
        if len(f) != 6: say(w, f'칸이 {len(f)}개다 (질문 | 보기 4개 | 해설 = 6칸). {q["raw"][:50]}'); continue
        if any(not x for x in f): say(w, '빈 칸이 있다'); continue
        o = [x.lstrip('* ') for x in f[1:5]]; star = [x for x in f[1:5] if x.startswith('*')]; a = answer(q); ex = re.sub(r'</?b>|<br>', ' ', f[5]).strip()
        if len(star) > 1: say(w, "'*'는 정답 하나에만 붙인다")
        if len(set(re.sub(r'\s', '', x) for x in o)) != 4: say(w, f'같은 보기가 있다 {o}')
        if not re.search(r'\?( ?\([^?]*\))?$', f[0]): say(w, '질문은 물음표로 끝낸다 (뒤에 괄호 단서는 된다)')
        for x in f:
            if x.count('<b>') != x.count('</b>') or re.search(r'<(?!/?b>|br>)[a-zA-Z/]', x): say(w, '태그는 <b>…</b>와 <br>만 쓴다')
        if not re.search(r'-\d{4}-', name): continue        # 예전 연습 묶음은 말투 규칙을 따지지 않는다
        if '<b>' not in f[5]: say(w, '해설의 핵심에 <b>…</b>를 넣는다')
        if len(ex) < 18: say(w, f'해설이 너무 짧다: {ex}')
        if re.search(r'([습입합됩]니|[세어아에예해돼]요|습니)다?\.( |$)', ex): say(w, "해설은 '~다'로 끝낸다")
        if re.search(r'https?://|복원 ?(문제|기출|시험)|기출 ?복원|[①-④]번|[1-4]번 보기|보기 ?[①-④1-4]', ' '.join(f)): say(w, "주소, '복원', 보기 번호(①~④)는 쓰지 않는다")
        L = [len(x) for x in o]; longest += L[a] > max(L[:a] + L[a+1:])
        v = [num(x) for x in o]
        pure = [re.fullmatch(r'[-−]?[\d,.]+ ?([^\d\s]*)', x) for x in o]                 # '숫자' 또는 '숫자 단위'로만 된 보기
        if all(pure) and len({m[1] for m in pure}) == 1 and (not star or v not in (sorted(v), sorted(v, reverse=True))): say(w, f"숫자 보기는 크기 순서로 적고 정답 앞에 '*'를 붙인다 {o}")
        if q['calc']:
            m = re.match(r'(\d+(?:\.\d+)?)%\s+(.*)', q['calc']); tol, e = (float(m[1])/100, m[2]) if m else (0.012, q['calc'])
            try: val = float(eval(e, dict(ENV, __builtins__={})))
            except Exception as x: say(w, f'검산식을 계산할 수 없다 ({x}): {e}'); continue
            if v[a] is None or abs(v[a] - val) > tol*max(abs(val), 1e-12): say(w, f'정답 {o[a]} 와 검산값 {val:.5g} 이 다르다. {f[0][:40]}')
            for i in range(4):
                if i != a and v[i] is not None and abs(v[i] - val) <= tol*1.6*max(abs(val), 1e-12): say(w, f'오답 {o[i]} 도 검산값 {val:.5g} 과 거의 같다')
    if qs and longest > len(qs)*0.45: say('보기 길이', f'정답이 가장 긴 문제가 {longest}개다. 오답도 비슷한 길이로 적는다')
    return bad, qs
def similar(name, qs, others):
    out = []; me = [(name, q) for q in qs if len(q['f']) == 6]
    pool = [(n, q) for n in others if n != name for q in parse(n)[1] if len(q['f']) == 6]
    G = lambda q: (grams(q['f'][0]), grams(q['f'][0] + ' '.join(q['f'][1:5])), re.sub(r'[*\s]', '', q['f'][1:5][answer(q)]))
    P = [(n, q, G(q)) for n, q in pool]; M = [(n, q, G(q)) for n, q in me]
    for i, (n, q, g) in enumerate(M):
        for n2, q2, g2 in P + M[:i]:
            if not g[0] or not g2[0]: continue
            if q['calc'] and q2['calc'] and g[2] != g2[2] and n != n2: continue          # 숫자를 바꾼 계산 문제는 다른 회분끼리면 괜찮다
            r = len(g[1] & g2[1])/len(g[1] | g2[1]); rq = len(g[0] & g2[0])/len(g[0] | g2[0])
            if r > 0.62 or (rq > 0.8 and g[2] == g2[2]): out.append(f"{n}.txt {q['ln']}줄: {n2}.txt {q2['ln']}줄과 거의 같은 문제다. {q['f'][0][:46]}")
    return out
def counts():
    p = os.path.join(ROOT, 'certs.json'); d = json.load(open(p, encoding='utf-8'))
    for cid, site in (('energy', 'energy-cbt'), ('forklift', 'forklift-cbt')):
        n = sum(KIND[x.split('-')[0]][1]*KIND[x.split('-')[0]][2] for x in names_in(site))
        for c in d['certs']:
            if c['id'] == cid and n: c['questions'] = n; c['count'] = f'{n:,}문항'; print(c['title'], c['count'])
    json.dump(d, open(p, 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=2); open(p, 'a', newline='\n').write('\n')

if __name__ == '__main__':
    arg = [a for a in sys.argv[1:] if not a.startswith('-')]; sites = sorted({v[0] for v in KIND.values()}); listed = [n for s in sites for n in names_in(s)]; bad = []
    for s in sites:
        d = os.path.join(ROOT, s, 'rounds')
        if not os.path.isdir(d): continue
        have = {f[:-4] for f in os.listdir(d) if f.endswith('.txt') and f != 'list.txt'}; want = names_in(s)
        bad += [f'{s}/rounds/list.txt: {n} 줄이 있는데 파일이 없다' for n in want if n not in have] + [f'{s}/rounds/list.txt: {n} 줄을 추가해야 한다' for n in sorted(have) if n not in want]
        bad += [f'{s}/rounds/list.txt: {n} 이 두 번 적혀 있다' for n in sorted(set(want)) if want.count(n) > 1]
    for n in arg or listed:
        if not os.path.exists(os.path.join(folder(n), n + '.txt')): bad.append(f'{n}.txt 파일이 없다'); continue
        b, qs = check(n); bad += b
        if arg: bad += similar(n, qs, [x for x in listed if x.split('-')[0] == n.split('-')[0]])
        if arg: print(f'{n}: {len(qs)}문제, 계산 검산 {sum(1 for q in qs if q["calc"])}개')
    for b in bad: print('-', b)
    print(f'고칠 곳 {len(bad)}건')
    if '--counts' in sys.argv and not bad: counts()
    sys.exit(1 if bad else 0)
