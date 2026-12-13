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
  var ON = localStorage.getItem('pt-help') === '1', LUPA = localStorage.getItem('pt-lupa') !== '0';
  var CUR = null, TM = 0, CNT = 0, EXT = 0, el = null, pan = null;
  var SN = { cpp: 'C++ Builder 6 (ООП)', phil: 'Философия', arch: 'Архитектура компьютера', ict: 'ИКТ', io: 'Исследование операций' };
  var TOOL = { g: 'Google', ai: 'ИИ', lec: 'лекция', pr: 'практика', why: 'объяснение' };
  function P() { return window.PT; }
  function esc(s) { return P().esc(s); }
  function getJ(k, d) { try { return JSON.parse(localStorage.getItem(k) || '') || d; } catch (e) { return d; } }
  function setJ(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function plain(t) { return String(t || '').replace(/```\w*/g, '').replace(/`/g, '').trim(); }
  function sid() { return P().S.s; }
  function T() { var t = P().S.T; return t && !t.done ? t : null; }

  /* ---------- журнал ---------- */
  function entry(s, id) { var L = getJ(KEY, {}); L[s] = L[s] || {}; return { L: L, e: L[s][id] = L[s][id] || { n: 0, ok: 0, bad: 0, tr: 0, h: {} } }; }
  function rec(x, v) {   /* один раз за попытку: v = true / false / null (не ответил) */
    if (x.rec) return; x.rec = 1;
    var r = entry(sid(), x.q.id), e = r.e; e.n++; e.t = Date.now();
    if (v === true) e.ok++; else if (v === false) { e.bad++; e.my = x.q.v[x.a] ? x.q.v[x.a][0] : ''; } else e.skip = (e.skip || 0) + 1;
    if (x.tr) e.tr++; Object.keys(x.h || {}).forEach(function (k) { e.h[k] = 1; });
    setJ(KEY, r.L);
  }
  function used(k) {   /* воспользовался помощью на текущем вопросе */
    var x = CUR; if (!x) return; x.h = x.h || {}; x.h[k] = 1;
    if (x.rec) { var r = entry(sid(), x.q.id); if (k === 'tr') r.e.tr++; else r.e.h[k] = 1; setJ(KEY, r.L); }
  }
  function word(w, tr) {
    var W = getJ(WKEY, []), lw = w.toLowerCase(); if (W.some(function (o) { return o.w.toLowerCase() === lw; })) return;
    W.push({ w: w, tr: tr, s: sid(), q: CUR ? CUR.q.id : '', t: Date.now() }); setJ(WKEY, W);
  }

  /* ---------- совёнок ---------- */
  var OWL = '<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M15 28L20 9l12 13zM65 28L60 9 48 22z" fill="#5b7cfa"/><ellipse cx="40" cy="46" rx="30" ry="29" fill="#6c8cff"/><ellipse cx="40" cy="55" rx="18" ry="15" fill="#e3e9ff"/>' +
    '<g class="o-eye"><circle cx="28" cy="36" r="10" fill="#fff"/><circle cx="52" cy="36" r="10" fill="#fff"/><circle class="o-p" cx="28" cy="37" r="4.5" fill="#1d2433"/><circle class="o-p" cx="52" cy="37" r="4.5" fill="#1d2433"/></g>' +
    '<g class="o-hap"><path d="M20 38q8-9 16 0M44 38q8-9 16 0" stroke="#1d2433" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="18" cy="48" r="4" fill="#ff9db5"/><circle cx="62" cy="48" r="4" fill="#ff9db5"/></g>' +
    '<g class="o-sad"><path d="M19 27l14 5M61 27l-14 5" stroke="#1d2433" stroke-width="3" stroke-linecap="round"/><path d="M60 46q3 6 0 9q-3-3 0-9z" fill="#7cc7ff"/></g>' +
    '<path class="o-bk" d="M36 44h8l-4 7z" fill="#ffb347"/><path class="o-mo" d="M33 58q7 5 14 0" stroke="#1d2433" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>';
  function mood(m, text) {
    if (!el) return; el.setAttribute('data-m', m); var b = el.querySelector('.pth-b'); b.innerHTML = text || ''; b.hidden = !text;
    var o = el.querySelector('.pth-o'); o.classList.remove('jump', 'shake'); void o.offsetWidth; if (m === 'ok') o.classList.add('jump'); if (m === 'bad') o.classList.add('shake');
  }
  function mount() {
    var t = T(); if (!ON || !t) { unmount(); return; }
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
    else mood('idle', x.a == null ? 'Выбери ответ — через 5 секунд скажу, верно ли' : '');
  }
  var PX = null;   /* вопрос, по которому совёнок ещё «думает» */
  function settle(x) { x.pend = 0; if (x.a != null && x.v1 == null) { x.v1 = x.a === 0; x.rx = x.a; rec(x, x.v1); } }
  function react(x) {
    clearTimeout(TM); clearInterval(CNT); if (PX && PX !== x) settle(PX); PX = x; x.pend = 1; var n = 5;
    mood('think', 'Хм… ' + n); CNT = setInterval(function () { n--; if (el && CUR === x && n > 0) mood('think', 'Хм… ' + n); }, 1000);
    TM = setTimeout(function () {
      clearInterval(CNT); x.pend = 0; PX = null; if (!T() || x.a == null) return;
      x.rx = x.a; var ok = x.a === 0;
      if (x.v1 == null) { x.v1 = ok; rec(x, ok); }
      if (CUR === x) mood(ok ? 'ok' : 'bad', ok ? 'Верно! 👍' : 'Неверно… Нажми на меня — помогу разобраться');
      else if (el) P().toast(ok ? 'info' : 'warn', 'Вопрос ' + x.n, ok ? 'Верно 👍' : 'Неверно — вернись к нему');
    }, 5000);
  }

  /* ---------- меню помощника ---------- */
  function closePan() { if (pan) pan.remove(); pan = null; }
  function lecUrl(q) {
    var s = sid();
    if (s === 'cpp' && q.lk) return 'oop/#/' + q.lk[0] + '/lec/q-' + q.id;
    var d = P().data(), sc = q.src; if (!d || !sc) return null;
    var t = (d.topics || []).filter(function (o) { return o.n === sc[0]; })[0]; if (!t || !t.secs) return null;
    var i = t.secs.map(function (o) { return o.t; }).indexOf(sc[1]); return './#/l/' + s + '/' + sc[0] + '/' + Math.max(0, i);
  }
  function prUrl(q) { return sid() === 'cpp' && q.t >= 7 && q.t <= 15 ? 'oop/#/' + q.t + '/demo' : null; }
  function query(x, ai) {
    var q = x.q, p = 'Предмет: ' + SN[sid()] + '.\nВопрос: ' + plain(q.q).slice(0, 700) + '\nВарианты:\n' +
      x.ord.map(function (k, i) { return 'АБВГДЕ'[i] + ') ' + plain(q.v[k][0]).slice(0, 180); }).join('\n');
    return p + '\n\n' + (ai ? 'Какой вариант правильный и почему? Объясни просто, по-русски, и почему не подходят остальные.' : 'Какой вариант правильный?');
  }
  function open(u) { EXT = Date.now(); window.open(u, '_blank', 'noopener'); }
  function panel() {
    if (pan) return closePan();
    var t = T(), x = CUR || (t && t.it[t.i]); if (!x) return; CUR = x;
    var q = x.q, cpp = sid() === 'cpp', lu = lecUrl(q), pu = prUrl(q), d = P().data();
    pan = document.createElement('div'); pan.className = 'pth-p';
    var b = function (k, ic, txt, sub) { return '<button type="button" data-t="' + k + '"><i>' + ic + '</i><span>' + txt + (sub ? '<small>' + sub + '</small>' : '') + '</span></button>'; };
    pan.innerHTML = '<div class="pth-ph"><b>🦉 Помощь · вопрос ' + x.n + '</b><button type="button" data-t="x" aria-label="Закрыть">✕</button></div><div class="pth-g">' +
      b('g', '🔎', 'Загуглить', 'вопрос и варианты') + b('cl', '🤖', 'Claude', 'объяснит') + b('gpt', '💬', 'ChatGPT', 'объяснит') +
      (cpp ? b('tr', '🌐', x.tr ? 'Скрыть перевод' : 'Перевести', 'вопрос и ответы') : '') +
      (cpp ? b('lu', '🔍', 'Лупа: ' + (LUPA ? 'вкл' : 'выкл'), 'слово — задержи курсор 2 с') : '') +
      (lu ? b('lec', '📖', 'Лекция', cpp && q.lk ? 'курс ООП, тема ' + q.lk[0] : 'это место в библиотеке') : '') +
      (pu ? b('pr', '🛠', 'Практика', 'тема ' + q.t + ' в Builder') : '') +
      ((q.why || q.ex) ? b('why', '💡', 'Объяснение', 'почему так') : '') +
      b('jr', '📒', 'Журнал', 'ошибки, слова, скачать') + b('off', '⏻', 'Выключить', 'помощника') +
      '</div><div class="pth-x" hidden></div><p class="pth-n">Помощь до ответа запишется в журнал: «ответил с помощью»' + (cpp ? ', перевод — отдельно' : '') + '.</p>';
    document.body.appendChild(pan);
    pan.onclick = function (e) {
      var k = e.target.closest('[data-t]'); if (!k) return; k = k.getAttribute('data-t'); var ex = pan.querySelector('.pth-x');
      if (k === 'x') return closePan();
      if (k === 'g') { used('g'); open('https://www.google.com/search?udm=50&q=' + encodeURIComponent(query(x))); }
      else if (k === 'cl' || k === 'gpt') { used('ai'); open((k === 'cl' ? 'https://claude.ai/new?q=' : 'https://chatgpt.com/?q=') + encodeURIComponent(query(x, 1))); }
      else if (k === 'tr') { x.tr = !x.tr; if (x.tr) used('tr'); closePan(); P().redraw(); }
      else if (k === 'lu') { LUPA = !LUPA; localStorage.setItem('pt-lupa', LUPA ? '1' : '0'); if (!LUPA) lp.stop(); closePan(); panel(); }
      else if (k === 'lec') { used('lec'); open(lu); }
      else if (k === 'pr') { used('pr'); open(pu); }
      else if (k === 'why') {
        used('why'); ex.hidden = false;
        ex.innerHTML = '<b>💡 Правильно:</b> ' + esc(plain(q.v[0][0])) + (cpp && q.v[0][1] && q.v[0][1] !== q.v[0][0] ? ' <i>(' + esc(q.v[0][1]) + ')</i>' : '') +
          (q.why ? '<p>' + esc(q.why) + '</p>' : '') + (q.ex && plain(q.ex).indexOf(plain(q.why || '#').slice(0, 40)) < 0 ? '<p>' + esc(q.ex).replace(/^Почему верно(?: \(по ключу\))?:\s*/, '').replace(/\n/g, '<br>') + '</p>' : '') +
          (lu ? '<a href="' + esc(lu) + '" target="_blank" rel="noopener" data-lk>📖 Это место в лекции →</a>' : '');
        var a = ex.querySelector('[data-lk]'); if (a) a.onclick = function () { EXT = Date.now(); used('lec'); };
      }
      else if (k === 'jr') { closePan(); journal(); }
      else if (k === 'off') { setOn(false); closePan(); }
    };
    void d;
  }
  document.addEventListener('click', function (e) { if (pan && !e.target.closest('.pth-p') && !e.target.closest('.pth')) closePan(); });
  function setOn(v) {
    ON = v; localStorage.setItem('pt-help', v ? '1' : '0'); if (!v) { unmount(); lp.stop(); }
    P().redraw(); if (v) P().toast('info', '🦉 Помощник включён', 'Выбери ответ — через 5 секунд он покажет, верно ли. Нажми на него — откроются подсказки.');
  }
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#pthT')) setOn(!ON); });

  /* ---------- лупа (только C++: вопросы на английском) ---------- */
  var lp = (function () {
    var D = null, wt = null, tip = null, hl = null, cur = '', AREA = '.qcap, .qtbl label', SKIP = '.trx, pre, .lupa-tip';
    function load() { if (D || wt) return wt; wt = fetch('data/cpp-dict.json?v=2').then(function (r) { return r.json(); }).then(function (j) { D = j; }).catch(function () { wt = null; }); return wt; }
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
      if (id !== cur) { cur = id; tip.className = 'lupa-tip' + (r.none ? ' none' : ''); tip.innerHTML = '<b>' + esc(r.w) + '</b>' + (r.b ? '<i> → ' + esc(r.b) + '</i>' : '') + '<span>' + esc(r.tr) + '</span>' + (r.n ? '<small>' + esc(r.n) + '</small>' : ''); if (!r.none) word(r.w, r.tr); }
      tip.hidden = false; hl.hidden = false;
      hl.style.cssText = 'left:' + (h.rc.left - 2) + 'px;top:' + (h.rc.top - 1) + 'px;width:' + (h.rc.width + 4) + 'px;height:' + (h.rc.height + 2) + 'px';
      var tw = tip.offsetWidth, th = tip.offsetHeight, lx = Math.max(6, Math.min(innerWidth - tw - 6, h.rc.left + h.rc.width / 2 - tw / 2)), ty = h.rc.top - th - 8; if (ty < 6) ty = h.rc.bottom + 8;
      tip.style.left = lx + 'px'; tip.style.top = ty + 'px';
    }
    var raf = 0, mx = 0, my = 0, dwId = '', dwT = 0, touch = false, lpT = 0;
    function on() { return ON && LUPA && sid() === 'cpp' && T(); }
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
    return { stop: stop, load: load };
  })();

  /* ---------- журнал подготовки ---------- */
  function lists(s, d) {
    var L = getJ(KEY, {})[s] || {}, byId = {}, pool = d.q.filter(function (q) { return q.v && q.v.length > 1 && !q.nt; });
    d.q.forEach(function (q) { byId[q.id] = q; });
    var ids = Object.keys(L).filter(function (id) { return byId[id]; }), hasH = function (e) { return Object.keys(e.h || {}).length > 0; };
    return {
      L: L, byId: byId,
      bad: ids.filter(function (id) { return L[id].bad; }),
      help: ids.filter(function (id) { return hasH(L[id]); }),
      tr: ids.filter(function (id) { return L[id].tr; }),
      self: ids.filter(function (id) { var e = L[id]; return e.ok && !e.bad && !hasH(e) && !e.tr; }),
      unseen: pool.filter(function (q) { return !L[q.id]; }).map(function (q) { return q.id; }),
      pool: pool.length, seen: ids.length
    };
  }
  function qItem(s, q, e, cls) {
    var cpp = s === 'cpp', h = e ? Object.keys(e.h || {}).map(function (k) { return TOOL[k]; }).filter(Boolean) : [];
    return '<div class="jr-q ' + (cls || '') + '"><div class="jr-qq">' + P().fmt(q.q) + (cpp && q.tr ? '<div class="trx">' + esc(q.tr) + '</div>' : '') + '</div>' +
      '<div class="jr-a">✔ ' + esc(plain(q.v[0][0])) + (cpp && q.v[0][1] && q.v[0][1] !== q.v[0][0] ? ' <i>(' + esc(q.v[0][1]) + ')</i>' : '') + '</div>' +
      (e && e.my ? '<div class="jr-my">✘ мой ответ: ' + esc(plain(e.my)) + '</div>' : '') +
      (e ? '<div class="jr-m">' + (e.bad ? '<b class="red">ошибок: ' + e.bad + '</b>' + (e.ok ? ' · потом верно: ' + e.ok : '') : 'верно: ' + e.ok) + ' · попадался: ' + e.n + (h.length ? ' · помощь: ' + h.join(', ') : '') + (e.tr ? ' · с переводом' : '') + '</div>' : '') + '</div>';
  }
  function journal(s0) {
    var s = s0 || sid() || 'cpp';
    P().load(s).then(function (d) {
      var X = lists(s, d), W = getJ(WKEY, []).filter(function (o) { return o.s === s; }), cpp = s === 'cpp';
      var tabs = [['bad', '🔴 Ошибки', X.bad.length], ['help', '🟡 С помощью', X.help.length]].concat(cpp ? [['tr', '🌐 С переводом', X.tr.length]] : []).concat([['self', '🟢 Сам', X.self.length], ['words', '📖 Слова', W.length], ['unseen', '⚪ Не попадались', X.unseen.length]]);
      var subs = Object.keys(SN).map(function (k) { return '<option value="' + k + '"' + (k === s ? ' selected' : '') + '>' + SN[k] + '</option>'; }).join('');
      var m = P().modal('📒 Журнал подготовки', '<div class="jr"><select class="jr-s">' + subs + '</select><p class="jr-top">Попадалось <b>' + X.seen + '</b> из <b>' + X.pool + '</b> вопросов экзамена · ещё не видел: <b>' + X.unseen.length + '</b></p>' +
        '<div class="jr-t">' + tabs.map(function (t, i) { return '<button type="button" data-k="' + t[0] + '"' + (i ? '' : ' class="on"') + '>' + t[1] + ' <b>' + t[2] + '</b></button>'; }).join('') + '</div><div class="jr-l"></div></div>',
        '<button class="btn btn-success" data-dl>⬇ Скачать для ИИ</button><button class="btn btn-outline" data-cp>⧉ Скопировать</button><button class="btn btn-outline" data-clr style="margin-left:auto">Очистить</button>', 1);
      var box = m.querySelector('.jr-l');
      function tab(k) {
        m.querySelectorAll('.jr-t button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-k') === k); });
        if (k === 'words') { box.innerHTML = W.length ? '<table class="tbl tbl-b jr-w"><tbody>' + W.map(function (o) { return '<tr><td><b>' + esc(o.w) + '</b></td><td>' + esc(o.tr) + '</td></tr>'; }).join('') + '</tbody></table>' : '<p class="muted">Пока пусто. Включи помощника, в C++ задержи курсор на английском слове 2 секунды — слово попадёт сюда.</p>'; return; }
        if (k === 'unseen') { box.innerHTML = '<div class="jr-big">' + X.unseen.length + '</div><p class="muted" style="text-align:center">вопросов ещё ни разу не попадались на экзамене</p>' + (X.unseen.length ? '<div style="text-align:center"><button class="btn btn-info" data-us>Показать эти вопросы</button></div>' : ''); var u = box.querySelector('[data-us]'); if (u) u.onclick = function () { box.innerHTML = X.unseen.map(function (id) { return qItem(s, X.byId[id]); }).join(''); }; return; }
        var ids = X[k], cls = k === 'bad' ? 'bad' : '';
        box.innerHTML = ids.length ? ids.map(function (id) { return qItem(s, X.byId[id], X.L[id], cls || (X.L[id].bad ? 'bad' : '')); }).join('') : '<p class="muted">Пока пусто.</p>';
      }
      tab('bad');
      m.querySelector('.jr-t').onclick = function (e) { var b = e.target.closest('[data-k]'); if (b) tab(b.getAttribute('data-k')); };
      m.querySelector('.jr-s').onchange = function () { m.remove(); journal(this.value); };
      m.querySelector('[data-dl]').onclick = function () { var a = document.createElement('a'), t = text(s, d, X, W); a.href = URL.createObjectURL(new Blob([t], { type: 'text/markdown;charset=utf-8' })); a.download = 'журнал-' + s + '-' + new Date().toISOString().slice(0, 10) + '.md'; document.body.appendChild(a); a.click(); a.remove(); };
      m.querySelector('[data-cp]').onclick = function () { var t = text(s, d, X, W), b = this; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = '✔ Скопировано'; }, function () { window.prompt('Скопируй:', t); }); };
      m.querySelector('[data-clr]').onclick = function () { if (!confirm('Очистить журнал по предмету «' + SN[s] + '»? Ошибки, отметки и слова этого предмета удалятся.')) return; var L = getJ(KEY, {}); delete L[s]; setJ(KEY, L); setJ(WKEY, getJ(WKEY, []).filter(function (o) { return o.s !== s; })); m.remove(); journal(s); };
    });
  }
  function text(s, d, X, W) {
    var cpp = s === 'cpp', L = X.L, out = [];
    out.push('# Мой журнал подготовки к экзамену: ' + SN[s], '', 'Это выгрузка из тренажёра экзамена (сайт «Учёба»). Помоги мне подготовиться: объясни просто мои ошибки, дай способ запомнить, проверь меня похожими вопросами. Отвечай по-русски.', '',
      'Попадалось ' + X.seen + ' из ' + X.pool + ' вопросов, ещё не видел: ' + X.unseen.length + '.', '');
    function block(title, ids, note) {
      out.push('## ' + title + ' (' + ids.length + ')'); if (note) out.push(note); out.push('');
      ids.forEach(function (id, i) {
        var q = X.byId[id], e = L[id], h = e ? Object.keys(e.h || {}).map(function (k) { return TOOL[k]; }).filter(Boolean) : [];
        out.push((i + 1) + '. ' + plain(q.q).replace(/\n+/g, ' ') + (cpp && q.tr ? ' (' + q.tr + ')' : ''));
        out.push('   - Правильно: ' + plain(q.v[0][0]) + (cpp && q.v[0][1] && q.v[0][1] !== q.v[0][0] ? ' (' + q.v[0][1] + ')' : ''));
        if (e && e.my) out.push('   - Мой неверный ответ: ' + plain(e.my));
        if (e) out.push('   - Ошибок: ' + e.bad + ', верно: ' + e.ok + (h.length ? ', помощь: ' + h.join(', ') : '') + (e.tr ? ', с переводом' : ''));
      });
      out.push('');
    }
    block('Ошибки', X.bad, 'Здесь все вопросы, где я хоть раз ответил неверно (даже если потом исправил).');
    block('Ответил с помощью (Google, ИИ, лекция, практика, объяснение)', X.help);
    if (cpp) block('Ответил с переводом', X.tr);
    block('Ответил сам, верно', X.self);
    if (W.length) { out.push('## Слова, которые смотрел лупой (' + W.length + ')', ''); W.forEach(function (o) { out.push('- ' + o.w + ' — ' + o.tr); }); out.push(''); }
    out.push('## Ещё не попадались: ' + X.unseen.length + ' вопросов', '');
    X.unseen.forEach(function (id, i) { var q = X.byId[id]; out.push((i + 1) + '. ' + plain(q.q).replace(/\n+/g, ' ') + ' — правильно: ' + plain(q.v[0][0])); });
    return out.join('\n');
  }

  window.PTH = {
    btn: function () { return '<button id="pthT" type="button" class="pth-t' + (ON ? ' on' : '') + '" title="Совёнок реагирует на ответы и подсказывает">🦉 Помощник: ' + (ON ? 'вкл' : 'выкл') + '</button>'; },
    btnJ: function () { return '<button class="btn btn-outline" data-jr type="button">📒 Журнал подготовки: ошибки, слова, не попадавшиеся вопросы</button>'; },
    draw: function (x) { var t = T(); if (t) (x ? [x] : t.it).forEach(function (y) { y.vw = 1; }); mount(); if (x) CUR = x; if (el) showFor(CUR); if (ON && sid() === 'cpp') lp.load(); },
    ans: function (x) { CUR = x; if (ON && el) react(x); },
    fin: function (t) { clearTimeout(TM); clearInterval(CNT); t.it.forEach(function (x) { x.pend = 0; if (x.a == null && !x.vw) return; rec(x, x.v1 != null ? x.v1 : x.a == null ? null : x.a === 0); }); unmount(); lp.stop(); },
    ext: function () { return Date.now() - EXT < 4000; },
    journal: function () { journal(); }
  };
})();
