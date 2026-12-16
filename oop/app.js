/* 📘 Курс ООП в C++Builder — навигация, главы, проигрыватель, практика с проверкой, тесты из базы. */
(function () {
  'use strict';
  var esc = BSim.esc, $ = function (s, r) { return (r || document).querySelector(s); }, app = $('#app');
  var ST = JSON.parse(localStorage.getItem('oop-course') || '{}'); ST.done = ST.done || {};
  var save = function () { localStorage.setItem('oop-course', JSON.stringify(ST)); };
  var mark = function (n, k, v) { (ST.done[n] = ST.done[n] || {})[k] = v == null ? 1 : v; save(); };
  var QB = null, TOP = null, READY = fetch('../data/cpp.json?v=5').then(function (r) { return r.json(); }).then(function (d) { QB = d.q; TOP = d.topics; if (/\/(quiz|lec|umkd)(\/|$)|^#\/exam/.test(location.hash)) route(); return d; }).catch(function () { var b = document.getElementById('body'); if (b && /\/(quiz|lec|umkd)(\/|$)/.test(location.hash)) b.innerHTML = '<div class="sec">Не удалось загрузить лекции и тесты (нет интернета?). <button class="btn p" onclick="location.reload()">Попробовать ещё раз</button></div>'; });
  var CH = window.OOP_CHAPTERS;
  var hlc = function (code) { return '<pre class="c">' + BSim.hl(code) + '</pre>'; };
  window.OOPC = { hlc: hlc, ready: READY, esc: esc };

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
    var dn = function (c) { var d = ST.done[c.n] || {}; return (d.lec ? 1 : 0) + (d.demo ? 1 : 0) + (d.task ? 1 : 0) + (d.quiz != null ? 1 : 0); };
    app.innerHTML = '<div class="wrap home"><h2>ООП в C++Builder 6 — с нуля до среза</h2><p class="lead">Темы 7–15 из УМКД. Теория рядом с практикой: смотришь, как это делается в Builder, потом делаешь сам в тренажёре и проверяешь себя тестами из базы преподавателя.</p>' +
      '<div class="how"><b>Как проходить каждую тему</b><ol><li><b>Теория</b> — коротко, по-простому, с английскими терминами (на тестах они на английском).</li><li><b>Смотри в Builder</b> — анимация: курсор сам кидает компоненты, меняет свойства, создаёт события, пишет код и запускает программу. Под каждым шагом — «почему так».</li><li><b>Сделай сам</b> — та же среда, но руками; галочки сами отмечаются, когда шаг сделан. F9 — запуск, программа реально работает.</li><li><b>Тест</b> — вопросы из нашей базы, разбор каждого варианта, работа над ошибками.</li><li>Если что-то непонятно — <b>Лекция подробно</b>: полная лекция с нуля, с мини-окошками, где всё можно потрогать, а в конце — все вопросы УМКД с ответами.</li></ol><p style="margin:6px 0 0">Тренажёр копирует C++Builder 6: те же палитра, Object Inspector (Properties / Events), Unit1.cpp и Unit1.h, F9, F12, Alt+F11. То, что научишься делать здесь, так же делается в настоящем Builder.</p></div>' +
      '<div class="exb" data-exam><div><b>📝 Пробный экзамен — как в Платонусе</b><span>25 вопросов по темам 7–15 на английском, 40 минут. Тот же экзамен, что в библиотеке «Учёба»: звёзды сложности, номера вопросов, «Завершить», итоговая таблица.</span></div><button class="btn p">Начать →</button></div>' +
      '<a class="exb" href="umkd-tests.html" style="text-decoration:none;color:inherit"><div><b>📋 Подготовка по УМКД — вопросы и тесты к ним</b><span>Все вопросы УМКД тем 1–15 как в программе курса. Нажимаешь на вопрос — открываются тесты к нему (база, доп), сам выбираешь ответ и сразу видишь, верно или нет. Лупа переводит слово за 3 секунды.</span></div><span class="btn p">Открыть →</span></a>' +
      '<div class="chs">' + CH.map(function (c) { var d = dn(c); return '<div class="ch" data-go="' + c.n + '"><b>Тема ' + c.n + '</b><h3>' + esc(c.title) + '</h3><p>' + esc(c.short) + '</p>' + (d ? '<span class="dn">' + '●'.repeat(d) + '○'.repeat(4 - d) + '</span>' : '') + '</div>'; }).join('') + '</div></div>';
    app.querySelectorAll('[data-go]').forEach(function (x) { x.onclick = function () { location.hash = '#/' + x.getAttribute('data-go') + '/theory'; }; });
    app.querySelector('[data-exam]').onclick = function () { location.href = '../platonus.html?s=cpp&t=7-15&n=25&m=40&from=lib&back=oop'; };
  }

  /* ---------- глава ---------- */
  var sim = null, DGEN = 0;
  function chapter(n, part, arg) {
    var c = CH.filter(function (x) { return x.n === n; })[0]; if (!c) return home();
    DGEN++; if (sim && sim.runtime) sim.stop();
    var parts = [['theory', '📖 Теория'], ['lec', '📚 Лекция подробно'], ['demo', '🎬 Смотри в Builder'], ['task', '🛠 Сделай сам'], ['quiz', '✅ Тест']], d = ST.done[n] || {};
    if (c.video && window.OOP_VID) parts.unshift(['video', '🎥 Видеоурок']);
    var i = CH.indexOf(c), prev = CH[i - 1], next = CH[i + 1];
    app.innerHTML = '<div class="wrap"><div class="ctop"><button class="btn" data-h>← Все темы</button><h2>Тема ' + n + '. ' + esc(c.title) + '</h2>' + (prev ? '<button class="btn" data-n="' + prev.n + '">← ' + prev.n + '</button>' : '') + (next ? '<button class="btn" data-n="' + next.n + '">' + next.n + ' →</button>' : '') + '</div>' +
      '<div class="steps">' + parts.map(function (p) { var ok = p[0] === 'demo' ? d.demo : p[0] === 'task' ? d.task : p[0] === 'quiz' ? d.quiz != null : p[0] === 'lec' ? d.lec : p[0] === 'umkd' ? d.umkd : d.th; return '<span data-p="' + p[0] + '" class="' + (p[0] === part ? 'on' : '') + (ok ? ' ok' : '') + '">' + p[1] + '</span>'; }).join('') + '</div><div id="body"></div></div>';
    app.querySelector('[data-h]').onclick = function () { location.hash = '#/'; };
    app.querySelectorAll('[data-n]').forEach(function (b) { b.onclick = function () { location.hash = '#/' + b.getAttribute('data-n') + '/theory'; }; });
    app.querySelectorAll('[data-p]').forEach(function (b) { b.onclick = function () { location.hash = '#/' + n + '/' + b.getAttribute('data-p'); }; });
    var body = $('#body');
    if (part === 'lec' || part === 'umkd') lecture(c, body, part === 'umkd', arg);
    else if (part === 'theory') { body.innerHTML = '<div class="sec newb">🧰 <b>Совсем новичок?</b> Слова <code>*</code>, <code>-&gt;</code>, <code>new</code>, <code>::</code>, <code>cout</code> непонятны? Сначала открой <a href="#/' + n + '/lec">«🔤 Слова темы и 🧰 Минимум C++»</a> — это 5 минут, потом всё пойдёт легче.</div>' + c.theory() + '<div class="sec ai"><b>Непонятно?</b> Открой «📚 Лекция подробно» — там тема разобрана с нуля и с примерами. Или спроси ИИ: <button class="btn" data-ai>📋 Скопировать вопрос для ИИ</button> <span class="mut" data-aiok></span></div><div class="sec" style="text-align:center"><button class="btn p" data-nx>Дальше: смотреть, как это делается в Builder →</button></div>';
      if (window.OOP_MINI) OOP_MINI.mount(body, n, 'th');
      body.querySelector('[data-ai]').onclick = function () { var u = (window.OOP_UMKD || {})[n] || [], txt = 'Ты терпеливый преподаватель C++ (Borland C++Builder 6, ООП). Объясни мне простыми словами, с примерами кода для C++Builder 6 и аналогиями из жизни, тему «' + c.title + '». Я студент, готовлюсь к тестам (вопросы на английском). Пройди по вопросам из программы курса и на каждый дай короткий ответ и пример:\n' + u.map(function (q, i) { return (i + 1) + '. ' + q[0]; }).join('\n') + '\nВ конце дай 5 тестовых вопросов с вариантами ответов на английском для самопроверки.'; try { navigator.clipboard.writeText(txt); body.querySelector('[data-aiok]').textContent = 'Скопировано — вставь в ChatGPT или Claude.'; } catch (e) { prompt('Скопируй:', txt); } }; mark(n, 'th'); if (c.after) c.after(body); body.querySelector('[data-nx]').onclick = function () { location.hash = '#/' + n + '/demo'; }; window.scrollTo(0, 0); }
    else if (part === 'demo') demo(c, body);
    else if (part === 'video' && window.OOP_VID) OOP_VID.render(c, body);
    else if (part === 'task') task(c, body, Math.min(+arg || 0, c.tasks.length - 1));
    else quiz(c, body);
  }

  /* ---------- подробная лекция (из data/cpp.json) ---------- */
  var LAT = /\(([^()А-Яа-яЁё]*[A-Za-z][^()А-Яа-яЁё]*)\)/g;
  function pair(en, ru, cls) { return '<div class="pair' + (cls ? ' ' + cls : '') + '"><div class="pe">' + en + '</div>' + (ru ? '<div class="pr">' + ru + '</div>' : '') + '</div>'; }
  window.OOPC.pair = pair;
  function md(s) {
    var out = [], L = String(s).split('\n'), i = 0, inl = function (x) { return esc(x).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|\W)_([^_]+)_(?=\W|$)/g, '$1<i>$2</i>'); };
    while (i < L.length) {
      var l = L[i];
      if (/^```/.test(l)) { var code = []; i++; while (i < L.length && !/^```/.test(L[i])) code.push(L[i++]); i++; out.push(hlc(code.join('\n'))); continue; }
      if (/^\s*\|/.test(l)) { var rows = []; while (i < L.length && /^\s*\|/.test(L[i])) rows.push(L[i++]); rows = rows.filter(function (r) { return !/^\s*\|[\s:|-]+\|\s*$/.test(r); }).map(function (r) { return r.trim().replace(/^\||\|$/g, '').split('|').map(function (x) { return x.trim(); }); }); out.push('<table class="t">' + rows.map(function (r, k) { return '<tr>' + r.map(function (x) { return k ? '<td>' + inl(x) + '</td>' : '<th>' + inl(x) + '</th>'; }).join('') + '</tr>'; }).join('') + '</table>'); continue; }
      if (/^\s*([-*•]|\d+[.)])\s+/.test(l)) { var ol = /^\s*\d/.test(l), it = []; while (i < L.length && /^\s*([-*•]|\d+[.)])\s+/.test(L[i])) it.push(L[i++].replace(/^\s*([-*•]|\d+[.)])\s+/, '')); out.push((ol ? '<ol>' : '<ul>') + it.map(function (x) { return '<li>' + inl(x) + '</li>'; }).join('') + (ol ? '</ol>' : '</ul>')); continue; }
      var h = l.match(/^(#{1,4})\s+(.*)/); if (h) { out.push('<h' + (h[1].length + 2) + '>' + inl(h[2]) + '</h' + (h[1].length + 2) + '>'); i++; continue; }
      var CY = /[А-Яа-яЁё]/, nx = L[i + 1] || '';
      if (l.trim() && !CY.test(l) && (l.match(/[A-Za-z]+/g) || []).length >= 4 && !/^\s*([-*•|>!#`]|\d+[.)])/.test(l) && CY.test(nx) && !/^\s*([-*•|>!#`]|\d+[.)])/.test(nx)) { out.push(pair('<span class="tg">EN</span>' + inl(l), inl(nx))); i += 2; continue; }
      var kt = l.match(/^!\s*Как в тесте:\s*(.+)/);
      if (kt) { var prev = out.length && /^<p>/.test(out[out.length - 1]) ? out.pop().replace(/^<p>|<\/p>$/g, '') : ''; out.push(pair('<span class="tg">EN</span>' + inl(kt[1]), prev, 'test')); i++; continue; }
      if (/^!\s/.test(l)) { var nt = []; while (i < L.length && /^!\s/.test(L[i])) nt.push(inl(L[i++].replace(/^!\s+/, ''))); out.push('<div class="lnote">' + nt.join('<br>') + '</div>'); continue; }
      if (/^>\s?/.test(l)) { out.push('<div class="tip">' + inl(l.replace(/^>\s?/, '')) + '</div>'); i++; continue; }
      if (l.trim()) {
        var ens = []; l.replace(LAT, function (m, e) { if (e.trim().split(/\s+/).length >= 4) ens.push(e.trim()); return m; });
        if (ens.length && /[А-Яа-яЁё]/.test(l)) { var ru = l.replace(LAT, function (m, e) { return e.trim().split(/\s+/).length >= 4 ? '' : m; }).replace(/\s+([.,;:])/g, '$1').replace(/\s{2,}/g, ' '); out.push(pair('<span class="tg">EN</span>' + ens.map(inl).join(' '), inl(ru))); }
        else out.push('<p>' + inl(l) + '</p>');
      }
      i++;
    }
    return out.join('');
  }
  function glossary(n) {
    var G = (window.OOP_GLOSS || {})[n] || [], B = window.OOP_BASICS || [];
    return '<section class="ls glo" id="lg"><h2><span class="num">🔤</span>Слова этой темы</h2><p class="mut">Сначала пробеги глазами — потом в лекции эти слова будут знакомыми. Слева — как в тесте (англ.), справа — по-простому.</p><div class="gl">' +
      G.map(function (g) { return '<div class="gi"><div class="sp2"><b>' + esc(g[0]) + '</b><span>' + esc(g[1]) + '</span></div><div class="gm">' + esc(g[2]) + '</div></div>'; }).join('') + '</div>' +
      '<details class="basics"' + (n === 7 ? ' open' : '') + '><summary>🧰 Совсем новичок? Минимум C++, без которого ООП не понять (' + B.length + ' вещей)</summary><div class="bgrid">' +
      B.map(function (b, i) { return '<div class="bi"><h4>' + (i + 1) + '. ' + b[0] + '</h4><p>' + b[1] + '</p>' + hlc(b[2]) + '</div>'; }).join('') + '</div></details></section>';
  }
  function lecture(c, body, toQ, arg) {
    if (!TOP) { body.innerHTML = '<div class="sec">Загружаю лекцию…</div>'; return; }
    var tp = TOP.filter(function (x) { return x.n === c.n; })[0];
    if (!tp || !tp.secs) { body.innerHTML = '<div class="sec">Лекции по этой теме нет.</div>'; return; }
    var S = tp.secs, ti = S.map(function (s) { return s.t; }), K = ti.indexOf('Конспект по вопросам УМКД'), V = ti.indexOf('Вопросы УМКД с ответами');
    var main = [], dop = [], late = [], qd = [], cheat = [];
    S.forEach(function (s, i) {
      if (i === K || i === V) return;
      if (/^Доп\.|^Дополнение/.test(s.t) && !/для теста|к тестам/i.test(s.t)) dop.push(s);
      else if (K >= 0 && i > K && (V < 0 || i < V)) qd.push(s);
      else if (/Формулировки|Определения|для теста|к тестам/i.test(s.t)) cheat.push(s);
      else if (V >= 0 && i > V) late.push(s);
      else main.push(s);
    });
    main = main.concat(late, dop);
    var zi = main.findIndex(function (s) { return /С нуля/.test(s.t); }), pi = main.findIndex(function (s) { return /Цель и план/.test(s.t); });
    if (zi > pi && pi >= 0) { var z = main.splice(zi, 1)[0]; main.splice(pi, 0, z); }
    var U = (window.OOP_UMKD || {})[c.n] || [], words = S.reduce(function (a, s) { return a + s.md.split(/\s+/).length; }, 0);
    var plain = function (x) { return esc(x.replace(/^[^\wА-Яа-яЁё]+/, '')); };
    var toc = '<a href="#" data-to="lg">🔤 Слова темы и минимум C++</a>' + main.map(function (s, i) { return '<a href="#" data-to="ls' + i + '">' + (i + 1) + '. ' + plain(s.t) + '</a>'; }).join('') +
      (U.length ? '<a href="#" data-to="lq" class="tq">❓ Вопросы УМКД (' + U.length + ')</a>' : '') + (cheat.length ? '<a href="#" data-to="lt" class="tq">📝 Шпаргалка к тесту</a>' : '');
    body.innerHTML = '<div class="lprog"><i></i></div><div class="lec2"><nav class="ltoc"><b>Содержание</b>' + toc + '</nav><article class="lart">' +
      '<header class="lhead"><div><span class="mut">Лекция ' + c.n + '</span><h2>' + esc(tp.t) + '</h2><span class="mut">≈ ' + Math.max(5, Math.round(words / 180)) + ' мин чтения · ' + main.length + ' разделов · окошки 🪟 можно трогать</span></div><div class="lfs"><button class="btn" data-fs="-1" title="Мельче">A−</button><button class="btn" data-fs="1" title="Крупнее">A+</button></div></header>' + glossary(c.n) +
      main.map(function (s, i) { var kind = /С нуля/.test(s.t) ? ' zero' : /Цель и план/.test(s.t) ? ' plan' : ''; return '<section class="ls' + kind + '" id="ls' + i + '"><h2><span class="num">' + (i + 1) + '</span>' + plain(s.t) + '</h2>' + md(s.md) + '</section>'; }).join('') +
      (U.length ? '<section class="ls lq" id="lq"><h2><span class="num">?</span>Вопросы УМКД к экзамену</h2><p>Все ' + U.length + ' вопросов по теме из программы курса. Сначала попробуй ответить сам, потом нажми на вопрос — откроется короткий ответ, а под ним «Разобрать подробнее».</p><div class="lqbar"><button class="btn" data-qa="1">Раскрыть все</button><button class="btn" data-qa="0">Свернуть все</button></div>' +
        U.map(function (q, i) { var det = qd.length === U.length ? qd[i] : null; return '<details class="lqd"><summary><span class="qn">' + (i + 1) + '</span><span class="sp"><span class="pe">' + esc(q[0]) + '</span><span class="pr">' + esc(q[1]) + '</span></span></summary><div class="lqa"><div class="ok-box"><b>Ответ:</b> ' + q[2] + '</div>' + (q[3] ? '<p class="more">💡 ' + q[3] + '</p>' : '') + (det ? '<details class="lqm"><summary>Разобрать подробнее</summary>' + md(det.md) + '</details>' : '') + '</div></details>'; }).join('') + '</section>' : '') +
      (cheat.length ? '<section class="ls" id="lt"><details><summary><h2 style="display:inline"><span class="num">📝</span>Шпаргалка к тесту — английские формулировки</h2></summary>' + cheat.map(function (s) { return '<h3>' + plain(s.t) + '</h3>' + md(s.md); }).join('') + '</details></section>' : '') +
      '<div class="lend"><button class="btn" data-go="theory">← Короткая теория</button><button class="btn p" data-go="demo">Дальше: смотреть в Builder →</button></div></article></div>';
    var fs = +(localStorage.getItem('oop-fs') || 17), art = $('.lart', body), setFs = function () { art.style.setProperty('--lfs', fs + 'px'); };
    setFs(); body.querySelectorAll('[data-fs]').forEach(function (b) { b.onclick = function () { fs = Math.min(22, Math.max(14, fs + +b.getAttribute('data-fs'))); localStorage.setItem('oop-fs', fs); setFs(); }; });
    body.querySelectorAll('[data-to]').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); $('#' + a.getAttribute('data-to')).scrollIntoView({ behavior: 'smooth', block: 'start' }); var d = $('#' + a.getAttribute('data-to') + ' > details'); if (d) d.open = true; }; });
    body.querySelectorAll('[data-qa]').forEach(function (b) { b.onclick = function () { var o = b.getAttribute('data-qa') === '1'; body.querySelectorAll('.lqd').forEach(function (d) { d.open = o; }); }; });
    body.querySelectorAll('[data-go]').forEach(function (b) { b.onclick = function () { location.hash = '#/' + c.n + '/' + b.getAttribute('data-go'); }; });
    if (window.OOP_MINI) OOP_MINI.mount(body, c.n, 'lec');
    var secs = [].slice.call(body.querySelectorAll('.ls')), links = {}, bar = $('.lprog i', body);
    body.querySelectorAll('.ltoc a').forEach(function (a) { links[a.getAttribute('data-to')] = a; });
    var spy = function () {
      if (!document.body.contains(art)) { window.removeEventListener('scroll', spy); return; }
      var cur = secs[0]; secs.forEach(function (s) { if (s.getBoundingClientRect().top < 160) cur = s; });
      Object.keys(links).forEach(function (k) { links[k].classList.toggle('on', cur && cur.id === k); });
      var r = art.getBoundingClientRect(); bar.style.width = Math.min(100, Math.max(0, (-r.top + 120) / (r.height - innerHeight + 200) * 100)) + '%';
    };
    window.addEventListener('scroll', spy, { passive: true }); spy();
    mark(c.n, 'lec');
    var hq = arg && /^q-/.test(arg) && QB ? QB.filter(function (q) { return q.id === arg.slice(2); })[0] : null;
    if (arg && /^k-/.test(arg)) setTimeout(function () { jumpKw(art, arg.slice(2)); }, 40);
    else if (hq && hq.lk) setTimeout(function () { jumpTo(art, hq); }, 40);
    else if (toQ && $('#lq')) setTimeout(function () { $('#lq').scrollIntoView(); }, 30); else window.scrollTo(0, 0);
  }
  function jumpKw(art, k) {
    var kw = ''; try { kw = decodeURIComponent(escape(atob(k.replace(/-/g, '+').replace(/_/g, '/')))); } catch (e) { return; }
    var low = kw.toLowerCase(), els = [].slice.call(art.querySelectorAll('section:not(#lq):not(#lt) p, section:not(#lq):not(#lt) li, section:not(#lq):not(#lt) .pair, section:not(#lq):not(#lt) td, section:not(#lq):not(#lt) pre'));
    var c = els.filter(function (el) { return el.textContent.toLowerCase().indexOf(low) >= 0 && !el.querySelector('p, li'); }), hit = c.filter(function (el) { return el.tagName !== 'PRE'; })[0] || c[0];
    if (!hit) return;
    for (var d = hit.closest('details'); d; d = d.parentElement && d.parentElement.closest('details')) d.open = true;
    var tag = document.createElement('div'); tag.className = 'hitlab kw'; tag.innerHTML = '📍 Объяснение к разбору задачи: <code>' + esc(kw) + '</code> · <a href="#" data-close>закрыть вкладку и вернуться к разбору</a>';
    hit.parentNode.insertBefore(tag, hit); hit.classList.add('hit');
    tag.querySelector('[data-close]').onclick = function (e) { e.preventDefault(); window.close(); if (!window.closed) history.back(); };
    setTimeout(function () { tag.scrollIntoView({ block: 'center' }); }, 30);
  }
  function jumpTo(art, q) {
    var norm = function (s) { return String(s).replace(/\([^)]*\)/g, '').replace(/[*`]/g, '').replace(/\s+/g, ' ').trim().toLowerCase(); };
    var need = norm(q.lk[2]), title = norm(q.lk[1].replace(/^[^\wА-Яа-яЁё]+/, '')), els = [].slice.call(art.querySelectorAll('p, li, .pair, pre, td, h3, .ok-box, .more, blockquote, .note, .warn'));
    var inSec = function (el) { var s = el.closest('section'), h = s && s.querySelector('h2, h3'); return s && norm(s.textContent.slice(0, 400)).indexOf(title.slice(0, 25)) >= 0; };
    var hit = null;
    [60, 30, 16].some(function (len) { var n = need.slice(0, len); if (n.length < 6) return false; var c = els.filter(function (el) { return norm(el.textContent).indexOf(n) >= 0; }); hit = c.filter(inSec)[0] || c[0]; return !!hit; });
    if (!hit) { var hs = [].slice.call(art.querySelectorAll('section h2, details h3')).filter(function (h) { return norm(h.textContent).indexOf(title.slice(0, 25)) >= 0; }); hit = hs[0] || null; }
    if (!hit) return;
    for (var d = hit.closest('details'); d; d = d.parentElement && d.parentElement.closest('details')) d.open = true;
    var tag = document.createElement('div'); tag.className = 'hitlab'; tag.innerHTML = '📍 Ответ на вопрос теста: <b>' + bt(q.tr || q.q) + '</b><br>Правильно: <code>' + esc(q.v[0][0]) + '</code>' + (q.v[0][1] ? ' — ' + esc(q.v[0][1]) : '') + ' · <a href="#" data-close>закрыть вкладку и вернуться к тесту</a>';
    hit.parentNode.insertBefore(tag, hit); hit.classList.add('hit');
    tag.querySelector('[data-close]').onclick = function (e) { e.preventDefault(); window.close(); if (!window.closed) history.back(); };
    setTimeout(function () { tag.scrollIntoView({ block: 'center' }); }, 30);
  }

  /* ---------- демонстрация ---------- */
  function demo(c, body) { play(body, c.demo, { done: function () { mark(c.n, 'demo'); }, next: function () { location.hash = '#/' + c.n + '/task'; }, nextLabel: 'Дальше: сделай сам →' }); }
  function play(body, D, O) {
    body.innerHTML = (D.intro ? '<div class="sec">' + D.intro + '</div>' : '') + '<div class="player"><div class="say"><div class="n"></div><div class="tx"></div><div class="ctl"><button class="btn" data-b>◀</button><button class="btn p" data-f>Следующий шаг ▶</button><button class="btn" data-a>▶▶ Всё подряд</button><button class="btn" data-r>↺</button></div><div class="bar"><i></i></div><div class="why"></div></div><div class="simbox"></div></div>';
    sim = new BSim.Sim(body.querySelector('.simbox'), { project: D.project }); sim.demoLock = true; sim.locked = true;
    if (D.installed) { D.installed.forEach(function (x) { sim.installed[x] = 1; }); sim.rPal(); }
    var S = sim, G = ++DGEN;
    var k = 0, busy = false, auto = false, steps = D.steps;
    var show = function () {
      var st = steps[Math.min(k, steps.length - 1)];
      body.querySelector('.n').textContent = k >= steps.length ? 'Готово!' : 'Шаг ' + (k + 1) + ' из ' + steps.length;
      body.querySelector('.tx').innerHTML = k >= steps.length ? (D.end || 'Демонстрация закончена. Можешь сам пощёлкать в среде (F9 — запуск), потом переходи к «Сделай сам».') : st.t;
      body.querySelector('.why').innerHTML = k < steps.length && st.why ? '💡 ' + st.why : '';
      body.querySelector('.bar i').style.width = (k / steps.length * 100) + '%';
      body.querySelector('[data-f]').textContent = k >= steps.length ? O.nextLabel : (k === 0 ? 'Начать ▶' : 'Следующий шаг ▶');
    };
    var acts = function (st) { return st.do ? st.do : st.a ? [st] : []; };
    var go = async function () {
      if (busy || G !== DGEN) return; if (k >= steps.length) { O.done(); O.next(); return; }
      busy = true; var st = steps[k]; show(); S.hlArea(st.hl || null);
      for (var a of acts(st)) { if (G !== DGEN) return; await S.doStep(a, false); }
      k++; busy = false; show(); if (k >= steps.length) { O.done(); S.demoLock = false; if (!S.runtime) S.locked = false; S.hlArea(null); }
      if (auto && k < steps.length && G === DGEN) { await BSim.wait(900); go(); } else auto = false;
    };
    var jump = async function (to) { if (busy) return; busy = true; if (S.runtime) S.stop(); S.load(D.project); S.locked = true; S.demoLock = true; for (var i = 0; i < to; i++) for (var a of acts(steps[i])) if (a.a !== 'run') await S.doStep(a, true); k = to; busy = false; S.hlArea(steps[k] && steps[k].hl || null); show(); };
    body.querySelector('[data-f]').onclick = go;
    body.querySelector('[data-a]').onclick = function () { auto = true; go(); };
    body.querySelector('[data-b]').onclick = function () { if (k > 0) jump(k - 1); };
    body.querySelector('[data-r]').onclick = function () { jump(0); };
    show(); body.querySelector('.tx').innerHTML = (D.first || 'Нажми «Начать» — курсор сам всё сделает, а здесь будет объяснение каждого шага.');
  }

  /* ---------- практика ---------- */
  function task(c, body, ti) {
    var tasks = c.tasks, t = tasks[ti];
    lastOut = '';
    body.innerHTML = (tasks.length > 1 ? '<div class="steps">' + tasks.map(function (x, i) { return '<span data-t="' + i + '" class="' + (i === ti ? 'on' : '') + ((ST.done[c.n] || {})['t' + i] ? ' ok' : '') + '">' + esc(x.title) + '</span>'; }).join('') + '</div>' : '') +
      '<div class="player"><div class="say"><div class="task"><b>' + esc(t.title) + '</b><div class="cond">' + t.cond + (t.en ? '<div class="pair test" style="margin-top:10px"><div class="pe"><span class="tg">EN</span>' + esc(t.en) + '</div><div class="pr">так это звучит в задании УМКД</div></div>' : '') + '</div></div>' + (window.OOP_WALK ? '<button class="btn walk" data-walk>🎬 Разбор: смотри, как это решается — по шагам, с объяснением</button>' : '') + '<ul class="chk">' + t.checks.map(function (x, i) { return '<li data-k="' + i + '">' + x[0] + '</li>'; }).join('') + '</ul><div class="ctl"><button class="btn g" data-run>▶ Запустить (F9)</button><button class="btn" data-reset>↺ Сначала</button></div>' + '<div class="stp"></div>' + (t.hint ? '<details class="sol"><summary>Общая подсказка</summary><div>' + t.hint + '</div></details>' : '') + '<details class="sol"><summary>Показать всё решение (если совсем застрял)</summary>' + hlc(t.sol) + (t.solNote ? '<p>' + t.solNote + '</p>' : '') + '</details></div><div class="simbox"></div></div>';
    body.querySelectorAll('[data-t]').forEach(function (b) { b.onclick = function () { task(c, body, +b.getAttribute('data-t')); }; });
    if (body.querySelector('[data-walk]')) body.querySelector('[data-walk]').onclick = function () { walk(c, body, ti); };
    var key = 'oop-task-' + c.n + '-' + ti, saved = localStorage.getItem(key);
    var SP = null; try { SP = saved ? JSON.parse(saved) : null; } catch (e) { SP = null; }
    if (SP && SP.forms) SP.forms.forEach(function (F) { var seen = {}; F.comps = (F.comps || []).filter(function (x) { if (seen[x.name]) return false; seen[x.name] = 1; return true; }); });
    sim = new BSim.Sim(body.querySelector('.simbox'), { project: SP || t.project });
    if (t.installed) t.installed.forEach(function (x) { sim.installed[x] = 1; }); sim.rPal(); window.OOP_SIM = sim;
    var ran = false;
    var check = function () {
      var P = sim.json(), all = true;
      var first = -1;
      var out = runOut();
      t.checks.forEach(function (x, i) { var ok = false; try { ok = !!x[1](P, K, ran, out); } catch (e) { } body.querySelector('[data-k="' + i + '"]').classList.toggle('ok', ok); if (!ok) { all = false; if (first < 0) first = i; } });
      stepHelp(body.querySelector('.stp'), t, first);
      if (all && !(ST.done[c.n] || {})['t' + ti]) { mark(c.n, 't' + ti); mark(c.n, 'task'); sim.msg('🎉 Все пункты выполнены! Задача решена.'); }
      localStorage.setItem(key, JSON.stringify(P));
    };
    sim.on('change', check); sim.on('run', function () { ran = true; setTimeout(check, 50); var S0 = sim, iv = setInterval(function () { if (sim !== S0 || !S0.runtime) clearInterval(iv); check(); }, 800); }); sim.on('menu', function (a) { if (t.onMenu) t.onMenu(a, sim); });
    body.querySelector('[data-run]').onclick = function () { sim.runApp(); };
    body.querySelector('[data-reset]').onclick = function () { if (!confirm('Начать задачу заново? Всё сделанное в ней сотрётся.')) return; localStorage.removeItem(key); task(c, body, ti); };
    check();
  }

  /* что вывела программа: текст консоли или надписи и поля окон (для проверок 🎯-задач) */
  var lastOut = '';
  function runOut() {
    var r = sim && sim.$ && sim.$.run; if (!r || !sim.runtime) return lastOut;
    var o = r.querySelector('.out'); if (o) return (lastOut = o.textContent);
    return (lastOut = [].map.call(r.querySelectorAll('[data-c], .dlg'), function (el) { return (el.textContent || '') + ' ' + [].map.call(el.querySelectorAll('input:not([type=checkbox]):not([type=radio]),textarea'), function (x) { return x.value; }).join(' '); }).join('\n') + ' ' + [].map.call(r.querySelectorAll('.rt'), function (x) { return x.textContent; }).join(' '));
  }

  function walk(c, body, ti) {
    DGEN++; if (sim && sim.runtime) sim.stop();
    var t = c.tasks[ti], D = OOP_WALK.build(c.n, ti, t), back = function () { DGEN++; if (sim && sim.runtime) sim.stop(); task(c, body, ti); window.scrollTo(0, 0); };
    body.innerHTML = '<div class="sec wkh"><button class="btn" data-back>← К задаче</button><b>🎬 Разбор задачи «' + esc(t.title) + '»</b><span class="mut">курсор решает сам; ссылки 📖 открывают нужное место лекции в новой вкладке</span></div><div class="wkb"></div>';
    body.querySelector('[data-back]').onclick = back;
    play(body.querySelector('.wkb'), D, { done: function () { }, next: back, nextLabel: '← К задаче: сделай сам' });
    window.scrollTo(0, 0);
  }

  /* ---------- помощь по шагам ---------- */
  var HOW = [
    [/Запусти/, 'Нажми <b>▶ Запустить (F9)</b>. Если внизу красная ошибка — щёлкни по ней: курсор встанет на строку с ошибкой. Закрыть программу — <b>■ Закрыть программу</b> или Esc.'],
    [/File → New → Form|Есть Form2|есть Form2/, 'Меню <b>File → New → Form</b>: появятся Form2 и файлы Unit2.cpp / Unit2.h. Переключаться между формами — вкладки над формой.'],
    [/Unit2\.h|Alt\+F11/, 'Перейди в код Unit1.cpp (F12), затем <b>File → Include Unit Hdr (Alt+F11)</b> и выбери Unit2. Вверху Unit1.cpp появится <code>#include "Unit2.h"</code>.'],
    [/Object Inspector|Caption|PasswordChar|MaxLength|Default = true|Cursor =|ShowHint/, 'Щёлкни по компоненту на форме → слева <b>Object Inspector</b> → вкладка <b>Properties</b> → найди свойство и впиши значение (Enter).'],
    [/On[A-Z]\w+|событи|обработчик/, 'Выдели компонент → Object Inspector → вкладка <b>Events</b> → <b>двойной щелчок</b> в строке нужного события. Для OnClick кнопки проще: двойной щелчок по самой кнопке. Builder создаст пустой обработчик — пиши код между <code>{ }</code>.'],
    [/на форме|Form1:|^\d+ (Edit|кнопк)|Panel1 и|Memo и|Memo,|2 Edit|компонент|TNumEdit|OpenDialog, |StatusBar и/, 'Выбери компонент на <b>палитре</b> сверху (Standard: Label, Edit, Memo, Button, CheckBox, Panel; System: Timer; Dialogs: OpenDialog, SaveDialog, FontDialog; Win32: StatusBar, DateTimePicker) и <b>щёлкни по форме</b>. Нужно несколько — повтори.'],
    [/class |private|public|protected|virtual|онструктор|еструктор|static|__property|const|main|cin|new |delete|ClassName|ClassParent/, 'Это пишется <b>в коде</b>. Нажми F12 (форма ↔ код). Посмотри код этого шага ниже и напиши такой же у себя — лучше руками, а не копированием: так запомнится.']
  ];
  function stepHelp(box, t, i) {
    if (!box) return;
    if (i < 0) { box.innerHTML = '<div class="stp-ok">🎉 Все шаги сделаны. Молодец!</div>'; return; }
    if (box.dataset.i === String(i)) return; box.dataset.i = i;
    var lab = t.checks[i][0], plain = lab.replace(/<[^>]+>/g, ''), how = (HOW.filter(function (h) { return h[0].test(plain); })[0] || [0, 'Это делается в коде обработчика (F12 — перейти к коду). Посмотри код этого шага ниже.'])[1];
    var code = stepCode(t.sol || '', plain);
    box.innerHTML = '<div class="stp-h">🪜 Помощь по шагам · шаг ' + (i + 1) + ' из ' + t.checks.length + '</div><div class="stp-n">Сейчас сделай: <b>' + lab + '</b></div>' +
      '<details><summary>Как это сделать?</summary><p>' + how + '</p></details>' + (code ? '<details><summary>Покажи код только этого шага</summary>' + hlc(code) + '</details>' : '');
  }
  function stepCode(sol, lab) {
    var words = (lab.match(/[~A-Za-z_][\w]*(\+\+)?|cin >>|::/g) || []).filter(function (w) { return w.length > 2 && !/^(Запусти|the|and)$/.test(w); });
    var MUL = /\w\)?\s*\*\s*\(?\w/, NOTMUL = /\*\s*(Sender|Form|Owner|p\b)|TObject|TForm|TComponent|new |^\s*\w+ \*\w+;/;
    var EXTRA = [[/×|Формула|Фаренгейта/, function (l) { return MUL.test(l) && !NOTMUL.test(l) || /9 \/ 5|1\.8/.test(l); }],
      [/с параметрами/, function (l) { return /^\s*[A-Z]\w*\((const |int |double |string |AnsiString |float )/.test(l); }],
      [/< 0/, function (l) { return /< ?0/.test(l); }], [/У формы OnMouseMove/, function (l) { return /FormMouseMove/.test(l); }], [/сообщение по сумме|Категория/, function (l) { return /\bif\b|else/.test(l); }]];
    var ex = EXTRA.filter(function (e) { return e[0].test(lab); });
    if (!words.length && !ex.length) return '';
    var L = sol.split('\n'), keep = {}, n = 0;
    L.forEach(function (l, i) {
      if (n >= 6) return;
      if (!words.some(function (w) { return l.indexOf(w) >= 0; }) && !ex.some(function (e) { return e[1](l); })) return;
      keep[i] = 1; n++;
      if (/\{\s*$/.test(l) || /^\s*(class|void|int|bool|double|__fastcall|[A-Z]\w*::)/.test(l) && L[i + 1] && /^\s*\{/.test(L[i + 1])) { var d = 0; for (var j = i; j < L.length && j < i + 14; j++) { keep[j] = 1; d += (L[j].match(/\{/g) || []).length - (L[j].match(/\}/g) || []).length; if (j > i && d <= 0) break; } }
    });
    var out = [], last = -2; Object.keys(keep).map(Number).sort(function (a, b) { return a - b; }).forEach(function (k) { if (last >= 0 && k > last + 1) out.push('    // …'); out.push(L[k]); last = k; });
    if (out.length > 18) out = out.slice(0, 16).concat(['    // … дальше — в «Показать всё решение»']);
    return out.join('\n');
  }

  window.OOPC.stepCode = stepCode; window.OOPC.HOW = HOW;
  /* ---------- тест ---------- */
  function bt(s) { return esc(s).replace(/`([^`]+)`/g, '<code>$1</code>'); }
  var GENERIC = /^(class|public|private|protected|int|void|new|delete|const|static|struct|this|bool|float|AnsiString|String|virtual)$/;
  var GEN_FAKE = /^!?\s*В C\+\+ ?Builder такого нет/;
  function chips(list, lab) {
    var L = list.filter(function (m) { return m[1]; });
    return L.length ? '<span class="tms">' + (lab ? '<i>' + lab + '</i>' : '') + L.map(function (m) { return '<span class="tm ' + m[0] + '"><code>' + esc(m[2]) + '</code> ' + esc(m[1].replace(/^[^—]*—\s*/, '')) + '</span>'; }).join('') + '</span>' : '';
  }
  function optWhy(q, e, k, why) {
    var T = window.OOP_TERMS, L = T ? T.look(e) : [], single = /^[\w~#.<>\-]+(\(\))?;?$/.test(String(e).trim()) && !/(\.|->)[a-z]/.test(e) || (L.length === 1 && L[0][2].toLowerCase() === String(e).trim().replace(/;$/, '').replace(/^(a|an|the) /i, '').toLowerCase());
    if (!single) L = L.filter(function (m) { return !GENERIC.test(m[2]); });
    var fakes = L.filter(function (m) { return m[0] === 'f'; }), other = L.filter(function (m) { return m[0] === 'x'; }), real = L.filter(function (m) { return m[0] === 'r'; });
    var w = String(why || ''), sent = String(e).trim().split(/\s+/).length >= 4 && !/->|::|[;(){}=<>]/.test(e), isFake = !sent && (/^!/.test(w) || fakes.length > 0), txt = w.replace(/^!\s*/, '');
    var b, cls, body;
    if (k === 0) { b = '✔ Верно'; cls = 'ok'; body = esc(txt) + chips(real.concat(other), 'Что это:'); }
    else if (isFake) {
      b = '🚫 Выдумано'; cls = 'fake';
      body = (GEN_FAKE.test(w) || !txt ? 'Такого в C++Builder нет — название придумано, чтобы запутать.' : esc(txt)) +
        (fakes.length && !/^!/.test(w) ? ' Выдуманное здесь: ' + fakes.map(function (m) { return '<code>' + esc(m[2]) + '</code>'; }).join(', ') + '.' : '') +
        ' <span class="real">Настоящее: <code>' + esc(q.v[0][0]) + '</code></span>' + chips(real.concat(other), 'Похожие настоящие слова (это другое):');
    }
    else if (other.length) { b = '⚠ Не из Builder 6'; cls = 'other'; body = esc(txt) + chips(other.concat(real), ''); }
    else if (real.length && !single) { b = '✘ Неверно'; cls = 'no'; body = esc(txt) + chips(real, 'Слова отсюда, которые реально есть:'); }
    else if (real.length) { b = '✔ Реально есть, но здесь не подходит'; cls = 'real'; body = esc(txt) + chips(real, 'Что это делает на самом деле:'); }
    else { b = '✘ Неверно'; cls = 'no'; body = esc(txt); }
    return '<span class="w ' + cls + '" hidden><b class="bdg">' + b + '</b> ' + body + '</span>';
  }
  window.OOPC.optWhy = optWhy; window.OOPC.bt = bt;
  function quiz(c, body, mode) {
    if (!QB) { body.innerHTML = '<div class="sec">Загружаю вопросы…</div>'; return; }
    mode = mode || 'rnd';
    var pool = QB.filter(function (q) { return q.t === c.n && q.v && q.v.length > 1; }), base = pool.filter(function (q) { return q.base; });
    var bad = JSON.parse(localStorage.getItem('oop-bad') || '{}'), badIds = Object.keys(bad).filter(function (k) { return bad[k] === c.n; });
    var pick = mode === 'all' ? shuffle(pool) : mode === 'bad' ? shuffle(pool.filter(function (q) { return badIds.indexOf(q.id) >= 0; })) : shuffle(pool).slice(0, 10);
    var right = 0, answered = 0;
    body.innerHTML = '<div class="sec"><h3>Тест по теме ' + c.n + '</h3><p>Вопросы из базы преподавателя (по теме ' + pool.length + '). Вопросы — <b>на английском</b>, как на экзамене. Не знаешь слово — <b>задержи на нём курсор 2 секунды</b> (на телефоне — долгое нажатие): 🔍 всплывёт перевод. Весь вопрос — кнопка <b>«🌐 Перевести»</b>. После ответа — разбор <b>каждого</b> варианта.</p>' + (window.OOP_LUPA ? '<label class="lupa-on"><input type="checkbox" data-lupa' + (OOP_LUPA.get() ? ' checked' : '') + '> 🔍 перевод слова при наведении</label>' : '') + '<div class="modes"><button class="btn' + (mode === 'rnd' ? ' p' : '') + '" data-m="rnd">10 случайных</button><button class="btn' + (mode === 'all' ? ' p' : '') + '" data-m="all">Все ' + pool.length + ' по теме</button><button class="btn' + (mode === 'bad' ? ' p' : '') + '" data-m="bad"' + (badIds.length ? '' : ' disabled') + '>Мои ошибки (' + badIds.length + ')</button></div></div>' +
      (pick.length ? '' : '<div class="sec">Ошибок по этой теме нет 👍</div>') +
      pick.map(function (q, i) { var o = shuffle(q.v.map(function (v, k) { return [v, k]; })); return '<div class="qz" data-q="' + i + '" data-id="' + q.id + '"><div class="q"><span class="qn2">' + (i + 1) + '</span>' + pair(bt(q.q), q.tr ? bt(q.tr) : '') + '</div>' + (q.tr || q.v.some(function (v) { return v[1] && v[1] !== v[0]; }) ? '<button class="btn qtr" data-tr>🌐 Перевести вопрос и ответы</button>' : '') + o.map(function (x) { var why = x[1] === 0 ? (q.why || '') : (q.wo && q.wo[x[1] - 1] || ''); return '<button class="o" data-k="' + x[1] + '">' + '<span class="oe">' + esc(x[0][0]) + '</span>' + (x[0][1] && x[0][1] !== x[0][0] ? '<span class="or">' + esc(x[0][1]) + '</span>' : '') + optWhy(q, x[0][0], x[1], why) + '</button>'; }).join('') + '<div class="ex" hidden><b class="exh">💡 Объяснение</b>' + (q.why ? '<p class="exw">' + esc(q.why) + '</p>' : '') + (q.ex ? '<p>' + esc(q.ex).replace(/^Почему верно(?: \(по ключу\))?:\s*/, '').replace(/\n/g, '<br>').replace(/Ловушки:/, '<b>Ловушки:</b>') + '</p>' : '') + (q.lk ? '<a class="lk" target="_blank" href="#/' + q.lk[0] + '/lec/q-' + q.id + '">📖 Не до конца понятно? Прочитай это место в лекции ' + q.lk[0] + ': «' + esc(q.lk[1].replace(/^[^\wА-Яа-яЁё]+/, '')) + '» →</a>' : '') + (q.src && q.src[1] ? '<span class="mut src">Вопрос УМКД: ' + esc(q.src[1]) + '</span>' : '') + '</div></div>'; }).join('') +
      '<div class="sec"><span class="score"></span> <button class="btn" data-again>Новый набор вопросов</button></div>';
    body.querySelectorAll('[data-m]').forEach(function (b) { b.onclick = function () { quiz(c, body, b.getAttribute('data-m')); }; });
    if (body.querySelector('[data-lupa]')) body.querySelector('[data-lupa]').onchange = function () { OOP_LUPA.set(this.checked); };
    if (window.OOP_LUPA) OOP_LUPA.load();
    body.querySelectorAll('[data-tr]').forEach(function (x) { x.onclick = function () { var z = x.closest('.qz'), on = z.classList.toggle('trn'); x.textContent = on ? '🌐 Скрыть перевод' : '🌐 Перевести вопрос и ответы'; }; });
    body.querySelectorAll('.qz').forEach(function (b) {
      b.querySelectorAll('.o').forEach(function (o) { o.onclick = function () { if (b.dataset.done) return; b.dataset.done = 1; var ok = o.getAttribute('data-k') === '0', id = b.getAttribute('data-id'); o.classList.add(ok ? 'ok' : 'no'); if (!ok) b.querySelector('[data-k="0"]').classList.add('ok'); b.querySelectorAll('.w').forEach(function (w) { w.hidden = false; }); b.querySelector('.ex').hidden = false; b.classList.add('trn'); if (b.querySelector('[data-tr]')) b.querySelector('[data-tr]').textContent = '🌐 Скрыть перевод'; answered++; if (ok) { right++; if (mode === 'bad') delete bad[id]; } else bad[id] = c.n; localStorage.setItem('oop-bad', JSON.stringify(bad)); body.querySelector('.score').textContent = 'Верно: ' + right + ' из ' + answered + (answered === pick.length ? ' — готово!' : ''); if (answered === pick.length) mark(c.n, 'quiz', right); }; });
    });
    body.querySelector('[data-again]').onclick = function () { quiz(c, body, mode); window.scrollTo(0, 0); };
  }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function route() { if (/^#\/exam/.test(location.hash)) { DGEN++; if (sim && sim.runtime) sim.stop(); return location.replace('../platonus.html?s=cpp&t=7-15&n=25&m=40&from=lib&back=oop'); } var m = location.hash.match(/^#\/(\d+)(?:\/(\w+))?(?:\/([\w-]+))?/); if (m) chapter(+m[1], m[2] || 'theory', m[3]); else home(); }
  window.addEventListener('hashchange', route); route();
})();
