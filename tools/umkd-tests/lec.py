# builds lecture data for the explanation drawer; exec'd from umkd.py after T and Q exist
import re as _re
TOP = {t['n']: t for t in d['topics']}
SKIP_T = _re.compile(r'^(Цель и план|СРС|Конспект по вопросам УМКД$|Вопросы УМКД с ответами$)')
LEC = {}            # 'n:i' -> [title, md]
for n, t in TOP.items():
    for i, s in enumerate(t['secs']):
        if not SKIP_T.match(s['t']): LEC['%d:%d' % (n, i)] = [s['t'], s['md']]
T1 = {  # topic 1: UMKD question -> (short sections, full sections) by title
 0: (['Алгоритм и блок-схемы'], ['Алгоритм и его свойства']),
 1: (['Алгоритм и блок-схемы'], ['Алгоритм и его свойства', 'Блок-схемы и типы алгоритмов']),
 2: (['Алгоритм и блок-схемы'], ['Блок-схемы и типы алгоритмов']),
 3: (['Алгоритм и блок-схемы'], ['Блок-схемы и типы алгоритмов']),
 4: (['Алгоритм и блок-схемы'], ['Блок-схемы и типы алгоритмов']),
 5: (['Структура программы: main, { }, #include, #define, комментарии'], ['Структура программы в Borland C++']),
 6: (['Алфавит, лексемы, идентификаторы, ключевые слова'], ['Алфавит C++ и лексемы']),
 7: (['Алфавит, лексемы, идентификаторы, ключевые слова', 'Переменные и константы'], ['Идентификаторы и ключевые слова', 'Константы, escape-последовательности, комментарии']),
 8: (['Ввод-вывод и управляющие символы', 'Escape-последовательности'], ['Константы, escape-последовательности, комментарии']),
 9: (['Типы данных'], ['Типы данных']),
}
def idx_by_title(n, title, after=None):
    secs = TOP[n]['secs']
    L = [i for i, s in enumerate(secs) if s['t'].startswith(title)]
    if after is not None: L = [i for i in L if i > after] or L
    return L[0] if L else None
def words(s): return set(w for w in _re.findall(r'[а-яёa-z]{5,}', s.lower()))
UMAP = {}
for n, title, qs in T:
    secs = TOP[n]['secs']; k0 = idx_by_title(n, 'Конспект по вопросам УМКД')
    ks = [i for i in range(k0 + 1, len(secs)) if not secs[i]['t'].startswith('Доп') and not secs[i]['t'].startswith('Вопросы УМКД с ответами')]
    end = idx_by_title(n, 'Вопросы УМКД с ответами'); ks = [i for i in ks if end is None or i < end]
    full = [i for i, s in enumerate(secs) if '%d:%d' % (n, i) in LEC and not (k0 < i < (end or 999))]
    for j, (text, ids) in enumerate(qs):
        if n == 1:
            sh = [idx_by_title(1, x, k0) for x in T1[j][0]]; fl = [idx_by_title(1, x) for x in T1[j][1]]
            sh = [i for i in sh if i is not None]; fl = [i for i in fl if i is not None and i < k0]
        else:
            sh = [ks[j]] if j < len(ks) else []
            cnt = {}
            for qid in (ids.split() if ids else []):
                q = Q.get(qid)
                if q and q.get('lk') and q['lk'][0] == n:
                    i = idx_by_title(n, q['lk'][1])
                    if i is not None and i in full: cnt[i] = cnt.get(i, 0) + 1
            fl = sorted(cnt, key=lambda i: -cnt[i])[:2]
            if not fl and sh:
                w = words(secs[sh[0]]['t'] + ' ' + secs[sh[0]]['md'])
                best = sorted(full, key=lambda i: -len(w & words(secs[i]['t'] + ' ' + secs[i]['md'])))
                fl = best[:1]
        UMAP['%d:%d' % (n, j)] = {'s': ['%d:%d' % (n, i) for i in sh], 'f': ['%d:%d' % (n, i) for i in fl]}
QMETA = {}
PUSED = set()
HINT = {}
import glob as _g, os as _o
for _f in sorted(_g.glob(_o.path.join(_o.path.dirname(_o.path.abspath(sys.argv[0])), 'hints*.py'))): exec(open(_f, encoding='utf-8').read())
for qid, q in Q.items():
    m = {}
    if q.get('why'): m['w'] = q['why']
    if q.get('ex'): m['e'] = q['ex']
    if q.get('wo'): m['o'] = q['wo']
    if q.get('lk'):
        i = idx_by_title(q['lk'][0], q['lk'][1])
        if i is not None and '%d:%d' % (q['lk'][0], i) in LEC: m['l'] = '%d:%d' % (q['lk'][0], i)
    if q.get('pr') and q['pr'][1]: m['p'] = q['pr']; PUSED.add(q['pr'][0])
    if HINT.get(qid): m['h'] = HINT[qid]
    QMETA[qid] = m
for _f in ('more1.py', 'more2.py', 'more3.py'): exec(open(sys.argv[0].replace('umkd.py', _f), encoding='utf-8').read())
LECJS = json.dumps({'L': LEC, 'U': UMAP, 'Q': QMETA, 'M': MORE, 'P': {str(i): d['pr'][i] for i in PUSED}}, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
