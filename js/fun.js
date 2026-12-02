/* Интерес: монеты, золотые книги, задания дня, лавка, мини-игры, прогноз экзамена */
(function () {
  var N = window.FUN = {}, st = C.st, esc = U.esc, plural = U.plural, X = G.x;
  st.coin = st.coin || 0; st.rec = st.rec || {}; st.own2 = st.own2 || {};
  /* монет больше нет */
  function money() {}
  N.money = money;
  N.coins = function () { return ''; };
  /* прогноз: что знаешь + шанс угадать остальное */
  N.fore = function (s) { var a = F.all(s, 'test'), v = 0; a.forEach(function (q) { var k = st.c[q.id]; v += k && !k.err && k.b >= 2 ? (k.b >= 3 ? .97 : .88) : k ? .4 : 1 / (q.v ? q.v.length : 5); }); return a.length ? Math.round(v / a.length * 100) : 0; };
  N.ev = function () {};
  N.board = function () {
    var P = C.plan().b.filter(function (b) { return b.t === 'rand'; }), d = X.board('План', '<p><b>' + F.todayText() + '</b></p><h3>Сегодня</h3><div class="opts">' + P.map(function (b) { return X.opt(b.s, C.name[b.s], Math.min(b.n, C.today().s[b.s] || 0) + ' из ' + b.n + ', прогноз ' + N.fore(b.s) + '%'); }).join('') + X.opt('plan', 'Весь план', 'этапы и даты') + '</div><h3>Огоньки</h3><div class="lts">' + C.main.map(function (s) { var n = F.lights(s); return '<p><span>' + C.name[s] + '</span><i class="' + s + '">' + '●'.repeat(n) + '<u>' + '○'.repeat(10 - n) + '</u></i><small>' + G.stage(n) + (n < 10 ? ' · до роста ' + plural(F.toLight(s), 'книга', 'книги', 'книг') : ' · вырос полностью') + '</small></p>'; }).join('') + '</div><p class="mut sm">У каждого предмета свой огонёк. Каждые 10% выученной базы он растёт: Искра → Уголёк → Светлячок → Огонёк → Пламя → Факел → Костёр → Звёздочка → Комета → Солнышко → Звезда знаний. Много ошибок — может ослабеть. Нажми на огонёк в игре, чтобы узнать его стадию.</p>');
    X.pick(d, function (k) { if (k === 'plan') R.go('#/plan'); else R.go('#/f/' + k); });
  };
  /* ---------- в уроке ---------- */
  N.gild = function () {};
  N.answer = function () {};
  N.praise = ['Красиво.', 'Пять подряд, так держать.', 'Ты в ударе.', 'Книги сами летят на полку.', 'На экзамене будет так же.'];
  N.rest = function () { var n = C.today().n; return n && n % 45 < 15 && n >= 45 ? ' Ты ответил сегодня ' + n + ' раз. Встань, попей воды, посмотри в окно пару минут.' : ''; };
  /* ---------- лавка ---------- */
  var SH = [['c0', 'Бирюзовый плащ', 0, 0], ['c1', 'Синий плащ', 40, 45], ['c2', 'Фиолетовый плащ', 40, 100], ['c3', 'Красный плащ', 60, 185], ['c4', 'Золотой плащ', 90, 235]];
  function it(k) { return SH.filter(function (x) { return x[0] === k; })[0]; }
  N.hue = function () { var x = it(st.cloak); return x ? x[3] : 0; };
  /* перекрасить только плащ: бирюзовые точки героя */
  var base = null;
  N.paint = function () { if (C.st.me) return;
    var H = window.DA.hero, h = N.hue(); if (!H) return; if (!base) { base = {}; Object.keys(H).forEach(function (k) { base[k] = H[k].slice(); }); }
    Object.keys(base).forEach(function (k) { H[k] = base[k].map(function (cv) {
      if (!h) return cv; var n = document.createElement('canvas'), c, d, i; n.width = cv.width; n.height = cv.height; c = n.getContext('2d'); c.drawImage(cv, 0, 0); d = c.getImageData(0, 0, n.width, n.height);
      for (i = 0; i < d.data.length; i += 4) { var r = d.data[i], g = d.data[i + 1], b = d.data[i + 2], m = Math.max(r, g, b); if (d.data[i + 3] && g >= r + 20 && b >= r + 15 && m - r > m * .3) { var t = [r, g, b], col = h === 45 ? [.25, .5, 1] : h === 100 ? [.62, .35, 1] : h === 185 ? [1, .28, .28] : [1, .78, .25]; for (var z = 0; z < 3; z++) t[z] = Math.min(255, m * 1.15 * col[z]); d.data[i] = t[0]; d.data[i + 1] = t[1]; d.data[i + 2] = t[2]; } }
      c.putImageData(d, 0, 0); return n;
    }); });
  };
  N.shop = function () {
    var d = X.board('Плащ', '<div class="opts">' + SH.map(function (x) { return X.opt(x[0], x[1], x[0] === (st.cloak || 'c0') ? 'надет' : 'надеть'); }).join('') + '</div>');
    X.pick(d, function (k) { st.cloak = k; N.paint(); C.save(); N.shop(); });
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
    function tick() { if (!d.isConnected) return clearInterval(h); var l = Math.max(0, end - performance.now()), b = d.querySelector('.gb i'); if (b) { b.style.width = l / 600 + '%'; d.querySelector('.gt').textContent = Math.ceil(l / 1000); } if (!l) { clearInterval(h); lock = 1; over(d, s, 'blitz', sc, plural(sc, 'верный', 'верных', 'верных')); } }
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
