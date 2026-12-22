/* Общие «Итоги для ИИ» — для библиотеки (js/aitxt.js) и для журнала совёнка (platonus/helper.js).
   Один цвет вопроса на оба места. Если совёнок что-то знает о вопросе (журнал 'pt-log'),
   побеждает его последний результат: 🟢 сам · 🟡 с помощью · 🔴 ошибся. Иначе — цвет книги
   из библиотеки ('study-v1'). Один и тот же txt-файл: полный вопрос, все варианты, правильный ответ,
   мой неверный ответ, где помогал совёнок. Ничего не отправляет сам — только скачать / скопировать. */
(function () {
  var AIS = window.AIS = {}, DAY = 864e5;
  var KIND = AIS.KIND = [
    ['r', 'Красные', 'ошибался (совёнок или библиотека)'],
    ['y', 'Жёлтые', 'верно, но с подсказкой или неуверенно'],
    ['d', 'Пыльные', 'выучены, но давно не повторял'],
    ['n', 'Не открытые', 'ещё ни разу не отвечал'],
    ['g', 'Зелёные', 'ответил сам, выучены']
  ];
  var TAG = { r: 'КРАСНАЯ', y: 'ЖЁЛТАЯ', d: 'ПЫЛЬНАЯ', n: 'НЕ ОТКРЫТА', g: 'ЗЕЛЁНАЯ' };
  var TOOL = { g: 'Google', ai: 'ИИ', lec: 'лекция', pr: 'практика', why: 'разбор «почему так»', tr: 'перевод' };
  function getJ(k, d) { try { return JSON.parse(localStorage.getItem(k) || '') || d; } catch (e) { return d; } }
  function plural(n, a, b, c) { var m = n % 10, h = n % 100; return n + ' ' + (m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 10 || h >= 20) ? b : c); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function clean(t) { return String(t == null ? '' : t).replace(/\*\*/g, '').replace(/\r/g, '').trim(); }
  function flat(t) { return clean(t).replace(/```\w*\n?/g, '').replace(/`/g, '').replace(/\s*\n\s*/g, ' '); }
  function opt(v) { return flat(v[0]) + (v[1] && v[1] !== v[0] ? ' (' + clean(v[1]) + ')' : ''); }
  function ago(ms) { var d = Math.floor((Date.now() - ms) / DAY); return d <= 0 ? 'сегодня' : d === 1 ? 'вчера' : plural(d, 'день', 'дня', 'дней') + ' назад'; }
  AIS.owlAll = function (s) { return getJ('pt-log', {})[s] || {}; };
  AIS.lib = function () { return getJ('study-v1', null); };
  /* цвет по совёнку: последний результат; у старых записей (без last) — по счётчикам */
  AIS.owlKind = function (e) {
    if (!e) return null; if (e.last) return e.last;
    if (e.bad) return 'r'; if (Object.keys(e.h || {}).length || e.tr) return 'y'; if (e.ok) return 'g'; return null;
  };
  AIS.libKind = function (c) { return !c ? 'n' : c.err ? 'r' : c.b < 2 ? 'y' : c.due <= Date.now() ? 'd' : 'g'; };
  /* общий цвет. Результат совёнка перекрашивает книгу (applyOwl), поэтому обычно они совпадают.
     Если книга ещё не перекрашена (библиотеку после экзамена не открывал) — побеждает совёнок;
     если после экзамена ты ответил на этот вопрос в библиотеке — считается этот, более новый ответ. */
  AIS.kind = function (id, V, L) {
    var e = L && L[id], o = AIS.owlKind(e), c = V && V.c && V.c[id];
    if (o && !(c && e.t && (c.seen || 0) > e.t)) return o;
    return AIS.libKind(c);
  };
  /* книга берёт цвет совёнка: r — красная, y — жёлтая, g — зелёная (без «круга ошибок» библиотеки) */
  AIS.applyOwl = function (c, k, t) {
    var now = Date.now(), tm = new Date(); tm.setHours(4, 0, 0, 0); if (tm.getTime() <= now) tm.setDate(tm.getDate() + 1);
    c.n = Math.max(c.n || 0, 1); c.seen = Math.max(c.seen || 0, t || now); c.ow = c.seen;
    if (k === 'r') { c.err = 1; c.ex = 1; c.fk = 0; c.ft = 0; c.b = 0; c.due = tm.getTime(); }
    else { c.err = 0; c.ex = 0; c.fk = 0; c.ft = 0; c.b = k === 'g' ? Math.max(2, c.b || 0) : 1; if (!(c.due > now)) c.due = tm.getTime(); }
    return c;
  };
  /* при входе в библиотеку: результаты совёнка, которые книги ещё не знают, переносятся на полки */
  AIS.syncLib = function (V) {
    var all = getJ('pt-log', {}), n = 0; if (!V) return 0; V.c = V.c || {};
    Object.keys(all).forEach(function (s) {
      Object.keys(all[s] || {}).forEach(function (id) {
        var e = all[s][id], k = AIS.owlKind(e), c = V.c[id]; if (/^cn\d/.test(id)) return;   /* новых вопросов C++ в библиотеке нет */ if (!k || !e.t) return;
        if (c && ((c.ow || 0) >= e.t || (c.seen || 0) > e.t)) return;   /* уже перенесено, или в библиотеке ответ новее */
        V.c[id] = AIS.applyOwl(c || { b: 0, n: 0, w: 0 }, k, e.t); n++;
      });
    });
    return n;
  };
  AIS.items = function (D, V, L) {
    var T = D.q.map(function (q) { return { q: q, op: 0, k: AIS.kind(q.id, V, L) }; });
    var O = (D.open || []).map(function (q) { return { q: q, op: 1, k: AIS.kind(q.id, V, L) }; });
    return T.concat(O);
  };
  AIS.cfg = function (V) { var o = (V && V.aitx) || {}; ['r', 'y', 'd', 'o'].forEach(function (k) { if (o[k] == null) o[k] = 1; }); ['n', 'g'].forEach(function (k) { if (o[k] == null) o[k] = 0; }); return o; };
  function one(s, x, i, V, L, D) {
    var q = x.q, c = (V && V.c && V.c[q.id]) || {}, e = L[q.id], p = V && V.pairs && V.pairs[q.id], ln = [], cpp = s === 'cpp';
    var help = e ? Object.keys(e.h || {}).map(function (k) { return TOOL[k]; }).filter(Boolean) : [];
    ln.push((i + 1) + '. [' + TAG[x.k] + (x.op ? ', открытый вопрос' : '') + (e && AIS.owlKind(e) ? ', по экзамену совёнка' : '') + ']' + (q.dop ? ' (доп)' : '') + (q.nt ? ' (в базе помечен «не точно» — проверь сам)' : ''));
    ln.push('Вопрос: ' + clean(q.q));
    if (cpp && q.tr) ln.push('По-русски: ' + clean(q.tr));
    if (q.v) {
      var h = 0; String(q.id).split('').forEach(function (ch) { h = (h * 31 + ch.charCodeAt(0)) % 9973; });
      var VV = q.v.map(function (v, j) { return [v, (h * (j + 7) * 2654435761) % 1000]; }).sort(function (a, b) { return a[1] - b[1]; }).map(function (z) { return z[0]; });   /* свой порядок, а не «правильный первым» */
      ln.push('Варианты:'); VV.forEach(function (v, j) { ln.push('  ' + 'абвгдежзик'.charAt(j) + ') ' + opt(v)); });
      ln.push('Правильный ответ (по базе курса): ' + opt(q.v[0]));
      var my = x.k === 'g' ? '' : (e && e.my) || (p && p.w) || '';
      if (my) ln.push('Мой последний неверный ответ: ' + flat(my));
    } else if (q.a) { var a = clean(q.a).replace(/^!\s*/, ''); ln.push('Ответ из курса' + (a.length > 700 ? ' (начало)' : '') + ': ' + (a.length > 700 ? a.slice(0, 700) + '…' : a)); }
    if (x.k === 'y' && help.length) ln.push('Ответил верно, но сначала открыл подсказку: ' + help.join(', ') + '.');
    if (e && e.n) ln.push('На экзамене (совёнок): попадался ' + plural(e.n, 'раз', 'раза', 'раз') + ', верно ' + (e.ok || 0) + ', ошибок ' + (e.bad || 0) + (e.t ? ', последний раз ' + ago(e.t) : '') + '.');
    if (c.n) ln.push('В библиотеке: отвечал ' + plural(c.n, 'раз', 'раза', 'раз') + (c.w ? ', ошибся: ' + c.w : '') + ', последний раз ' + ago(c.seen || Date.now()) + '.');
    if (V && V.notes && V.notes[q.id]) ln.push('Моя заметка: ' + clean(V.notes[q.id]));
    return ln.join('\n');
  }
  /* сам текст. meta: {name, when, pct, extra: [строки в конец]} */
  AIS.text = function (s, D, V, L, o, meta) {
    meta = meta || {}; o = o || AIS.cfg(V);
    var all = AIS.items(D, V, L), sel = all.filter(function (x) { return o[x.k] && (!x.op || o.o); }), name = meta.name || D.title || s, cnt = {}, H = [];
    all.forEach(function (x) { cnt[x.k] = (cnt[x.k] || 0) + 1; });
    var tests = all.filter(function (x) { return !x.op; }), pct = meta.pct != null ? meta.pct : tests.length ? Math.floor(tests.filter(function (x) { return x.k === 'g' || x.k === 'd'; }).length / tests.length * 100) : 0;
    H.push('ИТОГИ ДЛЯ ИИ — предмет «' + name + '»');
    H.push('Собрано: ' + new Date().toLocaleDateString('ru-RU') + (meta.when ? ' · экзамен ' + meta.when : '') + ' · выучено ' + pct + '%');
    H.push('Всего вопросов: ' + all.length + '. Красных ' + (cnt.r || 0) + ', жёлтых ' + (cnt.y || 0) + ', пыльных ' + (cnt.d || 0) + ', зелёных ' + (cnt.g || 0) + ', не открытых ' + (cnt.n || 0) + '.');
    H.push('Цвета общие для библиотеки и тренажёра экзамена (совёнка); где они расходятся, взят последний результат совёнка.');
    H.push('');
    H.push('=== ПРОСЬБА К ИИ ===');
    H.push('Привет! Я студент, готовлюсь к экзамену по предмету «' + name + '». Учусь в игре-библиотеке и на тренажёре экзамена: каждый вопрос — книга, а цвет книги показывает, как я его знаю:');
    H.push('КРАСНАЯ — тут я ошибался; ЖЁЛТАЯ — ответил верно, но с подсказкой или неуверенно; ПЫЛЬНАЯ — когда-то выучил, но давно не повторял; НЕ ОТКРЫТА — ещё не видел; ЗЕЛЁНАЯ — ответил сам, знаю.');
    H.push('Помоги мне понять темы, а не просто запомнить ответы:');
    H.push('1. Сначала посмотри, в каких темах больше всего красных и жёлтых (таблица ниже), и скажи, что у меня общего в ошибках — какое непонимание за ними стоит.');
    H.push('2. Иди по одной теме за раз, начиная со слабой. Объясни суть простыми словами, с примером' + (s === 'cpp' ? ' (короткий код на C++)' : '') + '. Для красных объясни, почему верен правильный ответ и почему мой неверный ответ не подходит.');
    H.push('3. После каждой темы задай мне 2–3 своих вопроса (не из списка) и жди мой ответ. Не выдавай всё сразу.');
    H.push('4. Жёлтые и пыльные — коротко напомни главное и проверь одним вопросом.');
    H.push('5. Если правильный ответ из базы курса кажется тебе неверным — скажи об этом.');
    H.push('Пиши по-русски' + (s === 'cpp' ? ' (английские термины C++ оставляй, но объясняй их)' : '') + ', коротко и просто.');
    H.push('');
    H.push('=== ТЕМЫ: где сколько ===');
    (D.topics || []).forEach(function (t) {
      var a = all.filter(function (x) { return x.q.t === t.n; }); if (!a.length) return; var z = {}; a.forEach(function (x) { z[x.k] = (z[x.k] || 0) + 1; });
      H.push('Тема ' + t.n + '. ' + clean(t.t) + ' — красных ' + (z.r || 0) + ', жёлтых ' + (z.y || 0) + ', пыльных ' + (z.d || 0) + ', зелёных ' + (z.g || 0) + ', не открытых ' + (z.n || 0));
    });
    H.push('');
    H.push('=== ВОПРОСЫ ===');
    H.push('В файле: ' + KIND.filter(function (k) { return o[k[0]]; }).map(function (k) { return k[1].toLowerCase(); }).join(', ') + (o.o ? '' : ' (только тесты)') + '. Всего: ' + sel.length + '.');
    var ORD = { r: 0, y: 1, d: 2, n: 3, g: 4 }, i = 0, TP = D.topics || [];
    TP.concat([{ n: null, t: 'Без темы' }]).forEach(function (t) {
      var a = sel.filter(function (x) { return t.n == null ? !TP.some(function (z) { return z.n === x.q.t; }) : x.q.t === t.n; }).sort(function (x, y) { return ORD[x.k] - ORD[y.k] || x.op - y.op; }); if (!a.length) return;
      H.push(''); H.push('--- Тема ' + (t.n != null ? t.n + '. ' : '') + clean(t.t) + ' ---');
      a.forEach(function (x) { H.push(''); H.push(one(s, x, i++, V, L, D)); });
    });
    if (!sel.length) { H.push(''); H.push('(Под выбранные галочки вопросов нет.)'); }
    if (meta.extra && meta.extra.length) { H.push(''); meta.extra.forEach(function (l) { H.push(l); }); }
    return H.join('\n') + '\n';
  };
  AIS.file = function (s, txt) {
    var a = document.createElement('a'), d = new Date(), day = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    a.href = URL.createObjectURL(new Blob(['﻿' + txt.replace(/\n/g, '\r\n')], { type: 'text/plain;charset=utf-8' }));
    a.download = 'itogi-dlya-ii-' + s + '-' + day + '.txt'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  };
  /* окно с галочками — одинаковое в библиотеке и в тренажёре. env: {o, save(), text(o), all(), toast(msg)} */
  AIS.html = function (hasO) {
    return '<div class="aix"><p class="gl">Соберу txt-файл: где ты ошибаешься, где отвечал с подсказкой совёнка и где неуверенно. Цвета общие для библиотеки и экзамена. Отправь файл Claude или другому ИИ — он объяснит темы и проверит тебя вопросами.</p><div class="aik">'
      + KIND.map(function (k) { return '<label><input type="checkbox" data-k="' + k[0] + '"> <b>' + k[1] + '</b> <span></span><small>' + k[2] + '</small></label>'; }).join('')
      + (hasO ? '<label><input type="checkbox" data-k="o"> <b>Открытые вопросы</b> <small>не только тесты, но и «своими словами»</small></label>' : '')
      + '</div><p class="aisum"></p><div class="aib"><button class="btn p" data-dl>💾 Скачать .txt</button><button class="btn" data-cp>📋 Скопировать текст</button><button class="btn" data-pv>👁 Посмотреть</button></div><pre class="aipv" hidden></pre></div>';
  };
  AIS.bind = function (d, s, env) {
    var o = env.o, $ = function (q) { return d.querySelector(q); }, $$ = function (q) { return [].slice.call(d.querySelectorAll(q)); };
    var upd = function () {
      var all = env.all(), cnt = {}, n = 0; all.forEach(function (x) { if (x.op && !o.o) return; cnt[x.k] = (cnt[x.k] || 0) + 1; if (o[x.k]) n++; });
      $$('[data-k]').forEach(function (b) { var k = b.getAttribute('data-k'); b.checked = !!o[k]; var sp = b.parentNode.querySelector('span'); if (sp) sp.textContent = cnt[k] || 0; });
      $('.aisum').textContent = n ? 'В файл попадёт ' + plural(n, 'вопрос', 'вопроса', 'вопросов') + '.' : 'Отметь хотя бы что-то: сейчас файл будет пустой.';
      $('[data-dl]').disabled = $('[data-cp]').disabled = !n; var pv = $('.aipv'); if (!pv.hidden) pv.textContent = env.text(o);
    };
    $$('[data-k]').forEach(function (b) { b.onchange = function () { o[b.getAttribute('data-k')] = b.checked ? 1 : 0; env.save(); upd(); }; });
    $('[data-dl]').onclick = function () { AIS.file(s, env.text(o)); env.toast('Файл скачан. Отправь его ИИ и попроси разобрать.'); };
    $('[data-cp]').onclick = function () { var t = env.text(o); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { env.toast('Скопировано. Вставь в чат с ИИ.'); }, function () { var pv = $('.aipv'); pv.hidden = false; pv.textContent = t; env.toast('Не вышло скопировать — выдели текст ниже вручную.'); }); };
    $('[data-pv]').onclick = function () { var pv = $('.aipv'); pv.hidden = !pv.hidden; this.textContent = pv.hidden ? '👁 Посмотреть' : '🙈 Скрыть'; upd(); };
    upd();
  };
  AIS.esc = esc;
})();
