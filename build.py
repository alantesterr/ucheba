# Сборка данных сайта: src/ -> data/*.json. Запуск: python build.py
import re,os,json,glob,sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/src'); import razbor
R=os.path.dirname(os.path.abspath(__file__))+'/'
rd=lambda p: open(R+p,encoding='utf-8-sig').read().replace('\r','')
def tag(b,k):
    m=re.search('<%s>(.*?)</%s>'%(k,k),b,re.S); return (m.group(1).strip() if m else ''), re.sub('<%s>.*?</%s>\n?'%(k,k),'',b,flags=re.S)
def st(t):
    m=re.search('<tr>(.*?)</tr>',t,re.S); return re.sub('<tr>.*?</tr>','',t,flags=re.S).strip(),(m.group(1).strip() if m else '')
def questions(p):
    out=[]
    for b in rd(p).split('<question>')[1:]:
        q={}
        for k in('id','topic','img','nt','orig','explain'): q[k],b=tag(b,k)
        q['dop']='<dop/>' in b; b=b.replace('<dop/>',''); q['umkd']='<umkd/>' in b; b=b.replace('<umkd/>','')
        ps=re.split(r'(<variantright>|<variant>)',b); q['q'],q['tr']=st(ps[0]); v=[]
        for i in range(1,len(ps)-1,2):
            a,t=st(ps[i+1]); v.append((ps[i]!='<variantright>',a,t))
        v.sort(key=lambda x:x[0]); q['v']=[[a,t] if t else [a] for _,a,t in v]
        ex=q.pop('explain'); m=re.search(r'По лекции: тема (\d+), раздел «(.+)»\.?[ \t]*$',ex,re.M)
        if m: q['src']=[int(m.group(1)),m.group(2)]
        q['base']='⭐' in ex; ex=re.sub(r'^⭐.*\n?','',ex,flags=re.M); ex=re.sub(r'^По лекции:.*\n?','',ex,flags=re.M); ex=re.sub(r'^Источник:.*\n?','',ex,flags=re.M)
        ex=re.sub(r'^Ответ: .*\n?','',ex).strip()
        q['ex']=ex; q['t']=int(q.pop('topic')); out.append({k:x for k,x in q.items() if x not in('',False,None)})
    return out
def lecture(p):
    secs=[]
    for part in re.split(r'^## ',rd(p),flags=re.M)[1:]:
        t,_,b=part.partition('\n'); secs.append({'t':t.strip(),'md':b.strip()})
    return [s for s in secs if s['md']]
TITLE={}
for s in('cpp','phil','arch'): TITLE[s]={t['n']:t['title'] for t in json.loads(rd('src/%s/topics.json'%s))['topics']}
def build(sid,title,ntop):
    d={'id':sid,'title':title,'topics':[],'q':questions('src/%s/questions.txt'%sid)+(questions('src/%s/dop.txt'%sid) if os.path.exists(R+'src/%s/dop.txt'%sid) else []),'open':[],'labs':[]}
    for n in range(1,ntop+1):
        secs=lecture('src/%s/l%02d.txt'%(sid,n)); k=0
        for s in secs:
            for m in re.finditer(r'^! Вопрос УМКД: \*\*(.+?)\*\* ?— ?(.+)$',s['md'],re.M):
                k+=1; d['open'].append({'id':'%s-o%d-%d'%(sid,n,k),'t':n,'q':m.group(1),'a':m.group(2),'src':[n,s['t']]})
            if sid=='phil' and s['t']!='Шпаргалка':
                k+=1; d['open'].append({'id':'phil-o%d-%d'%(n,k),'t':n,'q':'Опиши тему: '+s['t'],'a':s['md'],'src':[n,s['t']],'long':1})
        d['topics'].append({'n':n,'t':TITLE[sid].get(n,'Тема %d'%n),'secs':secs})
    p='lab/data/subjects/%s/labs.json'%sid
    if os.path.exists(R+p):
        for l in json.loads(rd(p)): d['labs'].append({'t':int(l['topic']),'title':l['title'],'tasks':[{'id':t['id'],'n':t.get('title') or t['name']} for t in l['tasks']]})
    OA={}
    for p in sorted(glob.glob(R+'src/%s/open/t*.txt'%sid)):
        for b in re.split(r'^# ',rd(p[len(R):]),flags=re.M):
            b=b.strip()
            if not b: continue
            oid,_,rest=b.partition(chr(10)); parts=re.split(r'^= (суть|подробно|проще)$',rest,flags=re.M); OA[oid.strip()]={parts[i]:parts[i+1].strip() for i in range(1,len(parts),2)}
    for o in d['open']:
        x=OA.pop(o['id'],None)
        if x: o['a']=x['суть']; o['more']=x.get('подробно',''); o['easy']=x.get('проще','')
    assert not OA,('лишние ответы',list(OA))
    if sid=='arch': d['open']=[o for o in d['open'] if o['id'] not in('arch-o10-8','arch-o10-11','arch-o10-12')]  # свои, не из УМКД (v120)
    if os.path.exists(R+'src/%s/umkd.txt'%sid):
        import syl; d['syl']=(syl.syllabus_en if sid=='cpp' else syl.syllabus)(rd('src/%s/umkd.txt'%sid))
    if sid=='arch':
        i=next(i for i,l in enumerate(d['labs']) if l['t']==10); d['labs'].insert(i,{'t':10,'title':'Тетрадь: кэш и AMAT','tasks':[{'id':'tet-10','n':'Тетрадь: все задачи с решением, чтобы переписать'}]})
    if sid=='phil':
        plans=json.loads(rd('src/phil/plan.json'))
        for t in d['topics']: t['plan']=plans.get(str(t['n']),[])
        d['syl']=[{'n':t['n'],'lec':{'t':t['t'],'th':[x['t'] for x in t['secs'] if x['t']!='Шпаргалка']}} for t in d['topics']]
    if sid=='cpp':
        d['pr']=[]; B={q['id']:q for q in d['q']}
        for n in (1,2,3):
            for l in rd('src/cpp/primery-%d.txt'%n).split('\n'):
                m=re.match(r'(c\d+)@(\d+) (.+)',l)
                if l.startswith('# '): d['pr'].append([])
                elif m: B[m[1]]['pr']=[len(d['pr'])-1,int(m[2]),m[3]]
                elif l: a,_,b=l.partition(' ///'); d['pr'][-1].append([a,b.strip()])
        for p in d['pr']:
            k=0
            for x in p:
                if x[0].startswith('}'): k=max(0,k-1)
                a=x[0]; x[0]='  '*(k-(1 if re.match(r'(public|private|protected|__published):',a) else 0) if k else 0)+a
                if a.startswith('{') and '}' not in a: k+=1
    if sid=='cpp': d['words']=[l.split('|',1) for l in rd('src/cpp/words.txt').strip().split('\n')]
    p='src/%s/ex.txt'%sid
    if os.path.exists(R+p):
        E=dict(l.split('|',1) for l in rd(p).strip().split('\n'))
        for q in d['q']:
            if q['id'] in E: q['ex']=E[q['id']]
    save(sid,d)
PARY=[l.rsplit(' | ',1) for l in rd('src/pary.txt').split('\n') if ' | ' in l]
# повторы: убрать -> оставить
DUP=dict(l.split() for l in rd('src/dubli.txt').splitlines() if l.strip())
def save(sid,d):
    d['dup']={a:b for a,b in DUP.items() if any(q['id']==a for q in d['q'])}; d['q']=[q for q in d['q'] if q['id'] not in DUP]
    if sid in('phil','arch','ict'):
        for q in d['q']: q['base']=not q.get('dop')
    lost=razbor.apply(sid,d['q'],rd); assert not lost,lost[:5]
    by={q['id']:q for q in d['q']}; d['pairs']=[]
    for a,t in PARY:
        m=re.findall(r'(?:^|; )([a-z]\d+)=(.*?)(?=; [a-z]\d+=|$)',a); m=[x for x in m if x[0] in by]
        if len(m)<2: continue
        for i,_ in m: by[i]['pg']=len(d['pairs'])
        d['pairs'].append([[list(x) for x in m],t])
    json.dump(d,open(R+'data/%s.json'%sid,'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
    print(sid,'вопросов',len(d['q']),'открытых',len(d['open']),'лаб',sum(len(l['tasks']) for l in d['labs']),'без пояснения',sum(1 for q in d['q'] if not q.get('ex')),'источник потерян',sum(1 for q in d['q'] if q.get('src') and not any(s['t']==q['src'][1] for t in d['topics'] if t['n']==q['src'][0] for s in t.get('secs',[]))))
build('cpp','C++',15); build('phil','Философия',15); build('arch','Архитектура',15)
def multi(p):
    r={}
    for part in re.split(r'^@',rd(p),flags=re.M)[1:]:
        h,_,b=part.partition('\n'); n,_,t=h.strip().partition(' '); r[int(n)]=(t,[{'t':x.partition('\n')[0].strip(),'md':x.partition('\n')[2].strip()} for x in re.split(r'^## ',b,flags=re.M)[1:]])
    return r
EX={}
for l in rd('src/ict/ex.txt').split('\n'):
    if not l or l[0]=='#': continue
    r,t,e=l.split('|',2); a,_,b=r.partition('-')
    for i in range(int(a),int(b or a)+1): EX['i%d'%i]=(int(t),e)
Q=questions('src/ict/questions.txt')
for q in Q: q['rk']=q['t']; q['t'],e=EX[q['id']]; q.setdefault('ex',e)
save('ict',{'id':'ict','title':'ИКТ','syl':json.loads(rd('src/ict/syllabus.json')),'topics':[{'n':n,'t':t,'secs':x} for n,(t,x) in sorted(multi('src/ict/lectures.txt').items())],'q':Q,'open':[],'labs':[]})
PG=[0,3,6,11,18,24,30,32,36,45,53,57,61,71,75,79]; T=rd('src/io/uchebnik.txt'); ch=re.split(r'^\s*ТЕМА (\d+)\s*$',T,flags=re.M); tx={}
for i in range(1,len(ch)-1,2): tx.setdefault(int(ch[i]),ch[i+1])
d={'id':'io','title':'ИО','topics':[],'q':[],'open':[],'labs':[]}; IOL=multi('src/io/lectures.txt'); names=rd('src/io/topics.txt').strip().split('\n'); n=0
for l in rd('src/io/cards.txt').split('\n'):
    m=re.match(r'# (\d+)',l)
    if m: n=int(m.group(1)); k=0; d['topics'].append({'n':n,'t':names[n-1],'page':PG[n],'secs':IOL[n][1],'text':tx.get(n,'')[:25000]})
    elif ' | ' in l: k+=1; q,a=l.split(' | ',1); d['open'].append({'id':'io-%d-%d'%(n,k),'t':n,'q':q,'a':a})
by={}
for o in d['open']: by.setdefault(o['t'],[]).append(o)
for t,L in by.items():
    for i,o in enumerate(L):
        W=sorted((x for x in L if x is not o),key=lambda x:(abs(len(x['a'])-len(o['a'])),x['id']))[:3]
        d['q'].append({'id':'t'+o['id'],'t':t,'q':o['q'],'v':[[o['a']]]+[[x['a']] for x in W],'ex':o['a']})
save('io',d)
