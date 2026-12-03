/* Уроки: все вопросы предмета разбиты на порции, план по этапам к датам экзаменов */
(function () {
  var F = window.F = {}, $ = U.$, on = U.on, esc = U.esc, plural = U.plural, st = C.st, memo = {}, DAY = 864e5;
  var ok = function (q) { var c = st.c[q.id]; return !!c && !c.err && c.b >= 2; };
  F.seen = function (a) { return a.filter(function (q) { return st.c[q.id]; }).length; };
  F.okn = function (a) { return a.filter(ok).length; };
  F.pct = function (a) { if (!a.length) return 0; var n = F.okn(a), p = Math.floor(n / a.length * 100); return n && !p ? 1 : p; };
  F.all = function (s, m) { var d = C.S[s]; return m === 'open' ? d.open : d.q.filter(function (q) { return !q.dop; }); };
  /* допы закрыты, пока вся база не увидена и почти вся не выучена */
  F.baseDone = function (s) { var a = F.all(s, 'test'); return a.every(function (q) { return st.c[q.id]; }) && F.okn(a) >= a.length * .9; };
  /* огоньки: каждые 10% выученной базы; гаснет, только если выученного стало заметно меньше (на 3% ниже порога) */
  F.lights = function (s) { var a = F.all(s, 'test'); if (!a.length) return 0; var p = F.okn(a) / a.length * 100, L = st.lits = st.lits || {}, n = L[s] || 0, n0 = n; while (n < 10 && p >= (n + 1) * 10 - 1e-9) n++; while (n > 0 && p < n * 10 - 3) n--; if (n !== n0) { L[s] = n; C.save(); } return n; };
  F.toLight = function (s) { var a = F.all(s, 'test'), n = F.lights(s); return Math.max(1, Math.ceil((n + 1) * a.length / 10 - 1e-9) - F.okn(a)); };
  F.pool = function (s) { return F.baseDone(s) ? C.S[s].q : F.all(s, 'test'); };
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
  F.when = function (s) { var l = C.left(s); return l == null ? '' : l < 0 ? 'сдан' : l === 0 ? 'сегодня' : l === 1 ? 'завтра' : 'через ' + plural(l, 'день', 'дня', 'дней'); };
  /* ---------- расчёт: учатся 3-4 будних дня в неделю, выходные не в счёт; всё новое — за 3 дня до экзамена, потом полный повтор ---------- */
  function at(i) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + i); return d; }
  function wkend(d) { return d.getDay() === 0 || d.getDay() === 6; }
  function habit(we) { var k = 0, n = 0, st0 = Object.keys(st.days).filter(function (d) { return st.days[d].n; }).sort()[0]; for (var i = 1; i <= 21; i++) { var d = at(-i), key = C.day(d); if (!st0 || key < st0) break; if (wkend(d) !== we) continue; n++; if (st.days[key] && st.days[key].n >= 10) k++; } return we ? Math.min(.5, k / (n + 6)) : Math.max(.4, Math.min(.95, (3.25 + k) / (5 + n))); }
  function phase(s) { var l = C.left(s); if (l == null || l < 0 || l > 3) return 0; var d = at(l - 3); d.setHours(4, 0, 0, 0); return d.getTime(); }
  F.rep = function (s) { var p = phase(s); return p ? F.all(s, 'test').filter(function (q) { var c = st.c[q.id]; return !c || c.seen < p; }) : null; };
  F.calc = function () {
    var pw = habit(false), pe = habit(true), we = wkend(at(0)), sub = C.main.filter(function (s) { var l = C.left(s); return l == null || l > 0; }).sort(function (a, b) { var x = C.left(a), y = C.left(b); return (x == null ? 99 : x) - (y == null ? 99 : y); }), exd = {}, learn = [], rep = [], cum = 0, rate = 0;
    C.main.forEach(function (s) { if (st.exams[s]) exd[st.exams[s]] = 1; });
    sub.forEach(function (s) {
      var l = C.left(s); if (l != null && l <= 3) return rep.push({ s: s, l: l, rem: F.rep(s).length });
      var a = F.all(s, 'test'), need = 0, nw = 0; a.forEach(function (q) { var c = st.c[q.id]; if (!c) { need += 1.25; nw++; } else if (c.err || c.b < 2) need += .25; }); var E = 0; for (var i = 0; i < (l == null ? 24 : l) - 3; i++) { var d = at(i); E += wkend(d) ? pe : i === 0 ? 1 : exd[C.day(d)] ? pw * .4 : pw; }
      cum += need; E = Math.max(E, .8); rate = Math.max(rate, cum / E); learn.push({ s: s, nw: nw, need: Math.ceil(need), due: C.due(a).filter(function (q) { return !st.c[q.id].err && st.c[q.id].b > 1 && Date.now() - st.c[q.id].seen > 6 * DAY; }).length });
    });
    var T = Math.min(240, Math.ceil(rate * 1.15)), n = {}, busy = rep.length ? .5 : 1, day = Math.floor(at(0).getTime() / 864e5), act0 = learn.filter(function (x) { return x.need > 0 || x.due; }), act = act0.filter(function (x) { return x.nw; }), tail = act.length ? act0.filter(function (x) { return !x.nw; }) : [], free = (act.length ? act : (act = act0)).slice(2), pick = act.slice(0, 2); if (free.length) pick.push(free[day % free.length]);
    rep.forEach(function (x, i) { n[x.s] = Math.ceil(x.rem / x.l * (i ? .7 : 1)); });
    if (we) { T = Math.min(T, 20); if (!rep.length && pick[0]) n[pick[0].s] = Math.min(T, pick[0].need + pick[0].due) || 8; }
    else { var left = Math.ceil(T * busy), sh = pick.length > 2 ? [.45, .33, .22] : pick.length > 1 ? [.6, .4] : [1], o = pick.map(function (x, i) { var k = Math.min(x.need, Math.ceil(T * busy * sh[i])); left -= k; return k; }); pick.forEach(function (x, i) { var e = Math.min(Math.max(0, left), x.need - o[i]); left -= e; n[x.s] = Math.max(8, o[i] + e + Math.min(8, x.due)); }); }
    if (!we && !rep.length && tail.length) { var tl = tail[day % tail.length]; n[tl.s] = Math.min(25, Math.max(8, tl.need)); }
    var sum = 0; Object.keys(n).forEach(function (s) { if (n[s] < 1) delete n[s]; else sum += n[s]; }); return { n: n, sum: sum, we: we, rep: rep, min: Math.max(5, Math.round(sum * (st.sec || 24) / 60 / 5) * 5) };
  };
  C.plan = function () {
    var k = C.day(), v = 't' + C.main.map(function (s) { return st.exams[s] || ''; }).join(); if (st.plan && st.plan.d === k && st.plan.v === v) return st.plan;
    var b = [], K = F.calc(), sub = Object.keys(K.n).sort(function (a, c) { return (C.left(a) == null ? 99 : C.left(a)) - (C.left(c) == null ? 99 : C.left(c)); });
    sub.forEach(function (s) { b.push({ s: s, t: 'rand', n: K.n[s] + (C.today().s[s] || 0) }); });
    C.main.forEach(function (s) { var l = C.left(s); if (l === 3 || l === 1) b.push({ s: s, t: 'exam' }); });
    var o = ['phil', 'arch', 'phil', 'cpp'].filter(function (s) { return F.stage(s) !== 4; }), dn = Math.floor(new Date(k + 'T12:00').getTime() / DAY), x = o.length ? o[dn % o.length] : '';
    if (x && !K.we) { var z = F.next(x, 'open'); if (z) b.push({ s: x, t: 'open', k: z.k, opt: 1 }); }
    st.plan = { d: k, v: v, b: b, sum: K.sum, min: K.min, we: K.we, rep: K.rep.map(function (x) { return x.s; }) }; C.save(); return st.plan;
  };
  F.todayText = function () {
    var P = C.plan(), ss = P.b.filter(function (b) { return b.t === 'rand'; }); if (!ss.length) return 'Сегодня свободный день.';
    var left = ss.reduce(function (a, b) { return a + Math.max(0, b.n - (C.today().s[b.s] || 0)); }, 0);
    if (!left) return 'На сегодня всё. Можно отдыхать, запас есть.';
    return (P.we ? 'Выходной, поэтому совсем немного: ' : 'На сегодня осталось ') + U.qn(left) + ', около ' + plural(Math.max(5, Math.round(left * (st.sec || 24) / 60 / 5) * 5), 'минуты', 'минут', 'минут') + '. ' + (P.rep.length ? 'Идёт повтор всей темы перед экзаменом.' : 'Посчитано с запасом: можно заниматься 3–4 дня в неделю, а перед экзаменом останется время всё повторить.');
  };
  /* ---------- незаметный отбор порции ---------- */
  function tier(q) { return q.dop ? 2 : q.nt ? 1 : 0; }
  /* темы идут блоками по 2-4 вопроса, следующая тема соседняя; ошибка не первая в блоке и не в каждом блоке */
  F.blocks = function (s, pool, n, ex) {
    ex = ex || {}; var by = {}, used = {}, out = [], cur = null, seen = {}, lastErr = -9, errs = ex.err || [], due = ex.due || [], bud = ex.nerr || 0; pool.forEach(function (q) { (by[q.t] = by[q.t] || []).push(q); });
    var left = function (t) { return (by[t] || []).filter(function (q) { return !used[q.id]; }); }, guard = 0, order = C.S[s].topics.map(function (t) { return t.n; });
    while (out.length < n && guard++ < 200) {
      var ts = order.filter(function (t) { return left(t).length; }); if (!ts.length) break; var fr = ts.filter(function (t) { return !seen[t]; }); if (!fr.length) { seen = {}; fr = ts.length > 1 ? ts.filter(function (t) { return t !== cur; }) : ts; }
      if (cur != null) fr.sort(function (a, b) { return Math.abs(order.indexOf(a) - order.indexOf(cur)) - Math.abs(order.indexOf(b) - order.indexOf(cur)); }); if (cur != null) fr = fr.slice(0, 3);
      var sum = 0, w = fr.map(function (t) { var k = Math.sqrt(left(t).length); sum += k; return k; }), x = Math.random() * sum, i = 0; while (i < w.length - 1 && (x -= w[i]) > 0) i++; cur = fr[i]; seen[cur] = 1;
      var want = 2 + (Math.random() * 3 | 0), bl = [], take = function (q) { [q].concat(F.mates(s, q)).forEach(function (z) { if (!used[z.id] && !!z.v === !!q.v && (z === q || !ex.only || ex.only[z.id])) { used[z.id] = 1; bl.push(z); } }); };
      while (bl.length < want && out.length + bl.length < n) { var L = left(cur); if (!L.length) break; take(L[0]); }
      var d = due.filter(function (q) { return q.t === cur && !used[q.id]; })[0]; if (d && Math.random() < .4) { used[d.id] = 1; bl.push(d); }
      var e = bud > 0 && out.length - lastErr > 4 ? errs.filter(function (q) { return q.t === cur && !used[q.id]; })[0] : null; if (e && bl.length) { used[e.id] = 1; bud--; bl.splice(Math.min(bl.length, 1 + (Math.random() * (bl.length - 1) | 0)), 0, e); lastErr = out.length + bl.indexOf(e); var pgc = e.pg; if (pgc == null) { /* не разрывать пару */ var k2 = bl.indexOf(e); if (k2 > 0 && k2 < bl.length - 1 && bl[k2 - 1].pg != null && bl[k2 - 1].pg === bl[k2 + 1].pg) { bl.splice(k2, 1); bl.push(e); lastErr = out.length + bl.length - 1; } } }
      out = out.concat(bl);
    }
    return out;
  };

  /* ---------- «удача»: какую книгу репетитор возьмёт следующей ----------
     Каждая следующая книга — бросок кубика с весами, который помнит, что было раньше.
     • новые (серые): вес 75, никогда не подрезается — библиотека заполняется быстро;
       после новой с шансом 40% следующая — тоже новая из того же раздела;
     • похожая книга идёт следом с шансом 40%; после каждой похожей шанс режется вдвое, после обычной — снова 40%;
     • красные (созрели: прошёл час+) вес 9, жёлтые 6 — вместе ~10–15%; попалась красная — её шанс ×0.35, потом понемногу восстанавливается;
     • пыльные зелёные вес 2.5 и режутся сильнее (×0.2), восстанавливаются медленно;
     • зелёные без пыли вес 0.15 (≈0.2–1%), по-настоящему — когда остальное кончилось.
     Подрезки хранятся в st.luck[предмет], поэтому учитываются и между заходами. */
  F.luck = function (s, n, flt) {
    var now = Date.now(), rnd = Math.random, A = F.pool(s).filter(function (q) { return !flt || flt(q); }), used = {}, out = [], prev = null, P0 = .2, pSim = P0;
    var cat = function (q) { var z = st.c[q.id]; return !z ? 'n' : z.err ? (now - (z.seen || 0) > 36e5 * (1 + 3 * (z.fk || 0)) ? 'r' : 'x') : z.b < 2 ? 'y' : z.due <= now ? 'd' : 'g'; };
    var CT = {}; A.forEach(function (q) { CT[q.id] = cat(q); });
    var L = st.luck = st.luck || {}, m = L[s] = L[s] || { r: 1, y: 1, d: 1, g: 1 }, W = { n: 75, r: 9, y: 6, d: 2.5, g: .15 }, CUT = { r: .35, y: .4, d: .2, g: .1 }, REC = { r: .2, y: .2, d: .08, g: .03 }, ORD = ['n', 'r', 'y', 'd', 'g'];
    var left = function (k, t) { return A.filter(function (q) { return !used[q.id] && CT[q.id] === k && (t == null || q.t === t); }); };
    var one = function (a) { return a[rnd() * a.length | 0]; };
    while (out.length < n) {
      var q = null, k = null;
      /* v105: похожая следом — 20%, после каждой похожей вдвое реже; похожая, но уже зелёная (и пыльная) — только 2% */
      if (prev) { var mm = F.mates(s, prev).filter(function (z) { return !used[z.id] && CT[z.id] && CT[z.id] !== 'x' && !!z.v === !!prev.v; }), ms = mm.filter(function (z) { return CT[z.id] !== 'g' && CT[z.id] !== 'd'; }), mg = mm.filter(function (z) { return CT[z.id] === 'g' || CT[z.id] === 'd'; });
        if (ms.length && rnd() < pSim) { q = one(ms); pSim *= .5; } else if (mg.length && rnd() < .02) { q = one(mg); pSim *= .5; } else pSim = P0; }
      if (!q && prev && CT[prev.id] === 'n' && rnd() < .4) { var sn = left('n', prev.t); if (sn.length) q = one(sn); }
      if (!q) { var ws = {}, sum = 0; ORD.forEach(function (z) { ws[z] = left(z).length ? (z === 'n' ? W.n : W[z] * m[z]) : 0; sum += ws[z]; });
        if (sum > 0) { var x = rnd() * sum; for (var i = 0; i < ORD.length; i++) { k = ORD[i]; if ((x -= ws[k]) <= 0 && ws[k] > 0) break; } q = one(left(k)); }
        else { var rest = A.filter(function (z) { return !used[z.id]; }); if (!rest.length) break; q = one(rest); } }
      used[q.id] = 1; out.push(q); var kk = CT[q.id]; ['r', 'y', 'd', 'g'].forEach(function (z) { m[z] = z === kk ? m[z] * CUT[z] : Math.min(1, m[z] + REC[z]); }); prev = q;
    }
    C.save(); return out;
  };
  F.smart = function (s, n) {
    var a = F.pool(s), now = Date.now(), sh = C.shuf(a), c = function (q) { return st.c[q.id]; }, rp = F.rep(s);
    var err = sh.filter(function (q) { var z = c(q); return z && z.err && now - z.seen > 36e5 * (1 + 3 * (z.fk || 0)); }).sort(function (x, y) { return c(x).seen - c(y).seen; });
    var due = sh.filter(function (q) { var z = c(q); return z && !z.err && (z.due <= now && now - z.seen > 18e5 || now - z.seen > 5 * 864e5); }).sort(function (x, y) { return c(x).b - c(y).b || c(x).seen - c(y).seen; });
    if (rp && rp.length) return F.blocks(s, C.shuf(rp).sort(function (x, y) { var p = function (q) { var z = c(q); return !z ? 0 : 1 + Math.min(z.b, 3); }; return p(x) - p(y); }).filter(function (q) { return !(c(q) && c(q).err) || rp.length <= n; }), n, { err: rp.filter(function (q) { return c(q) && c(q).err; }), nerr: Math.max(2, Math.round(n * .25)) });
    return F.luck(s, n);
    /* v96: зелёные (выученные) книги не трогаем, пока не запылятся (подошёл срок повтора). Порядок: новые → красные (созрели) → жёлтые → пыльные зелёные */
    var fresh = sh.filter(function (q) { return !c(q); }).sort(function (x, y) { return tier(x) - tier(y); });
    var yel = sh.filter(function (q) { var z = c(q); return z && !z.err && z.b < 2 && (z.due <= now || now - z.seen > 864e5); }).sort(function (x, y) { return c(x).seen - c(y).seen; });
    var dst = sh.filter(function (q) { var z = c(q); return z && !z.err && z.b >= 2 && z.due <= now; }).sort(function (x, y) { return c(x).due - c(y).due; });
    var ok = {}; [fresh, err, yel, dst].forEach(function (a) { a.forEach(function (q) { ok[q.id] = 1; }); });
    if (fresh.length >= n) return F.blocks(s, fresh, n, { err: err, nerr: err.length ? Math.max(1, Math.round(n * .2)) : 0, due: yel.concat(dst), only: ok });
    var pool = fresh.concat(yel, dst); if (pool.length < n) pool = pool.concat(err);
    if (!pool.length) { pool = sh.filter(function (q) { var z = c(q); return z && !z.err; }).sort(function (x, y) { return c(x).seen - c(y).seen; }); pool.forEach(function (q) { ok[q.id] = 1; }); } if (!pool.length) pool = sh;
    return F.blocks(s, pool.slice(0, Math.max(60, n * 4)), n, { err: err, nerr: Math.max(1, Math.round(n * .25)), only: ok });
  };
  F.mates = function (s, q) { var P = C.S[s].pairs, g = P && q.pg != null && P[q.pg]; return g ? g[0].map(function (x) { return C.S[s].by[x[0]]; }).filter(function (z) { return z && z !== q && (q.dop || !z.dop || F.baseDone(s)); }) : []; };
  /* похожие идут подряд, вся группа до конца; последняя группа может выйти за число вопросов */
  function pairUp(s, R, n) {
    var out = [], used = {};
    R.forEach(function (q) { if (used[q.id] || out.length >= n) return; [q].concat(F.mates(s, q)).forEach(function (z) { if (!used[z.id] && !!z.v === !!q.v) { used[z.id] = 1; out.push(z); } }); });
    return out;
  }
  F.pairUp = pairUp;
  F.after = function (s, S, x, q, k, ms) {
    var c = st.c[q.id], put = function (z, o) { if (z && !S.exam && !S.it.slice(S.i).some(function (y) { return y.id === z.id; })) S.it.splice(Math.min(S.it.length, S.i + o), 0, { id: z.id, ord: null }); };
    if (ms > 1500 && ms < 12e4) st.sec = Math.round(((st.sec || 24) * 29 + ms / 1000 + 6) / 30 * 10) / 10;
    if (!k && c && ms > 25000 + q.q.length * 60 && ms < 24e4) { c.b = Math.min(c.b, 2); c.due = C.midnight(1); }
    S.bad = k ? (S.bad || 0) + 1 : 0; var pool = C.S[s].q;
    if (k && q.v[k] && q.v[k][0].length > 3) { var tw = pool.filter(function (z) { return z !== q && z.v && z.v[0][0] === q.v[k][0] && !(st.c[z.id] && st.c[z.id].b > 3); }); if (tw.length && S.it.length < 30 && Math.random() < .3) put(tw[Math.random() * tw.length | 0], 6); }
    var fg = function (z) { var w = st.c[z.id]; return w && !w.err && w.b >= 2 && w.due > Date.now(); }; if (k) { var gr = function (z) { var w = st.c[z.id]; return w && !w.err && w.b >= 2; }, mf = F.mates(s, q).filter(function (z) { return !S.it.some(function (y) { return y.id === z.id; }); }), mt = mf.filter(function (z) { return !gr(z); })[0], mgr = mf.filter(gr)[0]; /* v105: после ошибки похожая — 35%, зелёная похожая — 2% */ if (S.it.length < 30) { if (mt && Math.random() < .35) put(mt, 1); else if (mgr && Math.random() < .02) put(mgr, 1); } }
    if (S.bad === 3) { S.bad = 0; var e = pool.filter(function (z) { var w = st.c[z.id]; return z.v && w && !w.err && w.b >= 2 && !fg(z); }); if (e.length) put(e[Math.random() * e.length | 0], 1); }
  };
  F.bdone = function (b) { return !!b.done || (b.t === 'rand' && (C.today().s[b.s] || 0) >= b.n) || ((b.t === 'floor' || b.t === 'open') && F.done(F.list(b.s, b.t === 'open' ? 'open' : 'test')[b.k] || { qs: [] })) || (b.t === 'err' && !F.errs(b.s).length); };
  F.bname = function (b) { return b.t === 'rand' ? 'Случайные, ' + Math.min(b.n, C.today().s[b.s] || 0) + ' из ' + b.n : b.t === 'floor' ? 'Урок ' + (b.k + 1) : b.t === 'open' ? (b.s === 'phil' ? 'Письменно' : 'Своими словами') + ', урок ' + (b.k + 1) : b.t === 'err' ? 'Полка ошибок' : b.t === 'rep' ? 'Повторение' : 'Пробный экзамен'; };
  F.run = function (b) {
    if (b.t === 'rand') return G.rand(b.s);
    if (b.t === 'floor') return F.go(b.s, 'test', b.k); if (b.t === 'open') return F.go(b.s, 'open', b.k);
    var o = { s: b.s, block: b, back: '#/f/' + b.s, label: F.bname(b), prep: b.t === 'exam' ? null : LES.prep(b.s) };
    if (b.t === 'err') { var e = F.errs(b.s), t = e.filter(function (q) { return q.v; }); if (!e.length) return; o.qs = C.shuf(t.length ? t : e).slice(0, 15); o.open = !t.length; }
    else if (b.t === 'rep') { o.qs = C.shuf(C.due(C.items(b.s))).slice(0, 20); if (!o.qs.length) o.qs = C.pick(C.items(b.s), 15); }
    else { o.qs = C.shuf(F.all(b.s, 'test')).slice(0, 40); o.exam = Date.now() + 40 * 6e4; }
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
    h += '<p>' + F.todayText() + '</p>'; if (!nx) h += '<p>План выполнен. Теперь отдых и сон: во сне память закрепляется.</p>';
    C.main.forEach(function (s) {
      var a = F.all(s, 'test'), g = F.stage(s), bl = B.map(function (b, i) { return { b: b, i: i }; }).filter(function (x) { return x.b.s === s; }), L = F.list(s, 'test'), fl = L.filter(F.done).length;
      h += '<section class="card sub ' + s + '"><button class="prh plain" data-go="#/f/' + s + '"><b>' + C.name[s] + '</b><b>' + F.pct(a) + '%</b></button>' + F.meter(a) + '<p class="sm mut">' + (st.exams[s] ? 'экзамен ' + F.when(s) + ' · ' : '') + 'верно ' + F.okn(a) + ' из ' + a.length + '</p>';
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
