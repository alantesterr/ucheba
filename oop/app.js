/* 📘 Курс ООП в C++Builder — навигация, главы, проигрыватель, практика с проверкой, тесты из базы. */
(function () {
  'use strict';
  var esc = BSim.esc, $ = function (s, r) { return (r || document).querySelector(s); }, app = $('#app');
  var ST = JSON.parse(localStorage.getItem('oop-course') || '{}'); ST.done = ST.done || {};
  var save = function () { localStorage.setItem('oop-course', JSON.stringify(ST)); };
  var mark = function (n, k, v) { (ST.done[n] = ST.done[n] || {})[k] = v == null ? 1 : v; save(); };
  var QB = null, TOP = null; fetch('../data/cpp.json?v=2').then(function (r) { return r.json(); }).then(function (d) { QB = d.q; TOP = d.topics; if (/\/(quiz|lec)$/.test(location.hash)) route(); }).catch(function () { QB = []; TOP = []; });
  var CH = window.OOP_CHAPTERS;
  var hlc = function (code) { return '<pre class="c">' + BSim.hl(code) + '</pre>'; };
  window.OOPC = { hlc: hlc };

  /* ---------- проверки практики ---------- */
  var K = {
    all: function (P) { return Object.keys(P.units).map(function (u) { return P.units[u]; }).join('\n').replace(/\/\/.*$/gm, '').replace(/\b[A-Z]\w*\s*\*\s*\w+\s*(?=[;),])/g, ''); },
    comps: function (P, t, f) { var r = []; P.forms.forEach(function (F) { if (f && F.name !== f) return; F.comps.forEach(function (c) { if (!t || c.type === t) r.push(c); }); }); return r; },
    has: function (P, t, n, f) { return K.comps(P, t, f).length >= (n || 1); },
    prop: function (P, t, p, re, f) { return K.comps(P, t, f).some(function (c) { return re.test(BSim.propOf(c, p)); }); },
    ev: function (P, t, e, f) { return K.comps(P, t, f).some(function (c) { return !!c.events[e]; }); },
    code: function (P, re) { return re.test(K.all(P)); },
    forms: function (P, n) { return P.forms.length >= n; }
  };
  window.OOPK = K;

  /* ---------- главная ---------- */
  function home() {
    var dn = function (c) { var d = ST.done[c.n] || {}; return (d.lec ? 1 : 0) + (d.demo ? 1 : 0) + (d.task ? 1 : 0) + (d.umkd ? 1 : 0) + (d.quiz != null ? 1 : 0); };
    app.innerHTML = '<div class="wrap home"><h2>ООП в C++Builder 6 — с нуля до среза</h2><p class="lead">Темы 7–15 из УМКД. Теория рядом с практикой: смотришь, как это делается в Builder, потом делаешь сам в тренажёре и проверяешь себя тестами из базы преподавателя.</p>' +
      '<div class="how"><b>Как проходить каждую тему</b><ol><li><b>Теория</b> — коротко, по-простому, с английскими терминами (на тестах они на английском).</li><li><b>Смотри в Builder</b> — анимация: курсор сам кидает компоненты, меняет свойства, создаёт события, пишет код и запускает программу. Под каждым шагом — «почему так».</li><li><b>Сделай сам</b> — та же среда, но руками; галочки сами отмечаются, когда шаг сделан. F9 — запуск, программа реально работает.</li><li><b>Вопросы УМКД</b> — все вопросы экзамена по теме с ответами (можно в режиме карточек).</li><li><b>Тест</b> — вопросы из нашей базы, разбор каждого варианта, работа над ошибками.</li><li>Если что-то непонятно — <b>Лекция подробно</b>: полная лекция с нуля.</li></ol><p style="margin:6px 0 0">Тренажёр копирует C++Builder 6: те же палитра, Object Inspector (Properties / Events), Unit1.cpp и Unit1.h, F9, F12, Alt+F11. То, что научишься делать здесь, так же делается в настоящем Builder.</p></div>' +
      '<div class="chs">' + CH.map(function (c) { var d = dn(c); return '<div class="ch" data-go="' + c.n + '"><b>Тема ' + c.n + '</b><h3>' + esc(c.title) + '</h3><p>' + esc(c.short) + '</p>' + (d ? '<span class="dn">' + '●'.repeat(d) + '○'.repeat(5 - d) + '</span>' : '') + '</div>'; }).join('') + '</div></div>';
    app.querySelectorAll('[data-go]').forEach(function (x) { x.onclick = function () { location.hash = '#/' + x.getAttribute('data-go') + '/theory'; }; });
  }

  /* ---------- глава ---------- */
  var sim = null, play = null;
  function chapter(n, part) {
    var c = CH.filter(function (x) { return x.n === n; })[0]; if (!c) return home();
    if (sim && sim.runtime) sim.stop();
    var parts = [['theory', '📖 Теория'], ['lec', '📚 Лекция подробно'], ['demo', '🎬 Смотри в Builder'], ['task', '🛠 Сделай сам'], ['umkd', '❓ Вопросы УМКД'], ['quiz', '✅ Тест']], d = ST.done[n] || {};
    var i = CH.indexOf(c), prev = CH[i - 1], next = CH[i + 1];
    app.innerHTML = '<div class="wrap"><div class="ctop"><button class="btn" data-h>← Все темы</button><h2>Тема ' + n + '. ' + esc(c.title) + '</h2>' + (prev ? '<button class="btn" data-n="' + prev.n + '">← ' + prev.n + '</button>' : '') + (next ? '<button class="btn" data-n="' + next.n + '">' + next.n + ' →</button>' : '') + '</div>' +
      '<div class="steps">' + parts.map(function (p) { var ok = p[0] === 'demo' ? d.demo : p[0] === 'task' ? d.task : p[0] === 'quiz' ? d.quiz != null : p[0] === 'lec' ? d.lec : p[0] === 'umkd' ? d.umkd : d.th; return '<span data-p="' + p[0] + '" class="' + (p[0] === part ? 'on' : '') + (ok ? ' ok' : '') + '">' + p[1] + '</span>'; }).join('') + '</div><div id="body"></div></div>';
    app.querySelector('[data-h]').onclick = function () { location.hash = '#/'; };
    app.querySelectorAll('[data-n]').forEach(function (b) { b.onclick = function () { location.hash = '#/' + b.getAttribute('data-n') + '/theory'; }; });
    app.querySelectorAll('[data-p]').forEach(function (b) { b.onclick = function () { location.hash = '#/' + n + '/' + b.getAttribute('data-p'); }; });
    var body = $('#body');
    if (part === 'lec') lecture(c, body);
    else if (part === 'umkd') umkd(c, body);
    else if (part === 'theory') { body.innerHTML = c.theory() + '<div class="sec ai"><b>Непонятно?</b> Открой «📚 Лекция подробно» — там тема разобрана с нуля и с примерами. Или спроси ИИ: <button class="btn" data-ai>📋 Скопировать вопрос для ИИ</button> <span class="mut" data-aiok></span></div><div class="sec" style="text-align:center"><button class="btn p" data-nx>Дальше: смотреть, как это делается в Builder →</button></div>';
      body.querySelector('[data-ai]').onclick = function () { var u = (window.OOP_UMKD || {})[n] || [], txt = 'Ты терпеливый преподаватель C++ (Borland C++Builder 6, ООП). Объясни мне простыми словами, с примерами кода для C++Builder 6 и аналогиями из жизни, тему «' + c.title + '». Я студент, готовлюсь к тестам (вопросы на английском). Пройди по вопросам из программы курса и на каждый дай короткий ответ и пример:\n' + u.map(function (q, i) { return (i + 1) + '. ' + q[0]; }).join('\n') + '\nВ конце дай 5 тестовых вопросов с вариантами ответов на английском для самопроверки.'; try { navigator.clipboard.writeText(txt); body.querySelector('[data-aiok]').textContent = 'Скопировано — вставь в ChatGPT или Claude.'; } catch (e) { prompt('Скопируй:', txt); } }; mark(n, 'th'); if (c.after) c.after(body); body.querySelector('[data-nx]').onclick = function () { location.hash = '#/' + n + '/demo'; }; window.scrollTo(0, 0); }
    else if (part === 'demo') demo(c, body);
    else if (part === 'task') task(c, body, 0);
    else quiz(c, body);
  }

  /* ---------- подробная лекция (из data/cpp.json) ---------- */
  function md(s) {
    var out = [], L = String(s).split('\n'), i = 0, inl = function (x) { return esc(x).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|\W)_([^_]+)_(?=\W|$)/g, '$1<i>$2</i>'); };
    while (i < L.length) {
      var l = L[i];
      if (/^```/.test(l)) { var code = []; i++; while (i < L.length && !/^```/.test(L[i])) code.push(L[i++]); i++; out.push(hlc(code.join('\n'))); continue; }
      if (/^\s*\|/.test(l)) { var rows = []; while (i < L.length && /^\s*\|/.test(L[i])) rows.push(L[i++]); rows = rows.filter(function (r) { return !/^\s*\|[\s:|-]+\|\s*$/.test(r); }).map(function (r) { return r.trim().replace(/^\||\|$/g, '').split('|').map(function (x) { return x.trim(); }); }); out.push('<table class="t">' + rows.map(function (r, k) { return '<tr>' + r.map(function (x) { return k ? '<td>' + inl(x) + '</td>' : '<th>' + inl(x) + '</th>'; }).join('') + '</tr>'; }).join('') + '</table>'); continue; }
      if (/^\s*([-*•]|\d+[.)])\s+/.test(l)) { var ol = /^\s*\d/.test(l), it = []; while (i < L.length && /^\s*([-*•]|\d+[.)])\s+/.test(L[i])) it.push(L[i++].replace(/^\s*([-*•]|\d+[.)])\s+/, '')); out.push((ol ? '<ol>' : '<ul>') + it.map(function (x) { return '<li>' + inl(x) + '</li>'; }).join('') + (ol ? '</ol>' : '</ul>')); continue; }
      var h = l.match(/^(#{1,4})\s+(.*)/); if (h) { out.push('<h' + (h[1].length + 2) + '>' + inl(h[2]) + '</h' + (h[1].length + 2) + '>'); i++; continue; }
      if (/^>\s?/.test(l)) { out.push('<div class="tip">' + inl(l.replace(/^>\s?/, '')) + '</div>'); i++; continue; }
      if (l.trim()) out.push('<p>' + inl(l) + '</p>'); i++;
    }
    return out.join('');
  }
  function lecture(c, body) {
    if (!TOP) { body.innerHTML = '<div class="sec">Загружаю лекцию…</div>'; return; }
    var tp = TOP.filter(function (x) { return x.n === c.n; })[0];
    if (!tp || !tp.secs) { body.innerHTML = '<div class="sec">Лекции по этой теме нет.</div>'; return; }
    body.innerHTML = '<div class="sec"><h3>Лекция ' + c.n + '. ' + esc(tp.t) + '</h3><p>Полная лекция по теме — та же, что на сайте в разделе «Лекции». Разделы открываются по щелчку. Начни с «🐣 С нуля», если тема совсем непонятна.</p><div class="toc">' + tp.secs.map(function (s, i) { return '<a href="#" data-s="' + i + '">' + esc(s.t) + '</a>'; }).join('') + '</div></div>' +
      tp.secs.map(function (s, i) { return '<details class="sec lec" id="ls' + i + '"' + (i < 2 ? ' open' : '') + '><summary><b>' + esc(s.t) + '</b></summary>' + md(s.md) + '</details>'; }).join('');
    body.querySelectorAll('[data-s]').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); var d = $('#ls' + a.getAttribute('data-s')); d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'start' }); }; });
    mark(c.n, 'lec'); window.scrollTo(0, 0);
  }

  /* ---------- вопросы УМКД с разбором ---------- */
  function umkd(c, body) {
    var U = (window.OOP_UMKD || {})[c.n] || [], hide = !!ST.cards;
    var draw = function () {
      body.innerHTML = '<div class="sec"><h3>Вопросы УМКД к экзамену — тема ' + c.n + '</h3><p>Это официальный список вопросов (midterm 2 и final). На каждый — короткий ответ, который можно сказать или выбрать на тесте, и пояснение с примером.</p><label class="sw2"><input type="checkbox" data-cards' + (hide ? ' checked' : '') + '> Режим карточек: прятать ответы (проверь себя, потом щёлкни по вопросу)</label></div>' +
        U.map(function (q, i) { return '<div class="sec uq' + (hide ? ' hid' : '') + '" data-u="' + i + '"><div class="q"><b>' + (i + 1) + '. ' + esc(q[0]) + '</b><span class="en">' + esc(q[1]) + '</span></div><div class="a"><div class="ok-box"><b>Ответ:</b> ' + q[2] + '</div>' + (q[3] ? '<p class="more">💡 ' + q[3] + '</p>' : '') + '</div></div>'; }).join('');
      body.querySelector('[data-cards]').onchange = function (e) { ST.cards = e.target.checked; save(); hide = ST.cards; draw(); };
      body.querySelectorAll('.uq').forEach(function (x) { x.onclick = function (e) { if (e.target.closest('a,input')) return; x.classList.toggle('hid', false); }; });
    };
    draw(); mark(c.n, 'umkd'); window.scrollTo(0, 0);
  }

  /* ---------- демонстрация ---------- */
  function demo(c, body) {
    var D = c.demo; body.innerHTML = (D.intro ? '<div class="sec">' + D.intro + '</div>' : '') + '<div class="player"><div class="say"><div class="n"></div><div class="tx"></div><div class="ctl"><button class="btn" data-b>◀</button><button class="btn p" data-f>Следующий шаг ▶</button><button class="btn" data-a>▶▶ Всё подряд</button><button class="btn" data-r>↺</button></div><div class="bar"><i></i></div><div class="why"></div></div><div class="simbox"></div></div>';
    sim = new BSim.Sim(body.querySelector('.simbox'), { project: D.project }); sim.demoLock = true; sim.locked = true;
    var k = 0, busy = false, auto = false, steps = D.steps;
    var show = function () {
      var st = steps[Math.min(k, steps.length - 1)];
      body.querySelector('.n').textContent = k >= steps.length ? 'Готово!' : 'Шаг ' + (k + 1) + ' из ' + steps.length;
      body.querySelector('.tx').innerHTML = k >= steps.length ? (D.end || 'Демонстрация закончена. Можешь сам пощёлкать в среде (F9 — запуск), потом переходи к «Сделай сам».') : st.t;
      body.querySelector('.why').innerHTML = k < steps.length && st.why ? '💡 ' + st.why : '';
      body.querySelector('.bar i').style.width = (k / steps.length * 100) + '%';
      body.querySelector('[data-f]').textContent = k >= steps.length ? 'Дальше: сделай сам →' : (k === 0 ? 'Начать ▶' : 'Следующий шаг ▶');
    };
    var acts = function (st) { return st.do ? st.do : st.a ? [st] : []; };
    var go = async function () {
      if (busy) return; if (k >= steps.length) { mark(c.n, 'demo'); location.hash = '#/' + c.n + '/task'; return; }
      busy = true; var st = steps[k]; show(); sim.hlArea(st.hl || null);
      for (var a of acts(st)) await sim.doStep(a, false);
      k++; busy = false; show(); if (k >= steps.length) { mark(c.n, 'demo'); sim.demoLock = false; if (!sim.runtime) sim.locked = false; sim.hlArea(null); }
      if (auto && k < steps.length) { await BSim.wait(900); go(); } else auto = false;
    };
    var jump = async function (to) { if (busy) return; busy = true; if (sim.runtime) sim.stop(); sim.load(D.project); sim.locked = true; sim.demoLock = true; for (var i = 0; i < to; i++) for (var a of acts(steps[i])) if (a.a !== 'run') await sim.doStep(a, true); k = to; busy = false; sim.hlArea(steps[k] && steps[k].hl || null); show(); };
    body.querySelector('[data-f]').onclick = go;
    body.querySelector('[data-a]').onclick = function () { auto = true; go(); };
    body.querySelector('[data-b]').onclick = function () { if (k > 0) jump(k - 1); };
    body.querySelector('[data-r]').onclick = function () { jump(0); };
    show(); body.querySelector('.tx').innerHTML = (D.first || 'Нажми «Начать» — курсор сам всё сделает, а здесь будет объяснение каждого шага.');
  }

  /* ---------- практика ---------- */
  function task(c, body, ti) {
    var tasks = c.tasks, t = tasks[ti];
    body.innerHTML = (tasks.length > 1 ? '<div class="steps">' + tasks.map(function (x, i) { return '<span data-t="' + i + '" class="' + (i === ti ? 'on' : '') + ((ST.done[c.n] || {})['t' + i] ? ' ok' : '') + '">' + esc(x.title) + '</span>'; }).join('') + '</div>' : '') +
      '<div class="player"><div class="say"><div class="task"><b>' + esc(t.title) + '</b><div class="cond">' + t.cond + (t.en ? '<span class="en">' + esc(t.en) + '</span>' : '') + '</div></div><ul class="chk">' + t.checks.map(function (x, i) { return '<li data-k="' + i + '">' + x[0] + '</li>'; }).join('') + '</ul><div class="ctl"><button class="btn g" data-run>▶ Запустить (F9)</button><button class="btn" data-reset>↺ Сначала</button></div>' + (t.hint ? '<details class="sol"><summary>Подсказка</summary><div>' + t.hint + '</div></details>' : '') + '<details class="sol"><summary>Показать решение</summary>' + hlc(t.sol) + (t.solNote ? '<p>' + t.solNote + '</p>' : '') + '</details></div><div class="simbox"></div></div>';
    body.querySelectorAll('[data-t]').forEach(function (b) { b.onclick = function () { task(c, body, +b.getAttribute('data-t')); }; });
    var key = 'oop-task-' + c.n + '-' + ti, saved = localStorage.getItem(key);
    sim = new BSim.Sim(body.querySelector('.simbox'), { project: saved ? JSON.parse(saved) : t.project });
    if (t.installed) t.installed.forEach(function (x) { sim.installed[x] = 1; }); sim.rPal();
    var ran = false;
    var check = function () {
      var P = sim.json(), all = true;
      t.checks.forEach(function (x, i) { var ok = false; try { ok = !!x[1](P, K, ran); } catch (e) { } body.querySelector('[data-k="' + i + '"]').classList.toggle('ok', ok); if (!ok) all = false; });
      if (all && !(ST.done[c.n] || {})['t' + ti]) { mark(c.n, 't' + ti); mark(c.n, 'task'); sim.msg('🎉 Все пункты выполнены! Задача решена.'); }
      localStorage.setItem(key, JSON.stringify(P));
    };
    sim.on('change', check); sim.on('run', function () { ran = true; setTimeout(check, 50); }); sim.on('menu', function (a) { if (t.onMenu) t.onMenu(a, sim); });
    body.querySelector('[data-run]').onclick = function () { sim.runApp(); };
    body.querySelector('[data-reset]').onclick = function () { if (!confirm('Начать задачу заново? Всё сделанное в ней сотрётся.')) return; localStorage.removeItem(key); task(c, body, ti); };
    check();
  }

  /* ---------- тест ---------- */
  function quiz(c, body, mode) {
    if (!QB) { body.innerHTML = '<div class="sec">Загружаю вопросы…</div>'; return; }
    mode = mode || 'rnd';
    var pool = QB.filter(function (q) { return q.t === c.n && q.v && q.v.length > 1; }), base = pool.filter(function (q) { return q.base; });
    var bad = JSON.parse(localStorage.getItem('oop-bad') || '{}'), badIds = Object.keys(bad).filter(function (k) { return bad[k] === c.n; });
    var pick = mode === 'all' ? shuffle(pool) : mode === 'bad' ? shuffle(pool.filter(function (q) { return badIds.indexOf(q.id) >= 0; })) : shuffle(base.length >= 8 ? base : pool).slice(0, 8);
    var right = 0, answered = 0;
    body.innerHTML = '<div class="sec"><h3>Тест по теме ' + c.n + '</h3><p>Вопросы из базы преподавателя (по теме ' + pool.length + '). После ответа — разбор <b>каждого</b> варианта: почему верно и почему остальные — ловушки.</p><div class="modes"><button class="btn' + (mode === 'rnd' ? ' p' : '') + '" data-m="rnd">8 случайных</button><button class="btn' + (mode === 'all' ? ' p' : '') + '" data-m="all">Все ' + pool.length + ' по теме</button><button class="btn' + (mode === 'bad' ? ' p' : '') + '" data-m="bad"' + (badIds.length ? '' : ' disabled') + '>Мои ошибки (' + badIds.length + ')</button></div></div>' +
      (pick.length ? '' : '<div class="sec">Ошибок по этой теме нет 👍</div>') +
      pick.map(function (q, i) { var o = shuffle(q.v.map(function (v, k) { return [v, k]; })); return '<div class="qz" data-q="' + i + '" data-id="' + q.id + '"><div class="q">' + (i + 1) + '. ' + esc(q.q) + (q.tr ? '<span class="en">' + esc(q.tr) + '</span>' : '') + '</div>' + o.map(function (x) { var why = x[1] === 0 ? (q.why || '') : (q.wo && q.wo[x[1] - 1] || ''); return '<button class="o" data-k="' + x[1] + '">' + esc(x[0][0]) + (x[0][1] && x[0][1] !== x[0][0] ? ' <span class="en">— ' + esc(x[0][1]) + '</span>' : '') + (why ? '<span class="w" hidden>' + (x[1] === 0 ? '✔ ' : '✘ ') + esc(why) + '</span>' : '') + '</button>'; }).join('') + '<div class="ex" hidden>' + esc(q.ex || '').replace(/\n/g, '<br>') + (q.src && q.src[1] ? '<br><span class="mut">Вопрос УМКД: ' + esc(q.src[1]) + '</span>' : '') + '</div></div>'; }).join('') +
      '<div class="sec"><span class="score"></span> <button class="btn" data-again>Новый набор вопросов</button></div>';
    body.querySelectorAll('[data-m]').forEach(function (b) { b.onclick = function () { quiz(c, body, b.getAttribute('data-m')); }; });
    body.querySelectorAll('.qz').forEach(function (b) {
      b.querySelectorAll('.o').forEach(function (o) { o.onclick = function () { if (b.dataset.done) return; b.dataset.done = 1; var ok = o.getAttribute('data-k') === '0', id = b.getAttribute('data-id'); o.classList.add(ok ? 'ok' : 'no'); if (!ok) b.querySelector('[data-k="0"]').classList.add('ok'); b.querySelectorAll('.w').forEach(function (w) { w.hidden = false; }); b.querySelector('.ex').hidden = false; answered++; if (ok) { right++; if (mode === 'bad') delete bad[id]; } else bad[id] = c.n; localStorage.setItem('oop-bad', JSON.stringify(bad)); body.querySelector('.score').textContent = 'Верно: ' + right + ' из ' + answered + (answered === pick.length ? ' — готово!' : ''); if (answered === pick.length) mark(c.n, 'quiz', right); }; });
    });
    body.querySelector('[data-again]').onclick = function () { quiz(c, body, mode); window.scrollTo(0, 0); };
  }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function route() { var m = location.hash.match(/^#\/(\d+)(?:\/(\w+))?/); if (m) chapter(+m[1], m[2] || 'theory'); else home(); }
  window.addEventListener('hashchange', route); route();
})();
