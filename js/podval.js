/* Подвал под библиотекой: лабы C++ на досках (#/labs/cpp).
   Доска = лаба. Нажал — белый лист как в Word: задание, шаги, эталон.
   «Мини-окно» — маленькое окно поверх всех окон (Document Picture-in-Picture,
   иначе обычное всплывающее): шаги по одному, чтобы делать лабу в C++Builder 6 рядом.
   Репетитор выбирает случайную лабу (не сделанные — чаще).
   Данные: lab/data/subjects/cpp/labs.json (описание, задания, шаги, эталон). */
(function () {
  'use strict';
  var C = window.C, U = window.U, P = window.P, st = C.st, esc = U.esc || function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var SUBJ = { cpp: 1 }, DATA = {}, old = P.labs, raf = 0, mini = null;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  function load(s) {
    if (DATA[s]) return Promise.resolve(DATA[s]);
    return fetch('lab/data/subjects/' + s + '/labs.json?v=122').then(function (r) { return r.json(); }).then(function (L) { DATA[s] = L; return L; });
  }
  var done = function (t) { return !!st.labs[t.id]; };
  var clean = function (x) { return String(x || '').replace(/^Лабораторная работа\s*(№\s*\d+)?\s*(\(по УМКД\))?\.?\s*/i, '').trim(); };
  function topicName(s, n) { var t = (C.S[s].topics || []).filter(function (x) { return x.n === n; })[0]; return t ? t.t : ''; }

  /* ---------- шаги для мини-окна ---------- */
  function inl(t) { return U.md(t).replace(/^<p>|<\/p>$/g, ''); }
  function steps(t) {
    if (t.kind === 'vcl' && t.vcl && t.vcl.steps && t.vcl.steps.length) {
      return ['Запусти <b>C++Builder 6</b>: <b>File → New → Application</b> — появится пустая Form1.'].concat(t.vcl.steps.map(function (x) { return x.t; }))
        .concat(['Сохрани всё: <b>Shift+Ctrl+S</b>.']);
    }
    var out = ['Запусти <b>C++Builder 6</b>: <b>File → New → Other… → Console Wizard</b> → OK (Source Type — C++, галочка Console Application).',
      'Вверху подключи нужное: <code>#include &lt;iostream.h&gt;</code>, <code>#include &lt;conio.h&gt;</code>' + (/\b(sin|cos|pow|sqrt|log|log10|exp|fabs|tan|atan|ceil|floor)\s*\(/.test(t.ref || t.steps || '') ? ', <code>#include &lt;math.h&gt;</code>' : '') + '.'];
    String(t.steps || '').split('\n').forEach(function (l) {
      l = l.replace(/^\s*(?:[-•]|\d+[.)])\s+/, '').trim(); if (!l || /^```/.test(l)) return;
      out.push(inl(l));
    });
    out.push('Перед <code>return 0;</code> поставь <code>getch();</code>, чтобы окно не закрылось сразу. Запусти: <b>F9</b>.');
    var ans = String(t.text || '').match(/ответ[^\n]*$/im); if (ans) out.push('Сверь результат: ' + esc(ans[0]) + '.');
    out.push('Сохрани всё: <b>Shift+Ctrl+S</b>.');
    return out;
  }
  function refCode(t) { return t.ref || (t.vcl && t.vcl.ref && t.vcl.ref.code) || ''; }

  /* ---------- подвал ---------- */
  function show(A, s) {
    A.draw(A.top('Подвал: лабы ' + C.name[s], '#/f/' + s) + '<div class="pv" id="pv"><p class="pv-load">Спускаемся в подвал…</p></div>');
    document.body.classList.add('pv-on');
    load(s).then(function (L) { paint(A, s, L); }).catch(function () { $('#pv').innerHTML = '<p class="pv-load">Не получилось загрузить лабы. Обнови страницу.</p>'; });
  }
  function paint(A, s, L) {
    var all = L.reduce(function (a, l) { return a.concat(l.tasks); }, []), k = all.filter(done).length;
    var h = '<div class="pv-top"><div class="pv-stairs" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div><b>Подвал под библиотекой</b><span>Каждая доска — лаба. Нажми на доску — откроется задание. Сделано ' + k + ' из ' + all.length + '.</span></div></div>';
    h += '<div class="pv-wall">' + L.map(function (l, i) {
      var n = l.tasks.filter(done).length, full = n === l.tasks.length;
      var desc = clean(l.title) || topicName(s, l.topic);
      return '<button class="pv-board' + (full ? ' ok' : '') + '" data-b="' + i + '" style="--r:' + ((i * 37 % 7) - 3) * .4 + 'deg">' +
        '<span class="pv-pin"></span><span class="pv-bt">' + esc(l.short || 'Лаба') + (full ? ' ✓' : '') + '</span>' +
        '<span class="pv-bd">' + esc(desc.length > 90 ? desc.slice(0, 88) + '…' : desc) + '</span>' +
        '<span class="pv-bm">тема ' + l.topic + ' · ' + n + '/' + l.tasks.length + '</span>' +
        '<span class="pv-dots">' + l.tasks.map(function (t) { return '<i' + (done(t) ? ' class="y"' : '') + '></i>'; }).join('') + '</span></button>';
    }).join('') + '</div>';
    h += '<div class="pv-tut"><canvas width="96" height="120" id="pvTut"></canvas><div class="pv-say"><p id="pvSay">' + esc(say(all)) + '</p><button class="btn p" id="pvRnd">🎲 Дай случайную лабу</button></div></div>';
    $('#pv').innerHTML = h;
    $$('[data-b]').forEach(function (b) { b.onclick = function () { doc(A, s, L, +b.getAttribute('data-b'), -1); }; });
    $('#pvRnd').onclick = function () { pick(A, s, L); };
    tutor(s);
  }
  function say(all) {
    var left = all.filter(function (t) { return !done(t); }).length;
    if (!left) return 'Все лабы сделаны! Могу дать любую, чтобы повторить.';
    return ['Выбирай доску или доверься мне: дам случайную лабу.', 'Осталось ' + left + ' заданий. Возьмём одно?', 'Лабу лучше делать в Builder рядом: открой мини-окно с шагами.'][Math.floor(Math.random() * 3)];
  }
  function pick(A, s, L) {
    var bag = [];
    L.forEach(function (l, i) { l.tasks.forEach(function (t, j) { var w = done(t) ? 1 : 4; while (w--) bag.push([i, j]); }); });
    var r = bag[Math.floor(Math.random() * bag.length)]; if (!r) return;
    var b = $('[data-b="' + r[0] + '"]'), t = L[r[0]].tasks[r[1]];
    $('#pvSay').textContent = 'Вот: «' + (t.title || t.name) + '». Иду к доске!';
    if (b) { b.scrollIntoView({ block: 'center', behavior: 'smooth' }); b.classList.add('pv-glow'); }
    setTimeout(function () { if (b) b.classList.remove('pv-glow'); doc(A, s, L, r[0], r[1]); }, 900);
  }
  function tutor(s) {
    cancelAnimationFrame(raf);
    var cv = $('#pvTut'); if (!cv || !window.drawTutorAny) return;
    var x = cv.getContext('2d'), k = window.tutorOf ? tutorOf(s, (st.tutor || {})[s]) : '';
    x.imageSmoothingEnabled = false;
    (function f(t) {
      if (!document.body.contains(cv)) return;
      x.clearRect(0, 0, cv.width, cv.height);
      try { drawTutorAny(x, k, t, 48, 114, 2.4, false, { talk: true, reach: .22 + .12 * Math.sin(t / 260) }); } catch (e) { return; }
      raf = requestAnimationFrame(f);
    })(performance.now());
  }

  /* ---------- лист как в Word ---------- */
  function doc(A, s, L, bi, ti) {
    var l = L[bi], old = $('.pv-doc'); if (old) old.remove();
    var d = document.createElement('div'); d.className = 'pv-doc'; document.body.appendChild(d);
    var title = clean(l.title) || topicName(s, l.topic) || l.short;
    function body() {
      var t = ti >= 0 ? l.tasks[ti] : null;
      var h = '<div class="pv-word"><div class="pv-wbar"><span class="pv-wico">W</span><span class="pv-wname">' + esc((l.short || 'Лаба') + ' — ' + title.slice(0, 60)) + '.docx</span>' +
        '<button class="pv-wx" data-x aria-label="Закрыть">✕</button></div>' +
        '<div class="pv-wtools">' + (t ? '<button class="btn" data-mini>🗔 Мини-окно с шагами</button><button class="btn" data-sim>Открыть тренажёр Builder</button>' : '') +
        '<span class="pv-wsp"></span><button class="btn" data-x>← К доскам</button></div>' +
        '<div class="pv-wscroll"><article class="pv-page">';
      h += '<p class="pv-hdr">Лабораторная работа · тема ' + l.topic + ' · ' + esc(topicName(s, l.topic)) + '</p><h1>' + esc(l.title || title) + '</h1>';
      h += '<h2>Задания</h2><div class="pv-vars">' + l.tasks.map(function (x, j) { return '<button class="pv-var' + (j === ti ? ' on' : '') + (done(x) ? ' y' : '') + '" data-t="' + j + '">' + (done(x) ? '✓ ' : '') + esc(x.name || x.title) + '</button>'; }).join('') + '</div>';
      if (t) {
        h += '<section class="pv-task"><h2>' + esc(t.title || t.name) + '</h2>' + (t.text ? '<div class="pv-text">' + U.md(t.text) + '</div>' : '');
        var S = steps(t);
        h += '<h3>Что делать по шагам</h3><ol class="pv-steps">' + S.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>';
        if (t.kind === 'vcl' && t.steps && typeof t.steps === 'string') h += '<h3>Что нужно знать</h3><div class="pv-text">' + U.md(t.steps) + '</div>';
        if (t.note) h += '<div class="pv-text">' + U.md(t.note) + '</div>';
        var rc = refCode(t);
        if (rc) h += '<details class="pv-ref"><summary>Показать эталон (решение)</summary><pre>' + esc(rc) + '</pre></details>';
        h += '<p class="pv-mark"><button class="btn' + (done(t) ? '' : ' p') + '" data-done>' + (done(t) ? 'Снять отметку «сделано»' : '✓ Я сделал эту лабу') + '</button></p></section>';
      } else h += '<p class="pv-hint">Выбери задание (вариант) выше — откроется условие, шаги и эталон.</p>';
      if (l.description) h += '<h2>Методичка</h2><div class="pv-text pv-desc">' + U.md(l.description) + '</div>';
      h += '</article></div></div>';
      d.innerHTML = h;
      $$('[data-x]', d).forEach(function (b) { b.onclick = close; });
      $$('[data-t]', d).forEach(function (b) { b.onclick = function () { ti = +b.getAttribute('data-t'); body(); $('.pv-task', d).scrollIntoView({ block: 'start' }); }; });
      var bt = $('[data-done]', d); if (bt) bt.onclick = function () { var t = l.tasks[ti]; if (done(t)) delete st.labs[t.id]; else st.labs[t.id] = C.day(); C.save(); body(); };
      var bm = $('[data-mini]', d); if (bm) bm.onclick = function () { openMini(l, l.tasks[ti]); };
      var bs = $('[data-sim]', d); if (bs) bs.onclick = function () { U.lab(s, l.tasks[ti].id, function () { body(); }); };
    }
    function close() { d.remove(); document.removeEventListener('keydown', esck); paint(A, s, L); }
    function esck(e) { if (e.key === 'Escape' && document.body.contains(d)) close(); }
    document.addEventListener('keydown', esck);
    body();
    if (ti >= 0) setTimeout(function () { var x = $('.pv-task', d); if (x) x.scrollIntoView({ block: 'start' }); }, 30);
  }

  /* ---------- мини-окно поверх всех окон ---------- */
  var MINI_CSS = 'body{margin:0;font:14px/1.45 "Segoe UI",system-ui,sans-serif;background:#fff;color:#1f2328}' +
    '.h{background:#185abd;color:#fff;padding:6px 10px;font-size:12px;display:flex;gap:6px;align-items:center}.h b{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.n{padding:6px 12px 0;color:#57606a;font-size:12px}.bar{height:4px;background:#e6e9ef;margin:4px 12px 0;border-radius:2px}.bar i{display:block;height:100%;background:#185abd;border-radius:2px}' +
    '.s{padding:10px 12px;min-height:90px}.s code{background:#f1f3f5;padding:1px 4px;border-radius:3px;font-family:Consolas,monospace}' +
    '.f{display:flex;gap:6px;padding:0 12px 10px}.f button{flex:1;font:inherit;padding:7px;border:1px solid #c9ced6;border-radius:6px;background:#f6f8fa;cursor:pointer}.f button.p{background:#185abd;color:#fff;border-color:#185abd}' +
    'details{margin:0 12px 10px}summary{cursor:pointer;color:#185abd}pre{font:12px/1.35 Consolas,monospace;background:#f6f8fa;padding:8px;overflow:auto;max-height:220px;border-radius:6px;margin:6px 0 0}';
  function openMini(l, t) {
    var S = steps(t), i = 0, key = 'pvStep:' + t.id;
    try { i = Math.min(S.length - 1, +(localStorage.getItem(key) || 0)); } catch (e) { }
    function render(w) {
      var D = w.document;
      D.body.innerHTML = '<div class="h"><b>' + esc(t.title || t.name) + '</b></div><div class="n">Шаг ' + (i + 1) + ' из ' + S.length + ' · ' + esc(l.short || '') + '</div><div class="bar"><i style="width:' + ((i + 1) / S.length * 100) + '%"></i></div>' +
        '<div class="s">' + S[i] + '</div><div class="f"><button data-p' + (i ? '' : ' disabled') + '>◀ Назад</button><button class="p" data-n>' + (i < S.length - 1 ? 'Дальше ▶' : 'Готово ✓') + '</button></div>' +
        (refCode(t) ? '<details><summary>Эталон</summary><pre>' + esc(refCode(t)) + '</pre></details>' : '');
      D.querySelector('[data-p]').onclick = function () { if (i > 0) { i--; save(); render(w); } };
      D.querySelector('[data-n]').onclick = function () { if (i < S.length - 1) { i++; save(); render(w); } else w.close(); };
    }
    function save() { try { localStorage.setItem(key, i); } catch (e) { } }
    function setup(w) {
      if (mini && mini !== w) try { mini.close(); } catch (e) { }
      mini = w; var D = w.document; D.title = 'Шаги: ' + (t.title || t.name);
      var stl = D.createElement('style'); stl.textContent = MINI_CSS; D.head.appendChild(stl); render(w);
    }
    if (window.documentPictureInPicture) {
      documentPictureInPicture.requestWindow({ width: 380, height: 320 }).then(setup).catch(function () { pop(); });
    } else pop();
    function pop() {
      var w = window.open('', 'pvmini', 'width=400,height=360,left=' + (screen.availWidth - 420) + ',top=40');
      if (!w) { alert('Браузер не дал открыть окно. Разреши всплывающие окна для сайта.'); return; }
      w.document.open(); w.document.write('<!doctype html><html><head><meta charset="utf-8"></head><body></body></html>'); w.document.close(); setup(w);
    }
  }

  P.labs = function (A, s) { if (SUBJ[s]) show(A, s); else old(A, s); };
  window.addEventListener('hashchange', function () { if (!/^#\/labs\//.test(location.hash)) { document.body.classList.remove('pv-on'); var d = $('.pv-doc'); if (d) d.remove(); } });
})();
