/* Секундомер занятия: сколько учусь и сколько отдыхаю. Свой ключ 'pt-timer', от таймера теста не зависит. */
(function () {
  'use strict';
  if (document.getElementById('ptm')) return;
  var KEY = 'pt-timer', S;
  function fresh() { return { m: 's', run: 0, t0: 0, seg: 0, s: 0, r: 0, q0: null, mini: 0 }; }
  try { S = JSON.parse(localStorage.getItem(KEY)) || fresh(); } catch (e) { S = fresh(); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  function cur() { return S.seg + (S.run ? Date.now() - S.t0 : 0); }
  function fmt(ms) { var s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); s %= 60; return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (s < 10 ? '0' : '') + s; }
  function done() { var T = window.PT && PT.S && PT.S.T; if (!T || !T.it) return null; return T.it.filter(function (x) { return x.a != null; }).length; }
  var css = document.createElement('style');
  css.textContent = '#ptm{position:fixed;left:14px;bottom:14px;z-index:60;width:210px;background:#fff;color:#2b2b35;border:2px solid #1f9d6b;border-radius:14px;box-shadow:0 8px 26px rgba(0,0,0,.18);padding:10px 12px;font:13px/1.35 system-ui,sans-serif}'
    + '#ptm.r{border-color:#2f7fd6}#ptm.over{border-color:#e08a00;background:#fff8e8}#ptm .h{display:flex;justify-content:space-between;align-items:center;font-weight:700}'
    + '#ptm .big{font-size:30px;font-weight:700;font-variant-numeric:tabular-nums;text-align:center;margin:2px 0}#ptm .sub{color:#666;font-size:12px;text-align:center}'
    + '#ptm .row{display:flex;gap:6px;margin-top:8px}#ptm button{border:1px solid #d4d4de;background:#f6f6f9;border-radius:8px;padding:6px 8px;cursor:pointer;font:inherit;color:inherit}#ptm .row button{flex:1}'
    + '#ptm .x{border:0;background:none;padding:0 4px}#ptm.mini{width:auto}#ptm.mini .body{display:none}';
  document.head.appendChild(css);
  var el = document.createElement('div'); el.id = 'ptm';
  el.innerHTML = '<div class="h"><span data-k="name"></span><button class="x" data-a="mini" title="Свернуть / развернуть">▾</button></div><div class="body"><div class="big" data-k="big"></div><div class="sub" data-k="tip"></div><div class="sub" data-k="tot"></div><div class="row"><button data-a="run"></button><button data-a="mode"></button></div><div class="row"><button data-a="zero">↺ Обнулить</button></div></div>';
  document.body.appendChild(el);
  function q(k) { return el.querySelector('[data-k="' + k + '"]'); }
  function draw() {
    var c = cur(), rest = S.m === 'r', over = c >= (rest ? 5 : 25) * 60000, n = done();
    el.className = (rest ? 'r' : '') + (over ? ' over' : '') + (S.mini ? ' mini' : '');
    q('name').textContent = (rest ? '☕ Отдых' : '📚 Учусь') + (S.mini ? ' ' + fmt(c) : '') + (S.run ? '' : ' · стоп');
    q('big').textContent = fmt(c);
    q('tip').textContent = over ? (rest ? '5 минут прошло — пора учиться' : '25 минут прошло — отдохни') : (!rest && n != null && S.q0 != null ? 'вопросов за круг: ' + Math.max(0, n - S.q0) : (rest ? 'отдых 5 минут' : 'круг 25 минут'));
    q('tot').textContent = 'всего: учёба ' + fmt(S.s + (rest ? 0 : c)) + ' · отдых ' + fmt(S.r + (rest ? c : 0));
    el.querySelector('[data-a="run"]').textContent = S.run ? '⏸ Стоп' : '▶ Старт';
    el.querySelector('[data-a="mode"]').textContent = rest ? '📚 Учиться' : '☕ Перерыв';
  }
  el.addEventListener('click', function (e) {
    var b = e.target.closest('[data-a]'); if (!b) return; var a = b.getAttribute('data-a');
    if (a === 'mini') S.mini = S.mini ? 0 : 1;
    else if (a === 'run') { if (S.run) { S.seg = cur(); S.run = 0; } else { S.t0 = Date.now(); S.run = 1; if (S.m === 's' && S.q0 == null) S.q0 = done(); } }
    else if (a === 'mode') { S[S.m] += cur(); S.m = S.m === 's' ? 'r' : 's'; S.seg = 0; S.t0 = Date.now(); S.run = 1; S.q0 = S.m === 's' ? done() : null; }
    else if (a === 'zero') { if (!confirm('Обнулить секундомер учёбы и отдыха?')) return; var m = S.mini; S = fresh(); S.mini = m; }
    save(); draw();
  });
  setInterval(draw, 500); draw();
})();
