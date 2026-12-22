/* 💻 Перенос прогресса на другой компьютер: всё, что помнит тренажёр (начатые тесты с ответами, журнал ошибок,
   слова лупы, память совёнка, секундомер, отметки лекции и карты), — в один файл и обратно.
   Файл ничего никуда не отправляет: его передаёт сам ученик. Перед загрузкой прежнее состояние кладём в 'pt-share-undo'. */
(function () {
  'use strict';
  var UNDO = 'pt-share-undo', SET = ['pt-help', 'pt-lupa', 'pt-trok', 'pt-wait'],
    KEYS = ['pt-live', 'pt-log', 'pt-words', 'pt-coach', 'pt-timer', 'pt-last', 'cpp-lek', 'cpp-karta'].concat(SET);
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function obj(s, d) { try { var v = JSON.parse(s); return v && typeof v === 'object' ? v : d; } catch (e) { return d; } }
  function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function got(t) { return t.it.filter(function (y) { return y.a != null; }).length; }
  function name(t) { return t.pk ? 'Пачка ' + t.pk : t.ttl || (t.inf ? 'Все вопросы' : 'Тест'); }
  function esc(s) { return PT.esc(String(s)); }
  function snap() { var o = {}; KEYS.forEach(function (k) { var v = get(k); if (v != null) o[k] = v; }); return o; }
  function tests(d) { var m = obj(d['pt-live'], {}); return Object.keys(m).filter(function (k) { return m[k] && Array.isArray(m[k].it); }).map(function (k) { return m[k]; }).sort(function (a, b) { return (b.u || 0) - (a.u || 0); }); }
  function when(t) { return new Date(t).toLocaleString('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }); }

  /* ---------- сохранить ---------- */
  function save() {
    var d = snap(), tm = obj(d['pt-timer'], null);
    if (tm && tm.run) { tm.seg = (tm.seg || 0) + Date.now() - tm.t0; tm.run = 0; d['pt-timer'] = JSON.stringify(tm); }
    var t = tests(d)[0], n = new Date(), p = function (x) { return (x < 10 ? '0' : '') + x; }, a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'ucheba-progress', v: 1, at: Date.now(), d: d })], { type: 'application/json' }));
    a.download = 'progress-' + (t ? got(t) + '-iz-' + t.it.length + '-' : '') + p(n.getDate()) + '.' + p(n.getMonth() + 1) + '-' + p(n.getHours()) + p(n.getMinutes()) + '.json';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
    return a.download;
  }

  /* ---------- прочитать: берём только известные ключи и только правильной формы ---------- */
  function parse(txt) {
    var f = obj(txt, null); if (!f || f.app !== 'ucheba-progress' || !f.d || typeof f.d !== 'object') return null;
    var o = {}; KEYS.forEach(function (k) { if (own(f.d, k) && typeof f.d[k] === 'string') o[k] = f.d[k]; });
    var L = obj(o['pt-live'], {}), C = {};
    Object.keys(L).forEach(function (k) {
      var t = L[k]; if (!/^[a-z]+\|[a-z]+$/.test(k) || !t || !Array.isArray(t.it) || !t.it.length || t.s !== k.split('|')[0]) return;
      if (!t.it.every(function (y) { return y && typeof y.id === 'string' && Array.isArray(y.ord) && y.ord.every(Number.isInteger) && (y.a == null || Number.isInteger(y.a)); })) return;
      if (t.ttl) t.ttl = String(t.ttl).replace(/[<>]/g, ''); if (t.pk) t.pk = +t.pk || 0; C[k] = t;
    });
    o['pt-live'] = JSON.stringify(C);
    ['pt-log', 'pt-coach', 'pt-timer', 'pt-last', 'cpp-lek', 'cpp-karta'].forEach(function (k) { if (k in o && (!obj(o[k], null) || Array.isArray(obj(o[k])))) delete o[k]; });
    if (!Array.isArray(obj(o['pt-words'], null))) delete o['pt-words'];
    return { at: +f.at || 0, d: o };
  }

  /* ---------- соединить с тем, что есть на этом компьютере ---------- */
  function merge(a, b) {   /* a — здесь, b — из файла */
    var r = {}, k, A, B; KEYS.forEach(function (x) { if (x in b) r[x] = b[x]; else if (x in a) r[x] = a[x]; });
    A = obj(a['pt-live'], {}); B = obj(b['pt-live'], {}); for (k in B) A[k] = B[k]; r['pt-live'] = JSON.stringify(A);   /* тот же тест — из файла, другие остаются */
    A = obj(a['pt-log'], {}); B = obj(b['pt-log'], {});
    Object.keys(B).forEach(function (s) { A[s] = A[s] || {}; Object.keys(B[s] || {}).forEach(function (id) { var x = A[s][id], y = B[s][id]; if (!x || (y.t || 0) >= (x.t || 0)) A[s][id] = y; }); }); r['pt-log'] = JSON.stringify(A);
    var W = obj(a['pt-words'], []), has = {}, key = function (o) { return o.s + '|' + String(o.w).toLowerCase(); }; if (!Array.isArray(W)) W = [];
    W.forEach(function (o) { has[key(o)] = 1; }); obj(b['pt-words'], []).forEach(function (o) { if (o && o.w && !has[key(o)]) W.push(o); }); r['pt-words'] = JSON.stringify(W);
    var ev = function (s) { var c = obj(s, {}); return Array.isArray(c.ev) ? c.ev.length : -1; }; if (ev(a['pt-coach']) > ev(b['pt-coach'])) r['pt-coach'] = a['pt-coach'];
    var st = function (s) { var c = obj(s, {}); return (c.s || 0) + (c.r || 0) + (c.seg || 0); }; if (st(a['pt-timer']) > st(b['pt-timer'])) r['pt-timer'] = a['pt-timer'];
    ['cpp-lek', 'cpp-karta'].forEach(function (n) { A = obj(a[n], {}); B = obj(b[n], {}); for (k in B) A[k] = Math.max(+A[k] || 0, +B[k] || 0); if (Object.keys(A).length) r[n] = JSON.stringify(A); });
    return r;
  }
  function put(d) { KEYS.forEach(function (k) { if (d[k] != null) localStorage.setItem(k, d[k]); else localStorage.removeItem(k); }); }
  function apply(d, undo) {
    var T = PT.S.T, was = snap(); if (T) T.done = 1;   /* чтобы открытый тест не записал себя поверх */
    try { localStorage.setItem(UNDO, JSON.stringify(was)); put(d); if (undo) localStorage.removeItem(UNDO); }
    catch (e) { put(was); if (T) T.done = 0; PT.modal('Не получилось', '<p class="ank-p">В браузере не хватило места. Прогресс на этом компьютере остался прежним.</p>'); return; }
    location.reload();
  }

  /* ---------- окно ---------- */
  function line(t) { return '<li><b>' + esc(name(t)) + '</b>: отвечено ' + got(t) + ' из ' + t.it.length + '</li>'; }
  function open() {
    document.querySelectorAll('.mdl').forEach(function (m) { m.remove(); });
    var L = tests(snap()), un = get(UNDO), m = PT.modal('Перенести прогресс на другой компьютер или телефон',
      '<div class="shr"><h6>1. На этом компьютере</h6>' + (L.length ? '<ul>' + L.map(line).join('') + '</ul>' : '<p class="ank-p">Начатых тестов здесь пока нет.</p>') +
      '<button type="button" class="btn btn-success" data-s="save">Скачать файл с прогрессом</button><p class="ank-p" data-s-ok aria-live="polite">Отправь файл себе, например в Telegram.</p>' +
      '<h6>2. На другом компьютере или телефоне</h6><p class="ank-p">Открой этот же сайт, нажми «Перенести» в секундомере и выбери файл.</p>' +
      '<button type="button" class="btn btn-primary" data-s="load">Загрузить файл с прогрессом</button><input type="file" hidden>' +
      (un ? '<p class="ank-p"><button type="button" class="shr-l" data-s="undo">Вернуть, как было до загрузки</button></p>' : '') + '</div>');
    var inp = m.querySelector('input');
    inp.onchange = function () { var f = inp.files[0]; inp.value = ''; if (f) f.text().then(ask); };
    m.addEventListener('click', function (e) {
      var b = e.target.closest('[data-s]'); if (!b) return; b = b.getAttribute('data-s');
      if (b === 'save') m.querySelector('[data-s-ok]').innerHTML = 'Файл <b>' + esc(save()) + '</b> скачан в «Загрузки». Отправь его себе, например в Telegram.';
      if (b === 'load') inp.click();
      if (b === 'undo' && confirm('Вернуть прогресс, который был до загрузки файла?')) apply(obj(un, {}), 1);
    });
  }
  function ask(txt) {
    var f = parse(txt); document.querySelectorAll('.mdl').forEach(function (m) { m.remove(); });
    if (!f) { PT.modal('Это не тот файл', '<p class="ank-p">Нужен файл, который скачала кнопка «Скачать файл с прогрессом». Его имя начинается с progress.</p>'); return; }
    var now = snap(), H = obj(now['pt-live'], {}), F = obj(f.d['pt-live'], {}), L = tests(f.d),
      less = Object.keys(F).filter(function (k) { return H[k] && H[k].it && got(H[k]) > 0; });
    var m = PT.modal('Загрузить прогресс?', '<div class="shr"><p class="ank-p">Файл сохранён ' + esc(when(f.at)) + '. В нём:</p>' + (L.length ? '<ul>' + L.map(line).join('') + '</ul>' : '<p class="ank-p">Начатых тестов нет, только журнал и слова.</p>') +
      (less.length ? '<p class="shr-w">Эти тесты уже начаты и здесь. Их заменит файл:</p><ul>' + less.map(function (k) { return line(H[k]); }).join('') + '</ul>' : '') + '</div>',
      '<button class="btn btn-outline" data-n type="button">Отмена</button><button class="btn btn-success" data-y type="button">Загрузить</button>');
    m.querySelector('[data-n]').onclick = function () { m.remove(); };
    m.querySelector('[data-y]').onclick = function () { apply(merge(snap(), f.d)); };
  }

  /* кнопка — в секундомере: он виден и в меню, и во время теста */
  var css = document.createElement('style');
  css.textContent = '#ptm .row+.row{margin-top:6px}.shr h6{margin:0 0 6px;font-size:16px;font-weight:600;color:#2b3440}.shr h6:not(:first-child){margin-top:20px}.shr ul{margin:0 0 12px;padding-left:20px;color:#2b3440;font-size:15px;line-height:1.5}.shr [data-s-ok]{margin-top:10px}.shr-w{margin:0 0 6px;color:#9a4b00;font-weight:600}.shr-l{border:0;background:none;padding:0;margin-top:14px;color:#2a6ca8;font:inherit;text-decoration:underline;cursor:pointer}';
  document.head.appendChild(css);
  var bd = document.querySelector('#ptm .body');
  if (bd) bd.insertAdjacentHTML('beforeend', '<div class="row"><button type="button" data-share title="Перенести прогресс на другой компьютер или телефон">💻 Перенести</button></div>');
  document.addEventListener('click', function (e) { if (!e.target.closest || !e.target.closest('[data-share]')) return; e.preventDefault(); if (PT.S.T && !PT.S.T.done && PT.S.T.ct) return; open(); });
  window.SHARE = { open: open, save: save, parse: parse, merge: merge, ask: ask, snap: snap };
})();
