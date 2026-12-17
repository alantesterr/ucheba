/* 🔍 Лупа для тестов курса ООП (как в библиотеке «Учёба», js/lupa.js): задержи курсор на английском слове
   в вопросе или варианте ~2 секунды — всплывёт перевод только этого слова. Словарь: ../data/cpp-dict.json.
   На телефоне: долгое нажатие на слово. */
(function () {
  'use strict';
  var D = null, wait = null, tip = null, hl = null, cur = '';
  var AREA = '.qz .q .pe, .qz .oe', SKIP = '.pr, .or, pre, .lupa-tip, .w';
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function load() { if (D || wait) return wait; wait = fetch('../data/cpp-dict.json?v=3').then(function (r) { return r.json(); }).then(function (j) { D = j; fetch('../data/cpp-chunks.json?v=1').then(function (q) { return q.json(); }).then(function (c) { D.c = c; }).catch(function () {}); return j; }).catch(function () { wait = null; }); return wait; }
  var SUF = [['ies', 'y'], ['ied', 'y'], ['es', ''], ['s', ''], ['ed', ''], ['ed', 'e'], ['d', ''], ['ing', ''], ['ing', 'e'], ['ly', ''], ['ily', 'y'], ['er', ''], ['est', ''], ['ment', ''], ['ness', '']];
  function lem(w) {
    var W = D.w; w = w.toLowerCase(); if (W[w]) return w; if (/'s$/.test(w) && W[w.slice(0, -2)]) return w.slice(0, -2);
    for (var i = 0; i < SUF.length; i++) { var s = SUF[i]; if (w.length - s[0].length < 2 || w.slice(-s[0].length) !== s[0]) continue; var x = w.slice(0, -s[0].length) + s[1]; if (W[x]) return x; if (x.length > 2 && x.slice(-1) === x.slice(-2, -1) && W[x.slice(0, -1)]) return x.slice(0, -1); }
    return null;
  }
  var PRE = { t: 'класс VCL', cl: 'цвет', cr: 'вид курсора', ss: 'клавиша/кнопка (Shift-состояние)', ak: 'якорь', ta: 'выравнивание текста', ws: 'состояние окна', bs: 'стиль рамки', fs: 'стиль формы', mb: 'кнопка мыши', al: 'выравнивание', po: 'позиция' };
  function parts(w) { return w.match(/[A-Z]+(?=[A-Z][a-z])|[A-Z]?[a-z]+|[A-Z]+|\d+/g) || [w]; }
  function look(w, text, a) {
    var lw = w.toLowerCase(), low = text.toLowerCase(), P = D.p, best = null;
    Object.keys(P).forEach(function (p) {
      if ((' ' + p + ' ').indexOf(' ' + lw + ' ') < 0 && p.split(/[ -]/).indexOf(lw) < 0) return;
      var i = -1; while ((i = low.indexOf(p, i + 1)) >= 0) { var ok = (!i || !/[a-z]/.test(low[i - 1])) && !/[a-z]/.test(low[i + p.length] || ''); if (ok && a >= i && a <= i + p.length && (!best || p.length > best.length)) best = p; }
    });
    if (best) return { k: best, w: best, tr: P[best][0], n: P[best][1] || '', ph: 1 };
    var b = lem(w); if (b) return { k: b, w: w, b: b !== lw ? b : '', tr: D.w[b][0], n: D.w[b][1] || '' };
    var ps = parts(w);
    if (ps.length > 1) {
      var out = [], miss = 0; ps.forEach(function (x, i) { var y = lem(x); if (y) out.push(x + ' — ' + D.w[y][0].split(/[,;(|]/)[0].trim()); else if (!i && PRE[x.toLowerCase()]) out.push(x + ' — ' + PRE[x.toLowerCase()]); else if (/^\d+$/.test(x)) out.push(x); else { miss++; out.push(x + ' — ?'); } });
      if (miss < ps.length) return { k: lw, w: w, tr: out.join(' · '), n: 'имя из C++ Builder, собрано из частей', cmp: 1 };
    }
    return { k: '', w: w, tr: w.length < 3 ? 'имя в коде (переменная или буква), не слово' : 'нет в словаре', n: w.length < 3 ? '' : 'возможно, имя из кода или опечатка в варианте', none: 1 };
  }

  /* ---- что под курсором ---- */
  function atPoint(x, y) {
    var node, off; if (document.caretPositionFromPoint) { var p = document.caretPositionFromPoint(x, y); if (!p) return null; node = p.offsetNode; off = p.offset; } else if (document.caretRangeFromPoint) { var r = document.caretRangeFromPoint(x, y); if (!r) return null; node = r.startContainer; off = r.startOffset; } else return null;
    if (!node || node.nodeType !== 3) return null; var el = node.parentElement; if (!el || !el.closest(AREA) || el.closest(SKIP)) return null;
    var t = node.data, s = off, e = off, isW = function (c) { return /[A-Za-z']/.test(c || ''); };
    if (!isW(t[s]) && isW(t[s - 1])) s = e = off - 1; if (!isW(t[s])) return null;
    while (s > 0 && isW(t[s - 1])) s--; while (e < t.length && isW(t[e])) e++;
    var w = t.slice(s, e).replace(/^'+|'+$/g, ''); if (!/[A-Za-z]/.test(w)) return null;
    var rg = document.createRange(); rg.setStart(node, s); rg.setEnd(node, e); var rc = rg.getBoundingClientRect();
    if (x < rc.left - 2 || x > rc.right + 2 || y < rc.top - 2 || y > rc.bottom + 2) return null;
    var box = el.closest(AREA), all = box.textContent, before = 0, it = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), n; while ((n = it.nextNode()) && n !== node) before += n.data.length;
    return { w: w, rc: rc, text: all, a: before + s };
  }
function lupaCh(text,a,w,r,lem,W,esc,CH){/* слово + связка (кусок 2–8 слов, в котором стоит слово) из data/cpp-chunks.json */var o='',lw=w.toLowerCase();if(r.w&&/[ -]/.test(r.w)&&r.w.toLowerCase()!==lw){var b=lem(w),t0=b&&W[b]?String(W[b][0]).split(/[,;(|]/)[0].trim():'';if(t0)o+='<small class="lw">'+esc(w)+' — '+esc(t0)+'</small>'}if(!CH)return o;var re=/[A-Za-z0-9_][A-Za-z0-9_+#'\u2019\-]*(?:\(\))?/g,m,T=[],k=-1;while((m=re.exec(text))){T.push([m.index,m.index+m[0].length]);if(m.index<=a&&a<m.index+m[0].length)k=T.length-1}if(k<0)return o;var nm=function(s){return s.toLowerCase().replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/`/g,'').replace(/\s+/g,' ').trim()},ph=r.w?nm(r.w):'',bi=-1,bj=-1,bs='';for(var i=Math.max(0,k-7);i<=k;i++)for(var j=Math.max(k,i+1);j<T.length&&j-i<8;j++){var s=nm(text.slice(T[i][0],T[j][1]));if(CH[s]&&s!==ph&&(bi<0||j-i>bj-bi)){bi=i;bj=j;bs=s}}if(bi>=0)o+='<small class="nb">связка: <em>'+esc(text.slice(T[bi][0],T[bj][1]).replace(/\s+/g,' '))+'</em> — '+esc(CH[bs])+'</small>';return o}
  function hide() { if (tip) tip.hidden = true; if (hl) hl.hidden = true; cur = ''; }
  function show(h) {
    if (!tip) { tip = document.createElement('div'); tip.className = 'lupa-tip'; tip.setAttribute('role', 'tooltip'); document.body.appendChild(tip); hl = document.createElement('div'); hl.className = 'lupa-hl'; document.body.appendChild(hl); }
    var r = look(h.w, h.text, h.a), id = h.w + '@' + h.a;
    if (id !== cur) {
      cur = id; tip.className = 'lupa-tip' + (r.none ? ' none' : '');
      tip.innerHTML = '<b>' + esc(r.w) + '</b>' + (r.b ? '<i> → ' + esc(r.b) + '</i>' : '') + '<span>' + esc(r.tr) + '</span>' + (r.n ? '<small>' + esc(r.n) + '</small>' : '') + lupaCh(h.text, h.a, h.w, r, lem, D.w, esc, D.c);
    }
    tip.hidden = false; hl.hidden = false;
    hl.style.cssText = 'left:' + (h.rc.left - 2) + 'px;top:' + (h.rc.top - 1) + 'px;width:' + (h.rc.width + 4) + 'px;height:' + (h.rc.height + 2) + 'px';
    var tw = tip.offsetWidth, th = tip.offsetHeight, lx = Math.max(6, Math.min(innerWidth - tw - 6, h.rc.left + h.rc.width / 2 - tw / 2)), ty = h.rc.top - th - 8; if (ty < 6) ty = h.rc.bottom + 8;
    tip.style.left = lx + 'px'; tip.style.top = ty + 'px';
  }
  var raf = 0, mx = 0, my = 0, DWELL = 2000, dwId = '', dwT = 0, touch = false;
  function on() { return localStorage.getItem('oop-lupa') !== '0' && document.querySelector('.qz'); }
  function dwStop() { clearTimeout(dwT); dwT = 0; dwId = ''; hide(); }
  function dwell() {
    if (!on()) return dwStop(); if (!D) { load(); return; }
    var h = atPoint(mx, my), id = h ? h.w + '@' + h.a : '';
    if (id === dwId) return; dwStop(); if (!h) return; dwId = id;
    dwT = setTimeout(function () { var g = atPoint(mx, my); if (!g || g.w + '@' + g.a !== dwId || !on()) return; show(g); }, DWELL);
  }
  document.addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; if (touch || raf) return; raf = requestAnimationFrame(function () { raf = 0; dwell(); }); }, true);
  /* телефон: долгое нажатие на слово (0,6 с) */
  var lp = 0;
  document.addEventListener('pointerdown', function (e) {
    touch = e.pointerType === 'touch' || e.pointerType === 'pen'; if (!touch || !on()) return; clearTimeout(lp);
    var x = e.clientX, y = e.clientY; load();
    lp = setTimeout(function () { if (!D) return; var g = atPoint(x, y); if (g) { show(g); setTimeout(hide, 3500); } }, 600);
  }, true);
  document.addEventListener('pointerup', function () { clearTimeout(lp); }, true);
  addEventListener('scroll', dwStop, true);
  window.OOP_LUPA = { load: load, set: function (v) { localStorage.setItem('oop-lupa', v ? '1' : '0'); if (!v) dwStop(); }, get: function () { return localStorage.getItem('oop-lupa') !== '0'; } };
})();
