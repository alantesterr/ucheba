# Собирает связки для лупы: src/cpp/chunks*.txt + целые варианты/вопросы из data/cpp.json -> data/cpp-chunks.json
# Ключ — английский кусок в нижнем регистре (пробелы схлопнуты, без `), значение — перевод куска.
# Запуск: python chunks.py        (python chunks.py --check — показать, какие слова тестов не попали в связки)
import io, json, re, sys, glob
def norm(s):
    s = re.sub(r'\s+', ' ', s.replace('`', '').replace('\u2019', "'").replace('\u2018', "'").replace('\u201c', '"').replace('\u201d', '"')).strip().lower()
    if not s.endswith('()'): s = s.rstrip('.?:;!,\u2026)]"\' ')
    return s.lstrip('(["\'\u00ab ')
MAXW = 8  # лупа ищет связку не длиннее 8 слов
def nw(s): return len(re.findall(r"[a-z][a-z']*", s))
C, MAN = {}, {}
for ln in [l for f in sorted(glob.glob('src/cpp/chunks*.txt')) for l in io.open(f, encoding='utf-8')]:
    ln = ln.strip()
    if not ln or ln.startswith('#') or ' = ' not in ln: continue
    k, v = ln.split(' = ', 1); k = norm(k)
    if 2 <= nw(k) <= MAXW: MAN.setdefault(k, v.strip())
d = json.load(io.open('data/cpp.json', encoding='utf-8'))
AUTO = {}
for q in d['q']:
    for v in q['v']:
        if len(v) > 1 and v[1] and v[1] != v[0]:
            k = norm(v[0])
            if 2 <= nw(k) <= MAXW and not re.search(r'[{};=<>]', k): AUTO.setdefault(k, v[1])
    if q.get('tr'):
        parts = [norm(p) for p in re.split(r'```.*?```', q['q'], flags=re.S)]
        k = max(parts, key=len) if parts else ''
        tr = re.sub(r'\s+', ' ', q['tr']).strip()
        if 2 <= nw(k) <= MAXW: AUTO.setdefault(k, tr)
C.update(AUTO); C.update(MAN)
json.dump(C, io.open('data/cpp-chunks.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('связок', len(C), '(вручную', len(MAN), ')')
if '--check' in sys.argv:
    keys = sorted(MAN, key=len, reverse=True); bad = 0; out = []
    for q in d['q']:
        if q.get('nt'): continue
        texts = [norm(p) for p in re.split(r'```.*?```', q['q'], flags=re.S)] + [norm(v[0]) for v in q['v'] if not (len(v) > 1 and v[1] and v[1] != v[0] and nw(norm(v[0])) <= 8)]
        miss = []
        for t in texts:
            if nw(t) < 3 or re.search(r'[{};]|==|\+\+', t): continue
            cov = [0] * len(t)
            for k in keys:
                i = t.find(k)
                while i >= 0:
                    for j in range(i, i + len(k)): cov[j] = 1
                    i = t.find(k, i + 1)
            for m in re.finditer(r"[a-z][a-z']*", t):
                if not cov[m.start()] and m.group() not in ('a', 'an', 'the', 'is', 'are', 'of', 'in', 'to', 'and', 'or', 'c', 'x', 'y'): miss.append(m.group())
        if len(miss) >= 2: bad += 1; out.append('%s t%d: %s' % (q['id'], q['t'], ' '.join(miss)))
    print('вопросов с непокрытыми словами:', bad)
    io.open(sys.argv[-1] if sys.argv[-1].endswith('.txt') else 'chunks-gaps.txt', 'w', encoding='utf-8').write('\n'.join(out) + '\n')
