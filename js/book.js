/* Книга: лекция четырьмя способами — суть, по шагам, вспомнить, целиком */
(function () {
  var st = C.st, esc = U.esc, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, M = [['sut', 'Суть', 'главное за минуту'], ['step', 'По шагам', 'одна мысль за раз'], ['cloze', 'Вспомнить', 'слова спрятаны'], ['all', 'Целиком', 'весь текст']], qc = {};
  function bk() { return (st.bk = st.bk || { m: 'step', fs: 0, pos: {}, read: {} }); }
  function secs(t) { return (t.secs || []).map(function (x, i) { return { i: i, t: x.t, md: x.md }; }).filter(function (x) { return !/^(Цель и план|СРС|Задания СРО)/.test(x.t) && x.md.length > 40; }); }
  function mins(n) { return Math.max(1, Math.round(n / 1000)); }
  function sut(md) { var B = LES.blocks(md), k = B.filter(function (b) { return /^!\s*(Коротко|Запомни|Ловушка)/.test(b); }), r = k.length ? k : B.filter(function (b) { return /\*\*/.test(b) && !/^\s*(\||```)/.test(b); }).slice(0, 4); return (r.length ? r : B.slice(0, 2)).join('\n\n'); }
  /* шаги: примерно по 350 знаков, заголовок начинает новый шаг, код и таблица вместе со строкой перед ними */
  function chunks(md) { var r = [], c = '', n = 0; LES.blocks(md).forEach(function (b) { var big = /^\s*(```|\|)/.test(b); if (c && (/^#/.test(b) || (n + b.length > 380 && !(big && n < 160)))) { r.push(c); c = ''; n = 0; } c += (c ? '\n' : '') + b; n += /^#/.test(b) ? 0 : b.length; }); if (c) r.push(c); return r; }
  function quiz(s, t, i) { var k = s + t.n; if (!qc[k] || qc[k].by !== C.S[s].by) { var m = {}; C.S[s].q.forEach(function (q) { if (q.t !== t.n) return; var sc = C.src(s, q); if (sc && sc.t === t) (m[Math.max(0, sc.i)] = m[Math.max(0, sc.i)] || []).push(q); }); qc[k] = { by: C.S[s].by, m: m }; } var a = (qc[k].m[i] || []).filter(function (q) { return !q.img && q.q.length < 420; }); return a.filter(function (q) { return !st.c[q.id]; })[0] || a.filter(function (q) { return st.c[q.id].err; })[0] || a[0] || null; }
  G.book = function (s, n, i, o) {
    o = o || {}; var B = bk(), T = C.S[s].topics.filter(function (t) { return secs(t).length; }); if (!T.length) return U.toast('Лекций пока нет'); var p = B.pos[s]; if (n == null && p) { n = p[0]; i = p[1]; }
    var t = T.filter(function (x) { return x.n === n; })[0] || T[0], L, j, k = 0, ph = '', q = null, ord = [], mark = o.mark || '', mode = o.mark ? 'step' : B.m, d = U.dlg('', '<div class="bkw"><aside class="bkc"><select aria-label="Тема"></select><div class="bkl"></div></aside><section class="bkp"><div class="bkt"><div class="seg" role="group" aria-label="Как читать"></div><button class="ib" data-fs="-1" aria-label="Мельче">A−</button><button class="ib" data-fs="1" aria-label="Крупнее">A+</button></div><div class="bar"><i></i></div><div class="pg" tabindex="-1"></div><div class="bkn"><button class="btn" data-prev>← Назад</button><span class="mut"></span><button class="btn p" data-next></button></div></section></div>');
    d.classList.add('book'); var $ = function (x) { return d.querySelector(x); }, pg = $('.pg');
    var shut = function () { if (d._off) return; d._off = 1; C.save(); if (d.open) d.close(); d.remove(); if (o.close) o.close(); }; d.addEventListener('close', shut); $('[data-x]').onclick = shut;
    $('select').innerHTML = T.map(function (x) { return '<option value="' + x.n + '">' + x.n + '. ' + esc(x.t.slice(0, 62)) + '</option>'; }).join('');
    $('select').onchange = function () { open(+this.value, -1); }; $('[data-prev]').onclick = back; $('[data-next]').onclick = next;
    U.on('[data-fs]', function (b) { B.fs = Math.max(-2, Math.min(5, (B.fs || 0) + +b.getAttribute('data-fs'))); size(); C.save(); }, d);
    function size() { pg.style.fontSize = 'calc(' + (1 + (B.fs || 0) * .09) + '*max(20px,2.75vh))'; }
    function open(nn, ii) { t = T.filter(function (x) { return x.n === nn; })[0]; L = secs(t); j = Math.max(0, L.map(function (x) { return x.i; }).indexOf(ii)); $('select').value = nn; start(); }
    function start() { k = 0; ph = ''; q = mode === 'step' && !mark ? quiz(s, t, L[j].i) : null; if (mark) { var c = chunks(L[j].md), at = c.map(function (x) { return x.indexOf(mark) >= 0; }).indexOf(true); k = Math.max(0, at); } B.pos[s] = [t.n, L[j].i]; C.save(); draw(); }
    function list() { var tot = L.reduce(function (a, x) { return a + x.md.length; }, 0); $('.bkl').innerHTML = L.map(function (x, z) { return '<button data-z="' + z + '"' + (z === j ? ' aria-current="true"' : '') + '><i>' + (B.read[s + t.n + '-' + x.i] ? '✓' : '') + '</i><span>' + esc(x.t) + '</span></button>'; }).join('') + '<p class="mut sm">вся тема ≈ ' + mins(tot) + ' мин</p>'; U.on('[data-z]', function (b) { j = +b.getAttribute('data-z'); mark = ''; start(); }, d); var a = $('.bkl [aria-current]'); if (a) a.scrollIntoView({ block: 'nearest' }); }
    function seg() { $('.seg').innerHTML = M.map(function (m, z) { return '<button data-m="' + m[0] + '" aria-pressed="' + (m[0] === mode) + '"><kbd>' + (z + 1) + '</kbd> ' + m[1] + '<span>' + m[2] + '</span></button>'; }).join(''); U.on('[data-m]', function (b) { set(b.getAttribute('data-m')); }, d); }
    function set(m) { mode = B.m = m; mark = ''; start(); }
    function hlm(h, c) { return mark && c.indexOf(mark) >= 0 ? U.md(c.slice(0, c.indexOf(mark))) + '<div class="hl">' + U.md(mark) + '</div>' + U.md(c.slice(c.indexOf(mark) + mark.length)) : h; }
    function draw() {
      var x = L[j], h = '<h2>' + esc(x.t) + '</h2>', C2 = chunks(x.md), nx = 'Дальше', info = ''; seg(); list(); size();
      if (ph === 'quiz') { if (!ord.length) ord = C.shuf(q.v.map(function (_, z) { return z; })); h = '<p class="bq">Теперь ответь</p><div class="qz">' + U.txt(q.q) + '</div><div class="qo">' + ord.map(function (v, z) { var c = q.v[v]; return '<button class="pl' + (q._a == null ? '' : v === 0 ? ' ok' : v === q._a ? ' no' : ' off') + '" data-q="' + v + '"' + (q._a == null ? '' : ' disabled') + '><i>' + 'АБВГДЕЖЗ'[z] + '</i><span>' + U.txt(c[0]) + '</span></button>'; }).join('') + '</div>' + (q._a == null ? '' : '<p class="bqr">' + (q._a === 0 ? 'Верно, понял.' : 'Пока нет. Вернись на шаг и найди это место.') + '</p>'); info = 'проверка куска'; nx = q._a == null ? 'Пропустить' : 'Дальше'; }
      else if (mode === 'sut') { h += U.md(sut(x.md)); info = 'кусок ' + (j + 1) + ' из ' + L.length; }
      else if (mode === 'all') { h += U.md(x.md); info = mins(x.md.length) + ' мин'; }
      else if (mode === 'cloze') { h += U.md(x.md); nx = 'Открыть слово'; }
      else { if (q) h += '<p class="bq">Читай и ищи ответ: <b>' + U.inl(q.q.replace(/```\w*/g, ' ').slice(0, 170)) + '</b></p>'; h += C2.slice(0, k + 1).map(function (c, z) { return '<div class="ch' + (z === k ? ' cur' : '') + '">' + hlm(U.md(c), c) + '</div>'; }).join(''); info = 'шаг ' + (k + 1) + ' из ' + C2.length; if (k === C2.length - 1 && q) nx = 'Проверить себя'; }
      pg.className = 'pg lec m-' + mode; pg.innerHTML = h; pg.scrollTop = 0;
      if (mode === 'cloze' && !ph) { [].forEach.call(pg.querySelectorAll('b'), function (b) { if (b.textContent.length < 2 || b.closest('h2')) return; var z = document.createElement('button'); z.className = 'cz'; z.textContent = b.textContent; z.setAttribute('aria-label', 'Скрытое слово'); z.onclick = function () { z.classList.add('on'); cl(); }; b.replaceWith(z); }); cl(); if (!pg.querySelector('.cz')) { info = 'здесь нечего прятать, просто прочитай'; nx = 'Дальше'; } }
      if (mode === 'step' && !ph) { var now = pg.querySelector('.cur'); if (now && k) pg.scrollTo({ top: Math.max(0, now.offsetTop - pg.clientHeight * .3), behavior: calm ? 'auto' : 'smooth' }); }
      U.on('[data-q]', function (b) { answer(+b.getAttribute('data-q')); }, pg);
      var f = mode === 'step' && !ph ? (k + 1) / C2.length : ph ? 1 : 0; $('.bar i').style.width = (j + f) / L.length * 100 + '%'; if (info) $('.bkn span').textContent = info; $('[data-next]').innerHTML = nx + ' <kbd>Enter</kbd>'; $('[data-prev]').disabled = !j && !k && !ph && t === T[0];
    }
    function cl() { var a = pg.querySelectorAll('.cz'), o1 = pg.querySelectorAll('.cz.on').length; $('.bkn span').textContent = 'вспомнил ' + o1 + ' из ' + a.length; $('[data-next]').innerHTML = (o1 < a.length ? 'Открыть слово' : 'Дальше') + ' <kbd>Enter</kbd>'; }
    function answer(v) { if (q._a != null) return; q._a = v; if (!st.c[q.id]) C.rate(s, q.id, 1); draw(); }
    function next() {
      if (mode === 'cloze') { var z = pg.querySelector('.cz:not(.on)'); if (z) { z.classList.add('on'); z.scrollIntoView({ block: 'nearest' }); return cl(); } }
      if (mode === 'step' && !ph) { if (k < chunks(L[j].md).length - 1) { k++; return draw(); } if (q) { ph = 'quiz'; ord = []; delete q._a; return draw(); } }
      if (q) delete q._a; if (!B.read[s + t.n + '-' + L[j].i]) { FUN.ev('read', 1); FUN.money(1); } B.read[s + t.n + '-' + L[j].i] = 1; mark = ''; if (j < L.length - 1) { j++; return start(); }
      C.save(); var m = T.indexOf(t); fin(T[m + 1]);
    }
    function fin(nt) { list(); pg.className = 'pg lec'; pg.innerHTML = '<div class="fin"><h2>Тема прочитана</h2><p>Закрой глаза и назови вслух три главные мысли. Потом проверь себя вопросами.</p><button class="btn p contb" data-go1>Вопросы по теме</button>' + (nt ? '<button class="btn contb" data-go2>Следующая: ' + nt.n + '. ' + esc(nt.t.slice(0, 50)) + '</button>' : '') + '</div>'; $('.bar i').style.width = '100%'; $('.bkn span').textContent = ''; var a = C.S[s].q.filter(function (x) { return x.t === t.n; }), b = C.S[s].open.filter(function (x) { return x.t === t.n; }); if (!a.length && !b.length) $('[data-go1]').remove(); else $('[data-go1]').onclick = function () { o.close = null; shut(); R.start({ s: s, qs: C.pick(C.shuf(a.length ? a : b), 10), open: !a.length, label: 'Тема ' + t.n, back: '#/f/' + s, prep: LES.prep(s) }); }; if (nt) $('[data-go2]').onclick = function () { open(nt.n, -1); }; }
    function back() { if (ph) { ph = ''; return draw(); } if (mode === 'step' && k) { k--; return draw(); } if (j) { j--; mark = ''; start(); if (mode === 'step') { k = chunks(L[j].md).length - 1; draw(); } return; } var m = T.indexOf(t); if (m > 0) open(T[m - 1].n, -1); }
    d.addEventListener('keydown', function (e) {
      if (/SELECT|INPUT|TEXTAREA/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'Escape') { e.preventDefault(); return shut(); }
      if (e.key === 'Enter' || (e.key === ' ' && e.target.tagName !== 'BUTTON') || e.key === 'ArrowRight') { if (e.key === 'Enter' && e.target.tagName === 'BUTTON' && !e.target.matches('[data-next],[data-x],[data-z],[data-m],[data-prev],[data-q]')) return; if (e.key === 'Enter' && e.target.matches('[data-x],[data-prev]')) return; e.preventDefault(); if (!pg.querySelector('.fin')) next(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); back(); } else if (/^[1-9]$/.test(e.key)) { if (ph === 'quiz' && q._a == null) { if (ord[+e.key - 1] != null) answer(ord[+e.key - 1]); } else if (M[+e.key - 1]) set(M[+e.key - 1][0]); e.preventDefault(); }
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); pg.scrollTop += e.key === 'ArrowDown' ? 90 : -90; } else if (e.key === '+' || e.key === '=' || e.key === '-') { B.fs = Math.max(-2, Math.min(5, (B.fs || 0) + (e.key === '-' ? -1 : 1))); size(); }
    });
    open(t.n, i == null ? -1 : i); $('[data-next]').focus();
  };
})();
