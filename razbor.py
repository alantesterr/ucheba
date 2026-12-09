# Разбор вариантов: q['why'] (почему верно), q['wo'] (по одному пояснению на неверный вариант; '!' в начале = выдуманный)
import re
NO=re.compile(r'^(no (correct|right) answer|нет (верного|правильного).*|there is no correct answer|здесь нет.*|none of.*)\.?$',re.I)
ALL=re.compile(r'^все ответы верны\.?$|^All of the above.*',re.I)
norm=lambda s:re.sub(r'\s+',' ',s.strip()).lower().rstrip('.') or s.strip()
IPC={'А':'первое число от 1 до 127','В':'первое число от 128 до 191','С':'первое число от 192 до 223','D':'первое число от 224 до 239','E':'первое число от 240'}
IPC['A']=IPC['А'];IPC['B']=IPC['В'];IPC['C']=IPC['С'];IPC['Е']=IPC['E']
def std(v):
    if NO.match(v.strip()): return 'Верный ответ среди вариантов есть, поэтому этот не подходит.'
    if ALL.match(v.strip()): return 'Нет, верен только один вариант.'
    return ''
def apply(sid,Q,rd):
    by={q['id']:q for q in Q}; left=[]
    if sid in('cpp','arch'):
        for f in (['src/cpp/razbor-%d.txt'%n for n in(1,2,3)] if sid=='cpp' else ['src/arch/razbor.txt','src/arch/razbor-dop.txt']):
            try: T=rd(f)
            except FileNotFoundError: continue
            for l in T.split('\n'):
                p=[x.strip() for x in l.split(' ~ ')]
                q=by.get(p[0])
                if not q: continue
                assert len(p)-2==len(q['v'])-1,(p[0],len(p),len(q['v']))
                q['why']=p[1]; q['wo']=[std(q['v'][k+1][0]) or o if o=='-' else o for k,o in enumerate(p[2:])]
    if sid=='ict':
        D={norm(a):b.strip() for a,_,b in(l.partition(' = ') for l in rd('src/ict/slovar.txt').split('\n') if ' = ' in l)}
        S={}
        for l in rd('src/ict/razbor.txt').split('\n'):
            p=[x.strip() for x in l.split(' ~ ')]
            if len(p)>1: S[p[0]]=p[1:]
        for q in Q:
            if q['id'] in S:
                o=S[q['id']]; assert len(o)==len(q['v'])-1,(q['id'],len(o)); q['wo']=[std(q['v'][k+1][0]) if x=='-' else x for k,x in enumerate(o)]; continue
            w=[]
            for v in q['v'][1:]:
                t=v[0].strip(); m=re.match(r'Класс (\S)$',t); d=std(t) or (m and 'Класс %s — %s.'%(m[1],IPC[m[1]])) or ''
                if not d and norm(t) in D:
                    x=D[norm(t)]; d='!'+x[1:].strip().capitalize()+'.' if x[0]=='!' else x[0].upper()+x[1:]+'.'
                if not d: left.append((q['id'],q['v'][0][0][:40],t[:90]))
                w.append(d)
            q['wo']=w
    for q in Q:
        if q.get('wo'): q['wo']=[re.sub(r'^!'+chr(92)+r'S+ нет(\b.{0,24})?\.$','!В C++ Builder такого нет, название придумано.',o) if sid=='cpp' else o for o in q['wo']]
    return left
