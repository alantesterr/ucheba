# «Предатель в библиотеке» — сервер игры.
# Запуск: python server.py   (только стандартный Python 3, ничего ставить не нужно)
# Игра: http://localhost:8090  · друзья в той же сети: http://<IP этого ПК>:8090
# Друзья издалека: start.bat сам поднимет туннель cloudflared, если он установлен.
import sys, asyncio, base64, hashlib, json, math, os, random, socket, struct, time

PORT = int(os.environ.get('PORT', 8090))
HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, '..', 'data')
SUBJ = ['phil', 'cpp', 'ict', 'arch', 'io']
COLORS = ['#e2453c', '#2f6fdb', '#2fa84f', '#f0c419', '#9b4fd0', '#f08a24', '#22b8c8', '#e86fb0', '#7a5230', '#e8e8e8']
TICK = 1 / 15

# ---------- вопросы из учебного сайта ----------
BANK, TOPICS = {}, {}
def load_bank():
    for s in SUBJ:
        try:
            d = json.load(open(os.path.join(DATA, s + '.json'), encoding='utf-8'))
        except Exception as e:
            print('нет данных', s, e); continue
        TOPICS[s] = {'title': d.get('title', s), 'topics': [{'n': t['n'], 't': t['t']} for t in d['topics']]}
        BANK[s] = [q for q in d['q'] if q.get('v') and len(q['v']) >= 2 and not q.get('img')]
load_bank()

def opt_text(v):
    return v[0] + (' (' + v[1] + ')' if len(v) > 1 and v[1] else '')

def make_question(q):
    """Вопрос для игрока: варианты перемешаны, правильный знает только сервер."""
    order = list(range(len(q['v'])))
    random.shuffle(order)
    return {'id': q['id'], 'q': q['q'], 'tr': q.get('tr') or '', 'opts': [opt_text(q['v'][i]) for i in order], 'right': order.index(0)}

# ---------- карта (общая с клиентом: map.json) ----------
MAP = json.load(open(os.path.join(HERE, 'map.json'), encoding='utf-8'))
STATIONS = {s['id']: s for s in MAP['stations']}
TASK_IDS = [s['id'] for s in MAP['stations'] if not s.get('fix')]

# ---------- состояние ----------
class P:
    def __init__(self, pid, token, name, color):
        self.id, self.token, self.name, self.color = pid, token, name, color
        self.ws = None; self.x, self.y = MAP['spawn']; self.dir = 1; self.mv = 0
        self.reset()
    def reset(self):
        self.role = 'crew'; self.dead = False; self.done = 0
        self.pend = {}      # вид вопроса -> вопрос (повторяется, пока не ответит верно)
        self.cd = {}        # вид -> время, до которого ждать
        self.stcd = {}      # станция -> время (после верного ответа станция отдыхает)
        self.knife = False; self.ask = None
        self.sabOk = False  # предатель сходил к щитку и умеет выключать свет
        self.wk = None      # нож ждёт: id читателя, который сейчас отвечает на вопрос
        self.msgs = []      # личные сообщения (покажутся всплывашкой)
        self.tasks = []     # личные задания: id станций, которые сейчас светятся у игрока
        self.chatT = 0; self.typ = 0
        self.x, self.y = MAP['spawn'][0] + random.randint(-60, 60), MAP['spawn'][1] + random.randint(-40, 40)

G = {
    'phase': 'lobby', 'players': {}, 'host': None, 'seq': 0, 'bodies': [], 'progress': 0, 'lights': True,
    'win': None, 'log': [],
    'set': {'subj': {'arch': [t['n'] for t in TOPICS.get('arch', {}).get('topics', [])]}, 'tasks': 30, 'traitors': 1,
            'wrongCd': 20, 'killCd': 25, 'sabCd': 40, 'myTasks': 5},
    'chat': [],
}

def pool():
    out = []
    for s, ts in G['set']['subj'].items():
        out += [q for q in BANK.get(s, []) if q['t'] in ts]
    return out

def now(): return time.time()
def alive_crew(): return [p for p in G['players'].values() if p.role == 'crew' and not p.dead]
def alive_traitors(): return [p for p in G['players'].values() if p.role == 'traitor' and not p.dead]

def note(txt):
    G['log'].append({'t': now(), 'm': txt}); G['log'] = G['log'][-6:]

def check_win(kill=False):
    if G['phase'] != 'play': return
    if G['progress'] >= G['set']['tasks']:
        G['phase'] = 'end'; G['win'] = 'crew'; note('Читатели выполнили все задания!')
    elif not alive_traitors():
        G['phase'] = 'end'; G['win'] = 'crew'; note('Предателей не осталось.')
    elif kill and len(alive_traitors()) >= len(alive_crew()):
        G['phase'] = 'end'; G['win'] = 'traitor'; note('Предатели победили.')

def start_game():
    ps = list(G['players'].values())
    if len(ps) < 2: return 'Нужно хотя бы 2 игрока'
    if not pool(): return 'Выбери хотя бы одну тему с тестами'
    for p in ps: p.reset()
    k = max(1, min(G['set']['traitors'], len(ps) - 1))
    for p in random.sample(ps, k): p.role = 'traitor'
    G.update(phase='play', bodies=[], progress=0, lights=True, win=None, log=[], t0=now(), sab=0)
    for p in ps:
        p.tasks = random.sample(TASK_IDS, min(G['set'].get('myTasks', 5), len(TASK_IDS)))
    note('Игра началась. Читатели — делайте задания, предатель — среди вас.')
    return None

def new_task(p, done):
    """Вместо сделанного задания — новое место. Редко то же самое снова."""
    # то же место сразу не даём (иначе кажется, что задание не засчиталось); позже оно может вернуться снова
    free = [i for i in TASK_IDS if i not in p.tasks and i != done]
    return random.choice(free) if free else done

# ---------- действия игроков ----------
def give_question(p, kind):
    """Выдаёт вопрос. Если прошлый не решён — тот же самый."""
    if kind not in p.pend:
        qs = pool()
        if not qs: return None
        p.pend[kind] = make_question(random.choice(qs))
    p.ask = kind
    q = p.pend[kind]
    return {'kind': kind, 'id': q['id'], 'q': q['q'], 'tr': q['tr'], 'opts': q['opts']}

CHAT_R = 420   # слышно в этом радиусе

def near(p, x, y, r): return math.hypot(p.x - x, p.y - y) <= r

def act(p, m):
    t = m.get('t'); T = now(); S = G['set']
    if t == 'move':
        if G['phase'] == 'play' or G['phase'] == 'lobby':
            p.x, p.y = float(m.get('x', p.x)), float(m.get('y', p.y)); p.dir = 1 if m.get('d', 1) >= 0 else -1; p.mv = 1 if m.get('mv') else 0
        return None
    if t == 'set' and p.id == G['host'] and G['phase'] == 'lobby':
        s = m.get('set', {})
        if isinstance(s.get('subj'), dict):
            G['set']['subj'] = {k: [int(n) for n in v] for k, v in s['subj'].items() if k in BANK and v}
        for k, lo, hi in (('tasks', 3, 200), ('traitors', 1, 3), ('wrongCd', 0, 120), ('killCd', 0, 180), ('sabCd', 0, 300), ('myTasks', 1, 10)):
            if k in s:
                try: G['set'][k] = max(lo, min(hi, int(s[k])))
                except Exception: pass
        return None
    if t == 'start' and p.id == G['host'] and G['phase'] in ('lobby', 'end'):
        err = start_game()
        return {'t': 'toast', 'm': err} if err else None
    if t == 'lobby' and p.id == G['host']:
        G['phase'] = 'lobby'; G['win'] = None
        for q in G['players'].values(): q.reset()
        return None
    if t == 'color':                    # гардероб: только до начала игры, цвет не должен быть занят
        c = m.get('c')
        if G['phase'] == 'play': return {'t': 'toast', 'm': 'Цвет меняется только до начала игры'}
        if c not in COLORS: return None
        who = next((q for q in G['players'].values() if q.color == c and q.id != p.id), None)
        if who: return {'t': 'toast', 'm': 'Этот цвет уже занят: ' + who.name}
        p.color = c
        return {'t': 'col', 'c': c}
    if t == 'typing':
        p.typ = T if m.get('on') else 0
        return None
    if t == 'chat':
        txt = ' '.join(str(m.get('m', '')).split())[:90]
        if not txt or T - p.chatT < 1.2: return None
        p.chatT = T
        play = G['phase'] == 'play'; p.typ = 0
        to = [q.id for q in G['players'].values() if not play or q.id == p.id or (near(q, p.x, p.y, CHAT_R) and (q.dead or not p.dead))]
        G['chat'].append({'id': p.id, 'n': p.name, 'c': p.color, 'm': txt, 't': T, 'dead': p.dead and play, 'to': to})
        del G['chat'][:-30]
        return None
    if G['phase'] != 'play': return None

    if t == 'use':                      # задание у станции или починка света
        st = STATIONS.get(m.get('st'))
        if not st or not near(p, st['x'], st['y'], 90): return {'t': 'toast', 'm': 'Подойди ближе'}
        if st.get('fix'):
            if p.role == 'traitor' and not p.dead:
                if not G['lights']: return {'t': 'toast', 'm': 'Предатель свет не чинит — пусть читатели бегают в темноте'}
                if p.sabOk: return {'t': 'toast', 'm': 'Ты уже умеешь выключать свет — жми 💡 «Свет» где угодно'}
                p.sabOk = True
                return {'t': 'toast', 'm': '✓ Готово! Теперь кнопка 💡 «Свет» работает откуда угодно (раз в %d с)' % S['sabCd'], 'long': 1}
            if G['lights']: return {'t': 'toast', 'm': 'Свет горит. Щиток нужен, только когда свет погаснет'}
            if p.dead: return {'t': 'toast', 'm': 'Призрак не может чинить'}
            if p.cd.get('fix', 0) > T: return {'t': 'toast', 'm': 'Подожди %d с' % math.ceil(p.cd['fix'] - T)}
            return {'t': 'ask', **give_question(p, 'fix')}
        if p.role == 'traitor' and p.knife: return {'t': 'toast', 'm': 'Нож уже в руке — найди читателя. Одно задание = один нож'}
        if not G['lights'] and p.role != 'traitor': return {'t': 'toast', 'm': 'Темно — задания не работают. Сначала почините свет у красного щитка!'}
        if p.cd.get('task', 0) > T: return {'t': 'toast', 'm': 'Ошибка: подожди %d с' % math.ceil(p.cd['task'] - T)}
        if st['id'] not in p.tasks: return {'t': 'toast', 'm': 'Это не твоё задание. Твои светятся жёлтым (и на мини-карте)'}
        q = give_question(p, 'task'); p.st = st['id']
        return {'t': 'ask', **q} if q else {'t': 'toast', 'm': 'Нет вопросов'}
    if t == 'knife':
        if p.role != 'traitor' or p.dead: return None
        if p.knife: return {'t': 'toast', 'm': 'Нож уже у тебя'}
        return {'t': 'toast', 'm': 'Нож даётся за задание: беги к своему жёлтому месту и ответь верно', 'long': 1}
        if p.cd.get('kill', 0) > T: return {'t': 'toast', 'm': 'Нож остывает: %d с' % math.ceil(p.cd['kill'] - T)}
        if p.cd.get('knife', 0) > T: return {'t': 'toast', 'm': 'Ошибка: подожди %d с' % math.ceil(p.cd['knife'] - T)}
        return {'t': 'ask', **give_question(p, 'knife')}
    if t == 'answer':
        kind = m.get('kind')
        if kind not in p.pend or p.ask != kind: return None
        q = p.pend[kind]; ok = int(m.get('i', -1)) == q['right']
        res = {'t': 'res', 'kind': kind, 'ok': ok, 'right': q['right'], 'i': int(m.get('i', -1))}
        p.ask = None
        if not ok:
            p.cd[kind] = T + S['wrongCd']; res['wait'] = S['wrongCd']; del res['right']
            return res
        del p.pend[kind]
        if kind == 'task' and p.role == 'traitor':
            p.knife = True; res['knife'] = 1
            d = getattr(p, 'st', None)
            if d in p.tasks:
                p.tasks.remove(d); n = new_task(p, d)
                if n: p.tasks.append(n)
        elif kind == 'task':
            G['progress'] += 1; p.done += 1
            d = getattr(p, 'st', None)
            if d in p.tasks:
                p.tasks.remove(d); n = new_task(p, d)
                if n: p.tasks.append(n)
            check_win()
        elif kind == 'knife':
            p.knife = True
        elif kind == 'fix':
            if not G['lights']: G['lights'] = True; note(p.name + ' починил свет')
        return res
    if t == 'cancel':
        p.ask = None; return None
    if t == 'kill':
        if p.role != 'traitor' or p.dead or not p.knife: return None
        v = G['players'].get(m.get('id'))
        if not v or v.dead or v.role == 'traitor': return None
        if not near(p, v.x, v.y, 130): return {'t': 'toast', 'm': 'Слишком далеко — подойди вплотную'}   # запас на задержку интернета
        if v.ask:
            p.wk = v.id
            return {'t': 'toast', 'm': '🔪 Нож ждёт ответа'}
        do_kill(p, v)
        return None
    if t == 'sab':
        if p.role != 'traitor' or p.dead: return None
        if not p.sabOk: return {'t': 'toast', 'm': 'Сначала сходи к щитку в Щитовой и нажми «Использовать» — иди по стрелкам', 'long': 1}
        if not G['lights']: return {'t': 'toast', 'm': 'Свет уже выключен'}
        if G.get('sab', 0) > T: return {'t': 'toast', 'm': 'Саботаж будет через %d с' % math.ceil(G['sab'] - T)}
        G['lights'] = False; G['sab'] = T + S['sabCd']; note('Свет погас! Починить — у щитка.')
        return None
    return None

def do_kill(p, v):
    v.dead = True; v.ask = None; p.knife = False; p.wk = None
    G['bodies'].append({'x': v.x, 'y': v.y, 'c': v.color, 'n': v.name})
    check_win(True)

def waits():
    """Нож ждёт, пока жертва ответит на вопрос, потом срабатывает (если предатель ещё рядом)."""
    if G['phase'] != 'play': return
    for p in list(G['players'].values()):
        if not p.wk: continue
        v = G['players'].get(p.wk)
        if p.dead or not p.knife or not v or v.dead: p.wk = None; continue
        if v.ask: continue
        p.wk = None
        if near(p, v.x, v.y, 140): do_kill(p, v)
        else: p.msgs.append('Не успел: %s ответил и убежал далеко' % v.name)

# ---------- рассылка ----------
def view_for(p):
    T = now(); me = None
    ps = []
    for q in G['players'].values():
        # живые не видят призраков
        if q.dead and not p.dead and q.id != p.id and G['phase'] == 'play': continue
        ps.append({'id': q.id, 'n': q.name, 'c': q.color, 'x': round(q.x), 'y': round(q.y), 'd': q.dir, 'mv': q.mv, 'ty': 1 if T - q.typ < 6 else 0, 'dead': q.dead, 'on': q.ws is not None,
                   'tr': (q.role == 'traitor') if (G['phase'] == 'end' or (p.role == 'traitor' and G['phase'] == 'play')) else None,
                   'done': q.done if G['phase'] == 'end' else None})
    cd = lambda k: max(0, round(p.cd.get(k, 0) - T, 1))
    me = {'id': p.id, 'role': p.role if G['phase'] != 'lobby' else None, 'dead': p.dead, 'knife': p.knife, 'host': p.id == G['host'],
          'cd': {'task': cd('task'), 'knife': cd('knife'), 'kill': cd('kill'), 'fix': cd('fix'), 'sab': max(0, round(G.get('sab', 0) - T, 1))},
          'tasks': p.tasks, 'done': p.done, 'sabOk': p.sabOk,
          'wk': (G['players'][p.wk].name if p.wk in G['players'] else None)}
    st = {'t': 'st', 'phase': G['phase'], 'ps': ps, 'me': me, 'progress': G['progress'], 'tasks': G['set']['tasks'], 'lights': G['lights'],
          'bodies': G['bodies'], 'win': G['win'], 'log': [l['m'] for l in G['log'] if T - l['t'] < 8]}
    if G['phase'] == 'lobby': st['set'] = G['set']; st['pool'] = len(pool())
    # чат за последние 60 с; сообщения призраков видят только призраки
    st['chat'] = [{'id': c['id'], 'n': c['n'], 'c': c['c'], 'm': c['m'], 'a': round(T - c['t'], 1), 'k': round(c['t'], 2), 'dead': c['dead']}
                  for c in G['chat'] if T - c['t'] < 20 and p.id in c['to']][-8:]
    if p.msgs: st['msg'] = p.msgs[:]; p.msgs.clear()
    return st

async def loop():
    while True:
        await asyncio.sleep(TICK)
        try: waits()
        except Exception:
            import traceback; traceback.print_exc()
        for p in list(G['players'].values()):
            if p.ws:
                try: await p.ws.send(view_for(p))
                except Exception as e:
                    import traceback; traceback.print_exc(); p.ws = None

# ---------- маленький WebSocket и HTTP на стандартной библиотеке ----------
class WS:
    def __init__(self, r, w): self.r, self.w, self.lock = r, w, asyncio.Lock()
    async def send(self, obj):
        data = json.dumps(obj, ensure_ascii=False, separators=(',', ':')).encode('utf-8')
        n = len(data)
        head = bytes([0x81]) + (bytes([n]) if n < 126 else bytes([126]) + struct.pack('>H', n) if n < 65536 else bytes([127]) + struct.pack('>Q', n))
        async with self.lock:
            self.w.write(head + data); await self.w.drain()
    async def recv(self):
        while True:
            h = await self.r.readexactly(2)
            op, n = h[0] & 15, h[1] & 127
            if n == 126: n = struct.unpack('>H', await self.r.readexactly(2))[0]
            elif n == 127: n = struct.unpack('>Q', await self.r.readexactly(8))[0]
            if n > 1 << 20: raise ConnectionError('too big')
            mask = await self.r.readexactly(4) if h[1] & 128 else b'\0\0\0\0'
            data = bytes(b ^ mask[i % 4] for i, b in enumerate(await self.r.readexactly(n)))
            if op == 8: raise ConnectionError('closed')
            if op == 9:
                async with self.lock: self.w.write(bytes([0x8A, len(data)]) + data); await self.w.drain()
                continue
            if op in (1, 2): return data.decode('utf-8', 'replace')

TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml'}

async def http(reader, writer):
    try:
        head = await asyncio.wait_for(reader.readuntil(b'\r\n\r\n'), 15)
    except Exception:
        writer.close(); return
    lines = head.decode('latin-1').split('\r\n')
    try: meth, path, _ = lines[0].split(' ', 2)
    except ValueError: writer.close(); return
    hd = {}
    for l in lines[1:]:
        if ':' in l: k, v = l.split(':', 1); hd[k.strip().lower()] = v.strip()
    path = path.split('?')[0]
    if path == '/ws' and 'websocket' in hd.get('upgrade', '').lower():
        key = base64.b64encode(hashlib.sha1((hd.get('sec-websocket-key', '') + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').encode()).digest()).decode()
        writer.write(('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: %s\r\n\r\n' % key).encode()); await writer.drain()
        await player(WS(reader, writer)); writer.close(); return
    if path == '/topics':
        body = json.dumps({s: {**TOPICS[s], 'n': {t['n']: sum(1 for q in BANK[s] if q['t'] == t['n']) for t in TOPICS[s]['topics']}} for s in TOPICS}, ensure_ascii=False).encode()
        ctype = TYPES['.json']
    else:
        name = 'index.html' if path in ('/', '') else path.lstrip('/')
        full = os.path.normpath(os.path.join(HERE, name))
        if not full.startswith(HERE) or not os.path.isfile(full) or name.endswith('.py'):
            writer.write(b'HTTP/1.1 404 Not Found\r\nContent-Length: 0\r\n\r\n'); await writer.drain(); writer.close(); return
        body = open(full, 'rb').read(); ctype = TYPES.get(os.path.splitext(full)[1], 'application/octet-stream')
    writer.write(('HTTP/1.1 200 OK\r\nContent-Type: %s\r\nContent-Length: %d\r\nCache-Control: no-cache\r\nConnection: close\r\n\r\n' % (ctype, len(body))).encode() + body)
    await writer.drain(); writer.close()

async def player(ws):
    p = None
    try:
        hello = json.loads(await ws.recv())
        tok = str(hello.get('token', ''))[:40]
        p = next((q for q in G['players'].values() if q.token == tok), None)
        if p is None:
            if G['phase'] != 'lobby':
                await ws.send({'t': 'toast', 'm': 'Игра уже идёт. Подожди конца раунда.'}); return
            if len(G['players']) >= 10:
                await ws.send({'t': 'toast', 'm': 'Мест нет (максимум 10)'}); return
            G['seq'] += 1
            used = {q.color for q in G['players'].values()}
            col = hello.get('color') if hello.get('color') in COLORS and hello.get('color') not in used else next(c for c in COLORS if c not in used)
            p = P('p%d' % G['seq'], tok, (str(hello.get('name') or 'Игрок')[:14]).strip() or 'Игрок', col)
            G['players'][p.id] = p
            if not G['host']: G['host'] = p.id
            note(p.name + ' зашёл')
        if p.ws:
            try: p.ws.w.close()
            except Exception: pass
        p.ws = ws
        await ws.send({'t': 'hi', 'id': p.id, 'map': MAP, 'colors': COLORS})
        while True:
            m = json.loads(await ws.recv())
            r = act(p, m)
            if r: await ws.send(r)
    except (asyncio.IncompleteReadError, ConnectionError, json.JSONDecodeError, OSError):
        pass
    finally:
        if p and p.ws is ws:
            p.ws = None
            if G['phase'] == 'lobby':
                G['players'].pop(p.id, None); note(p.name + ' вышел')
                if G['host'] == p.id: G['host'] = next(iter(G['players']), None)
            elif G['host'] == p.id:
                G['host'] = next((q.id for q in G['players'].values() if q.ws), G['host'])

def lan_ip():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); s.connect(('8.8.8.8', 80)); ip = s.getsockname()[0]; s.close(); return ip
    except Exception: return '127.0.0.1'

async def main():
    srv = await asyncio.start_server(http, '0.0.0.0', PORT)
    asyncio.create_task(loop())
    n = sum(len(v) for v in BANK.values())
    print('Предатель в библиотеке — сервер запущен. Вопросов в базе: %d' % n)
    print('  на этом ПК:        http://localhost:%d' % PORT)
    print('  в той же Wi-Fi:    http://%s:%d' % (lan_ip(), PORT))
    async with srv: await srv.serve_forever()

if __name__ == '__main__':
    sys.stdout.reconfigure(line_buffering=True); sys.stderr.reconfigure(line_buffering=True)
    try: asyncio.run(main())
    except KeyboardInterrupt: pass
