/* Тест «как в Платонусе»: та же раскладка, цвета и надписи, что в окне тестирования Platonus v6
   (шапка с таймером, вопрос в полосатой таблице, квадратики-номера, «Завершить» только после всех ответов,
   итог «простых / средних / сложных»). Логотип и название вуза — нет: это тренажёр, а не настоящий Платонус. */
(function () {
  'use strict';
  var PT = window.PT = {}, esc = U.esc || function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var CF = { n: 25, m: 40, dop: 0, ru: 0, kind: 'Экзамен' }, T = null, box = null, tick = 0;

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function hms(ms) { var s = Math.max(0, Math.ceil(ms / 1000)); return pad(Math.floor(s / 3600)) + ':' + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60); }
  function txt(s) { return U.inl(String(s || '')).replace(/\n/g, '<br>'); }
  function shuf(a) { return C.shuf ? C.shuf(a.slice()) : a.slice().sort(function () { return Math.random() - .5; }); }
  /* сложность у наших вопросов не размечена — даём условную 1–3 по id, чтобы были звёзды и таблица итога, как в Платонусе */
  function diff(id) { var h = 0; for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 997; return h % 10 < 5 ? 1 : h % 10 < 8 ? 2 : 3; }
  function fio() { var n = C.st && C.st.me && C.st.me.name; return n ? n : 'Студент'; }
  function grade(p) { var L = [[95, 'A', '4,0'], [90, 'A-', '3,67'], [85, 'B+', '3,33'], [80, 'B', '3,0'], [75, 'B-', '2,67'], [70, 'C+', '2,33'], [65, 'C', '2,0'], [60, 'C-', '1,67'], [55, 'D+', '1,33'], [50, 'D', '1,0'], [0, 'F', '0']]; for (var i = 0; i < L.length; i++) if (p >= L[i][0]) return L[i]; }
  function pool(s) { return C.S[s].q.filter(function (q) { return q.v && q.v.length > 1 && (CF.dop || !q.dop); }); }
  function star(on, t) { return '<i class="pt-st' + (on ? ' on' : '') + '" title="' + t + '">' + (on ? '★' : '☆') + '</i>'; }
  function stars(d) { return '<span class="pt-stars">' + star(1, 'легкий') + star(d >= 2, 'средней сложности') + star(d === 3, 'сложный') + '</span>'; }

  function shell(body) {
    if (!box) { box = document.createElement('div'); box.id = 'pt'; document.body.appendChild(box); }
    document.body.classList.add('pt-on');
    box.innerHTML = '<header class="pt-top"><button class="pt-burger" aria-label="Меню" data-pt="menu">☰</button><span class="pt-sp"></span>' +
      '<button class="pt-btn pt-red pt-map" data-pt="exit">⤺ Вернуться в Учёбу</button><span class="pt-lang">KZ | <b>RU</b> | EN</span><span class="pt-ava" aria-hidden="true">' + esc(fio().slice(0, 1).toUpperCase()) + '</span></header>' +
      '<main class="pt-main">' + body + '</main><footer class="pt-foot">Тренажёр «Учёба» в стиле Platonus · это не настоящий Платонус</footer>';
    box.scrollTop = 0;
    box.onclick = function (e) { var b = e.target.closest('[data-pt]'); if (b && ACT[b.getAttribute('data-pt')]) ACT[b.getAttribute('data-pt')](b, e); };
  }
  function crumbs(a) { return '<nav class="pt-bc"><a data-pt="home">Главная</a>' + a.map(function (x) { return ' <span>/</span> ' + x; }).join('') + '</nav>'; }
  function modal(html, btns) {
    var m = document.createElement('div'); m.className = 'pt-modal'; m.innerHTML = '<div class="pt-mbox"><button class="pt-x" aria-label="Закрыть">×</button><div class="pt-mbody">' + html + '</div>' + (btns ? '<div class="pt-mfoot">' + btns + '</div>' : '') + '</div>';
    box.appendChild(m); m.querySelector('.pt-x').onclick = function () { m.remove(); }; m.onclick = function (e) { if (e.target === m) m.remove(); }; return m;
  }
  function confirmPt(q, yes) { var m = modal('<p class="pt-q">' + q + '</p>', '<button class="pt-btn pt-green" data-y>Да</button><button class="pt-btn pt-blue" data-n>Нет</button>'); m.querySelector('[data-y]').onclick = function () { m.remove(); yes(); }; m.querySelector('[data-n]').onclick = function () { m.remove(); }; }

  /* ---------- 1. «Назначенные тестирования» ---------- */
  function list() {
    stop(); var s = PT.s, n = pool(s).length, k = Math.min(CF.n, n);
    shell(crumbs(['Тестирование']) + '<section class="pt-card pt-pad"><div class="pt-row"><button class="pt-btn pt-red pt-wide" data-pt="rules">Правила прохождения тестирования и верификации</button><button class="pt-btn pt-out" data-pt="opts">Параметры тестирования ▾</button></div>' +
      '<div class="pt-opts" hidden><label>Вопросов <select data-o="n">' + [10, 15, 20, 25, 30, 40, 50].map(function (v) { return '<option' + (v === CF.n ? ' selected' : '') + '>' + v + '</option>'; }).join('') + '</select></label>' +
      '<label>Минут <select data-o="m">' + [10, 15, 20, 30, 40, 50, 60].map(function (v) { return '<option' + (v === CF.m ? ' selected' : '') + '>' + v + '</option>'; }).join('') + '</select></label>' +
      '<label>Вид контроля <select data-o="kind">' + ['Экзамен', 'Рубежный контроль 1', 'Рубежный контроль 2'].map(function (v) { return '<option' + (v === CF.kind ? ' selected' : '') + '>' + v + '</option>'; }).join('') + '</select></label>' +
      '<label class="pt-ck"><input type="checkbox" data-o="dop"' + (CF.dop ? ' checked' : '') + '> с доп. вопросами</label>' + (s === 'cpp' ? '<label class="pt-ck"><input type="checkbox" data-o="ru"' + (CF.ru ? ' checked' : '') + '> перевод под вопросом</label>' : '') + '</div>' +
      '<div class="pt-tw"><table class="pt-tbl pt-bord"><thead><tr><th>Дисциплина</th><th>Вид контроля</th><th>Дата начала</th><th>Количество вопросов</th><th>Время (мин)</th><th></th></tr></thead><tbody><tr><td>' + esc(C.S[s].title || C.name[s]) + '</td><td>' + esc(CF.kind) + '</td><td>' + new Date().toLocaleDateString('ru-RU') + '</td><td class="pt-c">' + k + '</td><td class="pt-c">' + CF.m + '</td><td><button class="pt-btn pt-green" data-pt="go"' + (k ? '' : ' disabled') + '>Начать</button></td></tr></tbody></table></div>' +
      '<p class="pt-mut">Вопросы случайные из всей базы «' + esc(C.name[s]) + '» (' + n + ' шт.). Ответы попадут в библиотеку, как в обычной тренировке.</p></section>');
    box.querySelectorAll('[data-o]').forEach(function (e) { e.onchange = function () { var k = e.getAttribute('data-o'); CF[k] = e.type === 'checkbox' ? (e.checked ? 1 : 0) : k === 'kind' ? e.value : +e.value; list(); box.querySelector('.pt-opts').hidden = false; }; });
  }

  /* ---------- 2. сам тест ---------- */
  function start() {
    var qs = shuf(pool(PT.s)).slice(0, CF.n);
    T = { s: PT.s, it: qs.map(function (q, i) { return { q: q, n: i + 1, d: diff(q.id), ord: shuf(q.v.map(function (_, j) { return j; })), a: null }; }), i: 0, all: 0, open: 1, end: Date.now() + CF.m * 6e4, warn5: CF.m > 5 ? 0 : 1, away: 0, t0: Date.now(), done: 0 };
    document.addEventListener('visibilitychange', away);
    tick = setInterval(clock, 1000); draw();
  }
  function away() { if (T && !T.done && document.hidden) { T.away++; setTimeout(function () { if (T && !T.done) modal('<div class="pt-alert">Внимание! Зафиксирован переход на другую вкладку или программу. Нарушений: <b>' + T.away + '</b>.<br>В настоящем Платонусе это записывается в отчёт прокторинга.</div>'); }, 50); } }
  function stop() { clearInterval(tick); tick = 0; document.removeEventListener('visibilitychange', away); }
  function answered() { return T.it.filter(function (x) { return x.a != null; }).length; }
  function clock() {
    if (!T || T.done) return; var left = T.end - Date.now();
    box.querySelectorAll('.pt-timer').forEach(function (e) { e.textContent = hms(left); });
    if (!T.warn5 && left <= 5 * 6e4) { T.warn5 = 1; modal('<h4 class="pt-h4">До окончания времени прохождения тестирования осталось <span class="pt-timer pt-big">' + hms(left) + '</span></h4>'); }
    if (left <= 0) { finish(1); }
  }
  function head() {
    var left = hms(T.end - Date.now()), N = T.it.length, a = answered();
    return '<section class="pt-card pt-acc' + (T.open ? '' : ' pt-stick') + '"><button class="pt-acc-h" data-pt="acc">' + (T.open ? '<span class="pt-fio">' + esc(fio()) + '</span>' : '<span>' + esc(fio()) + '</span><span>До завершения осталось: <span class="pt-timer">' + left + '</span></span>') + '<i class="pt-chev">' + (T.open ? '︿' : '﹀') + '</i></button>' +
      (T.open ? '<div class="pt-info"><div class="pt-who"><span class="pt-photo">' + esc(fio().slice(0, 1).toUpperCase()) + '</span><ul class="pt-ul"><li><i>📖</i>Дисциплина: <b>' + esc(C.S[T.s].title || C.name[T.s]) + '</b></li><li><i>🕒</i>Время тестирования: <b>' + CF.m + ' мин.</b></li><li><i>☰</i>Вид контроля: <b>' + esc(CF.kind) + '</b></li></ul></div>' +
        '<div class="pt-tm"><div class="pt-tm-l">До завершения осталось</div><div class="pt-timer pt-big">' + left + '</div><div class="pt-stat">Вы ответили на <span class="pt-blue-t">' + a + '</span> из <span class="pt-blue-t">' + N + '</span></div><button class="pt-btn pt-blue" data-pt="mode">' + (T.all ? 'По одному вопросу' : 'Показать все вопросы') + '</button></div></div>' : '') + '</section>';
  }
  function qtable(x, res) {
    var q = x.q, ru = T.s === 'cpp' && CF.ru;
    var h = '<table class="pt-tbl pt-qcap"><caption>' + txt(q.q) + (ru && q.tr ? '<div class="pt-tr">' + txt(q.tr) + '</div>' : '') + '</caption></table><table class="pt-tbl pt-qv"><tbody>';
    x.ord.forEach(function (j) {
      var v = q.v[j], id = 'pv' + x.n + '_' + j, cls = res ? (j === 0 ? ' class="pt-ok"' : j === x.a ? ' class="pt-bad"' : '') : '';
      h += '<tr' + cls + '><td class="pt-rd"><input type="radio" class="pt-radio" name="pq' + x.n + '" id="' + id + '" data-v="' + j + '" data-n="' + x.n + '"' + (x.a === j ? ' checked' : '') + (res ? ' disabled' : '') + '></td><td><label for="' + id + '">' + txt(v[0]) + (ru && v[1] ? '<div class="pt-tr">' + txt(v[1]) + '</div>' : '') + '</label></td></tr>';
    });
    return h + '</tbody></table>';
  }
  function pager() {
    return '<div class="pt-pg">' + T.it.map(function (x, i) { var c = i === T.i ? 'pt-p-cur' : x.a != null ? 'pt-p-ok' : ''; return '<a class="pt-p ' + c + '" data-pt="to" data-i="' + i + '" title="Вопрос ' + x.n + '">' + x.n + '</a>'; }).join('') + '</div>';
  }
  function draw() {
    if (!T) return; var N = T.it.length, a = answered(), all = a === N, body = crumbs(['<a data-pt="home2">Тестирование</a>', 'Прохождение тестирования']) + head();
    if (!T.all) {
      var x = T.it[T.i];
      body += '<section class="pt-card pt-pad"><div class="pt-nav"><div class="pt-navl"><button class="pt-arr" data-pt="prev" title="Предыдущий вопрос"' + (T.i ? '' : ' disabled') + '>‹</button><select class="pt-sel" data-pt-sel>' + T.it.map(function (y, i) { return '<option value="' + i + '"' + (i === T.i ? ' selected' : '') + '>Вопрос ' + y.n + '</option>'; }).join('') + '</select><button class="pt-arr" data-pt="next" title="Следующий вопрос"' + (T.i < N - 1 ? '' : ' disabled') + '>›</button></div>' + stars(x.d) + '</div>' +
        qtable(x) + '<div class="pt-bot">' + pager() + '<button class="pt-btn pt-green" data-pt="fin"' + (all ? '' : ' disabled title="Ответьте на все вопросы"') + '>Завершить</button></div></section>';
    } else {
      T.it.forEach(function (x) { body += '<section class="pt-card pt-pad"><div class="pt-nav"><div class="pt-qn">Вопрос № ' + x.n + '</div>' + stars(x.d) + '</div>' + qtable(x) + '</section>'; });
      body += '<div class="pt-end"><button class="pt-btn pt-green" data-pt="fin"' + (all ? '' : ' disabled title="Ответьте на все вопросы"') + '>Завершить</button></div>';
    }
    var y = box && box.scrollTop; shell(body); if (T.all && y) box.scrollTop = y;
    var sel = box.querySelector('[data-pt-sel]'); if (sel) sel.onchange = function () { T.i = +sel.value; draw(); };
    box.querySelectorAll('.pt-radio').forEach(function (r) { r.onchange = function () { var x = T.it[+r.getAttribute('data-n') - 1]; x.a = +r.getAttribute('data-v'); if (window.MOOD && MOOD.sfx && MOOD.sfx.tick) MOOD.sfx.tick(); draw(); }; });
  }
  function finish(auto) {
    if (!T || T.done) return; T.done = 1; T.t1 = Date.now(); stop();
    T.it.forEach(function (x) { if (x.a != null) C.rate(T.s, x.q.id, x.a === 0 ? 2 : 0); else C.rate(T.s, x.q.id, 0); });
    C.save(); result(auto);
  }

  /* ---------- 3. результат ---------- */
  function result(auto) {
    var c = [0, 0, 0, 0], r = [0, 0, 0, 0], ok = 0, N = T.it.length;
    T.it.forEach(function (x) { c[x.d]++; if (x.a === 0) { r[x.d]++; ok++; } });
    var p = Math.round(ok / N * 100), g = grade(p), dt = function (t) { var d = new Date(t); return d.toLocaleDateString('ru-RU') + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()); };
    var h = crumbs(['<a data-pt="home2">Тестирование</a>', 'Результаты']) +
      '<section class="pt-card pt-acc"><div class="pt-acc-h pt-static"><span class="pt-fio">Тестирование завершено</span></div><div class="pt-info"><div class="pt-who"><span class="pt-photo">' + esc(fio().slice(0, 1).toUpperCase()) + '</span><ul class="pt-ul"><li><h4 class="pt-h4">' + esc(fio()) + '</h4></li><li><i>📖</i>Дисциплина: <b>' + esc(C.S[T.s].title || C.name[T.s]) + '</b></li><li><i>☰</i>Вид контроля: <b>' + esc(CF.kind) + '</b></li></ul></div>' +
      '<ul class="pt-ul pt-tm2"><li><i>↺</i>Попыток: <b>1</b></li><li><i>🕒</i>Начало тестирования: <b>' + dt(T.t0) + '</b></li><li><i>🕒</i>Завершение тестирования: <b>' + dt(T.t1) + '</b></li>' + (T.away ? '<li><i>⚠</i>Переходов на другие вкладки: <b>' + T.away + '</b></li>' : '') + '</ul></div></section>' +
      (auto ? '<div class="pt-alert">Время тестирования истекло — тест завершён автоматически. Неотвеченные вопросы засчитаны как неверные.</div>' : '') +
      '<section class="pt-card pt-pad"><h4 class="pt-h4">Итоговые оценки</h4><table class="pt-tbl pt-bord pt-c"><thead><tr><th>Балл</th><th>Буквенная оценка</th><th>Цифровой эквивалент</th></tr></thead><tbody><tr><td>' + p + '</td><td>' + g[1] + '</td><td>' + g[2] + '</td></tr></tbody></table></section>' +
      '<section class="pt-card pt-pad"><h4 class="pt-h4">Результаты тестирования</h4><div class="pt-tw"><table class="pt-tbl pt-bord pt-c"><thead><tr><th colspan="3">Всего вопросов</th><th colspan="3">Из них правильно</th><th rowspan="2">Оценка за тестирование</th></tr><tr><th>простых</th><th>средних</th><th>сложных</th><th>простых</th><th>средних</th><th>сложных</th></tr></thead><tbody><tr><td>' + c[1] + '</td><td>' + c[2] + '</td><td>' + c[3] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td><td><b>' + p + '</b></td></tr></tbody></table></div>' +
      '<div class="pt-row"><button class="pt-btn pt-green" data-pt="again">Пройти ещё раз</button><button class="pt-btn pt-out" data-pt="exit">Вернуться в Учёбу</button></div></section>' +
      '<section class="pt-card pt-acc"><button class="pt-acc-h" data-pt="allq"><h4 class="pt-h4">Все вопросы</h4><i class="pt-chev">﹀</i></button><div class="pt-allq" hidden>' +
      T.it.map(function (x) { var good = x.a === 0; return '<div class="pt-rq"><div class="pt-nav"><div class="pt-qn"><span class="' + (good ? 'pt-yes' : 'pt-no') + '">' + (good ? '✓' : '✕') + '</span> Вопрос № ' + x.n + '</div>' + stars(x.d) + '</div>' + qtable(x, 1) + (!good && x.q.ex ? '<p class="pt-why">💡 ' + txt(x.q.ex.split('\n')[0]) + '</p>' : '') + '</div>'; }).join('') + '</div></section>';
    shell(h);
    if (window.MOOD && MOOD.sfx) { var f = p >= 50 ? MOOD.sfx.win || MOOD.sfx.ok : MOOD.sfx.bad || MOOD.sfx.no; if (f) try { f(); } catch (e) { } }
  }

  var ACT = {
    exit: function () { if (T && !T.done) return confirmPt('Выйти? Тест не будет засчитан.', function () { T = null; close(); }); T = null; close(); },
    home: function () { ACT.exit(); }, home2: function () { if (T && !T.done) return confirmPt('Вы действительно хотите прервать тестирование?', function () { T = null; list(); }); T = null; list(); },
    menu: function () { ACT.home2(); },
    rules: function () { modal('<h4 class="pt-h4">Правила прохождения тестирования и верификации</h4><p>В настоящем Платонусе на протяжении всего тестирования ведётся съёмка с веб-камеры и запись звука, фото сверяется с личной карточкой. Перед компьютером должен быть только тестируемый. Система следит за открытием других вкладок и запуском сторонних программ; тест проходят в полноэкранном режиме.</p><p>Здесь камера не включается. Но уход на другую вкладку засчитывается как нарушение — привыкай не переключаться.</p><p>Кнопка «Завершить» станет активной, только когда ответишь на все вопросы. За 5 минут до конца появится предупреждение, по истечении времени тест завершится сам.</p>'); },
    opts: function () { var o = box.querySelector('.pt-opts'); o.hidden = !o.hidden; },
    go: function () { confirmPt('Вы действительно хотите пройти тестирование?', function () { try { if (document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(function () { }); } catch (e) { } start(); }); },
    acc: function () { T.open = !T.open; draw(); },
    mode: function () { T.all = !T.all; draw(); },
    prev: function () { if (T.i) { T.i--; draw(); } }, next: function () { if (T.i < T.it.length - 1) { T.i++; draw(); } },
    to: function (b) { T.i = +b.getAttribute('data-i'); draw(); },
    fin: function (b) { if (b.disabled) return; confirmPt('Вы действительно хотите завершить данное тестирование?', function () { finish(0); }); },
    again: function () { T = null; list(); },
    allq: function (b) { var a = box.querySelector('.pt-allq'); a.hidden = !a.hidden; b.querySelector('.pt-chev').textContent = a.hidden ? '﹀' : '︿'; }
  };
  function close() { stop(); if (box) { box.remove(); box = null; } document.body.classList.remove('pt-on'); try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) { } }
  PT.open = function (s) { if (!C.S[s] || !pool(s).length && !C.S[s].q.length) return U.toast('Для этого предмета нет тестов'); PT.s = s; T = null; list(); };
  /* клавиши: ← → по вопросам, 1–5 — вариант (по порядку на экране) */
  document.addEventListener('keydown', function (e) {
    if (!box || !T || T.done || e.target.tagName === 'SELECT' || box.querySelector('.pt-modal')) return;
    if (e.key === 'ArrowLeft') ACT.prev(); else if (e.key === 'ArrowRight') ACT.next();
    else if (!T.all && /^[1-5]$/.test(e.key)) { var x = T.it[T.i], j = x.ord[+e.key - 1]; if (j != null) { x.a = j; draw(); } }
    else return; e.preventDefault(); e.stopPropagation();
  }, true);
})();
