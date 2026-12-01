/* Библиотека: холл с дверями, залы предметов, полки. Герой ходит, картинка на canvas (рисовка из своей игры). */
(function () {
  var A = window.DA, $ = U.$, on = U.on, esc = U.esc, plural = U.plural, st = C.st, ready = false, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  A.lite = calm; A.loadPets(); A.load().then(function () { ready = true; }, function () { /* без картинок сайт работает списком */ });
  var hero = { x: 452, dir: -1, to: null, cb: null }, gen = 0;
  function walk(x, cb) { x = Math.max(20, Math.min(462, x)); if (!ready || calm || document.hidden) { hero.x = x; return cb && cb(); } hero.to = x; hero.cb = cb; if (cb) setTimeout(function () { if (hero.cb !== cb) return; hero.x = x; hero.to = null; hero.cb = null; if (document.querySelector('.scene')) cb(); }, 1700); }
  function drawHero(c, t, dt, y, s) {
    if (hero.to != null) { var d = hero.to - hero.x, v = dt * .3; hero.dir = d < 0 ? -1 : 1; if (Math.abs(d) <= v) { hero.x = hero.to; hero.to = null; var f = hero.cb; hero.cb = null; if (f) setTimeout(f, 60); } else hero.x += d < 0 ? -v : v; }
    c.save(); c.translate(hero.x, 0); if (hero.dir < 0) c.scale(-1, 1); A.drawHero(c, hero.to != null ? 'walk' : 'idle', hero.to != null ? t / 110 : t / 600, 0, y, s); c.restore();
  }
  function cats(c, t, y) { for (var i = 0; i < LES.own(); i++) { var p = t / (7000 + i * 900) + i * 1.7, rest = Math.sin(p * 2.3) > .55; A.drawPet(c, 'cat-' + (i + 1), rest ? 'idle' : 'walk', t, 235 + Math.sin(p) * (110 + i * 12), y + i % 3 * 5, Math.cos(p) < 0, 1.1); } }
  function loop(cv, f) {
    var g = ++gen, c = cv.getContext('2d'), last = performance.now(), bad = 0; c.imageSmoothingEnabled = false;
    (function fr(t) { if (g !== gen || !cv.isConnected) return; t = t || performance.now(); var dt = Math.min(200, t - last); last = t; if (ready && !bad) { try { c.clearRect(0, 0, cv.width, cv.height); f(c, t, dt); } catch (e) { bad = 1; console.error(e); } } requestAnimationFrame(fr); })();
  }
  function follow(box) { var m = box.scrollWidth - box.clientWidth; if (m > 4) box.scrollLeft = hero.x / 480 * box.scrollWidth - box.clientWidth / 2; }
  function sage(id) { return '<canvas class="sage" id="' + id + '" width="20" height="30" aria-hidden="true"></canvas>'; }
  function sageDraw(id) { var cv = document.getElementById(id); if (!cv) return; var c = cv.getContext('2d'); c.imageSmoothingEnabled = false; (function fr(t) { if (!cv.isConnected) return; if (ready) { c.clearRect(0, 0, 20, 30); A.tile(c, 'wizzard_m_idle_anim_f' + Math.floor((t || 0) / 180) % 4, 2, 1); } if (calm && ready) return; setTimeout(function () { requestAnimationFrame(fr); }, 120); })(0); }
  F.tutor = function (text, id) { return '<div class="tutor" role="status">' + sage(id || 'sg') + '<p>' + text + '</p></div>'; }; F.tutorDraw = sageDraw;
  /* полки предмета: одна тема — одна полка */
  F.shelves = function (s) {
    var tl = F.list(s, 'test'), ol = F.list(s, 'open');
    return C.S[s].topics.map(function (t) {
      var q = C.S[s].q.filter(function (x) { return x.t === t.n; }), o = C.S[s].open.filter(function (x) { return x.t === t.n; }), a = q.length ? q : o, m = q.length ? 'test' : 'open', f = function (l) { return l.filter(function (x) { return x.qs.some(function (y) { return y.t === t.n; }); }); };
      return { n: t.n, t: t, qs: a, q: q, o: o, m: m, les: f(q.length ? tl : ol), ol: f(ol), pct: F.pct(a), okn: F.okn(a), due: C.due(a).length };
    }).filter(function (x) { return x.qs.length || x.t.secs; });
  };
  function slots(n, all) { return n ? Math.max(1, Math.round(n / all * 9)) : 0; }
  function layout(s, sh) {
    var B = A.LIB, nc = Math.max(1, Math.ceil(sh.length / B.ROWS)), x0 = B.ERR_X + B.ERR_W + 8, gap = Math.max(4, (396 - x0 - nc * B.CASE_W) / (nc + 1)), cs = [], seen = st.books = st.books || {}, er = F.errs(s).length;
    for (var i = 0; i < nc; i++) { var k = { x: Math.round(x0 + gap + i * (B.CASE_W + gap)), w: B.CASE_W, rows: [] }; for (var r = 0; r < B.ROWS; r++) { var f = sh[i * B.ROWS + r]; if (!f) { k.rows.push({ fill: 0 }); continue; } var n = slots(f.okn, f.qs.length), p = seen[s + f.n]; k.rows.push({ n: f.n, f: f, fill: n, dust: Math.min(n, f.due ? slots(f.due, f.qs.length) : 0), gold: f.pct === 100, newFrom: p != null && p < n ? p : null }); seen[s + f.n] = n; } cs.push(k); }
    var e = Math.min(36, er), pe = seen[s + 'err']; seen[s + 'err'] = e; C.save();
    return { sid: s, cases: cs, err: { x: B.ERR_X, w: B.ERR_W, fill: e, n: er, clean: !er, newFrom: pe != null && pe < e ? pe : null }, hover: null, anim: { t0: performance.now() } };
  }
  function scene(id, label) { return '<div class="scene" id="' + id + '"><div class="sc"><canvas width="480" height="270" role="img" aria-label="' + esc(label) + '"></canvas><div class="lbl"></div><div class="tipb" hidden></div></div></div>'; }
  function xy(cv, e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 480, (e.clientY - r.top) / r.height * 270]; }
  function hud(back, name, right) { return '<div class="hud"><button class="upb" data-go="' + back[0] + '">← ' + back[1] + '</button><b>' + name + '</b><span>' + right + '</span></div>'; }

  /* ---------- зал предмета ---------- */
  F.show = function (s) {
    var c = R.conf(s), S = c.sets[c.mode], live = F.live(S) && !S.exam, sh = F.shelves(s), L = layout(s, sh), a = F.all(s, 'test'), er = L.err.n, due = C.due(a).length, nb = F.nextBlock(s), nx = F.next(s, 'test'), ex = (st.exres || {})[s], l = F.leftText(s);
    var todo = C.plan().b.filter(function (b) { return b.s === s && !b.opt; }), td = todo.filter(F.bdone).length, act = live ? ['Продолжить: ' + (S.label || 'урок').toLowerCase() + ', ' + (S.i + 1) + ' из ' + S.it.length, function () { R.go('#/s/' + s); }] : nb ? ['Заниматься: ' + F.bname(nb).toLowerCase(), function () { F.run(nb); }] : nx ? ['Ещё один урок', function () { F.go(s, 'test', nx.k); }] : null;
    var say = live ? 'Ты остановился на середине. Доделаем?' : !F.seen(a) ? 'Одна полка — одна тема. Верный ответ ставит книгу на полку. Нажми кнопку, дальше я поведу.' : !todo.length || td === todo.length ? 'На сегодня по плану всё. Можно отдыхать или сделать ещё урок.' : er >= 4 && nb && nb.t === 'err' ? 'Накопились ошибки. Сначала разберём их.' : 'Сегодня сделано ' + td + ' из ' + todo.length + '. Следующий урок займёт минут восемь.';
    var i2 = sh.map(function (f) { return f.les.indexOf(nx) >= 0; }).indexOf(true), here = sh[Math.max(0, i2)];
    R.draw(hud(['#/hall', 'Холл'], C.name[s], F.pct(a) + '%' + (l ? ' · ' + l : '')) + scene('room', 'Библиотека: ' + C.name[s]) + '<div class="panel">' + F.tutor(say) + (act ? '<button class="btn p w contb" id="cont">' + esc(act[0]) + '</button>' : '') +
      '<div class="dock"><button class="btn erb" id="ge"><b>' + er + '</b> ошибки</button><button class="btn" id="gd"' + (due ? '' : ' disabled') + '><b>' + due + '</b> повторить</button><button class="btn" id="gl"><b>' + sh.length + '</b> лекции</button><button class="btn" id="gx"><b>' + (ex ? ex + '%' : '★') + '</b> экзамен</button></div>' +
      '<p class="mut sm cnt">книг на полках ' + F.okn(a) + ' из ' + a.length + ', видел ' + F.seen(a) + '</p>' + F.meter(a) + '<div class="rows">' + sh.map(function (f, i) { return '<button class="rowb' + (f === here ? ' here' : '') + (f.pct === 100 ? ' gold' : '') + '" data-sh="' + i + '"><span class="no">' + f.n + '</span><span class="g"><b>' + esc(f.t.t) + '</b>' + F.meter(f.qs) + '</span><span class="pc">' + f.pct + '%</span></button>'; }).join('') + '</div></div>');
    sageDraw('sg'); if (act) $('#cont').onclick = act[1];
    $('#ge').onclick = function () { R.go('#/e/' + s); }; $('#gl').onclick = function () { R.go('#/tp/' + s); }; $('#gx').onclick = function () { R.use(s); R.exam(); };
    $('#gd').onclick = function () { R.start({ s: s, qs: C.shuf(C.due(a)).slice(0, 15), label: 'Повторение', back: '#/f/' + s, prep: LES.prep(s) }); };
    on('[data-sh]', function (b) { F.shelf(s, +b.getAttribute('data-sh')); });
    R.bar({ b: true, bt: 'Холл', f: !!act, ft: live ? 'Продолжить' : 'Заниматься', hot: true, prev: function () { R.go('#/hall'); }, next: function () { if (act) act[1](); } });
    /* сцена */
    var box = $('#room'), cv = $('canvas', box), tip = $('.tipb', box), spots = [{ x0: L.err.x, x1: L.err.x + L.err.w, y0: 50, y1: 214, hv: { err: true }, at: 40, tip: er ? 'Полка ошибок: ' + er : 'Полка ошибок пуста', f: function () { R.go('#/e/' + s); } }], k = 0;
    L.cases.forEach(function (cs) { cs.rows.forEach(function (row, r) { if (!row.f) return; var RR = A.libRowRect(cs.x, cs.w, r), n = k++; spots.push({ x0: RR.x - 4, x1: RR.x + RR.w + 4, y0: RR.y, y1: RR.y + RR.h, hv: { x: cs.x, w: cs.w, r: r }, at: cs.x + cs.w / 2, tip: row.f.n + '. ' + row.f.t.t + ' — ' + row.f.pct + '%', f: function () { F.shelf(s, n); } }); }); });
    spots.push({ x0: 388, x1: 428, y0: 165, y1: 216, at: 400, tip: 'Лекции', f: function () { R.go('#/tp/' + s); } }, { x0: 434, x1: 480, y0: 140, y1: 216, at: 456, tip: 'В холл', f: function () { R.go('#/hall'); } });
    var hit = function (p) { return spots.filter(function (o) { return p[0] >= o.x0 && p[0] <= o.x1 && p[1] >= o.y0 && p[1] <= o.y1; })[0]; };
    var light = function (o) { L.hover = o ? o.hv || null : null; tip.hidden = !o; if (o) { tip.textContent = o.tip; tip.style.left = Math.max(22, Math.min(78, (o.x0 + o.x1) / 4.8 / 2)) + '%'; } };
    cv.onpointermove = function (e) { if (e.pointerType === 'mouse') light(hit(xy(cv, e))); }; cv.onpointerleave = function () { if (hero.to == null) light(null); };
    cv.onclick = function (e) { var p = xy(cv, e), o = hit(p); light(o); walk(o ? o.at : p[0], o && o.f); };
    var from = st.room.from; st.room.from = ''; hero.to = null; hero.cb = null; if (from !== s) { hero.x = 452; hero.dir = -1; }
    var tgt = here ? L.cases.reduce(function (p, cs) { return p || (cs.rows.some(function (r) { return r.f === here; }) ? cs.x + cs.w / 2 + 24 : 0); }, 0) : 240; walk(tgt || 240);
    loop(cv, function (c2, t, dt) { A.bgLib(c2, t, L); cats(c2, t, 240); drawHero(c2, t, dt, 246, 1.6); if (hero.to != null) follow(box); }); follow(box);
    R.keys(function (e) {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); walk(hero.x + (e.key === 'ArrowLeft' ? -70 : 70)); var near = spots.filter(function (o) { return o.at; }).sort(function (a, b) { return Math.abs(a.at - hero.x) - Math.abs(b.at - hero.x); })[0]; light(near); }
      else if (e.key === 'Enter' && !/BUTTON|A/.test(e.target.tagName) && act) { e.preventDefault(); act[1](); }
    });
    st.room.from = s;
  };
  /* ---------- полка ---------- */
  F.shelf = function (s, i) {
    var f = F.shelves(s)[i]; if (!f) return; var tasks = C.S[s].labs.filter(function (l) { return l.t === f.n; }).reduce(function (a, l) { return a.concat(l.tasks); }, []), nx = f.les.filter(function (x) { return !F.done(x); })[0] || f.les.slice().sort(function (a, b) { return F.pct(a.qs) - F.pct(b.qs); })[0];
    var d = U.dlg('Полка ' + f.n, '<p><b>' + esc(f.t.t) + '</b></p>' + F.meter(f.qs) + '<p class="mut sm">' + f.pct + '%, книг ' + f.okn + ' из ' + f.qs.length + '</p>' + (nx ? '<button class="btn p w contb" data-les="' + nx.k + '">' + F.name(nx) + (F.seen(nx.qs) && !F.done(nx) ? ', продолжить' : F.pct(nx.qs) === 100 ? ', ещё раз' : '') + '</button>' : '') + (f.les.length > 1 ? '<div class="chips2 les">' + f.les.map(function (x) { return '<button class="chip" data-les="' + x.k + '">' + F.name(x) + ' · ' + F.pct(x.qs) + '%</button>'; }).join('') + '</div>' : '') +
      '<div class="mg" style="margin-top:12px">' + (f.t.secs ? '<button class="mi" data-a="lec"><span class="ic">📖</span><b>Лекция</b><span>по кусочкам</span></button>' : '') + (f.q.length >= 4 ? '<button class="mi" data-a="chk"><span class="ic">★</span><b>Проверка</b><span>до 15 вопросов</span></button>' : '') + (f.o.length && f.m === 'test' ? '<button class="mi" data-a="op"><span class="ic">🗣</span><b>' + (s === 'phil' ? 'Написать' : 'Рассказать') + '</b><span>' + F.pct(f.o) + '%</span></button>' : '') + (C.errs(f.qs).length ? '<button class="mi" data-a="er"><span class="ic">❗</span><b>Ошибки</b><span>' + C.errs(f.qs).length + '</span></button>' : '') + (tasks.length ? '<button class="mi" data-a="lab"><span class="ic">🧪</span><b>Лаба</b><span>' + tasks.filter(function (t) { return st.labs[t.id]; }).length + ' из ' + tasks.length + '</span></button>' : '') + (f.t.page ? '<button class="mi" data-a="pdf"><span class="ic">📕</span><b>Учебник</b><span>стр. ' + f.t.page + '</span></button>' : '') + '</div>');
    d.classList.add('sheet'); on('[data-les]', function (b) { d.close(); F.go(s, f.m, +b.getAttribute('data-les')); }, d);
    var back = '#/f/' + s, a = { lec: function () { R.go('#/l/' + s + '/' + f.n + '/0'); }, chk: function () { R.start({ s: s, qs: C.shuf(f.q).slice(0, 15), label: 'Проверка полки ' + f.n, back: back }); }, op: function () { R.start({ s: s, qs: C.pick(f.o, s === 'phil' ? 1 : 5), open: 1, label: 'Своими словами', back: back }); }, er: function () { var e = C.errs(f.qs); R.start({ s: s, qs: C.shuf(e), open: !e[0].v, label: 'Ошибки полки', back: back, prep: LES.prep(s) }); }, lab: function () { var k = tasks.filter(function (t) { return !st.labs[t.id]; })[0] || tasks[0]; U.lab(s, k.id, function () { F.show(s); }); }, pdf: function () { window.open('files/io.pdf#page=' + f.t.page, '_blank', 'noopener'); } };
    on('[data-a]', function (b) { d.close(); a[b.getAttribute('data-a')](); }, d);
  };
  /* ---------- холл ---------- */
  var X = [56, 148, 240, 332, 424];
  F.hall = function () {
    var nb = F.nextBlock(), er = C.order.reduce(function (n, s) { return n + F.errs(s).length; }, 0), sk = C.streak(), ls = st.lessons || 0;
    R.draw(hud(['#/plan', 'План'], 'Холл', sk ? plural(sk, 'день', 'дня', 'дней') + ' подряд' : '') + scene('hall', 'Холл с пятью дверями') + '<div class="panel">' + F.tutor(nb ? 'Куда идём? Советую: ' + C.name[nb.s] + ', ' + F.bname(nb).toLowerCase() + '.' : 'На сегодня всё. Отдыхай или загляни в любой зал.') + (nb ? '<button class="btn p w contb" id="cont">Заниматься: ' + C.name[nb.s] + '</button>' : '') +
      '<div class="rows">' + C.order.map(function (s) { var a = F.all(s, 'test'); return '<button class="rowb ' + s + '" data-go="#/f/' + s + '"><span class="g"><b>' + C.name[s] + '</b>' + F.meter(a) + '<span class="sm mut">' + (st.exams[s] ? F.date(s) + ', ' + F.leftText(s) : '') + '</span></span><span class="pc">' + F.pct(a) + '%</span></button>'; }).join('') + '</div><div class="dock"><button class="btn erb" data-go="#/e"><b>' + er + '</b> ошибки</button><button class="btn" data-go="#/plan"><b>' + C.plan().b.filter(function (b) { return !b.opt && !F.bdone(b); }).length + '</b> на сегодня</button><button class="btn" data-go="#/pr"><b>' + ls + '</b> уроков</button><button class="btn" data-go="#/lec"><b>?</b> поиск</button></div></div>');
    sageDraw('sg'); if (nb) $('#cont').onclick = function () { F.run(nb); };
    var box = $('#hall'), cv = $('canvas', box), enter = function (s) { var i = C.order.indexOf(s); walk(X[i], function () { st.room.from = ''; R.go('#/f/' + s); }); };
    $('.lbl', box).innerHTML = C.order.map(function (s, i) { return '<button data-d="' + s + '" style="left:' + X[i] / 4.8 + '%"><b>' + C.name[s] + '</b><span>' + F.pct(F.all(s, 'test')) + '%</span></button>'; }).join(''); on('[data-d]', function (b) { enter(b.getAttribute('data-d')); });
    cv.onclick = function (e) { walk(xy(cv, e)[0]); };
    var ci = Math.max(0, C.order.indexOf(st.room.cur)); hero.x = X[ci]; hero.to = null; hero.cb = null; st.room.from = '';
    loop(cv, function (c, t, dt) {
      A.bgRoom(c, t, { theme: 'temple' }); [102, 194, 286, 378].forEach(function (x, i) { A.torch(c, x, 130, t + i * 300); });
      C.order.forEach(function (s, i) { var P = A.LIBPAL[s], x = X[i] - 32, y = A.FLOOR_Y - 64, near = Math.abs(hero.x - X[i]) < 30; c.fillStyle = '#17121c'; c.fillRect(x - 5, y - 7, 74, 71); c.fillStyle = P.accent; c.fillRect(x - 5, y - 7, 74, 2); A.tile(c, near ? 'doors_leaf_open' : 'doors_leaf_closed', x, y, 2); if (!calm) { c.fillStyle = 'rgba(' + P.glow + ',' + (near ? .2 : .07) + ')'; c.fillRect(x, y, 64, 64); } });
      cats(c, t, 242); drawHero(c, t, dt, 246, 1.6); if (hero.to != null) follow(box);
    }); follow(box);
    R.bar({ b: true, bt: 'План', f: !!nb, ft: 'Заниматься', hot: true, prev: function () { R.go('#/plan'); }, next: function () { if (nb) F.run(nb); } });
    R.keys(function (e) { if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'Enter') return; var i = 0; X.forEach(function (x, j) { if (Math.abs(x - hero.x) < Math.abs(X[i] - hero.x)) i = j; }); if (e.key === 'Enter') { if (!/BUTTON|A/.test(e.target.tagName)) { e.preventDefault(); enter(C.order[i]); } } else { e.preventDefault(); walk(X[Math.max(0, Math.min(4, i + (e.key === 'ArrowLeft' ? -1 : 1)))]); } });
  };
  /* ---------- полоска урока: герой идёт вдоль полки, книги встают на места ---------- */
  var sx = 30;
  F.strip = function (cv, S, s) {
    var P = A.LIBPAL[s] || A.LIBPAL.cpp, N = S.it.length, w = Math.min(26, 440 / N), x0 = 20, bw = Math.max(3, Math.min(12, w - 3)), t0 = performance.now(), just = S.i; if (S.i === 0) sx = x0;
    var H = S.it.map(function (_, i) { return 20 + (i * 37 % 13); });
    loop(cv, function (c, t, dt) {
      c.fillStyle = P.wall; c.fillRect(0, 0, 480, 84); c.fillStyle = P.wall2; for (var i = 0; i < 480; i += 40) c.fillRect(i, 0, 1, 84);
      c.fillStyle = P.woodD; c.fillRect(8, 2, 464, 42); c.fillStyle = P.board; c.fillRect(8, 40, 464, 5); c.fillStyle = P.woodL; c.fillRect(8, 40, 464, 1);
      S.it.forEach(function (x, i) {
        var live = S.exam && !S.over, g = live ? (x.a != null ? 9 : null) : x.g, X1 = x0 + i * w, k = 1; c.fillStyle = 'rgba(255,255,255,.07)'; if (g != null) { c.fillStyle = g === 2 ? P.books[i % P.books.length] : g === 1 ? '#EF9F27' : g === 0 ? '#E24B4A' : '#8f8aa8'; if (i === just && !calm) k = Math.min(1, (t - t0) / 350); }
        var y = 40 - H[i] - (1 - k) * (1 - k) * 30; c.globalAlpha = k; c.fillRect(X1, y, bw, H[i]); if (g != null) { c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(X1, y, bw, 2); } if (x.re && g == null) { c.fillStyle = '#EF9F27'; c.fillRect(X1, 38, bw, 2); } c.globalAlpha = 1;
        if (i === S.i) { c.fillStyle = '#FAC775'; c.fillRect(X1, 45, bw, 3); }
      });
      c.fillStyle = P.floorA; c.fillRect(0, 70, 480, 14); c.fillStyle = P.carpet; c.fillRect(0, 73, 480, 8);
      var tx = Math.min(462, x0 + Math.min(S.i, N - 1) * w + bw / 2), d = tx - sx, v = dt * .16; if (calm || Math.abs(d) < v) sx = tx; else sx += d < 0 ? -v : v;
      c.save(); c.translate(sx, 0); if (d < -1) c.scale(-1, 1); A.drawHero(c, Math.abs(d) > 1 ? 'walk' : 'idle', Math.abs(d) > 1 ? t / 100 : t / 600, 0, 80, .8); c.restore();
      if (LES.own()) A.drawPet(c, 'cat-' + LES.own(), Math.abs(d) > 1 ? 'walk' : 'sit', t, Math.max(12, sx - 26), 81, d < -1, .8);
    });
  };
})();
