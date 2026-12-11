/* 📝 Пробный экзамен «как в Платонусе»: темы 7–15, вопросы на английском, таймер, панель номеров,
   «Завершить тестирование», итог (всего / правильно / оценка), потом — наш разбор ошибок. */
window.OOP_EXAM = (function () {
  'use strict';
  var KEY = 'oop-exam', HKEY = 'oop-exam-hist', app = null, QB = null, tick = null;
  var esc = function (s) { return OOPC.esc(String(s == null ? '' : s)); };
  var bt = function (s) { return OOPC.bt(String(s == null ? '' : s)); };
  var L = 'ABCDEFGH';
  var MODES = [[25, 30], [40, 50], [60, 75]];
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function save(S) { localStorage.setItem(KEY, JSON.stringify(S)); }
  function hist() { try { return JSON.parse(localStorage.getItem(HKEY) || '[]'); } catch (e) { return []; } }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function byId(id) { for (var i = 0; i < QB.length; i++) if (QB[i].id === id) return QB[i]; return null; }
  function letter(p) { return p >= 95 ? 'A' : p >= 90 ? 'A-' : p >= 85 ? 'B+' : p >= 80 ? 'B' : p >= 75 ? 'B-' : p >= 70 ? 'C+' : p >= 65 ? 'C' : p >= 60 ? 'C-' : p >= 55 ? 'D+' : p >= 50 ? 'D' : 'F'; }
  function mmss(s) { s = Math.max(0, Math.floor(s)); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' : '') + (m < 10 && h ? '0' : '') + m + ':' + (x < 10 ? '0' : '') + x; }

  /* набор вопросов: поровну из каждой темы 7–15, сначала вопросы из базы преподавателя */
  function pick(n) {
    var T = {}, out = [];
    QB.forEach(function (q) { if (q.t >= 7 && q.t <= 15 && q.v && q.v.length > 1) (T[q.t] = T[q.t] || []).push(q); });
    Object.keys(T).forEach(function (k) { var b = shuffle(T[k].filter(function (q) { return q.base; })), o = shuffle(T[k].filter(function (q) { return !q.base; })); T[k] = b.concat(o); });
    var keys = shuffle(Object.keys(T)), i = 0;
    while (out.length < n && keys.some(function (k) { return T[k].length; })) { var k = keys[i++ % keys.length]; if (T[k].length) out.push(T[k].shift()); }
    return shuffle(out).map(function (q) { return { id: q.id, o: shuffle(q.v.map(function (v, j) { return j; })) }; });
  }

  function open(a, qb) {
    app = a; clearInterval(tick);
    if (!qb) { app.innerHTML = '<div class="plx"><div class="plx-card">Загружаю вопросы…</div></div>'; OOPC.ready.then(function (d) { if (/^#\/exam/.test(location.hash)) open(a, d.q); }); return; }
    QB = qb;
    var S = load();
    if (S && !S.done) { if (Date.now() >= S.end) return finish(S, true); return test(S); }
    if (S && S.done && /review/.test(location.hash)) return review(S);
    if (S && S.done && /result/.test(location.hash)) return result(S);
    start();
  }

  function frame(inner, sub) {
    return '<div class="plx"><div class="plx-top"><span class="plx-logo">Platonus</span><span class="plx-tag">тренажёр</span><span class="plx-sub">' + (sub || 'Тестирование') + '</span><a class="plx-back" href="#/">← к курсу</a></div>' + inner + '</div>';
  }

  function start() {
    var H = hist();
    app.innerHTML = frame('<div class="plx-card"><h2>Тестирование</h2><table class="plx-info">' +
      '<tr><td>Дисциплина</td><td>Объектно-ориентированное программирование (C++Builder 6)</td></tr>' +
      '<tr><td>Вид контроля</td><td>Пробный экзамен · темы 7–15</td></tr>' +
      '<tr><td>Язык тестирования</td><td>Английский</td></tr>' +
      '<tr><td>Количество вопросов</td><td><select id="plN">' + MODES.map(function (m, i) { return '<option value="' + i + '">' + m[0] + ' вопросов · ' + m[1] + ' минут</option>'; }).join('') + '</select></td></tr>' +
      '<tr><td>Перевод</td><td><label><input type="checkbox" id="plTr"> показывать русский перевод вопроса <span class="plx-mut">(в настоящем Платонусе его нет)</span></label></td></tr></table>' +
      '<div class="plx-rules"><b>Правила</b><ul><li>На каждый вопрос — один правильный ответ.</li><li>Между вопросами можно переходить по номерам и кнопками «Предыдущий» / «Следующий»; ответ можно менять до конца.</li><li>Правильность во время теста не показывается.</li><li>Когда время закончится, тест завершится сам.</li><li>Можно закрыть страницу — тест продолжится с того же места.</li></ul></div>' +
      '<button class="plx-btn plx-go" id="plGo">Начать тестирование</button></div>' +
      (H.length ? '<div class="plx-card"><h3>Мои попытки</h3><table class="plx-tbl"><tr><th>Дата</th><th>Вопросов</th><th>Правильно</th><th>Оценка</th></tr>' + H.slice(0, 8).map(function (h) { return '<tr><td>' + esc(h.d) + '</td><td>' + h.n + '</td><td>' + h.r + '</td><td><b>' + h.p + '%</b> (' + letter(h.p) + ')</td></tr>'; }).join('') + '</table></div>' : ''));
    app.querySelector('#plGo').onclick = function () {
      var m = MODES[+app.querySelector('#plN').value], S = { q: pick(m[0]), ans: {}, cur: 0, end: Date.now() + m[1] * 60000, min: m[1], tr: app.querySelector('#plTr').checked, t0: Date.now() };
      save(S); test(S);
    };
  }

  function test(S) {
    var n = S.q.length;
    var draw = function () {
      var it = S.q[S.cur], q = byId(it.id), a = S.ans[S.cur], cnt = Object.keys(S.ans).length;
      app.innerHTML = frame('<div class="plx-bar"><div class="plx-timer" id="plT">Осталось времени: <b>' + mmss((S.end - Date.now()) / 1000) + '</b></div><div class="plx-cnt">Отвечено: <b>' + cnt + '</b> из ' + n + '</div><button class="plx-btn plx-end" id="plEnd">Завершить тестирование</button></div>' +
        '<div class="plx-nums">' + S.q.map(function (x, i) { return '<button class="' + (S.ans[i] != null ? 'a' : '') + (i === S.cur ? ' c' : '') + '" data-i="' + i + '">' + (i + 1) + '</button>'; }).join('') + '</div>' +
        '<div class="plx-card plx-q"><div class="plx-qh">Вопрос № ' + (S.cur + 1) + ' из ' + n + '</div><div class="plx-qt">' + bt(q.q) + '</div>' + (S.tr && q.tr ? '<div class="plx-tr">' + bt(q.tr) + '</div>' : '') +
        '<div class="plx-opts">' + it.o.map(function (k, j) { return '<label class="' + (a === k ? 'on' : '') + '"><input type="radio" name="plo" value="' + j + '"' + (a === k ? ' checked' : '') + '><span class="plx-l">' + L[j] + ')</span><span>' + bt(q.v[k][0]) + (S.tr && q.v[k][1] && q.v[k][1] !== q.v[k][0] ? '<i class="plx-tr2">' + bt(q.v[k][1]) + '</i>' : '') + '</span></label>'; }).join('') + '</div>' +
        '<div class="plx-nav"><button class="plx-btn" id="plPrev"' + (S.cur ? '' : ' disabled') + '>« Предыдущий вопрос</button><button class="plx-btn plx-pri" id="plNext"' + (S.cur < n - 1 ? '' : ' disabled') + '>Следующий вопрос »</button></div></div>', 'Тестирование · Пробный экзамен');
      app.querySelectorAll('.plx-nums button').forEach(function (b) { b.onclick = function () { S.cur = +b.getAttribute('data-i'); save(S); draw(); }; });
      app.querySelectorAll('.plx-opts input').forEach(function (r) { r.onchange = function () { S.ans[S.cur] = it.o[+r.value]; save(S); draw(); }; });
      app.querySelector('#plPrev').onclick = function () { if (S.cur) { S.cur--; save(S); draw(); } };
      app.querySelector('#plNext').onclick = function () { if (S.cur < n - 1) { S.cur++; save(S); draw(); } };
      app.querySelector('#plEnd').onclick = function () { confirmEnd(S); };
    };
    draw();
    clearInterval(tick);
    tick = setInterval(function () {
      if (!/^#\/exam/.test(location.hash)) return clearInterval(tick);
      var left = (S.end - Date.now()) / 1000, el = document.getElementById('plT');
      if (left <= 0) { clearInterval(tick); return finish(S, true); }
      if (el) { el.innerHTML = 'Осталось времени: <b>' + mmss(left) + '</b>'; el.classList.toggle('low', left < 300); }
    }, 1000);
  }

  function confirmEnd(S) {
    var n = S.q.length, cnt = Object.keys(S.ans).length, d = document.createElement('div');
    d.className = 'plx-modal'; d.innerHTML = '<div class="plx-dlg"><div class="plx-dh">Подтверждение</div><p>Вы действительно хотите завершить тестирование?</p>' + (cnt < n ? '<p class="plx-warn">Вы ответили на ' + cnt + ' из ' + n + ' вопросов. Неотвеченные будут засчитаны как неправильные.</p>' : '') + '<div class="plx-nav"><button class="plx-btn" data-no>Отмена</button><button class="plx-btn plx-end" data-yes>Завершить</button></div></div>';
    document.body.appendChild(d);
    d.querySelector('[data-no]').onclick = function () { d.remove(); };
    d.querySelector('[data-yes]').onclick = function () { d.remove(); finish(S, false); };
  }

  function finish(S, timeout) {
    clearInterval(tick);
    var r = 0; S.q.forEach(function (it, i) { if (S.ans[i] === 0) r++; });
    S.done = true; S.right = r; S.timeout = !!timeout; S.t1 = Math.min(Date.now(), S.end); save(S);
    var p = Math.round(r / S.q.length * 100), H = hist();
    H.unshift({ d: new Date().toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }), n: S.q.length, r: r, p: p }); localStorage.setItem(HKEY, JSON.stringify(H.slice(0, 20)));
    if (location.hash !== '#/exam/result') history.replaceState(null, '', '#/exam/result');
    result(S);
  }

  function result(S) {
    var n = S.q.length, r = S.right, p = Math.round(r / n * 100), by = {};
    S.q.forEach(function (it, i) { var q = byId(it.id), t = q ? q.t : '?'; by[t] = by[t] || [0, 0]; by[t][1]++; if (S.ans[i] === 0) by[t][0]++; });
    var weak = Object.keys(by).map(function (t) { return [t, by[t][0], by[t][1]]; }).filter(function (x) { return x[1] / x[2] < 0.7; }).sort(function (a, b) { return a[1] / a[2] - b[1] / b[2]; });
    app.innerHTML = frame('<div class="plx-card"><h2>Результаты тестирования</h2>' + (S.timeout ? '<p class="plx-warn">Время истекло — тест завершён автоматически.</p>' : '') +
      '<table class="plx-tbl plx-res"><tr><td>Всего вопросов</td><td><b>' + n + '</b></td></tr><tr><td>Из них правильно</td><td><b>' + r + '</b></td></tr><tr><td>Оценка за тестирование</td><td><b>' + p + '%</b> <span class="plx-mut">(' + letter(p) + ')</span></td></tr><tr><td>Затрачено времени</td><td>' + mmss(((S.t1 || Date.now()) - S.t0) / 1000) + ' из ' + S.min + ':00</td></tr></table>' +
      '<p class="plx-' + (p >= 50 ? 'ok' : 'bad') + '">' + (p >= 50 ? 'Порог 50% пройден.' : 'Меньше 50% — порог не пройден. Посмотри разбор и повтори слабые темы.') + '</p></div>' +
      '<div class="plx-card plx-ours"><h3>По темам <span class="plx-mut">— этого в Платонусе нет, это подсказка от курса</span></h3><table class="plx-tbl"><tr><th>Тема</th><th>Правильно</th><th></th></tr>' + Object.keys(by).sort(function (a, b) { return a - b; }).map(function (t) { var x = by[t], pp = Math.round(x[0] / x[1] * 100); return '<tr><td>Тема ' + t + '</td><td>' + x[0] + ' из ' + x[1] + '</td><td><span class="plx-meter"><i style="width:' + pp + '%;background:' + (pp >= 70 ? '#2e9d4a' : pp >= 50 ? '#e0a800' : '#d9534f') + '"></i></span></td></tr>'; }).join('') + '</table>' +
      (weak.length ? '<p>Повтори в первую очередь: ' + weak.map(function (w) { return '<a href="#/' + w[0] + '/lec">тема ' + w[0] + '</a>'; }).join(', ') + '.</p>' : '<p>Все темы ≥ 70% — отлично.</p>') +
      '<div class="plx-nav"><button class="plx-btn plx-pri" id="plRev">Разбор ошибок (' + (n - r) + ')</button><button class="plx-btn" id="plNew">Новая попытка</button></div></div>', 'Тестирование · Результаты');
    app.querySelector('#plRev').onclick = function () { location.hash = '#/exam/review'; };
    app.querySelector('#plNew').onclick = function () { localStorage.removeItem(KEY); location.hash = '#/exam'; start(); };
  }

  function review(S) {
    var rows = S.q.map(function (it, i) { return [it, i, byId(it.id)]; }).filter(function (x) { return x[2] && S.ans[x[1]] !== 0; });
    app.innerHTML = frame('<div class="plx-card"><h2>Разбор ошибок</h2><p class="plx-mut">Наше добавление к Платонусу: что ты выбрал, что правильно и почему. Ссылка ведёт в то место лекции, где это объясняется.</p><div class="plx-nav"><a class="plx-btn" href="#/exam/result">← К результатам</a></div></div>' +
      (rows.length ? rows.map(function (x) {
        var it = x[0], i = x[1], q = x[2], a = S.ans[i];
        var line = function (k, mine) { var why = k === 0 ? (q.why || '') : (q.wo && q.wo[k - 1] || ''); return '<div class="plx-ro ' + (k === 0 ? 'ok' : 'no') + '"><b>' + (mine ? 'Твой ответ: ' : 'Правильно: ') + '</b>' + bt(q.v[k][0]) + (q.v[k][1] && q.v[k][1] !== q.v[k][0] ? ' <span class="plx-mut">— ' + bt(q.v[k][1]) + '</span>' : '') + '<div class="qz"><div class="o">' + OOPC.optWhy(q, q.v[k][0], k, why).replace(' hidden>', '>') + '</div></div></div>'; };
        return '<div class="plx-card plx-rv"><div class="plx-qh">Вопрос № ' + (i + 1) + ' · тема ' + q.t + '</div><div class="plx-qt">' + bt(q.q) + '</div><div class="plx-tr">' + bt(q.tr || '') + '</div>' +
          (a == null ? '<div class="plx-ro no"><b>Нет ответа</b></div>' : line(a, true)) + line(0, false) +
          (q.lk ? '<a class="plx-lk" target="_blank" href="#/' + q.lk[0] + '/lec/q-' + q.id + '">📖 Прочитать в лекции ' + q.lk[0] + ' →</a>' : '') + '</div>';
      }).join('') : '<div class="plx-card">Ошибок нет 🎉</div>'), 'Тестирование · Разбор');
  }

  return { open: open };
})();
