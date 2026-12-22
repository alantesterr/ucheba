/* 🦉 Помощник для экзамена «как в Платонусе» (platonus.html).
   Кнопка «🦉 Помощник» в верхней полосе теста включает совёнка внизу справа.
   - Выбрал ответ → совёнок ждёт 5 с (вдруг передумаешь) и показывает эмоцией: верно или нет.
   - Нажал на совёнка → меню как в библиотеке: Google, Claude/ChatGPT, лекция, практика, объяснение,
     для C++ ещё «Перевести вопрос и ответы» и лупа (задержи курсор на слове 2 с).
   - Журнал (localStorage 'pt-log', 'pt-words'): где ошибся (красным, даже если потом исправил),
     где ответил с помощью, где с переводом (C++), где сам; слова из лупы — в словарь;
     сколько вопросов ещё ни разу не попадалось. Всё можно скачать файлом для ИИ.
   Нужен window.PT из pt.js. */
(function () {
  'use strict';
  var KEY = 'pt-log', WKEY = 'pt-words';
  var ON = localStorage.getItem('pt-help') === '1', LUPA = localStorage.getItem('pt-lupa') !== '0', TROK = localStorage.getItem('pt-trok') === '1';
  var CUR = null, TM = 0, CNT = 0, EXT = 0, el = null, pan = null;
  var SN = { cpp: 'C++ Builder 6 (ООП)', cppn: 'C++ Builder 6: база + пробник', phil: 'Философия', arch: 'Архитектура компьютера', ict: 'ИКТ', io: 'Исследование операций' };
  var TOOL = { g: 'Google', ai: 'ИИ', lec: 'лекция', pr: 'практика', why: 'разбор «почему так»', ref: 'справочник' };
  function P() { return window.PT; }
  function esc(s) { return P().esc(s); }
  function getJ(k, d) { try { return JSON.parse(localStorage.getItem(k) || '') || d; } catch (e) { return d; } }
  function setJ(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function plain(t) { return String(t || '').replace(/```\w*/g, '').replace(/`/g, '').trim(); }
  function sid() { return P().S.s; }
  function isC(s) { return s === 'cpp' || s === 'cppn'; }   /* предметы по C++ Builder */
  function T() { var t = P().S.T; return t && !t.done ? t : null; }

  /* ---------- журнал ---------- */
  function entry(s, id) { var L = getJ(KEY, {}); L[s] = L[s] || {}; return { L: L, e: L[s][id] = L[s][id] || { n: 0, ok: 0, bad: 0, tr: 0, h: {} } }; }
  function rec(x, v) {   /* один раз за попытку: v = true / false / null (не ответил) */
    if (x.rec) return; x.rec = 1;
    var r = entry(sid(), x.q.id), e = r.e; e.n++; e.t = Date.now();
    if (v === true) { e.ok++; e.last = x.hb ? 'y' : 'g'; } else if (v === false) { e.bad++; e.last = 'r'; e.my = x.q.v[x.a] ? x.q.v[x.a][0] : ''; } else e.skip = (e.skip || 0) + 1;
    if (x.tr && x.hb) e.tr++; if (x.hb) Object.keys(x.h || {}).forEach(function (k) { e.h[k] = 1; });
    setJ(KEY, r.L); if (window.COACH) COACH.rec(x, v);
  }
  /* общие ошибки с библиотекой («❗ полка ошибок»): localStorage 'study-v1' → c[id].err */
  function lib() { return getJ('study-v1', null); }
  function libErr(id) { var L = lib(), c = L && L.c && L.c[id]; return !!(c && (c.err || c.ex)); }
  /* ---- книги библиотеки: те же правила «ящиков», что в js/core.js (C.rate). g: 0 ошибся (красная), 1 верно с помощью (жёлтая), 2 верно сам (зелёная) ---- */
  var GAP = [0, 1, 3, 7, 16, 35];
  function dayKey(d) { d = d ? new Date(d) : new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function midnight(add) { var d = new Date(); d.setHours(4, 0, 0, 0); if (new Date().getHours() < 4) d.setDate(d.getDate() - 1); d.setDate(d.getDate() + add); return d.getTime(); }
  function libRate(L, sid0, id, g) {
    var c = L.c[id] || { b: 0, n: 0, w: 0 }, first = !c.n, k = dayKey(), same = c.ld === k, was = c.b;
    c.n++; c.seen = Date.now(); c.ld = k;
    var gapOk = !c.ft || Date.now() - c.ft > 6e5;
    if (g === 0) { c.b = 0; c.w = (c.w || 0) + 1; c.err = 1; c.ex = 1; c.fk = 0; c.ft = 0; }
    else if (c.ex) {
      if (g === 2 && gapOk) { c.fk = (c.fk || 0) + 1; c.ft = Date.now(); }
      if (c.fk >= 4) { c.ex = 0; c.err = 0; c.b = Math.max(2, c.b); } else if (c.fk >= 2) { c.err = 0; c.b = 1; } else { c.err = 1; c.b = 0; }
    }
    else if (c.err) { c.ex = 1; c.fk = g === 2 ? Math.max(1, c.fk || 0) : 0; c.ft = Date.now(); }
    else if (g === 1) { if (!(was >= 2)) c.b = 1; }   /* верно с помощью совёнка: выученную книгу не роняем */
    else c.b = first ? 2 : c.b < 2 ? 2 : same ? c.b : Math.min(5, c.b + 1);
    var gap = g === 0 ? 1 : GAP[c.b], ex = L.exams && L.exams[sid0], left = ex ? Math.round((new Date(ex + 'T12:00') - new Date(k + 'T12:00')) / 864e5) : null;
    if (left != null && left > 0) gap = Math.min(gap, Math.max(1, Math.floor(left / 2)));
    if (!(g === 1 && was >= 2 && !c.err)) c.due = midnight(gap);
    L.c[id] = c;
    var dd = (L.days[k] = L.days[k] || { n: 0, ok: 0, s: {} }); dd.n++; if (g === 2) dd.ok++; dd.s[sid0] = (dd.s[sid0] || 0) + 1;
  }
  /* итог теста → библиотека: книги получают цвет. Вернёт {g, y, r} или null, если библиотеки ещё нет */
  function toLib(t) {
    if (sid() === 'cppn') return null;   /* новых вопросов в библиотеке нет */
    var L = lib(); if (!L) L = { v: 1, c: {}, days: {}, exams: {} };
    L.c = L.c || {}; L.days = L.days || {}; L.exams = L.exams || {};
    var r = { g: 0, y: 0, r: 0 }, s = sid();
    t.it.forEach(function (x) {
      if (x.a == null && !x.vw) return;                 /* не открывал — книга не меняется */
      var v = x.v1 != null ? x.v1 : x.a == null ? null : x.a === 0;
      if (v == null) return;                            /* пропустил — тоже не меняется */
      var used = !!x.hb;   /* жёлтая — только если подсказку открыл до ответа */
      var g = v ? (used ? 1 : 2) : 0;
      libRate(L, s, x.q.id, g); if (window.AIS) AIS.applyOwl(L.c[x.q.id], ['r', 'y', 'g'][g], Date.now()); if (g === 2) r.g++; else if (g === 1) r.y++; else r.r++;
    });
    setJ('study-v1', L); return r;
  }
  function used(k) {   /* воспользовался помощью на текущем вопросе */
    var x = CUR; if (!x) return; x.h = x.h || {}; x.h[k] = 1;
    if (x.a == null) x.hb = 1;   /* подсказка открыта ДО ответа — это помощь; после верного ответа («закрепить») — нет */
    if (x.rec && x.hb) { var r = entry(sid(), x.q.id); if (k === 'tr') r.e.tr++; else r.e.h[k] = 1; setJ(KEY, r.L); }
    if (window.COACH) COACH.use(k, x);
  }
  function word(w, tr) {
    var W = getJ(WKEY, []), lw = w.toLowerCase(); if (W.some(function (o) { return o.w.toLowerCase() === lw; })) return;
    W.push({ w: w, tr: tr, s: sid(), q: CUR ? CUR.q.id : '', t: Date.now() }); setJ(WKEY, W);
  }

  /* ---------- совёнок ---------- */
  /* совёнок-отличник: шапочка выпускника, крылья, моргает, следит глазами за курсором */
  var OWL = '<svg viewBox="0 0 120 130" aria-hidden="true"><defs>' +
    '<radialGradient id="owB" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="#9db0ff"/><stop offset=".55" stop-color="#6b7ff0"/><stop offset="1" stop-color="#4150c4"/></radialGradient>' +
    '<radialGradient id="owT" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#f3dfbd"/></radialGradient>' +
    '<linearGradient id="owW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5463d8"/><stop offset="1" stop-color="#36409e"/></linearGradient>' +
    '<radialGradient id="owI" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ffd36b"/><stop offset="1" stop-color="#e28a12"/></radialGradient></defs>' +
    '<ellipse class="o-sh" cx="60" cy="124" rx="30" ry="4.5" fill="rgba(20,30,80,.18)"/>' +
    '<g class="o-all">' +
    '<path class="o-wl" d="M24 66C10 74 8 96 20 110c4-10 8-18 14-26z" fill="url(#owW)"/>' +
    '<path class="o-wr" d="M96 66c14 8 16 30 4 44-4-10-8-18-14-26z" fill="url(#owW)"/>' +
    '<path d="M60 30c26 0 36 22 36 48 0 26-16 42-36 42S24 104 24 78c0-26 10-48 36-48z" fill="url(#owB)"/>' +
    '<path d="M30 46 22 20l22 16zM90 46l8-26-22 16z" fill="#4f5fd0"/>' +
    '<ellipse cx="60" cy="90" rx="22" ry="25" fill="url(#owT)"/>' +
    '<g stroke="#e2c58f" stroke-width="2" fill="none" stroke-linecap="round"><path d="M50 82q4 4 8 0M62 82q4 4 8 0M44 92q4 4 8 0M56 92q4 4 8 0M68 92q4 4 8 0M50 102q4 4 8 0M62 102q4 4 8 0"/></g>' +
    '<path d="M48 120q-3 6-8 6M48 120q0 6-2 8M48 120q2 6 0 8M72 120q3 6 8 6M72 120q0 6 2 8M72 120q-2 6 0 8" stroke="#f0a020" stroke-width="3" stroke-linecap="round" fill="none"/>' +
    '<g class="o-face"><circle cx="45" cy="58" r="17" fill="#e9edff"/><circle cx="75" cy="58" r="17" fill="#e9edff"/>' +
    '<g class="o-eye"><circle cx="45" cy="58" r="12" fill="#fff"/><circle cx="75" cy="58" r="12" fill="#fff"/>' +
    '<g class="o-p"><circle cx="45" cy="58" r="7.5" fill="url(#owI)"/><circle cx="75" cy="58" r="7.5" fill="url(#owI)"/><circle cx="45" cy="58" r="4" fill="#1b1533"/><circle cx="75" cy="58" r="4" fill="#1b1533"/><circle cx="42.5" cy="55.5" r="1.8" fill="#fff"/><circle cx="72.5" cy="55.5" r="1.8" fill="#fff"/></g>' +
    '<g class="o-lid"><ellipse cx="45" cy="58" rx="13" ry="13" fill="#7486f2"/><ellipse cx="75" cy="58" rx="13" ry="13" fill="#7486f2"/></g></g>' +
    '<g class="o-hap"><path d="M35 61q10-12 20 0M65 61q10-12 20 0" stroke="#1b1533" stroke-width="4" fill="none" stroke-linecap="round"/></g>' +
    '<g class="o-sad"><path d="M32 42l17 7M88 42l-17 7" stroke="#2a2350" stroke-width="3.5" stroke-linecap="round"/></g>' +
    '<g class="o-blush"><ellipse cx="33" cy="74" rx="6" ry="3.5" fill="#ff8fb0" opacity=".7"/><ellipse cx="87" cy="74" rx="6" ry="3.5" fill="#ff8fb0" opacity=".7"/></g>' +
    '<path d="M55 68h10l-5 10z" fill="#ffb02e" stroke="#e08a10" stroke-width="1.2" stroke-linejoin="round"/>' +
    '<path class="o-tear" d="M90 68q4 7 0 10q-4-3 0-10z" fill="#6cc4ff"/></g>' +
    '<g class="o-cap"><path d="M34 26 60 14l26 12-26 12z" fill="#22263b"/><path d="M46 32v8q14 6 28 0v-8l-14 6z" fill="#2f344d"/><path d="M80 29v13" stroke="#ffc83d" stroke-width="2"/><path d="M78 42h4l1 6h-6z" fill="#ffc83d"/><circle cx="60" cy="26" r="2" fill="#ffc83d"/></g>' +
    '</g>' +
    '<g class="o-fx"><path d="M14 30l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#ffd24a"/><path d="M104 22l1.5 4.5 4.5 1.5-4.5 1.5-1.5 4.5-1.5-4.5-4.5-1.5 4.5-1.5z" fill="#ffd24a"/><path d="M108 58l1.2 3.6 3.6 1.2-3.6 1.2-1.2 3.6-1.2-3.6-3.6-1.2 3.6-1.2z" fill="#7be0a0"/></g>' +
    '<g class="o-q"><circle cx="100" cy="24" r="3" fill="#9aa6d8"/><circle cx="108" cy="14" r="4" fill="#9aa6d8"/><circle cx="114" cy="3" r="2.4" fill="#9aa6d8"/></g>' +
    '</svg>';
  /* глаза следят за курсором */
  var eyeRaf = 0;
  document.addEventListener('mousemove', function (e) {
    if (!el || eyeRaf) return; var cx = e.clientX, cy = e.clientY;
    eyeRaf = requestAnimationFrame(function () {
      eyeRaf = 0; if (!el) return; var o = el.querySelector('.pth-o'), p = el.querySelector('.o-p'); if (!o || !p) return;
      var r = o.getBoundingClientRect(), dx = cx - (r.left + r.width / 2), dy = cy - (r.top + r.height * .45), d = Math.max(1, Math.hypot(dx, dy)), k = Math.min(1, d / 300) * 4;
      p.style.transform = 'translate(' + (dx / d * k).toFixed(2) + 'px,' + (dy / d * k).toFixed(2) + 'px)';
    });
  });
  function mood(m, text) {
    if (!el) return; el.setAttribute('data-m', m); var b = el.querySelector('.pth-b'); b.innerHTML = text || ''; b.hidden = !text;
    var o = el.querySelector('.pth-o'); o.classList.remove('jump', 'shake'); void o.offsetWidth; if (m === 'ok') o.classList.add('jump'); if (m === 'bad') o.classList.add('shake');
    if (m !== 'idle') { var pp = el.querySelector('.o-p'); if (pp) pp.style.transform = ''; }
  }
  function mount() {
    var t = T(); if (!ON || !t || t.ct) { unmount(); return; }
    if (!el) {
      el = document.createElement('div'); el.className = 'pth'; el.innerHTML = '<div class="pth-b" hidden></div><button class="pth-o" type="button" title="Помощник: нажми, чтобы открыть подсказки" aria-label="Помощник">' + OWL + '</button>';
      document.body.appendChild(el); el.querySelector('.pth-o').onclick = function (e) { e.stopPropagation(); panel(); };
    }
  }
  function unmount() { clearTimeout(TM); clearInterval(CNT); if (el) el.remove(); el = null; closePan(); }
  function showFor(x) {
    if (!el || !x) return;
    if (x.pend) return;
    if (x.rx != null && x.rx === x.a) mood(x.a === 0 ? 'ok' : 'bad', x.a === 0 ? 'Верно! 👍' : 'Неверно… Нажми на меня — помогу разобраться');
    else mood('idle', x.a == null ? 'Выбери ответ — ' + secs(WAIT()) + ' скажу, верно ли' : '');
  }
  /* сколько секунд совёнок «думает» перед ответом — задаёшь сам (0 = сразу) */
  function WAIT() { var v = parseFloat(localStorage.getItem('pt-wait')); return isNaN(v) ? 5 : Math.max(0, Math.min(60, v)); }
  function secs(n) { return n === 0 ? 'сразу' : 'через ' + String(n).replace('.', ',') + ' с'; }
  var PX = null;   /* вопрос, по которому совёнок ещё «думает» */
  function settle(x) { x.pend = 0; if (x.a != null && x.v1 == null) { x.v1 = x.a === 0; x.rx = x.a; rec(x, x.v1); } }
  function react(x) {
    clearTimeout(TM); clearInterval(CNT); if (PX && PX !== x) settle(PX); PX = x; x.pend = 1; var w = WAIT(), n = Math.ceil(w);
    if (n > 0) mood('think', 'Хм… ' + n); CNT = setInterval(function () { n--; if (el && CUR === x && n > 0) mood('think', 'Хм… ' + n); }, 1000);
    TM = setTimeout(function () {
      clearInterval(CNT); x.pend = 0; PX = null; if (!T() || x.a == null) return;
      x.rx = x.a; var ok = x.a === 0;
      if (x.v1 == null) { x.v1 = ok; rec(x, ok); }
      if (ok && TROK && !x.tr) { x.tr = 1; P().redraw(); }   /* «перевод после верного» — сам, не считается помощью */
      if (CUR === x) mood(ok ? 'ok' : 'bad', ok ? 'Верно! 👍' : 'Неверно… Нажми на меня — помогу разобраться');
      else if (el) P().toast(ok ? 'info' : 'warn', 'Вопрос ' + x.n, ok ? 'Верно 👍' : 'Неверно — вернись к нему');
    }, w * 1000);
  }

  /* ---------- меню помощника ---------- */
  function closePan() { if (pan) pan.remove(); pan = null; if (el) el.classList.remove('pan'); }
  function lecUrl(q) {
    var s = sid();
    if (s === 'cppn' && !q.lk) return null;   /* у новых вопросов есть только лекция к экзамену (platonus/lek.js) */
    if (isC(s) && q.lk) return 'oop/#/' + q.lk[0] + '/lec/q-' + q.id;
    var d = P().data(), sc = q.src; if (!d || !sc) return null;
    var t = (d.topics || []).filter(function (o) { return o.n === sc[0]; })[0]; if (!t || !t.secs) return null;
    var i = t.secs.map(function (o) { return o.t; }).indexOf(sc[1]); return './#/l/' + s + '/' + sc[0] + '/' + Math.max(0, i);
  }
  function prUrl(q) { return isC(sid()) && q.t >= 7 && q.t <= 15 ? 'oop/#/' + q.t + '/demo' : null; }
  /* «▶ Запустить код этого вопроса» — тот же показ, что в библиотеке (lab/: SHOWMAP — Builder, TRY — живой код) */
  function tq(q) { var d = P().data() || {}, pr = d.pr && q.pr; return { pr: pr ? { c: d.pr[q.pr[0]], a: q.pr[1], so: q.pr[2] } : null, q: q.q, tr: q.tr, topic: q.t, type: 'choice', ex: q.ex || '', opts: q.v.map(function (v, i) { return { t: v[0], tr: v[1], right: i === 0 }; }) }; }
  function hasDemo(q) { var s = sid(); if (s !== 'cpp' && s !== 'arch') return false; try { var t = tq(q); return (s === 'cpp' && window.SHOWMAP && SHOWMAP.has(t)) || (window.TRY && TRY.find(t, s).length > 0); } catch (e) { return false; } }
  var LF = null;
  function demo(q, x) {
    try { var t = tq(q); if (x && x.a != null) t.my = x.a; sessionStorage.setItem('study-try', JSON.stringify(t)); } catch (e) { return P().toast('warn', 'Не открылось', 'Браузер не даёт открыть пример'); }
    closePan(); LF = document.createElement('iframe'); LF.className = 'pth-lab'; LF.title = 'Практика по вопросу'; LF.allow = 'clipboard-write'; LF.src = 'lab/index.html?v=128#try=1&s=' + sid();
    document.body.appendChild(LF); document.body.style.overflow = 'hidden';
  }
  function closeLab() { if (LF) LF.remove(); LF = null; document.body.style.overflow = ''; }
  addEventListener('message', function (e) { if (LF && e.source === LF.contentWindow && e.data && e.data.lab === 'exit') closeLab(); });
  addEventListener('keydown', function (e) { if (LF && e.key === 'Escape') closeLab(); }, true);
  /* разбор «почему так», как в библиотеке: про мой неверный ответ — наверху, дальше про каждый вариант */
  function inl(t) { return esc(t).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); }
  function whyHtml(q, k, cpp) {
    var ru = function (i) { return cpp && q.v[i][1] && q.v[i][1] !== q.v[i][0] ? ' <i class="ru">(' + esc(q.v[i][1]) + ')</i>' : ''; };
    var h = '<div class="pw-ok">✔ <b>Правильно:</b> ' + inl(q.v[0][0]) + ru(0) + '</div>';
    if (q.wo) {
      var ln = function (i) { var o = q.wo[i - 1] || '', m = o[0] === '!'; return (m ? '<b>Выдуманный вариант.</b> ' : '') + inl(m ? o.slice(1) : o); }, why = q.why || String(q.ex || '').split('\n')[0];
      if (k > 0) h += '<div class="pw-my">✘ <b>Твой ответ</b> «' + inl(q.v[k][0].slice(0, 90)) + '»: ' + ln(k) + '</div>';
      h += '<p><b>Почему верно.</b> ' + inl(why) + '</p><p class="pw-h">Почему не остальные:</p><ul>' + q.v.map(function (v, i) { return i && i !== k ? '<li><b>' + inl(v[0].slice(0, 90)) + '</b>' + ru(i) + ' — ' + ln(i) + '</li>' : ''; }).join('') + '</ul>';
      if (q.ex && q.why && plain(q.ex).indexOf(plain(q.why).slice(0, 40)) < 0) h += '<details><summary>подробнее</summary><p>' + inl(q.ex).replace(/\n/g, '<br>') + '</p></details>';
    } else {
      if (q.why) h += '<p>' + inl(q.why) + '</p>';
      if (q.ex) h += '<p>' + inl(q.ex).replace(/^Почему верно(?: \(по ключу\))?:\s*/, '').replace(/\n/g, '<br>') + '</p>';
    }
    return h + relHtml(q, k);
  }
  function relHtml(q, k) {
    if (!q.rel || !q.rel.length) return '';
    var rows = q.rel.slice().sort(function (a, b) { return (a[0] === k ? -1 : 0) - (b[0] === k ? -1 : 0); }).map(function (r) {
      var v = q.v[r[0]]; if (!v) return '';
      return '<li' + (r[0] === k ? ' style="font-weight:500"' : '') + '><b>' + esc(v[0].slice(0, 70)) + '</b>' + (r[0] === 0 ? ' <i>(верный здесь)</i>' : r[0] === k ? ' <i>(твой ответ)</i>' : '') + ' — верно в другом вопросе: ' + r[1].map(function (o) { return '«' + esc(o[1]) + '»'; }).join(' · ') + '</li>';
    }).join('');
    return '<div class="relb" style="margin-top:10px;padding:8px 12px;border-left:3px solid #e0a030;background:rgba(224,160,48,.12);border-radius:0 6px 6px 0;font-size:.93em"><b>🔗 Не путай.</b> Эти варианты — правильный ответ на другие вопросы:<ul style="margin:6px 0 0 18px;padding:0">' + rows + '</ul></div>';
  }
  function query(x, ai) {
    var q = x.q, p = 'Предмет: ' + SN[sid()] + '.\nВопрос: ' + plain(q.q).slice(0, 700) + '\nВарианты:\n' +
      x.ord.map(function (k, i) { return 'АБВГДЕ'[i] + ') ' + plain(q.v[k][0]).slice(0, 180); }).join('\n');
    return p + '\n\n' + (ai ? 'Какой вариант правильный и почему? Объясни просто, по-русски, и почему не подходят остальные.' : 'Какой вариант правильный?');
  }
  function open(u) { EXT = Date.now(); window.open(u, '_blank', 'noopener'); }
  /* Claude / ChatGPT — всегда ОДНА вкладка (по имени). Уже открыта → не новый чат: вопрос копируется, вкладка выходит вперёд, вставь Ctrl+V */
  function ai(k, txt) {
    EXT = Date.now(); var nm = k === 'cl' ? 'Claude' : 'ChatGPT', u = (k === 'cl' ? 'https://claude.ai/new?q=' : 'https://chatgpt.com/?q=') + encodeURIComponent(txt);
    try { navigator.clipboard.writeText(txt).catch(function () { }); } catch (e) { }   /* копируем ДО переключения вкладки, пока страница в фокусе */
    var w = window.open('', 'pt-ai-' + k), fresh = true; if (!w) return window.open(u, '_blank');
    try { fresh = w.location.href === 'about:blank'; } catch (e) { fresh = false; }   /* чужой адрес не читается — значит, там уже чат */
    if (fresh) { w.location.href = u; return; }
    w.focus(); P().toast('info', '📋 Вопрос скопирован', 'Открыл ту же вкладку ' + nm + ' — вставь Ctrl+V и Enter, чат продолжится. Нужен новый чат — закрой ту вкладку и нажми снова.');
  }
  function panel() {
    if (pan) return closePan();
    var t = T(), x = CUR || (t && t.it[t.i]); if (!x) return; CUR = x;
    var q = x.q, cpp = isC(sid()), lu = lecUrl(q), pu = prUrl(q), dm = hasDemo(q);
    pan = document.createElement('div'); pan.className = 'pth-p';
    var b = function (k, ic, txt, sub) { return '<button type="button" data-t="' + k + '"><i>' + ic + '</i><span>' + txt + (sub ? '<small>' + sub + '</small>' : '') + '</span></button>'; };
    pan.innerHTML = '<div class="pth-ph"><b>🦉 Помощь · вопрос ' + x.n + '</b><button type="button" data-t="x" aria-label="Закрыть">✕</button></div><div class="pth-g">' +
      b('g', '🔎', 'Загуглить', 'вопрос и варианты') + b('cl', '🤖', 'Claude', 'объяснит') + b('gpt', '💬', 'ChatGPT', 'объяснит') +
      b('ps', P().paused() ? '▶' : '⏸', P().paused() ? 'Пустить время' : 'Остановить время', P().paused() ? 'время сейчас стоит' : 'тест не закончится сам') +
      (cpp ? b('tr', '🌐', x.tr ? 'Скрыть перевод' : 'Перевести', 'вопрос и ответы') : '') +
      (cpp ? b('to', '🌐', 'Перевод после верного: ' + (TROK ? 'вкл' : 'выкл'), 'ответил верно — сразу видишь перевод') : '') +
      (cpp ? b('lu', '🔍', 'Лупа: ' + (LUPA ? 'вкл' : 'выкл'), 'слово — задержи курсор 2 с') : '') +
      (cpp ? b('ref', '📘', 'Справочник', 'свойства, методы, события') : '') +
      (cpp && window.LEK ? b('lek', '📗', 'Лекция', 'сбоку, место этого вопроса') : '') +
      (lu ? b('lec', '📖', cpp ? 'Курс ООП' : 'Лекция', cpp && q.lk ? 'тема ' + q.lk[0] + ', новая вкладка' : 'это место в библиотеке') : '') +
      (dm ? b('demo', '▶', 'Практика', cpp ? 'запустить код этого вопроса' : 'показать этот вопрос') : pu ? b('pr', '🛠', 'Практика', 'тема ' + q.t + ' в Builder') : '') +
      ((q.why || q.ex) ? b('why', '💡', 'Почему так', 'разбор всех вариантов') : '') +
      b('wt', '⏱', 'Ждать: ' + String(WAIT()).replace('.', ',') + ' с', 'сколько думать перед «верно»') + b('jr', '📒', 'Журнал', 'ошибки, слова, скачать') + b('off', '⏻', 'Выключить', 'помощника') +
      '</div><div class="pth-x" hidden></div><p class="pth-n">Помощь до ответа запишется в журнал: «ответил с помощью»' + (cpp ? ', перевод — отдельно' : '') + '.</p>';
    document.body.appendChild(pan); if (el) el.classList.add('pan');
    pan.onclick = function (e) {
      var k = e.target.closest('[data-t]'); if (!k) return; k = k.getAttribute('data-t'); var ex = pan.querySelector('.pth-x');
      if (k === 'x') return closePan();
      if (k === 'wt') {
        ex.hidden = false;
        ex.innerHTML = '<div style="padding:6px 2px"><b>⏱ Сколько секунд совёнок ждёт перед «Верно / Неверно»</b><div style="display:flex;gap:6px;align-items:center;margin:8px 0;flex-wrap:wrap"><input type="number" min="0" max="60" step="0.5" value="' + WAIT() + '" data-wv style="width:80px;padding:5px 8px;border:1px solid #ccc;border-radius:6px;font-size:15px"> <span>сек</span> <button type="button" data-ws style="padding:5px 12px;border:0;border-radius:6px;background:#2e7d32;color:#fff;cursor:pointer">Сохранить</button></div><div style="display:flex;gap:6px;flex-wrap:wrap">' + [0, 1, 2, 3, 5, 10].map(function (v) { return '<button type="button" data-wq="' + v + '" style="padding:3px 10px;border:1px solid #ccc;border-radius:12px;background:#fff;cursor:pointer">' + (v ? v + ' с' : 'сразу') + '</button>'; }).join('') + '</div><small class="muted">0 — сразу. Запоминается на всех тестах.</small></div>';
        var inp = ex.querySelector('[data-wv]'), save = function (v) { v = parseFloat(String(v).replace(',', '.')); if (isNaN(v)) return; v = Math.max(0, Math.min(60, v)); localStorage.setItem('pt-wait', String(v)); var bt = pan.querySelector('[data-t="wt"] span'); if (bt) bt.firstChild.textContent = 'Ждать: ' + String(v).replace('.', ',') + ' с'; P().toast('info', '⏱ Совёнок', 'Теперь отвечает ' + secs(v)); ex.hidden = true; };
        ex.querySelector('[data-ws]').onclick = function () { save(inp.value); };
        inp.onkeydown = function (ev) { ev.stopPropagation(); if (ev.key === 'Enter') save(inp.value); };
        ex.querySelectorAll('[data-wq]').forEach(function (b2) { b2.onclick = function () { save(b2.getAttribute('data-wq')); }; });
        setTimeout(function () { inp.focus(); inp.select(); }, 50); return;
      }
      if (k === 'g') { used('g'); open('https://www.google.com/search?udm=50&q=' + encodeURIComponent(query(x))); }
      else if (k === 'cl' || k === 'gpt') { used('ai'); ai(k, query(x, 1)); }
      else if (k === 'tr') { x.tr = !x.tr; if (x.tr) used('tr'); closePan(); P().redraw(); }
      else if (k === 'to') { TROK = !TROK; localStorage.setItem('pt-trok', TROK ? '1' : '0'); closePan(); panel(); }
      else if (k === 'lu') { LUPA = !LUPA; localStorage.setItem('pt-lupa', LUPA ? '1' : '0'); if (!LUPA) lp.stop(); closePan(); panel(); }
      else if (k === 'lek') { closePan(); LEK.open(x); }
      else if (k === 'lec') { used('lec'); open(lu); }
      else if (k === 'ref') { used('ref'); closePan(); REF.open(q); }
      else if (k === 'pr') { used('pr'); open(pu); }
      else if (k === 'demo') { used('pr'); demo(q, x); }
      else if (k === 'why') {
        used('why'); ex.hidden = false;
        ex.innerHTML = whyHtml(q, x.a != null ? x.a : -1, cpp) + '<div class="pw-b">' + (dm ? '<button type="button" data-t="demo">▶ ' + (cpp ? 'Запустить код этого вопроса' : 'Показать на примере') + '</button>' : '') +
          (cpp && window.LEK ? '<button type="button" data-t="lek">📗 Это место в лекции</button>' : lu ? '<a href="' + esc(lu) + '" target="_blank" rel="noopener" data-lk>📖 Это место в лекции →</a>' : '') + '</div>';
        var a = ex.querySelector('[data-lk]'); if (a) a.onclick = function () { EXT = Date.now(); used('lec'); };
        pan.classList.add('wide'); ex.scrollIntoView({ block: 'nearest' });
      }
      else if (k === 'ps') { var on = P().pause(!P().paused()); closePan(); P().redraw(); P().toast('info', on ? '⏸ Время остановлено' : '▶ Время пошло', on ? 'Тест не закончится, пока не пустишь время снова' : 'Таймер продолжает отсчёт'); }
      else if (k === 'jr') { closePan(); journal(); }
      else if (k === 'off') { if (P().paused()) P().pause(false); setOn(false); closePan(); }
    };
  }
  document.addEventListener('click', function (e) { if (pan && !e.target.closest('.pth-p') && !e.target.closest('.pth')) closePan(); });
  function setOn(v) {
    ON = v; localStorage.setItem('pt-help', v ? '1' : '0'); if (!v) { unmount(); lp.stop(); if (P().paused()) P().pause(false); }
    P().redraw(); if (v) P().toast('info', '🦉 Помощник включён', 'Выбери ответ — ' + secs(WAIT()) + ' он покажет, верно ли. Нажми на него — откроются подсказки.');
  }
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#pthT, .pbig.off')) setOn(!ON); });
  document.addEventListener('click', function (e) { if (!e.target.closest || !e.target.closest('#pthP, [data-pp]')) return; var on = P().pause(!P().paused()); P().redraw(); P().toast('info', on ? '⏸ Время остановлено' : '▶ Время пошло', on ? 'Тест не закончится, пока не пустишь время снова' : 'Таймер продолжает отсчёт'); });
  document.addEventListener('change', function (e) { if (e.target.name === 'ptbase') { localStorage.setItem('pt-base', e.target.checked ? '1' : '0'); e.target.closest('.pk').classList.toggle('on', e.target.checked); P().toast('info', 'Настройка сохранена', e.target.checked ? 'Сначала база, доп — только если базы не хватит' : 'База и доп вперемешку'); } });
  document.addEventListener('change', function (e) { if (e.target.name !== 'ptpick') return; localStorage.setItem('pt-pick', e.target.value); document.querySelectorAll('.pk:not(.pkb)').forEach(function (l) { l.classList.toggle('on', l.querySelector('input').checked); }); P().toast('info', 'Настройка сохранена', e.target.value === 'new' ? 'Сначала будут незнакомые вопросы и немного твоих ошибок' : 'Вопросы — случайно, как на экзамене'); });

  /* ---------- лупа (только C++: вопросы на английском) ---------- */
  var lp = (function () {
    var D = null, wt = null, tip = null, hl = null, cur = '', AREA = '.qcap, .qtbl label', SKIP = '.trx, pre, .lupa-tip';
    function load() { if (D || wt) return wt; wt = fetch('data/cpp-dict.json?v=3').then(function (r) { return r.json(); }).then(function (j) { D = j; fetch('data/cpp-chunks.json?v=1').then(function (q) { return q.json(); }).then(function (c) { D.c = c; }).catch(function () {}); }).catch(function () { wt = null; }); return wt; }
    var SUF = [['ies', 'y'], ['ied', 'y'], ['es', ''], ['s', ''], ['ed', ''], ['ed', 'e'], ['d', ''], ['ing', ''], ['ing', 'e'], ['ly', ''], ['ily', 'y'], ['er', ''], ['est', ''], ['ment', ''], ['ness', '']];
    function lem(w) {
      var W = D.w; w = w.toLowerCase(); if (W[w]) return w; if (/'s$/.test(w) && W[w.slice(0, -2)]) return w.slice(0, -2);
      for (var i = 0; i < SUF.length; i++) { var s = SUF[i]; if (w.length - s[0].length < 2 || w.slice(-s[0].length) !== s[0]) continue; var x = w.slice(0, -s[0].length) + s[1]; if (W[x]) return x; if (x.length > 2 && x.slice(-1) === x.slice(-2, -1) && W[x.slice(0, -1)]) return x.slice(0, -1); }
      return null;
    }
    function parts(w) { return w.match(/[A-Z]+(?=[A-Z][a-z])|[A-Z]?[a-z]+|[A-Z]+|\d+/g) || [w]; }
    function look(w, text, a) {
      var lw = w.toLowerCase(), low = text.toLowerCase(), PH = D.p || {}, best = null;
      Object.keys(PH).forEach(function (p) {
        if ((' ' + p + ' ').indexOf(' ' + lw + ' ') < 0 && p.split(/[ -]/).indexOf(lw) < 0) return;
        var i = -1; while ((i = low.indexOf(p, i + 1)) >= 0) { if ((!i || !/[a-z]/.test(low[i - 1])) && !/[a-z]/.test(low[i + p.length] || '') && a >= i && a <= i + p.length && (!best || p.length > best.length)) best = p; }
      });
      if (best) return { w: best, tr: PH[best][0], n: PH[best][1] || '' };
      var b = lem(w); if (b) return { w: w, b: b !== lw ? b : '', tr: D.w[b][0], n: D.w[b][1] || '' };
      var ps = parts(w);
      if (ps.length > 1) { var out = [], miss = 0; ps.forEach(function (x) { var y = lem(x); if (y) out.push(x + ' — ' + D.w[y][0].split(/[,;(|]/)[0].trim()); else if (/^\d+$/.test(x)) out.push(x); else { miss++; out.push(x + ' — ?'); } }); if (miss < ps.length) return { w: w, tr: out.join(' · '), n: 'имя из C++ Builder, собрано из частей' }; }
      return { w: w, tr: w.length < 3 ? 'имя в коде, не слово' : 'нет в словаре', none: 1 };
    }
function lupaCh(text,a,w,r,lem,W,esc,CH){/* слово + связка (кусок 2–8 слов, в котором стоит слово) из data/cpp-chunks.json */var o='',lw=w.toLowerCase();if(r.w&&/[ -]/.test(r.w)&&r.w.toLowerCase()!==lw){var b=lem(w),t0=b&&W[b]?String(W[b][0]).split(/[,;(|]/)[0].trim():'';if(t0)o+='<small class="lw">'+esc(w)+' — '+esc(t0)+'</small>'}if(!CH)return o;var re=/[A-Za-z0-9_][A-Za-z0-9_+#'\u2019\-]*(?:\(\))?/g,m,T=[],k=-1;while((m=re.exec(text))){T.push([m.index,m.index+m[0].length]);if(m.index<=a&&a<m.index+m[0].length)k=T.length-1}if(k<0)return o;var nm=function(s){return s.toLowerCase().replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/`/g,'').replace(/\s+/g,' ').trim()},ph=r.w?nm(r.w):'',bi=-1,bj=-1,bs='';for(var i=Math.max(0,k-7);i<=k;i++)for(var j=Math.max(k,i+1);j<T.length&&j-i<8;j++){var s=nm(text.slice(T[i][0],T[j][1]));if(CH[s]&&s!==ph&&(bi<0||j-i>bj-bi)){bi=i;bj=j;bs=s}}if(bi>=0)o+='<small class="nb">связка: <em>'+esc(text.slice(T[bi][0],T[bj][1]).replace(/\s+/g,' '))+'</em> — '+esc(CH[bs])+'</small>';return o}
    function atPoint(x, y) {
      var node, off; if (document.caretPositionFromPoint) { var p = document.caretPositionFromPoint(x, y); if (!p) return null; node = p.offsetNode; off = p.offset; } else if (document.caretRangeFromPoint) { var r = document.caretRangeFromPoint(x, y); if (!r) return null; node = r.startContainer; off = r.startOffset; } else return null;
      if (!node || node.nodeType !== 3) return null; var e = node.parentElement; if (!e || !e.closest(AREA) || e.closest(SKIP)) return null;
      var t = node.data, s = off, en = off, isW = function (c) { return /[A-Za-z']/.test(c || ''); };
      if (!isW(t[s]) && isW(t[s - 1])) s = en = off - 1; if (!isW(t[s])) return null;
      while (s > 0 && isW(t[s - 1])) s--; while (en < t.length && isW(t[en])) en++;
      var w = t.slice(s, en).replace(/^'+|'+$/g, ''); if (!/[A-Za-z]/.test(w)) return null;
      var rg = document.createRange(); rg.setStart(node, s); rg.setEnd(node, en); var rc = rg.getBoundingClientRect();
      if (x < rc.left - 2 || x > rc.right + 2 || y < rc.top - 2 || y > rc.bottom + 2) return null;
      var box = e.closest(AREA), before = 0, it = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), n; while ((n = it.nextNode()) && n !== node) before += n.data.length;
      return { w: w, rc: rc, text: box.textContent, a: before + s };
    }
    function hide() { if (tip) tip.hidden = true; if (hl) hl.hidden = true; cur = ''; }
    function show(h) {
      if (!tip) { tip = document.createElement('div'); tip.className = 'lupa-tip'; document.body.appendChild(tip); hl = document.createElement('div'); hl.className = 'lupa-hl'; document.body.appendChild(hl); }
      var r = look(h.w, h.text, h.a), id = h.w + '@' + h.a;
      if (id !== cur) { cur = id; tip.className = 'lupa-tip' + (r.none ? ' none' : ''); tip.innerHTML = '<b>' + esc(r.w) + '</b>' + (r.b ? '<i> → ' + esc(r.b) + '</i>' : '') + '<span>' + esc(r.tr) + '</span>' + (r.n ? '<small>' + esc(r.n) + '</small>' : '') + lupaCh(h.text, h.a, h.w, r, lem, D.w, esc, D.c); if (!r.none) { word(r.w, r.tr); if (window.COACH) COACH.look(r.b || r.w, String(r.tr), CUR); } }
      tip.hidden = false; hl.hidden = false;
      hl.style.cssText = 'left:' + (h.rc.left - 2) + 'px;top:' + (h.rc.top - 1) + 'px;width:' + (h.rc.width + 4) + 'px;height:' + (h.rc.height + 2) + 'px';
      var tw = tip.offsetWidth, th = tip.offsetHeight, lx = Math.max(6, Math.min(innerWidth - tw - 6, h.rc.left + h.rc.width / 2 - tw / 2)), ty = h.rc.top - th - 8; if (ty < 6) ty = h.rc.bottom + 8;
      tip.style.left = lx + 'px'; tip.style.top = ty + 'px';
    }
    var raf = 0, mx = 0, my = 0, dwId = '', dwT = 0, touch = false, lpT = 0;
    function on() { return ON && LUPA && isC(sid()) && T() && !T().ct; }
    function stop() { clearTimeout(dwT); dwT = 0; dwId = ''; hide(); }
    function dwell() {
      if (!on()) return stop(); if (!D) { load(); return; }
      var h = atPoint(mx, my), id = h ? h.w + '@' + h.a : ''; if (id === dwId) return; stop(); if (!h) return; dwId = id;
      dwT = setTimeout(function () { var g = atPoint(mx, my); if (g && g.w + '@' + g.a === dwId && on()) show(g); }, 2000);
    }
    document.addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; if (touch || raf) return; raf = requestAnimationFrame(function () { raf = 0; dwell(); }); }, true);
    document.addEventListener('pointerdown', function (e) {
      touch = e.pointerType === 'touch' || e.pointerType === 'pen'; if (!touch || !on()) return; clearTimeout(lpT); var x = e.clientX, y = e.clientY; load();
      lpT = setTimeout(function () { if (!D) return; var g = atPoint(x, y); if (g) { show(g); setTimeout(hide, 3500); } }, 600);
    }, true);
    document.addEventListener('pointerup', function () { clearTimeout(lpT); }, true);
    addEventListener('scroll', stop, true);
    return { stop: stop, load: load, lem: lem, D: function () { return D; } };
  })();

  /* обнулить вопросы: убрать из журнала и из «красных» библиотеки → снова «не попадались» */
  function resetIds(s, ids) {
    var dd = P().data(); if (s === 'cppn' && dd) { ids = ids.concat(dd.q.filter(function (q) { return ids.indexOf(q.dp) >= 0; }).map(function (q) { return q.id; })); var Z = getJ(KEY, {}); if (Z.cpp) { ids.forEach(function (id) { delete Z.cpp[id]; }); setJ(KEY, Z); } }
    var L = getJ(KEY, {}); if (L[s]) { ids.forEach(function (id) { delete L[s][id]; }); setJ(KEY, L); }
    try { var V = getJ('study-v1', null); if (V && V.c) { ids.forEach(function (id) { delete V.c[id]; }); setJ('study-v1', V); } } catch (e) { }
  }
  /* ---------- журнал подготовки ---------- */
  /* общий цвет вопроса (js/aishared.js): совёнок побеждает, иначе цвет книги из библиотеки */
  function kindOf(id, L) { return window.AIS ? AIS.kind(id, lib(), L) : (L[id] ? (L[id].bad ? 'r' : 'g') : 'n'); }
  /* журнал предмета. C++: только база и пробник; повтор вопроса (dp) и ответы из старого списка 'cpp' идут в тот же вопрос, берём более новый */
  function logOf(s, d) {
    var A = getJ(KEY, {}), L = Object.assign({}, A[s] || {}); if (s !== 'cppn') return L;
    var put = function (id, e) { if (e && (!L[id] || (e.t || 0) > (L[id].t || 0))) L[id] = e; }, C = A.cpp || {};
    d.q.forEach(function (q) { put(q.id, C[q.id]); }); d.q.forEach(function (q) { if (q.dp) put(q.dp, L[q.id]); });
    return L;
  }
  function lists(s, d) {
    var L = logOf(s, d), byId = {}, pool = d.q.filter(function (q) { return q.v && q.v.length > 1 && !q.dp && (!q.nt || q.mt); }), K = {};
    d.q.forEach(function (q) { byId[q.id] = q; });
    pool.forEach(function (q) { K[q.id] = kindOf(q.id, L); });
    var of = function (ks) { return pool.filter(function (q) { return ks.indexOf(K[q.id]) >= 0; }).map(function (q) { return q.id; }); };
    return {
      L: L, byId: byId, K: K,
      bad: of('r'), help: of('y'), self: of('gd'), unseen: of('n'),
      tr: pool.filter(function (q) { return L[q.id] && L[q.id].tr; }).map(function (q) { return q.id; }), lib: libErr,
      pool: pool.length, seen: pool.length - of('n').length
    };
  }
  function qItem(s, q, e, cls, rst) {
    var cpp = isC(s), h = e ? Object.keys(e.h || {}).map(function (k) { return TOOL[k]; }).filter(Boolean) : [];
    var lk = !e && window.AIS ? AIS.libKind((lib() || {}).c && lib().c[q.id]) : 'n', LN = { r: '<b class="red">ошибка в библиотеке</b> (полка «❗ ошибки»)', y: 'в библиотеке: жёлтая книга', d: 'в библиотеке: выучено, пора повторить', g: 'в библиотеке: зелёная книга' };
    var fromLib = LN[lk] ? '<div class="jr-m">' + LN[lk] + '</div>' : '';
    return '<div class="jr-q ' + (cls || '') + '"><div class="jr-qq">' + P().fmt(q.q) + (cpp && q.tr ? '<div class="trx">' + esc(q.tr) + '</div>' : '') + '</div>' +
      '<div class="jr-a">✔ ' + esc(plain(q.v[0][0])) + (cpp && q.v[0][1] && q.v[0][1] !== q.v[0][0] ? ' <i>(' + esc(q.v[0][1]) + ')</i>' : '') + '</div>' +
      (e && e.my ? '<div class="jr-my">✘ мой ответ: ' + esc(plain(e.my)) + '</div>' : '') +
      (cls === 'bad' && (q.why || q.ex) ? '<div class="jr-m" style="color:#2b3440">💡 ' + esc(plain(q.why || q.ex)) + '</div>' : '') +
      (e ? '<div class="jr-m">' + (e.last ? { g: '🟢 последний раз сам · ', y: '🟡 последний раз с помощью · ', r: '🔴 последний раз ошибся · ' }[e.last] : '') + (e.bad ? '<b class="red">ошибок: ' + e.bad + '</b>' + (e.ok ? ' · верно: ' + e.ok : '') : 'верно: ' + e.ok) + ' · попадался: ' + e.n + (h.length ? ' · помощь: ' + h.join(', ') : '') + (e.tr ? ' · с переводом' : '') + '</div>' : fromLib) +
      (rst ? '<button type="button" class="jr-rst" data-rst="' + q.id + '" title="Обнулить: вопрос снова станет «не попадался»" style="font-size:12px;color:#888;background:none;border:1px solid #ddd;border-radius:4px;padding:2px 8px;cursor:pointer;margin-top:6px">↺ обнулить</button>' : '') + '</div>';
  }
  function journal(s0, k0) {
    var s = s0 || sid() || 'cppn', cur = k0 || 'bad'; if (s === 'cpp') s = 'cppn';
    P().load(s).then(function (d) {
      var X = lists(s, d), W = getJ(WKEY, []).filter(function (o) { return o.s === s; }), cpp = isC(s);
      var tabs = [['bad', '🔴 Ошибки', X.bad.length], ['help', '🟡 С помощью', X.help.length]].concat(cpp ? [['tr', '🌐 С переводом', X.tr.length]] : []).concat([['self', '🟢 Сам', X.self.length], ['words', '📖 Слова', W.length], ['unseen', '⚪ Не попадались', X.unseen.length]]);
      var subs = Object.keys(SN).filter(function (k) { return k !== 'cpp'; }).map(function (k) { return '<option value="' + k + '"' + (k === s ? ' selected' : '') + '>' + SN[k] + '</option>'; }).join('');
      var m = P().modal('📒 Журнал подготовки', '<div class="jr"><select class="jr-s">' + subs + '</select><p class="jr-top">Попадалось <b>' + X.seen + '</b> из <b>' + X.pool + '</b> вопросов экзамена · ещё не видел: <b>' + X.unseen.length + '</b></p>' +
        '<div class="jr-t">' + tabs.map(function (t, i) { return '<button type="button" data-k="' + t[0] + '"' + (i ? '' : ' class="on"') + '>' + t[1] + ' <b>' + t[2] + '</b></button>'; }).join('') + '</div><div class="jr-l"></div></div>',
        '<button class="btn btn-success" data-ai>🤖 Итоги для ИИ</button><button class="btn btn-outline" data-clr style="margin-left:auto">Очистить</button>', 1);
      var box = m.querySelector('.jr-l');
      function tab(k) {
        cur = k;
        m.querySelectorAll('.jr-t button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-k') === k); });
        if (k === 'words') { box.innerHTML = W.length ? '<table class="tbl tbl-b jr-w"><tbody>' + W.map(function (o) { return '<tr><td><b>' + esc(o.w) + '</b></td><td>' + esc(o.tr) + '</td></tr>'; }).join('') + '</tbody></table>' : '<p class="muted">Пока пусто. Включи помощника, в C++ задержи курсор на английском слове 2 секунды — слово попадёт сюда.</p>'; return; }
        if (k === 'unseen') { box.innerHTML = '<div class="jr-big">' + X.unseen.length + '</div><p class="muted" style="text-align:center">вопросов ещё ни разу не попадались на экзамене</p>' + (X.unseen.length ? '<div style="text-align:center;display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="btn btn-info" data-us>Показать эти вопросы</button>' + run(X.unseen, 'Незнакомые вопросы').replace(/^<div class="jr-run">|<\/div>$/g, '') + '</div>' : ''); bindRun(); var u = box.querySelector('[data-us]'); if (u) u.onclick = function () { box.innerHTML = X.unseen.map(function (id) { return qItem(s, X.byId[id]); }).join(''); }; return; }
        var ids = X[k], cls = k === 'bad' ? 'bad' : '';
        var rstBar = ids.length ? '<div style="text-align:right;margin:4px 0 8px"><button type="button" class="btn btn-outline jr-rstall" data-ids="' + ids.join(',') + '">↺ Обнулить все эти (' + ids.length + ')</button></div>' : '';
        box.innerHTML = (k === 'bad' && ids.length ? run(ids, 'Работа над ошибками') : '') + rstBar + (ids.length ? ids.map(function (id) { return qItem(s, X.byId[id], X.L[id], cls || (X.L[id].bad ? 'bad' : ''), true); }).join('') : '<p class="muted">Пока пусто.</p>'); bindRun(); bindRst();
      }
      function bindRst() {
        box.querySelectorAll('[data-rst]').forEach(function (b) { b.onclick = function () { resetIds(s, [b.getAttribute('data-rst')]); m.remove(); journal(s, cur); }; });
        var all = box.querySelector('.jr-rstall'); if (all) all.onclick = function () { var ids = all.getAttribute('data-ids').split(','); if (!confirm('Обнулить ' + ids.length + ' вопрос(ов)? Они снова станут «не попадались», отметки и ошибки по ним уберутся.')) return; resetIds(s, ids); m.remove(); journal(s, cur); };
      }
      function run(ids, title) { var n = Math.min(ids.length, 40); return '<div class="jr-run"><button class="btn btn-success" data-run="' + esc(title) + '" data-ids="' + ids.join(',') + '"' + (T() ? ' disabled title="Сначала закончи текущий тест"' : '') + '>▶ Пройти тест по этим вопросам (' + n + (ids.length > n ? ' из ' + ids.length : '') + ')</button></div>'; }
      function bindRun() { box.querySelectorAll('[data-run]').forEach(function (b) { b.onclick = function () { var ids = b.getAttribute('data-ids').split(','); m.remove(); P().startWith(s, ids.map(function (id) { return X.byId[id]; }).filter(Boolean), b.getAttribute('data-run')); }; }); }
      tab(cur);
      m.querySelector('.jr-t').onclick = function (e) { var b = e.target.closest('[data-k]'); if (b) tab(b.getAttribute('data-k')); };
      m.querySelector('.jr-s').onchange = function () { m.remove(); journal(this.value); };
      m.querySelector('[data-ai]').onclick = function () { aiDlg(s, d, W); };
      m.querySelector('[data-clr]').onclick = function () { if (!confirm('Очистить журнал по предмету «' + SN[s] + '»? Ошибки, отметки и слова этого предмета удалятся.')) return; var L = getJ(KEY, {}); delete L[s]; if (s === 'cppn') delete L.cpp; setJ(KEY, L); setJ(WKEY, getJ(WKEY, []).filter(function (o) { return o.s !== s; })); m.remove(); journal(s); };
    });
  }
  /* «🤖 Итоги для ИИ» — то же окно и тот же файл, что у стойки в библиотеке (js/aishared.js) */
  function aiDlg(s, d, W) {
    if (!window.AIS) return;
    var V = lib() || { c: {} }, o = AIS.cfg(V), L = logOf(s, d); d = Object.assign({}, d, { q: d.q.filter(function (q) { return !q.dp; }) });
    var extra = W && W.length ? ['=== СЛОВА, КОТОРЫЕ Я СМОТРЕЛ ЛУПОЙ (' + W.length + ') ==='].concat(W.map(function (x) { return '- ' + x.w + ' — ' + x.tr; })) : [];
    var ex = V.exams && V.exams[s], left = ex ? Math.round((new Date(ex + 'T12:00') - new Date(new Date().toDateString())) / 864e5) : null;
    var when = left == null ? '' : left < 0 ? 'сдан' : left === 0 ? 'сегодня' : left === 1 ? 'завтра' : 'через ' + left + ' дн.';
    var w = document.createElement('div'); w.className = 'aiw';
    w.innerHTML = '<div class="aiw-d"><div class="aiw-h"><b>🤖 Итоги для ИИ · ' + esc(SN[s] || s) + '</b><button type="button" data-x aria-label="Закрыть">✕</button></div>' + AIS.html((d.open || []).length > 0) + '</div>';
    document.body.appendChild(w);
    var close = function () { w.remove(); document.removeEventListener('keydown', k, true); }, k = function (e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    document.addEventListener('keydown', k, true);
    w.onclick = function (e) { if (e.target === w || e.target.closest('[data-x]')) close(); };
    AIS.bind(w, s, {
      o: o, save: function () { var v = lib(); if (v) { v.aitx = o; setJ('study-v1', v); } },
      all: function () { return AIS.items(d, lib() || V, L); },
      text: function (oo) { return AIS.text(s, d, lib() || V, L, oo, { name: SN[s] || s, when: when, extra: extra }); },
      toast: function (m2) { P().toast('info', '🤖 Итоги для ИИ', m2); }
    });
  }

  window.PTH = {
    used: used,
    btn: function () { var p = P().paused(); return '<button id="pthT" type="button" class="pth-t' + (ON ? ' on' : '') + '" title="Совёнок реагирует на ответы и подсказывает">🦉 Помощник: ' + (ON ? 'вкл' : 'выкл') + '</button>' + (ON ? '<button data-pp type="button" class="pth-t' + (p ? ' ps' : '') + '" title="Остановить или пустить время теста">' + (p ? '▶ Пустить время' : '⏸ Остановить время') + '</button>' : ''); },
    /* большая кнопка паузы под таймером; без совёнка — подсказка, как включить */
    on: function () { if (!ON) setOn(true); },
    pbtn: function () { var t = P().S.T; if (t && t.inf) return '<div class="pbig ps" style="cursor:default">∞ Тренировка без таймера — отвечай спокойно</div>'; var p = P().paused(); return ON ? '<button id="pthP" type="button" class="pbig' + (p ? ' ps' : '') + '">' + (p ? '▶ Пустить время' : '⏸ Остановить время') + '</button>' : '<button type="button" class="pbig off">🦉 Включить совёнка — можно будет остановить время</button>'; },
    btnJ: function () {
      var bf = localStorage.getItem('pt-base') === '1', m = localStorage.getItem('pt-pick') === 'new' ? 'new' : 'rand', r = function (v, t, sub) { return '<label class="pk' + (m === v ? ' on' : '') + '"><input type="radio" name="ptpick" value="' + v + '"' + (m === v ? ' checked' : '') + '><span><b>' + t + '</b><small>' + sub + '</small></span></label>'; };
      return '<div class="pset"><div class="pset-h">⚙ Как выбирать вопросы в тест</div>' + r('rand', '🎲 Случайно', 'как на настоящем экзамене') + r('new', '🆕 Сначала незнакомые', 'те, что ещё не попадались, и немного своих ошибок') +
        '<label class="pk pkb' + (bf ? ' on' : '') + '"><input type="checkbox" name="ptbase"' + (bf ? ' checked' : '') + '><span><b>⭐ Сначала база, потом доп</b><small>доп попадёт, только если базы не хватит на тест</small></span></label></div>' +
        '<button class="btn btn-outline" data-jr type="button">📒 Журнал подготовки: ошибки, слова, не попадавшиеся вопросы</button>';
    },
    /* выбор вопросов: «случайно» — как было (поровну по темам); «незнакомые» — ~30% ошибки, дальше не попадавшиеся, остальное добор */
    pick: function (pool, n, byTopic, shuf) {
      if (localStorage.getItem('pt-base') === '1') {   /* ⭐ сначала база: доп — только добор */
        var base = pool.filter(function (q) { return !q.dop; }), dop = pool.filter(function (q) { return q.dop; });
        var a = PTH.pick0(base, n, byTopic, shuf); return a.length >= n || !dop.length ? a : shuf(a.concat(PTH.pick0(dop, n - a.length, byTopic, shuf)));
      }
      return PTH.pick0(pool, n, byTopic, shuf);
    },
    pick0: function (pool, n, byTopic, shuf) {
      if (localStorage.getItem('pt-pick') !== 'new') return byTopic(pool, n);
      var L = getJ(KEY, {})[sid()] || {}, bad = [], un = [], rest = [];
      pool.forEach(function (q) { var e = L[q.id]; if (kindOf(q.id, L) === 'r') bad.push(q); else if (!e) un.push(q); else rest.push(q); });
      /* сначала по 1 вопросу из КАЖДОЙ темы: незнакомый → ошибка → знакомый (чтобы ни одна тема не выпала) */
      var tp = {}, one = []; pool.forEach(function (q) { var k = q.t == null ? '-' : q.t; tp[k] = 1; });
      shuf(Object.keys(tp)).slice(0, n).forEach(function (k) { var f = function (a) { return shuf(a.filter(function (q) { return String(q.t == null ? '-' : q.t) === k; }))[0]; }, q = f(un) || f(bad) || f(rest); if (q) one.push(q); });
      var no = function (a) { return a.filter(function (q) { return one.indexOf(q) < 0; }); }; bad = no(bad); un = no(un); rest = no(rest);
      var nb = Math.max(0, Math.round(n * .3) - one.filter(function (q) { return kindOf(q.id, L) === 'r'; }).length);
      var out = one.concat(shuf(bad).slice(0, Math.min(nb, n - one.length))); out = out.concat(byTopic(un, n - out.length));
      if (out.length < n) out = out.concat(byTopic(rest.concat(bad.filter(function (q) { return out.indexOf(q) < 0; })), n - out.length));
      return shuf(out);
    },
    /* итог после теста */
    sum: function (t) {
      var c = { self: 0, help: 0, tr: 0, bad: 0, fix: 0, skip: 0 };
      t.it.forEach(function (x) {
        var v = x.v1 != null ? x.v1 : x.a == null ? null : x.a === 0, h = !!x.hb;
        if (v == null) c.skip++; else if (!v) { c.bad++; if (x.a === 0) c.fix++; } else if (x.tr && h) c.tr++; else if (h) c.help++; else c.self++;
      });
      var cell = function (ic, n, t2, cls) { return '<div class="sm-c ' + cls + '"><b>' + n + '</b><span>' + ic + ' ' + t2 + '</span></div>'; };
      return '<div class="sumb"><h4 class="h4">🦉 Как ты отвечал</h4><div class="sm-g">' + cell('🟢', c.self, 'сам, верно', 'g') + cell('🟡', c.help, 'верно с помощью', 'y') + (isC(sid()) ? cell('🌐', c.tr, 'верно с переводом', 'b') : '') + cell('🔴', c.bad, 'ошибся' + (c.fix ? ' (исправил: ' + c.fix + ')' : ''), 'r') + cell('⚪', c.skip, 'без ответа', 'n') + '</div>' +
        (t.lib ? '<p style="margin:10px 0 0;font-size:14px">📚 <b>В библиотеку записано:</b> 🟢 ' + t.lib.g + ' зелёных · 🟡 ' + t.lib.y + ' жёлтых · 🔴 ' + t.lib.r + ' красных. <a href="./#/f/' + sid() + '" style="color:#2a7ab8">Открыть библиотеку</a></p><p class="muted" style="margin:4px 0 0;font-size:13px">' + 'Жёлтые — где подсказку открыл до ответа; если ответил сам, а разбор открыл потом — зелёная. ' + 'Ошибки — красные, на полке «❗ ошибки». Не открытые и пропущенные вопросы не менялись.</p>' : '<p class="muted" style="margin:8px 0 0;font-size:13px">Ошибки сохранены в журнал и на полку «❗ ошибки» в библиотеке.</p>') + '</div>';
    },
    draw: function (x) { var t = T(); if (t && ON) t.hp = 1; if (t) (x ? [x] : t.it).forEach(function (y) { y.vw = 1; }); mount(); if (x) CUR = x; if (window.COACH) COACH.show(x); if (window.LEK) LEK.sync(x); if (el) showFor(CUR); if (ON && isC(sid())) lp.load(); },
    dict: function () { return lp.D(); }, loadDict: function () { return lp.load(); }, lem: function (w) { return lp.lem(w); },
    ans: function (x) { CUR = x; if (window.COACH) COACH.ans(x); x.ac = (x.ac || 0) + 1; if (x.ac > 1 && Object.keys(x.h || {}).length) x.hb = 1; if (ON && el) react(x); },
    fin: function (t) { clearTimeout(TM); clearInterval(CNT); t.it.forEach(function (x) { x.pend = 0; if (x.a == null && !x.vw) return; rec(x, x.v1 != null ? x.v1 : x.a == null ? null : x.a === 0); }); try { t.lib = toLib(t); } catch (e) { } unmount(); lp.stop(); },
    ext: function () { return Date.now() - EXT < 4000; },
    bad: function (d) { return lists('cppn', d).bad; },
    journal: function () { journal(); }
  };
  /* ---------- клавиша S (Ы): открыть StudyPlay поверх теста, Esc — вернуться. Тест при этом не теряется ---------- */
  var SPURL = 'https://alantesterr.github.io/testerw/', spw = null;
  function spToggle(on) {
    if (!spw) {
      spw = document.createElement('div'); spw.id = 'pth-sp'; spw.hidden = true;
      spw.style.cssText = 'position:fixed;inset:0;z-index:99990;background:#fff;display:none;flex-direction:column';
      spw.innerHTML = '<div style="display:flex;align-items:center;gap:12px;padding:8px 14px;background:#12263a;color:#fff;font:500 14px system-ui,sans-serif"><button type="button" data-spx style="background:#2b4a6a;color:#fff;border:0;border-radius:6px;padding:6px 12px;cursor:pointer;font:inherit">← Назад к тесту <kbd style="opacity:.7;margin-left:6px">Esc</kbd></button><b>StudyPlay</b><span style="opacity:.7">расписание · оценки · предметы</span><button type="button" data-spr title="Обновить" style="margin-left:auto;background:none;color:#fff;border:1px solid #fff5;border-radius:6px;padding:4px 10px;cursor:pointer">↻</button></div><iframe title="StudyPlay" allow="clipboard-write; fullscreen" referrerpolicy="no-referrer" style="flex:1;border:0;width:100%"></iframe>';
      document.body.appendChild(spw);
      spw.querySelector('[data-spx]').onclick = function () { spToggle(false); };
      spw.querySelector('[data-spr]').onclick = function () { spw.querySelector('iframe').src = SPURL; };
    }
    var f = spw.querySelector('iframe'); if (on && !f.getAttribute('src')) f.src = SPURL;
    spw.hidden = !on; spw.style.display = on ? 'flex' : 'none'; document.body.style.overflow = on ? 'hidden' : '';
    if (on) { EXT = Date.now(); setTimeout(function () { try { f.focus(); } catch (e) { } }, 300); }
  }
  document.addEventListener('keydown', function (e) {
    var a = e.target;
    if (e.key === 'Escape' && spw && !spw.hidden) { e.preventDefault(); e.stopPropagation(); return spToggle(false); }
    if (e.code !== 'KeyS' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    if (a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.type !== 'radio' && a.type !== 'checkbox' || a.isContentEditable)) return;
    e.preventDefault(); spToggle(!(spw && !spw.hidden));
  }, true);
})();
