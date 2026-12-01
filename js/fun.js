/* Интерес: монеты, золотые книги, задания дня, лавка, мини-игры, прогноз экзамена */
(function () {
  var N = window.FUN = {}, st = C.st, esc = U.esc, plural = U.plural, X = G.x;
  st.coin = st.coin || 0; st.rec = st.rec || {}; st.own2 = st.own2 || {};
  function money(n, why) { if (!n) return; st.coin += n; C.save(); [].forEach.call(document.querySelectorAll('.coin'), function (e) { e.textContent = st.coin; }); if (why) U.toast('+' + plural(n, 'монета', 'монеты', 'монет') + ': ' + why); }
  N.money = money;
  N.coins = function () { return '<span class="coinw" aria-label="Монеты"><i></i><em class="coin">' + st.coin + '</em></span>'; };
  /* прогноз: что знаешь + шанс угадать остальное */
  N.fore = function (s) { var a = F.all(s, 'test'), v = 0; a.forEach(function (q) { var k = st.c[q.id]; v += k && !k.err && k.b >= 2 ? (k.b >= 3 ? .97 : .88) : k ? .4 : 1 / (q.v ? q.v.length : 5); }); return a.length ? Math.round(v / a.length * 100) : 0; };
  /* ---------- задания дня ---------- */
  var Q = { ans: [20, 'Ответь на 20 вопросов'], combo: [6, 'Собери серию ×6'], err: [3, 'Верни 3 книги из красного шкафа'], read: [2, 'Прочитай 2 куска лекции'], game: [1, 'Сыграй в одну мини-игру'], subj: [2, 'Позанимайся двумя предметами'], gold: [1, 'Поймай золотую книгу'] };
  N.quests = function () { var d = C.day(); if (!st.qst || st.qst.d !== d) { var k = ['combo', 'err', 'read', 'game', 'subj', 'gold'], n = Math.floor(new Date(d + 'T12:00') / 864e5), e = C.main.some(function (s) { return F.errs(s).length >= 3; }); if (!e) k.splice(1, 1); st.qst = { d: d, l: ['ans', k[n % k.length], k[(n + 2) % k.length]].map(function (x) { return { k: x, v: 0 }; }), s: [] }; C.save(); } return st.qst; };
  N.ev = function (k, v, set) { var q = N.quests(); if (k === 'ans' && set && q.s.indexOf(set) < 0) { q.s.push(set); N.ev('subj', q.s.length, 1); } q.l.forEach(function (x) { if (x.k !== k || x.v >= Q[k][0]) return; x.v = k === 'combo' || k === 'subj' ? Math.max(x.v, v) : x.v + (v || 1); if (x.v >= Q[k][0]) { money(15); U.toast('Задание выполнено: ' + Q[k][1].toLowerCase() + '. +15 монет'); if (q.l.every(function (y) { return y.v >= Q[y.k][0]; }) && !q.all) { q.all = 1; money(25); setTimeout(function () { U.toast('Все задания дня! +25 монет'); }, 2700); } } }); C.save(); };
  N.qdone = function () { return N.quests().l.filter(function (x) { return x.v >= Q[x.k][0]; }).length; };
  N.board = function () {
    var P = C.plan().b.filter(function (b) { return b.t === 'rand'; }), d = X.board('План и задания', '<p><b>' + F.todayText() + '</b></p><h3>Задания дня</h3>' + N.quests().l.map(function (x) { var n = Q[x.k][0], ok = x.v >= n; return '<div class="quest' + (ok ? ' ok' : '') + '"><span>' + (ok ? '✓ ' : '') + Q[x.k][1] + '</span><b>' + Math.min(n, x.v) + ' из ' + n + '</b></div>'; }).join('') + '<p class="mut sm">По 15 монет за каждое, 25 сверху за все три.</p><h3>Сегодня</h3><div class="opts">' + P.map(function (b) { return X.opt(b.s, C.name[b.s], Math.min(b.n, C.today().s[b.s] || 0) + ' из ' + b.n + ', прогноз ' + N.fore(b.s) + '%'); }).join('') + X.opt('plan', 'Весь план', 'этапы и даты') + '</div>');
    X.pick(d, function (k) { if (k === 'plan') R.go('#/plan'); else G.rand(k); });
  };
  /* ---------- в уроке ---------- */
  N.gild = function (S) { S.it.forEach(function (x) { if (Math.random() < .1) x.gold = 1; }); };
  N.answer = function (x, q, k, combo, s, was) { N.ev('ans', 1, s); if (k) return; money(x.gold ? 5 : 1); if (x.gold) { N.ev('gold', 1); U.toast('Золотая книга: +5 монет'); } if (was) N.ev('err', 1); N.ev('combo', combo); if (combo && combo % 5 === 0) money(combo, 'серия ×' + combo); };
  N.praise = ['Красиво.', 'Пять подряд, так держать.', 'Ты в ударе.', 'Книги сами летят на полку.', 'На экзамене будет так же.'];
  N.rest = function () { var n = C.today().n; return n && n % 45 < 15 && n >= 45 ? ' Ты ответил сегодня ' + n + ' раз. Встань, попей воды, посмотри в окно пару минут.' : ''; };
  /* ---------- лавка ---------- */
  var SH = [['c0', 'Бирюзовый плащ', 0, 0], ['c1', 'Синий плащ', 40, 45], ['c2', 'Фиолетовый плащ', 40, 100], ['c3', 'Красный плащ', 60, 185], ['c4', 'Золотой плащ', 90, 235]];
  /* питомцев больше нет: монеты возвращаются */
  [['p1', 80], ['p2', 130], ['p3', 220]].forEach(function (x) { if (st.own2[x[0]]) { delete st.own2[x[0]]; st.coin += x[1]; } }); delete st.petk;
  function it(k) { return SH.filter(function (x) { return x[0] === k; })[0]; }
  N.hue = function () { var x = it(st.cloak); return x ? x[3] : 0; };
  /* перекрасить только плащ: бирюзовые точки героя */
  var base = null;
  N.paint = function () {
    var H = window.DA.hero, h = N.hue(); if (!H) return; if (!base) { base = {}; Object.keys(H).forEach(function (k) { base[k] = H[k].slice(); }); }
    Object.keys(base).forEach(function (k) { H[k] = base[k].map(function (cv) {
      if (!h) return cv; var n = document.createElement('canvas'), c, d, i; n.width = cv.width; n.height = cv.height; c = n.getContext('2d'); c.drawImage(cv, 0, 0); d = c.getImageData(0, 0, n.width, n.height);
      for (i = 0; i < d.data.length; i += 4) { var r = d.data[i], g = d.data[i + 1], b = d.data[i + 2], m = Math.max(r, g, b); if (d.data[i + 3] && g >= r + 20 && b >= r + 15 && m - r > m * .3) { var t = [r, g, b], col = h === 45 ? [.25, .5, 1] : h === 100 ? [.62, .35, 1] : h === 185 ? [1, .28, .28] : [1, .78, .25]; for (var z = 0; z < 3; z++) t[z] = Math.min(255, m * 1.15 * col[z]); d.data[i] = t[0]; d.data[i + 1] = t[1]; d.data[i + 2] = t[2]; } }
      c.putImageData(d, 0, 0); return n;
    }); });
  };
  N.shop = function () {
    var d = X.board('Лавка', '<p>У тебя ' + N.coins() + '</p><div class="opts">' + SH.map(function (x) { var own = !x[2] || st.own2[x[0]], on = x[0] === (st.cloak || 'c0'); return X.opt(x[0], x[1], on ? 'надет' : own ? 'надеть' : x[2] + ' монет', !own && st.coin < x[2]); }).join('') + '</div><p class="mut sm" style="margin-top:10px">Монеты: 1 за верный ответ, 5 за золотую книгу, больше за серии, задания и игры.</p>');
    X.pick(d, function (k) { var x = it(k); if (x[2] && !st.own2[k]) { if (st.coin < x[2]) return; st.own2[k] = 1; money(-x[2]); X.snd.ok(4); } st.cloak = k; N.paint(); C.save(); N.shop(); });
  };
  /* ---------- мини-игры ---------- */
  function ru(s) { return s === 'cpp'; }
  function qt(s, q) { return U.txt(q.q) + (ru(s) && q.tr ? '<span class="tr">' + esc(q.tr) + '</span>' : ''); }
  function at(s, v) { return U.txt(v[0]) + (ru(s) && v[1] ? '<span class="tr">' + esc(v[1]) + '</span>' : ''); }
  function pool(s, len, al) { return F.pool(s).filter(function (q) { return !q.img && q.q.length < len && !/```|\n/.test(q.q) && q.v.every(function (v) { return v[0].length < al && !/\n/.test(v[0]); }) && !/^(все|всё|нет верн|нет прав|none|all of|no correct|there is no)/i.test(q.v[0][0]); }); }
  function fresh(a) { var w = function (q) { var k = st.c[q.id]; return !k ? 1 : k.err ? 0 : k.b < 3 ? 1.2 : 2; }; return C.shuf(a).map(function (q) { return [w(q) + Math.random() * 1.6, q]; }).sort(function (x, y) { return x[0] - y[0]; }).map(function (x) { return x[1]; }); }
  N.can = function (s) { return C.S[s].q.length > 0; };
  var GM = [['blitz', 'Блиц', '60 секунд, сколько успеешь'], ['tf', 'Правда или ложь', '15 быстрых карточек'], ['pairs', 'Пары', 'соедини вопрос и ответ']];
  N.games = function (s) { var d = X.board('Игровой автомат', '<div class="opts">' + GM.map(function (g) { var r = st.rec[g[0] + s]; return X.opt(g[0], g[1], g[2] + (r != null ? '. Рекорд: ' + r + (g[0] === 'pairs' ? ' сек' : '') : '')); }).join('') + '</div>'); X.pick(d, function (k) { N[k](s); }); };
  function dlg(t, cls) { var d = U.dlg(t, '<div class="mg1"></div>'); d.classList.add('wood', 'wide', 'mini1', cls); if (/C\+\+$/.test(t)) { var h = d.querySelector('.dh'), b = document.createElement('button'), up = function () { d.classList.toggle('noru', !st.set.ru); b.innerHTML = '<kbd>P</kbd> ' + (st.set.ru ? 'без перевода' : 'перевод'); }; b.className = 'btn trb'; b.onclick = function () { st.set.ru = !st.set.ru; C.save(); up(); b.blur(); }; h.insertBefore(b, h.lastChild); d.addEventListener('keydown', function (e) { if (e.code === 'KeyP') { e.preventDefault(); b.click(); } }); up(); } return d; }
  function keys(d, f) { d.addEventListener('keydown', function (e) { if (e.key === 'Escape') return; if (f(e)) { e.preventDefault(); e.stopPropagation(); } }); }
  function over(d, s, k, score, txt, less) { var r = st.rec[k + s], best = score != null && (r == null || (less ? score < r : score > r)); if (best) st.rec[k + s] = score; N.ev('game', 1); C.save(); d.querySelector('.mg1').innerHTML = '<div class="gover"><div class="big">' + txt + '</div><p>' + (best ? (r == null ? 'Первый рекорд.' : 'Новый рекорд! Было ' + r + '.') : r != null ? 'Рекорд: ' + r + '.' : '') + '</p><button class="btn p contb" data-re>Ещё раз <kbd>Enter</kbd></button><button class="btn contb" data-out>В зал <kbd>Esc</kbd></button></div>'; d.querySelector('[data-re]').onclick = function () { d.close(); N[k](s); }; d.querySelector('[data-out]').onclick = function () { d.close(); }; d.querySelector('[data-re]').focus(); d._end = 1; if (best && r != null) X.snd.ok(8); }
  function miss(s, q, v) { var p = st.pairs[q.id] || { n: 0 }; p.n++; p.w = v; st.pairs[q.id] = p; C.rate(s, q.id, 0); }
  N.blitz = function (s) {
    var a = fresh(pool(s, 170, s === 'io' ? 130 : 80)); if (a.length < 8) return U.toast('Для блица мало коротких вопросов'); var d = dlg('Блиц: ' + C.name[s], 'g-blitz'), m = d.querySelector('.mg1'), i = -1, sc = 0, cb = 0, end = 0, lock = 1, q, ord, h;
    m.innerHTML = '<div class="gover"><p>60 секунд. Отвечай цифрами 1–5. Ошибка стоит две секунды.</p><button class="btn p contb" data-go>Старт <kbd>Enter</kbd></button></div>'; var go = m.querySelector('[data-go]'); go.focus(); go.onclick = function () { end = performance.now() + 6e4; lock = 0; nx(); h = setInterval(tick, 100); };
    d.addEventListener('close', function () { clearInterval(h); });
    function tick() { if (!d.isConnected) return clearInterval(h); var l = Math.max(0, end - performance.now()), b = d.querySelector('.gb i'); if (b) { b.style.width = l / 600 + '%'; d.querySelector('.gt').textContent = Math.ceil(l / 1000); } if (!l) { clearInterval(h); lock = 1; money(sc); over(d, s, 'blitz', sc, plural(sc, 'верный', 'верных', 'верных')); } }
    function nx() { if (d._end) return; i = (i + 1) % a.length; q = a[i]; ord = C.shuf(q.v.map(function (_, z) { return z; })); lock = 0; m.innerHTML = '<div class="gh"><span class="gt">' + Math.ceil(Math.max(0, end - performance.now()) / 1000) + '</span><div class="gb"><i></i></div><b>' + sc + '</b>' + (cb > 1 ? '<em>×' + cb + '</em>' : '') + '</div><div class="gq">' + qt(s, q) + '</div><div class="ga">' + ord.map(function (v, z) { return '<button class="pl" data-z="' + z + '"><i>' + (z + 1) + '</i><span>' + at(s, q.v[v]) + '</span></button>'; }).join('') + '</div>'; tick(); U.on('[data-z]', function (b) { an(+b.getAttribute('data-z')); }, m); }
    function an(z) { if (lock || d._end || ord[z] == null) return; lock = 1; var v = ord[z], b = m.querySelectorAll('[data-z]'); N.ev('ans', 1, s); b[ord.indexOf(0)].classList.add('ok'); if (!v) { sc++; cb++; X.snd.ok(cb); C.rate(s, q.id, 2); N.ev('combo', cb); } else { cb = 0; end -= 2000; b[z].classList.add('no'); X.snd.bad(); miss(s, q, q.v[v][0]); } setTimeout(nx, v ? 1100 : 220); }
    keys(d, function (e) { if (end && /^[1-9]$/.test(e.key)) { an(+e.key - 1); return true; } });
  };
  N.tf = function (s) {
    var a = fresh(pool(s, 190, s === 'io' ? 170 : 110)).slice(0, 15); if (a.length < 5) return U.toast('Для этой игры мало вопросов'); var d = dlg('Правда или ложь: ' + C.name[s], 'g-tf'), m = d.querySelector('.mg1'), i = -1, sc = 0, lock = 0, q, v, wait = 0; nx();
    function nx() { if (++i >= a.length) { money(Math.round(sc / 2)); return over(d, s, 'tf', sc, sc + ' из ' + a.length); } q = a[i]; v = Math.random() < .5 ? 0 : 1 + Math.floor(Math.random() * (q.v.length - 1)); lock = 0; wait = 0; m.innerHTML = '<div class="gh"><span>' + (i + 1) + ' из ' + a.length + '</span><div class="gb"><i style="width:' + i / a.length * 100 + '%"></i></div><b>' + sc + '</b></div><div class="gcard"><div class="gq">' + qt(s, q) + '</div><div class="gans">' + at(s, q.v[v]) + '</div></div><div class="gtf"><button class="pl no1" data-y="0"><i>←</i><span>Ложь</span></button><button class="pl ok1" data-y="1"><span>Правда</span><i>→</i></button></div>'; U.on('[data-y]', function (b) { an(+b.getAttribute('data-y')); }, m); }
    function an(y) { if (lock || d._end) return; lock = 1; var ok = (v === 0) === !!y; N.ev('ans', 1, s); m.querySelector('.gcard').classList.add(ok ? 'ok' : 'no'); if (ok) { sc++; X.snd.ok(sc); if (!st.c[q.id]) C.rate(s, q.id, 1); } else { X.snd.bad(); if (v) miss(s, q, q.v[v][0]); else C.rate(s, q.id, 0); } if (ok && !v) return setTimeout(nx, 450); wait = 1; m.querySelector('.gtf').innerHTML = '<p class="gr">' + (ok ? 'Верно, это ложь. ' : 'Нет. ') + 'Правильно: <b>' + U.inl(q.v[0][0]) + '</b></p><button class="btn p" data-nx>Дальше <kbd>Enter</kbd></button>'; var n = m.querySelector('[data-nx]'); n.onclick = nx; n.focus(); }
    keys(d, function (e) { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { if (wait) { if (e.key === 'ArrowRight') nx(); } else an(e.key === 'ArrowRight' ? 1 : 0); return true; } });
  };
  N.pairs = function (s) {
    var A = fresh(C.S[s].q.filter(function (q) { return !q.img && q.q.length < 120 && !/```|\n/.test(q.q) && q.v[0][0].length < 90 && !/^(все|всё|нет верн|нет прав|none|all of|no correct|there is no)/i.test(q.v[0][0]); })), seen = {}, a = A.filter(function (q) { var k = q.v[0][0].toLowerCase(); if (seen[k]) return false; return (seen[k] = 1); }).slice(0, 5); if (a.length < 4) return U.toast('Для пар мало коротких вопросов'); var d = dlg('Пары: ' + C.name[s], 'g-pairs'), m = d.querySelector('.mg1'), L = C.shuf(a), Z = C.shuf(a), sel = null, side = '', left = a.length, er = 0, t0 = performance.now(), bad = {};
    m.innerHTML = '<p class="mut">Нажми вопрос, потом его ответ.</p><div class="gp"><div>' + L.map(function (q) { return '<button class="pl" data-l="' + q.id + '"><span>' + qt(s, q) + '</span></button>'; }).join('') + '</div><div>' + Z.map(function (q) { return '<button class="pl" data-r="' + q.id + '"><span>' + at(s, q.v[0]) + '</span></button>'; }).join('') + '</div></div>';
    function tap(b, sd) { if (b.disabled) return; if (!sel || side === sd) { if (sel) sel.classList.remove('sel'); sel = b; side = sd; b.classList.add('sel'); X.snd.pick(); return; } var x = sel, i1 = x.getAttribute('data-' + side), i2 = b.getAttribute('data-' + sd), lq = side === 'l' ? i1 : i2; x.classList.remove('sel'); sel = null; if (i1 === i2) { x.classList.add('ok'); b.classList.add('ok'); x.disabled = b.disabled = true; left--; X.snd.ok(a.length - left); N.ev('ans', 1, s); if (!bad[lq] && !st.c[lq]) C.rate(s, lq, 1); if (!left) { var sec = Math.round((performance.now() - t0) / 1000) + er * 3; money(Math.max(1, 6 - er)); setTimeout(function () { over(d, s, 'pairs', sec, sec + ' сек' + (er ? ', ошибок ' + er + ' (+3 сек за каждую)' : ', без ошибок'), 1); }, 500); } } else { er++; bad[lq] = 1; X.snd.bad(); [x, b].forEach(function (y) { y.classList.add('no'); setTimeout(function () { y.classList.remove('no'); }, 500); }); } }
    U.on('[data-l]', function (b) { tap(b, 'l'); }, m); U.on('[data-r]', function (b) { tap(b, 'r'); }, m);
  };
})();
