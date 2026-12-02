import re,json
def syllabus(txt):
    txt=txt.replace('\r','')
    full=txt; txt=txt.split('Список вопросов для подгтовки')[0]
    L=txt.split('\n')
    def join(lines):
        out=[];cur=''
        for l in lines:
            l=l.strip()
            if not l: continue
            if l[0] in '•': 
                if cur: out.append(cur)
                cur=l[1:].strip()
            else: cur=(cur+' '+l).strip() if cur else l
        if cur: out.append(cur)
        return out
    blocks=[];cur=None
    for l in L:
        m=re.match(r'^(Лекция|Лабораторная работа №|Тема) ?(\d+)\. (.*)',l)
        if m and not l.startswith('Темы лекции'):
            cur={'k':m.group(1),'n':int(m.group(2)),'l':[m.group(3)]}; blocks.append(cur)
        elif l.startswith('План лабораторных работ'): cur=None
        elif cur is not None: cur['l'].append(l)
    S={}
    def field(text,a,b=None):
        i=text.find(a)
        if i<0: return ''
        j=text.find(b,i) if b else -1
        return text[i+len(a):j if j>0 else None].strip()
    for b in blocks:
        t=S.setdefault(b['n'],{'n':b['n']})
        body=' '.join(x.strip() for x in b['l'] if x.strip())
        if b['k']=='Лекция':
            head=b['l']; i=next(k for k,x in enumerate(head) if x.startswith('Цель'))
            j=next((k for k,x in enumerate(head) if x.startswith('Основные тезисы')),len(head))
            t['lec']={'t':' '.join(x.strip() for x in head[:i]),'goal':' '.join(x.strip() for x in head[i:j])[len('Цель лекции:'):].strip(),'th':join(head[j+1:])}
        elif b['k'].startswith('Лаб'):
            t['lab']={'t':field(body,'',' Цель:'),'goal':field(body,'Цель:','Основная активность'),'act':field(body,'Основная активность студентов:')}
        else:
            t['sro']={'task':field(body,'Задания для СРО:','Форма отчётности:'),'form':field(body,'Форма отчётности:')}
    ex=full.split('Список вопросов для подгтовки',1)
    if len(ex)>1:
        part=ex[1].split('Литература')[0]; cur=None
        for l in part.split('\n'):
            l=l.strip(); m=re.match(r'^Тема (\d+)\.',l); q=re.match(r'^(\d+)\. (.+)',l)
            if m: cur=S.setdefault(int(m.group(1)),{'n':int(m.group(1))}); cur['qs']=[]
            elif cur is not None and q: cur['qs'].append(q.group(2))
            elif cur is not None and l and cur['qs']: cur['qs'][-1]+=' '+l
    return [S[k] for k in sorted(S)]
