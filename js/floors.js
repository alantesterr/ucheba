/* Этажи: все вопросы предмета разбиты на порции, план по этапам к датам экзаменов */
(function () {
  var F = window.F = {}, $ = U.$, on = U.on, esc = U.esc, plural = U.plural, st = C.st, memo = {}, DAY = 864e5;
  var ok = function (q) { var c = st.c[q.id]; return !!c && !c.err && c.b >= 2; };
  F.seen = function (a) { return a.filter(function (q) { return st.c[q.id]; }).length; };
  F.okn = function (a) { return a.filter(ok).length; };
  F.pct = function (a) { if (!a.length) return 0; var n = F.okn(a), p = Math.floor(n / a.length * 100); return n && !p ? 1 : p; };
  F.all = function (s, m) { var d = C.S[s]; return m === 'open' ? d.open : d.q; };
  /* порции: по теме, в среднем 12 вопросов; мелкие темы склеены; база раньше дополнительных */
  F.list = function (s, m) {
    var d = C.S[s], key = s + m, mm = memo[key]; if (mm && mm.d === d.by) return mm.r;
    var src = m === 'open' ? d.open : d._q, size = m === 'open' ? 6 : 12, min = m === 'open' ? 3 : 6, r = [], buf = [], ts = [];
    var flush = function () {
      var n = Math.max(1, Math.round(buf.length / size)), i;
      for (i = 0; i < n; i++) r.push({ qs: buf.slice(Math.round(i * buf.length / n), Math.round((i + 1) * buf.length / n)), ts: ts }); buf = []; ts = [];
    };
    d.topics.forEach(function (t) {
      var a = src.filter(function (q) { return q.t === t.n; }); if (!a.length) return;
      buf = buf.concat(a.filter(function (q) { return !q.dop; }), a.filter(function (q) { return q.dop; })); ts = ts.concat(t); if (buf.length >= min) flush();
    });
    if (buf.length) { if (r.length) { var l = r[r.length - 1]; l.qs = l.qs.concat(buf); l.ts = l.ts.concat(ts); } else flush(); }
    r.forEach(function (f, k) { f.k = k; f.qs = f.qs.map(function (q) { return d.by[q.id]; }).filter(Boolean); f.zone = f.ts[0].n; f.t = f.ts.map(function (t) { return t.t; }).join(' · '); f.dop = f.qs.length && f.qs.every(function (q) { return q.dop; }); });
    var own = m === 'open' ? [] : d.q.filter(function (q) { return /^own/.test(q.id); });
    if (own.length) r.push({ k: r.length, qs: own, ts: [{ n: '', t: 'Свои вопросы' }], t: 'Свои вопросы', zone: 'own' });
    memo[key] = { d: d.by, r: r }; return r;
  };
  F.done = function (f) { return F.seen(f.qs) === f.qs.length; };
  /* следующий этаж: первый непройденный ниже, потом вообще первый непройденный, потом самый слабый */
  F.next = function (s, m, after) {
    var L = F.list(s, m).filter(function (f) { return f.qs.length; }), n = L.filter(function (f) { return !F.done(f); }), b = after == null ? null : n.filter(function (f) { return f.k > after; })[0];
    if (b || n[0]) return b || n[0]; return L.slice().sort(function (x, y) { return F.pct(x.qs) - F.pct(y.qs); }).filter(function (f) { return f.k !== after; })[0] || L[0];
  };
  F.live = function (S) { return !!S && S.it.length > 0 && S.i < S.it.length && S.it.some(function (x) { return x.g == null; }); };
  F.go = function (s, m, k) {
    var f = F.list(s, m)[k]; if (!f) return; var c = R.conf(s), S = c.sets[m];
    if (S && S.fl === k && F.live(S)) { c.mode = m; C.save(); return R.go('#/s/' + s); }
    var left = f.qs.filter(function (q) { return !ok(q); }), part = F.seen(f.qs) && left.length ? left : f.qs;
    R.start({ s: s, qs: C.shuf(part), open: m === 'open', fl: k, label: F.name(f) });
  };
  F.name = function (f) { return 'Этаж ' + (f.k + 1); };
  F.errs = function (s) { return C.errs(C.S[s].q.concat(C.S[s].open)); };
  /* ---------- даты и этапы ---------- */
  F.date = function (s, off) { var e = st.exams[s]; if (!e) return ''; var d = new Date(e + 'T12:00'); d.setDate(d.getDate() + (off || 0)); return d.getDate() + ' ' + ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'][d.getMonth()]; };
  F.stage = function (s) { var l = C.left(s); return l == null ? 1 : l < 0 ? 4 : l <= 1 ? 3 : l <= 4 ? 2 : 1; };
  F.leftText = function (s) { var l = C.left(s); return l == null ? '' : l < 0 ? 'сдан' : l === 0 ? 'сегодня' : l === 1 ? 'завтра' : plural(l, 'день', 'дня', 'дней'); };
  C.plan = function () {
    var k = C.day(), v = 'f' + C.order.map(function (s) { return st.exams[s] || ''; }).join(); if (st.plan && st.plan.d === k && st.plan.v === v) return st.plan;
    var b = [];
    C.order.forEach(function (s) {
      var l = C.left(s), g = F.stage(s); if (g === 4) return;
      if (F.errs(s).length >= 4) b.push({ s: s, t: 'err' });
      if (l !== 0) { var L = F.list(s, 'test').filter(function (f) { return !F.done(f); }), n = Math.min(L.length, 6, l == null ? 1 : Math.ceil(L.length / Math.max(1, l - 4))); L.slice(0, n).forEach(function (f) { b.push({ s: s, t: 'floor', k: f.k }); }); }
      if (C.due(C.items(s)).length >= 6) b.push({ s: s, t: 'rep' });
      if (l === 3 || l === 1) b.push({ s: s, t: 'exam' });
    });
    var o = ['phil', 'arch', 'io', 'phil', 'cpp'].filter(function (s) { return F.stage(s) !== 4; }), dn = Math.floor(new Date(k + 'T12:00').getTime() / DAY), x = o.length ? o[dn % o.length] : '';
    if (x) { var f = F.next(x, 'open'); if (f) b.push({ s: x, t: 'open', k: f.k, opt: 1 }); }
    st.plan = { d: k, v: v, b: b }; C.save(); return st.plan;
  };
  F.bdone = function (b) { return !!b.done || ((b.t === 'floor' || b.t === 'open') && F.done(F.list(b.s, b.t === 'open' ? 'open' : 'test')[b.k] || { qs: [] })) || (b.t === 'err' && !F.errs(b.s).length); };
  F.bname = function (b) { return b.t === 'floor' ? 'Этаж ' + (b.k + 1) : b.t === 'open' ? (b.s === 'phil' ? 'Письменно' : 'Своими словами') + ', этаж ' + (b.k + 1) : b.t === 'err' ? 'Этаж ошибок' : b.t === 'rep' ? 'Повторение' : 'Пробный экзамен'; };
  F.run = function (b) {
    if (b.t === 'floor') return F.go(b.s, 'test', b.k); if (b.t === 'open') return F.go(b.s, 'open', b.k);
    var o = { s: b.s, block: b, back: '#/plan', label: F.bname(b) };
    if (b.t === 'err') { var e = F.errs(b.s), t = e.filter(function (q) { return q.v; }); if (!e.length) return; o.qs = C.shuf(t.length ? t : e).slice(0, 15); o.open = !t.length; }
    else if (b.t === 'rep') { o.qs = C.shuf(C.due(C.items(b.s))).slice(0, 20); if (!o.qs.length) o.qs = C.pick(C.items(b.s), 15); }
    else { o.qs = C.shuf(C.S[b.s].q).slice(0, 40); o.exam = Date.now() + 40 * 6e4; }
    R.start(o);
  };
  F.nextBlock = function (s) { return C.plan().b.filter(function (b) { return !F.bdone(b) && !b.opt && (!s || b.s === s); })[0] || null; };

  /* ---------- этажи сверху вниз ---------- */
  F.meter = function (a) {
    var n = a.length || 1, o = F.okn(a), e = C.errs(a).length, s = F.seen(a);
    return '<span class="meter" role="img" aria-label="верно ' + o + ' из ' + a.length + ', ошибок ' + e + '"><i class="o" style="width:' + o / n * 100 + '%"></i><i class="l" style="width:' + Math.max(0, s - o - e) / n * 100 + '%"></i><i class="e" style="width:' + e / n * 100 + '%"></i></span>';
  };
  F.show = function (s) {
    var c = R.conf(s), M = R.modes[s]; if (!M.some(function (m) { return m[0] === c.mode; })) c.mode = 'test';
    var m = c.mode, L = F.list(s, m), a = F.all(s, m), S = c.sets[m], live = F.live(S) && !S.exam && S.fl != null && L[S.fl], here = live ? L[S.fl] : F.next(s, m), er = F.errs(s), z = null, ex = (st.exres || {})[s];
    var todo = C.plan().b.filter(function (b) { return b.s === s && b.t === 'floor'; }), td = todo.filter(F.bdone).length, today = {}; todo.forEach(function (b) { if (m === 'test') today[b.k] = 1; });
    var l = F.leftText(s), h = '<div class="shead"><div class="pcbig"><b>' + F.pct(a) + '%</b><span>верно ' + F.okn(a) + ' из ' + a.length + '</span></div><div class="exd">' + (l ? 'экзамен ' + F.date(s) + '<br><b>' + l + '</b>' : '<button class="lnk" data-go="#/set">дата экзамена</button>') + '</div></div>' + F.meter(a);
    h += '<p class="mut sm leg2"><span><i class="o"></i>верно</span><span><i class="l"></i>угадал</span><span><i class="e"></i>ошибка</span><span>видел ' + F.seen(a) + '</span></p>';
    h += '<div class="hd">' + (M.length > 1 ? '<div class="sg">' + M.map(function (x) { return '<button data-mode="' + x[0] + '" aria-pressed="' + (x[0] === m) + '">' + x[1] + '</button>'; }).join('') + '</div>' : '') + (todo.length ? '<button class="pickb" data-go="#/plan">сегодня: этажи ' + td + ' из ' + todo.length + '</button>' : '') + '</div>';
    if (here) h += '<button class="btn p w contb" id="cont">' + (live ? 'Продолжить: этаж ' + (S.fl + 1) + ', вопрос ' + (S.i + 1) + ' из ' + S.it.length : (F.seen(a) ? 'Спуститься' : 'Войти') + ': этаж ' + (here.k + 1)) + '</button>';
    h += '<div class="shaft"><button class="door errd' + (er.length ? '' : ' empty') + '" data-go="#/e/' + s + '"><span class="no">!</span><span class="g"><b>Этаж ошибок</b><span class="sm">' + (er.length ? 'исправить ' + er.length : 'пока чисто') + '</span></span><span class="pc">' + (er.length || '✓') + '</span></button>';
    L.forEach(function (f, i) {
      if (!f.qs.length) return; if (f.zone !== z) { z = f.zone; h += '<h2 class="zone">' + (f.ts[0].n ? 'Тема ' + f.ts[0].n + (f.ts.length > 1 ? '–' + f.ts[f.ts.length - 1].n : '') + '. ' : '') + esc(f.t) + '</h2>'; }
      var p = F.pct(f.qs), sn = F.seen(f.qs), e = C.errs(f.qs).length;
      h += '<button class="door' + (p === 100 ? ' full' : F.done(f) ? ' dn' : '') + (here === f ? ' here' : '') + '" style="--st:' + [0, 1, 2, 1][i % 4] + ';--dp:' + Math.round(i / Math.max(1, L.length - 1) * 16) + '%" data-k="' + i + '"' + (here === f ? ' aria-current="step"' : '') + '><span class="no">' + (i + 1) + '</span><span class="g"><b>' + plural(f.qs.length, 'вопрос', 'вопроса', 'вопросов') + (f.dop ? ', доп.' : '') + '</b>' + F.meter(f.qs) + '<span class="sm">' + (sn ? (e ? 'ошибок ' + e + (sn < f.qs.length ? ', ' : '') : '') + (sn < f.qs.length ? 'осталось ' + (f.qs.length - sn) : e ? '' : p === 100 ? 'пройден' : 'повторить ' + (f.qs.length - F.okn(f.qs))) : 'не заходил') + (today[f.k] ? ' · на сегодня' : '') + '</span></span><span class="pc">' + (p === 100 ? '✓' : p + '%') + '</span></button>';
    });
    if (m === 'test') h += '<button class="door bossd" id="boss"><span class="no">★</span><span class="g"><b>Дно: пробный экзамен</b><span class="sm">' + (ex ? 'лучший результат' : 'вопросы со всех этажей, на время') + '</span></span><span class="pc">' + (ex ? ex + '%' : '') + '</span></button>';
    R.draw(h + '</div>');
    on('[data-k]', function (b) { F.go(s, m, +b.getAttribute('data-k')); }); on('[data-mode]', function (b) { c.mode = b.getAttribute('data-mode'); C.save(); F.show(s); });
    var go = function () { if (here) F.go(s, m, here.k); }; if ($('#cont')) $('#cont').onclick = go; if ($('#boss')) $('#boss').onclick = function () { R.use(s); R.exam(); };
    R.bar({ b: true, bt: 'План', f: !!here, ft: here ? 'Этаж ' + (here.k + 1) : '', hot: true, prev: function () { R.go('#/plan'); }, next: go });
    if (here && here.k > 3) { var e = $('.here'); if (e) scrollTo(0, Math.max(0, e.getBoundingClientRect().top + scrollY - innerHeight * 0.45)); }
  };

  /* ---------- план: сегодня и этапы к экзаменам ---------- */
  F.planPage = function () {
    var B = C.plan().b, main = B.filter(function (b) { return !b.opt; }), dn = main.filter(F.bdone).length, nx = F.nextBlock(), h = '<h1 class="hi">' + (nx ? 'Сегодня: ' + dn + ' из ' + main.length : 'На сегодня всё') + '</h1>';
    if (nx) h += '<button class="btn p w contb" id="start">' + C.name[nx.s] + ': ' + F.bname(nx).toLowerCase() + '</button>';
    else h += '<p>План выполнен. Теперь отдых и сон: во сне память закрепляется.</p>';
    C.order.forEach(function (s) {
      var a = F.all(s, 'test'), g = F.stage(s), bl = B.map(function (b, i) { return { b: b, i: i }; }).filter(function (x) { return x.b.s === s; }), L = F.list(s, 'test'), fl = L.filter(F.done).length;
      h += '<section class="card sub ' + s + '"><button class="prh plain" data-go="#/f/' + s + '"><b>' + C.name[s] + '</b><b>' + F.pct(a) + '%</b></button>' + F.meter(a) + '<p class="sm mut">' + (st.exams[s] ? 'экзамен ' + F.date(s) + ', ' + F.leftText(s) + ' · ' : '') + 'этажей пройдено ' + fl + ' из ' + L.length + '</p>';
      if (st.exams[s] && g < 4) h += '<ol class="stages">' + [['Новое', 'до ' + F.date(s, -5), 'все этажи'], ['Закрепить', F.date(s, -4) + ' – ' + F.date(s, -2), 'ошибки, повтор'], ['Проверка', F.date(s, -1), 'пробный экзамен']].map(function (x, i) { return '<li class="' + (i + 1 < g ? 'd' : i + 1 === g ? 'c' : '') + '"' + (i + 1 === g ? ' aria-current="step"' : '') + '><b>' + x[0] + '</b><span>' + x[1] + '</span><span>' + x[2] + '</span></li>'; }).join('') + '</ol>';
      if (bl.length) h += '<div class="chips2">' + bl.map(function (x) { var d = F.bdone(x.b); return '<button class="chip' + (d ? ' dn' : '') + '" data-b="' + x.i + '">' + (d ? '✓ ' : '') + F.bname(x.b) + (x.b.opt ? ' (доп.)' : '') + '</button>'; }).join('') + '</div>';
      h += '</section>';
    });
    var sk = C.streak(); h += '<p class="tip">' + (sk ? '<b>' + plural(sk, 'день', 'дня', 'дней') + ' подряд.</b> ' : '') + esc(C.tips[new Date().getDate() % C.tips.length]) + '</p>'; if (C.saveFail) h += '<p class="box">Браузер не даёт сохранять прогресс (приватное окно?).</p>';
    R.draw(h); if ($('#start')) $('#start').onclick = function () { F.run(nx); }; on('[data-b]', function (b) { F.run(B[+b.getAttribute('data-b')]); });
  };
  /* куда вести при выборе предмета: недорешанная порция или этажи */
  F.open = function (s) { var c = R.conf(s); R.go((F.live(c.sets[c.mode]) ? '#/s/' : '#/f/') + s); };
  if (!st.seed1) { st.seed1 = 1; var D = { phil: '2026-12-22', cpp: '2026-12-23', io: '2026-12-24', ict: '2026-12-25', arch: '2026-12-29' }; C.order.forEach(function (s) { if (!st.exams[s]) st.exams[s] = D[s]; }); st.plan = null; C.save(); }
})();
