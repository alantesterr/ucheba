/* Главный экран: предмет открыт, вопрос уже на экране. Место запоминается для каждого предмета. */
(function () {
  var R = window.R = {}, $ = U.$, $$ = U.$$, on = U.on, esc = U.esc, txt = U.txt, md = U.md, toast = U.toast, plural = U.plural, st = C.st, DD = document;
  st.room = st.room || { cur: 'cpp', s: {} };
  var MODES = { cpp: [['test', 'Тесты'], ['open', 'Вопросы']], phil: [['test', 'Тесты'], ['open', 'Письменно']], arch: [['test', 'Тесты'], ['open', 'Открытые']], ict: [['test', 'Тесты']], io: [['test', 'Тест теории'], ['open', 'Своими словами']] };
  R.modes = MODES;
  R.conf = function (s) { return st.room.s[s] || (st.room.s[s] = { mode: 'test', topic: 0, filter: 'smart', n: 15, on: 5, sets: {} }); };
  var cf, S, cs, timer = null;
  function q0(id) { return C.S[cs].by[id]; }
  function topicOf(n) { return C.S[cs].topics.filter(function (t) { return t.n === n; })[0]; }
  var FILT = { smart: 'само подберёт', none: 'только новые', err: 'мои ошибки', nt: 'неточные', code: 'с кодом', rk1: 'РК1', rk2: 'РК2', t16: 'РК1: темы 1–6', t715: 'ООП: темы 7–15' };
  R.filters = function (s) { return ['smart', 'none', 'err'].concat({ cpp: ['t16', 't715', 'code', 'nt'], phil: ['nt'], arch: ['nt'], ict: ['rk1', 'rk2'], io: [] }[s]); };
  R.pool = function (s, mode, topic, f) {
    var d = C.S[s], a = mode === 'open' ? d.open : d.q;
    return a.filter(function (q) { return (!topic || q.t === topic) && (f === 'none' ? !st.c[q.id] : f === 'err' ? (st.c[q.id] || {}).err : f === 'nt' ? q.nt : f === 'code' ? /```|cout|printf/.test(q.q) : f === 'rk1' ? q.rk === 1 : f === 'rk2' ? q.rk === 2 : f === 't16' ? q.t <= 6 : f === 't715' ? q.t > 6 : true); });
  };
  function mkSet(qs, o) { return Object.assign({ it: qs.map(function (q) { return { id: q.id, ord: q.v ? C.shuf(q.v.map(function (_, i) { return i; })) : null }; }), i: 0, t: Date.now() }, o || {}); }
  function fresh(s) {
    var c = R.conf(s), a = R.pool(s, c.mode, c.topic, c.filter), n = c.mode === 'open' ? c.on : c.n; if (!a.length) return mkSet([]);
    return mkSet(C.pick(a, Math.min(n || a.length, a.length)));
  }
  /* начать свой набор (из тем, ошибок, карты, плана) */
  R.start = function (o) {
    if (!o.qs.length) return toast('Здесь пока нет вопросов');
    var c = R.conf(o.s); c.mode = o.open ? 'open' : 'test'; c.sets[c.mode] = mkSet(o.qs, { label: o.label || 'выбранные', own: 1, back: o.back && !/^#\/s\//.test(o.back) ? o.back : '', exam: o.exam || 0, plan: o.block ? C.plan().b.indexOf(o.block) : -1 });
    if (/^sec-/.test(o.qs[0].id)) c.sets[c.mode].extra = o.qs[0]; C.save(); R.go('#/s/' + o.s);
  };
  R.newSet = function (s) { var c = R.conf(s); c.sets[c.mode] = fresh(s); C.save(); R.show(s); };
  function load(s) {
    cs = s; st.room.cur = s; cf = R.conf(s); if (!MODES[s].some(function (m) { return m[0] === cf.mode; })) cf.mode = 'test';
    S = cf.sets[cf.mode];
    if (S) { var n = S.it.length, b = S.i; S.it = S.it.filter(function (x, i) { var ok = !!q0(x.id) || (S.extra && S.extra.id === x.id); if (!ok && i < b) S.i--; return ok; }); if (!S.it.length && n) S = null; }
    if (!S || !S.it.length) S = cf.sets[cf.mode] = fresh(s); C.save();
  }
  function cur() { var x = S.it[S.i]; return x ? q0(x.id) || S.extra : null; }

  /* ---------- верх: предметы ---------- */
  R.tabs = function (s) { return '<div class="subs" role="navigation" aria-label="Предметы">' + C.order.map(function (x) { var e = 0; return '<button data-sub="' + x + '"' + (x === s ? ' aria-current="true"' : '') + ' class="' + x + '">' + C.name[x] + '<i style="width:' + C.pct(C.items(x)) + '%"></i></button>'; }).join('') + '</div>'; };
  function head() {
    var t = cf.topic && topicOf(cf.topic), n = S.it.length, m = MODES[cs], name = S.exam ? 'Пробный экзамен' : S.own ? S.label : (t ? 'Тема ' + t.n : cf.filter !== 'smart' ? FILT[cf.filter] : 'Все темы');
    return R.tabs(cs) + '<div class="hd">' + (m.length > 1 && !S.exam ? '<div class="sg">' + m.map(function (x) { return '<button data-mode="' + x[0] + '" aria-pressed="' + (x[0] === cf.mode) + '">' + x[1] + '</button>'; }).join('') + '</div>' : '') + '<button class="pickb" id="pick">' + esc(name) + ' · ' + plural(n, 'штука', 'штуки', 'штук') + ' ▾</button><span id="clock" class="mut sm"></span></div>' +
      '<div class="ticks" aria-hidden="true">' + (n <= 60 ? S.it.map(function (x, i) { return '<i class="' + (i === S.i ? 'c ' : '') + (S.exam ? (x.a != null ? 'x' : '') : x.g === 0 ? 'n' : x.g === 1 ? 'h' : x.g === 2 ? 'y' : '') + '"></i>'; }).join('') : '<b style="width:' + S.i / n * 100 + '%"></b>') + '</div>';
  }
  function bindHead() {
    on('[data-sub]', function (b) { R.go('#/s/' + b.getAttribute('data-sub')); });
    on('[data-mode]', function (b) { cf.mode = b.getAttribute('data-mode'); C.save(); R.show(cs); });
    if ($('#pick')) $('#pick').onclick = R.choose;
  }
  R.bindTabs = function () { on('[data-sub]', function (b) { R.go('#/s/' + b.getAttribute('data-sub')); }); };
  R.show = function (s) {
    load(s); clearInterval(timer); R.draw(''); var q = cur();
    if (!S.it.length) { U.app.innerHTML = head() + '<section class="card"><b>Здесь пусто</b><p class="mut">' + (cf.filter === 'err' ? 'Ошибок нет.' : 'По этому выбору вопросов нет.') + '</p><button class="btn p" id="rs">Решать все темы</button></section>'; bindHead(); $('#rs').onclick = function () { cf.topic = 0; cf.filter = 'smart'; R.newSet(cs); }; return bar(); }
    if (S.exam && !S.over) { var tick = function () { var l = Math.ceil((S.exam - Date.now()) / 1000), e = DD.getElementById('clock'); if (l <= 0) { clearInterval(timer); toast('Время вышло'); return finish(); } if (e) e.textContent = Math.floor(l / 60) + ':' + ('0' + l % 60).slice(-2); }; timer = setInterval(tick, 500); if (S.exam < Date.now()) return finish(); }
    if (S.i >= S.it.length) return S.exam && !S.over ? askEnd() : result();
    if (q.v) test(q); else open(q);
    bar(); R.side();
  };
  R.leave = function () { clearInterval(timer); };

  /* ---------- тест ---------- */
  function test(q) {
    var x = S.it[S.i], ru = cs === 'cpp' && st.set.ru, T = topicOf(q.t), c = st.c[q.id], done = x.a != null && !(S.exam && !S.over);
    if (!x.ord || x.ord.length !== q.v.length) x.ord = C.shuf(q.v.map(function (_, i) { return i; }));
    U.app.innerHTML = head() + '<div class="tags"><button data-t class="tl">' + (T ? T.n + '. ' + esc(T.t) : '') + '</button>' + (c && c.err && x.a == null ? '<span>была ошибка</span>' : '') + (q.dop ? '<span>доп.</span>' : '') + '</div><div class="qt">' + txt(q.q) + (ru && q.tr ? '<span class="tr">' + txt(q.tr) + '</span>' : '') + (q.img ? '<br><img class="qi" alt="Рисунок к вопросу" src="' + esc(q.img) + '">' : '') + '</div>' +
      x.ord.map(function (k, i) { var v = q.v[k]; return '<button class="ans' + (S.exam && !S.over && x.a === k ? ' sel' : '') + '" data-k="' + k + '"><span class="k">' + (i + 1) + '</span><span style="min-width:0">' + txt(v[0]) + (ru && v[1] ? '<span class="tr">' + esc(v[1]) + '</span>' : '') + '</span></button>'; }).join('') + '<div id="fb"></div>';
    bindHead(); $('[data-t]').onclick = function () { R.lecture(q); };
    on('.ans', function (b) { pickA(q, x, +b.getAttribute('data-k')); });
    if (done) reveal(q, x, 0);
  }
  function pickA(q, x, k) {
    if (S.exam && !S.over) { x.a = k; C.save(); if (S.i < S.it.length - 1) S.i++; else S.i = S.it.length; return R.show(cs); }
    if (x.a != null) return;
    x.a = k; x.prev = st.c[q.id] ? JSON.stringify(st.c[q.id]) : ''; x.g = k ? 0 : x.peek ? 1 : 2;
    if (k) { var p = st.pairs[q.id] || { n: 0 }; p.n++; p.w = q.v[k][0]; st.pairs[q.id] = p; }
    C.rate(cs, q.id, x.g); test(q); bar(); R.side();
    var fb = $('.fb').getBoundingClientRect(), lim = innerHeight - 90; if (fb.top > lim - 60) scrollBy({ top: Math.min(fb.top - 140, fb.bottom - lim + 10), behavior: 'auto' });
    if (!k && conf('fast')) { var me = S, i = S.i; setTimeout(function () { if (me === S && S.i === i && /^#\/s\//.test(location.hash) && !DD.querySelector('dialog[open]') && !U.labOpen()) R.next(); }, 800); }
  }
  function conf(k) { return cf[k] == null ? (k === 'fast' ? cs === 'ict' : null) : cf[k]; }
  R.fast = function () { return conf('fast'); };
  function labOf(t) { var r = null; C.S[cs].labs.forEach(function (l) { if (l.t === t) l.tasks.forEach(function (k) { if (!r && !st.labs[k.id]) r = k; }); }); return r; }
  function reveal(q, x) {
    var k = x.a, ok = k === 0, lab = labOf(q.t), demo = U.hasDemo(cs, q);
    $$('.ans').forEach(function (b) { var j = +b.getAttribute('data-k'); b.disabled = true; if (j === 0) { b.classList.add('ok'); b.insertAdjacentHTML('beforeend', '<span class="m">✓</span>'); } else if (j === k) { b.classList.add('no'); b.insertAdjacentHTML('beforeend', '<span class="m">✕</span>'); } });
    $('#fb').innerHTML = '<div class="fb"><div class="res ' + (ok ? 'ok' : 'no') + '" role="status">' + (ok ? 'Верно' : 'Пока нет') + (ok && x.g === 2 && x.prev != null && !S.over ? '<button class="lnk" id="gu">я угадал</button>' : '') + '</div>' + (q.ex ? '<div id="ex"' + (ok ? ' hidden' : '') + '>' + U.why(q, k) + '</div>' : '') + (q.nt ? '<div class="box">Не точно: ' + esc(q.nt) + '</div>' : '') + (q.orig ? '<details class="sm mut"><summary>изменено: как было в файле</summary><pre>' + esc(q.orig) + '</pre></details>' : '') + (st.notes[q.id] ? '<div class="box">Моя подсказка: ' + esc(st.notes[q.id]) + '</div>' : '') +
      '<div class="mini">' + (q.ex && ok ? '<button class="lnk" data-w>почему так</button>' : '') + (cs !== 'io' || q.src || topicOf(q.t) ? '<button class="lnk" data-l>лекция</button>' : '') + (demo ? '<button class="lnk" data-d>' + (cs === 'cpp' ? 'запустить код' : 'показать') + '</button>' : '') + (lab ? '<button class="lnk" data-lab>лабка к теме</button>' : '') + '</div></div>';
    var b = $('#gu'); if (b) b.onclick = function () { if (x.prev) st.c[q.id] = JSON.parse(x.prev); else st.c[q.id] = null; if (!st.c[q.id]) st.c[q.id] = undefined; var d = C.today(); d.n--; d.ok--; d.s[cs]--; x.g = 1; C.rate(cs, q.id, 1); x.prev = null; C.save(); test(q); bar(); };
    if ($('[data-w]')) $('[data-w]').onclick = function () { $('#ex').hidden = !$('#ex').hidden; };
    if ($('[data-l]')) $('[data-l]').onclick = function () { R.lecture(q); };
    if ($('[data-d]')) $('[data-d]').onclick = function () { U.demo(cs, q); };
    if ($('[data-lab]')) $('[data-lab]').onclick = function () { U.lab(cs, lab.id, function () { R.show(cs); }); };
  }

  /* ---------- открытый вопрос ---------- */
  var STOP = /^(котор.*|явля.*|потому|поэтому|например|только|может|можно|между|через|после|перед|также|когда|чтобы|этого|этому|более|менее|самый|очень|всего|всегда|кажд.*|нужно|лекции|вопрос|ответ|друг.*|больше|меньше|разные|первый|второй|быва.*|запомни|коротко|ловушка|самого|свое.*|свои.*|такой|такие|иначе|здесь|отличие|личность)$/;
  function keys(o) {
    var a = [], seen = {}, add = function (w) { var k = w.toLowerCase().trim(); if (k.length < 3 || STOP.test(k) || seen[k.slice(0, 6)]) return; seen[k.slice(0, 6)] = 1; a.push(w.trim()); };
    (o.a.match(/\*\*(.+?)\*\*/g) || []).forEach(function (b) { var w = b.replace(/\*/g, '').replace(/[.:,;]$/, ''); if (w.length < 34 && !/[?]/.test(w)) add(w); });
    if (!o.long || a.length < 4) (o.a.replace(/[*`]/g, '').match(/[А-Яа-яёЁA-Za-z][А-Яа-яёЁA-Za-z\-]{4,}/g) || []).forEach(function (w) { if (a.length < 9) add(w); });
    return a.slice(0, o.long ? 16 : 9);
  }
  function has(t, w) { t = t.toLowerCase(); var p = w.toLowerCase().split(/[^a-zа-яё0-9+]+/).filter(function (x) { return x.length > 2; }); if (!p.length) return t.indexOf(w.toLowerCase()) >= 0; return p.every(function (x) { return t.indexOf(x.slice(0, Math.max(3, Math.ceil(x.length * 0.65)))) >= 0; }); }
  function open(o) {
    var x = S.it[S.i], T = topicOf(o.t), ks = keys(o), val = (x.val || '').trim();
    U.app.innerHTML = head() + '<div class="tags"><button data-t class="tl">' + (T ? T.n + '. ' + esc(T.t) : '') + '</button></div><div class="qt">' + txt(o.q) + '</div><textarea id="ta" aria-label="Твой ответ" placeholder="' + (o.long ? 'Пиши по памяти, 5–7 предложений.' : 'Ответь вслух или напиши.') + '" style="min-height:' + (o.long ? 220 : 96) + 'px">' + esc(x.val || '') + '</textarea>' + (x.sh ? '' : '<div class="row"><button class="btn" id="hint">Подсказка</button><button class="btn p" id="chk">Показать ответ</button></div>') + '<div id="fb"></div>';
    bindHead(); $('[data-t]').onclick = function () { R.lecture(o); };
    $('#ta').oninput = function () { x.val = this.value; C.save(); };
    if (!x.sh) { $('#hint').onclick = function () { $('#fb').innerHTML = '<div class="box">Начала опорных слов: ' + esc(ks.slice(0, 6).map(function (w) { return w.slice(0, 2) + '…'; }).join('  ')) + '</div>'; }; $('#chk').onclick = function () { x.sh = 1; C.save(); open(o); bar(); R.side(); $('#fb').scrollIntoView({ block: 'start' }); scrollBy(0, -70); }; return; }
    var hit = ks.filter(function (w) { return has(val, w); }).length;
    $('#fb').innerHTML = '<div class="fb">' + (val ? '<p class="mut sm" style="margin-top:10px">Опорные слова: ' + hit + ' из ' + ks.length + ' (сверка слов, не смысла)</p><div class="kw">' + ks.map(function (w) { var y = has(val, w); return '<span class="' + (y ? 'y' : '') + '">' + (y ? '✓ ' : '') + esc(w) + '</span>'; }).join('') + '</div>' : '') + '<div class="card lec" style="margin-top:10px">' + md(o.a) + '</div><div class="row gr"><button class="btn" data-g="0" aria-pressed="' + (x.g === 0) + '">Не знал</button><button class="btn" data-g="1" aria-pressed="' + (x.g === 1) + '">Частично</button><button class="btn" data-g="2" aria-pressed="' + (x.g === 2) + '">Знал</button></div></div>';
    on('[data-g]', function (b) { var g = +b.getAttribute('data-g'); if (x.g == null) { x.g = g; if (!/^sec-/.test(o.id)) C.rate(cs, o.id, g); C.save(); } R.next(); });
  }

  /* ---------- итог набора ---------- */
  function askEnd() {
    var left = S.it.filter(function (x) { return x.a == null; }).length;
    U.app.innerHTML = head() + '<section class="card"><b>' + (left ? 'Без ответа: ' + left : 'Ответил на всё') + '</b><p class="mut">Вернуться можно кнопкой «Назад».</p><button class="btn p w" id="fin">Закончить экзамен</button></section>'; bindHead(); $('#fin').onclick = finish; bar();
  }
  function finish() {
    S.over = 1; S.it.forEach(function (x) { var q = q0(x.id); if (!q || x.g != null) return; x.g = x.a === 0 ? 2 : 0; if (x.a > 0) { var p = st.pairs[q.id] || { n: 0 }; p.n++; p.w = q.v[x.a][0]; st.pairs[q.id] = p; } if (x.a != null) C.rate(cs, q.id, x.g); });
    S.i = S.it.length; C.save(); R.show(cs);
  }
  function result() {
    var n = S.it.filter(function (x) { return x.g != null; }).length, ok = S.it.filter(function (x) { return x.g === 2; }).length, bad = S.it.filter(function (x) { return x.g === 0 || x.g === 1; }), pc = n ? Math.round(ok / (S.exam ? S.it.length : n) * 100) : 0;
    if (S.plan >= 0 && C.plan().b[S.plan]) { C.plan().b[S.plan].done = 1; C.save(); }
    U.app.innerHTML = head() + '<section class="card"><div class="big">' + pc + '%</div><p class="mut">верно ' + ok + ' из ' + (S.exam ? S.it.length : n) + (n < S.it.length ? ', пропущено ' + (S.it.length - n) : '') + '</p>' + (n ? '<p style="margin:0">Не подглядывая, назови вслух 3 вещи, которые сейчас узнал.</p>' : '') + '</section><div class="row">' + (bad.length ? '<button class="btn" id="rb">Повторить ошибки (' + bad.length + ')</button>' : '') + '<button class="btn p" id="mo">' + (S.back ? 'Готово' : 'Ещё ' + ((cf.mode === 'open' ? cf.on : cf.n) || 'все')) + '</button></div>' + (bad.length ? '<h2>Ошибки</h2><div class="list">' + bad.map(function (x) { var q = q0(x.id) || S.extra; return '<button class="li" data-j="' + S.it.indexOf(x) + '"><span class="g"><span class="sm mut">' + esc(q.q.replace(/```\w*/g, ' ').slice(0, 130)) + '</span>' + (q.v ? '<b>' + esc(q.v[0][0].slice(0, 110)) + '</b>' : '') + '</span></button>'; }).join('') + '</div>' : '');
    bindHead(); $('#mo').onclick = R.next;
    if ($('#rb')) $('#rb').onclick = function () { R.start({ s: cs, qs: C.shuf(bad.map(function (x) { return q0(x.id); }).filter(Boolean)), open: cf.mode === 'open', label: 'ошибки' }); };
    on('[data-j]', function (b) { S.i = +b.getAttribute('data-j'); C.save(); R.show(cs); });
    bar(); R.side();
  }
  R.next = function () {
    if (S.i >= S.it.length) { if (S.exam && !S.over) return; var b = S.back; if (b) { S.back = ''; C.save(); cf.sets[cf.mode] = null; C.save(); return R.go(b); } return R.newSet(cs); }
    S.i++; C.save(); R.show(cs);
  };
  R.prev = function () { if (S.i > 0) { S.i--; C.save(); R.show(cs); } };

  /* ---------- низ: назад, мульти, вперёд ---------- */
  var IC = { b: 'M15 5l-7 7 7 7', f: 'M9 5l7 7-7 7', m: 'M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z' }, svg = function (p) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + p + '"/></svg>'; };
  function bar() {
    var x = S.it[S.i], end = S.i >= S.it.length, live = S.exam && !S.over;
    R.bar({ b: S.i > 0, bt: 'Назад', ft: end ? (S.back ? 'Готово' : 'Ещё') : S.i === S.it.length - 1 ? 'Итог' : x && (x.a != null || x.g != null) ? 'Вперёд' : 'Пропустить', f: !(end && live), hot: !!(x && (x.a != null || x.g != null)), prev: R.prev, next: R.next });
  }
  R.bar = function (o) {
    var n = DD.getElementById('nav'); n.innerHTML = '<button id="nb"' + (o.b ? '' : ' disabled') + '>' + svg(IC.b) + '<span>' + o.bt + '</span></button><button id="nm" aria-haspopup="dialog" aria-label="Все функции">' + svg(IC.m) + '</button><button id="nf"' + (o.f ? '' : ' disabled') + (o.hot ? ' class="hot"' : '') + '><span>' + o.ft + '</span>' + svg(IC.f) + '</button>';
    DD.getElementById('nb').onclick = o.prev; DD.getElementById('nf').onclick = o.next; DD.getElementById('nm').onclick = R.menu;
  };

  /* ---------- что решать и сколько ---------- */
  R.choose = function () {
    if (S.exam && !S.over) { if (confirm('Закончить пробный экзамен?')) finish(); return; }
    var nk = cf.mode === 'open' ? 'on' : 'n', d = U.dlg('Что решать', '<div class="lb">Сколько штук</div><div class="chips2">' + [5, 10, 15, 20, 30, 50, 0].map(function (n) { return '<button class="chip" data-n="' + n + '" aria-pressed="' + (cf[nk] === n) + '">' + (n || 'все') + '</button>'; }).join('') + '<input type="number" id="nn" min="1" max="999" placeholder="своё" aria-label="Своё число" value="' + ([5, 10, 15, 20, 30, 50, 0].indexOf(cf[nk]) < 0 ? cf[nk] : '') + '"></div>' + (cf.mode === 'test' ? '<div class="lb">Какие</div><div class="chips2">' + R.filters(cs).map(function (f) { return '<button class="chip" data-f="' + f + '" aria-pressed="' + (cf.filter === f) + '">' + FILT[f] + '</button>'; }).join('') + '</div>' : '') + '<div class="lb">Тема</div><select id="tp"><option value="0">все темы</option>' + C.S[cs].topics.map(function (t) { var k = R.pool(cs, cf.mode, t.n, 'smart').length; return k ? '<option value="' + t.n + '"' + (cf.topic === t.n ? ' selected' : '') + '>' + t.n + '. ' + esc(t.t.slice(0, 60)) + ' (' + k + ')</option>' : ''; }).join('') + '</select><label class="ck" style="margin-top:12px"><input type="checkbox" id="fs"' + (conf('fast') ? ' checked' : '') + '> <span style="margin:0">после верного сразу следующий</span></label><p class="mut sm" id="cnt"></p><button class="btn p w" id="go">Поехали</button>');
    var w = { n: cf[nk], f: cf.mode === 'test' ? cf.filter : 'smart', t: cf.topic }, upd = function () { var k = R.pool(cs, cf.mode, w.t, w.f).length; $('#cnt', d).textContent = 'Подходит: ' + k; $$('[data-n]', d).forEach(function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-n') === w.n); }); $$('[data-f]', d).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-f') === w.f); }); $('#go', d).disabled = !k; };
    on('[data-n]', function (b) { w.n = +b.getAttribute('data-n'); $('#nn', d).value = ''; upd(); }, d); on('[data-f]', function (b) { w.f = b.getAttribute('data-f'); if (w.f !== 'smart') { w.t = 0; $('#tp', d).value = 0; } upd(); }, d);
    $('#nn', d).oninput = function () { var v = Math.round(+this.value); if (v > 0) { w.n = v; upd(); } }; $('#tp', d).onchange = function () { w.t = +this.value; upd(); };
    $('#go', d).onclick = function () { cf[nk] = w.n; cf.filter = w.f; cf.topic = w.t; cf.fast = $('#fs', d).checked; d.close(); R.newSet(cs); }; upd();
  };

  /* ---------- лекция: на ПК сбоку, на телефоне окном ---------- */
  function wide() { return innerWidth >= 1080; }
  R.lecture = function (q) {
    var sc = C.src(cs, q), x = S.it[S.i]; if (!sc || !sc.t.secs) return toast('Лекции по этой теме нет');
    if (S.exam && !S.over) return toast('На экзамене лекции закрыты');
    if (x && x.a == null && x.g == null) x.peek = 1; if (sc.i < 0) sc.i = 0;
    if (wide()) { st.set.side = 1; C.save(); R.side(); return; } U.secDlg(cs, sc);
  };
  R.side = function () {
    var p = DD.getElementById('side'), q = cur(), x = S && S.it[S.i], on1 = wide() && st.set.side && /^#\/s\//.test(location.hash || '#/s/') && q && !(S.exam && !S.over); DD.body.classList.toggle('two', !!on1); p.hidden = !on1; if (!on1) return;
    var sc = C.src(cs, q); if (!sc || !sc.t.secs) { p.innerHTML = '<button class="ib" data-x aria-label="Закрыть">✕</button><p class="mut">Лекции по этой теме нет.</p>'; } else {
      var i = sc.i < 0 ? 0 : sc.i, hide = x.a == null && x.g == null && !x.sh && !x.peek, show = function (j) { $('.lec', p).innerHTML = md(sc.t.secs[j].md); p.scrollTop = 0; };
      p.innerHTML = '<div class="top"><select aria-label="Раздел лекции">' + sc.t.secs.map(function (s, j) { return '<option value="' + j + '"' + (j === i ? ' selected' : '') + '>' + esc(s.t) + '</option>'; }).join('') + '</select><button class="ib" data-x aria-label="Закрыть">✕</button></div>' + (hide ? '<div class="cover"><p>Сначала ответь сам. Лекция откроется после ответа.</p><button class="btn" data-open>Открыть сейчас</button></div>' : '') + '<div class="lec"' + (hide ? ' hidden' : '') + '></div>';
      show(i); $('select', p).onchange = function () { show(+this.value); }; if (hide) $('[data-open]', p).onclick = function () { x.peek = 1; C.save(); R.side(); };
    }
    $('[data-x]', p).onclick = function () { st.set.side = 0; C.save(); R.side(); };
  };
  addEventListener('resize', function () { if (S && /^#\/s\//.test(location.hash)) R.side(); });

  /* ---------- мульти-кнопка ---------- */
  function gq(q, w) { var s = { cpp: 'C++ Builder', phil: 'философия', arch: 'архитектура компьютера', ict: 'ИКТ', io: 'исследование операций' }[cs]; return encodeURIComponent((w || (q ? q.q.replace(/```\w*|\s+/g, ' ').slice(0, 140) : '')) + ' ' + s); }
  R.menu = function () {
    if (!cs) load(st.room.cur);
    var inR = /^#\/s\//.test(location.hash), q = inR ? cur() : null, x = q && S.it[S.i], live = inR && S.exam && !S.over, d, sc = q && C.src(cs, q), done = x && (x.a != null || x.sh), t = q && topicOf(q.t), lab = q && labOf(q.t), er = C.errs(C.S[cs].q.concat(C.S[cs].open)).length;
    var it = function (id, ic, n, sub) { return '<button class="mi" data-m="' + id + '"><span class="ic">' + ic + '</span><b>' + n + '</b>' + (sub ? '<span>' + sub + '</span>' : '') + '</button>'; }, sec = function (n, a) { a = a.filter(Boolean); return a.length ? '<div class="lb">' + n + '</div><div class="mg">' + a.join('') + '</div>' : ''; };
    if (live) { d = U.dlg('Пробный экзамен', '<p>Подсказки выключены.</p><button class="btn p w" data-m="end">Закончить экзамен</button>'); on('[data-m]', function () { d.close(); finish(); }, d); return; }
    var h = q ? '<div class="askb"><textarea id="aq" rows="1" placeholder="Что непонятно? (не обязательно)" aria-label="Что непонятно"></textarea><div class="row"><button class="btn p" data-m="claude">Claude</button><button class="btn p" data-m="gpt">ChatGPT</button><button class="btn" data-m="google">Google</button></div><p class="sm mut">Для ИИ скопируется лекция, вопрос и варианты. В чате: Ctrl+V.</p></div>' : '';
    h += sec('Этот вопрос', q ? [sc && sc.t.secs && it('lec', '📖', 'Лекция'), done && q.ex && it('why', '💡', 'Почему так'), U.hasDemo(cs, q.v ? q : { v: [['']], q: '' }) && q.v && it('demo', '▶', cs === 'cpp' ? 'Запустить код' : 'Показать'), cs === 'cpp' && q.v && it('ru', 'RU', st.set.ru ? 'Убрать перевод' : 'Перевод'), it('yt', '🎬', 'Видео'), cs === 'phil' && it('wiki', 'W', 'Википедия'), it('pics', '🖼', 'Картинки'), q.v && it('note', '📝', 'Заметка'), q.v && !S.extra && it('edit', '✏️', 'Исправить')] : []);
    var m = C.S[cs].labs.reduce(function (a, l) { return a.concat(l.tasks); }, []), dl = m.filter(function (k) { return st.labs[k.id]; }).length;
    h += sec('Экзамен', [it('exam', '⏱', 'Пробный', 'на время'), it('err', '❗', 'Ошибки', er ? er + ' шт.' : 'нет'), it('map', '▦', 'Карта', 'видел / не видел'), it('topics', '📚', 'Темы', 'и лекции'), cs === 'cpp' && it('words', 'Aa', 'Слова', 'английский'), cs === 'phil' && it('who', '👤', 'Кто это?', 'философы'), cs === 'arch' && it('nums', '🔢', 'Числа', 'тренажёр'), cs === 'io' && it('order', '🧩', 'Алгоритмы', 'собери шаги')]);
    h += sec(cs === 'io' ? 'Защита и задачи' : 'Практика, дополнительно', [cs !== 'ict' && m.length && lab && it('lab1', '🧪', 'Лабка к теме', esc(lab.n.slice(0, 26))), m.length && it('labs', '🗂', 'Все лабки', dl + ' из ' + m.length), cs === 'cpp' && it('pc', '🛠', 'Builder', 'пустой'), cs === 'arch' && it('pc', '🖥', 'Компьютер', 'EWB, ассемблер'), cs === 'io' && it('def', '🎤', 'Защита', 'метода'), cs === 'io' && it('pdf', '📕', 'Учебник', t && t.page ? 'стр. ' + t.page : 'PDF')]);
    h += sec('Учёба', [it('plan', '📅', 'План дня'), it('lecs', '🔎', 'Поиск', 'по лекциям'), it('pr', '📈', 'Прогресс'), it('base', '☰', 'Все вопросы'), it('set', '⚙', 'Настройки')]);
    d = U.dlg(C.name[cs], h); d.classList.add('sheet');
    var url = function (u) { window.open(u, '_blank', 'noopener'); }, w = function () { var a = $('#aq', d); return a ? a.value.trim() : ''; };
    var ai = function (u) { var p = U.prompt(cs, q.v ? q : null, { t: sc && sc.t, sec: null, my: x.a, open: q.v ? null : q, val: x.val || '', full: 1, text: w() || (q.v ? (x.a > 0 ? 'Почему мой вариант неверный, а правильный верный? Объясни просто.' : 'Объясни просто, почему такой ответ.') : x.val ? 'Проверь мой ответ: что верно, что упустил. Оцени из 10.' : 'Объясни просто.') }); U.copy(p, d, u); };
    var act = {
      claude: function () { ai('https://claude.ai/new'); }, gpt: function () { ai('https://chatgpt.com/'); }, google: function () { url('https://www.google.com/search?q=' + gq(q, w())); d.close(); },
      lec: function () { d.close(); R.lecture(q); }, why: function () { d.close(); var e = $('#ex'); if (e) { e.hidden = false; e.scrollIntoView({ block: 'center' }); } }, demo: function () { d.close(); U.demo(cs, q); }, ru: function () { st.set.ru = !st.set.ru; C.save(); d.close(); R.show(cs); },
      yt: function () { url('https://www.youtube.com/results?search_query=' + gq(q, w())); d.close(); }, wiki: function () { url('https://ru.wikipedia.org/w/index.php?search=' + encodeURIComponent(w() || (q.v ? q.v[0][0] : q.q.replace('Опиши тему: ', '')).slice(0, 80))); d.close(); }, pics: function () { url('https://www.google.com/search?tbm=isch&q=' + gq(q, w())); d.close(); },
      note: function () { d.close(); var n = U.dlg('Моя подсказка', '<textarea id="nt" aria-label="Заметка">' + esc(st.notes[q.id] || '') + '</textarea><button class="btn p w" id="ok" style="margin-top:8px">Сохранить</button>'); $('#ok', n).onclick = function () { var v = $('#nt', n).value.trim(); if (v) st.notes[q.id] = v; else st.notes[q.id] = ''; C.save(); n.close(); R.show(cs); }; },
      edit: function () { d.close(); U.editQ(cs, q, function () { if (x.a != null) { var old = q.v[x.a][0], nq = q0(q.id), nk = 0; if (nq) { nq.v.forEach(function (v, i) { if (v[0] === old) nk = i; }); x.a = nk; x.ord = null; } } R.show(cs); }); },
      exam: function () { d.close(); R.exam(); }, lab1: function () { d.close(); U.lab(cs, lab.id, function () { R.show(cs); }); }, pc: function () { d.close(); U.lab(cs, ''); }, pdf: function () { url('files/io.pdf' + (t && t.page ? '#page=' + t.page : '')); d.close(); }
    }, nav = { err: '#/e/' + cs, map: '#/m/' + cs, topics: '#/tp/' + cs, words: '#/x/words', who: '#/x/who', nums: '#/x/nums', order: '#/x/order', labs: '#/labs/' + cs, def: '#/x/def', plan: '#/plan', lecs: '#/lec', pr: '#/pr', base: '#/b/' + cs, set: '#/set' };
    on('[data-m]', function (b) { var k = b.getAttribute('data-m'); if (act[k]) act[k](); else { d.close(); R.go(nav[k]); } }, d);
  };
  R.exam = function () {
    var tot = C.S[cs].q.length, d = U.dlg('Пробный экзамен', '<label><span>Сколько вопросов</span><input type="number" id="en" min="1" max="' + tot + '" value="' + Math.min(40, tot) + '"></label><label><span>Минут</span><input type="number" id="em" min="1" max="300" value="40"></label><p class="mut sm">Без подсказок, ответ можно менять, итог в конце.</p><button class="btn p w" id="eg">Начать</button>');
    $('#eg', d).onclick = function () { var n = Math.max(1, Math.min(tot, +$('#en', d).value || 20)), m = Math.max(1, +$('#em', d).value || n); d.close(); R.start({ s: cs, qs: C.shuf(C.S[cs].q).slice(0, n), exam: Date.now() + m * 6e4 }); };
  };
  R.key = function (e) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { var b = DD.getElementById(e.key === 'ArrowRight' ? 'nf' : 'nb'); if (b && !b.disabled) { e.preventDefault(); b.click(); } return; }
    if (e.code === 'KeyM') { e.preventDefault(); R.menu(); return; }
    if (!/^#\/s\//.test(location.hash)) return;
    if (e.code === 'KeyL' && cur()) { e.preventDefault(); R.lecture(cur()); return; }
    var x = S.it[S.i]; if (/^[1-9]$/.test(e.key) && x && (x.a == null || (S.exam && !S.over))) { var a = $$('.ans')[+e.key - 1]; if (a) { e.preventDefault(); a.click(); } }
    else if ((e.key === 'Enter' || e.key === ' ') && x && x.a != null && !/BUTTON|A|SUMMARY/.test(e.target.tagName)) { e.preventDefault(); R.next(); }
  };
})();
