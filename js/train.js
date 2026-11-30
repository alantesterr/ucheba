/* Тренажёры: числа (архитектура), порядок шагов и защита (ИО), кто это (философия), слова (C++) */
(function () {
  var T = window.T = {}, $ = U.$, $$ = U.$$, on = U.on, esc = U.esc, st = C.st;
  st.tr = st.tr || {}; st.def = st.def || {};
  var rnd = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
  var bin = function (n, w) { var s = n.toString(2); while (s.length < w) s = '0' + s; return s; };
  var grp = function (s) { return s.replace(/(.{4})(?=.)/g, '$1 '); };
  function divs(n, b) { var L = [], x = n; while (x > 0) { L.push(x + ' : ' + b + ' = ' + Math.floor(x / b) + ', остаток ' + (x % b).toString(16).toUpperCase()); x = Math.floor(x / b); } return L.join('\n') + '\nОстатки читаем снизу вверх.'; }
  var GEN = [
    ['Десятичное → двоичное', function () { var n = rnd(9, 255); return ['Переведи ' + n + ' в двоичную', n.toString(2), divs(n, 2), 'bin']; }],
    ['Двоичное → десятичное', function () { var n = rnd(9, 255), b = n.toString(2); return ['Переведи ' + b + '₂ в десятичную', '' + n, b.split('').map(function (c, i) { return c === '1' ? Math.pow(2, b.length - 1 - i) : 0; }).filter(Boolean).join(' + ') + ' = ' + n]; }],
    ['Десятичное → HEX', function () { var n = rnd(17, 255); return ['Переведи ' + n + ' в шестнадцатеричную', n.toString(16).toUpperCase(), divs(n, 16), 'hex']; }],
    ['HEX → двоичное', function () { var n = rnd(17, 255), h = n.toString(16).toUpperCase(); return ['Переведи ' + h + '₁₆ в двоичную', n.toString(2), h.split('').map(function (c) { return c + ' = ' + bin(parseInt(c, 16), 4); }).join('\n') + '\nКаждая цифра — 4 бита.', 'bin']; }],
    ['Дополнительный код', function () { var n = rnd(1, 127), b = bin(n, 8), inv = b.replace(/./g, function (c) { return c === '1' ? '0' : '1'; }); return ['Дополнительный код числа −' + n + ' (8 бит)', bin(256 - n, 8), '1) ' + n + ' = ' + grp(b) + '\n2) инверсия: ' + grp(inv) + '\n3) +1: ' + grp(bin(256 - n, 8)), 'bin8']; }],
    ['Знаковое ↔ беззнаковое', function () { var n = rnd(128, 255); return ['Какое знаковое число имеет тот же байт, что и беззнаковое ' + n + '?', '' + (n - 256), 'Больше 127, значит число отрицательное: ' + n + ' − 256 = ' + (n - 256)]; }],
    ['Сложение в двоичной', function () { var a = rnd(5, 120), b = rnd(5, 120); return ['Сложи ' + a.toString(2) + ' + ' + b.toString(2), (a + b).toString(2), 'Проверка: ' + a + ' + ' + b + ' = ' + (a + b) + ' = ' + (a + b).toString(2) + '₂', 'bin']; }],
    ['Код Хэмминга: ошибка', function () {
      var d = bin(rnd(0, 15), 4).split('').map(Number), w = [0, 0, 0, d[0], 0, d[1], d[2], d[3]]; w[1] = w[3] ^ w[5] ^ w[7]; w[2] = w[3] ^ w[6] ^ w[7]; w[4] = w[5] ^ w[6] ^ w[7];
      var e = rnd(1, 7); w[e] ^= 1; var one = []; for (var i = 1; i < 8; i++) if (w[i]) one.push(i);
      return ['Код Хэмминга ' + w.slice(1).join('') + '. В каком бите ошибка?', '' + e, 'Номера единиц: ' + (one.join(', ') || 'нет') + '\nИсключающее ИЛИ этих номеров: ' + one.map(function (x) { return bin(x, 3); }).join(' ⊕ ') + ' = ' + bin(e, 3) + ' = ' + e];
    }],
    ['Порядок IEEE 754', function () { var e = rnd(0, 12), m = 1 + rnd(0, 3) / 4, v = m * Math.pow(2, e), sg = rnd(0, 1); return ['Смещённый порядок числа ' + (sg ? '−' : '') + v + ' в формате single', '' + (127 + e), v + ' = ' + m + ' · 2^' + e + '\nПорядок ' + e + ' + смещение 127 = ' + (127 + e) + '\nЗнак на порядок не влияет.']; }],
    ['Линии адреса → память', function () { var n = rnd(10, 32), u = n < 20 ? ['КБ', 10] : n < 30 ? ['МБ', 20] : ['ГБ', 30]; return ['Сколько ' + u[0] + ' адресует процессор с ' + n + ' линиями адреса?', '' + Math.pow(2, n - u[1]), '2^' + n + ' байт = 2^' + (n - u[1]) + ' ' + u[0] + ' = ' + Math.pow(2, n - u[1]) + ' ' + u[0]]; }],
    ['AMAT', function () { var h = rnd(1, 4), m = rnd(1, 10), p = rnd(2, 12) * 10; return ['AMAT: попадание ' + h + ' нс, промахов ' + m + '%, штраф ' + p + ' нс', '' + (h + m * p / 100), 'AMAT = попадание + доля промахов × штраф\n' + h + ' + ' + m / 100 + ' × ' + p + ' = ' + (h + m * p / 100) + ' нс']; }],
    ['Логический элемент', function () { var g = [['И', function (a, b) { return a & b; }], ['ИЛИ', function (a, b) { return a | b; }], ['И-НЕ', function (a, b) { return 1 - (a & b); }], ['ИЛИ-НЕ', function (a, b) { return 1 - (a | b); }], ['Искл. ИЛИ', function (a, b) { return a ^ b; }]][rnd(0, 4)], a = rnd(0, 1), b = rnd(0, 1); return [g[0] + ': A = ' + a + ', B = ' + b + '. Выход?', '' + g[1](a, b), 'Таблица ' + g[0] + ' для 00, 01, 10, 11: ' + [0, 1, 2, 3].map(function (x) { return g[1](x >> 1, x & 1); }).join(', ')]; }]
  ];
  T.gen = GEN;
  T.same = function (val, ans, kind) {
    var v = String(val).trim().replace(/\s/g, '').replace(',', '.').replace(/[−–]/g, '-').toUpperCase().replace(/А/g, 'A').replace(/В/g, 'B').replace(/С/g, 'C').replace(/Е/g, 'E');
    if (kind === 'bin8') return v === ans; if (kind === 'bin') return /^[01]+$/.test(v) && v.replace(/^0+(?=.)/, '') === ans;
    if (kind === 'hex') return v.replace(/^0X/, '').replace(/H$/, '').replace(/^0+(?=.)/, '') === ans; return v !== '' && Number(v) === Number(ans);
  };
  function count(k, ok) { var x = st.tr[k] || (st.tr[k] = { n: 0, ok: 0 }); x.n++; if (ok) x.ok++; var d = C.today(); d.n++; if (ok) d.ok++; C.save(); }
  T.nums = function (A, kind) {
    var i = kind == null ? rnd(0, GEN.length - 1) : +kind, g = GEN[i], q = g[1](), done = false;
    A.draw(A.top('Тренажёр чисел', '#/s/arch') + '<label><span>Что тренируем</span><select id="k"><option value="">всё вперемешку</option>' + GEN.map(function (x, j) { var s = st.tr['n' + j]; return '<option value="' + j + '"' + (kind != null && i === j ? ' selected' : '') + '>' + esc(x[0]) + (s ? ' (' + s.ok + ' из ' + s.n + ')' : '') + '</option>'; }).join('') + '</select></label><section class="card"><p class="mut">' + esc(g[0]) + '</p><div class="qt">' + esc(q[0]) + '</div><input type="text" id="v" autocomplete="off" autocapitalize="off" aria-label="Ответ" placeholder="Ответ"><div id="r"></div></section><div class="foot"><button class="btn" id="sh">Покажи решение</button><button class="btn p" id="ok">Проверить</button></div>');
    var next = function () { T.nums(A, kind); }, sol = function (t, c) { $('#r').innerHTML = '<div class="fb"><div class="res ' + c + '" role="status">' + t + '</div><pre style="white-space:pre-wrap">' + esc(q[2]) + '</pre></div>'; $('#sh').hidden = true; $('#ok').textContent = 'Дальше'; done = true; };
    $('#k').onchange = function () { T.nums(A, this.value === '' ? null : +this.value); };
    $('#sh').onclick = function () { count('n' + i, false); sol('Ответ: ' + esc(q[1]), 'no'); $('#ok').focus(); };
    var tries = 0, chk = function () {
      if (done) return next(); if (!$('#v').value.trim()) return;
      if (T.same($('#v').value, q[1], q[3])) { if (!tries) count('n' + i, true); sol('Верно', 'ok'); $('#ok').focus(); }
      else { if (!tries++) count('n' + i, false); $('#r').innerHTML = '<div class="res no" style="margin-top:8px">Пока нет. Попробуй ещё раз.</div>'; $('#v').select(); }
    };
    $('#ok').onclick = chk; $('#v').onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); chk(); } };
    $('#v').focus({ preventScroll: true });
  };
  /* ---------- порядок шагов алгоритма ---------- */
  T.stepsOf = function (t) { var s = (t.secs || []).filter(function (x) { return x.t === 'По шагам'; })[0]; return s ? s.md.split('\n').filter(function (l) { return /^\d+\. /.test(l); }).map(function (l) { return l.replace(/^\d+\. /, ''); }) : []; };
  T.order = function (A, n) {
    var L = C.S.io.topics.filter(function (t) { return T.stepsOf(t).length > 2; });
    var t = n ? L.filter(function (x) { return x.n === n; })[0] : L.slice().sort(function (a, b) { return ((st.tr['o' + a.n] || {}).ok || 0) - ((st.tr['o' + b.n] || {}).ok || 0); })[0];
    var S = T.stepsOf(t), pos = 0, bad = 0, sh = C.shuf(S.map(function (_, i) { return i; }));
    A.draw(A.top('Собери алгоритм', '#/s/io') + '<h1>' + esc(t.t) + '</h1><p class="mut">Нажимай шаги по порядку: что делаем первым?</p><ol id="dn" class="lec"></ol><div id="ch">' + sh.map(function (i) { return '<button class="ans" data-i="' + i + '"><span>' + esc(S[i]) + '</span></button>'; }).join('') + '</div><div id="r"></div>');
    on('[data-i]', function (b) {
      if (S[+b.getAttribute('data-i')] !== S[pos]) { bad++; b.classList.add('no'); setTimeout(function () { b.classList.remove('no'); }, 500); return; }
      $('#dn').insertAdjacentHTML('beforeend', '<li>' + esc(S[pos]) + '</li>'); pos++; b.remove();
      if (pos < S.length) return; count('o' + t.n, bad === 0); if (bad) { C.save(); }
      $('#r').innerHTML = '<div class="res ' + (bad ? '' : 'ok') + '">' + (bad ? 'Собрал. Ошибок: ' + bad + '. Попробуй ещё раз без ошибок.' : 'Без ошибок!') + '</div><div class="foot"><button class="btn" id="ag">Ещё раз</button><button class="btn p" id="nx">Следующий</button></div>';
      $('#ag').onclick = function () { T.order(A, t.n); }; $('#nx').onclick = function () { var i = L.indexOf(t); T.order(A, L[(i + 1) % L.length].n); };
    });
  };
  /* ---------- выбор из четырёх: кто это / слова ---------- */
  function quiz(A, title, back, pool, key, ru) {
    var it = pool[0], seen = st.tr, best = pool.slice().sort(function (a, b) { var x = seen[key + a.k], y = seen[key + b.k]; return (x ? x.ok - (x.n - x.ok) : -0.5) - (y ? y.ok - (y.n - y.ok) : -0.5) || Math.random() - 0.5; }); it = best[rnd(0, Math.min(5, best.length - 1))];
    var opts = C.shuf([it].concat(C.shuf(pool.filter(function (x) { return x.k !== it.k && x.a !== it.a; })).slice(0, 3))), known = pool.filter(function (x) { var s = seen[key + x.k]; return s && s.ok; }).length;
    A.draw(A.top(title, back) + '<div class="bar"><i style="width:' + known / pool.length * 100 + '%"></i></div><p class="sm mut">узнал ' + known + ' из ' + pool.length + '</p><div class="qt">' + (ru ? esc(it.q) : U.inl(it.q)) + '</div>' + opts.map(function (o, i) { return '<button class="ans" data-k="' + i + '"><span class="k">' + (i + 1) + '</span><span>' + esc(o.a) + '</span></button>'; }).join('') + '<div id="r"></div>');
    var fin = false; A.keys(function (e) { if (!fin && /^[1-4]$/.test(e.key)) { e.preventDefault(); $$('.ans')[+e.key - 1].click(); } });
    on('.ans', function (b) {
      if (fin) return; fin = true; var o = opts[+b.getAttribute('data-k')], ok = o === it; count(key + it.k, ok);
      $$('.ans').forEach(function (x, i) { x.disabled = true; if (opts[i] === it) x.classList.add('ok'); else if (x === b) x.classList.add('no'); });
      $('#r').innerHTML = '<div class="res ' + (ok ? 'ok' : 'no') + '" role="status">' + (ok ? 'Верно' : 'Верно: ' + esc(it.a)) + '</div>' + (it.full ? '<div class="card lec">' + U.inl(it.full) + '</div>' : '') + '<div class="foot"><button class="btn p" id="nx">Дальше</button></div>';
      $('#nx').onclick = function () { quiz(A, title, back, pool, key, ru); }; $('#nx').focus({ preventScroll: true });
    });
  }
  var people = null;
  T.people = function () {
    if (people) return people; var seen = {}; people = [];
    C.S.phil.topics.forEach(function (t) { t.secs.forEach(function (s) { (s.md.match(/^! Личность: \*\*.+$/gm) || []).forEach(function (l) {
      var m = l.match(/^! Личность: \*\*(.+?)\*\*(.+)$/); if (!m) return; var nm = m[1].replace(/\s*\(.*/, '').trim(); if (seen[nm] || nm.length > 40 || m[2].length < 40 || !/[А-ЯЁ]/.test(nm)) return; seen[nm] = 1;
      var q = m[2].replace(/\. \*\*[А-ЯЁ][а-яё]+[\s\S]*$/, '.').replace(/^[\s:]*[—–-]?\s*/, ''); nm.split(/[\s-]+/).forEach(function (w) { if (w.length > 3) q = q.replace(new RegExp(w.slice(0, Math.max(4, w.length - 2)) + '[а-яё]*', 'gi'), '…'); });
      people.push({ k: nm, a: nm, q: q, full: m[1] + m[2] });
    }); }); });
    return people;
  };
  T.who = function (A) { quiz(A, 'Кто это?', '#/s/phil', T.people(), 'w'); };
  T.words = function (A) { quiz(A, 'Слова экзамена', '#/s/cpp', C.S.cpp.words.map(function (w) { return { k: w[0], q: w[0], a: w[1] }; }), 'v', 1); };
  T.known = function (key, keys) { return keys.filter(function (k) { var s = st.tr[key + k]; return s && s.ok; }).length; };
  /* ---------- защита метода ---------- */
  var DEF = [['m', 'Какой метод защищаю'], ['w', 'Какую задачу он решает и зачем (одно предложение)'], ['s', 'Шаги метода'], ['e', 'Мой пример с числами'], ['c', 'Сравнение с методом из программы: чем лучше, чем хуже'], ['q', 'Вопросы, которые может задать преподаватель, и мои ответы']];
  T.defence = function (A) {
    var n = DEF.filter(function (d) { return (st.def[d[0]] || '').trim(); }).length;
    A.draw(A.top('Защита метода', '#/s/io') + '<div class="bar"><i style="width:' + n / DEF.length * 100 + '%"></i></div><p class="mut sm">Заполняй постепенно, всё сохраняется само.</p>' + DEF.map(function (d) { return '<label><span>' + d[1] + '</span><textarea data-d="' + d[0] + '"' + (d[0] === 'm' || d[0] === 'w' ? ' style="min-height:60px"' : '') + '>' + esc(st.def[d[0]] || '') + '</textarea></label>'; }).join('') + '<div class="foot"><button class="btn" id="tm">Репетиция 5 минут</button><button class="btn p" id="cp">ИИ спросит как препод</button></div>');
    $$('[data-d]').forEach(function (t) { t.oninput = function () { st.def[t.getAttribute('data-d')] = t.value; C.save(); }; });
    $('#tm').onclick = function () { var b = this, e = Date.now() + 3e5; b.disabled = true; var f = function () { if (!b.isConnected) return; var l = Math.ceil((e - Date.now()) / 1000); if (l <= 0) { b.textContent = 'Время! Ещё раз'; b.disabled = false; return; } b.textContent = Math.floor(l / 60) + ':' + ('0' + l % 60).slice(-2) + ' — рассказывай'; setTimeout(f, 250); }; f(); };
    $('#cp').onclick = function () { U.ask('io', null, { open: { q: 'Защита метода на экзамене', a: 'Метод, задача, шаги, пример, сравнение, ответы на вопросы' }, val: DEF.map(function (d) { return d[1] + ': ' + (st.def[d[0]] || '—'); }).join('\n'), text: 'Будь преподавателем на защите. Задавай по одному вопросу, жди ответ, потом оцени. Сначала скажи, чего не хватает.' }); };
  };
})();
