/* Ядро: данные, сохранение, интервальные повторения, план дня */
(function () {
  var C = window.C = { S: {}, order: ['phil', 'cpp', 'io', 'ict', 'arch'], main: ['phil', 'cpp', 'ict', 'arch'], /* ИО — автомат: ни в плане, ни на дверях, только почитать */ name: { cpp: 'C++', phil: 'Философия', arch: 'Архитектура', ict: 'ИКТ', io: 'ИО' } };
  var KEY = 'study-v1', DAY = 864e5;
  var def = { v: 1, c: {}, days: {}, exams: {}, edits: {}, hide: {}, own: { q: [], lab: [] }, labs: {}, pairs: {}, plan: null, set: { size: 15, ru: false, theme: '', rest: true, rf: 0 } };
  try { C.st = Object.assign(JSON.parse(JSON.stringify(def)), JSON.parse(localStorage.getItem(KEY) || '{}')); C.st.set = Object.assign({}, def.set, C.st.set); } catch (e) { C.st = JSON.parse(JSON.stringify(def)); }
  C.save = function () { try { localStorage.setItem(KEY, JSON.stringify(C.st)); } catch (e) { C.saveFail = true; } };
  C.day = function (d) { d = d ? new Date(d) : new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
  C.midnight = function (add) { var d = new Date(); d.setHours(4, 0, 0, 0); if (new Date().getHours() < 4) d.setDate(d.getDate() - 1); d.setDate(d.getDate() + add); return d.getTime(); };
  C.left = function (sid) { var e = C.st.exams[sid]; if (!e) return null; return Math.round((new Date(e + 'T12:00') - new Date(C.day() + 'T12:00')) / DAY); };
  C.load = function () {
    return Promise.all(C.order.map(function (s) { return fetch('data/' + s + '.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(s); return r.json(); }); })).then(function (a) { a.forEach(function (d) { C.S[d.id] = d; }); C.apply(); });
  };
  /* правки пользователя накладываются поверх файлов */
  C.apply = function () {
    C.order.forEach(function (s) {
      var d = C.S[s]; Object.keys(d.dup || {}).forEach(function (a) { var c = C.st.c, b = d.dup[a]; if (c[a] && (!c[b] || c[b].n < c[a].n)) c[b] = c[a]; delete c[a]; }); d._q = d._q || d.q; var own = C.st.own.q.filter(function (x) { return x.s === s; });
      d.q = d._q.concat(own).filter(function (q) { return !C.st.hide[q.id] && !(s === 'cpp' && q.nt); }) /* C++: «⚠ не точно» пока убраны (список — у владельца отдельным файлом) */.map(function (q) { return C.st.edits[q.id] ? Object.assign({}, q, C.st.edits[q.id], { edited: 1 }) : q; });
      /* C++: «⚠ не точно» и «✎ изменён» идут вместе с доп — после базы; философия: «⚠ не точно» — в самом конце, когда база пройдена.
         ИКТ и архитектуру не трогаем. q.late — вопрос из базы, просто отложен (пометка «★ база» остаётся). */
      if (s === 'cpp' || s === 'phil') d.q.forEach(function (q) { if (!q.dop && (q.nt || (s === 'cpp' && q.orig))) { q.dop = 1; q.late = 1; } });
      d._o = d._o || d.open; d.open = s === 'arch' ? [] : d._o; /* архитектура: открытые вопросы УМКД только в лекциях, в игре — одни тесты (v73) */
      d.by = {}; d.q.forEach(function (q) { d.by[q.id] = q; }); d.open.forEach(function (o) { d.by[o.id] = o; });
      d._l = d._l || d.labs; d.labs = d._l.slice(); var my = C.st.own.lab.filter(function (x) { return x.s === s; });
      if (my.length) d.labs.push({ t: 0, title: 'Мои задания', tasks: my.map(function (m) { return { id: m.id, n: m.n, own: m }; }) });
    });
  };
  /* ---- память: ящики 0..5, чем выше, тем реже. Перед экзаменом интервал сжимается ---- */
  var GAP = [0, 1, 3, 7, 16, 35];
  C.card = function (id) { return C.st.c[id]; };
  C.rate = function (sid, id, g) { /* g: 0 не знал, 1 угадал/частично, 2 знал */
    var c = C.st.c[id] || { b: 0, n: 0, w: 0 }, first = !c.n; c.n++; c.seen = Date.now();
    var k = C.day(), same = c.ld === k; c.ld = k;
    var gapOk = !c.ft || Date.now() - c.ft > 6e5;
    if (g === 0) { c.b = 0; c.w++; c.err = 1; c.ex = 1; c.fk = 0; c.ft = 0; }
    else if (c.ex) {
      /* была ошибка: засчитываем верные ответы не чаще раза в 10 минут. 2 верных — жёлтая, ещё 2 — зелёная */
      if (g === 2 && gapOk) { c.fk = (c.fk || 0) + 1; c.ft = Date.now(); }
      if (c.fk >= 4) { c.ex = 0; c.err = 0; c.b = Math.max(2, c.b); } else if (c.fk >= 2) { c.err = 0; c.b = 1; } else { c.err = 1; c.b = 0; }
    }
    else if (c.err) { c.ex = 1; c.fk = g === 2 ? Math.max(1, c.fk || 0) : 0; c.ft = Date.now(); }
    else if (g === 1) c.b = 1; else c.b = first ? 2 : c.b < 2 ? 2 : same ? c.b : Math.min(5, c.b + 1);
    var gap = g === 0 ? 1 : GAP[c.b], l = C.left(sid); if (l != null && l > 0) gap = Math.min(gap, Math.max(1, Math.floor(l / 2)));
    c.due = C.midnight(gap); C.st.c[id] = c;
    var d = C.today(); d.n++; if (g === 2) d.ok++; d.s[sid] = (d.s[sid] || 0) + 1; C.save();
  };
  C.today = function () { var k = C.day(); return C.st.days[k] || (C.st.days[k] = { n: 0, ok: 0, s: {} }); };
  C.items = function (sid, t) { var d = C.S[sid], a = d.q.length ? d.q : d.open; return t ? a.filter(function (q) { return q.t === t; }) : a; };
  C.pct = function (a) { if (!a.length) return 0; var s = 0; a.forEach(function (q) { var c = C.st.c[q.id]; if (c) s += Math.min(c.b, 3) / 3; }); var p = s / a.length * 100; return p && p < 1 ? 1 : Math.floor(p); };
  C.due = function (a) { var n = Date.now(); return a.filter(function (q) { var c = C.st.c[q.id]; return c && c.due <= n; }); };
  C.fresh = function (a) { return a.filter(function (q) { return !C.st.c[q.id]; }); };
  C.errs = function (a) { return a.filter(function (q) { var c = C.st.c[q.id]; return c && c.err; }); };
  C.shuf = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.random() * (i + 1) | 0, t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  /* порция: сначала то, что пора повторить, потом новое; темы перемешаны, но новое идёт по порядку курса */
  C.pick = function (a, n) {
    var due = C.shuf(C.due(a)).sort(function (x, y) { return C.st.c[x.id].b - C.st.c[y.id].b; }), fr = C.fresh(a), r = due.slice(0, fr.length ? Math.ceil(n * .65) : n);
    r = r.concat(fr.slice(0, n - r.length)); if (r.length < n) r = r.concat(due.slice(Math.ceil(n * .65), Math.ceil(n * .65) + n - r.length).filter(function (q) { return r.indexOf(q) < 0; }));
    if (r.length < n) { var rest = a.filter(function (q) { return r.indexOf(q) < 0 && C.st.c[q.id]; }).sort(function (x, y) { return C.st.c[x.id].b - C.st.c[y.id].b || C.st.c[x.id].seen - C.st.c[y.id].seen; }); r = r.concat(rest.slice(0, n - r.length)); }
    var seen = {}; return C.shuf(r.filter(function (q) { if (seen[q.id]) return false; return (seen[q.id] = 1); }));
  };
  /* сколько вопросов в день, чтобы успеть к экзамену */
  C.quota = function (sid) { var l = C.left(sid), z = +C.st.set.size, a = C.items(sid); if (l == null || l <= 0) return z; var need = C.due(a).length + Math.ceil(C.fresh(a).length * 1.15 / Math.max(1, l - 2)); return Math.max(8, Math.min(z * 2, Math.max(need, 8))); };
  C.need = function (sid) { var l = C.left(sid), a = C.items(sid); return Math.max(C.quota(sid), l > 0 ? Math.ceil((C.due(a).length + C.fresh(a).length * 1.15) / l) : 0); };
  C.streak = function () { var n = 0, miss = 0, d = new Date(); for (var i = 0; i < 400; i++) { var k = C.day(d), x = C.st.days[k]; if (x && x.n) { n++; miss = 0; } else if (i) { if (++miss > 1) break; } d.setDate(d.getDate() - 1); } return n; };
  /* план дня: до 4 коротких блоков, предметы чередуются */
  C.plan = function () {
    var k = C.day(); if (C.st.plan && C.st.plan.d === k && !C.st.plan.b.some(function (x) { return x.s === 'arch' && x.t === 'open'; })) return C.st.plan;
    var dn = Math.floor(new Date(k + 'T12:00').getTime() / DAY), b = [], past = function (s) { var l = C.left(s); return l != null && l < 0; }, soon = function (s) { var l = C.left(s); return l != null && l >= 0 && l <= 7; };
    var add = function (s, t) { if (!past(s)) b.push({ s: s, t: t, n: t === 'test' ? C.quota(s) : t === 'open' ? (s === 'phil' ? 1 : s === 'io' ? 8 : 4) : 1 }); };
    add('phil', 'test'); add('cpp', 'test');
    if (dn % 2 === 0 || soon('arch')) add('arch', 'test'); if (dn % 2 === 1 || soon('ict')) add('ict', 'test');
    if (dn % 4 !== 2) add(['cpp', 'phil', 'arch', 'io'][dn % 4], ['lab', 'open', 'test', 'open'][dn % 4]);
    if (soon('io') && dn % 4 !== 3) add('io', 'open');
    b.sort(function (x, y) { var a = C.left(x.s), c = C.left(y.s); return (a != null && a <= 3 && a >= 0 ? 0 : 1) - (c != null && c <= 3 && c >= 0 ? 0 : 1); });
    C.st.plan = { d: k, b: b }; C.save(); return C.st.plan;
  };
  C.next = function () { return C.plan().b.filter(function (x) { return !x.done; })[0] || null; };
  C.src = function (sid, q) { var d = C.S[sid], n = q.src ? q.src[0] : q.t, t = d.topics.filter(function (x) { return x.n === n; })[0]; if (!t) return null; var i = -1; if (q.src && t.secs) t.secs.forEach(function (s, j) { if (s.t === q.src[1]) i = j; }); if (i < 0 && t.secs && !q.src) { i = C.bestSec(t, q); } return { t: t, i: i }; };
  C.bestSec = function (t, q) { var w = {}, txt = [q.q, q.tr, q.ex, q.a, q.v && q.v[0].join(' ')].join(' ').toLowerCase(); (txt.match(/[a-zа-яё_]{4,}/g) || []).forEach(function (x) { w[x.slice(0, 7)] = 1; }); var ks = Object.keys(w), best = 0, bi = 0; t.secs.forEach(function (s, i) { var m = s.md.toLowerCase(), n = 0; ks.forEach(function (k) { if (m.indexOf(k) >= 0) n++; }); n = n / Math.sqrt(8 + m.length / 400); if (n > best) { best = n; bi = i; } }); return bi; };
  C.tips = ['Вспоминать полезнее, чем перечитывать. Сначала ответь сам, потом смотри.', 'Ошибка — это не минус: после неё ответ запоминается крепче. Прочитай, почему не так.', 'Лучше 20 минут каждый день, чем 3 часа один раз.', 'Не хочется? Сделай пять вопросов. Начать труднее, чем продолжать.', 'Объясни ответ вслух так, будто учишь друга. Где запнулся, там и пробел.', 'Телефон лучше в другой комнате: даже выключенный рядом он отвлекает.', 'Сон закрепляет то, что учил днём. Ночь без сна перед экзаменом вредит.', 'Темы специально перемешаны. Труднее сейчас, но на экзамене вспомнишь легче.', 'Путаешь два ответа? Сравни их: чем один отличается от другого.', 'Угадал — честно нажми «Угадал». Иначе вопрос вернётся слишком поздно.', 'Перерыв 5 минут: встань, вода, окно. Лента в телефоне — не отдых.', 'Привяжи учёбу к делу: «после ужина сажусь на один блок».'];
})();
