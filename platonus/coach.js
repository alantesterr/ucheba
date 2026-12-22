/* 🎯 Тренер: умные пачки по 40. Помнит каждый ответ (верно, время, подсказки, перевод, лупа, «угадал»),
   считает слабые темы, элементы (Edit, Memo…) и слова и сам собирает следующую пачку.
   Память: localStorage 'pt-coach'. Для Claude: COACH.report() — отчёт, COACH.asked(id) — «спросил в чате». */
(function () {
  'use strict';
  var KEY = 'pt-coach', SID = 'cppn', N = 40, INF = 1e9;
  var M = null;   /* { v, p: сколько пачек начато, ev: [...], w: {слово}, packs: [...], no: {id:1} } */
  function getJ(k, d) { try { return JSON.parse(localStorage.getItem(k) || '') || d; } catch (e) { return d; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(M)); } catch (e) { } }
  function fresh() { return { v: 1, p: 0, ev: [], w: {}, packs: [], no: {} }; }
  function init() {
    if (M) return; M = getJ(KEY, null); if (M && M.v) return; M = fresh();
    /* первый запуск: берём то, что уже записано в журнале и словаре лупы */
    var L = getJ('pt-log', {})[SID] || {};
    Object.keys(L).sort(function (a, b) { return (L[a].t || 0) - (L[b].t || 0); }).forEach(function (id) {
      var e = L[id]; if (!e.last) return; var h = Object.keys(e.h || {});
      M.ev.push({ id: id, d: e.t || 0, p: 0, ok: e.last === 'r' ? 0 : 1, ms: 0, k: e.last === 'y' ? (h.length && !(h.length === 1 && h[0] === 'tr') ? ['ref'] : ['tr']) : [], lw: 0, my: e.my || '' });
    });
    getJ('pt-words', []).forEach(function (o) { if (o.s === SID && o.tr.indexOf(' · ') < 0) M.w[o.w.toLowerCase()] = { b: 0, n: 1, tr: o.tr, due: 1 }; });
    save();
  }

  /* ---------- о чём вопрос: элементы и понятия ---------- */
  var EL = ['Edit', 'Memo', 'Label', 'StaticText', 'BitBtn', 'SpeedButton', 'Button', 'Panel', 'RadioGroup', 'RadioButton', 'CheckBox', 'ListBox', 'ComboBox', 'Timer', 'Image', 'StringGrid', 'GroupBox', 'PageControl', 'Form'];
  var CON = [['Мышь', /OnMouse|OnClick|OnDblClick|MouseDown|mouse/], ['Клавиатура', /OnKey|keyboard|KeyPreview|VK_/], ['Фокус', /focus|OnEnter|OnExit|TabOrder|TabStop/i], ['Цвет и шрифт', /->Color|Font|clRed|\bcolou?r/i], ['Размер и место', /Align|Anchors|\bWidth|\bHeight|\bLeft\b|\bTop\b|Constraints|AutoSize/], ['Окна и диалоги', /ShowModal|ShowMessage|Dialog|MessageBox/], ['Меню', /Menu/], ['Canvas', /Canvas|Pen\b|Brush/],
    ['Указатели', /pointer|\*p\b|address/i], ['Строки', /string|strlen|strcmp|strcpy|strcat|AnsiString/i], ['Массивы', /\barray|\[\d*\]/i], ['Циклы', /\bloop|for \(|while \(|\bdo\b/], ['Конструкторы', /constructor|destructor/i], ['Наследование', /inherit|derived|ancestor|descendant|base class/i], ['__property', /__property|getter|setter|published/], ['События', /\bevent/i], ['Функции', /\bfunction|prototype|parameter/i], ['switch и if', /switch|\bif\b/]];
  var TG = {};
  function tags(q) {
    if (TG[q.id]) return TG[q.id]; var s = q.q + ' ' + q.v[0][0], o = [];
    EL.forEach(function (n) { var re = n === 'Form' ? /\bT?Forms?\d?\b/i : new RegExp('(^|[^A-Za-z])T?' + n + '(\\d|s?\\b)'); if (re.test(s)) o.push(n); });
    CON.forEach(function (c) { if (c[1].test(s)) o.push(c[0]); });
    return TG[q.id] = o;
  }

  /* ---------- состояние вопроса ---------- */
  var HELP = { g: 1, ai: 1, lec: 1, pr: 1, why: 1, ref: 1 };
  /* 1 — знаю сам; меньше — слабее */
  function score(e) {
    if (!e.ok) return 0; if (e.gs) return .3;
    if (e.k.some(function (k) { return HELP[k]; })) return .4;
    if (e.slow) return .7; if ((e.af || []).length) return .75; return 1;
  }
  /* читал по-английски сам? */
  function engOk(e) { return e.k.indexOf('tr') < 0 && !e.lw; }
  function states(m) {
    var S = {};
    m.ev.forEach(function (e) {
      var s = S[e.id] = S[e.id] || { n: 0, bad: 0, st: 0, weak: 0, due: INF, sc: 1 }, c = score(e); s.n++; s.sc = c; s.p = e.p; s.eng = engOk(e);
      if (!e.ok) { s.bad++; s.weak = 1; s.st = 0; s.due = e.p + 1; }
      else if (c <= .3) { s.weak = 1; s.st = 0; s.due = e.p + 1; }
      else if (c <= .4) { s.weak = 1; s.st = 0; s.due = e.p + 2; }
      else if (s.weak) { s.st++; s.due = s.st >= 3 ? INF : e.p + (s.st === 1 ? 2 : 4); if (s.st >= 3) s.weak = 0; }
      else if (c < 1) { s.st = 1; s.weak = 1; s.due = e.p + 4; }
      else if (e.k.indexOf('tr') >= 0) s.due = e.p + 3;       /* знал, но читал перевод — вернуть, прочитать самому */
      else if (e.lw >= 3) s.due = e.p + 4;
      else s.due = INF;
    });
    Object.keys(m.no).forEach(function (id) { if (S[id] && S[id].sc > 0) { S[id].due = INF; S[id].weak = 0; } });
    return S;
  }
  /* насколько крепко знаю тему / элемент: 0..1, свежие ответы важнее */
  function skills(m, by) {
    var A = {}, add = function (k, v, w) { var a = A[k] = A[k] || { s: .6 * 2, w: 2, n: 0, bad: 0 }; a.s = a.s * .97 + v * w; a.w = a.w * .97 + w; a.n++; if (v < .5) a.bad++; };
    m.ev.forEach(function (e) { var q = by[e.id]; if (!q) return; var c = score(e); add('t' + q.t, c, 1); tags(q).forEach(function (g) { add('g' + g, c, 1); }); });
    Object.keys(A).forEach(function (k) { A[k].p = A[k].s / A[k].w; }); return A;
  }
  function hasWord(q, ws) { var s = ' ' + q.q.toLowerCase() + ' '; return ws.filter(function (w) { return s.indexOf(w) >= 0; }).length; }

  /* ---------- сбор пачки ---------- */
  function isB(q) { return !!q.base || q.mt === 2; }   /* «база» для пачек = база + новые из пробника преподавателя */
  function build(m, all, rnd) {
    rnd = rnd || Math.random; var by = {}; all.forEach(function (q) { by[q.id] = q; });
    var P = m.p + 1, S = states(m), A = skills(m, by), learn = Object.keys(m.w).filter(function (w) { return m.w[w].b < 3; });
    var need = function (q) {
      var t = A['t' + q.t], x = 1 - (t ? t.p : .6), g = 0; tags(q).forEach(function (k) { var a = A['g' + k]; if (a) g = Math.max(g, 1 - a.p); });
      return x + g * 1.2 + Math.min(3, hasWord(q, learn)) * .12 + rnd() * .5;
    };
    var sort = function (a) { return a.map(function (q) { return [need(q), q]; }).sort(function (x, y) { return y[0] - x[0]; }).map(function (x) { return x[1]; }); };
    var unB = all.filter(function (q) { return isB(q) && !S[q.id]; }), unN = all.filter(function (q) { return !isB(q) && !S[q.id]; }), kt = function (q) { return q.t + (q.mt === 2 ? 'p' : ''); }, baseOn = unB.length > 0;
    var out = [], inn = {}, tc = {}, why = { rep: 0, base: 0, nw: 0, chk: 0 }, put = function (q, k) { if (inn[q.id] || out.length >= N) return false; inn[q.id] = k; out.push(q); why[k]++; tc[q.t] = (tc[q.t] || 0) + 1; return true; };
    /* 1. повторы, которым пора: сначала ошибки */
    var due = all.filter(function (q) { return S[q.id] && S[q.id].due <= P && (!baseOn || isB(q)); }).sort(function (a, b) { var x = S[a.id], y = S[b.id]; return (x.sc - y.sc) || (y.bad - x.bad) || (x.due - y.due); });
    due.slice(0, baseOn ? 12 : 14).forEach(function (q) { put(q, 'rep'); });
    /* 2. база, пока не кончилась; потом — все 15 тем и новые */
    var fill = function (list, k, cap) { sort(list).forEach(function (q) { if (out.length < N && (tc[q.t] || 0) < cap) put(q, k); }); };
    if (baseOn) { /* доля темы — по остатку базы, чтобы большая тема 11 не скопилась в конце */
      var rt = {}, bc = {}, slots = N - out.length; unB.forEach(function (q) { rt[kt(q)] = (rt[kt(q)] || 0) + 1; });
      sort(unB).forEach(function (q) { var k = kt(q); if ((bc[k] || 0) < Math.max(1, Math.ceil(slots * rt[k] / unB.length)) && put(q, 'base')) bc[k] = (bc[k] || 0) + 1; });
      fill(unB, 'base', INF); }
    if (out.length < N) {
      var ts = {}; all.forEach(function (q) { ts[q.t] = 1; });
      Object.keys(ts).forEach(function (t) { if (tc[t]) return; var c = sort(unN.filter(function (q) { return String(q.t) === t; }))[0] || all.filter(function (q) { return String(q.t) === t && !inn[q.id]; }).sort(function (a, b) { return (S[a.id] ? S[a.id].sc * 100 + S[a.id].p : 0) - (S[b.id] ? S[b.id].sc * 100 + S[b.id].p : 0); })[0]; if (c) put(c, S[c.id] ? 'chk' : 'nw'); });
      fill(unN, 'nw', 9); fill(unN, 'nw', INF);
      due.forEach(function (q) { put(q, 'rep'); });
      all.filter(function (q) { return S[q.id] && !m.no[q.id]; }).sort(function (a, b) { return S[a.id].p - S[b.id].p || rnd() - .5; }).forEach(function (q) { put(q, 'chk'); });
    }
    for (var i = out.length - 1; i > 0; i--) { var j = rnd() * (i + 1) | 0, t = out[i]; out[i] = out[j]; out[j] = t; }
    return { q: out, why: why, left: unB.length, leftN: unN.length, baseOn: baseOn };
  }
  /* контрольная: все 15 тем, вопросы, которых ещё не было, без подсказок */
  function control(m, all) {
    var S = states(m), T = {}, sh = function (a) { return a.map(function (q) { return [Math.random() + (S[q.id] ? 1 : 0), q]; }).sort(function (x, y) { return x[0] - y[0]; }).map(function (x) { return x[1]; }); };
    sh(all).forEach(function (q) { (T[q.t] = T[q.t] || []).push(q); }); var out = [], ks = Object.keys(T);
    while (out.length < N) ks.forEach(function (k) { if (out.length < N && T[k].length) out.push(T[k].shift()); });
    return sh(out);
  }

  /* ---------- слова ---------- */
  var STOP = {}; 'a an the of is are was were be been being am to in on at by for with and or not it its this that as if from you your do does did has have had can will no yes i he she they we me my one two three 1 2 int char bool float double void true false null cout cin string what which what’s component class object method code text error form use used name type function program project button label panel timer menu color font index symbol number size copy start stop yes new program computer algorithm operator compiler variable constant constructor destructor array element event value property parameter argument system memory file window mouse key keyboard screen click image when only other all any not can how one first'.split(' ').forEach(function (w) { STOP[w] = 1; });
  function short(tr) { return String(tr).replace(/\(.*?\)/g, '').split(/[;|]/)[0].split(',').slice(0, 2).join(',').trim(); }
  function okWord(w, tr) { var s = short(tr); return !STOP[w] && !(EASY.test(w) && w.split(' ').length < 3) && w.length > 2 && /[а-яё]/i.test(s) && s.length < 45 && !/не переводится|артикль|связка|имя|тип /.test(String(tr)); }
  var FQ = null;
  function words(q) {
    var D = window.PTH && PTH.dict && PTH.dict(); if (!D) return []; var s = (q.q.replace(/```[\s\S]*?```/g, ' ') + ' . ' + q.v.map(function (v) { return v[0]; }).join(' . ')).toLowerCase(), o = {};
    Object.keys(D.p).forEach(function (p) { if ((' ' + s.replace(/[^a-z' -]+/g, ' ') + ' ').indexOf(' ' + p + ' ') >= 0 && okWord(p, D.p[p][0])) o[p] = D.p[p][0]; });
    (s.match(/[a-z][a-z'-]+/g) || []).forEach(function (w) { var b = PTH.lem(w); if (b && okWord(b, D.w[b][0])) o[b] = D.w[b][0]; }); return Object.keys(o).map(function (w) { return [w, o[w]]; });
  }
  var EASY = /^(what|which) |^(will|is|are) (be|the)$/;
  function freq(all) { if (FQ) return FQ; FQ = {}; all.forEach(function (q) { words(q).forEach(function (w) { FQ[w[0]] = (FQ[w[0]] || 0) + 1; }); }); return FQ; }
  /* разминка: слова, на которых споткнулся, и самые частые слова этой пачки, которые ещё не проверял */
  function wordList(m, qs, all) {
    var P = m.p + 1, F = freq(all), ex = {}, tr = {}; qs.forEach(function (q) { words(q).forEach(function (w) { if (!ex[w[0]]) ex[w[0]] = q; tr[w[0]] = w[1]; }); });
    var old = Object.keys(m.w).filter(function (w) { var o = m.w[w]; return o.b < 3 && o.due <= P && (o.n || okWord(w, o.tr)); }).sort(function (a, b) { return (ex[b] ? 1 : 0) - (ex[a] ? 1 : 0) || m.w[a].b - m.w[b].b || m.w[b].n - m.w[a].n; }).slice(0, 10);
    var nw = Object.keys(ex).filter(function (w) { return !m.w[w]; }).sort(function (a, b) { return F[b] - F[a]; }).slice(0, 18 - old.length);
    return old.concat(nw).map(function (w) { return { w: w, tr: m.w[w] ? m.w[w].tr : tr[w], q: ex[w] || all.filter(function (q) { return q.q.toLowerCase().indexOf(w) >= 0; })[0] }; });
  }
  function markWord(w, tr, ok) {
    var first = !M.w[w], o = M.w[w] = M.w[w] || { b: 0, n: 0, tr: tr, due: 0 };
    if (ok) { o.b = first ? 3 : Math.min(3, o.b + 1); o.due = M.p + 1 + [0, 1, 2, 0][o.b]; } else { o.b = 0; o.bad = (o.bad || 0) + 1; o.due = M.p + 2; }
  }

  /* ---------- запись ---------- */
  var SH = null, t0 = 0;
  function on(x) { var t = window.PT && PT.S.T; return PT.S.s === SID && t && !t.done && x; }
  function tick() { if (SH && SH.a == null && t0) SH.tm = (SH.tm || 0) + Math.min(240000, Date.now() - t0); t0 = document.hidden ? 0 : Date.now(); }
  document.addEventListener('visibilitychange', tick);
  function slow(q, ms) { var w = (q.q + ' ' + q.v.map(function (v) { return v[0]; }).join(' ')).split(/\s+/).length; return ms > (15 + w * 1.1) * 1000; }
  function last(id) { for (var i = M.ev.length - 1; i >= 0; i--) if (M.ev[i].id === id) return M.ev[i]; return null; }
  function show(x) { if (!on(x)) return; if (SH !== x) { tick(); SH = x; t0 = Date.now(); } bar(x); }
  function ans(x) { if (!on(x) || x.ms != null) return; if (SH === x && t0) { x.ms = (x.tm || 0) + Math.min(240000, Date.now() - t0); t0 = 0; } else x.ms = x.tm || 0; }
  function rec(x, v) {
    if (PT.S.s !== SID || v == null) return; init(); var k = x.hb ? Object.keys(x.h || {}) : [], ms = x.ms || 0;
    var e = { id: x.q.id, d: Date.now(), p: PT.S.T && PT.S.T.pk || M.p, ok: v ? 1 : 0, ms: ms, k: k, lw: x.lw || 0 }; if (PT.S.T && PT.S.T.ct) e.ct = 1;
    if (!v && x.q.v[x.a]) e.my = x.q.v[x.a][0]; if (v && slow(x.q, ms)) e.slow = 1; M.ev.push(e); save(); setTimeout(function () { if (SH === x) bar(x); }, 0);
  }
  function use(k, x) { if (!x || !x.rec || PT.S.s !== SID || k === 'tr') return; var e = last(x.q.id); if (!e) return; e.af = e.af || []; if (e.k.indexOf(k) < 0 && e.af.indexOf(k) < 0) { e.af.push(k); save(); } }
  function look(w, tr, x) {
    if (!window.PT || PT.S.s !== SID) return; init(); if (x && x.a == null) x.lw = (x.lw || 0) + 1;
    if (tr.indexOf(' · ') >= 0) return; w = w.toLowerCase(); if (/^(a|an|the|of|is|are|to|in|on|at|by|it)$/.test(w)) return;
    var lp = PT.S.T && PT.S.T.pk || 0, lk = (M.lk = M.lk || {}), lst = lk[lp] = lk[lp] || []; if (!lst.some(function (z) { return z[0] === w; })) lst.push([w, x ? x.q.id : '']);
    var o = M.w[w] = M.w[w] || { b: 0, n: 0, tr: tr, due: 0 }; o.n++; o.b = 0; o.due = M.p + 1; save();
  }
  function asked(id) { init(); var e = last(id); if (e) { e.af = e.af || []; if (e.af.indexOf('claude') < 0) e.af.push('claude'); } else (M.ask = M.ask || {})[id] = 1; save(); return !!e; }

  /* «угадал» и «больше не давать» под вопросом */
  function bar(x) {
    var w = document.querySelector('.qwrap'), b = document.getElementById('cbar'); if (b) b.remove(); if (!w || !x.rec || PT.S.s !== SID || x.a == null || PT.S.T.all) return;
    var e = last(x.q.id); if (!e) return; b = document.createElement('div'); b.id = 'cbar'; b.className = 'cbar';
    b.innerHTML = (e.ok ? '<button type="button" data-c="gs" class="' + (e.gs ? 'on' : '') + '">🤔 Угадал, не знал точно</button><button type="button" data-c="no" class="' + (M.no[x.q.id] ? 'on' : '') + '">😎 Лёгкий, больше не давать</button>' : '<span>📌 Вернётся в следующей пачке</span>');
    w.after(b); b.onclick = function (ev) { var k = ev.target.closest('[data-c]'); if (!k) return; k = k.getAttribute('data-c'); if (k === 'gs') { e.gs = e.gs ? 0 : 1; if (e.gs) delete M.no[x.q.id]; } else { if (M.no[x.q.id]) delete M.no[x.q.id]; else { M.no[x.q.id] = 1; e.gs = 0; } } save(); bar(x); };
  }

  /* ---------- экраны ---------- */
  function esc(s) { return PT.esc(s); }
  function pct(x) { return Math.round(x * 100) + '%'; }
  function tname(n) { var d = PT.data() || {}, t = (d.topics || []).filter(function (o) { return o.n === n; })[0]; return t ? t.t || t.name || t.title || '' : ''; }
  function weak(A, pre, n) { return Object.keys(A).filter(function (k) { return k[0] === pre && A[k].n >= 2 && A[k].bad && A[k].p < .78; }).sort(function (a, b) { return A[a].p - A[b].p; }).slice(0, n).map(function (k) { return { k: k.slice(1), p: A[k].p, n: A[k].n, bad: A[k].bad }; }); }
  function info() {
    init(); var all = PT.pool(), by = {}, c = { b: 0, bs: 0, n: 0, ns: 0, ok: 0, wk: 0 }; all.forEach(function (q) { by[q.id] = q; }); var S = states(M);
    all.forEach(function (q) { var s = S[q.id]; if (isB(q)) { c.b++; if (s) c.bs++; } else { c.n++; if (s) c.ns++; } if (s) { if (s.weak) c.wk++; else c.ok++; } });
    var l = M.ev.slice(-80); c.e = l.length ? l.filter(engOk).length / l.length : 0; c.self = l.length ? l.filter(function (e) { return score(e) >= .7; }).length / l.length : 0; c.A = skills(M, by); c.S = S; c.by = by; c.all = all; return c;
  }
  function line(t, a, b) { return '<div class="cl"><span>' + t + '</span><i><u style="width:' + (b ? a / b * 100 : 0) + '%"></u></i><b>' + a + ' / ' + b + '</b></div>'; }
  function card() {
    if (PT.S.s !== SID) return; PT.load(SID).then(function () {
      var h = document.querySelector('.cont .card'); if (!h) return; var old = document.getElementById('coach'); if (old) old.remove();
      var c = info(), live = getJ('pt-live', {})[SID + '|pk'], b = build(M, c.all), wt = weak(c.A, 't', 3), wg = weak(c.A, 'g', 5), el = document.createElement('div'); el.id = 'coach'; el.className = 'coach';
      var got = live ? live.it.filter(function (y) { return y.a != null; }).length : 0;
      el.innerHTML = '<h3>🎯 ' + (live ? 'Пачка ' + live.pk + ' начата: ' + got + ' из ' + live.it.length : 'Пачка ' + (M.p + 1) + ': 40 вопросов для тебя') + '</h3>' +
        (live ? '' : '<p>' + (b.why.rep ? b.why.rep + ' на повтор, ' : '') + (b.why.base ? b.why.base + ' из базы и пробника' : '') + (b.why.base && b.why.nw ? ', ' : '') + (b.why.nw ? b.why.nw + ' новых' : '') + (b.why.chk ? (b.why.base || b.why.nw ? ', ' : '') + b.why.chk + ' на проверку' : '') + '</p>') +
        '<div class="cb"><button class="btn btn-success" data-k="go" type="button">' + (live ? 'Продолжить пачку' : 'Начать пачку') + '</button><button class="btn btn-outline" data-k="w" type="button">🔤 Слова</button>' + (lupaWords().length ? '<button class="btn btn-outline" data-k="wr" type="button">✍️ Слова из лупы</button>' : '') + '<button class="btn btn-outline" data-k="ct" type="button">📝 Контрольная без подсказок</button><button class="btn btn-info" data-ank type="button">📋 Все списки вопросов</button></div>' +
        line('База + пробник пройдены', c.bs, c.b) + (c.n ? line('Новые пройдены', c.ns, c.n) : '') +
        (M.ev.length ? '<p class="cs">Последние ответы: <b>' + pct(c.self) + '</b> знал сам · <b>' + pct(c.e) + '</b> прочитал по-английски без лупы и перевода · на повторе ' + c.wk + '</p>' : '') +
        (wt.length ? '<p class="cs">Слабые темы: ' + wt.map(function (o) { return '<b>' + o.k + '</b> ' + esc(tname(+o.k)).slice(0, 40) + ' (' + pct(o.p) + ')'; }).join(' · ') + '</p>' : '') + (wg.length ? '<p class="cs">Путаешься в: ' + wg.map(function (o) { return '<b>' + esc(o.k) + '</b>'; }).join(', ') + '</p>' : '');
      h.prepend(el);
      el.onclick = function (e) { var k = e.target.closest('[data-k]'); if (!k) return; k = k.getAttribute('data-k'); if (k === 'go') next(); if (k === 'w') warm(b.q, null); if (k === 'wr') { var mm = PT.modal('Слова из лупы', '<div id="wxm"></div>', '', 1); mm.onclick = null; write(mm.querySelector('#wxm'), lupaWords()); } if (k === 'ct') ctl(); };
    });
  }
  function next() {
    init(); var live = getJ('pt-live', {})[SID + '|pk']; if (live) return PT.resume(live);
    PT.load(SID).then(function () { var b = build(M, PT.pool()); warm(b.q, function () { M.p++; M.packs.push({ p: M.p, d: Date.now(), ids: b.q.map(function (q) { return q.id; }) }); save(); PT.startPack(b.q, 'Пачка ' + M.p, M.p, 0); }); });
  }
  function ctl() {
    var live = getJ('pt-live', {})[SID + '|pk'], go = function () { init(); M.p++; var q = control(M, PT.pool()); M.packs.push({ p: M.p, d: Date.now(), ct: 1, ids: q.map(function (o) { return o.id; }) }); save(); PT.startPack(q, 'Контрольная', M.p, 1); };
    if (live) return PT.toast('warn', 'Сначала закончи пачку', 'Нажми «Продолжить пачку» и дойди до конца'); go();
  }
  /* разминка слов: выбери перевод */
  function warm(qs, done) {
    var dl = window.PTH && PTH.loadDict ? PTH.loadDict() : null;
    Promise.resolve(dl).then(function () {
      var D = PTH.dict(); if (!D) return done && done(); var all = PT.pool(), L = wordList(M, qs, all), i = 0, bad = [], n0 = L.length; if (!L.length) return done ? done() : PT.toast('info', 'Слова', 'Все слова этой пачки ты уже знаешь');
      var F = freq(all), pool = Object.keys(F).filter(function (w) { return D.w[w] && !/[A-Za-z_]/.test(D.w[w][0]); }), near = function (a, b) { a = a.toLowerCase().split(/[ ,]+/); b = b.toLowerCase(); return a.some(function (z) { return z.length > 2 && b.indexOf(z.slice(0, 5)) >= 0; }); }, m = PT.modal('🔤 Разминка: слова этой пачки', '<div id="cw"></div>', ''), fin = 0;
      var end = function () { if (fin) return; fin = 1; save(); m.remove(); if (done) done(); else card(); };
      var cl = m.querySelector('.mdl-x'); cl.onclick = function () { fin = 1; save(); m.remove(); }; m.onclick = null;
      var box = m.querySelector('#cw');
      (function step() {
        if (i >= L.length) {
          box.innerHTML = '<div class="cwq"><b>Готово: ' + (n0 - bad.length) + ' из ' + n0 + '</b></div>' + (bad.length ? '<p>Запомни, они вернутся:</p><ul class="cwl">' + bad.map(function (o) { return '<li><b>' + esc(o.w) + '</b> — ' + esc(short(o.tr)) + '</li>'; }).join('') + '</ul>' : '') + '<button class="btn btn-success" type="button">' + (done ? 'К вопросам' : 'Закрыть') + '</button>';
          box.querySelector('button').onclick = end; return;
        }
        var o = L[i], right = short(o.tr), opt = [right], g = 0; while (opt.length < 4 && g++ < 300) { var s = short(D.w[pool[Math.random() * pool.length | 0]][0]), ok0 = !opt.some(function (z) { return z === s || near(s, z) || near(z, s); }); if (ok0) opt.push(s); } opt.sort(function () { return Math.random() - .5; });
        var ctx = o.q ? o.q.q.replace(/```[\s\S]*?```/g, ' ').replace(/`/g, '') : '', at = ctx.toLowerCase().indexOf(o.w), c = at >= 0 ? (at > 70 ? '…' : '') + esc(ctx.slice(Math.max(0, at - 70), at)) + '<mark>' + esc(ctx.slice(at, at + o.w.length)) + '</mark>' + esc(ctx.slice(at + o.w.length, at + o.w.length + 70)) : '';
        box.innerHTML = '<div class="cwn">' + (i + 1) + ' из ' + L.length + (done ? ' <a href="#" data-sk>пропустить разминку</a>' : '') + '</div><div class="cwq">' + esc(o.w) + '</div>' + (c ? '<p class="cwc">' + c + '</p>' : '') + '<div class="cwo">' + opt.map(function (s, j) { return '<button type="button" data-o="' + j + '">' + esc(s) + '</button>'; }).join('') + '<button type="button" data-o="-1" class="dk">Не знаю</button></div>';
        var sk = box.querySelector('[data-sk]'); if (sk) sk.onclick = function (e) { e.preventDefault(); end(); };
        var lock = 0; box.querySelector('.cwo').onclick = function (e) {
          var b = e.target.closest('[data-o]'); if (!b || lock) return; lock = 1; var ok = opt[+b.getAttribute('data-o')] === right; if (!o.re) { markWord(o.w, o.tr, ok); save(); }
          box.querySelectorAll('[data-o]').forEach(function (z) { if (opt[+z.getAttribute('data-o')] === right) z.classList.add('ok'); }); if (!ok) { b.classList.add('no'); if (!o.re) { bad.push(o); L.push({ w: o.w, tr: o.tr, q: o.q, re: 1 }); } }
          setTimeout(function () { i++; if (!fin) step(); }, ok ? 350 : 1700);
        };
      })();
    });
  }

  /* ---------- пишу сам: слова из лупы, англ → рус, потом рус → англ. Программа НЕ проверяет, сверяет ученик ---------- */
  function lupaWords(p) {   /* p — номер пачки; без номера — все невыученные слова из лупы */
    init(); var o = {}, D = getJ('pt-words', []);
    if (p) {
      ((M.lk || {})[p] || []).forEach(function (z) { o[z[0]] = z[1]; });
      var k = M.packs.filter(function (z) { return z.p === p; })[0]; if (k) D.forEach(function (z) { var w = z.w.toLowerCase(); if (z.s === SID && z.t >= k.d && (!k.done || z.t <= k.done) && M.w[w] && !(w in o)) o[w] = z.q; });
    } else Object.keys(M.w).filter(function (w) { return M.w[w].n && M.w[w].b < 3; }).sort(function (a, b) { return M.w[b].n - M.w[a].n; }).slice(0, 20).forEach(function (w) { var z = D.filter(function (y) { return y.w.toLowerCase() === w; })[0]; o[w] = z ? z.q : ''; Object.keys(M.lk || {}).forEach(function (k) { M.lk[k].forEach(function (y) { if (y[0] === w && y[1]) o[w] = y[1]; }); }); });
    return Object.keys(o).filter(function (w) { return M.w[w]; }).map(function (w) { return { w: w, tr: M.w[w].tr, id: o[w] }; });
  }
  function ctxOf(o) {
    var q = PT.pool().filter(function (z) { return z.id === o.id; })[0]; if (!q) return ''; var L = [q.q.replace(/```[\s\S]*?```/g, ' ')].concat(q.v.map(function (v) { return v[0]; })).map(function (t) { return t.replace(/`/g, ''); });
    var W = [o.w]; if (o.w.length > 4) W.push(o.w.slice(0, -1));
    for (var j = 0; j < W.length; j++) for (var i = 0; i < L.length; i++) { var at = L[i].toLowerCase().indexOf(W[j]); if (at >= 0) { var a = Math.max(0, at - 60), z = at + W[j].length; while (/[a-z]/i.test(L[i][z] || '')) z++; return (a ? '…' : '') + esc(L[i].slice(a, at)) + '<mark>' + esc(L[i].slice(at, z)) + '</mark>' + esc(L[i].slice(z, z + 60)) + (L[i].length > z + 60 ? '…' : ''); } } return '';
  }
  function write(box, L, back) {
    var st = 1, open = 0, mix = function (a) { return a.map(function (x) { return [Math.random(), x]; }).sort(function (x, y) { return x[0] - y[0]; }).map(function (x) { return x[1]; }); }, A = L.slice();
    var draw = function () {
      var en = st === 1; open = 0;
      box.innerHTML = '<h3>✍️ Слова из лупы · ' + (en ? 'шаг 1 из 2: что это значит?' : 'шаг 2 из 2: вспомни по-английски') + '</h3><p class="cs">' + (en ? 'Пиши своими словами, с чем ассоциируется. Можно синонимы.' : 'Теперь наоборот: смотри на русское и пиши английское.') + ' Enter — к следующему слову. Оценки нет, сверишь сам.</p>' +
        '<div class="wx">' + A.map(function (o, i) { return '<div class="wr" data-r="' + i + '"><div class="wq"><b>' + esc(en ? o.w : o.tr) + '</b>' + (en ? '<small>' + ctxOf(o) + '</small>' : '') + '</div><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" lang="' + (en ? 'ru' : 'en') + '" aria-label="' + esc(en ? o.w : o.tr) + '"><div class="wa"></div></div>'; }).join('') + '</div><div class="cb"><button class="btn btn-success" type="button" data-w="go">Показать, как правильно</button></div>';
      var I = box.querySelectorAll('input'); I.forEach(function (n, i) { n.onkeydown = function (e) { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); if (I[i + 1]) I[i + 1].focus(); else box.querySelector('[data-w=go]').focus(); } }; });
    };
    var reveal = function () {
      open = 1; var en = st === 1;
      box.querySelectorAll('.wr').forEach(function (n) { var o = A[+n.getAttribute('data-r')], v = n.querySelector('input').value.trim(), m = M.w[o.w]; if (v) { if (en) m.ru = v; else m.en = v; } n.querySelector('input').readOnly = true; n.querySelector('.wa').innerHTML = '<b>' + esc(en ? o.tr : o.w) + '</b><button type="button" data-w="no">не вспомнил</button>'; });
      box.querySelector('.cb').innerHTML = '<button class="btn btn-success" type="button" data-w="next">' + (en ? 'Теперь с русского на английский' : 'Готово') + '</button><button class="btn btn-outline" type="button" data-w="again">Ещё раз</button>'; save();
    };
    box.onclick = function (e) {
      var b = e.target.closest('[data-w]'); if (!b) return; var k = b.getAttribute('data-w');
      if (k === 'go') reveal();
      if (k === 'no') { var o = A[+b.closest('.wr').getAttribute('data-r')], m = M.w[o.w]; b.classList.toggle('on'); m.b = 0; if (b.classList.contains('on')) { m.bad = (m.bad || 0) + 1; m.due = M.p + 1; } else m.bad = Math.max(0, (m.bad || 0) - 1); save(); }
      if (k === 'again') { A = mix(A); draw(); box.querySelector('input').focus(); }
      if (k === 'next') { if (st === 1) { st = 2; A = mix(L); draw(); box.scrollIntoView({ block: 'start' }); box.querySelector('input').focus(); } else { box.innerHTML = '<h3>✍️ Слова повторены</h3><p>Слова с пометкой «не вспомнил» придут в следующей разминке.</p><div class="cb"><button class="btn btn-outline" type="button" data-w="re">Пройти ещё раз</button></div>'; if (back) back(); } }
      if (k === 're') { st = 1; A = L.slice(); draw(); }
    };
    draw();
  }

  /* итог пачки */
  function sum(T) {
    if (PT.S.s !== SID) return ''; init(); var by = {}; PT.pool().forEach(function (q) { by[q.id] = q; });
    var E = T.it.map(function (x) { return x.rec && x.a != null ? last(x.q.id) : null; }).filter(Boolean); if (!E.length) return '';
    var g = { self: 0, help: 0, bad: 0, slow: 0, gs: 0, eng: 0 }, lw = 0, ms = 0; E.forEach(function (e) { var s = score(e); if (!e.ok) g.bad++; else if (e.gs) g.gs++; else if (s === .4) g.help++; else if (e.slow) g.slow++; else g.self++; if (engOk(e)) g.eng++; lw += e.lw; ms += e.ms; });
    var pk = M.packs.filter(function (p) { return p.p === T.pk; })[0]; if (pk) { pk.done = Date.now(); pk.sum = g; pk.n = E.length; save(); }
    var bad = E.filter(function (e) { return score(e) <= .4; }), A = skills(M, by), wt = weak(A, 't', 4), wg = weak(A, 'g', 6);
    var LW = lupaWords(T.pk || 0); if (!T.pk) LW = [];
    if (LW.length) setTimeout(function () { var b = document.getElementById('wex'); if (b) write(b, LW); }, 0);
    return (T.pk ? '<div class="coach" id="wex">' + (LW.length ? '' : '<h3>✍️ Слова из лупы</h3><p>В этой пачке ты не смотрел слова лупой. Молодец, писать нечего.</p>') + '</div>' : '') + '<div class="coach"><h3>🎯 Разбор</h3><p>Сам и уверенно: <b>' + g.self + '</b> · долго думал: <b>' + g.slow + '</b> · угадал: <b>' + g.gs + '</b> · с подсказкой: <b>' + g.help + '</b> · ошибки: <b>' + g.bad + '</b></p>' +
      '<p>🇬🇧 Без лупы и перевода прочитал: <b>' + g.eng + ' из ' + E.length + '</b>' + (lw ? ', слов смотрел: ' + lw : '') + '. В среднем ' + Math.round(ms / E.length / 1000) + ' с на вопрос.</p>' +
      (wt.length ? '<p>Слабые темы: ' + wt.map(function (o) { return '<b>' + o.k + '</b> ' + esc(tname(+o.k)).slice(0, 45); }).join(' · ') + '</p>' : '') + (wg.length ? '<p>Путаешься в: ' + wg.map(function (o) { return '<b>' + esc(o.k) + '</b>'; }).join(', ') + '. Таких вопросов станет больше.</p>' : '') +
      (bad.length ? '<details open><summary>Что повторить (' + bad.length + ')</summary><ul>' + bad.map(function (e) { var q = by[e.id]; return q ? '<li><b>' + esc(q.q.replace(/```[\s\S]*?```/g, ' ').slice(0, 130)) + '</b><br>✔ ' + esc(q.v[0][0]) + (e.my ? '<br>✘ ' + esc(e.my) : '') + '<br><small>' + esc(String(q.why || q.ex || '').slice(0, 260)) + '</small></li>' : ''; }).join('') + '</ul></details>' : '') +
      '<div class="cb"><button class="btn btn-success" type="button" data-cn>Следующая пачка</button><button class="btn btn-outline" type="button" data-cr>📋 Отчёт для Claude</button></div></div>';
  }
  document.addEventListener('click', function (e) {
    if (!e.target.closest) return; if (e.target.closest('[data-cn]')) next();
    if (e.target.closest('[data-cr]')) { try { navigator.clipboard.writeText(report()).then(function () { PT.toast('info', 'Отчёт скопирован', 'Вставь его в чат с Claude: Ctrl+V'); }); } catch (x) { } }
  });
  /* отчёт для Claude: по нему составляются новые вопросы */
  function report(p) {
    var c = info(); p = p || M.p; var E = M.ev.filter(function (e) { return e.p === p; }), o = ['ПАЧКА ' + p + ': ответов ' + E.length + '; база ' + c.bs + '/' + c.b + ', новые ' + c.ns + '/' + c.n + '; сам ' + pct(c.self) + ', по-английски сам ' + pct(c.e) + '; на повторе ' + c.wk];
    o.push('ТЕМЫ: ' + Object.keys(c.A).filter(function (k) { return k[0] === 't'; }).sort(function (a, b) { return c.A[a].p - c.A[b].p; }).map(function (k) { return k.slice(1) + '=' + pct(c.A[k].p) + '(' + c.A[k].n + ', слабо ' + c.A[k].bad + ')'; }).join(' '));
    o.push('ЭЛЕМЕНТЫ: ' + weak(c.A, 'g', 12).map(function (x) { return x.k + '=' + pct(x.p) + '(' + x.bad + ' из ' + x.n + ')'; }).join(' '));
    o.push('НЕУВЕРЕННО:'); E.filter(function (e) { return score(e) < 1 || !engOk(e); }).forEach(function (e) { var q = c.by[e.id]; if (q) o.push('- ' + e.id + ' т' + q.t + ' ' + (e.ok ? 'верно' : 'ОШИБКА') + (e.gs ? ' угадал' : '') + (e.slow ? ' долго' : '') + (e.k.length ? ' помощь:' + e.k.join(',') : '') + (e.af ? ' после:' + e.af.join(',') : '') + (e.lw ? ' лупа:' + e.lw : '') + ' ' + Math.round(e.ms / 1000) + 'с | ' + q.q.replace(/\s+/g, ' ').slice(0, 140) + ' | ✔ ' + q.v[0][0].slice(0, 70) + (e.my ? ' | ✘ ' + e.my.slice(0, 70) : '')); });
    o.push('СЛОВА В РАБОТЕ: ' + Object.keys(M.w).filter(function (w) { return M.w[w].b < 3; }).sort(function (a, b) { return M.w[b].n - M.w[a].n; }).map(function (w) { return w + '(' + (M.w[w].n + (M.w[w].bad || 0)) + ')'; }).join(', '));
    return o.join('\n');
  }
  var css = document.createElement('style'); css.textContent = '.coach{border:2px solid #1f9d6b;border-radius:12px;padding:16px 18px;margin:0 0 18px;background:#f5fcf8;color:#243}.coach h3{margin:0 0 6px;font-size:20px}.coach p{margin:6px 0}.coach .cs{font-size:14px}.coach .cb{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}.coach ul{padding-left:18px;margin:8px 0}.coach li{margin:0 0 10px}.coach small{color:#555}.cl{display:flex;align-items:center;gap:10px;font-size:14px;margin:5px 0}.cl span{min-width:120px}.cl i{flex:1;height:8px;background:#dcece4;border-radius:9px;overflow:hidden}.cl u{display:block;height:100%;background:#1f9d6b}.cbar{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 0;font-size:14px}.cbar button{border:1px solid #cfd6df;background:#fff;color:#345;border-radius:8px;padding:6px 12px;cursor:pointer;font:inherit}.cbar .on{background:#fff2cc;border-color:#d9a400}.cwn{font-size:13px;color:#666;display:flex;justify-content:space-between}.cwq{font-size:28px;font-weight:700;text-align:center;margin:12px 0 6px}.cwc{text-align:center;color:#555;font-size:15px}.cwc mark{background:#ffe58a;padding:0 2px}.cwo{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px}.cwo button{border:1px solid #cfd6df;background:#fff;color:#234;border-radius:10px;padding:12px;font-size:16px;cursor:pointer}.cwo .dk{grid-column:1/-1;color:#777}.cwo .ok{background:#d9f5e4;border-color:#1f9d6b}.cwo .no{background:#fde0e0;border-color:#d33}.wx{display:grid;gap:8px;margin:12px 0}.wr{display:grid;grid-template-columns:1.2fr 1fr 1fr;gap:12px;align-items:center;border-bottom:1px solid #d5e8de;padding-bottom:8px}.wq b{font-size:18px}.wq small{display:block;font-size:13px}.wq mark{background:#ffe58a;padding:0 2px}.wr input{width:100%;box-sizing:border-box;padding:9px 10px;font:inherit;font-size:16px;border:1px solid #b9c9c0;border-radius:8px;background:#fff;color:#234}.wr input[readonly]{background:#eef3f0}.wa{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;color:#13734b}.wa button{border:1px solid #cfd6df;background:#fff;color:#667;border-radius:8px;padding:4px 8px;font-size:13px;cursor:pointer}.wa .on{background:#fde0e0;border-color:#d33;color:#a11}@media(max-width:640px){.wr{grid-template-columns:1fr}}.cwl{columns:2;margin:8px 0 14px}'; document.head.appendChild(css);
  window.COACH = { show: show, ans: ans, rec: rec, use: use, look: look, asked: asked, card: card, next: next, sum: sum, report: report, data: function () { init(); return M; }, _: { build: build, states: states, skills: skills, fresh: fresh, tags: tags, words: words, score: score } };
})();
