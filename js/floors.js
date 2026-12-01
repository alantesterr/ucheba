/* Уроки: все вопросы предмета разбиты на порции, план по этапам к датам экзаменов */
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
    var left = f.qs.filter(function (q) { return !ok(q); }), sn = F.seen(f.qs), part = sn && left.length ? left : f.qs;
    R.start({ s: s, qs: m === 'open' ? C.shuf(part) : LES.order(s, part, sn), open: m === 'open', fl: k, label: F.name(f), prep: m === 'open' ? null : LES.prep(s) });
  };
  F.name = function (f) { return 'Урок ' + (f.k + 1); };
  F.errs = function (s) { return C.errs(C.S[s].q.concat(C.S[s].open)); };
  /* ---------- даты и этапы ---------- */
  F.date = function (s, off) { var e = st.exams[s]; if (!e) return ''; var d = new Date(e + 'T12:00'); d.setDate(d.getDate() + (off || 0)); return d.getDate() + ' ' + ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'][d.getMonth()]; };
  F.stage = function (s) { var l = C.left(s); return l == null ? 1 : l < 0 ? 4 : l <= 1 ? 3 : l <= 4 ? 2 : 1; };
  F.leftText = function (s) { var l = C.left(s); return l == null ? '' : l < 0 ? 'сдан' : l === 0 ? 'сегодня' : l === 1 ? 'завтра' : plural(l, 'день', 'дня', 'дней'); };
  C.plan = function () {
    var k = C.day(), v = 'r' + C.order.map(function (s) { return st.exams[s] || ''; }).join(); if (st.plan && st.plan.d === k && st.plan.v === v) return st.plan;
    var b = [];
    C.order.forEach(function (s) {
      var l = C.left(s), g = F.stage(s); if (g === 4) return;
      if (F.errs(s).length >= 4) b.push({ s: s, t: 'err' });
      if (l !== 0) { var a = F.all(s, 'test'), w = a.length - F.okn(a), due = C.due(a).length; b.push({ s: s, t: 'rand', n: Math.max(10, Math.min(60, Math.ceil(w / Math.max(1, (l == null ? 24 : l) - 4)) + Math.min(15, due))) }); }
      if (l === 3 || l === 1) b.push({ s: s, t: 'exam' });
    });
    var o = ['phil', 'arch', 'io', 'phil', 'cpp'].filter(function (s) { return F.stage(s) !== 4; }), dn = Math.floor(new Date(k + 'T12:00').getTime() / DAY), x = o.length ? o[dn % o.length] : '';
    if (x) { var f = F.next(x, 'open'); if (f) b.push({ s: x, t: 'open', k: f.k, opt: 1 }); }
    st.plan = { d: k, v: v, b: b }; C.save(); return st.plan;
  };
  F.bdone = function (b) { return !!b.done || (b.t === 'rand' && (C.today().s[b.s] || 0) >= b.n) || ((b.t === 'floor' || b.t === 'open') && F.done(F.list(b.s, b.t === 'open' ? 'open' : 'test')[b.k] || { qs: [] })) || (b.t === 'err' && !F.errs(b.s).length); };
  F.bname = function (b) { return b.t === 'rand' ? 'Случайные, ' + Math.min(b.n, C.today().s[b.s] || 0) + ' из ' + b.n : b.t === 'floor' ? 'Урок ' + (b.k + 1) : b.t === 'open' ? (b.s === 'phil' ? 'Письменно' : 'Своими словами') + ', урок ' + (b.k + 1) : b.t === 'err' ? 'Полка ошибок' : b.t === 'rep' ? 'Повторение' : 'Пробный экзамен'; };
  F.run = function (b) {
    if (b.t === 'rand') return G.rand(b.s);
    if (b.t === 'floor') return F.go(b.s, 'test', b.k); if (b.t === 'open') return F.go(b.s, 'open', b.k);
    var o = { s: b.s, block: b, back: '#/f/' + b.s, label: F.bname(b), prep: b.t === 'exam' ? null : LES.prep(b.s) };
    if (b.t === 'err') { var e = F.errs(b.s), t = e.filter(function (q) { return q.v; }); if (!e.length) return; o.qs = C.shuf(t.length ? t : e).slice(0, 15); o.open = !t.length; }
    else if (b.t === 'rep') { o.qs = C.shuf(C.due(C.items(b.s))).slice(0, 20); if (!o.qs.length) o.qs = C.pick(C.items(b.s), 15); }
    else { o.qs = C.shuf(C.S[b.s].q).slice(0, 40); o.exam = Date.now() + 40 * 6e4; }
    R.start(o);
  };
  F.nextBlock = function (s) { return C.plan().b.filter(function (b) { return !F.bdone(b) && !b.opt && (!s || b.s === s); })[0] || null; };

  F.meter = function (a) {
    var n = a.length || 1, o = F.okn(a), e = C.errs(a).length, s = F.seen(a);
    return '<span class="meter" role="img" aria-label="верно ' + o + ' из ' + a.length + ', ошибок ' + e + '"><i class="o" style="width:' + o / n * 100 + '%"></i><i class="l" style="width:' + Math.max(0, s - o - e) / n * 100 + '%"></i><i class="e" style="width:' + e / n * 100 + '%"></i></span>';
  };
  /* ---------- план: сегодня и этапы к экзаменам ---------- */
  F.planPage = function () {
    var B = C.plan().b, main = B.filter(function (b) { return !b.opt; }), dn = main.filter(F.bdone).length, nx = F.nextBlock(), h = '<h1 class="hi">' + (nx ? 'Сегодня: ' + dn + ' из ' + main.length : 'На сегодня всё') + '</h1>';
    if (nx) h += '<button class="btn p w contb" id="start">' + C.name[nx.s] + ': ' + F.bname(nx).toLowerCase() + '</button>';
    else h += '<p>План выполнен. Теперь отдых и сон: во сне память закрепляется.</p>';
    C.order.forEach(function (s) {
      var a = F.all(s, 'test'), g = F.stage(s), bl = B.map(function (b, i) { return { b: b, i: i }; }).filter(function (x) { return x.b.s === s; }), L = F.list(s, 'test'), fl = L.filter(F.done).length;
      h += '<section class="card sub ' + s + '"><button class="prh plain" data-go="#/f/' + s + '"><b>' + C.name[s] + '</b><b>' + F.pct(a) + '%</b></button>' + F.meter(a) + '<p class="sm mut">' + (st.exams[s] ? 'экзамен ' + F.date(s) + ', ' + F.leftText(s) + ' · ' : '') + 'верно ' + F.okn(a) + ' из ' + a.length + '</p>';
      if (st.exams[s] && g < 4) h += '<ol class="stages">' + [['Новое', 'до ' + F.date(s, -5), 'все вопросы'], ['Закрепить', F.date(s, -4) + ' – ' + F.date(s, -2), 'ошибки, повтор'], ['Проверка', F.date(s, -1), 'пробный экзамен']].map(function (x, i) { return '<li class="' + (i + 1 < g ? 'd' : i + 1 === g ? 'c' : '') + '"' + (i + 1 === g ? ' aria-current="step"' : '') + '><b>' + x[0] + '</b><span>' + x[1] + '</span><span>' + x[2] + '</span></li>'; }).join('') + '</ol>';
      if (bl.length) h += '<div class="chips2">' + bl.map(function (x) { var d = F.bdone(x.b); return '<button class="chip' + (d ? ' dn' : '') + '" data-b="' + x.i + '">' + (d ? '✓ ' : '') + F.bname(x.b) + (x.b.opt ? ' (доп.)' : '') + '</button>'; }).join('') + '</div>';
      h += '</section>';
    });
    var sk = C.streak(); h += '<p class="tip">' + (sk ? '<b>' + plural(sk, 'день', 'дня', 'дней') + ' подряд.</b> ' : '') + esc(C.tips[new Date().getDate() % C.tips.length]) + '</p>'; if (C.saveFail) h += '<p class="box">Браузер не даёт сохранять прогресс (приватное окно?).</p>';
    R.draw(h); if ($('#start')) $('#start').onclick = function () { F.run(nx); }; on('[data-b]', function (b) { F.run(B[+b.getAttribute('data-b')]); });
  };
  /* куда вести при выборе предмета: недорешанная порция или этажи */
  F.open = function (s) { R.go('#/f/' + s); };
  if (!st.seed1) { st.seed1 = 1; var D = { phil: '2026-12-22', cpp: '2026-12-23', io: '2026-12-24', ict: '2026-12-25', arch: '2026-12-29' }; C.order.forEach(function (s) { if (!st.exams[s]) st.exams[s] = D[s]; }); st.plan = null; C.save(); }
})();
