/* 📗 Лекция сбоку во время теста по C++: белая панель справа, открывается на месте, о котором вопрос.
   Сама лекция — cpp-lekciya.html?panel=1; куда прокрутить, говорим ей через postMessage. */
(function () {
  'use strict';
  var URL0 = 'cpp-lekciya.html', P = null, F = null, LAST = null, READY = false;
  function T() { var t = window.PT && PT.S.T; return t && !t.done ? t : null; }
  function cur() { var t = T(); return t ? t.it[t.i] : null; }
  function send() { if (F && READY && LAST) F.contentWindow.postMessage({ lek: 1, t: LAST.q.t, q: [LAST.q.q].concat(LAST.q.v.map(function (v) { return v[0]; })).join(' ') }, '*'); }
  function mark() { if (window.PTH && PTH.used) PTH.used('lec'); }
  function open(x) {
    x = x || cur(); var t = T(); if (t && t.ct) return;   /* в контрольной подсказок нет */
    LAST = x;
    if (P) return send();
    READY = false; P = document.createElement('aside'); P.className = 'lek'; P.setAttribute('aria-label', 'Лекция');
    P.innerHTML = '<div class="lek-h"><b>📗 Лекция</b><button type="button" data-a="here">К этому вопросу</button><a href="' + URL0 + (x ? '#t' + x.q.t : '') + '" target="_blank" rel="noopener">Целиком</a><a href="cpp-karta.html" target="_blank" rel="noopener">🗺 Карта</a><button type="button" data-a="x" aria-label="Закрыть лекцию">✕</button></div><iframe title="Лекция по C++ Builder" src="' + URL0 + '?panel=1' + (x ? '#t' + x.q.t : '') + '"></iframe>';
    document.body.appendChild(P); document.documentElement.classList.add('lek-on');
    F = P.querySelector('iframe'); F.onload = function () { READY = true; send(); };
    P.onclick = function (e) { var b = e.target.closest('[data-a]'); if (!b) return; if (b.getAttribute('data-a') === 'x') close(); else { LAST = cur() || LAST; send(); } };
    if (x) mark();
    /* окно стало уже: вернуть вопрос на экран */
    setTimeout(function () { var q = document.querySelector('.qtbl'); if (q && x) window.scrollTo(0, Math.max(0, q.getBoundingClientRect().top + window.scrollY - 190)); }, 60);
  }
  function close() { if (P) P.remove(); P = F = LAST = null; document.documentElement.classList.remove('lek-on'); }
  /* следующий вопрос: открытая лекция сама переходит к его теме */
  function sync(x) { var t = T(); if (!P) return; if (!t || t.ct) return close(); x = t.all ? null : x || cur(); if (!x || x === LAST) return; LAST = x; send(); if (x.a == null) mark(); }
  document.addEventListener('click', function (e) { if (!e.target.closest || !e.target.closest('[data-lek]')) return; e.preventDefault(); if (P) close(); else open(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && P && !document.querySelector('.mdl,.rf,.pth-p')) close(); });
  window.LEK = { open: open, close: close, sync: sync };
})();
