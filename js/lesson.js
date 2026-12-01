/* Урок с репетитором: кусочек лекции под вопрос, разведка, возврат ошибок */
(function () {
  var L = window.LES = {}, st = C.st, esc = U.esc, memo = {};
  function toks(t) { var u = {}; (String(t || '').toLowerCase().match(/[a-zа-яё_]{3,}|\d{2,}/g) || []).forEach(function (w) { u[w.slice(0, 6)] = 1; }); return Object.keys(u); }
  /* лекция по кусочкам: код и таблица целиком, остальное по строкам */
  function blocks(md) {
    var r = [], A = md.split('\n'), i = 0, b;
    while (i < A.length) {
      if (/^\s*```/.test(A[i])) { b = [A[i++]]; while (i < A.length && !/^\s*```/.test(A[i])) b.push(A[i++]); b.push(A[i++] || '```'); r.push(b.join('\n')); }
      else if (/^\s*\|/.test(A[i])) { b = []; while (i < A.length && /^\s*\|/.test(A[i])) b.push(A[i++]); while (b.length) r.push(b.splice(0, 14).join('\n')); }
      else { if (A[i].trim()) r.push(A[i]); i++; }
    }
    return r;
  }
  /* самое подходящее место лекции для вопроса: 2–4 абзаца вокруг лучшего */
  L.frag = function (s, q) {
    if (!q || /^sec-/.test(q.id)) return null; var k = s + q.id; if (k in memo) return memo[k];
    var sc = C.src(s, q); if (!sc || !sc.t.secs) return (memo[k] = null);
    var sec = sc.t.secs[Math.max(0, sc.i)], B = blocks(sec.md), T = B.map(toks), df = {}, w = {}, bi = 0, bs = 0;
    T.forEach(function (a) { a.forEach(function (x) { df[x] = (df[x] || 0) + 1; }); });
    toks([q.q, q.tr].join(' ')).forEach(function (x) { w[x] = 1; }); toks(q.v ? q.v[0].join(' ') : q.a).forEach(function (x) { w[x] = 1.6; });
    T.forEach(function (a, i) { var n = a.reduce(function (p, x) { return p + (w[x] || 0) / Math.sqrt(df[x]); }, 0) / Math.sqrt(6 + a.length); if (/^#/.test(B[i])) n *= .5; if (n > bs) { bs = n; bi = i; } });
    if (!bs || !B.length) return (memo[k] = null);
    if (/^#/.test(B[bi]) && B[bi + 1]) bi++;
    var a = bi, b = bi, len = B[bi].length;
    while (len < 300) { var up = a > 0 && !/^#/.test(B[a]) ? B[a - 1].length : 1e9, dn = b < B.length - 1 && !/^#/.test(B[b + 1]) ? B[b + 1].length : 1e9, m = Math.min(up, dn); if (m > 600) break; if (dn <= up) b++; else a--; len += m; }
    if (sec.md.length < 700) { a = 0; b = B.length - 1; }
    return (memo[k] = { title: sec.t, t: sc.t, pre: B.slice(a, bi).join('\n'), best: B[bi], post: B.slice(bi + 1, b + 1).join('\n') });
  };
  L.blocks = blocks;
  L.html = function (f) { return f ? '<div class="frag lec"><div class="ft">' + esc(f.title) + '</div>' + U.md(f.pre) + '<div class="hl">' + U.md(f.best) + '</div>' + U.md(f.post) + '</div>' : ''; };
  /* порядок урока: по ходу лекции, первый вопрос каждого куска — разведка */
  function pos(s, q) { var sc = C.src(s, q); return sc ? sc.t.n * 100 + Math.max(0, sc.i) : 1e5; }
  L.order = function (s, qs, seen) { qs = C.shuf(qs); return seen ? qs : qs.map(function (q) { return [pos(s, q), q]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; }); };
  L.prep = function (s) { return function (S) { var u = {}; S.les = 1; S.it.forEach(function (x) { var q = C.S[s].by[x.id], k = q && pos(s, q); if (q && !st.c[x.id] && !u[k]) { u[k] = 1; x.first = 1; } }); }; };
  L.reading = function (S, x, s, q) { return !!(S.les && x && x.first && x.a == null && !x.rdd && (s === 'io' || st.set.rf) && L.frag(s, q)); };
  L.again = function (S, x) { var at = S.i + 8 + (Math.random() * 5 | 0); if (!x.re && at < S.it.length && !(S.it[at - 1] || {}).re && !(S.it[at] || {}).re && Math.random() < .6) S.it.splice(at, 0, { id: x.id, ord: null, re: 1 }); };
  /* ответ в уроке; вернуть оценку */
  L.rate = function (S, x, s, k) {
    var c = st.c[x.id];
    if (k && x.first) { x.g = 1; C.rate(s, x.id, 1); L.again(S, x); }
    else if (k) { x.g = 0; C.rate(s, x.id, 0); L.again(S, x); }
    else if (x.re) { x.g = x.peek ? 1 : 2; if (x.peek) L.again(S, x); else if (c && !c.err && !c.ex && c.b < 2) { c.b = 2; c.due = C.midnight(1); } C.today().n++; C.save(); }
    else { x.g = x.peek ? 1 : 2; C.rate(s, x.id, x.g); if (x.peek) L.again(S, x); }
  };
  /* реплика репетитора */
  var OK = ['Верно.', 'Точно.', 'Есть!', 'Так и есть.', 'Отлично.'];
  L.say = function (S, x, s, q) {
    if (S.exam && !S.over) return 'Экзамен. Я молчу.'; if (!x) return '';
    if (L.reading(S, x, s, q)) return 'Прочитай кусочек. Сейчас спрошу по нему.';
    if (x.a == null && x.g == null) return !q.v ? 'Ответь своими словами, потом сверим.' : x.re ? 'Этот вопрос я вернул. Попробуй ещё раз.' : x.first && s !== 'io' && !st.set.rf ? 'Новый кусок. Угадай: ошибка не считается.' : x.hint ? 'Подсказка открыта.' : 'Вспоминай. Ответ был в кусочке или рядом.';
    if (!q.v) return 'Сравни со своим ответом и оцени честно.';
    if (x.a) return x.first ? 'Не страшно. Прочитай жёлтое, скоро спрошу ещё раз.' : 'Книга ушла на полку ошибок. Прочитай жёлтое, вопрос вернётся.';
    return x.re ? 'Вот теперь запомнил.' : OK[q.id.length * 7 % OK.length] + (x.first ? ' Посмотри, где это в лекции.' : x.g === 1 ? ' Но с подсказкой, спрошу ещё раз.' : ' Книга встала на полку.');
  };
  /* коты: живут в библиотеке за пройденные уроки */
  L.cats = [1, 4, 8, 14, 22, 32]; L.catN = ['Рыжий', 'Чёрный', 'Сиамский', 'Сфинкс', 'Пушистый', 'Полосатый'];
  L.own = function () { var n = st.lessons || 0; return L.cats.filter(function (x) { return n >= x; }).length; };
  L.end = function (S) {
    if (S.les && !S.cnt) { S.cnt = 1; var was = L.own(); st.lessons = (st.lessons || 0) + 1; S.cat = L.own() > was ? L.own() : 0; C.save(); }
    if (S.cat) return 'В библиотеку пришёл новый кот: ' + L.catN[S.cat - 1].toLowerCase() + '. Он гуляет в зале.';
    var nx = L.cats.filter(function (x) { return x > (st.lessons || 0); })[0]; return nx ? 'До нового кота: ' + U.plural(nx - (st.lessons || 0), 'урок', 'урока', 'уроков') + '.' : '';
  };
})();
