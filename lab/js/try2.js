/* 🧪 «Попробуй сам» — тренажёры архитектуры (v111): булевы функции и карты Карно, комбинационные схемы,
   триггеры D/JK/T, счётчики, цикл команды процессора, конвейер, иерархия памяти и стек, кэш (AMAT, адрес, LRU),
   SRAM/DRAM и DDR, адресация (сегмент:смещение, линии адреса, страницы), шины, прерывания, расстояние Хэмминга.
   Числа и выражения берутся из самого вопроса. Подключается в try.js через window.TRY_EXTRA. */
(function () {
  'use strict';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var bin = function (n, w) { var s = (n >>> 0).toString(2); while (s.length < w) s = '0' + s; return w ? s.slice(-w) : s; };
  var num = function (s) { return s == null ? null : +String(s).replace(',', '.'); };
  var TOOLS2 = {};
  var $ = function (b, s) { return b.querySelector(s); }, $$ = function (b, s) { return [].slice.call(b.querySelectorAll(s)); };
  var fmt = function (x) { return Math.round(x * 1000) / 1000; };

  /* ---------- общий вид: схема «как в EWB» на белом листе ---------- */
  (function css() {
    if (document.getElementById('t2css')) return; var st = document.createElement('style'); st.id = 't2css';
    st.textContent = '.t2-svg{width:100%;max-width:620px;background:#fff;border:1px solid #9a9a9a;border-radius:4px;display:block;margin:6px auto}' +
      '.t2-svg text{font-family:Arial,sans-serif}.t2-svg [data-sw],.t2-svg [data-pin]{cursor:pointer}' +
      '.t2-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:6px;margin:6px 0}' +
      '.t2-cell{border:1px solid var(--line2,#555);border-radius:8px;padding:6px 8px;background:var(--card,#222)}' +
      '.t2-cell b{display:block;font-size:12px;color:var(--dim,#aaa);font-weight:600}.t2-cell span{font:700 18px Consolas,monospace}' +
      '.t2-cell.hot{border-color:#e5a23a;box-shadow:0 0 0 2px #e5a23a55}.t2-cell.new span{color:#3ad29a}' +
      '.t2-in{width:90px;padding:4px 6px;border-radius:6px;border:1px solid var(--line2,#555);background:var(--card,#222);color:var(--text,#eee);font:600 15px Consolas,monospace}' +
      '.t2-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:6px 0}.t2-row label{display:flex;gap:4px;align-items:center}' +
      '.t2-big{font:700 20px Consolas,monospace}.t2-ok{color:#3ad29a}.t2-bad{color:#ff7a6b}.t2-warn{color:#e5a23a}' +
      '.t2-km td{width:44px;height:36px;font:700 16px Consolas,monospace;cursor:pointer;position:relative}.t2-km th{font-size:12px}' +
      '.t2-mono{font-family:Consolas,monospace}.t2-step{padding:6px 10px;border-left:3px solid #e5a23a;margin:6px 0;background:#e5a23a14;border-radius:4px}';
    document.head.appendChild(st);
  })();
  var W = function (v) { return 'stroke="' + (v ? '#d0202a' : '#222') + '" stroke-width="' + (v ? 3 : 1.6) + '" fill="none"'; };
  var lamp = function (x, y, v, name) { return (name ? '<text x="' + (x - 6) + '" y="' + (y - 14) + '" font-size="13" fill="#1d4fd6">' + name + '</text>' : '') + '<circle cx="' + x + '" cy="' + y + '" r="9" fill="' + (v ? '#ff3030' : '#fff') + '" stroke="#222" stroke-width="1.6"' + (v ? ' style="filter:drop-shadow(0 0 5px #ff3030)"' : '') + '/>'; };
  /* ключ как в EWB: два контакта 1/0 и рычажок; щёлк — переключить */
  var sw = function (x, y, v, name, key) {
    return '<g data-sw="' + key + '"><rect x="' + (x - 4) + '" y="' + (y - 30) + '" width="48" height="46" fill="transparent"/><text x="' + (x + 6) + '" y="' + (y - 18) + '" font-size="13" fill="#1d4fd6">' + name + '</text>' +
      '<text x="' + (x - 2) + '" y="' + (y - 6) + '" font-size="10">1</text><circle cx="' + (x + 10) + '" cy="' + (y - 9) + '" r="2.6" fill="#fff" stroke="#222"/>' +
      '<text x="' + (x - 2) + '" y="' + (y + 13) + '" font-size="10">0</text><circle cx="' + (x + 10) + '" cy="' + (y + 9) + '" r="2.6" fill="#fff" stroke="#222"/>' +
      '<line x1="' + (x + 12) + '" y1="' + (v ? y - 9 : y + 9) + '" x2="' + (x + 36) + '" y2="' + y + '" stroke="#222" stroke-width="2.2"/><circle cx="' + (x + 36) + '" cy="' + y + '" r="2.6" fill="#222"/></g>';
  };
  var GATE = function (kind, x, y, h) {   /* вентиль: вход слева (x), выход справа (x+56), высота h */
    h = h || 36; var m = y + h / 2, s = '';
    if (kind === 'AND' || kind === 'NAND') s = '<path d="M' + x + ',' + y + ' H' + (x + 28) + ' A' + h / 2 + ',' + h / 2 + ' 0 0 1 ' + (x + 28) + ',' + (y + h) + ' H' + x + 'Z" fill="#fff" stroke="#222" stroke-width="1.6"/>';
    else s = (kind === 'XOR' ? '<path d="M' + (x - 6) + ',' + y + ' Q' + (x + 6) + ',' + m + ' ' + (x - 6) + ',' + (y + h) + '" stroke="#222" stroke-width="1.6" fill="none"/>' : '') + '<path d="M' + x + ',' + y + ' Q' + (x + 12) + ',' + m + ' ' + x + ',' + (y + h) + ' Q' + (x + 34) + ',' + (y + h) + ' ' + (x + 48) + ',' + m + ' Q' + (x + 34) + ',' + y + ' ' + x + ',' + y + 'Z" fill="#fff" stroke="#222" stroke-width="1.6"/>';
    if (kind === 'NAND' || kind === 'NOR') s += '<circle cx="' + (x + 51) + '" cy="' + m + '" r="4" fill="#fff" stroke="#222" stroke-width="1.6"/>';
    return s + '<text x="' + (x + 8) + '" y="' + (y - 4) + '" font-size="10" fill="#777">' + kind + '</text>';
  };
  /* микросхема-блок: пины слева/снизу щёлкаются, справа — лампочки; path — внутренний путь сигнала */
  var chip = function (o) {
    var L = o.L || [], R = o.R || [], B = o.B || [], n = Math.max(L.length, R.length, 2), H = 30 + n * 30, bx = 170, bw = 150, Hs = H + (B.length ? 70 : 20), s = '';
    s += '<svg viewBox="0 0 520 ' + Hs + '" class="t2-svg">';
    s += '<rect x="' + bx + '" y="16" width="' + bw + '" height="' + H + '" fill="#fff" stroke="#222" stroke-width="1.8"/><text x="' + (bx + bw / 2) + '" y="' + (16 + H / 2) + '" text-anchor="middle" font-size="15" font-weight="bold">' + esc(o.title) + '</text>';
    var ly = function (i, cnt) { return 16 + (H / (cnt + 1)) * (i + 1); };
    L.forEach(function (p, i) { var y = ly(i, L.length); s += '<g data-pin="' + p.key + '"><rect x="20" y="' + (y - 13) + '" width="64" height="26" rx="5" fill="' + (p.v ? '#ffe1e1' : '#f3f3f3') + '" stroke="' + (p.v ? '#d0202a' : '#888') + '"/><text x="52" y="' + (y + 5) + '" text-anchor="middle" font-size="14" font-weight="bold">' + esc(p.n) + '=' + p.v + '</text></g><path d="M84,' + y + ' H' + bx + '" ' + W(p.v) + '/>'; });
    R.forEach(function (p, i) { var y = ly(i, R.length); s += '<path d="M' + (bx + bw) + ',' + y + ' H430" ' + W(p.v) + '/>' + lamp(442, y, p.v) + '<text x="458" y="' + (y + 5) + '" font-size="13" fill="#1d4fd6">' + esc(p.n) + (p.v != null ? ' = ' + p.v : '') + '</text>'; });
    B.forEach(function (p, i) { var x = bx + (bw / (B.length + 1)) * (i + 1), y = 16 + H; s += '<path d="M' + x + ',' + y + ' V' + (y + 26) + '" ' + W(p.v) + '/><g data-pin="' + p.key + '"><rect x="' + (x - 30) + '" y="' + (y + 26) + '" width="60" height="24" rx="5" fill="' + (p.v ? '#ffe1e1' : '#f3f3f3') + '" stroke="' + (p.v ? '#d0202a' : '#888') + '"/><text x="' + x + '" y="' + (y + 43) + '" text-anchor="middle" font-size="13" font-weight="bold">' + esc(p.n) + '=' + p.v + '</text></g>'; });
    if (o.path) { var y1 = ly(o.path[0], L.length), y2 = ly(o.path[1], R.length); s += '<path d="M' + bx + ',' + y1 + ' C' + (bx + 70) + ',' + y1 + ' ' + (bx + 80) + ',' + y2 + ' ' + (bx + bw) + ',' + y2 + '" stroke="#e5a23a" stroke-width="3" fill="none" stroke-dasharray="6 4"/>'; }
    return s + '<text x="6" y="' + (Hs - 4) + '" font-size="10" fill="#777">щёлкай по входам · красный провод = 1</text></svg>';
  };
  /* временная диаграмма: строки 0/1 по тактам */
  var waves = function (rows, marks) {
    var n = Math.max.apply(null, rows.map(function (r) { return r.v.length; })), cw = Math.max(22, Math.min(46, 440 / Math.max(n, 1))), h = 26, s = '<svg viewBox="0 0 ' + (80 + Math.max(n, 12) * cw + 10) + ' ' + (rows.length * (h + 12) + 18) + '" class="t2-svg">';
    rows.forEach(function (r, k) {
      var y0 = 10 + k * (h + 12), p = '';
      s += '<text x="6" y="' + (y0 + h / 2 + 5) + '" font-size="13" fill="#1d4fd6">' + esc(r.n) + '</text>';
      r.v.forEach(function (v, i) { var x = 70 + i * cw, y = v ? y0 : y0 + h; if (r.clk) { p += 'M' + x + ',' + (y0 + h) + ' V' + y0 + ' H' + (x + cw / 2) + ' V' + (y0 + h) + ' H' + (x + cw); } else p += (i ? 'L' : 'M') + x + ',' + y + ' H' + (x + cw); });
      s += '<path d="' + p + '" stroke="' + (r.c || '#d0202a') + '" stroke-width="2" fill="none"/>';
      if (!r.clk) r.v.forEach(function (v, i) { s += '<text x="' + (70 + i * cw + cw / 2) + '" y="' + (y0 + h / 2 + 4) + '" text-anchor="middle" font-size="10" fill="#999">' + v + '</text>'; });
    });
    for (var i = 0; i <= n; i++) s += '<line x1="' + (70 + i * cw) + '" y1="4" x2="' + (70 + i * cw) + '" y2="' + (rows.length * (h + 12) + 8) + '" stroke="#ddd" stroke-dasharray="2 3"/>';
    if (marks) s += '<text x="70" y="' + (rows.length * (h + 12) + 16) + '" font-size="10" fill="#777">' + esc(marks) + '</text>';
    return s + '</svg>';
  };
  var tabs = function (box, list, i0, render) {   /* вкладки внутри одного инструмента */
    var cur = i0 || 0, host;
    box.innerHTML = '<div class="t2-row">' + list.map(function (n, i) { return '<button class="tr-chip' + (i === cur ? ' on' : '') + '" data-t2t="' + i + '">' + esc(n) + '</button>'; }).join('') + '</div><div data-t2h></div>';
    host = $(box, '[data-t2h]');
    $$(box, '[data-t2t]').forEach(function (b) { b.onclick = function () { cur = +b.getAttribute('data-t2t'); $$(box, '[data-t2t]').forEach(function (x) { x.classList.toggle('on', x === b); }); render(cur, host); }; });
    render(cur, host);
  };

  /* =============== 1. Булевы функции: выражение → таблица истинности, СДНФ/СКНФ, карта Карно, минимальная ДНФ =============== */
  var B = {};
  B.norm = function (s) {
    return String(s).replace(/([A-Dx])[̄̅]/g, '¬$1').replace(/Ā/g, '¬A').replace(/x([₁₂₃₄])/g, function (_, d) { return 'x' + ('₁₂₃₄'.indexOf(d) + 1); })
      .replace(/\bNOT\b/g, '¬').replace(/\bAND\b/g, '·').replace(/\bOR\b/g, '+').replace(/\bXOR\b/g, '⊕').replace(/[’`]/g, "'").replace(/[−]/g, '-');
  };
  B.parse = function (src) {
    var s = B.norm(src), T = [], i = 0;
    while (i < s.length) {
      var c = s[i];
      if (/\s/.test(c)) { i++; continue; }
      if (/[A-D]/.test(c)) { T.push({ v: c }); i++; continue; }
      if (c === 'x' && /\d/.test(s[i + 1])) { T.push({ v: 'x' + s[i + 1] }); i += 2; continue; }
      if (c === '0' || c === '1') { T.push({ k: +c }); i++; continue; }
      if ('¬!~'.indexOf(c) >= 0) { T.push({ o: 'not' }); i++; continue; }
      if (c === "'") { T.push({ o: 'post' }); i++; continue; }
      if ('·*∧&⋅'.indexOf(c) >= 0) { T.push({ o: 'and' }); i++; continue; }
      if ('+∨|'.indexOf(c) >= 0) { T.push({ o: 'or' }); i++; continue; }
      if (c === '⊕') { T.push({ o: 'xor' }); i++; continue; }
      if (c === '→' || (c === '-' && s[i + 1] === '>')) { T.push({ o: 'imp' }); i += c === '→' ? 1 : 2; continue; }
      if (c === '≡' || c === '↔') { T.push({ o: 'eq' }); i++; continue; }
      if (c === '(' || c === ')') { T.push({ p: c }); i++; continue; }
      throw new Error('символ «' + c + '»');
    }
    var p = 0, vars = {};
    var peek = function () { return T[p]; }, isO = function (o) { return T[p] && T[p].o === o; };
    var prim = function () {
      var t = T[p++]; if (!t) throw new Error('выражение оборвалось');
      if (t.v) { vars[t.v] = 1; return function (e) { return e[t.v]; }; }
      if (t.k != null) return function () { return t.k; };
      if (t.p === '(') { var f = eq(); if (!T[p] || T[p].p !== ')') throw new Error('нет «)»'); p++; return f; }
      throw new Error('лишний знак');
    };
    var un = function () { if (isO('not')) { p++; var f = un(); return function (e) { return 1 - f(e); }; } var g = prim(); while (isO('post')) { p++; g = (function (h) { return function (e) { return 1 - h(e); }; })(g); } return g; };
    var starts = function () { var t = peek(); return t && (t.v || t.k != null || t.o === 'not' || t.p === '('); };
    var and = function () { var l = un(); while (isO('and') || starts()) { if (isO('and')) p++; var r = un(); l = (function (a, b) { return function (e) { return a(e) & b(e); }; })(l, r); } return l; };
    var xor = function () { var l = and(); while (isO('xor')) { p++; var r = and(); l = (function (a, b) { return function (e) { return a(e) ^ b(e); }; })(l, r); } return l; };
    var or = function () { var l = xor(); while (isO('or')) { p++; var r = xor(); l = (function (a, b) { return function (e) { return a(e) | b(e); }; })(l, r); } return l; };
    var imp = function () { var l = or(); if (isO('imp')) { p++; var r = imp(); return function (e) { return (!l(e) || r(e)) ? 1 : 0; }; } return l; };
    var eq = function () { var l = imp(); while (isO('eq')) { p++; var r = imp(); l = (function (a, b) { return function (e) { return a(e) === b(e) ? 1 : 0; }; })(l, r); } return l; };
    var f = eq(); if (p < T.length) throw new Error('не разобрал конец');
    return { f: f, vars: Object.keys(vars).sort() };
  };
  /* Квайн — Мак-Класки для n ≤ 4: простые импликанты, потом покрытие (сначала обязательные) */
  B.min = function (n, ones, dc) {
    dc = dc || []; if (!ones.length) return []; var all = (1 << n) - 1;
    var cur = ones.concat(dc).map(function (x) { return { v: x, m: all }; }), primes = [];
    while (cur.length) {
      var next = [], used = cur.map(function () { return 0; }), seen = {};
      for (var i = 0; i < cur.length; i++) for (var j = i + 1; j < cur.length; j++) {
        var a = cur[i], b = cur[j]; if (a.m !== b.m) continue; var d = (a.v ^ b.v) & a.m;
        if (d && !(d & (d - 1))) { used[i] = used[j] = 1; var t = { v: a.v & ~d & all, m: a.m & ~d }, k = t.v + ':' + t.m; if (!seen[k]) { seen[k] = 1; next.push(t); } }
      }
      cur.forEach(function (t, i) { if (!used[i] && !primes.some(function (p) { return p.v === t.v && p.m === t.m; })) primes.push(t); });
      cur = next;
    }
    var cov = function (p, x) { return (x & p.m) === p.v; }, left = ones.slice(), pick = [];
    ones.forEach(function (x) { var c = primes.filter(function (p) { return cov(p, x); }); if (c.length === 1 && pick.indexOf(c[0]) < 0) pick.push(c[0]); });
    left = left.filter(function (x) { return !pick.some(function (p) { return cov(p, x); }); });
    while (left.length) { var best = null, bc = -1; primes.forEach(function (p) { var c = left.filter(function (x) { return cov(p, x); }).length, sz = n - bin(p.m).split('1').length + 1; if (c > bc || (c === bc && best && sz > (n - bin(best.m).split('1').length + 1))) { bc = c; best = p; } }); pick.push(best); left = left.filter(function (x) { return !cov(best, x); }); }
    return pick;
  };
  B.term = function (p, n, V) { var s = []; for (var i = 0; i < n; i++) { var bit = 1 << (n - 1 - i); if (p.m & bit) s.push((p.v & bit ? '' : '¬') + V[i]); } return s.join('·') || '1'; };
  var GRAY = { 1: [0, 1], 2: [0, 1, 3, 2] };
  var GCOL = ['#e5a23a', '#3a8fe5', '#2bb673', '#c25be0', '#e55a5a', '#18b0b0', '#888'];
  TOOLS2.bool = function (box, o) {
    var expr = o.expr || '', n = o.n || 3, ones = o.ones || null, given = o.given || null, V = o.vars || ['A', 'B', 'C', 'D'].slice(0, n), err = '';
    var calc = function () {
      err = '';
      if (expr) { try { var P = B.parse(expr); V = P.vars.length ? P.vars : ['A']; if (V.length > 4) throw new Error('больше 4 переменных'); n = V.length; ones = []; for (var x = 0; x < (1 << n); x++) { var e = {}; V.forEach(function (v, i) { e[v] = (x >> (n - 1 - i)) & 1; }); if (P.f(e)) ones.push(x); } } catch (e) { err = e.message; } }
    };
    var draw = function () {
      calc(); var N = 1 << n, set = {}; (ones || []).forEach(function (x) { set[x] = 1; });
      var g = given ? V.reduce(function (a, v, i) { return a | ((given[v] || 0) << (n - 1 - i)); }, 0) : -1;
      var mt = function (x) { return V.map(function (v, i) { return ((x >> (n - 1 - i)) & 1 ? '' : '¬') + v; }).join('·'); }, Mt = function (x) { return '(' + V.map(function (v, i) { return ((x >> (n - 1 - i)) & 1 ? '¬' : '') + v; }).join(' + ') + ')'; };
      var pick = B.min(n, ones || []), mins = pick.map(function (p) { return B.term(p, n, V); });
      var minStr = !(ones || []).length ? '0' : ones.length === N ? '1' : mins.join(' + ');
      /* таблица */
      var tb = '<table class="tr-tab t2-mono"><tr><th>№</th>' + V.map(function (v) { return '<th>' + v + '</th>'; }).join('') + '<th>F</th><th>минтерм (F=1)</th><th>макстерм (F=0)</th></tr>';
      for (var x = 0; x < N; x++) tb += '<tr class="' + (x === g ? 'on' : '') + '"><td>' + x + '</td>' + V.map(function (v, i) { return '<td>' + ((x >> (n - 1 - i)) & 1) + '</td>'; }).join('') + '<td><b class="' + (set[x] ? 't2-ok' : '') + '">' + (set[x] ? 1 : 0) + '</b></td><td>' + (set[x] ? 'm' + x + ' = ' + mt(x) : '') + '</td><td>' + (set[x] ? '' : 'M' + x + ' = ' + Mt(x)) + '</td></tr>';
      tb += '</table>';
      /* карта Карно */
      var km = '';
      if (n >= 2) {
        var rb = n >> 1, cb = n - rb, RG = GRAY[rb], CG = GRAY[cb], rv = V.slice(0, rb).join(''), cv = V.slice(rb).join('');
        km = '<table class="tr-tab t2-km"><tr><th>' + rv + ' \\ ' + cv + '</th>' + CG.map(function (c) { return '<th>' + bin(c, cb) + '</th>'; }).join('') + '</tr>';
        RG.forEach(function (r) {
          km += '<tr><th>' + bin(r, rb) + '</th>';
          CG.forEach(function (c) {
            var x = (r << cb) | c, gs = pick.map(function (p, i) { return (x & p.m) === p.v ? i : -1; }).filter(function (i) { return i >= 0; });
            km += '<td data-km="' + x + '" style="' + (gs.length ? 'background:linear-gradient(135deg,' + gs.map(function (i, k) { return GCOL[i % 7] + '55 ' + (k * 100 / gs.length) + '%,' + GCOL[i % 7] + '55 ' + ((k + 1) * 100 / gs.length) + '%'; }).join(',') + ');' : '') + (x === g ? 'outline:2px solid #e5a23a;' : '') + '">' + (set[x] ? 1 : 0) + '<sub style="position:absolute;right:3px;bottom:1px;font-size:9px;opacity:.5">' + x + '</sub></td>';
          });
          km += '</tr>';
        });
        km += '</table><p class="tr-mini">Строки и столбцы идут кодом Грея (00, 01, 11, 10): соседние клетки отличаются одной переменной, крайние тоже соседи. Цветом — группы 1, 2, 4, 8 клеток. Щёлкни клетку — поменяешь 0/1.</p>';
      }
      var gtxt = given ? '<p class="t2-step">При ' + V.map(function (v) { return v + ' = ' + (given[v] || 0); }).join(', ') + ' (строка №' + g + ') F = <b>' + (set[g] ? 1 : 0) + '</b>.</p>' : '';
      box.innerHTML = '<div class="t2-row"><label>F = <input class="t2-in" style="width:300px" data-ex value="' + esc(expr) + '" placeholder="напр. A·B + ¬C"></label></div>' +
        (err ? '<p class="t2-bad">Не понял выражение: ' + esc(err) + '. Пиши A·B + ¬C, A\'B, (A + B)·C, A ⊕ B.</p>' : '') + gtxt +
        '<p>Единиц в таблице: <b>' + (ones || []).length + '</b> из ' + N + ' → в СДНФ ' + (ones || []).length + ' минтермов, в СКНФ ' + (N - (ones || []).length) + ' макстермов.</p>' +
        '<p class="t2-step">Минимальная ДНФ: <b class="t2-mono">F = ' + esc(minStr) + '</b>' + (pick.length ? ' &nbsp; ' + pick.map(function (p, i) { return '<span style="background:' + GCOL[i % 7] + '55;padding:0 4px;border-radius:4px">' + esc(B.term(p, n, V)) + '</span>'; }).join(' ') : '') + '</p>' +
        km + '<details><summary>Таблица истинности, минтермы и макстермы</summary>' + tb + '</details>' +
        '<p class="tr-why">СДНФ — сумма минтермов строк, где F = 1 (переменная с 0 берётся с ¬). СКНФ — произведение макстермов строк, где F = 0 (наоборот: переменная с 1 берётся с ¬). Карта Карно склеивает соседние единицы: группа из 2<sup>k</sup> клеток убирает k переменных.</p>';
      $(box, '[data-ex]').onchange = function () { expr = this.value; draw(); };
      $$(box, '[data-km]').forEach(function (td) { td.onclick = function () { var x = +td.getAttribute('data-km'); calc(); expr = ''; var s2 = {}; ones.forEach(function (y) { s2[y] = 1; }); if (s2[x]) delete s2[x]; else s2[x] = 1; ones = Object.keys(s2).map(Number).sort(function (a, b) { return a - b; }); draw(); }; });
    };
    draw();
  };

  /* =============== 2. Комбинационные схемы =============== */
  TOOLS2.comb = function (box, o) {
    var L = ['Полусумматор', 'Полный сумматор', 'Мультиплексор', 'Демультиплексор', 'Дешифратор', 'Шифратор'], K = ['ha', 'fa', 'mux', 'demux', 'dec', 'enc'];
    var S = { a: o.a != null ? o.a : 1, b: o.b != null ? o.b : 1, ci: o.ci != null ? o.ci : 0, mn: o.mn || 4, d: o.d || [1, 0, 0, 1, 0, 1, 1, 0], sel: o.sel || 0, din: 1, dn: o.dn || 2, en: 1, ein: o.ein != null ? o.ein : 2 };
    tabs(box, L, Math.max(0, K.indexOf(o.k)), function (i, h) {
      var k = K[i];
      var draw = function () {
        var html = '';
        if (k === 'ha') {
          var s = S.a ^ S.b, c = S.a & S.b;
          html = '<svg viewBox="0 0 520 210" class="t2-svg">' + sw(14, 50, S.a, 'A', 'a') + sw(14, 150, S.b, 'B', 'b') +
            '<path d="M50,50 H150 V45 H226" ' + W(S.a) + '/><path d="M50,150 H170 V75 H226" ' + W(S.b) + '/><path d="M150,50 V135 H226" ' + W(S.a) + '/><path d="M170,150 V165 H226" ' + W(S.b) + '/><circle cx="150" cy="50" r="3"/><circle cx="170" cy="150" r="3"/>' +
            GATE('XOR', 226, 42, 36) + GATE('AND', 226, 132, 36) + '<path d="M274,60 H420" ' + W(s) + '/><path d="M272,150 H420" ' + W(c) + '/>' + lamp(432, 60, s, 'S (сумма)') + lamp(432, 150, c, 'C (перенос)') + '</svg>' +
            '<p class="t2-step">' + S.a + ' + ' + S.b + ' = <b>' + c + s + '</b>₂ → S = ' + s + ' (XOR: 1, когда входы разные), C = ' + c + ' (AND: 1, только когда оба 1).</p>' +
            '<table class="tr-tab"><tr><th>A</th><th>B</th><th>S = A⊕B</th><th>C = A·B</th></tr>' + [[0, 0], [0, 1], [1, 0], [1, 1]].map(function (r) { return '<tr class="' + (r[0] === S.a && r[1] === S.b ? 'on' : '') + '"><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + (r[0] ^ r[1]) + '</td><td>' + (r[0] & r[1]) + '</td></tr>'; }).join('') + '</table>' +
            '<p class="tr-why">Полусумматор — 2 входа, 2 выхода, внутри XOR и AND. Он не умеет принять перенос из младшего разряда — для этого нужен полный сумматор.</p>';
        } else if (k === 'fa') {
          var s1 = S.a ^ S.b, c1 = S.a & S.b, s2 = s1 ^ S.ci, c2 = s1 & S.ci, co = c1 | c2;
          html = '<svg viewBox="0 0 560 230" class="t2-svg">' + sw(10, 40, S.a, 'A', 'a') + sw(10, 110, S.b, 'B', 'b') + sw(10, 190, S.ci, 'Cin', 'ci') +
            '<rect x="120" y="22" width="90" height="110" fill="#fff" stroke="#222"/><text x="165" y="80" text-anchor="middle" font-size="13" font-weight="bold">ПС 1</text>' +
            '<rect x="270" y="82" width="90" height="120" fill="#fff" stroke="#222"/><text x="315" y="146" text-anchor="middle" font-size="13" font-weight="bold">ПС 2</text>' +
            '<path d="M46,40 H120" ' + W(S.a) + '/><path d="M46,110 H120" ' + W(S.b) + '/><path d="M46,190 H270" ' + W(S.ci) + '/>' +
            '<path d="M210,50 H240 V110 H270" ' + W(s1) + '/><text x="214" y="44" font-size="11">S1=' + s1 + '</text>' +
            '<path d="M210,115 H230 V70 H420 V95 H440" ' + W(c1) + '/><text x="214" y="128" font-size="11">C1=' + c1 + '</text>' +
            '<path d="M360,180 H400 V125 H440" ' + W(c2) + '/><text x="364" y="196" font-size="11">C2=' + c2 + '</text>' +
            GATE('OR', 440, 90, 40) + '<path d="M488,110 H520" ' + W(co) + '/>' + lamp(532, 110, co, 'Cout') +
            '<path d="M360,110 H500 V40 H520" ' + W(s2) + '/>' + lamp(532, 40, s2, 'S') + '</svg>' +
            '<p class="t2-step">' + S.a + ' + ' + S.b + ' + ' + S.ci + ' = ' + (S.a + S.b + S.ci) + ' = <b>' + co + s2 + '</b>₂ → S = ' + s2 + ', Cout = ' + co + '.</p>' +
            '<p class="tr-why">Полный сумматор = 2 полусумматора + ИЛИ. S = A ⊕ B ⊕ Cin (1, когда единиц нечётно), Cout = A·B + Cin·(A ⊕ B) (1, когда единиц хотя бы две). Для n-разрядного сложения ставят n полных сумматоров цепочкой: Cout младшего → Cin старшего.</p>';
        } else if (k === 'mux' || k === 'demux') {
          var m = S.mn, sb = Math.round(Math.log2(m)), sel = S.sel % m, selB = bin(sel, sb).split('').map(Number), y = S.d[sel] || 0;
          if (k === 'mux') html = chip({ title: 'MUX ' + m + ':1', L: S.d.slice(0, m).map(function (v, i) { return { n: 'D' + i, v: v, key: 'd' + i }; }), R: [{ n: 'Y', v: y }], B: selB.map(function (v, i) { return { n: 'S' + (sb - 1 - i), v: v, key: 's' + i }; }), path: [sel, 0] }) +
            '<p class="t2-step">Адрес S = ' + selB.join('') + '₂ = ' + sel + ' → на выход проходит <b>D' + sel + ' = ' + y + '</b>.</p><p class="tr-why">Мультиплексор — «переключатель»: из ' + m + ' входов выбирает один по адресу. Адресных входов log₂' + m + ' = ' + sb + '. MUX 4:1 можно собрать из трёх MUX 2:1. Формула MUX 2:1: Y = ¬S·D0 + S·D1.</p>';
          else html = chip({ title: 'DEMUX 1:' + m, L: [{ n: 'D', v: S.din, key: 'din' }], R: Array.apply(null, Array(m)).map(function (_, i) { return { n: 'Y' + i, v: i === sel ? S.din : 0 }; }), B: selB.map(function (v, i) { return { n: 'S' + (sb - 1 - i), v: v, key: 's' + i }; }), path: [0, sel] }) +
            '<p class="t2-step">Адрес ' + selB.join('') + '₂ = ' + sel + ' → вход D уходит на <b>Y' + sel + '</b>, остальные выходы 0.</p><p class="tr-why">Демультиплексор — наоборот: один вход раздаёт на один из ' + m + ' выходов. Адресных входов тоже log₂' + m + ' = ' + sb + '.</p>';
          html = '<div class="t2-row">' + [2, 4, 8].map(function (v) { return '<button class="tr-chip' + (v === m ? ' on' : '') + '" data-mn="' + v + '">' + (k === 'mux' ? v + ':1' : '1:' + v) + '</button>'; }).join('') + '</div>' + html;
        } else if (k === 'dec') {
          var dn = S.dn, a = S.sel % (1 << dn), ab = bin(a, dn).split('').map(Number);
          html = '<div class="t2-row">' + [2, 3].map(function (v) { return '<button class="tr-chip' + (v === dn ? ' on' : '') + '" data-dn="' + v + '">' + v + '→' + (1 << v) + '</button>'; }).join('') + '</div>' +
            chip({ title: 'DC ' + dn + '→' + (1 << dn), L: ab.map(function (v, i) { return { n: 'A' + (dn - 1 - i), v: v, key: 's' + i }; }).concat([{ n: 'E', v: S.en, key: 'en' }]), R: Array.apply(null, Array(1 << dn)).map(function (_, i) { return { n: 'Y' + i, v: S.en && i === a ? 1 : 0 }; }), path: S.en ? [0, a] : null }) +
            '<p class="t2-step">' + (S.en ? 'Код ' + ab.join('') + '₂ = ' + a + ' → горит только <b>Y' + a + '</b> = ' + V3(ab) + '.' : 'E = 0 — дешифратор выключен: все выходы 0.') + '</p>' +
            '<p class="tr-why">Дешифратор: n входов → 2ⁿ выходов, активен ровно один (унитарный код). Каждый выход — элемент И от входов (с НЕ там, где 0): для ' + dn + '→' + (1 << dn) + ' нужно ' + (1 << dn) + ' И и ' + dn + ' НЕ. В компьютере выбирает ячейку памяти или устройство по адресу.</p>';
        } else {
          var cnt = o.e4 ? 4 : 8, nb = o.e4 ? 2 : 3, D = Array.apply(null, Array(cnt)).map(function () { return 0; }), en = S.ein % cnt; D[en] = 1;
          html = '<div class="t2-row"><button class="tr-chip' + (cnt === 4 ? ' on' : '') + '" data-e4="1">4→2</button><button class="tr-chip' + (cnt === 8 ? ' on' : '') + '" data-e4="0">8→3</button></div>' + chip({ title: 'CD ' + cnt + '→' + nb, L: D.map(function (v, i) { return { n: 'D' + i, v: v, key: 'e' + i }; }), R: bin(en, nb).split('').map(function (v, i) { return { n: 'Q' + (nb - 1 - i), v: +v }; }) }) +
            '<p class="t2-step">Активен вход D' + en + ' → на выходе его номер: <b>' + bin(en, nb) + '</b>₂ (' + en + ').</p>' +
            '<p class="tr-why">Шифратор — обратное дешифратору: из унитарного кода (одна 1) делает двоичный номер. Каждый выход — ИЛИ от входов, у номеров которых в этом разряде 1 (8→3: 3 элемента ИЛИ, 4→2: 2). Если активны сразу несколько входов, простой шифратор ошибётся — поэтому делают приоритетный шифратор (побеждает старший вход).</p>';
          void cnt;
        }
        h.innerHTML = html;
        $$(h, '[data-sw]').forEach(function (g) { g.onclick = function () { var k2 = g.getAttribute('data-sw'); S[k2] = 1 - S[k2]; draw(); }; });
        $$(h, '[data-pin]').forEach(function (g) { g.onclick = function () { var p = g.getAttribute('data-pin'), sb2 = k === 'dec' ? S.dn : Math.round(Math.log2(S.mn));
          if (/^d\d/.test(p)) S.d[+p.slice(1)] ^= 1; else if (p === 'din') S.din ^= 1; else if (p === 'en') S.en ^= 1; else if (/^e\d/.test(p)) S.ein = +p.slice(1);
          else if (/^s\d/.test(p)) S.sel ^= 1 << (sb2 - 1 - +p.slice(1)); draw(); }; });
        $$(h, '[data-mn]').forEach(function (b) { b.onclick = function () { S.mn = +b.getAttribute('data-mn'); S.sel = 0; draw(); }; });
        $$(h, '[data-dn]').forEach(function (b) { b.onclick = function () { S.dn = +b.getAttribute('data-dn'); S.sel = 0; draw(); }; });
        $$(h, '[data-e4]').forEach(function (b) { b.onclick = function () { o.e4 = +b.getAttribute('data-e4'); draw(); }; });
      };
      draw();
    });
    function V3(ab) { return ab.map(function (v, i) { return (v ? '' : '¬') + 'A' + (ab.length - 1 - i); }).join('·'); }
  };

  /* =============== 3. Триггеры D / JK / T с временной диаграммой =============== */
  TOOLS2.ff = function (box, o) {
    var T = o.type || 'D', Q = o.q0 || 0, inp = { D: 1, J: 1, K: 0, T: 1 }, H = [], plan = o.seq || null, msg = '';
    var nextQ = function () { return T === 'D' ? inp.D : T === 'T' ? Q ^ inp.T : (inp.J && inp.K ? 1 - Q : inp.J ? 1 : inp.K ? 0 : Q); };
    var why = function () { return T === 'D' ? 'D = ' + inp.D + ' → Q становится ' + inp.D + ' (D-триггер просто запоминает вход по фронту — «задержка» на такт).' : T === 'T' ? (inp.T ? 'T = 1 → Q переворачивается.' : 'T = 0 → Q хранится.') : inp.J && inp.K ? 'J = K = 1 → переключение (Q меняется на противоположное).' : inp.J ? 'J = 1, K = 0 → установка: Q = 1.' : inp.K ? 'J = 0, K = 1 → сброс: Q = 0.' : 'J = K = 0 → хранение.'; };
    var tick = function () { var q2 = nextQ(); H.push({ i: JSON.parse(JSON.stringify(inp)), q: Q, q2: q2 }); msg = 'Такт ' + H.length + ': ' + why(); Q = q2; draw(); };
    var draw = function () {
      var ins = T === 'D' ? ['D'] : T === 'T' ? ['T'] : ['J', 'K'];
      var rows = [{ n: 'C', clk: 1, v: H.map(function () { return 1; }).concat([1]) }].concat(ins.map(function (k) { return { n: k, v: H.map(function (h) { return h.i[k]; }).concat([inp[k]]), c: '#1d4fd6' }; })).concat([{ n: 'Q', v: H.map(function (h) { return h.q; }).concat([Q]) }]);
      var eqs = { D: 'Q⁺ = D', JK: 'Q⁺ = J·¬Q + ¬K·Q', T: 'Q⁺ = T ⊕ Q' };
      box.innerHTML = '<div class="t2-row">' + ['D', 'JK', 'T'].map(function (k) { return '<button class="tr-chip' + (k === T ? ' on' : '') + '" data-ty="' + k + '">' + k + '-триггер</button>'; }).join('') + '</div>' +
        chip({ title: T + '-триггер', L: ins.map(function (k) { return { n: k, v: inp[k], key: k }; }).concat([{ n: 'C ↑', v: 0, key: 'clk' }]), R: [{ n: 'Q', v: Q }, { n: 'Q′', v: 1 - Q }] }) +
        '<div class="t2-row"><button class="tr-chip on" data-tk>↑ Такт (фронт)</button><button class="tr-chip" data-rs>Сначала: Q = 0</button><button class="tr-chip" data-rs1>Q = 1</button>' + (plan ? '<button class="tr-chip" data-plan>▶ Прогнать такты из вопроса</button>' : '') + '</div>' +
        (msg ? '<p class="t2-step">' + msg + '</p>' : '') + waves(rows, 'каждый столбец — один такт; Q меняется только по фронту C') +
        '<p>Уравнение: <b class="t2-mono">' + eqs[T] + '</b></p>' +
        '<p class="tr-why">' + (T === 'D' ? 'D-триггер — «триггер задержки»: что было на D в момент фронта, то и окажется на Q. Из D-триггеров делают регистры и ячейки SRAM. Если соединить Q′ с D — получится делитель частоты на 2 (T-триггер).' : T === 'T' ? 'T-триггер при T = 1 на каждом такте переключается: 0 → 1 → 0… Полный период Q — два такта, поэтому он делит частоту на 2. Из JK получается, если J = K = 1 (или J = K = T).' : 'JK — как RS, но без запрета: J = K = 1 переключает. Из JK получают D (K = ¬J) и T (J = K). Его ставят в счётчики.') + '</p>';
      $$(box, '[data-ty]').forEach(function (b) { b.onclick = function () { T = b.getAttribute('data-ty'); H = []; msg = ''; plan = T === (o.type || 'D') ? o.seq : null; draw(); }; });
      $$(box, '[data-pin]').forEach(function (g) { g.onclick = function () { var p = g.getAttribute('data-pin'); if (p === 'clk') return tick(); inp[p] ^= 1; draw(); }; });
      $(box, '[data-tk]').onclick = tick; $(box, '[data-rs]').onclick = function () { Q = 0; H = []; msg = ''; draw(); }; $(box, '[data-rs1]').onclick = function () { Q = 1; H = []; msg = ''; draw(); };
      var pb = $(box, '[data-plan]'); if (pb) pb.onclick = function () {
        Q = o.q0 || 0; H = []; var k = 0, run = function () { if (k >= plan.length) { msg = 'После ' + plan.length + ' тактов <b>Q = ' + Q + '</b>.'; draw(); return; } var st = plan[k++]; Object.keys(st).forEach(function (x) { inp[x] = st[x]; }); tick(); setTimeout(run, 420); }; run();
      };
    };
    draw();
  };

  /* =============== 4. Счётчики =============== */
  TOOLS2.cnt = function (box, o) {
    var M = o.mod || 8, nb = Math.max(1, Math.ceil(Math.log2(M))), down = !!o.down, v = down ? M - 1 : 0, H = [], timer = null, msg = '';
    var stop = function () { if (timer) clearInterval(timer); timer = null; };
    var tick = function () { var nv = down ? (v === 0 ? M - 1 : v - 1) : (v + 1) % M; msg = down ? (v === 0 ? '0 − 1 → прокрутка на ' + (M - 1) : '') : (v + 1 === M ? 'Дошли до ' + M + ' = ' + bin(M, nb) + ' → сброс в 0' + (M < (1 << nb) ? ' (элемент И-НЕ ловит этот код)' : '') : ''); H.push(v); if (H.length > 24) H.shift(); v = nv; draw(); };
    var draw = function () {
      var bits = bin(v, nb).split('').map(Number).reverse(), rst = M < (1 << nb) ? bin(M, nb).split('').map(Number).reverse().map(function (b, i) { return b ? 'Q' + i : null; }).filter(Boolean) : [];
      var rows = [{ n: 'C', clk: 1, v: H.map(function () { return 1; }).concat([1]) }];
      for (var i = 0; i < nb; i++) rows.push({ n: 'Q' + i, v: H.concat([v]).map(function (x) { return (x >> i) & 1; }), c: i % 2 ? '#1d4fd6' : '#d0202a' });
      box.innerHTML = '<div class="t2-row"><label>MOD <input class="t2-in" style="width:60px" data-m type="number" min="2" max="64" value="' + M + '"></label><label><input type="checkbox" data-dn' + (down ? ' checked' : '') + '> вычитающий</label><button class="tr-chip on" data-tk>↑ Такт</button><button class="tr-chip" data-au>' + (timer ? '⏸ Стоп' : '▶ Авто') + '</button><button class="tr-chip" data-z>Сброс</button></div>' +
        chip({ title: 'Счётчик MOD-' + M, L: [{ n: 'C ↑', v: 0, key: 'clk' }], R: bits.slice().reverse().map(function (b, i) { return { n: 'Q' + (nb - 1 - i), v: b }; }) }) +
        '<p class="t2-big">' + bin(v, nb) + '₂ = ' + v + '</p>' + (msg ? '<p class="t2-step">' + msg + '</p>' : '') + waves(rows, 'Q0 меняется каждый такт (f/2), Q1 — вдвое реже (f/4), Q2 — f/8 …') +
        '<p>Триггеров нужно <b>' + nb + '</b>: 2<sup>' + (nb - 1) + '</sup> = ' + (1 << (nb - 1)) + ' < ' + M + ' ≤ 2<sup>' + nb + '</sup> = ' + (1 << nb) + '. Значений: <b>' + M + '</b> (0 … ' + (M - 1) + ').' + (rst.length ? ' Сброс по коду ' + M + ' = ' + bin(M, nb) + '₂: на И-НЕ подают <b>' + rst.reverse().join(', ') + '</b>.' : '') + '</p>' +
        '<p class="tr-why">Асинхронный (ripple) счётчик: такт подаётся только на первый триггер, а каждый следующий тактуется выходом предыдущего — задержки складываются. Синхронный: такт на все триггеры сразу, а условия переключения (J = K = Q0, затем Q0·Q1 …) делают логикой — он быстрее. Счётчик — схема с памятью (последовательностная).</p>';
      $(box, '[data-tk]').onclick = tick; $(box, '[data-pin="clk"]').onclick = tick;
      $(box, '[data-au]').onclick = function () { if (timer) stop(); else timer = setInterval(function () { if (!box.isConnected) return stop(); tick(); }, 650); draw(); };
      $(box, '[data-z]').onclick = function () { stop(); v = down ? M - 1 : 0; H = []; msg = ''; draw(); };
      $(box, '[data-m]').onchange = function () { stop(); M = Math.max(2, Math.min(64, +this.value || 8)); nb = Math.ceil(Math.log2(M)); v = 0; H = []; draw(); };
      $(box, '[data-dn]').onchange = function () { down = this.checked; draw(); };
    };
    draw();
  };

  /* =============== 5. Процессор: цикл команды (выборка → декодирование → выполнение) =============== */
  TOOLS2.cpu = function (box, o) {
    var prog = o.prog || ['LOAD R1, [200]', 'LOAD R2, [201]', 'ADD R3, R1, R2', 'STORE [202], R3', 'JUMP 100'], memInit = o.mem || { 200: 7, 201: 5, 202: 0 };
    var S, ph, hot, msg, busA, busD;
    var reset = function () { S = { PC: 100, IR: '—', MAR: '—', MDR: '—', R1: 0, R2: 0, R3: 0, ALU: '—', M: {} }; prog.forEach(function (c, i) { S.M[100 + i] = c; }); Object.keys(memInit).forEach(function (k) { S.M[k] = memInit[k]; }); ph = 0; hot = {}; msg = 'Нажми «Шаг»: процессор начнёт с выборки команды по адресу из PC.'; busA = busD = ''; };
    var ops = function () {   /* микрошаги текущей команды */
      var ir = String(S.IR), p = ir.replace(/,/g, ' ').split(/\s+/).filter(Boolean), op = p[0], A = function (x) { return +String(x).replace(/[\[\]]/g, ''); };
      if (op === 'LOAD') return [['MAR', A(p[2]), 'Выполнение: адрес ' + A(p[2]) + ' из команды → MAR (шина адреса)'], ['MDR', S.M[A(p[2])] || 0, 'Память отдаёт ячейку ' + A(p[2]) + ' → MDR (шина данных)'], [p[1], '=MDR', p[1] + ' ← MDR. Готово: число из памяти лежит в регистре.']];
      if (op === 'STORE') return [['MAR', A(p[1]), 'Выполнение: адрес ' + A(p[1]) + ' → MAR'], ['MDR', S[p[2]], p[2] + ' → MDR'], ['M' + A(p[1]), '=MDR', 'MDR записывается в ячейку ' + A(p[1]) + ' (сигнал «запись» по шине управления).']];
      if (op === 'ADD' || op === 'SUB' || op === 'MUL') { var a = S[p[2]], b = S[p[3]], r = op === 'ADD' ? a + b : op === 'SUB' ? a - b : a * b; return [['ALU', a + (op === 'ADD' ? ' + ' : op === 'SUB' ? ' − ' : ' × ') + b + ' = ' + r, 'АЛУ считает: ' + p[2] + ' и ' + p[3] + ' → ' + r], [p[1], r, p[1] + ' ← результат АЛУ. С памятью RISC-команда ADD не работает — только с регистрами.']]; }
      if (op === 'MOV') return [[p[1], +p[2], p[1] + ' ← ' + p[2]]];
      if (op === 'JUMP' || op === 'JMP') return [['PC', A(p[1]), 'JUMP: в PC записывается ' + A(p[1]) + ' — следующая команда будет взята оттуда.']];
      return [['ALU', '?', 'Неизвестная команда']];
    };
    var queue = [];
    var step = function () {
      hot = {}; busA = busD = '';
      if (!queue.length) {
        queue = [['MAR', S.PC, 'Выборка (Fetch) 1: адрес из PC → MAR и на шину адреса', 'A'], ['MDR', S.M[S.PC] || 'HALT', 'Выборка 2: память отдаёт команду → MDR (шина данных)', 'D'], ['IR', '=MDR', 'Выборка 3: команда → IR (регистр команд). PC + 1 → PC: теперь он указывает на СЛЕДУЮЩУЮ команду.', 'PC+'], ['CU', '', 'Декодирование (Decode): устройство управления (УУ) расшифровывает «' + (S.M[S.PC] || 'HALT') + '» и решает, какие блоки включить.']];
      }
      var s = queue.shift(), k = s[0], v = s[1];
      if (v === '=MDR') v = S.MDR;
      if (k === 'CU') { queue = queue.concat(ops()); }
      else if (/^M\d+/.test(k)) { S.M[k.slice(1)] = v; hot['m' + k.slice(1)] = 1; busD = v; }
      else { S[k] = v; hot[k] = 1; }
      if (k === 'MAR') busA = v; if (k === 'MDR') busD = v;
      if (s[3] === 'PC+') { S.PC++; hot.PC = 1; }
      hot.CU = k === 'CU'; msg = s[2]; draw();
    };
    var cell = function (k, label) { return '<div class="t2-cell' + (hot[k] ? ' hot new' : '') + '"><b>' + label + '</b><span>' + esc(S[k]) + '</span></div>'; };
    var draw = function () {
      var cells = Object.keys(S.M).map(Number).sort(function (a, b) { return a - b; });
      box.innerHTML = '<div class="t2-row"><button class="tr-chip on" data-st>⏭ Шаг</button><button class="tr-chip" data-cmd>⏩ Вся команда</button><button class="tr-chip" data-rs>↺ Сначала</button></div>' +
        '<p class="t2-step">' + esc(msg) + '</p>' +
        '<div style="display:grid;grid-template-columns:1.4fr 1fr;gap:10px"><div><p><b>Процессор</b></p><div class="t2-grid">' + cell('PC', 'PC — счётчик команд') + cell('IR', 'IR — регистр команд') + cell('MAR', 'MAR — адрес памяти') + cell('MDR', 'MDR — данные памяти') + '</div>' +
        '<div class="t2-grid">' + cell('R1', 'R1') + cell('R2', 'R2') + cell('R3', 'R3') + '<div class="t2-cell' + (hot.ALU ? ' hot' : '') + '"><b>АЛУ</b><span style="font-size:14px">' + esc(S.ALU) + '</span></div><div class="t2-cell' + (hot.CU ? ' hot' : '') + '"><b>УУ (декодер)</b><span style="font-size:14px">' + (hot.CU ? 'расшифровка' : '…') + '</span></div></div>' +
        '<p class="t2-mono">шина адреса: <b>' + esc(busA === '' ? '—' : busA) + '</b> &nbsp; шина данных: <b>' + esc(busD === '' ? '—' : busD) + '</b></p></div>' +
        '<div><p><b>Память</b> (команды и данные вместе — фон Нейман)</p><table class="tr-tab t2-mono">' + cells.map(function (a) { return '<tr class="' + (a === S.PC ? 'on' : '') + '"' + (hot['m' + a] ? ' style="outline:2px solid #e5a23a"' : '') + '><td>' + a + '</td><td>' + esc(S.M[a]) + '</td></tr>'; }).join('') + '</table><p class="tr-mini">подсвечена ячейка, куда указывает PC</p></div></div>' +
        '<p class="tr-why">Цикл команды: <b>выборка</b> (PC → MAR → память → MDR → IR, PC + 1), <b>декодирование</b> (УУ понимает команду), <b>выполнение</b> (АЛУ считает или идёт обмен с памятью). PC всегда хранит адрес СЛЕДУЮЩЕЙ команды, IR — текущую. Команды и данные лежат в одной памяти и идут по одной шине — это «бутылочное горлышко» фон Неймана; у гарвардской архитектуры памяти раздельные.</p>';
      $(box, '[data-st]').onclick = step; $(box, '[data-rs]').onclick = function () { reset(); queue = []; draw(); };
      $(box, '[data-cmd]').onclick = function () { var n = 0; do { step(); n++; } while (queue.length && n < 12); };
    };
    reset(); draw();
  };

  /* =============== 6. Конвейер, RISC/CISC =============== */
  TOOLS2.pipe = function (box, o) {
    var n = o.n || 5, k = o.k || 5, on = true, ST = ['IF', 'ID', 'EX', 'MEM', 'WB'], STR = { IF: 'выборка', ID: 'декодирование', EX: 'выполнение', MEM: 'память', WB: 'запись результата' };
    var draw = function () {
      var T = on ? k + n - 1 : k * n, h = '<table class="tr-tab t2-mono" style="font-size:12px"><tr><th>команда \\ такт</th>';
      for (var t = 1; t <= T; t++) h += '<th>' + t + '</th>'; h += '</tr>';
      for (var i = 0; i < n; i++) { h += '<tr><td>И' + (i + 1) + '</td>'; for (t = 1; t <= T; t++) { var s = on ? t - 1 - i : t - 1 - i * k, nm = s >= 0 && s < k ? (ST[s] || 'S' + (s + 1)) : ''; h += '<td style="' + (nm ? 'background:' + GCOL[s % 7] + '44' : '') + '">' + nm + '</td>'; } h += '</tr>'; }
      box.innerHTML = '<div class="t2-row"><label>команд <input class="t2-in" style="width:56px" type="number" min="1" max="12" data-n value="' + n + '"></label><label>ступеней <input class="t2-in" style="width:56px" type="number" min="2" max="8" data-k value="' + k + '"></label><button class="tr-chip' + (on ? ' on' : '') + '" data-on>с конвейером</button><button class="tr-chip' + (!on ? ' on' : '') + '" data-off>без конвейера</button></div>' +
        h + '</table><p class="t2-step">' + (on ? 'С конвейером: k + n − 1 = ' + k + ' + ' + n + ' − 1 = <b>' + T + '</b> тактов' : 'Без конвейера: k · n = ' + k + ' · ' + n + ' = <b>' + T + '</b> тактов') + '. Ступени: ' + ST.slice(0, k).map(function (s) { return s + ' — ' + STR[s]; }).join(', ') + '.</p>' +
        '<table class="tr-tab"><tr><th></th><th>RISC</th><th>CISC</th></tr><tr><td>команды</td><td>мало, простые, одной длины</td><td>много, сложные, разной длины</td></tr><tr><td>память</td><td>только LOAD / STORE</td><td>многие команды работают с памятью</td></tr><tr><td>такт</td><td>≈ 1 команда за такт, легко на конвейер</td><td>сложная команда — много тактов</td></tr><tr><td>управление</td><td>аппаратное (жёсткая логика)</td><td>микропрограммное</td></tr><tr><td>примеры</td><td>ARM, MIPS, RISC-V</td><td>x86 (Intel, AMD)</td></tr></table>' +
        '<p class="tr-why">Конвейер — как сборочная линия: пока одна команда выполняется, следующая уже декодируется, а третья выбирается. Время одной команды не меньше, но команд за секунду — больше. Суперскалярный процессор имеет несколько конвейеров и запускает несколько команд за такт; VLIW — одна очень длинная команда с несколькими операциями, их параллельность заранее расставляет компилятор.</p>';
      $(box, '[data-n]').onchange = function () { n = Math.max(1, Math.min(12, +this.value || 5)); draw(); }; $(box, '[data-k]').onchange = function () { k = Math.max(2, Math.min(8, +this.value || 5)); draw(); };
      $(box, '[data-on]').onclick = function () { on = true; draw(); }; $(box, '[data-off]').onclick = function () { on = false; draw(); };
    };
    draw();
  };

  /* =============== 7. Иерархия памяти и стек =============== */
  TOOLS2.memh = function (box, o) {
    var LV = [['Регистры', '≈ 0,3 нс', 'сотни байт', 'внутри ядра, триггеры'], ['Кэш L1', '≈ 1 нс', '32–64 КБ', 'SRAM, у каждого ядра, делится на кэш команд и данных'], ['Кэш L2', '≈ 3–5 нс', '256 КБ – 2 МБ', 'SRAM'], ['Кэш L3', '≈ 10–20 нс', '8–64 МБ', 'SRAM, общий для всех ядер'], ['ОЗУ', '≈ 60–100 нс', '8–64 ГБ', 'DRAM, нужна регенерация'], ['SSD / диск', '≈ 0,1 мс / 5 мс', 'ТБ', 'хранит и без питания']];
    tabs(box, ['Иерархия памяти', 'Стек (LIFO)', 'Локальность'], o.tab || 0, function (i, h) {
      if (i === 0) {
        h.innerHTML = '<svg viewBox="0 0 520 300" class="t2-svg">' + LV.map(function (l, k) { var w = 120 + k * 66, x = 260 - w / 2, y = 10 + k * 46; return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="40" rx="6" fill="' + GCOL[k % 7] + '33" stroke="' + GCOL[k % 7] + '"/><text x="260" y="' + (y + 18) + '" text-anchor="middle" font-size="13" font-weight="bold">' + l[0] + '</text><text x="260" y="' + (y + 33) + '" text-anchor="middle" font-size="11" fill="#444">' + l[1] + ' · ' + l[2] + '</text>'; }).join('') +
          '<text x="8" y="20" font-size="11" fill="#d0202a">быстрее, дороже, меньше ↑</text><text x="8" y="290" font-size="11" fill="#1d4fd6">↓ медленнее, дешевле, больше</text></svg>' +
          '<table class="tr-tab"><tr><th>уровень</th><th>время</th><th>объём</th><th>из чего</th></tr>' + LV.map(function (l) { return '<tr><td>' + l[0] + '</td><td>' + l[1] + '</td><td>' + l[2] + '</td><td>' + l[3] + '</td></tr>'; }).join('') + '</table>' +
          '<p class="tr-why">Память иерархическая, потому что быстрая память дорогая и маленькая. Чаще нужные данные держат ближе к процессору (кэш), остальное — ниже. Работает благодаря локальности: программа обычно снова берёт то же самое или соседнее. Регистры быстрее всего — они прямо в процессоре, без обращения по шине.</p>';
      } else if (i === 1) {
        var stk = [5, 12], sp = 0x100, draw = function (m) {
          h.innerHTML = '<div class="t2-row"><input class="t2-in" data-v value="7"><button class="tr-chip on" data-pu>PUSH</button><button class="tr-chip" data-po>POP</button></div>' + (m ? '<p class="t2-step">' + m + '</p>' : '') +
            '<div style="display:flex;flex-direction:column-reverse;max-width:220px;margin:6px auto">' + stk.map(function (v, k) { return '<div class="t2-cell' + (k === stk.length - 1 ? ' hot' : '') + '" style="text-align:center"><span>' + esc(v) + '</span>' + (k === stk.length - 1 ? '<b>← вершина (SP)</b>' : '') + '</div>'; }).join('') + '</div>' +
            '<p class="tr-why">Стек — LIFO («последним пришёл — первым ушёл»), как стопка тарелок. PUSH кладёт сверху (SP уменьшается на размер), POP снимает верхнее. В стек процессор сохраняет адрес возврата при CALL и FLAGS, CS, IP при прерывании.</p>';
          $(h, '[data-pu]').onclick = function () { var v = $(h, '[data-v]').value; stk.push(v); sp -= 2; draw('PUSH ' + v + ': положили сверху, SP = ' + sp.toString(16).toUpperCase() + 'h'); };
          $(h, '[data-po]').onclick = function () { if (!stk.length) return draw('Стек пуст!'); var v = stk.pop(); sp += 2; draw('POP → ' + v + ': сняли ВЕРХНЕЕ (то, что положили последним), SP = ' + sp.toString(16).toUpperCase() + 'h'); };
        }; draw();
      } else {
        h.innerHTML = '<p><b>Временная</b> локальность: недавно использованное скоро понадобится снова (переменная цикла, счётчик i).</p><p><b>Пространственная</b> локальность: после ячейки x скоро понадобятся соседние x+1, x+2 (проход по массиву a[0], a[1], a[2]…). Поэтому кэш грузит сразу целую линию (64 байта).</p>' +
          '<svg viewBox="0 0 520 90" class="t2-svg">' + Array.apply(null, Array(16)).map(function (_, k) { return '<rect x="' + (10 + k * 31) + '" y="30" width="29" height="30" fill="' + (k >= 4 && k < 8 ? '#3a8fe544' : '#fff') + '" stroke="#222"/><text x="' + (24 + k * 31) + '" y="50" font-size="10" text-anchor="middle">a[' + k + ']</text>'; }).join('') + '<text x="134" y="22" font-size="11" fill="#1d4fd6">одна линия кэша — загружена целиком</text></svg>';
      }
    });
  };

  /* =============== 8. Кэш: AMAT, поля адреса, LRU =============== */
  TOOLS2.cache = function (box, o) {
    tabs(box, ['AMAT (среднее время)', 'Адрес: tag / index / offset', 'LRU в наборе', 'Прямое отображение', 'Массив и линии', 'Запись и MESI'], o.tab || 0, function (i, h) {
      if (i === 0) {
        var A = { ht: o.ht != null ? o.ht : 1, mr: o.mr != null ? o.mr : 5, mp: o.mp != null ? o.mp : 100, am: o.am != null ? o.am : null }, two = o.l2, u = o.unit || 'нс';
        var draw = function () {
          var res = '';
          if (two) { var a2 = two.t + two.mr / 100 * two.mp, am = A.ht + A.mr / 100 * a2; res = 'AMAT = T(L1) + m1 · (T(L2) + m2 · T(RAM)) = ' + A.ht + ' + ' + fmt(A.mr / 100) + ' · (' + two.t + ' + ' + fmt(two.mr / 100) + ' · ' + two.mp + ') = ' + A.ht + ' + ' + fmt(A.mr / 100) + ' · ' + fmt(a2) + ' = <b>' + fmt(am) + ' ' + u + '</b>'; }
          else if (A.am != null && o.solve === 'mr') res = 'Miss Rate = (AMAT − Hit) / Penalty = (' + A.am + ' − ' + A.ht + ') / ' + A.mp + ' = <b>' + fmt((A.am - A.ht) / A.mp * 100) + ' %</b>';
          else if (A.am != null && o.solve === 'mp') res = 'Penalty = (AMAT − Hit) / Miss Rate = (' + A.am + ' − ' + A.ht + ') / ' + fmt(A.mr / 100) + ' = <b>' + fmt((A.am - A.ht) / (A.mr / 100)) + ' ' + u + '</b>';
          else if (A.am != null && o.solve === 'ht') res = 'Hit = AMAT − Miss Rate · Penalty = ' + A.am + ' − ' + fmt(A.mr / 100) + ' · ' + A.mp + ' = <b>' + fmt(A.am - A.mr / 100 * A.mp) + ' ' + u + '</b>';
          else res = 'AMAT = ' + A.ht + ' + ' + fmt(A.mr / 100) + ' · ' + A.mp + ' = ' + A.ht + ' + ' + fmt(A.mr / 100 * A.mp) + ' = <b>' + fmt(A.ht + A.mr / 100 * A.mp) + ' ' + u + '</b>';
          h.innerHTML = '<div class="t2-row"><label>Hit time <input class="t2-in" data-k="ht" value="' + A.ht + '"></label><label>Miss rate, % <input class="t2-in" data-k="mr" value="' + fmt(A.mr) + '"></label><label>Miss penalty <input class="t2-in" data-k="mp" value="' + A.mp + '"></label></div>' +
            '<p class="t2-step t2-mono">' + res + '</p><p class="tr-mini">Доля промахов = 1 − доля попаданий. Пример: 950 попаданий из 1000 → hit rate 95 %, miss rate 5 % = 0,05.</p>' +
            '<p class="tr-why">AMAT = Hit Time + Miss Rate × Miss Penalty. Каждое обращение тратит время попадания, а ещё в доле случаев (промахи) приходится идти в медленную память. Если кэш попадает почти всегда, среднее близко ко времени кэша.</p>';
          $$(h, '[data-k]').forEach(function (e) { e.onchange = function () { A[e.getAttribute('data-k')] = num(e.value); A.am = null; o.solve = null; draw(); }; });
        }; draw();
      } else if (i === 1) {
        var C = { size: o.size || 32768, line: o.line || 64, ways: o.ways || 8, ab: o.ab || 16, addr: o.addr != null ? o.addr : 0x1234, sets: o.sets || null };
        var draw2 = function () {
          var sets = C.sets || C.size / (C.line * (C.ways || 1)), ob = Math.round(Math.log2(C.line)), ib = Math.round(Math.log2(sets)), tb = C.ab - ib - ob, a = C.addr >>> 0, B2 = bin(a, C.ab);
          var set = (a >>> ob) & (sets - 1), tag = a >>> (ob + ib), off = a & (C.line - 1);
          h.innerHTML = '<div class="t2-row"><label>Кэш, байт <input class="t2-in" data-c="size" value="' + C.size + '"></label><label>линия, Б <input class="t2-in" data-c="line" value="' + C.line + '"></label><label>ways <input class="t2-in" data-c="ways" value="' + C.ways + '"></label><label>адрес, бит <input class="t2-in" data-c="ab" value="' + C.ab + '"></label><label>адрес 0x <input class="t2-in" data-c="addr" value="' + a.toString(16).toUpperCase() + '"></label></div>' +
            '<p class="t2-step">Наборов = ' + C.size + ' / (' + C.line + ' · ' + C.ways + ') = <b>' + sets + '</b> · offset = log₂' + C.line + ' = <b>' + ob + '</b> бит · index = log₂' + sets + ' = <b>' + ib + '</b> бит · tag = ' + C.ab + ' − ' + ib + ' − ' + ob + ' = <b>' + tb + '</b> бит</p>' +
            '<p class="t2-big"><span style="background:#e5a23a44">' + B2.slice(0, tb) + '</span><span style="background:#3a8fe544">' + B2.slice(tb, tb + ib) + '</span><span style="background:#2bb67344">' + B2.slice(tb + ib) + '</span></p>' +
            '<p><span style="background:#e5a23a44">tag = ' + tag.toString(16).toUpperCase() + 'h</span> · <span style="background:#3a8fe544">набор (index) = <b>' + set + '</b></span> · <span style="background:#2bb67344">offset = ' + off + '</span></p>' +
            '<p class="tr-why">Offset — номер байта внутри линии, index — номер набора (куда класть), tag — остальные старшие биты: по ним проверяют, тот ли это блок. Адреса, у которых совпадают биты index (например 0x1234 и 0x2234 при 64 наборах), попадают в один набор и спорят за его строки. Direct-mapped = 1-way (одно место), полностью ассоциативный = один набор (index 0 бит).</p>';
          $$(h, '[data-c]').forEach(function (e) { e.onchange = function () { var k = e.getAttribute('data-c'); C[k] = k === 'addr' ? parseInt(e.value, 16) || 0 : +e.value; C.sets = null; draw2(); }; });
        }; draw2();
      } else if (i === 2) {
        var seq = o.seq || ['A', 'B', 'A', 'C', 'B'], w = o.w || 2;
        var draw3 = function () {
          var set = [], rows = '', hits = 0;
          seq.forEach(function (x, k) { var at = set.indexOf(x), ev = ''; if (at >= 0) { hits++; set.splice(at, 1); set.push(x); ev = '<b class="t2-ok">попадание</b>'; } else { if (set.length >= w) ev = '<b class="t2-bad">промах</b>, выкинули ' + set.shift() + ' (давно не трогали)'; else ev = '<b class="t2-bad">промах</b> (первичный)'; set.push(x); } rows += '<tr><td>' + (k + 1) + '</td><td>' + x + '</td><td>' + ev + '</td><td class="t2-mono">' + set.join(' ') + '</td></tr>'; });
          h.innerHTML = '<div class="t2-row"><label>обращения <input class="t2-in" style="width:220px" data-s value="' + seq.join(', ') + '"></label><label>строк в наборе <input class="t2-in" style="width:50px" data-w value="' + w + '"></label></div>' +
            '<table class="tr-tab"><tr><th>#</th><th>блок</th><th>что случилось</th><th>в наборе (слева — самый старый)</th></tr>' + rows + '</table><p class="t2-step">Попаданий: <b>' + hits + '</b> из ' + seq.length + '.</p>' +
            '<p class="tr-why">LRU (Least Recently Used) выкидывает строку, к которой дольше всего не обращались. Первичный промах — блок берут впервые; конфликтный — блоки спорят за один набор; промах ёмкости — кэш просто мал.</p>';
          $(h, '[data-s]').onchange = function () { seq = this.value.split(/[\s,]+/).filter(Boolean); draw3(); }; $(h, '[data-w]').onchange = function () { w = Math.max(1, +this.value || 2); draw3(); };
        }; draw3();
      } else if (i === 3) {
        var DL = o.dl || 4, DS = o.ds || 16, DA = o.da || [0, 64, 0, 64];
        var draw4 = function () {
          var lines = [], rows = '', hits = 0;
          DA.forEach(function (a, k) { var blk = Math.floor(a / DS), ix = blk % DL, hit = lines[ix] === blk; if (hit) hits++; rows += '<tr><td>' + (k + 1) + '</td><td>' + a + '</td><td>' + blk + '</td><td>' + blk + ' mod ' + DL + ' = <b>' + ix + '</b></td><td>' + (hit ? '<b class="t2-ok">попадание</b>' : '<b class="t2-bad">промах</b>' + (lines[ix] != null ? ' (вытеснили блок ' + lines[ix] + ')' : '')) + '</td></tr>'; lines[ix] = blk; });
          h.innerHTML = '<div class="t2-row"><label>строк <input class="t2-in" style="width:50px" data-l value="' + DL + '"></label><label>по <input class="t2-in" style="width:50px" data-z value="' + DS + '"> байт</label><label>адреса <input class="t2-in" style="width:220px" data-a value="' + DA.join(', ') + '"></label></div>' +
            '<table class="tr-tab"><tr><th>#</th><th>адрес</th><th>блок = адрес / ' + DS + '</th><th>строка = блок mod ' + DL + '</th><th>итог</th></tr>' + rows + '</table><p class="t2-step">Попаданий: <b>' + hits + '</b> из ' + DA.length + '.</p>' +
            '<p class="tr-why">В кэше прямого отображения у каждого блока ровно одно место: строка = номер блока mod число строк. Если два нужных блока попадают в одну строку, они выбивают друг друга (конфликтные промахи), даже когда другие строки пустые.</p>';
          $(h, '[data-l]').onchange = function () { DL = +this.value || 4; draw4(); }; $(h, '[data-z]').onchange = function () { DS = +this.value || 16; draw4(); }; $(h, '[data-a]').onchange = function () { DA = this.value.split(/[\s,]+/).filter(Boolean).map(Number); draw4(); };
        }; draw4();
      } else if (i === 4) {
        var AN = o.an || 4096, AE = o.ae || 4, AL = o.line || 64;
        var draw5 = function () {
          var per = AL / AE, miss = Math.ceil(AN / per), hr = (AN - miss) / AN * 100;
          h.innerHTML = '<div class="t2-row"><label>элементов <input class="t2-in" data-n value="' + AN + '"></label><label>по <input class="t2-in" style="width:50px" data-e value="' + AE + '"> байт</label><label>линия <input class="t2-in" style="width:50px" data-l value="' + AL + '"> байт</label></div>' +
            '<svg viewBox="0 0 520 70" class="t2-svg">' + Array.apply(null, Array(Math.min(per * 2, 32))).map(function (_, k) { var x = 10 + k * (500 / Math.min(per * 2, 32)); return '<rect x="' + x + '" y="20" width="' + (500 / Math.min(per * 2, 32) - 2) + '" height="30" fill="' + (k % per === 0 ? '#e55a5a55' : '#2bb67344') + '" stroke="#222"/>'; }).join('') + '<text x="10" y="14" font-size="11">красный — промах (первый элемент линии), зелёный — попадание</text></svg>' +
            '<p class="t2-step">В линию ' + AL + ' байт влезает ' + AL + ' / ' + AE + ' = <b>' + per + '</b> элементов. При проходе подряд промах только на первом элементе каждой линии: ' + AN + ' / ' + per + ' = <b>' + miss + '</b> промахов. Доля попаданий = (' + AN + ' − ' + miss + ') / ' + AN + ' = <b>' + fmt(hr) + ' %</b>.</p>' +
            '<p class="tr-why">Это пространственная локальность: кэш при промахе загружает всю линию, и следующие ' + (per - 1) + ' элементов уже лежат в кэше.</p>';
          $(h, '[data-n]').onchange = function () { AN = +this.value || 4096; draw5(); }; $(h, '[data-e]').onchange = function () { AE = +this.value || 4; draw5(); }; $(h, '[data-l]').onchange = function () { AL = +this.value || 64; draw5(); };
        }; draw5();
      } else {
        var S = { c1: 'S', c2: 'S', mem: 5, v1: 5, v2: 5 }, log = 'Оба ядра прочитали x = 5: копии в состоянии Shared (S), память тоже 5.';
        var draw6 = function () {
          var cell = function (n, st, v) { return '<div class="t2-cell' + (st === 'M' ? ' hot' : '') + '"><b>' + n + '</b><span>' + (st === 'I' ? '—' : v) + '</span><b>' + { M: 'Modified', E: 'Exclusive', S: 'Shared', I: 'Invalid' }[st] + ' (' + st + ')</b></div>'; };
          h.innerHTML = '<div class="t2-grid">' + cell('кэш ядра 1', S.c1, S.v1) + cell('кэш ядра 2', S.c2, S.v2) + '<div class="t2-cell"><b>память</b><span>' + S.mem + '</span><b>' + (S.c1 === 'M' ? 'устарела (write-back)' : 'актуальна') + '</b></div></div>' +
            '<div class="t2-row"><button class="tr-chip on" data-w1>Ядро 1 пишет x = 7</button><button class="tr-chip" data-r2>Ядро 2 читает x</button><button class="tr-chip" data-z>Сначала</button></div><p class="t2-step">' + log + '</p>' +
            '<p class="tr-why">Write-back: запись идёт только в кэш, строка помечается Dirty и попадёт в память при вытеснении. Write-through: каждая запись сразу и в кэш, и в память. Valid = в строке настоящие данные. MESI держит копии в разных ядрах согласованными: когда одно ядро пишет, копии у других становятся Invalid.</p>';
          $(h, '[data-w1]').onclick = function () { S.c1 = 'M'; S.v1 = 7; S.c2 = 'I'; log = 'Ядро 1 записало 7: его копия Modified (dirty), копия ядра 2 → Invalid, память пока старая (5).'; draw6(); };
          $(h, '[data-r2]').onclick = function () { if (S.c1 === 'M') { S.mem = S.v1; S.c1 = 'S'; S.c2 = 'S'; S.v2 = S.v1; log = 'Ядро 2 промахнулось (Invalid). Ядро 1 отдаёт свежее 7 и пишет его в память; обе копии снова Shared.'; } else log = 'Ядро 2 читает своё значение ' + S.v2 + ' — попадание.'; draw6(); };
          $(h, '[data-z]').onclick = function () { S = { c1: 'S', c2: 'S', mem: 5, v1: 5, v2: 5 }; log = 'Оба ядра прочитали x = 5: копии Shared.'; draw6(); };
        }; draw6();
      }
    });
  };

  /* =============== 9. ОЗУ: ячейки SRAM/DRAM, DDR и скорость модулей =============== */
  TOOLS2.ram = function (box, o) {
    tabs(box, ['Ячейки SRAM и DRAM', 'DDR: скорость модуля'], o.tab || 0, function (i, h) {
      if (i === 0) {
        var ch = 100, timer = null;
        var draw = function (m) {
          h.innerHTML = '<svg viewBox="0 0 560 220" class="t2-svg"><text x="10" y="18" font-size="13" font-weight="bold">SRAM: 6 транзисторов</text>' +
            '<rect x="30" y="40" width="200" height="140" fill="#fff" stroke="#999" stroke-dasharray="4 3"/>' + GATE('NOR', 80, 60, 30).replace('NOR', 'НЕ').replace(/<circle[^>]*\/>/, '') + '<circle cx="131" cy="75" r="4" fill="#fff" stroke="#222"/>' +
            '<path d="M80,130 Q100,145 80,160 Q120,160 128,145 Q120,130 80,130Z" fill="#fff" stroke="#222"/><circle cx="131" cy="145" r="4" fill="#fff" stroke="#222"/>' +
            '<path d="M135,75 H170 V145 H135" stroke="#d0202a" stroke-width="2.4" fill="none"/><path d="M80,145 H55 V75 H80" stroke="#222" stroke-width="1.8" fill="none"/>' +
            '<text x="60" y="200" font-size="11">два инвертора держат друг друга</text><text x="60" y="213" font-size="11">(как триггер) + 2 ключа доступа</text>' +
            '<text x="300" y="18" font-size="13" font-weight="bold">DRAM: 1 транзистор + 1 конденсатор</text>' +
            '<line x1="300" y1="60" x2="520" y2="60" stroke="#222" stroke-width="1.6"/><text x="470" y="54" font-size="10">строка (word line)</text><line x1="340" y1="40" x2="340" y2="200" stroke="#222" stroke-width="1.6"/><text x="300" y="214" font-size="10">столбец (bit line)</text>' +
            '<rect x="370" y="80" width="40" height="30" fill="#fff" stroke="#222"/><text x="374" y="100" font-size="10">ключ</text><line x1="390" y1="60" x2="390" y2="80" stroke="#222"/><line x1="340" y1="95" x2="370" y2="95" stroke="#222"/>' +
            '<line x1="410" y1="95" x2="450" y2="95" stroke="#222"/><line x1="450" y1="80" x2="450" y2="110" stroke="#222" stroke-width="3"/><line x1="460" y1="80" x2="460" y2="110" stroke="#222" stroke-width="3"/>' +
            '<rect x="490" y="80" width="26" height="60" fill="#fff" stroke="#222"/><rect x="491" y="' + (140 - ch * .58) + '" width="24" height="' + ch * .58 + '" fill="' + (ch > 50 ? '#3a8fe5' : '#e55a5a') + '"/><text x="482" y="156" font-size="10">заряд ' + Math.round(ch) + '%</text>' +
            '<text x="300" y="180" font-size="11">' + (ch > 50 ? 'читается как 1' : 'уже читается как 0 — бит потерян!') + '</text></svg>' +
            '<div class="t2-row"><button class="tr-chip on" data-go>▶ Ждать (заряд утекает)</button><button class="tr-chip" data-rf>⚡ Регенерация</button></div>' + (m ? '<p class="t2-step">' + m + '</p>' : '') +
            '<table class="tr-tab"><tr><th></th><th>SRAM</th><th>DRAM</th></tr><tr><td>бит хранится</td><td>в триггере (6T)</td><td>зарядом конденсатора (1T1C)</td></tr><tr><td>регенерация</td><td>не нужна</td><td>нужна (≈ каждые 64 мс)</td></tr><tr><td>скорость</td><td>очень быстрая</td><td>медленнее</td></tr><tr><td>плотность, цена</td><td>мало на кристалле, дорого</td><td>много, дёшево</td></tr><tr><td>где</td><td>кэш, регистры</td><td>оперативная память, видеопамять</td></tr></table>' +
            '<p class="tr-why">Конденсатор DRAM понемногу разряжается, а чтение его ещё и разряжает (разрушающее) — поэтому строки постоянно перечитывают и перезаписывают (регенерация), прочитанное усиливает усилитель считывания. SRAM держит бит, пока есть питание, но обе памяти без питания всё теряют.</p>';
          $(h, '[data-go]').onclick = function () { if (timer) return; timer = setInterval(function () { if (!h.isConnected) { clearInterval(timer); return; } ch = Math.max(0, ch - 6); draw(ch <= 50 ? 'Заряда меньше половины — без регенерации бит превратился в 0.' : 'Заряд утекает через утечки транзистора…'); if (ch <= 20) { clearInterval(timer); timer = null; } }, 300); };
          $(h, '[data-rf]').onclick = function () { if (timer) clearInterval(timer); timer = null; ch = 100; draw('Регенерация: строку прочитали и записали заново — конденсатор снова заряжен.'); };
        }; draw();
      } else {
        var D = { gen: o.gen != null ? o.gen : (o.mts ? '' : 4), mts: o.mts || 3200, ch: o.ch || 1 };
        var draw2 = function () {
          var MBs = D.mts * 8 * D.ch, mhz = D.mts / 2;
          h.innerHTML = '<div class="t2-row"><label>DDR<input class="t2-in" style="width:44px" data-d="gen" value="' + D.gen + '"></label><label>– <input class="t2-in" data-d="mts" value="' + D.mts + '"> MT/s</label><label>каналов <input class="t2-in" style="width:44px" data-d="ch" value="' + D.ch + '"></label></div>' +
            waves([{ n: 'такт', clk: 1, v: [1, 1, 1, 1] }, { n: 'SDR', v: [1, 0, 1, 0, 1, 0, 1, 0].map(function (x, k) { return k % 2 ? 0 : 1; }), c: '#888' }, { n: 'DDR', v: [1, 0, 1, 0, 1, 0, 1, 0], c: '#1d4fd6' }], 'SDR передаёт 1 раз за такт, DDR — по обоим фронтам, 2 раза') +
            '<p class="t2-step t2-mono">DDR' + D.gen + '-' + D.mts + ': частота шины ' + mhz + ' МГц × 2 = ' + D.mts + ' MT/s (миллионов передач в секунду)<br>' + D.mts + ' MT/s × 8 байт (шина 64 бита)' + (D.ch > 1 ? ' × ' + D.ch + ' канала' : '') + ' = <b>' + MBs + ' МБ/с ≈ ' + fmt(MBs / 1000) + ' ГБ/с</b><br>Маркировка модуля: <b>PC' + D.gen + '-' + D.mts * 8 + '</b></p>' +
            '<p class="tr-why">Число в «DDR4-3200» — это MT/s, а не МГц. Число в «PC4-25600» — пропускная способность в МБ/с: 25600 / 8 = 3200 MT/s. Двухканальный режим удваивает ширину шины (2 × 64 бит), а не объём. DDR берёт данные из медленного ядра предвыборкой (prefetch: DDR4 — 8n) и выдаёт по быстрой шине.</p>';
          $$(h, '[data-d]').forEach(function (e) { e.onchange = function () { D[e.getAttribute('data-d')] = +e.value || 1; draw2(); }; });
        }; draw2();
      }
    });
  };

  /* =============== 10. Адресация: сегмент:смещение, линии адреса, страницы, такт =============== */
  TOOLS2.addr = function (box, o) {
    tabs(box, ['Сегмент : смещение', 'Линии адреса → объём', 'Страницы', 'Такт и частота'], o.tab || 0, function (i, h) {
      if (i === 0) {
        var sg = o.seg != null ? o.seg : 0x1234, of = o.off != null ? o.off : 0x5678;
        var draw = function () {
          var ph = (sg * 16 + of) >>> 0, H5 = function (x) { return ('00000' + x.toString(16).toUpperCase()).slice(-5); };
          h.innerHTML = '<div class="t2-row"><label>сегмент <input class="t2-in" data-s value="' + sg.toString(16).toUpperCase() + '">h</label><label>смещение <input class="t2-in" data-o value="' + of.toString(16).toUpperCase() + '">h</label></div>' +
            '<table class="tr-tab t2-mono" style="font-size:20px"><tr><td>сегмент × 16</td><td style="text-align:right">' + H5(sg * 16) + 'h</td><td class="tr-mini">(' + sg.toString(16).toUpperCase() + 'h + приписали 0)</td></tr><tr><td>+ смещение</td><td style="text-align:right">' + of.toString(16).toUpperCase() + 'h</td><td></td></tr><tr><td><b>физический</b></td><td style="text-align:right"><b>' + H5(ph & 0xFFFFF) + 'h</b></td><td></td></tr></table>' +
            (ph > 0xFFFFF ? '<p class="t2-warn">Вышли за 1 МБ (FFFFFh): на 8086 адрес «заворачивается» в начало — это и есть история линии A20.</p>' : '') +
            '<p class="tr-why">В реальном режиме адрес 20-битный (1 МБ), а регистры 16-битные. Поэтому физический адрес = сегмент × 16 + смещение (умножить на 16 = сдвинуть на одну 16-ричную цифру). Один и тот же физический адрес можно записать разными парами сегмент:смещение. В защищённом режиме сегментный регистр хранит селектор, а начало сегмента берётся из дескриптора в таблице GDT/LDT.</p>';
          $(h, '[data-s]').onchange = function () { sg = parseInt(this.value, 16) || 0; draw(); }; $(h, '[data-o]').onchange = function () { of = parseInt(this.value, 16) || 0; draw(); };
        }; draw();
      } else if (i === 1) {
        var n = o.lines || 20;
        var draw2 = function () {
          var b = Math.pow(2, n), u = n >= 40 ? [b / Math.pow(2, 40), 'ТБ'] : n >= 30 ? [b / Math.pow(2, 30), 'ГБ'] : n >= 20 ? [b / Math.pow(2, 20), 'МБ'] : n >= 10 ? [b / 1024, 'КБ'] : [b, 'Б'];
          h.innerHTML = '<div class="t2-row"><label>адресных линий <input class="t2-in" data-n type="number" min="1" max="64" value="' + n + '"></label>' + [16, 20, 24, 32, 36].map(function (x) { return '<button class="tr-chip' + (x === n ? ' on' : '') + '" data-q="' + x + '">' + x + '</button>'; }).join('') + '</div>' +
            '<p class="t2-step t2-mono">2<sup>' + n + '</sup> = ' + b.toLocaleString('ru') + ' адресов (байт) = <b>' + u[0] + ' ' + u[1] + '</b></p>' +
            '<table class="tr-tab"><tr><th>процессор</th><th>линий адреса</th><th>памяти</th></tr><tr><td>8086</td><td>20</td><td>1 МБ</td></tr><tr><td>80286</td><td>24</td><td>16 МБ</td></tr><tr><td>80386 и выше</td><td>32</td><td>4 ГБ</td></tr><tr><td>с PAE</td><td>36</td><td>64 ГБ</td></tr></table>' +
            '<p class="tr-why">Каждая линия адреса — один бит адреса; n линий дают 2ⁿ разных адресов. Объём адресуемой памяти ограничивает именно шина адреса, а шина данных — сколько бит передаётся за раз.</p>';
          $(h, '[data-n]').onchange = function () { n = Math.max(1, Math.min(64, +this.value || 20)); draw2(); };
          $$(h, '[data-q]').forEach(function (b) { b.onclick = function () { n = +b.getAttribute('data-q'); draw2(); }; });
        }; draw2();
      } else if (i === 2) {
        var pg = o.page || 4096, va = o.va != null ? o.va : 0x12345678;
        var draw3 = function () {
          var ob = Math.round(Math.log2(pg)), B2 = bin(va, 32);
          h.innerHTML = '<div class="t2-row"><label>страница, байт <input class="t2-in" data-p value="' + pg + '"></label><label>адрес 0x <input class="t2-in" data-a value="' + va.toString(16).toUpperCase() + '"></label></div>' +
            '<p class="t2-step">Смещение = log₂' + pg + ' = <b>' + ob + '</b> младших бит, номер страницы — остальные ' + (32 - ob) + '.</p><p class="t2-big"><span style="background:#3a8fe544">' + B2.slice(0, 32 - ob) + '</span><span style="background:#2bb67344">' + B2.slice(32 - ob) + '</span></p>' +
            '<p>страница № <b>' + (va >>> ob).toString(16).toUpperCase() + 'h</b>, смещение <b>' + (va & (pg - 1)).toString(16).toUpperCase() + 'h</b></p>' +
            '<p class="tr-why">Страничная организация режет память на страницы одного размера (обычно 4 КиБ). MMU по таблице страниц переводит номер виртуальной страницы в номер физической, смещение не меняется. TLB — маленький кэш таких переводов. Так получается виртуальная память и защита программ друг от друга.</p>';
          $(h, '[data-p]').onchange = function () { pg = +this.value || 4096; draw3(); }; $(h, '[data-a]').onchange = function () { va = parseInt(this.value, 16) >>> 0; draw3(); };
        }; draw3();
      } else {
        var f = o.ghz || 3;
        var draw4 = function () {
          h.innerHTML = '<div class="t2-row"><label>частота <input class="t2-in" data-f value="' + f + '"> ГГц</label></div><p class="t2-step t2-mono">T = 1 / f = 1 / (' + f + ' · 10⁹ Гц) = <b>' + fmt(1 / f) + ' нс</b></p>' + waves([{ n: 'такт', clk: 1, v: [1, 1, 1, 1, 1, 1] }], 'один период = один такт') +
            '<p class="tr-why">Частота — сколько тактов в секунду. Но производительность зависит ещё от того, сколько команд выполняется за такт (конвейер, ядра, кэш), поэтому одна частота её не определяет.</p>';
          $(h, '[data-f]').onchange = function () { f = num(this.value) || 1; draw4(); };
        }; draw4();
      }
    });
  };

  /* =============== 11. Шины =============== */
  TOOLS2.bus = function (box, o) {
    tabs(box, ['Пропускная способность', 'Системная шина', 'PCIe / USB / SATA'], o.tab || 0, function (i, h) {
      if (i === 0) {
        var P = { w: o.w || 32, f: o.f || 100, k: o.k || 1 };
        var draw = function () {
          var r = P.w / 8 * P.f * P.k;
          h.innerHTML = '<div class="t2-row"><label>ширина <input class="t2-in" data-p="w" value="' + P.w + '"> бит</label><label>частота <input class="t2-in" data-p="f" value="' + P.f + '"> МГц</label><label>передач за такт <input class="t2-in" style="width:50px" data-p="k" value="' + P.k + '"></label></div>' +
            '<p class="t2-step t2-mono">' + P.w + ' бит = ' + P.w / 8 + ' байт;  ' + P.w / 8 + ' байт × ' + P.f + ' млн тактов/с × ' + P.k + ' = <b>' + fmt(r) + ' МБ/с</b></p>' +
            '<p class="tr-why">Пропускная способность (bandwidth) = ширина в байтах × частота × число передач за такт. Это теоретический максимум. Классическая PCI: 4 байта × 33,33 МГц ≈ 133 МБ/с.</p>';
          $$(h, '[data-p]').forEach(function (e) { e.onchange = function () { P[e.getAttribute('data-p')] = num(e.value) || 1; draw(); }; });
        }; draw();
      } else if (i === 1) {
        var mode = 0, k = 0;
        var draw2 = function () {
          var st = [['', '', ''], ['адрес 0200h →', '', ''], ['адрес 0200h →', '', 'RD (чтение) →'], ['адрес 0200h →', '← данные 42', 'RD (чтение) →']][k];
          h.innerHTML = '<svg viewBox="0 0 560 220" class="t2-svg"><rect x="20" y="20" width="120" height="60" fill="#fff" stroke="#222"/><text x="80" y="55" text-anchor="middle" font-weight="bold">Процессор</text>' +
            '<rect x="230" y="20" width="120" height="60" fill="#fff" stroke="#222"/><text x="290" y="55" text-anchor="middle" font-weight="bold">Память</text><rect x="420" y="20" width="120" height="60" fill="#fff" stroke="#222"/><text x="480" y="55" text-anchor="middle" font-weight="bold">Ввод-вывод</text>' +
            [['шина адреса', 120, '#d0202a', 0], ['шина данных', 155, '#1d4fd6', 1], ['шина управления', 190, '#2bb673', 2]].map(function (b) { return '<line x1="20" y1="' + b[1] + '" x2="540" y2="' + b[1] + '" stroke="' + b[2] + '" stroke-width="' + (st[b[3]] ? 5 : 2) + '"/><text x="24" y="' + (b[1] - 5) + '" font-size="11" fill="' + b[2] + '">' + b[0] + '  ' + st[b[3]] + '</text>'; }).join('') +
            [80, 290, 480].map(function (x) { return '<line x1="' + x + '" y1="80" x2="' + x + '" y2="190" stroke="#888" stroke-dasharray="3 3"/>'; }).join('') + '</svg>' +
            '<div class="t2-row"><button class="tr-chip on" data-n>⏭ Шаг чтения из памяти</button></div><p class="t2-step">' + ['Процессор хочет прочитать ячейку 0200h.', '1) Шина адреса: процессор выставляет адрес (только от процессора — однонаправленная).', '2) Шина управления: сигнал RD «читаю» (ещё бывают WR, IRQ, такты).', '3) Шина данных: память отдаёт число 42 (двунаправленная — и туда, и обратно).'][k] + '</p>' +
            '<p class="tr-why">Системная шина = шина адреса (куда), шина данных (что), шина управления (как и когда: чтение/запись, прерывания, синхронизация). Синхронная шина работает по общему такту, асинхронная — по сигналам «готов». Арбитраж решает, кто из устройств сейчас ведёт шину; DMA позволяет устройству писать в память без процессора.</p>';
          $(h, '[data-n]').onclick = function () { k = (k + 1) % 4; draw2(); };
          void mode;
        }; draw2();
      } else {
        var L = o.lanes || 16, G = o.pcie || 3, per = { 1: 0.25, 2: 0.5, 3: 0.985, 4: 1.969, 5: 3.94 };
        var draw3 = function () {
          h.innerHTML = '<div class="t2-row"><label>PCIe <input class="t2-in" style="width:44px" data-g value="' + G + '">.0</label><label>x<input class="t2-in" style="width:44px" data-l value="' + L + '"></label></div>' +
            '<p class="t2-step t2-mono">' + L + ' линий × ' + (per[G] || 1) + ' ГБ/с ≈ <b>' + fmt(L * (per[G] || 1)) + ' ГБ/с</b> в одну сторону</p>' +
            '<table class="tr-tab"><tr><th>интерфейс</th><th>скорость</th></tr><tr><td>USB 2.0 High Speed</td><td>480 Мбит/с</td></tr><tr><td>USB 3.0 SuperSpeed</td><td>5 Гбит/с</td></tr><tr><td>SATA III</td><td>6 Гбит/с</td></tr><tr><td>PCIe 3.0, 1 линия</td><td>≈ 1 ГБ/с</td></tr><tr><td>PCIe 4.0, 1 линия</td><td>≈ 2 ГБ/с</td></tr></table>' +
            '<p class="tr-why">PCIe — последовательная шина «точка-точка»: у каждого устройства свои линии (lanes), а не одна общая параллельная шина, как у PCI. Последовательные шины вытеснили параллельные: на высоких частотах параллельные провода мешают друг другу и сигналы «разъезжаются» по времени.</p>';
          $(h, '[data-g]').onchange = function () { G = +this.value || 3; draw3(); }; $(h, '[data-l]').onchange = function () { L = +this.value || 16; draw3(); };
        }; draw3();
      }
    });
  };

  /* =============== 12. Прерывания =============== */
  TOOLS2.irq = function (box, o) {
    tabs(box, ['Таблица векторов', 'Как обрабатывается', 'Приоритет 8259'], o.tab || 0, function (i, h) {
      if (i === 0) {
        var v = o.vec != null ? o.vec : 0x21;
        var draw = function () {
          var a = v * 4, H4 = function (x) { return ('0000' + x.toString(16).toUpperCase()).slice(-4); };
          h.innerHTML = '<div class="t2-row"><label>номер прерывания <input class="t2-in" data-v value="' + v.toString(16).toUpperCase() + '">h</label></div>' +
            '<p class="t2-step t2-mono">адрес вектора = номер × 4 = ' + v.toString(16).toUpperCase() + 'h × 4 = ' + v + ' × 4 = ' + a + ' = <b>0000:' + H4(a) + 'h</b></p>' +
            '<table class="tr-tab t2-mono">' + [-1, 0, 1].map(function (d) { var n = v + d; if (n < 0 || n > 255) return ''; return '<tr class="' + (d ? '' : 'on') + '"><td>INT ' + n.toString(16).toUpperCase() + 'h</td><td>0000:' + H4(n * 4) + '</td><td>IP (2 байта)</td><td>0000:' + H4(n * 4 + 2) + '</td><td>CS (2 байта)</td></tr>'; }).join('') + '</table>' +
            '<p class="tr-why">Таблица векторов лежит в самом начале памяти: 256 векторов × 4 байта = 1024 байта (0000:0000 – 0000:03FF). Вектор — дальний адрес обработчика: смещение IP и сегмент CS. Известные: 09h — клавиатура, 10h — видео BIOS, 21h — функции DOS.</p>';
          $(h, '[data-v]').onchange = function () { v = Math.max(0, Math.min(255, parseInt(this.value, 16) || 0)); draw(); };
        }; draw();
      } else if (i === 1) {
        var k = 0, ST = [['Программа работает: команда за командой.', { IP: '0105', IF: 1 }, []], ['Пришёл сигнал IRQ1 (клавиатура). Процессор ДОДЕЛЫВАЕТ текущую команду.', { IP: '0106', IF: 1 }, []], ['В стек: FLAGS, CS, IP — чтобы потом вернуться.', { IP: '0106', IF: 1 }, ['FLAGS', 'CS', 'IP=0106']], ['IF = 0 (новые маскируемые прерывания запрещены), из таблицы векторов берётся адрес обработчика.', { IP: '2000 (обработчик)', IF: 0 }, ['FLAGS', 'CS', 'IP=0106']], ['Обработчик (ISR) читает клавишу, посылает EOI контроллеру 8259.', { IP: '2004', IF: 0 }, ['FLAGS', 'CS', 'IP=0106']], ['IRET: из стека снимаются IP, CS, FLAGS — программа продолжает с того же места.', { IP: '0106', IF: 1 }, []]];
        var draw2 = function () {
          var s = ST[k];
          h.innerHTML = '<div class="t2-row"><button class="tr-chip on" data-n>⏭ Дальше (' + (k + 1) + '/' + ST.length + ')</button></div><p class="t2-step">' + s[0] + '</p>' +
            '<div class="t2-grid"><div class="t2-cell"><b>CS:IP</b><span style="font-size:14px">' + s[1].IP + '</span></div><div class="t2-cell' + (s[1].IF ? '' : ' hot') + '"><b>флаг IF</b><span>' + s[1].IF + '</span></div><div class="t2-cell"><b>стек</b><span style="font-size:13px">' + (s[2].length ? s[2].join(' · ') : 'пусто') + '</span></div></div>' +
            '<p class="tr-why">Прерывание — сигнал «брось и займись мной». Это выгоднее постоянного опроса (polling): процессор не тратит время на проверки. Аппаратное — от устройства (IRQ), программное — командой INT n, исключение — от самой команды (деление на 0). CLI запрещает маскируемые прерывания (IF = 0), STI разрешает; NMI запретить нельзя.</p>';
          $(h, '[data-n]').onclick = function () { k = (k + 1) % ST.length; draw2(); };
        }; draw2();
      } else {
        var on = o.irqs || [3, 0, 6];
        var draw3 = function () {
          var srt = on.slice().sort(function (a, b) { return a - b; });
          h.innerHTML = '<p>Щёлкай линии IRQ — включай запросы:</p><div class="t2-row">' + Array.apply(null, Array(8)).map(function (_, n) { return '<button class="tr-bit' + (on.indexOf(n) >= 0 ? ' on' : '') + '" data-q="' + n + '">IRQ' + n + '</button>'; }).join('') + '</div>' +
            '<p class="t2-step">' + (srt.length ? 'Порядок обслуживания: <b>' + srt.map(function (n) { return 'IRQ' + n; }).join(' → ') + '</b>. Первым — IRQ' + srt[0] + ' (меньший номер = выше приоритет).' : 'Запросов нет.') + '</p>' +
            '<p class="tr-why">Контроллер 8259 (PIC) обслуживает 8 линий; в PC их два каскадом → 15 линий (IRQ2 занят вторым контроллером). При фиксированном приоритете IRQ0 (таймер) — самый высокий. APIC поддерживает много процессоров и распределяет прерывания между ядрами.</p>';
          $$(h, '[data-q]').forEach(function (b) { b.onclick = function () { var n = +b.getAttribute('data-q'), j = on.indexOf(n); if (j >= 0) on.splice(j, 1); else on.push(n); draw3(); }; });
        }; draw3();
      }
    });
  };

  /* =============== 13. Расстояние Хэмминга и бит чётности =============== */
  TOOLS2.hdist = function (box, o) {
    var a = o.a || '1100110', b = o.b || '1010101';
    var draw = function () {
      var n = Math.max(a.length, b.length), A = a.padStart(n, '0'), Bv = b.padStart(n, '0'), d = 0, ca = '', cb = '';
      for (var i = 0; i < n; i++) { var x = A[i] !== Bv[i]; if (x) d++; ca += '<td' + (x ? ' style="background:#e5a23a55"' : '') + '>' + A[i] + '</td>'; cb += '<td' + (x ? ' style="background:#e5a23a55"' : '') + '>' + Bv[i] + '</td>'; }
      var par = A.split('').filter(function (c) { return c === '1'; }).length % 2;
      box.innerHTML = '<div class="t2-row"><input class="t2-in" style="width:160px" data-a value="' + a + '"><input class="t2-in" style="width:160px" data-b value="' + b + '"></div>' +
        '<table class="tr-tab t2-mono"><tr>' + ca + '</tr><tr>' + cb + '</tr></table><p class="t2-step">Различаются <b>' + d + '</b> позиций → расстояние Хэмминга = ' + d + '.</p>' +
        '<p>Бит чётности для ' + A + ': единиц ' + A.split('').filter(function (c) { return c === '1'; }).length + ' → бит = <b>' + par + '</b> (дополняет до чётного; считается цепочкой XOR).</p>' +
        '<p class="tr-why">Код с расстоянием d находит до d − 1 ошибок и исправляет до ⌊(d − 1)/2⌋. Чтобы исправлять одиночные ошибки, нужно d ≥ 3 (как у кода Хэмминга). Простой бит чётности (d = 2) только замечает нечётное число ошибок, но не знает, где.</p>';
      $(box, '[data-a]').onchange = function () { a = this.value.replace(/[^01]/g, ''); draw(); }; $(box, '[data-b]').onchange = function () { b = this.value.replace(/[^01]/g, ''); draw(); };
    };
    draw();
  };

  /* =============== 14. Диапазон чисел в n битах =============== */
  TOOLS2.range = function (box, o) {
    var n = o.n || 16;
    var draw = function () {
      var P = Math.pow(2, n);
      box.innerHTML = '<div class="t2-row"><label>бит <input class="t2-in" type="number" min="1" max="64" data-n value="' + n + '"></label>' + [4, 8, 16, 32].map(function (x) { return '<button class="tr-chip' + (x === n ? ' on' : '') + '" data-q="' + x + '">' + x + '</button>'; }).join('') + '</div>' +
        '<table class="tr-tab t2-mono" style="font-size:17px"><tr><td>комбинаций</td><td>2<sup>' + n + '</sup> = <b>' + P.toLocaleString('ru') + '</b></td></tr><tr><td>без знака</td><td>0 … 2<sup>' + n + '</sup> − 1 = <b>' + (P - 1).toLocaleString('ru') + '</b></td></tr><tr><td>со знаком (доп. код)</td><td>−2<sup>' + (n - 1) + '</sup> … 2<sup>' + (n - 1) + '</sup> − 1 = <b>' + (-P / 2).toLocaleString('ru') + ' … ' + (P / 2 - 1).toLocaleString('ru') + '</b></td></tr></table>' +
        '<p class="tr-why">Каждый бит удваивает число вариантов: n бит → 2ⁿ комбинаций. Без знака все они — числа от 0. Со знаком половина уходит на отрицательные, поэтому отрицательных на одно больше (ноль считается среди «положительных»). Байт = 8 бит, слово (word) = 16, двойное слово (dword) = 32. Машинное слово — сколько бит процессор обрабатывает за раз.</p>';
      $(box, '[data-n]').onchange = function () { n = Math.max(1, Math.min(64, +this.value || 16)); draw(); };
      $$(box, '[data-q]').forEach(function (b) { b.onclick = function () { n = +b.getAttribute('data-q'); draw(); }; });
    };
    draw();
  };
  /* =============== 15. ПЗУ и загрузка компьютера =============== */
  TOOLS2.rom = function (box, o) {
    tabs(box, ['Виды ПЗУ', 'Загрузка по шагам'], o.tab || 0, function (i, h) {
      if (i === 0) {
        h.innerHTML = '<table class="tr-tab"><tr><th>тип</th><th>кто записывает</th><th>как стирают</th></tr><tr><td>ROM (масочное)</td><td>завод, фотошаблоном</td><td>никак</td></tr><tr><td>PROM</td><td>пользователь один раз (пережигает перемычки)</td><td>никак</td></tr><tr><td>EPROM</td><td>программатор</td><td>ультрафиолетом через окошко</td></tr><tr><td>EEPROM</td><td>электрически</td><td>электрически, по байтам</td></tr><tr><td>Flash</td><td>электрически</td><td>электрически, сразу блоками — быстрее и плотнее</td></tr></table>' +
          '<p class="tr-why">ПЗУ (ROM) хранит данные без питания, а писать в него нельзя или сложно. В нём живёт прошивка BIOS/UEFI. Настройки BIOS (дата, порядок загрузки) — в маленькой памяти CMOS с батарейкой или во Flash.</p>';
        return;
      }
      var k = 0, S = ['Питание: процессор стартует в реальном режиме и берёт первую команду из ПЗУ (BIOS/UEFI).', 'POST — самотестирование: память, видео, клавиатура, диски.', 'BIOS ищет загрузочный диск по порядку загрузки и читает его первый сектор — MBR (512 байт); UEFI берёт загрузчик из EFI-раздела, а Secure Boot проверяет его подпись.', 'Загрузчик грузит ОС (в DOS: IO.SYS, MSDOS.SYS, затем COMMAND.COM — в нём внутренние команды dir, cd, md, rd).', 'ОС выполняет автозапуск (в DOS — CONFIG.SYS, затем AUTOEXEC.BAT) и готова к работе.'];
      var draw = function () {
        h.innerHTML = '<div class="t2-row"><button class="tr-chip on" data-n>⏭ Дальше (' + (k + 1) + '/' + S.length + ')</button></div>' + S.map(function (s, j) { return '<p class="' + (j === k ? 't2-step' : 'tr-mini') + '" style="' + (j > k ? 'opacity:.35' : '') + '">' + (j + 1) + '. ' + s + '</p>'; }).join('');
        $(h, '[data-n]').onclick = function () { k = (k + 1) % S.length; draw(); };
      };
      draw();
    });
  };

  /* =================== подбор по тексту вопроса =================== */
  function find(q, t, r, both, has) {
    var out = [], m, tp = +q.t || 0, push = function (tool, label, init) { if (!out.some(function (x) { return x.tool === tool; }) && !(has && has(tool))) out.push({ tool: tool, label: label, init: init || {} }); };
    var T = String(q.q || '');
    /* --- булевы функции (темы 3–4) --- */
    if (tp <= 4 || /карно|минтерм|макстерм|сднф|скнф|булев|мажоритар/i.test(both)) {
      var sig = T.match(/Σm?\s*\(([\d,\s]+)\)/), init = null;
      if (sig) {
        var ones = sig[1].split(/[,\s]+/).filter(Boolean).map(Number), vm = T.match(/F\s*\(([A-D](?:\s*,\s*[A-D])*)\)/) || T.match(/для\s+([A-D](?:\s*,\s*[A-D])+)/), V = vm ? vm[1].split(/\s*,\s*/) : null;
        var n = V ? V.length : Math.max(/четыр|4 перемен/i.test(T) ? 4 : 3, Math.ceil(Math.log2(Math.max.apply(null, ones) + 1)));
        init = { n: n, ones: ones, vars: V || ['A', 'B', 'C', 'D'].slice(0, n) };
      } else {
        var cands = (B.norm(T).match(/[A-D¬(x][A-Dx0-9¬'·*∧∨⊕+()\s→≡]*[A-D0-9')]/g) || []).map(function (s) { return s.trim(); }).filter(function (s) { return /[A-D]|x\d/.test(s) && /[¬'·*∧∨⊕+→≡]|[A-D]{2}|[A-D]'/.test(s) && !/^[A-D]\s*[,]/.test(s); }).sort(function (a, b) { return b.length - a.length; });
        for (var ci = 0; ci < cands.length && !init; ci++) { try { var P = B.parse(cands[ci]); if (P.vars.length && P.vars.length <= 4) init = { expr: cands[ci] }; } catch (e) { /* не выражение */ } }
      }
      var gv = {}, gm, rx = /\b([A-D])\s*=\s*([01])\b/g, gc = 0; while ((gm = rx.exec(T))) { gv[gm[1]] = +gm[2]; gc++; }
      /* «F = 1 в строках 01 и 10», «минтерм m5», «строка A = 0, B = 1, C = 1 даёт минтерм / макстерм» — строим функцию из самого вопроса */
      var rws = T.match(/в\s+строках\s+([01]+(?:\s*(?:,|и)\s*[01]+)+)/i);
      if (!init && rws) { var bs = rws[1].split(/\s*(?:,|и)\s*/), nn = bs[0].length; init = { n: nn, ones: bs.map(function (x) { return parseInt(x, 2); }), vars: ['A', 'B', 'C', 'D'].slice(0, nn) }; }
      var mk = T.match(/\b([mM])(\d+)\b/);
      if (!init && mk && /минтерм|макстерм/i.test(T)) { var n3 = /четыр/i.test(T) ? 4 : 3, k3 = +mk[2]; init = { n: n3, ones: mk[1] === 'm' ? [k3] : Array.apply(null, Array(1 << n3)).map(function (_, i) { return i; }).filter(function (i) { return i !== k3; }), vars: ['A', 'B', 'C', 'D'].slice(0, n3) }; }
      if (gc >= 2 && /минтерм|макстерм/i.test(T) && /строк/i.test(T)) { var VV = Object.keys(gv).sort(), row = VV.reduce(function (a2, v, i) { return a2 | (gv[v] << (VV.length - 1 - i)); }, 0); init = { n: VV.length, vars: VV, ones: /макстерм/i.test(T) ? Array.apply(null, Array(1 << VV.length)).map(function (_, i) { return i; }).filter(function (i) { return i !== row; }) : [row] }; }
      if (/мажоритар|хотя бы два из тр[её]х/i.test(T)) init = { expr: 'A·B + A·C + B·C' };
      if (init || /карт[а-яё]* карно|групп[а-яё]* (единиц|из \d+ клет)|диагонал|клет[а-яё]* на карт|минтерм|макстерм|сднф|скнф|днф|кнф|\bSOP\b|\bPOS\b|минимиз|упрост|булев|импликац|таблиц[а-яё]* истинност|законам|наборах/i.test(both)) {
        init = init || (/карно|минимиз/i.test(both) ? { n: 3, ones: [1, 3, 5, 7] } : { expr: 'A·B + ¬C' });
        if (gc) init.given = gv;
        push('bool', /карно|минимиз|упрост/i.test(both) ? 'Карта Карно и минимизация' : 'Таблица истинности, СДНФ/СКНФ', init);
      }
    }
    /* --- комбинационные схемы (тема 5) --- */
    var ck = /полусумматор|half.?adder/i.test(both) ? 'ha' : /полн[а-яё]* сумматор|full.?adder|сумматор|Cin|Cout/i.test(both) ? 'fa' : /демультиплекс|DEMUX/i.test(both) ? 'demux' : /мультиплекс|\bMUX\b/i.test(both) ? 'mux' : /дешифратор|декодер|decoder|унитарн|позиционн[а-яё]* код/i.test(both) ? 'dec' : /шифратор|кодер|encoder/i.test(both) ? 'enc' : /комбинационн/i.test(both) && tp === 5 ? 'ha' : null;
    if (ck) {
      var ci2 = {}, v1;
      if ((v1 = T.match(/A\s*=\s*([01])/))) ci2.a = +v1[1]; if ((v1 = T.match(/B\s*=\s*([01])/))) ci2.b = +v1[1]; if ((v1 = T.match(/Cin\s*=\s*([01])/))) ci2.ci = +v1[1];
      if ((v1 = T.match(/(\d+)\s*(?::|→)\s*1/))) ci2.mn = +v1[1]; if ((v1 = T.match(/1\s*(?::|→)\s*(\d+)/))) ci2.mn = +v1[1];
      if ((v1 = T.match(/S1S0\s*=\s*([01]{2})|A1A0\s*=\s*([01]{2})/))) ci2.sel = parseInt(v1[1] || v1[2], 2);
      var dd = [], dm2, rx2 = /D(\d)\s*=\s*([01])/g; while ((dm2 = rx2.exec(T))) dd[+dm2[1]] = +dm2[2]; if (dd.length) ci2.d = dd.map(function (x) { return x || 0; }).concat([0, 0, 0, 0, 0, 0, 0, 0]).slice(0, 8);
      if ((v1 = T.match(/(\d)\s*(?:→|в|:)\s*(\d)/)) && ck === 'dec') ci2.dn = Math.min(3, +v1[1]);
      if ((v1 = T.match(/входе?\s*D(\d)/))) ci2.ein = +v1[1];
      if (ck === 'dec' && (v1 = T.match(/Выход\s*[DY](\d)/i))) ci2.sel = +v1[1];
      if (ck === 'enc' && /4\s*(?:→|:|в)\s*2/.test(T)) ci2.e4 = 1;
      if (ck === 'dec' && /из 3 в 8|3\s*→\s*8|3 входами/i.test(T)) ci2.dn = 3;
      ci2.k = ck; push('comb', { ha: 'Полусумматор (схема)', fa: 'Полный сумматор (схема)', mux: 'Мультиплексор', demux: 'Демультиплексор', dec: 'Дешифратор', enc: 'Шифратор' }[ck], ci2);
    }
    /* --- триггеры (тема 6) --- */
    if (/триггер|flip.?flop|защёлк|latch|фронт[а-яё]* такт|setup|hold time|метастаб|временн[а-яё]* диаграмм|preset|\bCLR\b|последовательностн/i.test(both) && !/\bRS\b|RS-|SR-/.test(both) && !/счётчик|счетчик/i.test(both)) {
      var ty = /\bJK\b|JK-/i.test(both) ? 'JK' : /\bT-|T-триггер|\bT\s*=/.test(both) ? 'T' : 'D', fo = { type: ty }, q0 = T.match(/Q\s*=\s*([01])/); if (q0) fo.q0 = +q0[1];
      var pairs = T.match(/\(\s*([01])\s*,\s*([01])\s*\)/g); if (ty === 'JK' && pairs) fo.seq = pairs.map(function (p) { var z = p.match(/[01]/g); return { J: +z[0], K: +z[1] }; });
      var ds = T.match(/D\s*=\s*([01](?:\s*,\s*[01])+)/); if (ty === 'D' && ds) fo.seq = ds[1].split(/\s*,\s*/).map(function (x) { return { D: +x }; });
      var tn = T.match(/(\d+)\s*такт/); if (ty === 'T' && tn) fo.seq = Array.apply(null, Array(+tn[1])).map(function () { return { T: 1 }; });
      if (ty === 'JK' && !fo.seq && (m = T.match(/J\s*=\s*([01])\s*,\s*K\s*=\s*([01])/))) fo.seq = [{ J: +m[1], K: +m[2] }];
      push('ff', ty + '-триггер: такты и диаграмма', fo);
    }
    /* --- счётчики (тема 7) --- */
    if ((/счётчик|счетчик|\bMOD-?\d|модул[а-яё]* сч[её]та|делит[а-яё]* частот/i.test(both) || (tp === 7 && /сброс|код[а-яё]* M|Logic Analyzer/i.test(both))) && !/счётчик команд|счетчик команд|program counter|регистр-сч/i.test(both)) {
      var co = {}; if ((m = T.match(/MOD-?\s*(\d+)/i))) co.mod = +m[1]; else if (/декадн/i.test(T)) co.mod = 10; else if ((m = T.match(/из\s+(\d+)\s+триггер/))) co.mod = 1 << +m[1]; else if (/тр[её]хразрядн|3-разрядн/i.test(T)) co.mod = 8; else if (/четыр[её]хразрядн|4-разрядн/i.test(T)) co.mod = 16;
      if (!co.mod && (m = T.match(/по\s+модулю\s+(\d+)/i))) co.mod = +m[1];
      if ((m = T.match(/выходы?\s+(Q\d(?:\s*,\s*Q\d)+)\s+подключ/i))) co.mod = m[1].match(/\d/g).reduce(function (a, d) { return a + (1 << +d); }, 0);
      if (!co.mod && (m = T.match(/(\d+)\s*триггер/))) co.mod = 1 << +m[1];
      if (/вычитающ/i.test(T)) co.down = 1; push('cnt', 'Счётчик: такты и диаграмма', co);
    }
    /* --- процессор (темы 8–9) --- */
    if (/цикл[а-яё]* команд|машинн[а-яё]* цикл|выборк|fetch|decode|execute|декодирован|счётчик команд|счетчик команд|(?<!IBM )\bPC\b(?! ?-)|\bIR\b|регистр[а-яё]* команд|\bMAR\b|\bMDR\b|АЛУ|\bALU\b|устройств[а-яё]* управлени|\(УУ\)|фон нейман|гарвард|JUMP|функциональн[а-яё]* блок|следующ[а-яё]* команд|текущ[а-яё]* (выполняем[а-яё]* )?команд|арифметическ[а-яё]* и логическ|расшифровыва|адресност|однородност|регистр[а-яё]* (процессора|общего назначения)|\bРОН\b|аккумулятор|ячеек 100/i.test(both)) {
      if (/предвыбор|prefetch/i.test(T)) { /* это про DDR */ } else {
      var cp = {}, mem = {}, mm2, rx3 = /\[(\d+)\]\s*=\s*(-?\d+)/g; while ((mm2 = rx3.exec(T))) mem[mm2[1]] = +mm2[2]; if (Object.keys(mem).length) cp.mem = mem;
      if ((m = T.match(/JUMP\s+(\d+)/))) { cp.prog = ['MOV R1, 5', 'JUMP ' + m[1]]; cp.mem = cp.mem || {}; cp.mem[m[1]] = 'MOV R2, 7'; }
      if (/ячеек\s*100\s*и\s*101/.test(T)) { cp.prog = ['LOAD R1, [100]', 'LOAD R2, [101]', 'ADD R3, R1, R2', 'STORE [200], R3']; cp.mem = { 100: 7, 101: 5, 200: 0 }; }
      push('cpu', 'Процессор: цикл команды по шагам', cp);
      }
    }
    if (/конвейер|pipeline|суперскаляр|VLIW|\bRISC\b|\bCISC\b|микропрограмм|жёстк[а-яё]* управлени|аппаратн[а-яё]* \(жёстк|полным набором команд|минимальным набором команд|набор[а-яё]* команд|ISA/i.test(both)) {
      var pp = {}; if ((m = T.match(/(\d+)\s*команд/))) pp.n = +m[1]; if ((m = T.match(/(\d+)\s*ступен/))) pp.k = +m[1]; push('pipe', 'Конвейер и RISC / CISC', pp);
    }
    /* --- память, кэш (темы 9–11) --- */
    if (/иерархи|уровн[а-яё]* памят|самая быстрая память|локальност|массив[а-яё]* подряд|\bстек\b|стек |LIFO|PUSH|POP|быстрее обращения/i.test(both)) push('memh', /стек|LIFO|PUSH|POP/i.test(both) ? 'Стек: PUSH и POP' : /локальност/i.test(both) ? 'Локальность обращений' : 'Иерархия памяти', { tab: /стек|LIFO|PUSH|POP/i.test(both) ? 1 : /локальност/i.test(both) ? 2 : 0 });
    if (/набор[а-яё]* .*лини|кэш|cache|AMAT|попадани|промах|\bhit\b|\bmiss\b|LRU|write.?back|write.?through|dirty|\bvalid\b|ассоциатив|\btag\b|\bindex\b|\boffset\b|MESI/i.test(both)) {
      var cc = {}, f1 = function (re) { var x = T.match(re); return x ? num(x[1]) : null; };
      cc.ht = f1(/(?:hit time|время попадания|попадание|T\s*кэш)\s*=?\s*(\d+(?:[.,]\d+)?)/i); cc.mp = f1(/(?:miss penalty|штраф[а-яё]* промаха|T\s*ОЗУ)\s*=?\s*(\d+(?:[.,]\d+)?)/i);
      var mr = f1(/(?:miss rate|доля промахов|промахи)\s*=?\s*(\d+(?:[.,]\d+)?)\s*%/i); if (mr == null && (m = T.match(/вероятность попадания\s*H?\s*=?\s*(\d+(?:[.,]\d+)?)/i))) mr = (1 - num(m[1])) * 100; if (mr == null && (m = T.match(/доля\s*попаданий\s*(\d+)\s*%/i))) mr = 100 - +m[1]; if (mr == null && (m = T.match(/(\d+)\s*обращени[а-яё]*[^.]*?(\d+)\s*попадани/i))) mr = (1 - m[2] / m[1]) * 100; cc.mr = mr;
      cc.am = f1(/AMAT\s*=\s*(\d+(?:[.,]\d+)?)\s*(?:нс|такт)/i); if (/такт/i.test(T)) cc.unit = 'тактов';
      if (cc.am != null) cc.solve = cc.mr == null ? 'mr' : cc.mp == null ? 'mp' : 'ht';
      if ((m = T.match(/L1:\s*(\d+(?:[.,]\d+)?)\s*нс,\s*промахи\s*(\d+)\s*%.*?L2:\s*(\d+(?:[.,]\d+)?)\s*нс,\s*промахи\s*(\d+)\s*%.*?RAM:\s*(\d+)/i))) { cc.ht = num(m[1]); cc.mr = +m[2]; cc.l2 = { t: num(m[3]), mr: +m[4], mp: +m[5] }; }
      Object.keys(cc).forEach(function (k) { if (cc[k] == null) delete cc[k]; });
      if ((m = T.match(/(\d+)\s*(КиБ|КБ|KB)/i))) cc.size = +m[1] * 1024; if ((m = T.match(/лини[яи]\s*(\d+)\s*Б/i))) cc.line = +m[1]; if ((m = T.match(/(\d+)-way/i))) cc.ways = +m[1]; if ((m = T.match(/адрес\s*(\d+)\s*бит/i))) cc.ab = +m[1]; if ((m = T.match(/0x([0-9A-F]+)/i))) cc.addr = parseInt(m[1], 16);
      if ((m = T.match(/tag\s*(\d+)\s*бит,\s*index\s*(\d+)\s*бит,\s*offset\s*(\d+)\s*бит/i))) { cc.line = 1 << +m[3]; cc.sets = 1 << +m[2]; cc.ab = +m[1] + +m[2] + +m[3]; cc.size = cc.line * cc.sets * (cc.ways || 1); cc.addr = 0x12345678; }
      if (/direct|прямого отображени/i.test(T)) cc.ways = 1;
      var sq = T.match(/обращения\s+([A-Z](?:\s*,\s*[A-Z])+)/); if (sq) { cc.seq = sq[1].split(/\s*,\s*/); if ((m = T.match(/на\s*(\d+)\s*строк/))) cc.w = +m[1]; }
      if ((m = T.match(/(\d+)\s*набор/))) { cc.sets = +m[1]; if (cc.size && cc.line) cc.ways = cc.size / (cc.line * cc.sets); }
      if (/полностью ассоциативн/i.test(T) && cc.size && cc.line) { cc.ways = cc.size / cc.line; cc.sets = 1; }
      var dmm = T.match(/на\s*(\d+)\s*строк[а-яё]*\s*по\s*(\d+)\s*байт[^.]*?адрес[а-яё]*\s*((?:\d+\s*,\s*)+\d+)/i); if (dmm) { cc.dl = +dmm[1]; cc.ds = +dmm[2]; cc.da = dmm[3].split(/\s*,\s*/).map(Number); }
      var arr = T.match(/(\d+)\s*(?:элемент[а-яё]*\s*)?int/i); if (/int|массив/i.test(T)) { if (arr) cc.an = +arr[1]; if ((m = T.match(/(\d+)\s*байта?\)/))) cc.ae = +m[1]; }
      var amatQ = cc.ht != null || cc.mr != null || cc.am != null || /AMAT|среднее время/i.test(T);
      cc.tab = sq || /LRU|замещени/i.test(T) ? 2 : dmm ? 3 : /int|массив/i.test(T) ? 4 : /MESI|write.?back|write.?through|dirty|обратн[а-яё]* запис|сквозн[а-яё]* запис|ядр[а-яё]* \d/i.test(T) ? 5 : amatQ ? 0 : 1;
      push('cache', ['Кэш: AMAT', 'Кэш: поля адреса', 'Кэш: LRU', 'Кэш прямого отображения', 'Кэш: массив и линии', 'Кэш: запись и MESI'][cc.tab], cc);
    }
    if (/SRAM|DRAM|\bDDR|SDRAM|регенерац|DIMM|модул[а-яё]* памят|\bPC[2-5]-\d|MT\/s|предвыбор|prefetch|CAS|тайминг|GDDR|LPDDR|HBM|оперативн[а-яё]* памят|ячейк[а-яё]* (SRAM|DRAM)|конденсатор|двухканальн|MRAM|удваивается за сч/i.test(both) && !/^\s*Шина|AMAT|L1:/i.test(T) && (tp >= 9 || /SRAM|DRAM/.test(both))) {
      var ro = { tab: /DDR\d?-\d|PC\d-\d|пропускн|MT\/s|двухканальн|канал|SDR|удваивается/i.test(T) ? 1 : 0 };
      if ((m = T.match(/DDR(\d)-(\d+)/i))) { ro.gen = +m[1]; ro.mts = +m[2]; } if ((m = T.match(/PC(\d)-(\d+)/i))) { ro.gen = +m[1]; ro.mts = +m[2] / 8; } if (/двухканальн/i.test(T)) ro.ch = 2; if ((m = T.match(/(\d+)\s*МГц/)) && /DDR/i.test(T)) ro.mts = +m[1] * 2;
      push('ram', ro.tab ? 'DDR: скорость модуля' : 'Ячейки SRAM и DRAM', ro);
    }
    /* --- адресация (темы 9, 12, 13) --- */
    if (/странич|адресуем|сегмент|смещени|физическ[а-яё]* адрес|\bMMU\b|\bTLB\b|адресн[а-яё]* (лини|шин)|лини[а-яё]* адрес|страниц|\bPAE\b|\bA20\b|реальн[а-яё]* режим|защищ[её]нн[а-яё]* режим|дескриптор|\bGDT\b|\bLDT\b|селектор|тактов[а-яё]* частот|длительность одного такта|логическ[а-яё]* адрес|адресн[а-яё]* пространств|разрядност[а-яё]* адресн/i.test(both) && !/кэш|cache|прерыван/i.test(both)) {
      var ad = { tab: /страниц|странич|MMU|TLB/i.test(T) ? 2 : /ГГц|такт/i.test(T) ? 3 : /лини|адресн[а-яё]* шин|разрядн|PAE|объ[её]м|адресуем/i.test(T) ? 1 : 0 };
      if ((m = T.match(/([0-9A-F]{3,5})h?\s*:\s*([0-9A-F]{1,5})h/i))) { ad.seg = parseInt(m[1], 16); ad.off = parseInt(m[2], 16); ad.tab = 0; }
      else { var sgm = T.match(/сегмент[а-яё]*\s*=?\s*([0-9A-F]+)h/i), ofm = T.match(/смещени[а-яё]*\s*=?\s*([0-9A-F]+)h/i); if (sgm) { ad.seg = parseInt(sgm[1], 16); ad.tab = 0; } if (ofm) ad.off = parseInt(ofm[1], 16); }
      if ((m = T.match(/(\d+)\s*(?:адресн[а-яё]*\s*лини|лини[а-яё]*\s*адрес|адресными лини)/i))) ad.lines = +m[1]; else if (/8086/.test(T)) ad.lines = 20; else if (/80286/.test(T)) ad.lines = 24; else if (/80386/.test(T)) ad.lines = 32;
      if ((m = T.match(/(\d+)\s*КиБ/i))) ad.page = +m[1] * 1024; if ((m = T.match(/Страниц[а-яё]*\s*(\d+)\s*байт/i))) ad.page = +m[1]; if ((m = T.match(/0x([0-9A-F]+)/i))) ad.va = parseInt(m[1], 16); if ((m = T.match(/(\d+(?:[.,]\d+)?)\s*ГГц/i))) ad.ghz = num(m[1]);
      push('addr', ['Адрес: сегмент × 16 + смещение', 'Линии адреса → объём памяти', 'Страницы: номер и смещение', 'Такт и частота'][ad.tab], ad);
    }
    /* --- шины (тема 14) --- */
    if (/шин[аыуе]|\bbus\b|\bPCI|\bUSB|\bSATA|последовательн[а-яё]* передач|параллельн[а-яё]* (шин|передач)|\bDMA\b|арбитраж|bandwidth|пропускн[а-яё]* способност/i.test(both) && (!/DDR|модул[а-яё]* памят/i.test(T) || /^\s*Шина/i.test(T)) && !/прерыван/i.test(both)) {
      var bo = { tab: /PCI|USB|SATA|последовательн/i.test(T) ? 2 : /пропускн|МГц|bandwidth/i.test(T) ? 0 : 1 };
      if ((m = T.match(/(\d+)\s*бит/))) bo.w = +m[1]; if ((m = T.match(/(\d+(?:[.,]\d+)?)\s*МГц/))) bo.f = num(m[1]); if (/две передачи|2 передач|\bDDR\b/i.test(T)) bo.k = 2; else if ((m = T.match(/(\d+)\s*передач/))) bo.k = +m[1];
      if ((m = T.match(/PCIe\s*(\d)\.0\s*x(\d+)/i))) { bo.pcie = +m[1]; bo.lanes = +m[2]; bo.tab = 2; } if (bo.w && bo.f) bo.tab = 0;
      push('bus', ['Шина: пропускная способность', 'Системная шина: адрес, данные, управление', 'PCIe, USB, SATA'][bo.tab], bo);
    }
    /* --- прерывания (тема 15) --- */
    if (/прерыван|interrupt|\bIRQ|вектор|\bIRET\b|\bCLI\b|\bSTI\b|\bNMI\b|8259|\bPIC\b|APIC|\bISR\b|\bEOI\b|исключени[а-яё]* процессор|деление на ноль|опрос/i.test(both)) {
      var io = { tab: /вектор|таблиц/i.test(T) ? 0 : /IRQ\d|приоритет|8259|PIC/i.test(T) ? 2 : 1 };
      if ((m = T.match(/(?:прерывани[а-яё]*|вектор[а-яё]*|INT)\s+([0-9A-F]{1,2})h/i)) || (m = T.match(/\b([0-9A-F]{1,2})h\b/i))) { io.vec = parseInt(m[1], 16); io.tab = 0; }
      var ir = T.match(/IRQ\s*(\d+)/g); if (ir && ir.length > 1) { io.irqs = ir.map(function (x) { return +x.replace(/\D/g, ''); }); io.tab = 2; }
      push('irq', ['Таблица векторов прерываний', 'Прерывание по шагам', 'Приоритет IRQ (8259)'][io.tab], io);
    }
    if (/знаков/i.test(T) && /8-бит/i.test(T) && !(has && has('sgn'))) { var hx2 = T.match(/\b([0-9A-F]{2})₁₆/), dc2 = T.match(/число\s*(−?-?\d+)\s*как/i), sv = hx2 ? parseInt(hx2[1], 16) : dc2 ? +dc2[1].replace('−', '-') : null; if (sv != null) { if (sv > 127) sv -= 256; out.push({ tool: 'sgn', label: 'Знаковые числа в байте', init: { n: sv } }); } }
    if ((m = T.replace(/₂/g, '').match(/\b([01]{2,})\s*\+\s*([01]{2,})\b/))) push('sum', 'Сложение в двоичной', { a: m[1], b: m[2] });
    if ((m = T.match(/(\d+)\s*\+\s*(\d+)\s*на\s*\d+-разрядн/))) push('sum', 'Сложение в двоичной', { a: (+m[1]).toString(2), b: (+m[2]).toString(2) });
    if (tp <= 2 && /(\d+)[- ]?бит|комбинаци|разных значений|диапазон|машинн[а-яё]* слово|двойн[а-яё]* слово/i.test(T) && !/single|double|half|плаваю/i.test(T)) { var nb2 = (T.match(/(\d+)[- ]?(?:бит|разрядн)/) || [])[1]; push('range', 'Сколько значений в n битах', { n: nb2 ? +nb2 : 16 }); }
    if (/\b(PROM|EPROM|EEPROM|ROM|Flash|BIOS|UEFI|MBR|Secure Boot)\b|ПЗУ|загрузочн|загрузк|загрузчик/i.test(both) && tp >= 9 && !/вектор|прерыван/i.test(T)) push('rom', 'ПЗУ и загрузка компьютера', { tab: /BIOS|UEFI|MBR|загрузк|загрузчик|загрузочн|Secure/i.test(T) ? 1 : 0 });
    /* --- Хэмминг без слова «Хэмминг» в тексте --- */
    if (/кодов[а-яё]* расстояни|code distance|бит[а-яё]* ч[её]тност|ч[её]тност/i.test(both) && !(/хэмминг|хемминг/i.test(T) && !/расстояни/i.test(T))) {
      var ws = T.match(/\b[01]{4,}\b/g); push('hdist', 'Расстояние Хэмминга и чётность', ws && ws.length > 1 ? { a: ws[0], b: ws[1] } : ws ? { a: ws[0], b: ws[0].replace(/./, function (c) { return c === '1' ? '0' : '1'; }) } : {});
    }
    if (/контрольн[а-яё]* бит|проверочн[а-яё]* бит/i.test(T) && !(has && has('ham'))) { var db = T.match(/(\d+)\s*бит[а-яё]* данных/); out.push({ tool: 'ham', label: 'Код Хэмминга', init: { bits: db ? '1'.repeat(Math.min(16, +db[1])) : '1001', enc: true } }); }
    if (/учебной модели/i.test(T) && (m = T.match(/\b(ADD|SUB|MUL)\s+(R\d)\s*,\s*(R\d)\b(?!\s*,)/i))) out.push({ tool: 'asm', label: '⚙ Учебная модель: ' + m[0], init: { code: '; Старт: R1=3 R2=4\n' + m[1].toUpperCase() + ' ' + m[2] + ', ' + m[2] + ', ' + m[3] } });
    if (/код[а-яё]*\s*\(\s*7\s*,\s*4\s*\)|синдром|принят[а-яё]* слово/i.test(T)) { var w7 = T.match(/\b([01]{7})\b/); if (!(has && has('ham'))) out.push({ tool: 'ham', label: 'Код Хэмминга', init: { bits: w7 ? w7[1] : '0110111', enc: false } }); }
    return out;
  }
  window.TRY_EXTRA = { tools: TOOLS2, find: find, B: B };
})();
