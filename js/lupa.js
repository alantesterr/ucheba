/* Лупа-переводчик (C++): держишь курсор на английском слове в вопросе или ответе 5 секунд —
   всплывает перевод только этого слова (или устойчивой фразы). Выключается в настройках или в «Моих словах».
   Слова копятся в «Моих словах» (st.lw), там тренировка.
   Словарь: data/cpp-dict.json (собирается dict.py из src/cpp/dict.txt). */
(function () {
  var L = window.LUPA = {}, st = C.st, $ = U.$, esc = U.esc, D = null, wait = null;
  var touch = false, tip = null, hl = null, cur = '', used = [], qKey = '', hadEn = false, saveT = 0;
  var AREA = '.qt, .pl, .ans, .arqt, .aro', SKIP = '.tr, pre, code, .k, kbd, .lupa-tip';
  st.lw = st.lw || {};
  function load() { if (D || wait) return wait; wait = fetch('data/cpp-dict.json?v=3').then(function (r) { return r.json(); }).then(function (j) { D = j; fetch('data/cpp-chunks.json?v=1').then(function (q) { return q.json(); }).then(function (c) { D.c = c; }).catch(function () {}); return j; }).catch(function () { wait = null; }); return wait; }
  function blocked() { return document.body.classList.contains('exam') && st.set.lupaEx === false; }
  
  /* ---- словарь: формы слова и составные имена ---- */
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
      if (r.k && !r.cmp) note(r);
    }
    tip.hidden = false; hl.hidden = false;
    hl.style.cssText = 'left:' + (h.rc.left - 2) + 'px;top:' + (h.rc.top - 1) + 'px;width:' + (h.rc.width + 4) + 'px;height:' + (h.rc.height + 2) + 'px';
    var tw = tip.offsetWidth, th = tip.offsetHeight, lx = Math.max(6, Math.min(innerWidth - tw - 6, h.rc.left + h.rc.width / 2 - tw / 2)), ty = h.rc.top - th - 8; if (ty < 6) ty = h.rc.bottom + 8;
    tip.style.left = lx + 'px'; tip.style.top = ty + 'px';
  }
  /* подсмотренное слово — в «Мои слова» (один раз на вопрос) */
  function note(r) {
    if (used.indexOf(r.k) >= 0) return; used.push(r.k);
    var o = st.lw[r.k] || (st.lw[r.k] = { n: 0, ok: 0 }); o.n++; o.t = Date.now(); o.tr = r.tr; if (r.ph) o.ph = 1;
    clearTimeout(saveT); saveT = setTimeout(C.save, 800);
  }
  /* перевод только по задержке: держишь курсор на слове 5 секунд — всплывает перевод. Выключается в настройках (st.set.lupaDw === false) */
  var raf = 0, mx = 0, my = 0, DWELL = 5000, dwId = '', dwT = 0, en = false;
  function dwellOk() { return en && st.set.lupaDw !== false && !blocked() && !touch; }
  function dwStop() { clearTimeout(dwT); dwT = 0; dwId = ''; hide(); }
  function dwell() {
    if (!dwellOk()) return dwStop(); if (!D) { load(); return; }
    var h = atPoint(mx, my), id = h ? h.w + '@' + h.a : '';
    if (id === dwId) return; dwStop(); if (!h) return; dwId = id;
    dwT = setTimeout(function () { var g = atPoint(mx, my); if (!g || g.w + '@' + g.a !== dwId || !dwellOk()) return; show(g); }, DWELL);
  }
  document.addEventListener('mousemove', function (e) {
    mx = e.clientX; my = e.clientY; if (touch || raf) return;
    raf = requestAnimationFrame(function () { raf = 0; dwell(); });
  }, true);
  document.addEventListener('pointerdown', function (e) { touch = e.pointerType === 'touch' || e.pointerType === 'pen'; }, true);
  addEventListener('scroll', dwStop, true);

  /* следим, есть ли на экране вопрос C++ на английском; новый вопрос — новый список подсмотренного */
  function ui() {
    var q = document.querySelector('.bb .qt, #app .qt, .arqt'); en = !!q && /[A-Za-z]{3,}\s+[A-Za-z]{2,}/.test(q.textContent) && cppNow();
    if (!en) dwStop();
    var k = q ? q.textContent.slice(0, 90) : ''; if (k !== qKey) { qKey = k; used = []; hadEn = en; dwStop(); }
  }
  function cppNow() { return /cpp/.test(location.hash); }
  setInterval(ui, 500);

  /* после ответа репетитор про лупу ничего не говорит (ни «подсмотрел», ни «без лупы») — слова копятся в «Моих словах» молча */
  L.after = function () {
    if (hadEn && !used.length && !st.set.ru) st.lwNo = (st.lwNo || 0) + 1;
    return null;
  };

  /* ---- 📒 Мои слова + тренировка ---- */
  L.book = function () {
    hide(); load().then(function () {
      var ks = Object.keys(st.lw).sort(function (a, b) { return st.lw[b].n - st.lw[a].n || st.lw[b].t - st.lw[a].t; });
      var html = ks.length ? '<p class="mut sm">Сколько раз подсмотрел — справа. Слова, которые смотришь чаще, идут в тренировку первыми.</p>' +
        '<div class="lw-list">' + ks.map(function (k) { var o = st.lw[k]; return '<div class="lw-r' + (o.ok >= 3 ? ' known' : '') + '"><b>' + esc(k) + '</b><span>' + esc(o.tr || '') + '</span><em>×' + o.n + (o.ok >= 3 ? ' ✓' : '') + '</em></div>'; }).join('') + '</div>' +
        (ks.length >= 4 ? '<button class="btn p w" id="lwGo">🎯 Тренировка: 10 слов</button>' : '<p class="mut sm">Подсмотри хотя бы 4 слова — откроется тренировка.</p>')
        : '<p>Пока пусто. В тесте C++ задержи курсор на английском слове 5 секунд — всплывёт перевод, а слово запишется сюда.</p>';
      html += '<label class="lw-ex"><input type="checkbox" id="lwDw"' + (st.set.lupaDw === false ? '' : ' checked') + '> Перевод слова, если задержать на нём курсор 5 секунд</label>';
      html += '<label class="lw-ex"><input type="checkbox" id="lwEx"' + (st.set.lupaEx === false ? '' : ' checked') + '> …и на пробном экзамене тоже</label>';
      var d = U.dlg('📒 Мои слова' + (ks.length ? ' · ' + ks.length : ''), html); d.classList.add('lw-dlg');
      $('#lwEx', d).onchange = function () { st.set.lupaEx = this.checked; C.save(); };
      $('#lwDw', d).onchange = function () { st.set.lupaDw = this.checked; C.save(); };
      var g = $('#lwGo', d); if (g) g.onclick = function () { d.close(); drill(ks); };
    });
  };
  function drill(ks) {
    var pool = ks.filter(function (k) { return (st.lw[k].ok || 0) < 3; }); if (pool.length < 4) pool = ks.slice();
    pool = pool.slice(0, 20).sort(function () { return Math.random() - .5; }).slice(0, 10);
    var i = 0, good = 0, d = U.dlg('🎯 Слова', '<div id="lwQ"></div>'); d.classList.add('lw-dlg');
    var pick = function (k) { var o = st.lw[k], t = (o && o.tr) || (D.w[k] || D.p[k] || [''])[0]; return String(t).split(/\s[·|]\s/)[0]; };
    function step() {
      var box = $('#lwQ', d); if (!box) return;
      if (i >= pool.length) { box.innerHTML = '<p class="lw-big">' + good + ' из ' + pool.length + '</p><p>' + (good === pool.length ? 'Отлично! Эти слова уже твои.' : 'Неверные слова вернутся в следующий раз.') + '</p><button class="btn p w" id="lwAgain">Ещё 10</button>'; $('#lwAgain', d).onclick = function () { d.close(); drill(Object.keys(st.lw).sort(function (a, b) { return st.lw[b].n - st.lw[a].n; })); }; return; }
      var k = pool[i], right = pick(k), opts = [right], all = Object.keys(st.lw).concat(Object.keys(D.w).slice(0, 600));
      while (opts.length < 4) { var o = pick(all[Math.floor(Math.random() * all.length)]) || ''; if (o && opts.indexOf(o) < 0) opts.push(o); }
      opts.sort(function () { return Math.random() - .5; });
      box.innerHTML = '<p class="mut sm">' + (i + 1) + ' из ' + pool.length + '</p><p class="lw-big">' + esc(k) + '</p><div class="lw-opts">' + opts.map(function (o) { return '<button class="btn">' + esc(o) + '</button>'; }).join('') + '</div>';
      [].forEach.call(box.querySelectorAll('.lw-opts button'), function (b) {
        b.onclick = function () {
          var ok = b.textContent === right, o = st.lw[k]; o.ok = ok ? (o.ok || 0) + 1 : 0; if (ok) good++; C.save();
          [].forEach.call(box.querySelectorAll('.lw-opts button'), function (x) { x.disabled = true; if (x.textContent === right) x.classList.add('p'); else if (x === b) x.classList.add('bad'); });
          setTimeout(function () { i++; step(); }, ok ? 450 : 1300);
        };
      });
    }
    load().then(step);
  }
})();
