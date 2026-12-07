/* «Итоги для ИИ»: стойка в конце каждой библиотеки.
   Собирает txt-файл: какие книги красные (ошибки), жёлтые (неуверенно), пыльные (пора повторить),
   по желанию — не открытые и зелёные, тесты и открытые вопросы. В начале файла — просьба к ИИ
   (Claude или любому другому): объяснить темы простыми словами и проверить вопросами.
   Ничего никуда не отправляет сам — только скачать файл или скопировать текст. */
(function () {
  var AI = window.AITXT = {}, st = C.st, esc = U.esc, DAY = 864e5;
  var KIND = [
    ['r', 'Красные', 'тут были ошибки'],
    ['y', 'Жёлтые', 'ответил верно, но пока неуверенно'],
    ['d', 'Пыльные', 'выучены, но давно не повторял'],
    ['n', 'Не открытые', 'ещё ни разу не отвечал'],
    ['g', 'Зелёные', 'выучены и свежие']
  ];
  var TAG = { r: 'КРАСНАЯ', y: 'ЖЁЛТАЯ', d: 'ПЫЛЬНАЯ', n: 'НЕ ОТКРЫТА', g: 'ЗЕЛЁНАЯ' };
  function cfg() { var o = st.aitx = st.aitx || {}; ['r', 'y', 'd', 'o'].forEach(function (k) { if (o[k] == null) o[k] = 1; }); ['n', 'g'].forEach(function (k) { if (o[k] == null) o[k] = 0; }); return o; }
  function kind(q) { var c = st.c[q.id]; return !c ? 'n' : c.err ? 'r' : c.b < 2 ? 'y' : c.due <= Date.now() ? 'd' : 'g'; }
  function clean(t) { return String(t == null ? '' : t).replace(/\*\*/g, '').replace(/\r/g, '').trim(); }
  function opt(v) { return clean(v[0]).replace(/```\w*\n?/g, '').replace(/\s*\n\s*/g, ' ') + (v[1] ? ' (' + clean(v[1]) + ')' : ''); }
  function ago(ms) { var d = Math.floor((Date.now() - ms) / DAY); return d <= 0 ? 'сегодня' : d === 1 ? 'вчера' : U.plural(d, 'день', 'дня', 'дней') + ' назад'; }
  /* все вопросы предмета: тесты (без закрытых допов) и открытые */
  function items(s) {
    var D = C.S[s], dO = F.dopOpen(s), bD = F.baseDone(s);
    var T = D.q.filter(function (q) { return F.dopOk(s, q, dO, bD) || st.c[q.id]; }).map(function (q) { return { q: q, op: 0, k: kind(q) }; });
    var O = D.open.map(function (q) { return { q: q, op: 1, k: kind(q) }; });
    return T.concat(O);
  }
  function pick(s, o) { return items(s).filter(function (x) { return o[x.k] && (!x.op || o.o); }); }
  function one(s, x, i) {
    var q = x.q, c = st.c[q.id] || {}, p = st.pairs[q.id], L = [], ru = s === 'cpp' && q.tr;
    L.push((i + 1) + '. [' + TAG[x.k] + (x.op ? ', открытый вопрос' : '') + ']' + (q.dop ? ' (доп)' : '') + (q.nt ? ' (в базе помечен «не точно» — проверь сам)' : ''));
    L.push('Вопрос: ' + clean(q.q));
    if (ru) L.push('По-русски: ' + clean(q.tr));
    if (q.v) {
      var h = 0; String(q.id).split('').forEach(function (ch) { h = (h * 31 + ch.charCodeAt(0)) % 9973; }); var V = q.v.map(function (v, j) { return [v, (h * (j + 7) * 2654435761) % 1000]; }).sort(function (x, y) { return x[1] - y[1]; }).map(function (z) { return z[0]; }); /* варианты в своём порядке, а не «правильный первым» */
      L.push('Варианты:'); V.forEach(function (v, j) { L.push('  ' + 'абвгдежзик'.charAt(j) + ') ' + opt(v)); });
      L.push('Правильный ответ (по базе курса): ' + opt(q.v[0]));
      if (p && p.w && x.k !== 'g') L.push('Мой последний неверный ответ: ' + clean(p.w).replace(/```\w*\n?/g, '').replace(/\s*\n\s*/g, ' '));
    } else if (q.a) { var a = clean(q.a).replace(/^!\s*/, ''); L.push('Ответ из курса' + (a.length > 700 ? ' (начало)' : '') + ': ' + (a.length > 700 ? a.slice(0, 700) + '…' : a)); }
    if (c.n) L.push('Отвечал: ' + U.plural(c.n, 'раз', 'раза', 'раз') + (c.w ? ', ошибся: ' + c.w : '') + ', последний раз ' + ago(c.seen || Date.now()) + '.');
    if (st.notes[q.id]) L.push('Моя заметка: ' + clean(st.notes[q.id]));
    return L.join('\n');
  }
  AI.text = function (s, o) {
    o = o || cfg(); var D = C.S[s], all = items(s), sel = pick(s, o), name = C.name[s], cnt = {}, now = new Date();
    all.forEach(function (x) { cnt[x.k] = (cnt[x.k] || 0) + 1; });
    var pct = F.pct(F.all(s, 'test')), when = F.when(s), H = [];
    H.push('ИТОГИ ДЛЯ ИИ — предмет «' + name + '»');
    H.push('Собрано: ' + now.toLocaleDateString('ru-RU') + (when ? ' · экзамен ' + when : '') + ' · выучено ' + pct + '%');
    H.push('Всего вопросов: ' + all.length + '. Красных ' + (cnt.r || 0) + ', жёлтых ' + (cnt.y || 0) + ', пыльных ' + (cnt.d || 0) + ', зелёных ' + (cnt.g || 0) + ', не открытых ' + (cnt.n || 0) + '.');
    H.push('');
    H.push('=== ПРОСЬБА К ИИ ===');
    H.push('Привет! Я студент, готовлюсь к экзамену по предмету «' + name + '». Учусь в игре-библиотеке: каждый вопрос — книга, а цвет книги показывает, как я его знаю:');
    H.push('КРАСНАЯ — тут я ошибался; ЖЁЛТАЯ — ответил верно, но неуверенно; ПЫЛЬНАЯ — когда-то выучил, но давно не повторял; НЕ ОТКРЫТА — ещё не видел; ЗЕЛЁНАЯ — знаю.');
    H.push('Помоги мне понять темы, а не просто запомнить ответы:');
    H.push('1. Сначала посмотри, в каких темах больше всего красных и жёлтых (таблица ниже), и скажи, что у меня общего в ошибках — какое непонимание за ними стоит.');
    H.push('2. Иди по одной теме за раз, начиная со слабой. Объясни суть простыми словами, с примером' + (s === 'cpp' ? ' (короткий код на C++)' : '') + '. Для красных объясни, почему верен правильный ответ и почему мой неверный ответ не подходит.');
    H.push('3. После каждой темы задай мне 2–3 своих вопроса (не из списка) и жди мой ответ. Не выдавай всё сразу.');
    H.push('4. Жёлтые и пыльные — коротко напомни главное и проверь одним вопросом.');
    H.push('5. Если правильный ответ из базы курса кажется тебе неверным — скажи об этом.');
    H.push('Пиши по-русски' + (s === 'cpp' ? ' (английские термины C++ оставляй, но объясняй их)' : '') + ', коротко и просто.');
    H.push('');
    H.push('=== ТЕМЫ: где сколько ===');
    D.topics.forEach(function (t) {
      var a = all.filter(function (x) { return x.q.t === t.n; }); if (!a.length) return; var z = {}; a.forEach(function (x) { z[x.k] = (z[x.k] || 0) + 1; });
      H.push('Тема ' + t.n + '. ' + clean(t.t) + ' — красных ' + (z.r || 0) + ', жёлтых ' + (z.y || 0) + ', пыльных ' + (z.d || 0) + ', зелёных ' + (z.g || 0) + ', не открытых ' + (z.n || 0));
    });
    H.push('');
    H.push('=== ВОПРОСЫ ===');
    H.push('В файле: ' + KIND.filter(function (k) { return o[k[0]]; }).map(function (k) { return k[1].toLowerCase(); }).join(', ') + (o.o ? '' : ' (только тесты)') + '. Всего: ' + sel.length + '.');
    var ORD = { r: 0, y: 1, d: 2, n: 3, g: 4 }, i = 0;
    D.topics.concat([{ n: null, t: 'Без темы' }]).forEach(function (t) {
      var a = sel.filter(function (x) { return t.n == null ? !D.topics.some(function (z) { return z.n === x.q.t; }) : x.q.t === t.n; }).sort(function (x, y) { return ORD[x.k] - ORD[y.k] || x.op - y.op; }); if (!a.length) return;
      H.push(''); H.push('--- Тема ' + (t.n != null ? t.n + '. ' : '') + clean(t.t) + ' ---');
      a.forEach(function (x) { H.push(''); H.push(one(s, x, i++)); });
    });
    if (!sel.length) { H.push(''); H.push('(Под выбранные галочки вопросов нет.)'); }
    return H.join('\n') + '\n';
  };
  function file(s, txt) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + txt.replace(/\n/g, '\r\n')], { type: 'text/plain;charset=utf-8' }));
    a.download = 'itogi-dlya-ii-' + s + '-' + C.day() + '.txt'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  }
  AI.open = function (s) {
    var o = cfg(), hasO = C.S[s].open.length > 0;
    var d = U.dlg('🤖 Итоги для ИИ · ' + C.name[s], '<div class="aix"><p class="gl">Соберу txt-файл: где ты ошибаешься и где отвечаешь неуверенно. Отправь его Claude или другому ИИ — он объяснит темы и проверит тебя вопросами.</p><div class="aik">'
      + KIND.map(function (k) { return '<label><input type="checkbox" data-k="' + k[0] + '"> <b>' + k[1] + '</b> <span></span><small>' + k[2] + '</small></label>'; }).join('')
      + (hasO ? '<label><input type="checkbox" data-k="o"> <b>Открытые вопросы</b> <small>не только тесты, но и «своими словами»</small></label>' : '')
      + '</div><p class="aisum"></p><div class="aib"><button class="btn p" data-dl>💾 Скачать .txt</button><button class="btn" data-cp>📋 Скопировать текст</button><button class="btn" data-pv>👁 Посмотреть</button></div><pre class="aipv" hidden></pre></div>');
    d.classList.add('wood', 'wide');
    var upd = function () {
      var all = items(s), sel = pick(s, o), cnt = {}; all.forEach(function (x) { if (x.op && !o.o) return; cnt[x.k] = (cnt[x.k] || 0) + 1; });
      U.$$('[data-k]', d).forEach(function (b) { var k = b.getAttribute('data-k'); b.checked = !!o[k]; var sp = b.parentNode.querySelector('span'); if (sp) sp.textContent = cnt[k] || 0; });
      U.$('.aisum', d).textContent = sel.length ? 'В файл попадёт ' + U.plural(sel.length, 'вопрос', 'вопроса', 'вопросов') + '.' : 'Отметь хотя бы что-то: сейчас файл будет пустой.';
      U.$('[data-dl]', d).disabled = U.$('[data-cp]', d).disabled = !sel.length; var pv = U.$('.aipv', d); if (!pv.hidden) pv.textContent = AI.text(s, o);
    };
    U.$$('[data-k]', d).forEach(function (b) { b.onchange = function () { o[b.getAttribute('data-k')] = b.checked ? 1 : 0; C.save(); upd(); }; });
    U.$('[data-dl]', d).onclick = function () { file(s, AI.text(s, o)); U.toast('Файл скачан. Отправь его ИИ и попроси разобрать.'); };
    U.$('[data-cp]', d).onclick = function () { var t = AI.text(s, o); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { U.toast('Скопировано. Вставь в чат с ИИ.'); }, function () { var pv = U.$('.aipv', d); pv.hidden = false; pv.textContent = t; U.toast('Не вышло скопировать — выдели текст ниже вручную.'); }); };
    U.$('[data-pv]', d).onclick = function () { var pv = U.$('.aipv', d); pv.hidden = !pv.hidden; this.textContent = pv.hidden ? '👁 Посмотреть' : '🙈 Скрыть'; upd(); };
    upd();
  };
})();
