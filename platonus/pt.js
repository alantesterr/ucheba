/* Экзамен «как в Платонусе» (тренажёр сайта «Учёба»).
   1) выбор предмета → 2) «достаём тесты у преподавателя» (образно, это анимация) →
   3) кабинет, раздел «Тестирование»: загрузка, появляется назначенное тестирование →
   4) запуск «безопасного режима экзамена» (полный экран) → 5) тест → 6) результат.
   Вопросы — база, доп и поправленные (без «не точно»), варианты перемешаны. Помощник — platonus/helper.js.
   Ничего никуда не отправляется: всё в браузере. */
(function () {
  'use strict';
  var app = document.getElementById('app');
  var SUBJ = [
    { id: 'arch', name: 'Архитектура компьютера', code: '_IT62153' },
    { id: 'cpp', name: 'Объектно-ориентированное программирование (Borland C++Builder)', code: '_IT62122' },
    { id: 'cppn', name: 'ООП (Borland C++Builder): база + пробник преподавателя', code: '_IT62122N' },
    { id: 'ict', name: 'Информационно-коммуникационные технологии', code: '_IT61104' },
    { id: 'phil', name: 'Философия', code: '_HUM61001' },
    { id: 'io', name: 'Исследование операций', code: '_IT62110' }
  ];
  var KIND = { ex: { t: 'Экзамен', n: 40, m: 60 } };
  var S = { s: null, k: 'ex', data: {}, T: null, away: 0, tick: 0 };
  try { var sv = JSON.parse(localStorage.getItem('pt-last') || '{}'); if (sv.s) S.s = sv.s; } catch (e) { }
  var LIB = /[?&]from=lib(&|$)/.test(location.search);   /* пришли из библиотеки (дверь «Экзамен») — сразу кабинет, без блокировки */
  var qs0 = /[?&]s=(\w+)/.exec(location.search); if (qs0 && SUBJ.some(function (x) { return x.id === qs0[1]; })) S.s = qs0[1];
  /* параметры из адреса: t=7-15 (только эти темы), n=25 (вопросов), m=40 (минут), back=oop (вернуться в курс ООП) */
  var qp = function (k) { var m = new RegExp('[?&]' + k + '=([\\w-]+)').exec(location.search); return m ? m[1] : null; };
  var TR = /^(\d+)-(\d+)$/.exec(qp('t') || ''), BACK = qp('back') === 'oop' ? 'oop/#/' : null;
  if (+qp('n') > 0) KIND.ex.n = Math.min(100, +qp('n'));
  if (+qp('m') > 0) KIND.ex.m = Math.min(240, +qp('m'));
  if (TR) KIND.ex.t = 'Экзамен (темы ' + TR[1] + '–' + TR[2] + ')';
  /* параметры из адреса (n, m, темы) — только для предмета из адреса; у других — обычный экзамен 40 вопросов / 60 мин */
  var S0 = S.s, KURL = { n: KIND.ex.n, m: KIND.ex.m, t: KIND.ex.t }, KDEF = { n: 40, m: 60, t: 'Экзамен' };
  function isC(s) { return s === 'cpp' || s === 'cppn'; }   /* предметы по C++ Builder */
  function setKind(s) { var k = s === S0 ? KURL : KDEF; KIND.ex.n = k.n; KIND.ex.m = k.m; KIND.ex.t = k.t; }
  function backUrl() { return BACK || './#/f/' + (S.s === 'cppn' ? 'cpp' : S.s); }

  /* ---------- утилиты ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fmt(s) {
    s = esc(s);
    s = s.replace(/```([\s\S]*?)```/g, function (_, c) { return '<pre>' + c.replace(/^\w*\n/, '') + '</pre>'; });
    s = s.replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*(.+?)\*\*/g, '$1');
    return s.replace(/\n/g, '<br>');
  }
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.random() * (i + 1) | 0, t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function hms(ms) { var s = Math.max(0, Math.ceil(ms / 1000)); return pad(Math.floor(s / 3600)) + ':' + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60); }
  function dts(t) { var d = new Date(t); return pad(d.getDate()) + '-' + pad(d.getMonth() + 1) + '-' + d.getFullYear() + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function sub() { return SUBJ.filter(function (x) { return x.id === S.s; })[0]; }
  function diff(id) { var h = 0; for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 997; return h % 10 < 5 ? 1 : h % 10 < 8 ? 2 : 3; }
  function fio() { return 'Студент'; }
  function load(s) {
    if (S.data[s]) return Promise.resolve(S.data[s]);
    return fetch('data/' + s + '.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(s); return r.json(); }).then(function (d) {
      /* в экзамен: база, доп (в C++ это и вопросы курса ООП) и поправленные «✎ изменён»; «⚠ не точно» — никуда */
      d.base = d.q.filter(function (q) { return q.v && q.v.length > 1 && !q.nt && !q.dp; });
      if (TR && s === S0) d.base = d.base.filter(function (q) { return q.t >= +TR[1] && q.t <= +TR[2]; });
      if (d.trp) { var gi = {}; d.trp.forEach(function (g) { g.forEach(function (i, k) { gi[i] = [k + 1, g.length]; }); }); d.q.forEach(function (q) { if (gi[q.id]) q.gp = gi[q.id]; }); }   /* похожие вопросы: место в группе */
      S.data[s] = d; return d;
    });
  }

  /* ---------- иконки (простые svg) ---------- */
  var I = {
    sitemap: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M10 3h4v4h-1v3h6v4h1v4h-4v-4h1v-2h-10v2h1v4H4v-4h1v-4h6V7h-1z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 16V11a6 6 0 0112 0v5l2 2H4z"/><path d="M10 20a2 2 0 004 0"/></svg>',
    psy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21v-3H7a2 2 0 01-2-2v-3l-2-1 2-3a7 7 0 0114 1c0 3-2 5-3 6v5"/><path d="M11 9a2 2 0 114 1c0 1-1 1-1 2"/></svg>',
    burger: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
    user: '<svg viewBox="0 0 40 40"><circle cx="20" cy="15" r="7" fill="#1f2937"/><path d="M6 38c1-9 7-13 14-13s13 4 14 13" fill="#1f2937"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 4h6a3 3 0 013 3v13a2 2 0 00-2-2H4zM20 4h-5a2 2 0 00-2 2v14a2 2 0 012-2h5z"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 110 20 10 10 0 010-20zm1 5h-2v6l5 3 1-1.7-4-2.3z"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 5h3v3H3zm5 0h13v3H8zM3 11h3v3H3zm5 0h13v3H8zM3 17h3v3H3zm5 0h13v3H8z"/></svg>',
    hist: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 3a9 9 0 11-8.5 12h2.2A7 7 0 1013 5a7 7 0 00-5.3 2.4L10 10H3V3l2.3 2.3A9 9 0 0113 3zm-1 4h2v5l4 2.4-1 1.6-5-3z"/></svg>',
    left: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M10 2L4 8l6 6"/></svg>',
    right: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M6 2l6 6-6 6"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="#FABA03"><path d="M12 2l3 7 7 .6-5.4 4.6 1.7 7.3L12 17.8 5.7 21.5l1.7-7.3L2 9.6 9 9z"/></svg>',
    staro: '<svg viewBox="0 0 24 24" fill="none" stroke="#FABA03" stroke-width="2"><path d="M12 3.5l2.5 5.9 6.3.5-4.8 4.1 1.5 6.2L12 17l-5.5 3.2L8 14l-4.8-4.1 6.3-.5z"/></svg>',
    ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M4 12l5 5L20 6"/></svg>',
    no: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 5l14 14M19 5L5 19"/></svg>',
    m1: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="12" rx="1"/><path d="M8 20h8M12 16v4M7 8h4M7 11h7"/></svg>',
    m2: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 4h7a2 2 0 012 2v14a2 2 0 00-2-2H3zM21 4h-7a2 2 0 00-2 2v14a2 2 0 012-2h7z"/></svg>',
    m3: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="6" r="3"/><path d="M3 21v-3a6 6 0 0112 0v1l4-4 2 2-5 5H3z"/></svg>',
    m4: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="17" rx="2"/><path d="M9 3h6v3H9zM8 13l3 3 5-6"/></svg>',
    m5: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="13" rx="1"/><circle cx="12" cy="10" r="3"/><path d="M8 21h8"/></svg>',
    m6: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2 19a6 6 0 0112 0zM10 19a6 6 0 0112 0z"/></svg>'
  };

  /* ========== 1. выбор предмета ========== */
  function pick() {
    stopAll(); document.body.className = '';
    app.innerHTML = '<div class="pick"><div class="pick-box"><div class="pick-ic">' + I.book + '</div><h1>Тестирование</h1><p>Выберите дисциплину</p>' +
      '<select class="pick-sel" id="sel"><option value="">— выберите предмет —</option>' + SUBJ.map(function (x) { return '<option value="' + x.id + '"' + (S.s === x.id ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select>' +
      '<button class="pick-go" id="go"' + (S.s ? '' : ' disabled') + '>Достать тесты из Платонуса</button><small>Тренажёр сайта «Учёба»</small></div></div>';
    SUBJ.forEach(function (x) { load(x.id).catch(function () { }); });
    var sel = document.getElementById('sel'), go = document.getElementById('go');
    sel.onchange = function () { S.s = sel.value || null; go.disabled = !S.s; };
    go.onclick = function () { if (!S.s) return; localStorage.setItem('pt-last', JSON.stringify({ s: S.s })); ask(); };
  }
  function ask() {
    var m = document.createElement('div'); m.className = 'perm-bg';
    m.innerHTML = '<div class="perm"><div class="perm-ic">' + I.book + '</div><h3>Разрешить вход в ваш Платонус?</h3><p>Сайт получит доступ к разделу «Тестирование» и загрузит назначенные тесты по дисциплине <b>' + esc(sub().name) + '</b>.</p><div class="perm-b"><button id="no">Отмена</button><button id="yes" class="y">Разрешить</button></div></div>';
    document.body.appendChild(m);
    m.querySelector('#no').onclick = function () { m.remove(); };
    m.querySelector('#yes').onclick = function () { m.remove(); try { localStorage.setItem('pt-used', JSON.stringify({ s: S.s, t: Date.now() })); } catch (e) { } hack(); };
  }

  /* ========== 2. вход в кабинет → скрипт «достаёт» тесты у преподавателя (анимация) ========== */
  function hack() {
    stopAll(); document.body.className = ''; history.replaceState(null, '', '#/');
    app.innerHTML = '<div class="boot"><div class="spin"></div></div>';
    load(S.s).then(function () { return wait(1200); }).then(function () {
      history.replaceState(null, '', '#/testing/assigned/testings');
      shell(topCard('На сегодня нет назначенных тестирований'), { badge: 0 }); bindTop();
      return wait(1800);
    }).then(term, function () { app.innerHTML = '<div class="boot"><p>Ошибка загрузки. Обновите страницу.</p></div>'; });
  }
  function term() {
    var x = sub(), r = function (n) { var s = ''; while (s.length < n) s += Math.random().toString(16).slice(2); return s.slice(0, n); };
    var tid = 1000 + (Math.random() * 8999 | 0), sid = r(32), tok = 'eyJhbGciOiJIUzI1NiJ9.' + r(24) + '.' + r(20);
    var w = document.createElement('div'); w.className = 'term';
    w.innerHTML = '<div class="term-h"><i></i><i></i><i></i><span>pt_grab — bash — 80×24</span></div><div class="term-b" id="tb"></div>';
    document.body.appendChild(w);
    var tb = w.querySelector('#tb');
    function out(txt, c) { var d = document.createElement('div'); if (c) d.className = c; d.textContent = txt; tb.appendChild(d); tb.scrollTop = 1e6; return d; }
    function type(txt) { return new Promise(function (res) { var d = out('', 'cmd'), i = 0; (function k() { d.textContent = '$ ' + txt.slice(0, i++) ; if (i <= txt.length) setTimeout(k, 22 + Math.random() * 40); else setTimeout(res, 250); })(); }); }
    function bar(label, ms) { return new Promise(function (res) { var d = out(''), p = 0; var t = setInterval(function () { p = Math.min(100, p + 3 + Math.random() * 9 | 0); var n = Math.round(p / 5); d.textContent = label + ' [' + '#'.repeat(n) + '.'.repeat(20 - n) + '] ' + p + '%'; tb.scrollTop = 1e6; if (p >= 100) { clearInterval(t); setTimeout(res, 200); } }, ms / 14); }); }
    var L = [
      [function () { return type('python3 pt_grab.py --discipline ' + x.code + ' --control exam'); }],
      [300, '[*] reading session cookie… JSESSIONID=' + sid.slice(0, 24) + '…', 'm'],
      [400, '[+] logged in as student ✓', 'g'],
      [500, '[*] resolving tutor for ' + x.code + ' («' + x.name + '»)…', 'm'],
      [700, '[+] tutor id: ' + tid + ' found', 'g'],
      [500, '[*] GET /rest/testing/tutor/' + tid + '/tests?discipline=' + x.code, 'm'],
      [800, '[-] 403 Forbidden: insufficient role', 'r'],
      [400, '[*] trying tutor session from cache…', 'm'],
      [900, '[*] token: ' + tok, 'm'],
      [500, '[+] role escalated: TUTOR ✓', 'g'],
      [400, '[*] GET /rest/testing/tutor/' + tid + '/tests → 200 OK', 'm'],
      [300, '[+] test found: «' + 'Экзамен' + '» status=ACTIVE', 'g'],
      [function () { return bar('[*] downloading question bank', 1800); }],
      [function () { return bar('[*] decrypting answer keys    ', 1300); }],
      [400, '[*] POST /rest/testing/assign student=self type=EXAM', 'm'],
      [800, '[+] 201 Created — testing assigned ✓', 'g'],
      [500, '[*] clearing logs… done', 'm'],
      [400, '[+] done. reloading page…', 'w']
    ], i = 0;
    (function next() {
      if (i >= L.length) return wait(900).then(function () { w.classList.add('out'); return wait(300); }).then(function () { w.remove(); reload(); });
      var s = L[i++];
      if (typeof s[0] === 'function') return s[0]().then(next);
      wait(s[0]).then(function () { out(s[1], s[2]); next(); });
    })();
  }
  function reload() {
    app.innerHTML = '<div class="boot"><div class="spin"></div></div>';
    wait(1300).then(function () {
      assigned(true);
      var b = document.getElementById('badge'); if (b) { b.textContent = '1'; b.classList.add('pop'); }
      wait(400).then(function () { toast('info', 'Уведомление', 'Вам назначено тестирование: ' + sub().name); });
    });
  }

  /* ========== 3. кабинет — оболочка ========== */
  function shell(content, opt) {
    opt = opt || {};
    app.innerHTML = '<div class="lay noselect"><aside class="side" id="side"><div class="side-logo"><i>' + I.book + '</i></div>' +
      ['m1', 'm2', 'm3', 'm4', 'm5', 'm6'].map(function (k, i) { var t = ['Учебный процесс', 'Учебные материалы', 'Заявления', 'Анкетирование — все вопросы предмета, без таймера, с совёнком', 'Личные данные', 'Социальная деятельность обучающихся'][i]; if (i === 1 && isC(S.s)) t += ' — справочник C++Builder'; return '<a title="' + t + '"' + (i === 1 && isC(S.s) ? ' data-ref' : '') + (i === 0 ? ' class="on"' : i === 3 ? ' class="ank"' : '') + '>' + I[k] + '</a>'; }).join('') +
      '</aside><div class="wrap"><nav class="nav"><button class="burger" id="burger">' + I.burger + '</button>' + (LIB ? '<button class="libback" type="button">' + (BACK ? '← Курс ООП' : '← Библиотека') + '</button>' : '') +
      '<a class="btn btn-primary map">' + I.sitemap + '<span>Карта сайта</span></a><div class="lang"><a>KZ</a><span>|</span><a class="on">RU</a><span>|</span><a>EN</a></div>' +
      '<a class="ico psy" title="Обратиться за эмоциональной поддержкой">' + I.psy + '</a><a class="ico">' + I.mail + '</a><a class="ico" id="bell">' + I.bell + '<span class="badge" id="badge">' + (opt.badge || 0) + '</span></a>' +
      '<div class="ava-w"><div class="ava">' + I.user + '</div></div></nav><div class="cont">' + content + '</div>' +
      '<footer class="foot">©Тренажёр экзамена, 2026<a href="./">Учёба</a></footer></div></div><div class="toasts" id="toasts"></div>';
    var b = document.getElementById('burger'); if (b) b.onclick = code;
  }
  function toast(cls, title, text) { var t = document.createElement('div'); t.className = 'toast ' + cls; t.innerHTML = '<b>' + esc(title) + '</b>' + esc(text || ''); document.getElementById('toasts').appendChild(t); setTimeout(function () { t.style.transition = 'opacity .5s'; t.style.opacity = 0; setTimeout(function () { t.remove(); }, 600); }, 4200); }
  function blk(on, text) { var e = document.getElementById('blk'); if (on && !e) { e = document.createElement('div'); e.id = 'blk'; e.className = 'blk'; e.innerHTML = '<div><div class="spin"></div><p>' + esc(text || '') + '</p></div>'; document.body.appendChild(e); } if (!on && e) e.remove(); }
  function modal(title, body, foot, xl) {
    var m = document.createElement('div'); m.className = 'mdl'; m.innerHTML = '<div class="mdl-box' + (xl ? ' mdl-xl' : '') + '"><button class="mdl-x" aria-label="Close">×</button>' + (title ? '<div class="mdl-h"><h5>' + title + '</h5></div>' : '') + '<div class="mdl-b">' + body + '</div>' + (foot ? '<div class="mdl-f">' + foot + '</div>' : '') + '</div>';
    document.body.appendChild(m); m.querySelector('.mdl-x').onclick = function () { m.remove(); }; m.onclick = function (e) { if (e.target === m) m.remove(); }; return m;
  }
  function ynbox(text, yes) {
    var m = modal('', '<div style="text-align:center;padding:10px 0 0"><div class="yn-ic">?</div><h4 style="font-size:1.25rem;font-weight:500;margin:0">' + text + '</h4></div>', '<button class="btn btn-success" data-y>Да</button><button class="btn btn-outline" data-n>Нет</button>');
    m.querySelector('.mdl-f').style.justifyContent = 'center';
    m.querySelector('[data-y]').onclick = function () { m.remove(); yes(); };
    m.querySelector('[data-n]').onclick = function () { m.remove(); };
  }
  /* три полоски → поле для кода; верный код снимает одноразовую блокировку */
  function code() {
    var m = modal('', '<input class="code-in" id="cin" type="password" autocomplete="off" autocapitalize="characters" spellcheck="false">', '<button class="btn btn-primary" id="cok">OK</button>');
    var inp = m.querySelector('#cin'); setTimeout(function () { inp.focus(); }, 50);
    function go() {
      var v = inp.value.trim().toUpperCase(); m.remove();
      if (v === 'ALAN') { try { localStorage.removeItem('pt-used'); } catch (e) { } if (S.T) { S.T.done = 1; S.T = null; } stopAll(); try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) { } pick(); }
    }
    m.querySelector('#cok').onclick = go; inp.onkeydown = function (e) { if (e.key === 'Enter') go(); };
  }
  function rules() {
    modal('', '<div class="pdfv"><div class="pg"><p><b>Правила прохождения тестирования и верификации</b></p><p>Система будет осуществлять съемку тестируемого и запись аудио на протяжении всего времени тестирования и верифицировать фото с фото из личной карточки обучающегося. Обучающийся должен находится перед компьютером один, наличие сторонних лиц будет считаться нарушением.</p><p>Также система осуществляет контроль открытия дополнительных вкладок в браузере и запуск сторонних программ на компьютере. Тест должен сдаваться в полноэкранном режиме, запуск сторонних программ или открытие дополнительных вкладок являются нарушением.</p><p style="color:#777;margin-top:30px">— В тренажёре камера и микрофон не включаются. Выход из полного экрана и переход на другую вкладку засчитываются как нарушение.</p></div></div>', '', 1);
  }
  function topCard(inner) {
    return '<div class="card mb-4"><div class="card-header"><div class="row"><button class="btn btn-primary" id="rules">Правила прохождения тестирования и верификации</button><div class="dd"><button class="btn btn-outline" id="instr">Инструкции пользователя&nbsp;&nbsp;<svg width="10" height="10" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 5l6 6 6-6"/></svg></button></div></div><div style="margin-top:15px">' + inner + '</div></div></div>';
  }
  function bindTop() {
    document.getElementById('rules').onclick = rules;
    document.getElementById('instr').onclick = function (e) { var dd = e.currentTarget.parentNode, m = dd.querySelector('.dd-menu'); if (m) return m.remove(); m = document.createElement('div'); m.className = 'dd-menu'; m.innerHTML = '<div>Извините, в настоящее время инструкции еще не были загружены. Пожалуйста, попробуйте позже</div>'; dd.appendChild(m); };
  }

  /* раздел «Тестирование»: сначала пусто, потом загрузка и появляется назначенное */
  function cabinet() {
    stopAll(); document.body.className = ''; history.replaceState(null, '', '#/testing/assigned/testings');
    shell(topCard('На сегодня нет назначенных тестирований'), { badge: 0 }); bindTop();
    wait(1300).then(function () {
      blk(1, ''); return wait(1600);
    }).then(function () {
      blk(0); assigned(true);
      var b = document.getElementById('badge'); if (b) { b.textContent = '1'; b.classList.add('pop'); }
      toast('info', 'Уведомление', 'Вам назначено тестирование: ' + sub().name);
    });
  }
  /* «Карта сайта» → раздел «Тестирование»: все доступные предметы, вход в любой одним нажатием */
  function allTests() {
    stopAll(); document.body.className = ''; history.replaceState(null, '', '#/testing/all');
    shell('<div class="boot"><div class="spin"></div></div>', { badge: 0 });
    Promise.all(SUBJ.map(function (x) { return load(x.id).then(function (d) { return d; }, function () { return null; }); })).then(function (ds) {
      var sv = {}; try { sv = JSON.parse(localStorage.getItem('study-v1') || '{}'); } catch (e) { }
      var now = Date.now(), rows = SUBJ.map(function (x, i) {
        var d = ds[i]; if (!d) return ''; var k = x.id === S0 ? KURL : KDEF, n = Math.min(k.n, d.base.length), b = (sv.exres || {})[x.id], bh = (sv.exresH || {})[x.id];
        return '<tr' + (x.id === S.s ? ' class="cur-row"' : '') + '><td style="text-align:left">' + esc(x.name + ' ' + x.code) + '<div class="muted" style="font-size:13px;margin-top:3px">' + k.t + ' · ' + n + ' вопр. · ' + k.m + ' мин. · в базе ' + d.base.length + '</div></td>' +
          '<td class="center m-hide">' + (b != null ? '<b>' + b + '%</b>' : '—') + (bh ? '<div class="muted" style="font-size:12px">🦉 ' + bh + '%</div>' : '') + '</td>' +
          '<td class="center"><a class="link-info" data-go="' + x.id + '">Перейти к тестированию</a></td></tr>';
      }).join('');
      shell(topCard('<h4 class="h4" style="margin:0 0 10px;color:#343434">Тестирование: все мои дисциплины</h4><div class="table-responsive"><table class="tbl tbl-s tbl-h tbl-b tbl-c"><thead><tr><th width="55%" style="text-align:left">Дисциплина</th><th class="center m-hide">Лучший результат</th><th class="center">Пройти тестирование</th></tr></thead><tbody>' + rows + '</tbody></table></div><p class="muted" style="margin:10px 0 0;font-size:13px">Лучший результат — без совёнка; с совёнком — отдельно (🦉).</p>'), { badge: 0 });
      bindTop(); void now;
      document.querySelectorAll('[data-go]').forEach(function (a) { a.onclick = function () { S.s = a.getAttribute('data-go'); setKind(S.s); try { localStorage.setItem('pt-last', JSON.stringify({ s: S.s })); } catch (e) { } window.scrollTo(0, 0); history.replaceState(null, '', '#/testing/assigned/testings'); assigned(false); }; });
    });
  }
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('.nav .map')) return; e.preventDefault();
    if (S.T && !S.T.done) return toast('warn', 'Идёт тестирование', 'Сначала заверши тест — потом откроется список всех тестирований');
    if (!S.s && !S.data) return; allTests();
  });
  /* «Анкетирование» = тренировка: ВСЕ вопросы предмета (и доп; «не точно» по C++ пока убраны), случайный порядок, без таймера, с совёнком */
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('.side .ank,[data-ank]')) return; e.preventDefault();
    if (S.T && !S.T.done) return toast('warn', 'Идёт тестирование', 'Сначала заверши текущий тест');
    if (!S.s) return; if (isC(S.s)) return ankC();
    load(S.s).then(function (d) {
      var all = d.q.filter(function (q) { return q.v && q.v.length > 1 && !(S.s === 'cpp' && q.nt); }), nm = sub().name;
      var go = function () { clearT(S.s + '|inf'); if (window.PTH && PTH.on) PTH.on(); S.only = all; S.inf = 1; S.ttl = 'Все вопросы: ' + nm; seb(); }, old = allT()[S.s + '|inf'];
      if (old) {
        var ans = old.it.filter(function (y) { return y.a != null; }).length;
        choice('Есть незавершённый тест «Все вопросы»: отвечено ' + ans + ' из ' + old.it.length + '. Продолжить его?', 'Продолжить', 'Начать заново', function () { resume(old); }, function () { ynbox('Начать заново? Прежние ответы будут удалены.', go); });
      } else ynbox('Пройти ВСЕ вопросы «' + nm + '» (' + all.length + ') в случайном порядке? Таймера нет, совёнок включён. В лучший результат библиотеки не идёт.', go);
    });
  });
  /* «Анкетирование» по C++: выбор — база + новые, только база, только новые, прежний список с допами. Внутри — блоки по 40, темы вперемешку */
  function ankC() {
    Promise.all([load('cppn')]).then(function (r) {
      var ok = function (q) { return q.v && q.v.length > 1 && !q.nt && !q.dp; }, P = r[0].q.filter(function (q) { return q.mt && !q.dp; }), P2 = P.filter(function (q) { return q.mt === 2; }), A = r[0].q.filter(function (q) { return ok(q) && q.mt !== 2; }), B = A.filter(function (q) { return !q.nw; }), PRB = { prb: 1, mix: 2, err: 3, trp: 4 };
      var MX = A.filter(function (q) { return !q.nw; }).concat(P.filter(function (q) { return q.mt === 2 || q.nt; }));
      /* проработка: свои ошибки из журнала и вопросы, где самый длинный вариант неверный (lg) */
      var bad = window.PTH && PTH.bad ? PTH.bad(r[0]) : [], ER = MX.filter(function (q) { return bad.indexOf(q.id) >= 0; }), LG = [], byI = {};
      /* подвох и похожие: порядок и группы готовит pohozhie.py, похожие вопросы стоят подряд */
      MX.forEach(function (q) { byI[q.id] = q; }); (r[0].trp || []).forEach(function (g) { g.forEach(function (i) { if (byI[i]) LG.push(byI[i]); }); });
      var L = [['cppn', MX, 'База + пробник', 'всё вперемешку, пачки по 40', 'База + пробник', 1, 'mix'], ['cppn', P2, 'Только новые с пробника', 'чего не было в базе', 'Пробник: новые', 0, 'prb'], ['cppn', LG, '🪤 Подвох и похожие', 'ловушки, твои ошибки и все новые с пробника; похожие вопросы стоят рядом', 'Подвох и похожие', 0, 'trp'], ['cppn', ER, '🔴 Проработка моих ошибок', 'собирается сама: ошибся — вопрос добавился, ответил верно с первого раза — ушёл', 'Мои ошибки', 0, 'err']];
      var at = allT();
      var got = function (o) { return o.it.filter(function (y) { return y.a != null; }).length; };
      var liveOf = function (x) { var o = at['cppn|' + x[6]]; return o && o.ttl === x[4] ? o : null; };   /* этот список уже начат */
      var row = function (at, cls, t, d, n) { return '<button type="button" class="ank-o' + cls + '" ' + at + '><span><b>' + t + '</b><small>' + d + '</small></span><i>' + n + '</i></button>'; };
      var m = modal('Анкетирование: C++ Builder', '<p class="ank-p">Только база и пробник преподавателя. Без таймера, с совёнком. Вопросы идут блоками по 40, в каждом блоке разные темы. Ответы сохраняются, можно закрыть и вернуться.</p>' +
        L.map(function (x, i) { var o = liveOf(x); return row('data-new="' + i + '"', o ? ' ank-live' : x[5] ? ' ank-main' : '', x[2], o ? 'начат: отвечено ' + got(o) + ' из ' + o.it.length : x[3], x[1].length); }).join('') +
        '<a class="ank-lec" href="cpp-lekciya.html" target="_blank" rel="noopener">📗 Сначала прочитать лекцию по всем 15 темам</a><a class="ank-lec" href="cpp-karta.html" target="_blank" rel="noopener">🗺 Карта: компоненты, свойства, методы и события со сценками</a><button type="button" class="ank-lec ank-shr" data-share>💻 Перенести прогресс на другой компьютер или телефон</button>');
      m.addEventListener('click', function (e) {
        var b = e.target.closest('[data-new]'); if (!b) return;
        var x = L[+b.getAttribute('data-new')], sl = x[0] + '|' + x[6], old = at[sl], lv = liveOf(x);
        if (!x[1].length && !lv) return toast('info', 'Здесь пока пусто', 'Ошибок нет: появятся — вопросы придут сюда сами');
        var go = function () { m.remove(); clearT(sl); S.prb = PRB[x[6]] || 0; S.s = x[0]; setKind(S.s); if (window.PTH && PTH.on) PTH.on(); S.only = x[1]; S.inf = 1; S.ttl = x[4]; seb(); };
        if (lv) return choice('«' + x[2] + '»: отвечено ' + got(lv) + ' из ' + lv.it.length + '.' + (x[1].length ? ' «Заново» соберёт ' + x[1].length + ' вопр. и сотрёт ответы этого теста, журнал останется.' : ''), 'Продолжить', x[1].length ? 'Заново' : 'Закрыть', function () { m.remove(); resume(lv); }, x[1].length ? go : null);
        if (old && got(old)) ynbox('Начать «' + x[2] + '» заново? В тесте «' + esc(old.ttl || 'Все вопросы') + '» отвечено ' + got(old) + ' из ' + old.it.length + ', эти ответы будут удалены.', go); else go();
      });
    }).catch(function () { toast('warn', 'Не загрузилось', 'Проверь интернет и нажми ещё раз'); });
  }
  function choice(text, yesL, noL, yes, no) {
    var m = modal('', '<div style="text-align:center;padding:10px 0 0"><div class="yn-ic">?</div><h4 style="font-size:1.15rem;font-weight:500;margin:0">' + text + '</h4></div>', '<button class="btn btn-success" data-y>' + yesL + '</button><button class="btn btn-outline" data-n>' + noL + '</button>');
    m.querySelector('.mdl-f').style.justifyContent = 'center';
    m.querySelector('[data-y]').onclick = function () { m.remove(); yes(); };
    m.querySelector('[data-n]').onclick = function () { m.remove(); if (no) no(); };
  }
  function assigned(fresh) {
    S.ttl = null; S.only = null;
    var x = sub(), K = KIND[S.k], now = Date.now(), st = now - 5 * 6e4, fin = now + 3 * 36e5;
    S.when = { st: st, fin: fin };
    var all = allT(), mine = Object.keys(all).map(function (k) { return all[k]; }).filter(function (a) { return a.s === S.s; })
      .sort(function (a, b) { var o = { pk: -1, ex: 0, own: 1, inf: 2, prb: 3, mix: 4, err: 5, trp: 6 }; return o[(a.slot || '').split('|')[1]] - o[(b.slot || '').split('|')[1]]; });
    var hasEx = mine.some(function (a) { return !a.inf && !a.own; }), rows = '';
    mine.forEach(function (a) {
      var ans = a.it.filter(function (y) { return y.a != null; }).length, kind = a.pk ? '🎯 ' + a.ttl : a.inf ? 'Все вопросы · без таймера' + ['', ' · пробник', ' · база + пробник', ' · мои ошибки', ' · подвох'][a.prb || 0] : a.own ? (a.ttl || 'Свой тест') : K.t;
      rows += '<tr><td style="text-align:left" title="' + esc(x.name) + '">' + esc(x.name + ' ' + x.code + ' — ' + kind) + '<div class="muted" style="font-size:13px;margin-top:4px">Тестирование начато · отвечено ' + ans + ' из ' + a.it.length + '</div></td><td class="center m-hide">' + dts(a.t0 || st) + '</td><td class="center m-hide"><span class="bold">' + (a.inf ? 'без ограничения' : 'осталось ' + hms(a.end - (a.paused || now))) + '</span></td>' +
        '<td class="center"><a class="link-info" data-res="' + esc(a.slot) + '">Продолжить тестирование</a><div style="margin-top:6px"><a data-rst="' + esc(a.slot) + '" style="font-size:12px;color:#888;cursor:pointer">начать заново</a></div></td></tr>';
    });
    if (!hasEx) rows += '<tr' + (fresh && !mine.length ? ' class="new-row"' : '') + '><td style="text-align:left" title="' + esc(x.name) + '">' + esc(x.name + ' ' + x.code + ' — ' + K.t) + '<div class="m-show muted" style="font-size:13px;margin-top:4px">' + dts(st) + ' — ' + dts(fin) + '</div></td><td class="center m-hide">' + dts(st) + '</td><td class="center m-hide">' + dts(fin) + '</td><td class="center"><a class="link-info" id="pass">Перейти к тестированию</a></td></tr>';
    var html = topCard('<h4 class="h4" style="margin:0 0 10px;color:#343434">Назначенные на сегодня тестирования:</h4><div class="table-responsive"><table class="tbl tbl-s tbl-h tbl-b tbl-c"><thead><tr><th width="30%" style="text-align:left">Наименование</th><th class="center m-hide">Начало тестирования</th><th class="center m-hide">' + (mine.length ? 'Осталось времени' : 'Завершение тестирования') + '</th><th class="center">Пройти тестирование</th></tr></thead><tbody>' + rows + '</tbody></table></div>');
    shell(html, { badge: fresh && !mine.length ? 0 : 1 }); bindTop();
    var ps = document.getElementById('pass'); if (ps) ps.onclick = function () { ynbox('Вы действительно хотите пройти тестирование?', seb); };
    document.querySelectorAll('[data-res]').forEach(function (a) { a.onclick = function () { resume(all[a.getAttribute('data-res')]); }; });
    document.querySelectorAll('[data-rst]').forEach(function (a) { a.onclick = function () { var k = a.getAttribute('data-rst'); ynbox('Начать заново? Ответы этого теста будут удалены.', function () { clearT(k); assigned(false); }); }; });
    if (window.PTH) { var jr = document.createElement('div'); jr.className = 'jr-row'; jr.innerHTML = PTH.btnJ(); var cd = document.querySelector('.cont .card'); if (cd) cd.appendChild(jr); }
    if (isC(S.s)) topics(); if (window.COACH) COACH.card();
  }

  /* C++: тест по одной теме и справочник — под списком назначенных */
  function topics() {
    var cd = document.querySelector('.cont .card'), s = S.s; if (!cd) return;
    load(s).then(function (d) {
      var n = {}; d.base.forEach(function (q) { n[q.t] = (n[q.t] || 0) + 1; });
      var r = document.createElement('div'); r.className = 'card-header'; r.style.paddingTop = '8px';
      r.innerHTML = '<h4 class="h4" style="margin:0;color:#343434">Тест по одной теме</h4><div class="tp-row"><select class="pick-sel" id="tpsel" aria-label="Тема">' + (d.topics || []).filter(function (t) { return n[t.n]; }).map(function (t) { return '<option value="' + t.n + '"' + (t.n === 11 ? ' selected' : '') + '>' + t.n + '. ' + esc(t.t.slice(0, 70)) + ' (' + n[t.n] + ')</option>'; }).join('') + '</select><button class="btn btn-info" id="tpgo">Начать</button><button class="btn btn-outline" data-ref>📖 Справочник</button><a class="btn btn-outline" href="cpp-lekciya.html" target="_blank" rel="noopener">📗 Лекция</a></div>';
      cd.appendChild(r);
      document.getElementById('tpgo').onclick = function () {
        var t = +document.getElementById('tpsel').value, go = function () { clearT(s + '|own'); PT.startWith(s, d.base.filter(function (q) { return q.t === t; }), 'Тема ' + t); };
        if (allT()[s + '|own']) ynbox('Уже есть начатый свой тест. Начать новый? Его ответы будут удалены.', go); else go();
      };
    });
  }

  /* ========== 4. «безопасный режим экзамена» ========== */
  function seb() {
    if (LIB || S.inf) return start();   /* из библиотеки — без «безопасного режима» и полного экрана */
    var boot = document.createElement('div'); boot.className = 'seb-boot'; boot.innerHTML = '<div><div class="spin"></div><b>Запуск безопасного режима экзамена</b><small>Закройте другие программы. Выход из полноэкранного режима будет зафиксирован.</small></div>';
    document.body.appendChild(boot);
    try { if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(function () { }); } catch (e) { }
    wait(2200).then(function () { boot.remove(); start(); });
  }

  /* ========== 5. тест ========== */
  /* вопросы поровну из каждой темы: 40 / 15 тем = по 2–3 из темы; если в теме мало — добор из других */
  /* «Все вопросы»: пачки по n — в каждой все темы, поровну к их остатку (большая тема 4–5 раз, маленькая 1);
     сначала база, потом «✎ изменён», потом доп (недостающее в пачке добирается из следующего слоя);
     под конец маленькие темы кончаются и выпадают. Каждый вопрос — ровно один раз. */
  function packs(all, n) {
    var L = [{}, {}, {}], out = [];
    shuf(all).forEach(function (q) { var b = L[S.s === 'cppn' ? 0 : q.dop ? 2 : q.orig ? 1 : 0], k = q.t == null ? '-' : q.t; (b[k] = b[k] || []).push(q); });
    var rem = function (by) { return Object.keys(by).reduce(function (s, k) { return s + by[k].length; }, 0); };
    function take(by, m) {   /* m вопросов из слоя: все темы, пропорционально остатку */
      var ks = Object.keys(by).filter(function (k) { return by[k].length; }), R = rem(by), qt = {}, sum = 0, fr = [], blk = []; m = Math.min(m, R); if (!m) return blk;
      if (ks.length > m) { ks = shuf(ks).sort(function (a, b) { return by[b].length - by[a].length; }).slice(0, m); ks.forEach(function (k) { qt[k] = 1; }); sum = m; }
      else {
        ks.forEach(function (k) { var e = m * by[k].length / R; qt[k] = Math.max(1, Math.floor(e)); sum += qt[k]; fr.push([k, e - Math.floor(e)]); });
        while (sum > m) { var big = ks.filter(function (k) { return qt[k] > 1; }).sort(function (a, b) { return qt[b] - qt[a]; })[0]; qt[big]--; sum--; }
        fr.sort(function (a, b) { return b[1] - a[1]; }); for (var i = 0; sum < m; i = (i + 1) % fr.length) { var k = fr[i][0]; if (qt[k] < by[k].length) { qt[k]++; sum++; } }
      }
      ks.forEach(function (k) { blk = blk.concat(by[k].splice(0, qt[k])); }); return blk;
    }
    while (L.some(function (b) { return rem(b); })) {
      /* по 1 вопросу от КАЖДОЙ темы, где ещё что-то осталось (из базы, если есть, иначе из следующего слоя) */
      var tk = {}, blk = []; L.forEach(function (b) { Object.keys(b).forEach(function (k) { if (b[k].length) tk[k] = 1; }); });
      shuf(Object.keys(tk)).slice(0, n).forEach(function (k) { for (var j = 0; j < 3; j++) if (L[j][k] && L[j][k].length) { blk.push(L[j][k].shift()); break; } });
      L.forEach(function (b) { if (blk.length < n) blk = blk.concat(take(b, n - blk.length)); });
      out = out.concat(shuf(blk));
    }
    return out;
  }
  /* база + пробник: новые из пробника поровну раскиданы по пачкам (n штук), внутри пачки темы и порядок вперемешку */
  function mixP(all, n) {
    var X = packs(all.filter(function (q) { return q.mt === 2; }), n), Y = packs(all.filter(function (q) { return q.mt !== 2; }), n), x = X.length, L = all.length, out = [], u = 0;
    for (var i = 0; i < L; i += n) { var e = Math.min(L, i + n), k = Math.round(x * e / L) - u; u += k; out = out.concat(shuf(X.splice(0, k).concat(Y.splice(0, e - i - k)))); }
    return out;
  }
  function pickByTopic(all, n) {
    var by = {}, keys, out = [], left;
    shuf(all).forEach(function (q) { var k = q.t == null ? '-' : q.t; (by[k] = by[k] || []).push(q); });
    keys = shuf(Object.keys(by));
    while (out.length < n) {
      left = 0;
      keys.forEach(function (k) { if (out.length < n && by[k].length) { out.push(by[k].shift()); left++; } });
      if (!left) break;
    }
    return shuf(out);
  }
  function start() {
    var inf = S.inf, prb = S.prb; S.inf = S.prb = 0; var own = !!S.only && !inf;
    var d = S.data[S.s], K = KIND[S.k], qs = S.only ? (S.pk ? S.only : inf ? (prb === 4 ? S.only.slice() : prb === 2 ? mixP(S.only, 40) : prb ? packs(S.only.filter(function (q) { return q.mt === 2; }), 40).concat(packs(S.only.filter(function (q) { return q.mt !== 2; }), 40)) : S.s === 'cppn' ? packs(S.only.filter(function (q) { return !q.nw; }), 40).concat(packs(S.only.filter(function (q) { return q.nw; }), 40)) : packs(S.only, 40)) : shuf(S.only).slice(0, K.n)) : window.PTH && PTH.pick ? PTH.pick(d.base, K.n, pickByTopic, shuf) : pickByTopic(d.base, K.n);
    if (!S.only) S.ttl = null; S.only = null;
    S.T = { it: qs.map(function (q, i) { return { q: q, n: i + 1, d: diff(q.id), ord: shuf(q.v.map(function (_, j) { return j; })), a: null }; }), i: 0, all: 0, open: window.innerWidth > 700 ? 1 : 0, t0: Date.now(), end: Date.now() + K.m * 6e4, warn: 0, away: 0, fs: 0, done: 0 };
    if (own) S.T.own = 1;
    if (S.pk) { S.T.pk = S.pk; S.T.ct = S.ct; S.pk = 0; S.ct = 0; }
    if (inf) { S.T.inf = 1; if (prb) S.T.prb = prb; S.T.paused = Date.now(); S.T.hp = 1; }   /* без таймера; считается как тест с совёнком */
    document.body.className = 'sebon'; history.replaceState(null, '', '#/testing/' + (100000 + (Math.random() * 899999 | 0)));
    if (!LIB && !inf) {   /* из библиотеки — без слежки за вкладками и полным экраном */
      document.addEventListener('visibilitychange', onAway); document.addEventListener('fullscreenchange', onFs);
      document.addEventListener('contextmenu', noCtx); document.addEventListener('copy', noCtx);
    }
    S.tick = setInterval(clock, 1000); draw(); saveT();
  }
  function noCtx(e) { if (S.T && !S.T.done) e.preventDefault(); }
  function onAway() { var T = S.T; if (T && !T.done && document.hidden && !(window.PTH && PTH.ext())) { T.away++; setTimeout(function () { toast('warn', 'Нарушение', 'Зафиксирован переход на другую вкладку или программу (' + T.away + ')'); }, 300); } }
  function onFs() { var T = S.T; if (T && !T.done && !document.fullscreenElement) { T.fs++; toast('warn', 'Нарушение', 'Выход из полноэкранного режима (' + T.fs + ')'); } }
  function stopAll() { clearInterval(S.tick); S.tick = 0; document.removeEventListener('visibilitychange', onAway); document.removeEventListener('fullscreenchange', onFs); document.removeEventListener('contextmenu', noCtx); document.removeEventListener('copy', noCtx); }
  function answered() { return S.T.it.filter(function (x) { return x.a != null; }).length; }
  function clock() {
    var T = S.T; if (!T || T.done) return; var left = T.end - (T.paused || Date.now());
    if (T.inf) { document.querySelectorAll('.timer-v').forEach(function (e) { e.textContent = '∞ без времени'; e.classList.add('paused'); }); return; }
    document.querySelectorAll('.timer-v').forEach(function (e) { e.textContent = hms(left); e.classList.toggle('paused', !!T.paused); });
    if (T.paused) return;   /* ⏸ время остановлено совёнком */
    var sc = document.getElementById('sebclock'); if (sc) { var d = new Date(); sc.textContent = pad(d.getHours()) + ':' + pad(d.getMinutes()); }
    if (!T.warn && left <= 5 * 6e4) { T.warn = 1; modal('', '<h4 style="font-size:1.3rem;font-weight:500;margin:0">До окончания времени прохождения тестирования осталось <span class="text-color timer timer-v">' + hms(left) + '</span></h4>'); }
    if (left <= 0) finish(1);
  }
  /* вместо звёзд: откуда вопрос — база экзамена или доп */
  function kind(q) { return (q.nw ? '<span class="kind kind-d">новый</span>' : q.dop ? '<span class="kind kind-d">доп</span>' : '<span class="kind kind-b">база</span>') + (q.nt ? ' <span class="kind kind-nt" title="' + esc(q.nt) + '">⚠ не точно</span>' : '') + (q.orig ? ' <span class="kind kind-ed" title="Вопрос поправлен: в файле была опечатка или лишний текст">✎ изменён</span>' : '') + (q.mt ? ' <span class="kind kind-ed" title="Был в пробном тесте преподавателя на mytesting.kz' + (q.mb ? ', за этот ответ сайт дал балл' : '') + '">★ пробник' + (q.mb ? ' · ответ засчитан' : '') + '</span>' : '') + (S.T && S.T.prb === 4 && q.gp && q.gp[1] > 1 ? ' <span class="kind kind-d" title="Эти вопросы легко перепутать: сравни их между собой">🔀 похожие: ' + q.gp[0] + ' из ' + q.gp[1] + '</span>' : ''); }
  function stars(d) { return '<div class="stars"><i title="легкий">' + I.star + '</i>' + (d >= 2 ? '<i title="средней сложности">' + I.star + '</i>' : '') + (d === 3 ? '<i title="сложный">' + I.star + '</i>' : '') + '</div>'; }
  function qhtml(x, res) {
    var q = x.q, tr = (x.tr || res) && isC(S.s), h = '<table class="tbl qtbl"><caption class="qcap">' + fmt(q.q) + (tr && q.tr ? '<div class="trx">' + esc(q.tr) + '</div>' : '') + (q.img ? '<img class="qimg" src="' + esc(q.img) + '" alt="">' : '') + '</caption><tbody>';
    x.ord.forEach(function (j) {
      var id = 'variant_' + x.n + '_' + j;
      h += '<tr' + (res && j === 0 ? ' class="table-success"' : '') + '><td><input class="form-check-input" type="radio" name="question' + x.n + '" id="' + id + '" data-n="' + x.n + '" data-v="' + j + '"' + (x.a === j ? ' checked' : '') + (res ? ' disabled' : '') + '></td><td><label for="' + id + '">' + fmt(q.v[j][0]) + (tr && q.v[j][1] && q.v[j][1] !== q.v[j][0] ? '<span class="trx">' + esc(q.v[j][1]) + '</span>' : '') + '</label></td></tr>';
    });
    return h + '</tbody></table>';
  }
  function head() {
    var T = S.T, x = sub(), K = KIND[S.k], left = hms(T.end - (T.paused || Date.now()));
    return '<div class="card acc' + (T.open ? '' : ' collapsed sticky') + '"><button class="acc-btn" id="acc">' + (T.open ? '<span class="ttl"><span>' + esc(fio()) + '</span></span>' : '<span class="ttl"><span>' + esc(fio()) + '</span><span>До завершения осталось: <span class="timer-v">' + left + '</span></span></span>') + '</button>' +
      (T.open ? '<div class="acc-body"><div class="info"><div class="info-l"><div class="round-large">' + I.user + '</div><div style="width:80%"><ul class="fa-ul"><li title="' + esc(x.name) + '"><i>' + I.book + '</i>Дисциплина: <span class="bold">' + esc(x.name) + '</span></li><li><i>' + I.clock + '</i><span>Время тестирования: </span><span class="bold">' + (T.inf ? 'без ограничения' : K.m + ' мин.') + '</span></li><li><i>' + I.list + '</i>Вид контроля: <span class="bold">' + (S.ttl || K.t) + '</span></li></ul></div></div>' +
        '<div class="info-r"><div class="l1">До завершения осталось</div><div><span class="text-color timer timer-v">' + left + '</span></div>' + (window.PTH ? PTH.pbtn() : '') + '<div class="stat"><span>Вы ответили на</span> <span class="text-color">' + answered() + '</span> <span>из</span> <span class="text-color">' + T.it.length + '</span></div><button class="btn btn-info" id="mode">' + (T.all ? 'По одному вопросу' : 'Показать все вопросы') + '</button></div></div></div>' : '') + '</div><br>';
  }
  function draw() {
    var T = S.T, N = T.it.length, all = answered() === N, h = '<div class="seb">' + (LIB ? '' : '<span class="lk">🔒 Безопасный режим экзамена</span>') + '<span class="t">Тестирование · ' + esc(sub().name) + '</span>' + (isC(S.s) ? '<button type="button" data-ref>📖 Справочник</button>' + (T.ct ? '' : '<button type="button" data-lek>📗 Лекция</button>') : '') + (window.PTH ? PTH.btn() : '') + '<span id="sebclock"></span></div>' + head();
    if (!T.all) {
      var x = T.it[T.i];
      h += '<div class="card mb-4"><div class="card-header"><div class="qnav"><div class="qnav-l"><button class="btn" id="prev" title="Предыдущий вопрос"' + (T.i ? '' : ' disabled') + '>' + I.left + '</button><select class="qsel" id="qsel">' + T.it.map(function (y, i) { return '<option value="' + i + '"' + (i === T.i ? ' selected' : '') + '>Вопрос ' + y.n + '</option>'; }).join('') + '</select><button class="btn" id="next" title="Следующий вопрос"' + (T.i < N - 1 ? '' : ' disabled') + '>' + I.right + '</button></div>' + kind(x.q) + '</div>' +
        '<div class="qwrap">' + qhtml(x) + '</div><div class="qnx"><button type="button" class="btn btn-outline" data-go="-1"' + (T.i ? '' : ' disabled') + '>← Назад</button><button type="button" class="btn btn-info" data-go="1"' + (T.i < N - 1 ? '' : ' disabled') + '>Дальше →</button></div><br><div class="qbot"><ul class="pagination">' + T.it.map(function (y, i) { var c = i === T.i ? 'btn-info' : y.a != null ? 'btn-success' : 'btn-default'; return '<a class="page-link ' + c + '" data-i="' + i + '" title="Вопрос ' + y.n + '">' + y.n + '</a>'; }).join('') + '</ul><button class="btn btn-success" id="fin">Завершить</button></div></div></div>';
    } else {
      T.it.forEach(function (x) { h += '<div class="card mb-4"><div class="card-header"><div class="qnav" style="margin:0"><div style="font-size:18px">Вопрос № ' + x.n + '</div>' + kind(x.q) + '</div>' + qhtml(x) + '</div></div>'; });
      h += '<div style="display:flex;justify-content:flex-end;margin-bottom:40px"><button class="btn btn-success" id="fin">Завершить</button></div>';
    }
    var y = window.scrollY; shell(h, { badge: 0 }); if (T.all) window.scrollTo(0, y);
    var $ = function (id) { return document.getElementById(id); };
    $('acc').onclick = function () { T.open = !T.open; draw(); };
    if ($('mode')) $('mode').onclick = function () { T.all = !T.all; window.scrollTo(0, 0); draw(); };
    if ($('prev')) $('prev').onclick = function () { T.i--; draw(); };
    if ($('next')) $('next').onclick = function () { T.i++; draw(); };
    document.querySelectorAll('[data-go]').forEach(function (b) { b.onclick = function () { T.i += +b.getAttribute('data-go'); draw(); window.scrollTo(0, 0); }; });   /* крупные кнопки для телефона */
    if ($('qsel')) $('qsel').onchange = function () { T.i = +this.value; draw(); };
    document.querySelectorAll('.page-link').forEach(function (a) { a.onclick = function () { T.i = +a.getAttribute('data-i'); draw(); }; });
    document.querySelectorAll('.form-check-input').forEach(function (r) { r.onchange = function () { setAns(T.it[+r.getAttribute('data-n') - 1], +r.getAttribute('data-v')); }; });
    if (window.PTH) PTH.draw(T.all ? null : T.it[T.i]);
    $('fin').onclick = function () { if (!this.disabled) ynbox('Вы действительно хотите завершить данное тестирование?' + (answered() < N ? '<br><small style="color:#df3c3c">Без ответа: ' + (N - answered()) + '</small>' : ''), function () { finish(0); }); };
    clock(); saveT();
  }
  function setAns(x, j) { x.a = j; draw(); if (window.PTH) PTH.ans(x); }
  /* ---- сохранение попыток: пережить перезагрузку / отключение (как в Платонусе).
     Ячейка на предмет и вид теста: «экзамен», «свой» (из журнала), «все вопросы» (без таймера). Новый тест другого вида старый не стирает. ---- */
  var LK = 'pt-live';
  function slotOf(s0, T) { return s0 + '|' + (T.pk ? 'pk' : T.inf ? ['inf', 'prb', 'mix', 'err', 'trp'][T.prb || 0] : T.own ? 'own' : 'ex'); }
  function allT() {
    var m = {}; try { m = JSON.parse(localStorage.getItem(LK) || 'null') || {}; } catch (e) { m = {}; }
    if (m.it) { var o = {}; o[slotOf(m.s, { inf: m.inf, own: !!m.ttl && !m.inf })] = m; m = o; }   /* старый формат: одна попытка */
    var now = Date.now();
    Object.keys(m).forEach(function (k) { var a = m[k]; if (!a || !a.it || !a.it.length || (!a.inf && a.end - now <= 0)) delete m[k]; });
    return m;
  }
  function writeAll(m) { try { if (Object.keys(m).length) localStorage.setItem(LK, JSON.stringify(m)); else localStorage.removeItem(LK); } catch (e) { } }
  function clearT(slot) { var k = slot || (S.T && S.T.slot); if (!k) return; var m = allT(); delete m[k]; writeAll(m); }
  function saveT() {
    var T = S.T; if (!T || T.done) return;
    T.slot = T.slot || slotOf(S.s, T);
    var m = allT();
    m[T.slot] = {
      slot: T.slot, u: Date.now(), s: S.s, ttl: S.ttl || null, inf: !!T.inf, prb: T.prb || 0, own: !!T.own, hp: !!T.hp, pk: T.pk || 0, ct: T.ct || 0,
      it: T.it.map(function (x) { return { id: x.q.id, ord: x.ord, a: x.a, v1: x.v1 == null ? null : x.v1, vw: x.vw ? 1 : 0, hb: x.hb ? 1 : 0, ac: x.ac || 0, rec: x.rec ? 1 : 0, tr: x.tr ? 1 : 0, ms: x.ms == null ? null : x.ms, tm: x.tm || 0, lw: x.lw || 0, h: Object.keys(x.h || {}) }; }),
      i: T.i, all: T.all ? 1 : 0, open: T.open ? 1 : 0, t0: T.t0, end: T.end,
      paused: T.paused || 0, warn: T.warn ? 1 : 0, away: T.away || 0, fs: T.fs || 0
    };
    writeAll(m);
  }
  function resume(sv) {
    S.s = sv.s; setKind(S.s);
    return load(S.s).then(function (d) {
      var by = {}; d.q.forEach(function (q) { by[q.id] = q; });
      var it = []; for (var i = 0; i < sv.it.length; i++) { var r = sv.it[i], q = by[r.id]; if (!q) continue; /* вопрос убрали из тренажёра: остальной тест сохраняем */ if (q.nt && sv.s === 'cpp') continue; if (q.dp && r.a == null && !sv.pk) continue; /* дубликаты без ответа убираем и из начатых тестов */ /* «не точно» по C++ убраны и из начатых тестов */ var y = { q: q, n: it.length + 1, d: diff(q.id), ord: r.ord, a: r.a }; if (r.v1 != null) y.v1 = r.v1; if (r.vw) y.vw = 1; if (r.hb) y.hb = 1; if (r.ac) y.ac = r.ac; if (r.rec) y.rec = 1; if (r.ms != null) y.ms = r.ms; y.tm = r.tm || 0; y.lw = r.lw || 0; if (r.tr) y.tr = 1; if (r.h && r.h.length) { y.h = {}; r.h.forEach(function (k) { y.h[k] = 1; }); } it.push(y); }
      if (!it.length) { clearT(sv.slot); return assigned(false); }
      S.ttl = sv.ttl || null;
      S.T = { it: it, i: Math.min(sv.i || 0, it.length - 1), all: sv.all ? 1 : 0, open: sv.open && window.innerWidth > 700 ? 1 : 0, t0: sv.t0, end: sv.end, warn: sv.warn ? 1 : 0, away: sv.away || 0, fs: sv.fs || 0, done: 0, paused: sv.paused || 0, slot: sv.slot || slotOf(sv.s, sv) };
      if (sv.inf) { S.T.inf = 1; if (sv.prb) S.T.prb = sv.prb; if (!S.T.paused) S.T.paused = Date.now(); }
      if (sv.own) S.T.own = 1; if (sv.pk) { S.T.pk = sv.pk; S.T.ct = sv.ct; }
      if (sv.hp) S.T.hp = 1;
      document.body.className = 'sebon'; history.replaceState(null, '', '#/testing/' + (100000 + (Math.random() * 899999 | 0)));
      if (!LIB && !S.T.inf) { document.addEventListener('visibilitychange', onAway); document.addEventListener('fullscreenchange', onFs); document.addEventListener('contextmenu', noCtx); document.addEventListener('copy', noCtx); }
      S.tick = setInterval(clock, 1000); draw();
      toast('info', 'Тестирование восстановлено', 'Продолжайте с того же места');
    }, function () { pick(); });
  }
  /* при входе: если есть незавершённые тесты — сразу к списку «Назначенные», где они стоят строками «Продолжить» */
  function resumeOffer() {
    var m = allT(), ks = Object.keys(m);
    if (!ks.length) { writeAll(m); return LIB && S.s ? load(S.s).then(cabinet, pick) : pick(); }
    var best = ks.map(function (k) { return m[k]; }).sort(function (a, b) { return (b.u || 0) - (a.u || 0); })[0];
    /* предмет выбран в адресе, а незавершённое — чужая анкета без таймера: остаёмся в выбранном предмете */
    var mine = function (k) { return m[k].s === S.s || (isC(m[k].s) && isC(S.s)); };
    if (!(qs0 && S.s && !ks.some(mine) && ks.every(function (k) { return m[k].inf; }))) S.s = best.s;
    setKind(S.s); history.replaceState(null, '', '#/testing/assigned/testings');
    load(S.s).then(function () { assigned(false); }, function () { pick(); });
  }
  function finish(auto) {
    var T = S.T; if (!T || T.done) return; T.done = 1; clearT(); T.t1 = Date.now(); stopAll(); if (window.PTH) PTH.fin(T);
    blk(1, ''); try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) { }
    wait(1200).then(function () { blk(0); result(auto); });
  }

  /* ========== 6. результат ========== */
  function best(T, p) {
    var sv = {}; try { sv = JSON.parse(localStorage.getItem('study-v1') || '{}'); } catch (e) { }
    var b = (sv.exres || {})[S.s] || 0, bh = (sv.exresH || {})[S.s] || 0;
    return T.hp ? '<p class="bestn h">🦉 Тест с совёнком — в лучший результат библиотеки <b>не идёт</b>. Лучший без совёнка: <b>' + (b ? Math.max(b, 0) + '%' : 'ещё нет') + '</b>' + (bh || p ? ' · лучший с совёнком: <b>' + Math.max(bh, p) + '%</b>' : '') + '</p>'
      : '<p class="bestn">✔ Тест без совёнка — засчитан в библиотеку. Лучший результат: <b>' + Math.max(b, p) + '%</b></p>';
  }
  function grade(p) { var L = [[95, 'A', '4,0'], [90, 'A-', '3,67'], [85, 'B+', '3,33'], [80, 'B', '3,0'], [75, 'B-', '2,67'], [70, 'C+', '2,33'], [65, 'C', '2,0'], [60, 'C-', '1,67'], [55, 'D+', '1,33'], [50, 'D', '1,0'], [25, 'FX', '0'], [0, 'F', '0']]; for (var i = 0; i < L.length; i++) if (p >= L[i][0]) return L[i]; }
  function result(auto) {
    var T = S.T, x = sub(), K = KIND[S.k], c = [0, 0, 0, 0], r = [0, 0, 0, 0], ok = 0, N = T.it.length;
    T.it.forEach(function (y) { var k = y.q.dop ? 2 : 1; c[k]++; c[3]++; if (y.a === 0) { r[k]++; r[3]++; ok++; } });
    var wAll = 0, wOk = 0; T.it.forEach(function (y) { wAll += 1; if (y.a === 0) wOk += 1; });   /* без весов: процент верных */
    var p = Math.round(wOk / wAll * 100), g = grade(p);
    document.body.className = ''; history.replaceState(null, '', '#/testing/result');
    var h = (window.COACH ? COACH.sum(T) : '') + '<div class="card acc"><div class="acc-btn" style="cursor:default"><span class="ttl"><span>Тестирование завершено</span></span></div><div class="acc-body"><div class="info"><div class="info-l"><div class="round-large">' + I.user + '</div><div style="width:80%;margin-left:5px"><h4 style="margin:15px 0 0;font-size:1.2rem;font-weight:500">' + esc(fio()) + '</h4><ul class="fa-ul"><li><i>' + I.book + '</i>Дисциплина: <span class="bold">' + esc(x.name) + '</span></li><li><i>' + I.list + '</i>Вид контроля: <span class="bold">' + (S.ttl || K.t) + '</span></li></ul></div></div>' +
      '<div style="flex:0 0 300px"><ul class="fa-ul"><li><i>' + I.hist + '</i>Попыток: <span class="bold">1</span></li><li><i>' + I.clock + '</i>Начало тестирования: <span class="bold">' + dts(T.t0) + '</span></li><li><i>' + I.clock + '</i>Завершение тестирования: <span class="bold">' + dts(T.t1) + '</span></li></ul></div></div></div></div><br>' +
      (auto ? '<div class="alert-w">Время тестирования истекло. Тестирование завершено автоматически.</div>' : '') +
      '<div class="card mb-4"><div class="card-header"><h4 class="h4">Итоговые оценки</h4><div class="table-responsive"><table class="tbl tbl-s tbl-h tbl-b center"><thead><tr><th>Балл</th><th>Буквенная оценка</th><th>Цифровой эквивалент</th></tr></thead><tbody><tr><td>' + p + '</td><td>' + g[1] + '</td><td>' + g[2] + '</td></tr></tbody></table></div></div></div>' +
      '<div class="card mb-4"><div class="card-header"><h4 class="h4">Результаты тестирования</h4><div class="table-responsive"><table class="tbl tbl-s tbl-h tbl-b center"><thead><tr><th colspan="3">Всего вопросов</th><th colspan="3">Из них правильно</th><th rowspan="2">Оценка за тестирование</th></tr><tr><th>база</th><th>доп</th><th>всего</th><th>база</th><th>доп</th><th>всего</th></tr></thead><tbody><tr><td>' + c[1] + '</td><td>' + c[2] + '</td><td>' + c[3] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td><td>' + p + '</td></tr></tbody></table></div>' +
      (LIB ? best(T, p) : '') + (window.PTH ? PTH.sum(T) : '') +
      ((T.away || T.fs) ? '<p class="hint-o">Нарушения во время тестирования: переходов на другие вкладки — ' + T.away + ', выходов из полноэкранного режима — ' + T.fs + '.</p>' : '') +
      '<div class="row" style="margin-top:16px">' + (LIB ? '<a class="btn btn-success" href="' + backUrl() + '">' + (BACK ? '← В курс ООП' : '← В библиотеку') + '</a>' : '') + (window.PTH ? '<button class="btn btn-outline" data-jr>📒 Мой журнал подготовки</button>' : '') + '</div>' + '</div></div>' +
      '<div class="card acc" id="allc"><button class="acc-btn" id="allb"><span class="ttl"><span style="font-weight:500">Все вопросы</span></span></button><div class="acc-body" id="allq">' +
      T.it.map(function (y) { var good = y.a === 0; return '<div class="qblock"><div class="qnav" style="margin:0"><div class="res-h"><span class="' + (good ? 'green' : 'red') + '">' + (good ? I.ok : I.no) + '</span>Вопрос № ' + y.n + '</div>' + kind(y.q) + '</div>' + qhtml(y, 1) + '</div>'; }).join('') + '</div></div>';
    shell(h, { badge: 0 }); window.scrollTo(0, 0);
    /* лучший результат в библиотеке — только тесты БЕЗ совёнка; с совёнком — отдельно (exresH) */
    if (LIB) try { var sv = JSON.parse(localStorage.getItem('study-v1') || '{}'), hk = T.hp ? 'exresH' : 'exres'; sv[hk] = sv[hk] || {}; sv[hk][S.s] = Math.max(sv[hk][S.s] || 0, p); localStorage.setItem('study-v1', JSON.stringify(sv)); } catch (e) { }
    document.getElementById('allb').onclick = function () { var a = document.getElementById('allq'); a.hidden = !a.hidden; document.getElementById('allc').classList.toggle('collapsed', a.hidden); };
  }

  /* клавиши: ← → по вопросам, 1–5 — варианты по порядку на экране */
  document.addEventListener('keydown', function (e) {
    var T = S.T; if (!T || T.done || T.all || /^(SELECT|INPUT|TEXTAREA)$/.test(e.target.tagName) || document.querySelector('.mdl')) return;
    if (e.key === 'ArrowLeft' && T.i > 0) { T.i--; draw(); }
    else if (e.key === 'ArrowRight' && T.i < T.it.length - 1) { T.i++; draw(); }
    else if (/^[1-5]$/.test(e.key)) { var x = T.it[T.i], j = x.ord[+e.key - 1]; if (j != null) setAns(x, j); }
  });
  window.addEventListener('pagehide', function () { saveT(); });   /* закрыл вкладку — тест уже сохранён */

  /* одноразово: после «Разрешить» страница больше не работает — только пустой раздел «Тестирование» */
  function dead() {
    stopAll(); document.body.className = ''; history.replaceState(null, '', location.pathname + '#/testing/assigned/testings');
    shell(topCard('На сегодня нет назначенных тестирований'), { badge: 0 }); bindTop();
  }
  /* кнопка «← Библиотека» (как «Назад» в StudyPlay): всегда видна, если пришли из игры */
  function libBack() {
    /* кнопка стоит в верхней панели сразу справа от «трёх полосок» (см. shell) */
    document.addEventListener('click', function (e) {
      if (!e.target.closest || !e.target.closest('.libback')) return;
      var go = function () { saveT(); if (S.T) S.T.done = 1; stopAll(); location.href = backUrl(); };
      if (S.T && !S.T.done) ynbox((BACK ? 'Выйти в курс?' : 'Выйти в библиотеку?') + ' Тест сохранится — продолжишь с этого места' + (S.T.inf ? '.' : ' (время будет идти).'), go); else go();
    });
  }
  if (LIB) libBack();
  /* для помощника (platonus/helper.js) */
  window.PT = { resume: resume, startPack: function (qs, ttl, n, ct) { if (S.T && !S.T.done) return; S.s = 'cppn'; S.only = qs; S.ttl = ttl; S.inf = 1; S.pk = n; S.ct = ct || 0; if (!ct && window.PTH && PTH.on) PTH.on(); window.scrollTo(0, 0); seb(); }, S: S, esc: esc, fmt: fmt, modal: modal, toast: toast, sub: sub, redraw: function () { if (S.T && !S.T.done) draw(); }, pool: function () { return (S.data[S.s] || {}).base || []; }, data: function () { return S.data[S.s]; }, load: load,
    /* тест по своему списку (из журнала): работа над ошибками / незнакомые */
    /* ⏸ пауза времени (только с совёнком) */
    pause: function (on) { var T = S.T; if (!T || T.done) return false; if (T.inf) return true; if (on && !T.paused) { T.paused = Date.now(); T.hp = 1; } else if (!on && T.paused) { T.end += Date.now() - T.paused; T.paused = 0; } clock(); saveT(); return !!T.paused; },
    paused: function () { return !!(S.T && !S.T.done && S.T.paused); },
    startWith: function (s, qs, title) { if (S.T && !S.T.done) return; S.s = s; load(s).then(function () { S.only = qs; S.ttl = title; document.querySelectorAll('.mdl').forEach(function (m) { m.remove(); }); seb(); }); } };
  document.addEventListener('click', function (e) { if (window.PTH && e.target.closest && e.target.closest('[data-jr]')) PTH.journal(); });
  var used = null; try { used = JSON.parse(localStorage.getItem('pt-used') || 'null'); } catch (e) { }
  if (Object.keys(allT()).length) { app.innerHTML = '<div class="boot"><div class="spin"></div></div>'; resumeOffer(); }
  else if (LIB && S.s) { app.innerHTML = '<div class="boot"><div class="spin"></div></div>'; load(S.s).then(cabinet, pick); } else if (used) dead(); else pick();
})();
