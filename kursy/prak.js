/* =====================================================================
   ПРАКТИКА ПОСЛЕ ВИДЕОУРОКА (kursy/). Под каждым роликом:
     👀 Пример по шагам — тренажёр Builder (../oop/sim.js) сам решает похожую задачу, под каждым шагом «почему так»;
     🪜 Задачи 1 → 2 → 3 — сначала простая, потом сложнее; решаешь сам в тренажёре, галочки отмечаются сами
        (проверка кода, формы и того, что программа вывела). Есть подсказка, помощь и готовое решение;
     ❓ Проверь себя — вопросы теста этой темы из ../data/cpp.json (на английском + перевод, разбор вариантов).
   Данные — window.KZ['temaNN-chastN'] в kursy/zad-NN.js:
     { ex: { title, cond, project, first, steps:[{ t, why, do:[действия sim.doStep] }], end },
       tasks: [{ lvl, title, cond, project, checks:[[подпись, function (P, K, ran, out) → true/false]], hint, sol, note }],
       qt: номер темы для теста, qre: /слова вопросов/ }
   Прогресс — localStorage 'kursy-prak' ({ key: { ex:1, t0:1, t1:1, q:правильных } }), решения задач — 'kursy-task-<key>-<i>'.
   ===================================================================== */
(function () {
  'use strict';
  var esc = BSim.esc, hlc = function (c) { return '<pre class="c">' + BSim.hl(c) + '</pre>'; };
  var ST = {}; try { ST = JSON.parse(localStorage.getItem('kursy-prak')) || {}; } catch (e) { ST = {}; }
  var save = function () { try { localStorage.setItem('kursy-prak', JSON.stringify(ST)); } catch (e) {} };
  var mark = function (key, k, v) { (ST[key] = ST[key] || {})[k] = v == null ? 1 : v; save(); };

  /* заготовки проектов */
  var CONS = function (top, main) { return { console: true, units: { Unit1: '//---------------------------------------------------------------------------\n#include <iostream>\n#include <conio.h>\n#pragma hdrstop\nusing namespace std;\n//---------------------------------------------------------------------------\n' + (top ? top + '\n' : '') + '#pragma argsused\nint main(int argc, char* argv[])\n{\n' + (main ? main + '\n' : '') + '    getch();\n    return 0;\n}\n//---------------------------------------------------------------------------\n' } }; };
  var FORM = function (w, h, cap) { return { forms: [{ name: 'Form1', w: w || 380, h: h || 240, props: cap ? { Caption: cap } : {} }] }; };
  window.KZP = { CONS: CONS, FORM: FORM };

  /* проверки: код, компоненты, свойства, события, вывод программы */
  var K = {
    all: function (P) { return Object.keys(P.units).map(function (u) { return P.units[u]; }).join('\n').replace(/\/\/.*$/gm, ''); },
    code: function (P, re) { return re.test(K.all(P)); },
    comps: function (P, t, f) { var r = []; (P.forms || []).forEach(function (F) { if (f && F.name !== f) return; F.comps.forEach(function (c) { if (!t || c.type === t) r.push(c); }); }); return r; },
    has: function (P, t, n, f) { return K.comps(P, t, f).length >= (n || 1); },
    prop: function (P, t, p, re, f) { return K.comps(P, t, f).some(function (c) { return re.test(BSim.propOf(c, p)); }); },
    ev: function (P, t, e, f) { return K.comps(P, t, f).some(function (c) { return !!c.events[e]; }); },
    forms: function (P, n) { return (P.forms || []).length >= n; },
    /* вывод программы содержит все строки по порядку */
    out: function (out, list) { var s = String(out || ''), at = 0; return list.every(function (w) { var i = s.indexOf(w, at); if (i < 0) return false; at = i + w.length; return true; }); }
  };
  window.KZK = K;

  var sim = null, GEN = 0;
  function stopSim() { GEN++; if (sim && sim.runtime) sim.stop(); }
  /* что видно в запущенной программе: вывод консоли или тексты/значения всех компонентов окна */
  function runOut(S) {
    S = S || sim; var r = S && S.$ && S.$.run; if (!r) return '';
    var o = r.querySelector('.out'); if (o) return o.textContent;
    return [].map.call(r.querySelectorAll('[data-c], .dlg'), function (el) {
      var v = [].map.call(el.querySelectorAll('input:not([type=checkbox]):not([type=radio]),textarea'), function (x) { return x.value; }).join(' ');
      var sel = el.querySelector('select'); if (sel && sel.selectedIndex >= 0) v += ' ' + sel.options[sel.selectedIndex].text;
      return (el.textContent || '') + ' ' + v;
    }).join(' | ');
  }
  KZK.runOut = runOut;
  /* автотест: шаги sim.runPlay + { c, item: i } — щёлкнуть строку i списка ListBox */
  async function play(S, steps) {
    for (var i = 0; i < steps.length; i++) {
      var st = steps[i]; if (!S.runtime) return;
      var W = st.f ? S.runtime.forms[st.f].el : S.$.run, E = st.c && W.querySelector('[data-c="' + st.c + '"]');
      if (st.keys != null && E) {           /* набор с клавиатуры: OnKeyPress может «съесть» символ */
        var inp = E.querySelector('input,textarea'); inp.focus();
        for (var k = 0; k < st.keys.length; k++) { var ke = new KeyboardEvent('keypress', { key: st.keys[k], bubbles: true, cancelable: true }); if (inp.dispatchEvent(ke)) { inp.value += st.keys[k]; inp.dispatchEvent(new Event('input', { bubbles: true })); } await BSim.wait(60); }
        await BSim.wait(st.pause || 250); continue;
      }
      if (st.hover && E) { var tg = E.querySelector('button') || E; tg.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: 5, clientY: 5 })); await BSim.wait(st.pause || 300); continue; }
      if (st.item != null) { var w = st.f ? S.runtime.forms[st.f].el : S.$.run, el = w.querySelector('[data-c="' + st.c + '"] [data-i="' + st.item + '"]'); if (el) el.click(); await BSim.wait(st.pause || 350); }
      else await S.runPlay([st]);
    }
  }
  window.KZP.play = play;

  /* ---------- главная функция: вкладки практики под роликом ---------- */
  function render(box, key, tab) {
    var Z = window.KZ && window.KZ[key]; stopSim();
    if (!Z) { box.innerHTML = ''; return; }
    var S = ST[key] || {}, tabs = [['ex', '👀 Пример по шагам', S.ex]];
    Z.tasks.forEach(function (t, i) { tabs.push(['t' + i, (['🟢', '🟡', '🔴', '🟣'][i] || '•') + ' Задача ' + (i + 1) + ' · ' + ['легко', 'средне', 'сложнее', 'со звёздочкой'][Math.min(i, 3)], S['t' + i]]); });
    tabs.push(['q', '❓ Проверь себя (тест)', S.q != null]);
    tab = tab || (S.ex ? (tabs.filter(function (x) { return !x[2]; })[0] || tabs[0])[0] : 'ex');
    var nDone = tabs.filter(function (x) { return x[2]; }).length;
    box.innerHTML = '<div class="pk-head"><h2>🧩 Практика к уроку</h2><span class="mut">Сначала посмотри пример — потом реши сам: от простой задачи к сложной. Сделано ' + nDone + ' из ' + tabs.length + '</span></div>' +
      '<div class="steps pk-tabs">' + tabs.map(function (x) { return '<span data-tab="' + x[0] + '" class="' + (x[0] === tab ? 'on' : '') + (x[2] ? ' ok' : '') + '">' + x[1] + '</span>'; }).join('') + '</div><div class="pk-body"></div>';
    box.querySelectorAll('[data-tab]').forEach(function (b) { b.onclick = function () { render(box, key, b.getAttribute('data-tab')); box.scrollIntoView({ block: 'start' }); }; });
    var body = box.querySelector('.pk-body'), next = function (cur) { var i = tabs.map(function (x) { return x[0]; }).indexOf(cur); return tabs[i + 1] ? tabs[i + 1][0] : null; };
    var goNext = function (cur) { var n = next(cur); if (n) { render(box, key, n); box.scrollIntoView({ block: 'start' }); } };
    if (tab === 'ex') example(body, key, Z.ex, function () { mark(key, 'ex'); }, function () { goNext('ex'); });
    else if (tab === 'q') quiz(body, key, Z);
    else task(body, key, Z.tasks, +tab.slice(1), function () { goNext(tab); }, function () { render(box, key, tab); });
  }

  /* ---------- 👀 пример: курсор сам решает, под каждым шагом объяснение ---------- */
  function example(body, key, D, done, next) {
    body.innerHTML = '<div class="sec pk-cond"><b>Пример: ' + esc(D.title) + '</b><div>' + D.cond + '</div></div>' +
      '<div class="player"><div class="say"><div class="n"></div><div class="tx"></div><div class="ctl"><button class="btn" data-b>◀</button><button class="btn p" data-f>Начать ▶</button><button class="btn" data-a>▶▶ Всё подряд</button><button class="btn" data-r>↺</button></div><div class="bar"><i></i></div><div class="why"></div></div><div class="simbox"></div></div>';
    sim = new BSim.Sim(body.querySelector('.simbox'), { project: JSON.parse(JSON.stringify(D.project)) }); sim.demoLock = true; sim.locked = true;
    var S = sim, G = ++GEN, k = 0, busy = false, auto = false, steps = D.steps;
    var acts = function (st) { return st.do ? st.do : st.a ? [st] : []; };
    var show = function () {
      var st = steps[Math.min(k, steps.length - 1)];
      body.querySelector('.n').textContent = k >= steps.length ? 'Готово!' : k === 0 ? 'Пример по шагам' : 'Шаг ' + k + ' из ' + steps.length;
      body.querySelector('.tx').innerHTML = k >= steps.length ? (D.end || 'Пример разобран. Теперь твоя очередь — задача 1.') : k === 0 ? (D.first || 'Нажми «Начать» — курсор сам всё сделает, а здесь будет объяснение каждого шага.') : steps[k - 1].t;
      body.querySelector('.why').innerHTML = k > 0 && k <= steps.length && steps[k - 1].why ? '💡 ' + steps[k - 1].why : '';
      body.querySelector('.bar i').style.width = (k / steps.length * 100) + '%';
      body.querySelector('[data-f]').textContent = k >= steps.length ? 'Дальше: реши сам →' : (k === 0 ? 'Начать ▶' : 'Следующий шаг ▶');
    };
    var go = async function () {
      if (busy || G !== GEN) return; if (k >= steps.length) { done(); next(); return; }
      busy = true; var st = steps[k]; S.hlArea(st.hl || null); k++; show();
      for (var a of acts(st)) { if (G !== GEN) return; await S.doStep(a, false); }
      busy = false; if (k >= steps.length) { done(); S.demoLock = false; if (!S.runtime) S.locked = false; S.hlArea(null); show(); }
      if (auto && k < steps.length && G === GEN) { await BSim.wait(1100); go(); } else auto = false;
    };
    var jump = async function (to) { if (busy) return; busy = true; if (S.runtime) S.stop(); S.load(JSON.parse(JSON.stringify(D.project))); S.locked = true; S.demoLock = true; for (var i = 0; i < to; i++) for (var a of acts(steps[i])) if (a.a !== 'run') await S.doStep(a, true); k = to; busy = false; show(); };
    body.querySelector('[data-f]').onclick = go;
    body.querySelector('[data-a]').onclick = function () { auto = true; go(); };
    body.querySelector('[data-b]').onclick = function () { if (k > 0) jump(k - 1); };
    body.querySelector('[data-r]').onclick = function () { jump(0); };
    show();
  }

  /* ---------- 🪜 задача: решаешь сам, галочки отмечаются сами ---------- */
  function task(body, key, tasks, ti, next, again) {
    var t = tasks[ti], skey = 'kursy-task-' + key + '-' + ti, saved = null;
    try { saved = JSON.parse(localStorage.getItem(skey)); } catch (e) { saved = null; }
    body.innerHTML = '<div class="player"><div class="say"><div class="task"><b>' + ['🟢', '🟡', '🔴', '🟣'][Math.min(ti, 3)] + ' ' + esc(t.title) + '</b><div class="cond">' + t.cond + (t.prev && ti > 0 ? '<p class="mut">↪ Продолжаем задачу ' + ti + ': её код уже в тренажёре — дополни его.</p>' : '') + '</div></div>' +
      '<ul class="chk">' + t.checks.map(function (x, i) { return '<li data-k="' + i + '">' + x[0] + '</li>'; }).join('') + '</ul>' +
      '<div class="ctl"><button class="btn g" data-run>▶ Запустить (F9)</button>' + (t.test ? '<button class="btn p" data-test title="Программа запустится сама: введёт данные, нажмёт кнопки и проверит ответ">🧪 Проверить работу</button>' : '') + '<button class="btn" data-reset>↺ Сначала</button></div><div class="pk-win" hidden></div>' +
      (t.hint ? '<details class="sol"><summary>💡 Подсказка</summary><div>' + t.hint + '</div></details>' : '') +
      '<details class="sol"><summary>Показать решение (если совсем застрял)</summary>' + hlc(t.sol) + (t.note ? '<p>' + t.note + '</p>' : '') + '</details></div><div class="simbox"></div></div>';
    stopSim();
    var start = JSON.parse(JSON.stringify(t.project)), pv = null;
    if (!saved && t.prev && ti > 0) {   /* задача-усложнение: продолжаем с прошлой (твоё решение, а если его нет — готовое) */
      pv = null; try { pv = JSON.parse(localStorage.getItem('kursy-task-' + key + '-' + (ti - 1))); } catch (e) { pv = null; }
      start = pv && (ST[key] || {})['t' + (ti - 1)] ? pv : solProject(tasks[ti - 1]) || start;
    }
    sim = new BSim.Sim(body.querySelector('.simbox'), { project: saved || start });
    var pre = !saved && t.prev && ti > 0 && !(pv && (ST[key] || {})['t' + (ti - 1)]) && !solProject(tasks[ti - 1]) && tasks[ti - 1].solSteps;
    var ran = false, out = '', win = body.querySelector('.pk-win');
    var check = function () {
      var P = sim.json(), all = true;
      t.checks.forEach(function (x, i) { var ok = false; try { ok = !!x[1](P, K, ran, out, sim); } catch (e) { } body.querySelector('[data-k="' + i + '"]').classList.toggle('ok', ok); if (!ok) all = false; });
      try { localStorage.setItem(skey, JSON.stringify(P)); } catch (e) {}
      if (all) {
        if (!(ST[key] || {})['t' + ti]) { mark(key, 't' + ti); sim.msg('🎉 Все пункты выполнены! Задача решена.'); }
        win.hidden = false; win.innerHTML = '<b>🎉 Решено!</b> ' + (t.note || '') + ' <button class="btn p" data-next>' + (ti + 1 < tasks.length ? 'Следующая задача — сложнее →' : 'Дальше: проверь себя тестом →') + '</button>';
        win.querySelector('[data-next]').onclick = next;
      } else win.hidden = true;
    };
    var S0 = sim, live = function () { if (sim !== S0) return; out = runOut(); check(); };
    sim.on('change', function () { ran = false; check(); });
    sim.on('run', function () { ran = true; setTimeout(live, 120); setTimeout(live, 900); });
    ['click', 'input', 'change'].forEach(function (ev) { sim.$.run.addEventListener(ev, function () { setTimeout(live, 80); setTimeout(live, 700); }); });
    body.querySelector('[data-run]').onclick = function () { sim.runApp(); };
    var tb = body.querySelector('[data-test]');
    if (tb) tb.onclick = async function () { tb.disabled = true; sim.runApp(); await BSim.wait(300); if (sim.runtime) { await play(sim, t.test); ran = true; } live(); tb.disabled = false; };
    if (pre) { sim.locked = true; (async function () { for (var a of pre) await sim.doStep(a, true); sim.locked = false; check(); })(); }
    body.querySelector('[data-reset]').onclick = function () { if (!confirm('Начать задачу заново? Всё сделанное в ней сотрётся.')) return; localStorage.removeItem(skey); again(); };
    check();
  }

  /* готовое решение задачи → проект (для консольных задач: заголовок + sol) */
  function solProject(t) {
    if (t.solP) return t.solP();
    if (!t.project.console) return null;
    if (!/main\s*\(/.test(t.sol)) return CONS('', t.sol);     /* в sol только тело main */
    var u = t.project.units.Unit1, head = u.slice(0, u.indexOf('using namespace std;') + 20);
    return { console: true, units: { Unit1: head + '\n//---------------------------------------------------------------------------\n' + t.sol.replace(/int main\(/, '#pragma argsused\nint main(') + '\n//---------------------------------------------------------------------------\n' } };
  }
  window.KZP.solProject = solProject;

  /* ---------- ❓ проверь себя: вопросы теста темы ---------- */
  var QB = null;
  function loadQ() { return QB ? Promise.resolve(QB) : fetch('../data/cpp.json?v=5').then(function (r) { return r.json(); }).then(function (d) { QB = d.q; return QB; }); }
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function md(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\n/g, '<br>'); }
  function quiz(body, key, Z) {
    body.innerHTML = '<div class="sec">Загружаю вопросы…</div>';
    loadQ().then(function (Q) {
      var pool = Q.filter(function (q) { return q.t === Z.qt && q.v && q.v.length > 1 && (!Z.qre || Z.qre.test(q.q + ' ' + (q.tr || '') + ' ' + q.v.map(function (v) { return v[0]; }).join(' '))); });
      if (pool.length < 4) pool = pool.concat(shuf(Q.filter(function (q) { return q.t === Z.qt && q.v && q.v.length > 1 && pool.indexOf(q) < 0; })).slice(0, 4 - pool.length));
      var qs = shuf(pool).slice(0, 5), i = 0, ok = 0;
      var one = function () {
        if (i >= qs.length) {
          mark(key, 'q', ok);
          body.innerHTML = '<div class="sec"><h3>Итог: ' + ok + ' из ' + qs.length + '</h3><p>' + (ok === qs.length ? 'Отлично — тему понял! 🎉' : ok >= qs.length - 1 ? 'Почти идеально. Посмотри разбор ошибки и пройди ещё раз.' : 'Пересмотри ролик и пример по шагам — и попробуй ещё раз: вопросы каждый раз другие.') + '</p><button class="btn p" data-again>Ещё 5 вопросов</button> <a class="btn" href="../oop/#/' + Z.qt + '/quiz">Все вопросы темы ' + Z.qt + ' в курсе Builder</a></div>';
          body.querySelector('[data-again]').onclick = function () { quiz(body, key, Z); }; return;
        }
        var q = qs[i], opts = shuf(q.v.map(function (v, k) { return { v: v, k: k }; }));
        body.innerHTML = '<div class="sec pk-q"><div class="mut">Вопрос ' + (i + 1) + ' из ' + qs.length + ' · тема ' + Z.qt + '</div><p class="pk-qq">' + md(q.q) + '</p>' + (q.tr && q.tr !== q.q ? '<details class="pk-tr"><summary>🌐 Перевести</summary><p>' + md(q.tr) + '</p></details>' : '') +
          '<div class="pk-opts">' + opts.map(function (o, j) { return '<button class="btn pk-o" data-j="' + j + '">' + md(o.v[0]) + (o.v[1] ? '<small>' + md(o.v[1]) + '</small>' : '') + '</button>'; }).join('') + '</div><div class="pk-ans"></div></div>';
        body.querySelectorAll('.pk-o').forEach(function (b) {
          b.onclick = function () {
            var o = opts[+b.getAttribute('data-j')], right = o.k === 0; if (right) ok++;
            body.querySelectorAll('.pk-o').forEach(function (x) { x.disabled = true; var oo = opts[+x.getAttribute('data-j')]; if (oo.k === 0) x.classList.add('good'); else if (x === b) x.classList.add('bad'); });
            var why = q.why || q.ex || '', wo = !right && q.wo && q.wo[o.k - 1] ? '<p class="mut">Твой вариант: ' + md(q.wo[o.k - 1].replace(/^!/, '')) + '</p>' : '';
            body.querySelector('.pk-ans').innerHTML = '<p><b>' + (right ? '✔ Верно!' : '✘ Неверно.') + '</b> ' + md(why) + '</p>' + wo + '<button class="btn p" data-n>' + (i + 1 < qs.length ? 'Следующий вопрос →' : 'Итог →') + '</button>';
            var tr = body.querySelector('.pk-tr'); if (tr) tr.open = true;
            body.querySelector('[data-n]').onclick = function () { i++; one(); };
          };
        });
      };
      one();
    }, function () { body.innerHTML = '<div class="sec">Не удалось загрузить вопросы (нет интернета?).</div>'; });
  }

  window.KPRAK = { render: render, stop: stopSim, state: function () { return ST; } };
})();
