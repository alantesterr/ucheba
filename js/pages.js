/* Экраны: сегодня, предмет, тема, лекция, ошибки, карта вопросов, прогресс */
(function () {
  var P = window.P = {}, $ = U.$, $$ = U.$$, on = U.on, esc = U.esc, md = U.md, st = C.st, qn = U.qn, plural = U.plural;
  st.notes = st.notes || {};
  var ST = { known: 'знаю', learn: 'учу', err: 'ошибка', none: 'не видел' };
  C.state = function (q) { var c = st.c[q.id]; return !c ? 'none' : c.err ? 'err' : c.b >= 3 ? 'known' : 'learn'; };
  function tally(a) { var r = { known: 0, learn: 0, err: 0, none: 0 }; a.forEach(function (q) { r[C.state(q)]++; }); return r; }
  function all(s) { var d = C.S[s]; return d.q.concat(d.open); }
  function strip(a) { var r = tally(a); return '<div class="strip" role="img" aria-label="знаю ' + r.known + ', учу ' + r.learn + ', ошибки ' + r.err + ', не видел ' + r.none + '">' + ['known', 'learn', 'err', 'none'].map(function (k) { return r[k] ? '<i class="' + k + '" style="flex:' + r[k] + '"></i>' : ''; }).join('') + '</div>'; }
  function legend(a) { var r = tally(a); return '<div class="leg">' + ['known', 'learn', 'err', 'none'].map(function (k) { return '<span><i class="' + k + '"></i>' + ST[k] + ' <b>' + r[k] + '</b></span>'; }).join('') + '</div>'; }
  function brief(t) { var o = []; (t.secs || []).forEach(function (s) { var m = s.md.match(/^! Коротко: ?(.+)$/m); if (m && o.length < 8) o.push(m[1]); }); return o; }
  function mainSecs(t) { return (t.secs || []).map(function (s, i) { return { s: s, i: i }; }).filter(function (x) { return !/^(Цель и план|Вопросы УМКД|СРС|Задания СРО)/.test(x.s.t); }); }
  function tile(id, name, sub, cls) { return '<button class="tile ' + (cls || '') + '" ' + (id.charAt(0) === '#' ? 'data-go="' + id + '"' : 'id="' + id + '"') + '><b>' + name + '</b><span>' + sub + '</span></button>'; }
  var bind = function (id, f) { var e = document.getElementById(id); if (e) e.onclick = f; };

  /* ================= сегодня ================= */
  P.home = function (A) {
    var plan = C.plan(), nx = C.next(), dn = plan.b.filter(function (x) { return x.done; }).length, sk = C.streak(), h = '<h1 class="hi">' + (nx ? 'Что делаем сегодня' : 'На сегодня всё') + '</h1>';
    if (nx) h += '<section class="card now ' + nx.s + '"><div class="steps" aria-hidden="true">' + plan.b.map(function (b) { return '<i class="' + (b.done ? 'd' : b === nx ? 'c' : '') + '"></i>'; }).join('') + '</div><div class="what">' + esc(A.blockName(nx)) + '</div><p>Шаг ' + (dn + 1) + ' из ' + plan.b.length + ', около ' + plural(A.mins(nx), 'минуты', 'минут', 'минут') + '</p><button class="btn p w" id="start">Начать</button><button class="lnk" id="skip">Выбрать другое</button></section>';
    else h += '<section class="card now"><p style="margin:0 0 12px">План выполнен. Теперь отдых и сон: во сне память закрепляется.</p><button class="btn w" id="more">Ещё одна порция</button></section>';
    h += '<p class="tip">' + (sk ? '<b>' + plural(sk, 'день', 'дня', 'дней') + ' подряд.</b> ' : '') + esc(C.tips[new Date().getDate() % C.tips.length]) + '</p>';
    if (!Object.keys(st.exams).length) h += '<button class="btn w" data-go="#/set">Поставить даты экзаменов</button>';
    if (C.saveFail) h += '<p class="box">Браузер не даёт сохранять прогресс (приватное окно?).</p>';
    A.draw(h);
    bind('start', function () { A.runBlock(nx); });
    bind('skip', function () {
      var d = U.dlg('Что удобнее сейчас?', '<button class="btn w" data-five style="margin-bottom:8px">Нет сил: только 5 вопросов</button>' + plan.b.map(function (b, i) { return b.done ? '' : '<button class="btn w" style="margin-bottom:8px" data-i="' + i + '">' + esc(A.blockName(b)) + '</button>'; }).join(''));
      $('[data-five]', d).onclick = function () { var s = nx.t === 'test' ? nx.s : 'phil'; d.close(); A.start({ s: s, qs: C.pick(C.items(s), 5), back: '#/plan' }); };
      on('[data-i]', function (e) { d.close(); A.runBlock(plan.b[+e.getAttribute('data-i')]); }, d);
    });
    bind('more', function () { var s = C.order.filter(function (x) { return C.S[x].q.length; }).sort(function (a, b) { return C.due(C.items(b)).length - C.due(C.items(a)).length; })[0]; A.start({ s: s, qs: C.pick(C.items(s), +st.set.size), back: '#/plan' }); });
  };

  /* ================= темы ================= */
  P.topics = function (A, s) {
    var d = C.S[s];
    A.draw(A.top(C.name[s] + ': темы', '#/s/' + s) + '<input type="search" id="find" placeholder="Найти в лекциях" aria-label="Найти в лекциях"><div id="fl">' + topicList(A, s) + '</div>');
    var base = $('#fl').innerHTML;
    $('#find').oninput = function () { var v = this.value.trim(); if (v.length < 3) { $('#fl').innerHTML = base; } else $('#fl').innerHTML = found([s], v); on('[data-go]', function (e) { A.go(e.getAttribute('data-go')); }, $('#fl')); };
  };
  function topicList(A, s) { return '<div class="list">' + C.S[s].topics.map(function (t) { var x = C.items(s, t.n), y = x.length ? x : A.openOf(s, t.n); return '<button class="li" data-go="#/t/' + s + '/' + t.n + '"><span class="n">' + t.n + '</span><span class="g"><b>' + esc(t.t) + '</b>' + (y.length ? strip(y) : '') + '</span><span class="pc">' + (y.length ? C.pct(y) + '%' : '') + '</span></button>'; }).join('') + '</div>'; }
  function found(subs, v) {
    var w = v.toLowerCase(), r = []; subs.forEach(function (s) { C.S[s].topics.forEach(function (t) { (t.secs || []).forEach(function (x, i) { var m = x.md.replace(/[*`#|]/g, ''), p = m.toLowerCase().indexOf(w), tt = x.t.toLowerCase().indexOf(w) >= 0; if (p >= 0 || tt) r.push({ s: s, t: t, i: i, x: x, tt: tt, c: p >= 0 ? m.slice(Math.max(0, p - 50), p + 110).replace(/\n/g, ' ') : '' }); }); }); });
    r.sort(function (a, b) { return b.tt - a.tt; });
    return '<p class="mut sm" style="margin-top:10px">' + (r.length ? plural(r.length, 'место', 'места', 'мест') : 'Ничего не нашлось') + '</p><div class="list">' + r.slice(0, 40).map(function (y) { return '<button class="li ' + y.s + '" data-go="#/l/' + y.s + '/' + y.t.n + '/' + y.i + '"><span class="sq"></span><span class="g"><b>' + esc(y.x.t) + '</b><span class="sm mut">' + C.name[y.s] + ', тема ' + y.t.n + '. ' + (y.c ? '…' + esc(y.c) + '…' : '') + '</span></span></button>'; }).join('') + '</div>';
  }
  P.lectures = function (A) {
    A.draw('<h1 class="hi">Лекции</h1><input type="search" id="find" placeholder="Что найти? Например: триггер, Платон, цикл" aria-label="Поиск по всем лекциям"><div id="fl"></div>');
    var base = C.order.map(function (s) { return '<details class="acc ' + s + '"><summary><b>' + C.name[s] + '</b><span class="mut">' + plural(C.S[s].topics.length, 'тема', 'темы', 'тем') + '</span></summary>' + topicList(A, s) + '</details>'; }).join('');
    var show = function () { var v = $('#find').value.trim(); $('#fl').innerHTML = v.length < 3 ? base : found(C.order, v); on('[data-go]', function (e) { A.go(e.getAttribute('data-go')); }, $('#fl')); };
    $('#find').oninput = show; show();
  };
  P.topic = function (A, s, n) {
    var d = C.S[s], t = A.topicOf(s, n); if (!t) return A.go('#/s/' + s);
    var q = d.q.length ? C.items(s, n) : [], o = A.openOf(s, n), L = d.labs.filter(function (l) { return l.t === n; }), tasks = L.reduce(function (a, l) { return a.concat(l.tasks); }, []), me = '#/t/' + s + '/' + n, b = brief(t), read = (st.read || {})[s + n], tried = q.filter(function (x) { return st.c[x.id]; }).length, h = A.top(C.name[s] + ', тема ' + n, '#/tp/' + s) + '<h1>' + esc(t.t) + '</h1>' + (q.length || o.length ? strip(q.length ? q : o) : '');
    h += '<ol class="path">';
    h += '<li class="' + (read ? 'd' : '') + '"><h2>Прочитай главное</h2>' + (b.length ? '<ul class="lec">' + b.map(function (x) { return '<li>' + U.inl(x) + '</li>'; }).join('') + '</ul>' : '') + '<button class="btn" id="rd">' + (read ? 'Прочитано' : 'Отметить: прочитал') + '</button></li>';
    if (q.length) h += '<li class="' + (tried === q.length ? 'd' : '') + '"><h2>Проверь себя</h2><p class="mut">видел ' + tried + ' из ' + q.length + '</p><button class="btn p" id="tq">Решать тесты</button></li>';
    if (o.length) h += '<li class="' + (C.fresh(o).length ? '' : 'd') + '"><h2>' + (s === 'phil' ? 'Напиши по памяти' : 'Ответь своими словами') + '</h2><p class="mut">пройдено ' + (o.length - C.fresh(o).length) + ' из ' + o.length + '</p><button class="btn' + (q.length ? '' : ' p') + '" id="to">' + (s === 'io' ? 'Карточки' : s === 'phil' ? 'Писать' : 'Отвечать') + '</button>' + (s === 'io' && T.stepsOf(t).length > 2 ? ' <button class="btn" id="tor">Собрать алгоритм</button>' : '') + '</li>';
    if (tasks.length) h += '<li class="' + (tasks.every(function (x) { return st.labs[x.id]; }) ? 'd' : '') + '"><h2>Сделай руками</h2><div class="list">' + tasks.map(A.labRow).join('') + '</div></li>';
    h += '</ol>';
    if (t.plan && t.plan.length) h += '<h2>План из силабуса</h2><ol class="lec">' + t.plan.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ol>';
    h += '<h2>Вся лекция</h2>' + (t.secs || []).map(function (x, i) { return '<details class="acc"><summary><b>' + esc(x.t) + '</b></summary><div class="lec" data-sec="' + i + '"></div></details>'; }).join('') + '<div class="row"><button class="btn" id="ai">Спросить ИИ</button>' + (t.page ? '<a class="btn" style="color:inherit;text-decoration:none" target="_blank" href="files/io.pdf#page=' + t.page + '">Учебник, стр. ' + t.page + '</a>' : '') + '</div>';
    A.draw(h);
    $$('details.acc').forEach(function (x) { x.ontoggle = function () { var e = $('[data-sec]', x); if (x.open && !e.innerHTML) e.innerHTML = md(t.secs[+e.getAttribute('data-sec')].md); }; });
    bind('rd', function () { st.read = st.read || {}; if (read) delete st.read[s + n]; else st.read[s + n] = C.day(); C.save(); P.topic(A, s, n); });
    bind('tq', function () { A.start({ s: s, qs: C.pick(q, Math.min(q.length, +st.set.size)), back: me }); });
    bind('to', function () { A.start({ s: s, qs: C.pick(o, s === 'phil' ? 1 : s === 'io' ? 10 : 5), open: 1, back: me }); });
    bind('tor', function () { A.go('#/x/order/' + n); });
    bind('ai', function () { U.ask(s, null, { t: t }); });
    A.bindLabs(s, function () { P.topic(A, s, n); });
  };
  P.lecture = function (A, s, n, i) {
    var t = A.topicOf(s, n); if (!t || !t.secs || !t.secs[i]) return A.go('#/s/' + s);
    var x = t.secs[i], me = '#/l/' + s + '/' + n + '/', qs = C.S[s].q.filter(function (q) { return q.src && q.src[0] === n && q.src[1] === x.t; });
    A.draw(A.top(t.t, '#/t/' + s + '/' + n) + '<article class="lec"><h1>' + esc(x.t) + '</h1>' + md(x.md) + '</article><div class="row"><button class="btn" id="ai">Спросить ИИ</button>' + (qs.length ? '<button class="btn" id="self">Проверь себя (' + Math.min(5, qs.length) + ')</button>' : '<button class="btn" id="rec">Вспомнить своими словами</button>') + '</div><div class="foot">' + (i ? '<button class="btn" data-go="' + me + (i - 1) + '">← Назад</button>' : '') + (i < t.secs.length - 1 ? '<button class="btn p" data-go="' + me + (i + 1) + '">Дальше: ' + esc(t.secs[i + 1].t.slice(0, 26)) + '</button>' : '<button class="btn p" data-go="#/t/' + s + '/' + n + '">К теме</button>') + '</div>');
    bind('ai', function () { U.ask(s, null, { t: t, sec: x }); });
    bind('self', function () { A.start({ s: s, qs: C.pick(qs, 5), back: me + i }); });
    bind('rec', function () { A.start({ s: s, open: 1, back: me + i, qs: [{ id: 'sec-' + s + '-' + n + '-' + i, t: n, q: 'Расскажи: ' + x.t, a: x.md, src: [n, x.t], long: 1 }] }); });
  };

  /* ================= тетрадь ошибок ================= */
  P.errors = function (A, s) {
    var subs = s ? [s] : C.order, cur = [], old = [];
    subs.forEach(function (x) { all(x).forEach(function (q) { var c = st.c[q.id]; if (!c) return; if (c.err) cur.push({ s: x, q: q }); else if (c.w) old.push({ s: x, q: q }); }); });
    var by = function (a, b) { return (st.c[b.q.id].w - st.c[a.q.id].w) || (st.c[b.q.id].seen - st.c[a.q.id].seen); }; cur.sort(by); old.sort(by);
    var row = function (o) { var q = o.q, p = st.pairs[q.id], c = st.c[q.id]; return '<details class="er ' + o.s + '" data-e="' + q.id + '" data-s="' + o.s + '"><summary><span class="sq"></span><span class="g">' + (s ? '' : '<span class="sm mut">' + C.name[o.s] + '</span>') + '<b>' + esc(q.q.replace(/```\w*/g, ' ').slice(0, 150)) + '</b>' + (q.v ? (p ? '<span class="was">' + esc(p.w.slice(0, 90)) + '</span>' : '') + '<span class="now2">' + esc(q.v[0][0].slice(0, 90)) + '</span>' : '') + '<span class="sm mut">ошибок: ' + c.w + (st.notes[q.id] ? ' · есть заметка' : '') + '</span></span></summary><div class="eb"></div></details>'; };
    A.draw((s ? A.top(C.name[s] + ': ошибки', '#/s/' + s) : '<h1 class="hi">Тетрадь ошибок</h1>') + (cur.length ? '<p class="mut">Исправить: ' + cur.length + '. Вопрос уйдёт отсюда, когда ответишь верно в два разных дня.</p>' + (s ? '<button class="btn p w" id="fix">Исправлять ошибки</button>' : '<div class="row">' + C.order.map(function (x) { var k = cur.filter(function (o) { return o.s === x; }).length; return k ? '<button class="btn" data-fx="' + x + '">' + C.name[x] + ' ' + k + '</button>' : ''; }).join('') + '</div>') + '<div class="errs">' + cur.slice(0, 120).map(row).join('') + '</div>' : '<section class="card"><b>Ошибок нет</b><p class="mut" style="margin:4px 0 0">Ошибёшься — вопрос сам попадёт сюда: что выбрал, что верно и почему.</p></section>') + (old.length ? '<details class="acc"><summary><b>Исправленные</b><span class="mut">' + old.length + '</span></summary><div class="errs">' + old.slice(0, 120).map(row).join('') + '</div></details>' : ''));
    var fix = function (x) { var a = cur.filter(function (o) { return o.s === x; }).map(function (o) { return o.q; }), tq = a.filter(function (q) { return q.v; }), op = a.filter(function (q) { return !q.v; }); A.start({ s: x, qs: C.shuf(tq.length ? tq : op).slice(0, 20), open: !tq.length, back: s ? '#/e/' + s : '#/e' }); };
    bind('fix', function () { fix(s); }); on('[data-fx]', function (b) { fix(b.getAttribute('data-fx')); });
    $$('.er').forEach(function (e) {
      e.ontoggle = function () {
        var b = $('.eb', e); if (!e.open || b.innerHTML) return; var x = e.getAttribute('data-s'), q = C.S[x].by[e.getAttribute('data-e')], p = st.pairs[q.id], k = 0, sc = C.src(x, q), sec = sc && sc.i >= 0 && sc.t.secs ? sc.t.secs[sc.i] : null; if (q.v && p) q.v.forEach(function (v, i) { if (v[0] === p.w) k = i; });
        b.innerHTML = (/```/.test(q.q) || q.img ? '<div>' + U.txt(q.q) + (q.img ? '<br><img alt="Рисунок к вопросу" class="qi" src="' + esc(q.img) + '">' : '') + '</div>' : '') + (q.v ? q.ex ? U.why(q, k) : '' : '<div class="lec">' + md(q.a) + '</div>') + (q.nt ? '<div class="box">Не точно: ' + esc(q.nt) + '</div>' : '') + '<label><span>Моя подсказка, как запомнить</span><textarea data-n style="min-height:64px">' + esc(st.notes[q.id] || '') + '</textarea></label><div class="row">' + (sec ? '<button class="btn" data-l>Лекция</button>' : '') + '<button class="btn" data-a>Спросить ИИ</button><button class="btn p" data-t>Ответить</button></div>';
        $('[data-n]', b).oninput = function () { if (this.value.trim()) st.notes[q.id] = this.value; else delete st.notes[q.id]; C.save(); };
        if (sec) $('[data-l]', b).onclick = function () { U.secDlg(x, sc); };
        $('[data-a]', b).onclick = function () { U.ask(x, q.v ? q : null, { t: sc && sc.t, sec: sec, my: k || null, open: q.v ? null : q }); };
        $('[data-t]', b).onclick = function () { A.start({ s: x, qs: [q], open: !q.v, back: s ? '#/e/' + s : '#/e' }); };
      };
    });
  };

  /* ================= карта вопросов ================= */
  P.map = function (A, s, f) {
    var d = C.S[s], src = d.q.length ? d.q : d.open, r = tally(src);
    A.draw(A.top(C.name[s] + ': карта вопросов', '#/s/' + s) + '<div class="chips">' + [['', 'все ' + src.length]].concat(['none', 'learn', 'err', 'known'].map(function (k) { return [k, ST[k] + ' ' + r[k]]; })).map(function (x) { return '<button class="chip ' + x[0] + '" data-go="#/m/' + s + (x[0] ? '/' + x[0] : '') + '" aria-pressed="' + (x[0] === (f || '')) + '">' + (x[0] ? '<i></i>' : '') + x[1] + '</button>'; }).join('') + '</div>' + (f && r[f] ? '<button class="btn p w" id="go">Решать эти (' + Math.min(r[f], +st.set.size) + ')</button>' : '<p class="mut sm">Один квадратик — один вопрос. Нажми, чтобы ответить.</p>') + d.topics.map(function (t) { var a = src.filter(function (q) { return q.t === t.n && (!f || C.state(q) === f); }); return a.length ? '<h3>' + t.n + '. ' + esc(t.t) + '</h3><div class="grid">' + a.map(function (q) { var k = C.state(q); return '<button class="' + k + '" data-q="' + q.id + '" title="' + esc(q.q.slice(0, 90)) + '" aria-label="' + esc(q.q.slice(0, 60)) + ', ' + ST[k] + '"></button>'; }).join('') + '</div>' : ''; }).join(''));
    on('[data-q]', function (e) { A.start({ s: s, qs: [d.by[e.getAttribute('data-q')]], open: !d.q.length, back: location.hash }); });
    bind('go', function () { A.start({ s: s, qs: C.shuf(src.filter(function (q) { return C.state(q) === f; })).slice(0, +st.set.size), open: !d.q.length, back: location.hash }); });
  };

  /* ================= прогресс ================= */
  P.progress = function (A) {
    var sk = C.streak(), tot = 0, ok = 0, mx = 1, days = [], i, d, x;
    for (i = 13; i >= 0; i--) { d = new Date(); d.setDate(d.getDate() - i); x = st.days[C.day(d)] || { n: 0, ok: 0 }; days.push([d.getDate(), x.n]); mx = Math.max(mx, x.n); }
    Object.keys(st.days).forEach(function (k) { tot += st.days[k].n; ok += st.days[k].ok; });
    A.draw('<h1 class="hi">Прогресс</h1><section class="card nums"><div><b>' + tot + '</b><span>ответов</span></div><div><b>' + (tot ? Math.round(ok / tot * 100) : 0) + '%</b><span>верно</span></div><div><b>' + sk + '</b><span>дней подряд</span></div></section><section class="card"><b>Ответов за 14 дней</b><div class="cols">' + days.map(function (y) { return '<div title="' + y[1] + '"><i style="height:' + Math.round(y[1] / mx * 100) + '%"></i><span>' + y[0] + '</span></div>'; }).join('') + '</div></section>' + C.order.map(function (s) { var a = C.items(s), m = A.allTasks(s), o = C.S[s].q.length ? C.S[s].open : [], wk = C.S[s].topics.map(function (t) { var y = C.items(s, t.n).filter(function (q) { return st.c[q.id]; }); return { t: t, e: C.errs(y).length }; }).filter(function (y) { return y.e; }).sort(function (p, q) { return q.e - p.e; })[0]; return '<button class="card ' + s + ' pr" data-go="#/m/' + s + '"><span class="prh"><b>' + C.name[s] + '</b><b>' + C.pct(a) + '%</b></span>' + strip(a) + legend(a) + (m.length ? '<span class="sm mut">лабы ' + m.filter(function (t) { return st.labs[t.id]; }).length + ' из ' + m.length + '</span> ' : '') + (o.length ? '<span class="sm mut">открытые ' + (o.length - C.fresh(o).length) + ' из ' + o.length + '</span>' : '') + (wk ? '<span class="sm" style="display:block">Слабое место: ' + esc(wk.t.t.slice(0, 60)) + '</span>' : '') + '</button>'; }).join(''));
  };

  /* ================= лабы, открытые, база ================= */
  P.labs = function (A, s) {
    var d = C.S[s], m = A.allTasks(s), nx = m.filter(function (t) { return !st.labs[t.id] && !t.own; })[0];
    A.draw(A.top(C.name[s] + ': лабы', '#/s/' + s) + '<p class="mut">Сделано ' + m.filter(function (t) { return st.labs[t.id]; }).length + ' из ' + m.length + '</p>' + (nx ? '<button class="btn p w" id="nx">Дальше: ' + esc(nx.n.slice(0, 50)) + '</button>' : '') + d.labs.map(function (l) { var k = l.tasks.filter(function (t) { return st.labs[t.id]; }).length; return '<details class="acc"><summary><b>' + (l.t ? l.t + '. ' : '') + esc(l.title) + '</b><span class="mut">' + k + '/' + l.tasks.length + '</span></summary><div class="list">' + l.tasks.map(A.labRow).join('') + '</div></details>'; }).join('') + '<div class="row"><button class="btn" id="fr">' + (s === 'cpp' ? 'Пустой Builder' : 'Компьютер') + '</button><button class="btn" id="nw">+ Своя лаба</button></div>');
    var re = function () { P.labs(A, s); }; bind('nx', function () { U.lab(s, nx.id, re); }); bind('fr', function () { U.lab(s, ''); }); bind('nw', function () { U.editLab(s, null, re); }); A.bindLabs(s, re);
  };
  P.open = function (A, s) {
    var d = C.S[s];
    A.draw(A.top(s === 'phil' ? 'Написать тему' : 'Открытые вопросы', '#/s/' + s) + '<button class="btn p w" id="go">' + (s === 'phil' ? 'Дай тему' : 'Дай 5 вопросов') + '</button>' + d.topics.map(function (t) { var o = A.openOf(s, t.n); return o.length ? '<details class="acc"><summary><b>' + t.n + '. ' + esc(t.t) + '</b><span class="mut">' + (o.length - C.fresh(o).length) + '/' + o.length + '</span></summary><div class="list">' + o.map(function (x) { var c = C.card(x.id); return '<button class="li" data-o="' + x.id + '"><span class="n">' + (c ? (c.b > 1 ? '✓' : '~') : '○') + '</span><span class="g">' + esc(x.q) + '</span></button>'; }).join('') + '</div></details>' : ''; }).join(''));
    bind('go', function () { A.start({ s: s, qs: C.pick(d.open, s === 'phil' ? 1 : 5), open: 1, back: '#/o/' + s }); });
    on('[data-o]', function (e) { A.start({ s: s, qs: [d.by[e.getAttribute('data-o')]], open: 1, back: '#/o/' + s }); });
  };
  P.base = function (A, s) {
    var d = C.S[s], hid = d._q.some(function (q) { return st.hide[q.id]; });
    A.draw(A.top(C.name[s] + ': все вопросы', '#/s/' + s) + '<input type="search" id="find" placeholder="Найти вопрос" aria-label="Найти вопрос"><div class="row" style="margin:10px 0"><button class="btn" id="newq">+ Свой вопрос</button>' + (hid ? '<button class="btn" id="unhide">Вернуть скрытые</button>' : '') + '</div><div id="fl"></div>');
    var f = function () { var v = $('#find').value.toLowerCase(), r = d.q.filter(function (q) { return (q.q + ' ' + (q.tr || '') + ' ' + q.v.map(function (x) { return x.join(' '); }).join(' ')).toLowerCase().indexOf(v) >= 0; }); $('#fl').innerHTML = '<p class="mut sm">' + qn(r.length) + '</p><div class="list">' + r.slice(0, 60).map(function (q) { return '<button class="li" data-q="' + q.id + '"><span class="dot ' + C.state(q) + '"></span><span class="g">' + esc(q.q.replace(/```\w*/g, ' ').slice(0, 160)) + '<span class="tr">' + esc(q.v[0][0].slice(0, 120)) + '</span></span></button>'; }).join('') + '</div>'; on('[data-q]', function (e) { A.start({ s: s, qs: [d.by[e.getAttribute('data-q')]], back: '#/b/' + s }); }, $('#fl')); };
    $('#find').oninput = f; f(); var re = function () { P.base(A, s); };
    bind('newq', function () { U.editQ(s, null, re); }); bind('unhide', function () { d._q.forEach(function (q) { delete st.hide[q.id]; }); C.save(); C.apply(); re(); });
  };
})();
