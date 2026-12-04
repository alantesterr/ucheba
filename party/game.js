/* «Предатель в библиотеке» — клиент. Свои герои-читатели и своя карта-библиотека. */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var cv = $('#c'), c = cv.getContext('2d');
  var ws = null, MAP = null, COLORS = [], ME = null, S = null, TOPICS = null, myCol = localStorage.getItem('pt-col') || '';
  var token = localStorage.getItem('pt-tok'); if (!token) { token = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem('pt-tok', token); }
  var me = { x: 0, y: 0, d: 1, mv: 0 }, others = {}, keys = {}, joy = { x: 0, y: 0 }, lastSend = 0, placed = false, roleShown = false, lobbyHidden = false;
  var R = 14, SPEED = 190, spec = null, mmBig = false;

  /* ---------- вход ---------- */
  var DEF = ['#e2453c', '#2f6fdb', '#2fa84f', '#f0c419', '#9b4fd0', '#f08a24', '#22b8c8', '#e86fb0', '#7a5230', '#e8e8e8'];
  $('#nm').value = localStorage.getItem('pt-name') || '';
  function colsUI() { $('#cols').innerHTML = DEF.map(function (k) { return '<button style="background:' + k + '" data-c="' + k + '" class="' + (k === myCol ? 'on' : '') + '"></button>'; }).join(''); }
  colsUI(); $('#cols').onclick = function (e) { var k = e.target.getAttribute('data-c'); if (k) { myCol = k; localStorage.setItem('pt-col', k); colsUI(); } };
  $('#go').onclick = function () { var n = $('#nm').value.trim() || 'Игрок'; localStorage.setItem('pt-name', n); connect(n); };
  $('#nm').onkeydown = function (e) { if (e.key === 'Enter') $('#go').click(); };
  if (localStorage.getItem('pt-in') === '1' && localStorage.getItem('pt-name')) connect(localStorage.getItem('pt-name'));

  function connect(name) {
    $('#go').disabled = true;
    ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws');
    ws.onopen = function () { ws.send(JSON.stringify({ token: token, name: name, color: myCol })); localStorage.setItem('pt-in', '1'); };
    ws.onmessage = function (e) { try { onMsg(JSON.parse(e.data)); } catch (er) { window.PTERR = String(er && er.stack || er); } };
    ws.onclose = function () { $('#go').disabled = false; if (S) { toast('Связь потеряна, переподключаюсь…'); setTimeout(function () { connect(name); }, 1500); } };
  }
  function send(o) { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); }

  function onMsg(m) {
    if (m.t === 'hi') { MAP = m.map; COLORS = m.colors; ME = m.id; $('#join').classList.add('hide'); $('#ctl').classList.remove('hide'); fsBtn(); if (!TOPICS) fetch('/topics').then(function (r) { return r.json(); }).then(function (t) { TOPICS = t; lobbyUI(true); }); return; }
    if (m.t === 'toast') return toast(m.m);
    if (m.t === 'ask') return askUI(m);
    if (m.t === 'res') return resUI(m);
    if (m.t === 'st') return state(m);
  }

  /* ---------- состояние от сервера ---------- */
  var prevPhase = null;
  function state(m) {
    var was = S; S = m; window.PT = { S: m, me: me };
    var mine = m.ps.filter(function (p) { return p.id === ME; })[0];
    if (mine && (!placed || (was && was.phase !== m.phase && m.phase === 'play'))) { me.x = mine.x; me.y = mine.y; placed = true; }
    m.ps.forEach(function (p) { if (p.id === ME) return; var o = others[p.id] || (others[p.id] = { x: p.x, y: p.y }); o.tx = p.x; o.ty = p.y; o.p = p; o.seen = performance.now(); });
    Object.keys(others).forEach(function (k) { if (!m.ps.some(function (p) { return p.id === k; })) delete others[k]; });
    if (m.phase !== prevPhase) {
      if (m.phase === 'play') { roleShown = false; closeAsk(); showRole(); }
      if (m.phase === 'end') { closeAsk(); endUI(); }
      if (m.phase === 'lobby') { $('#big').classList.add('hide'); lobbyHidden = false; }
      prevPhase = m.phase;
    }
    var host = m.me.host; $('#lobby').classList.toggle('hide', m.phase !== 'lobby' || lobbyHidden || !host); $('#showL').classList.toggle('hide', m.phase !== 'lobby' || (host && !lobbyHidden)); $('#showL').textContent = host ? 'Настройки ↑ · игроков ' + m.ps.length : 'Ждём, когда ведущий начнёт · игроков ' + m.ps.length; $('#showL').classList.toggle('wait', !host);
    $('#hud').classList.toggle('hide', m.phase !== 'play');
    if (m.phase === 'lobby') lobbyUI(false);
    if (m.phase === 'play') hud();
    if (m.phase === 'end') endUI();
    $('#log').innerHTML = (m.log || []).map(function (l) { return '<div>' + esc(l) + '</div>'; }).join('');
  }

  /* ---------- лобби: игроки и выбор предметов/тем ---------- */
  var lobbyKey = '';
  function lobbyUI(force) {
    if (!S || S.phase !== 'lobby') return;
    var host = S.me.host;
    $('#pl').innerHTML = S.ps.map(function (p) { return '<li><span class="dot" style="background:' + p.c + '"></span>' + esc(p.n) + (p.id === ME ? ' (ты)' : '') + '</li>'; }).join('');
    $('#who').textContent = host ? 'Ты ведущий: выбери темы и начни.' : 'Темы выбирает ведущий. Пока можно погулять по карте.';
    $('#start').classList.toggle('hide', !host);
    var sh = $('#share'), link = 'https://alantesterr.github.io/ucheba/party/app/?u=' + encodeURIComponent(location.origin); if (sh.getAttribute('data-l') !== link) { sh.setAttribute('data-l', link); sh.innerHTML = /trycloudflare|https:/.test(location.origin) ? '<span>Ссылка для друзей (откроется на весь экран):</span><code>' + esc(link) + '</code><button class="btn" id="cpy">Копировать</button>' : '<span>Чтобы позвать друзей издалека, запусти start.bat с cloudflared и зайди по ссылке trycloudflare.</span>'; var cb = $('#cpy'); if (cb) cb.onclick = function () { (navigator.clipboard ? navigator.clipboard.writeText(link) : Promise.reject()).then(function () { toast('Скопировано — кидай в чат'); }).catch(function () { prompt('Скопируй ссылку:', link); }); }; }
    $('#sum').textContent = 'Вопросов в выбранных темах: ' + S.pool + ' · игроков: ' + S.ps.length;
    if (!TOPICS) return;
    var key = JSON.stringify(S.set) + host; if (!force && key === lobbyKey) return; lobbyKey = key;
    var ls = $('#ls'), open = {}; Array.prototype.forEach.call(ls.querySelectorAll('details[open]'), function (d) { open[d.getAttribute('data-s')] = 1; });
    var st = S.set, dis = host ? '' : ' disabled';
    var h = '<div class="nums">' + [['tasks', 'Заданий для победы'], ['traitors', 'Предателей'], ['wrongCd', 'Ждать после ошибки, с'], ['killCd', 'Нож остывает, с'], ['sabCd', 'Саботаж раз в, с'], ['stationCd', 'Место отдыхает, с']].map(function (z) { return '<label><input type="number" data-n="' + z[0] + '" value="' + st[z[0]] + '"' + dis + '>' + z[1] + '</label>'; }).join('') + '</div>';
    h += Object.keys(TOPICS).map(function (s) {
      var T = TOPICS[s], sel = st.subj[s] || [], tot = T.topics.reduce(function (a, t) { return a + (T.n[t.n] || 0); }, 0);
      return '<details class="subj" data-s="' + s + '"' + (open[s] || sel.length ? ' open' : '') + '><summary>' + esc(T.title) + '<em>' + (sel.length ? 'тем ' + sel.length + ' из ' + T.topics.length : 'не выбран') + ' · тестов ' + tot + '</em></summary>' +
        (host ? '<div class="tsel"><button data-all="' + s + '">все темы</button><button data-none="' + s + '">убрать</button></div>' : '') +
        '<div class="tl">' + T.topics.map(function (t) { var n = T.n[t.n] || 0; return '<label><input type="checkbox" data-s="' + s + '" data-t="' + t.n + '"' + (sel.indexOf(t.n) >= 0 ? ' checked' : '') + (n ? '' : ' disabled') + dis + '><span>' + t.n + '. ' + esc(t.t) + '</span><i>' + n + '</i></label>'; }).join('') + '</div></details>';
    }).join('');
    ls.innerHTML = h;
  }
  function readSet() {
    var subj = {}; Array.prototype.forEach.call($('#ls').querySelectorAll('input[data-t]:checked'), function (i) { var s = i.getAttribute('data-s'); (subj[s] = subj[s] || []).push(+i.getAttribute('data-t')); });
    var o = { subj: subj }; Array.prototype.forEach.call($('#ls').querySelectorAll('input[data-n]'), function (i) { o[i.getAttribute('data-n')] = +i.value; }); return o;
  }
  $('#ls').addEventListener('change', function () { if (S && S.me.host) send({ t: 'set', set: readSet() }); });
  $('#ls').addEventListener('click', function (e) {
    var a = e.target.getAttribute('data-all'), n = e.target.getAttribute('data-none'), s = a || n; if (!s) return;
    Array.prototype.forEach.call($('#ls').querySelectorAll('input[data-s="' + s + '"]'), function (i) { if (!i.disabled) i.checked = !!a; }); send({ t: 'set', set: readSet() });
  });
  $('#start').onclick = function () { send({ t: 'start' }); };
  $('#hideL').onclick = function () { lobbyHidden = true; state(S); };
  $('#showL').onclick = function () { if (!S || !S.me.host) return; lobbyHidden = false; lobbyKey = ''; state(S); };

  /* ---------- роль, верх, конец ---------- */
  function showRole() {
    var tr = S.me.role === 'traitor', mates = S.ps.filter(function (p) { return p.tr && p.id !== ME; }).map(function (p) { return esc(p.n); });
    var b = $('#big'); b.innerHTML = '<h1 style="color:' + (tr ? '#ff5a4a' : '#7fe39a') + '">' + (tr ? 'Ты — ПРЕДАТЕЛЬ' : 'Ты — читатель') + '</h1><p>' + (tr ? 'Нажми «Нож», ответь на вопрос — получишь нож. Подкрадись и убери читателя. Кнопка 💡 выключает свет.' + (mates.length ? '<br>Твои напарники: ' + mates.join(', ') : '') : 'Бегай по библиотеке к жёлтым местам, отвечай на вопросы. Вместе наберите ' + S.tasks + ' заданий.') + '</p>';
    b.classList.remove('hide'); setTimeout(function () { if (S.phase === 'play') b.classList.add('hide'); }, 3500);
  }
  function hud() {
    var p = Math.min(100, S.progress / S.tasks * 100); $('#pb').style.width = p + '%'; $('#pt').textContent = 'Задания: ' + S.progress + ' из ' + S.tasks;
    var r = $('#role'), tr = S.me.role === 'traitor'; r.className = 'role' + (tr ? ' tr' : ''); r.textContent = (S.me.dead ? '👻 ' : '') + (tr ? 'Предатель' : 'Читатель') + (tr ? '' : ' · сделал ' + S.me.done);
  }
  var endKey = '';
  function endUI() {
    var key = S.win + S.me.host + S.ps.length; if (key === endKey && !$('#big').classList.contains('hide')) return; endKey = key;
    var cw = S.win === 'crew', b = $('#big');
    b.innerHTML = '<h1 style="color:' + (cw ? '#7fe39a' : '#ff5a4a') + '">' + (cw ? 'Победили читатели' : 'Победили предатели') + '</h1><p>Заданий выполнено: ' + S.progress + ' из ' + S.tasks + '</p><div class="tbl">' +
      S.ps.map(function (p) { return '<div><span class="dot" style="background:' + p.c + '"></span>' + esc(p.n) + (p.tr ? ' — <b style="color:#ff6b5a">предатель</b>' : ' — заданий: ' + (p.done || 0)) + (p.dead ? ' ☠' : '') + '</div>'; }).join('') + '</div>' +
      (S.me.host ? '<div style="display:flex;gap:10px"><button class="btn p" id="again">Ещё раз</button><button class="btn" id="tolob">В лобби</button></div>' : '<p>Ждём ведущего…</p>');
    b.classList.remove('hide');
    var a = $('#again'), l = $('#tolob'); if (a) a.onclick = function () { send({ t: 'start' }); }; if (l) l.onclick = function () { send({ t: 'lobby' }); };
  }

  /* ---------- вопросы ---------- */
  var asking = null, resT = 0;
  var KIND = { task: 'Задание', knife: 'Получить нож', fix: 'Починить свет' };
  function fmt(t) { return esc(t).replace(/```\w*\n?([\s\S]*?)```/g, function (_, code) { return '<pre>' + code + '</pre>'; }).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); }
  function askUI(m) {
    asking = m; var a = $('#ask'); clearTimeout(resT);
    a.innerHTML = '<div class="k">' + KIND[m.kind] + '<span class="sp"></span><button class="x" id="ax">✕</button></div><div class="q">' + fmt(m.q) + '</div>' + (m.tr ? '<div class="tr">' + fmt(m.tr) + '</div>' : '') +
      '<div class="ops">' + m.opts.map(function (o, i) { return '<button data-i="' + i + '">' + (i + 1) + '. ' + fmt(o) + '</button>'; }).join('') + '</div><div class="res"></div>';
    a.classList.remove('hide');
    a.querySelector('.ops').onclick = function (e) { var b = e.target.closest('[data-i]'); if (!b || !asking || asking.done) return; asking.done = 1; send({ t: 'answer', kind: m.kind, i: +b.getAttribute('data-i') }); };
    $('#ax').onclick = function () { send({ t: 'cancel' }); closeAsk(); };
  }
  function resUI(r) {
    if (!asking) return; var bs = $('#ask').querySelectorAll('[data-i]');
    if (bs[r.i]) bs[r.i].classList.add(r.ok ? 'ok' : 'bad'); if (!r.ok && bs[r.right]) bs[r.right].classList.add('ok');
    $('#ask .res').innerHTML = r.ok ? '<span style="color:#7fe39a">✓ Верно!' + (r.kind === 'knife' ? ' Нож у тебя.' : r.kind === 'fix' ? ' Свет горит.' : ' +1 задание') + '</span>' : '<span style="color:#ff7a6a">✗ Неверно. Жди ' + r.wait + ' с — потом этот же вопрос ещё раз.</span>';
    beep(r.ok); resT = setTimeout(closeAsk, r.ok ? 1100 : 2600);
  }
  function closeAsk() { asking = null; $('#ask').classList.add('hide'); }

  /* ---------- звук без файлов ---------- */
  var AC = null;
  function beep(ok) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); var o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = ok ? 660 : 180; o.type = ok ? 'triangle' : 'sawtooth'; g.gain.setValueAtTime(.15, AC.currentTime); g.gain.exponentialRampToValueAtTime(.001, AC.currentTime + (ok ? .35 : .5)); o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + .5); if (ok) { var o2 = AC.createOscillator(), g2 = AC.createGain(); o2.frequency.value = 990; o2.type = 'triangle'; g2.gain.setValueAtTime(.12, AC.currentTime + .12); g2.gain.exponentialRampToValueAtTime(.001, AC.currentTime + .5); o2.connect(g2); g2.connect(AC.destination); o2.start(AC.currentTime + .12); o2.stop(AC.currentTime + .6); } } catch (e) {} }

  var tT = 0; function toast(m) { var t = $('#toast'); t.textContent = m; t.classList.remove('hide'); clearTimeout(tT); tT = setTimeout(function () { t.classList.add('hide'); }, 2400); }

  /* ---------- управление: клавиатура, джойстик, кнопки ---------- */
  addEventListener('keydown', function (e) { if (e.target.tagName === 'INPUT') return; keys[e.code] = 1; if (asking && /^Digit[1-9]$/.test(e.code)) { var b = $('#ask').querySelectorAll('[data-i]')[+e.code.slice(5) - 1]; if (b) b.click(); return; } if (e.code === 'Escape' && asking) { send({ t: 'cancel' }); closeAsk(); } if (asking) return; if (e.code === 'KeyE' || e.code === 'Space') doUse(); if (e.code === 'KeyQ') doKill(); if (e.code === 'KeyR') doSab(); });
  addEventListener('keyup', function (e) { keys[e.code] = 0; }); addEventListener('blur', function () { keys = {}; });
  var jz = $('#joy'), jk = jz.querySelector('i'), jid = null;
  function jmove(t) { var r = jz.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, dx = t.clientX - cx, dy = t.clientY - cy, L = Math.hypot(dx, dy), M = r.width / 2 - 10; if (L > M) { dx *= M / L; dy *= M / L; } joy.x = dx / M; joy.y = dy / M; jk.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; }
  jz.addEventListener('touchstart', function (e) { e.preventDefault(); var t = e.changedTouches[0]; jid = t.identifier; jmove(t); }, { passive: false });
  addEventListener('touchmove', function (e) { for (var i = 0; i < e.changedTouches.length; i++) if (e.changedTouches[i].identifier === jid) { e.preventDefault(); jmove(e.changedTouches[i]); } }, { passive: false });
  addEventListener('touchend', function (e) { for (var i = 0; i < e.changedTouches.length; i++) if (e.changedTouches[i].identifier === jid) { jid = null; joy.x = joy.y = 0; jk.style.transform = ''; } });
  /* мышью тоже можно тянуть джойстик (для проверки на ПК) */
  jz.addEventListener('mousedown', function (e) { jid = 'm'; jmove(e); }); addEventListener('mousemove', function (e) { if (jid === 'm') jmove(e); }); addEventListener('mouseup', function () { if (jid === 'm') { jid = null; joy.x = joy.y = 0; jk.style.transform = ''; } });
  function tap(el, f) { el.addEventListener('touchstart', function (e) { e.preventDefault(); f(); }, { passive: false }); el.addEventListener('click', f); }
  tap($('#bUse'), doUse); tap($('#bKill'), doKill); tap($('#bSab'), doSab); tap($('#bSpec'), doSpec);
  function doSpec() { if (!S || !S.me.dead) return; var L = S.ps.filter(function (p) { return p.id !== ME && !p.dead; }); if (!L.length) return toast('Смотреть не за кем'); var i = L.map(function (p) { return p.id; }).indexOf(spec); spec = i + 1 < L.length ? L[i + 1].id : null; toast(spec ? 'Смотришь за: ' + L[i + 1].n : 'Снова ты'); }
  function camT() { var o = spec && others[spec]; if (o && o.p && !o.p.dead && S.me.dead) return o; spec = null; return me; }

  function nearStation() { if (!MAP) return null; var best = null, bd = 80; MAP.stations.forEach(function (s) { var d = Math.hypot(s.x - me.x, s.y - me.y); if (d < bd) { bd = d; best = s; } }); return best; }
  function nearVictim() { if (!S) return null; var best = null, bd = 80; S.ps.forEach(function (p) { if (p.id === ME || p.dead || p.tr) return; var o = others[p.id]; if (!o) return; var d = Math.hypot(o.x - me.x, o.y - me.y); if (d < bd) { bd = d; best = p; } }); return best; }
  function doUse() { if (!S || S.phase !== 'play' || asking) return; var s = nearStation(); if (!s) return toast('Подойди к светящемуся месту'); send({ t: 'use', st: s.id }); }
  function doKill() { if (!S || S.phase !== 'play' || S.me.role !== 'traitor' || S.me.dead || asking) return; if (!S.me.knife) return send({ t: 'knife' }); var v = nearVictim(); if (!v) return toast('Рядом никого'); send({ t: 'kill', id: v.id }); }
  function doSab() { if (!S || S.phase !== 'play' || S.me.role !== 'traitor' || S.me.dead) return; send({ t: 'sab' }); }

  function fsBtn() {
    var f = $('#fs'), de = document.documentElement; if ((!de.requestFullscreen && !de.webkitRequestFullscreen) || window.top !== window) return;
    f.classList.remove('hide'); f.onclick = function () { (de.requestFullscreen || de.webkitRequestFullscreen).call(de).then(function () { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(function () {}); }).catch(function () {}); };
    document.addEventListener('fullscreenchange', function () { f.classList.toggle('hide', !!document.fullscreenElement); });
  }
  if (matchMedia('(pointer:coarse)').matches) $('#rot').classList.add('need');

  function buttons() {
    if (!S) return; var play = S.phase === 'play', tr = S.me.role === 'traitor' && play && !S.me.dead, cd = S.me.cd;
    var st = nearStation(), canUse = play && st && (st.fix ? !S.lights && !tr && !S.me.dead : !tr);
    var bu = $('#bUse'); bu.classList.toggle('off', !canUse); bu.innerHTML = '<span>' + (st && st.fix ? '🔧' : '✋') + '</span>' + (st && st.fix ? 'Починить' : 'Использовать') + (play && !tr && cd.task > 0 ? '<em>' + Math.ceil(cd.task) + '</em>' : '');
    var bk = $('#bKill'); bk.classList.toggle('hide', !tr); bk.classList.toggle('kill', !!S.me.knife); bk.classList.toggle('knife', !S.me.knife);
    var wait = Math.max(cd.kill, S.me.knife ? 0 : cd.knife), vic = S.me.knife && nearVictim();
    bk.classList.toggle('off', S.me.knife ? !vic : wait > 0);
    bk.innerHTML = '<span>🔪</span>' + (S.me.knife ? 'Убить' : 'Нож') + (wait > 0 && !S.me.knife ? '<em>' + Math.ceil(wait) + '</em>' : '');
    var sp = $('#bSpec'), spp = spec && others[spec]; sp.classList.toggle('hide', !(play && S.me.dead)); sp.innerHTML = '<span>👁</span>' + (spp ? esc(spp.p.n) : 'Смотреть');
    var bs = $('#bSab'); bs.classList.toggle('hide', !tr); bs.classList.toggle('off', cd.sab > 0 || !S.lights); bs.innerHTML = '<span>💡</span>Свет' + (cd.sab > 0 ? '<em>' + Math.ceil(cd.sab) + '</em>' : '');
  }

  /* ---------- движение и столкновения ---------- */
  function hit(x, y) {
    if (!MAP) return false;
    var L = MAP.walls, i, r;
    for (i = 0; i < L.length; i++) { r = L[i]; if (x + R > r[0] && x - R < r[0] + r[2] && y + R > r[1] && y - R < r[1] + r[3]) return true; }
    for (i = 0; i < MAP.obs.length; i++) { r = MAP.obs[i]; if (x + R > r.x && x - R < r.x + r.w && y + R > r.y && y - R < r.y + r.h) return true; }
    return false;
  }
  function step(dt) {
    if (!S || !placed) return;
    var dx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + joy.x, dy = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0) + joy.y, L = Math.hypot(dx, dy);
    if (asking || S.phase === 'end' || (S.phase === 'lobby' && !lobbyHidden && S.me.host)) L = 0;
    me.mv = L > .15 ? 1 : 0; if (me.mv) spec = null;
    if (me.mv) { if (L > 1) { dx /= L; dy /= L; } var v = SPEED * (S.me.dead ? 1.25 : 1) * dt, nx = me.x + dx * v, ny = me.y + dy * v; if (!hit(nx, me.y)) me.x = nx; if (!hit(me.x, ny)) me.y = ny; if (Math.abs(dx) > .1) me.d = dx > 0 ? 1 : -1; }
    var t = performance.now(); if (t - lastSend > 66) { lastSend = t; send({ t: 'move', x: Math.round(me.x), y: Math.round(me.y), d: me.d, mv: me.mv }); }
    var k = Math.min(1, dt * 12); Object.keys(others).forEach(function (id) { var o = others[id]; o.x += (o.tx - o.x) * k; o.y += (o.ty - o.y) * k; });
  }

  /* ---------- рисование ---------- */
  var DPR = 1, W = 0, H = 0, ZOOM = 1;
  function resize() { DPR = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; ZOOM = Math.max(.7, Math.min(1.6, Math.max(W, H) / 760)); }
  addEventListener('resize', resize); resize();

  var BOOKC = ['#8c2f2f', '#2f5a8c', '#3b7a3b', '#9a7b2f', '#5c3b7a', '#7a4a2f', '#2f7a72', '#a05a2a'];
  function drawMap(t) {
    c.fillStyle = '#2b2118'; c.fillRect(0, 0, MAP.w, MAP.h);
    // каменный пол коридоров
    c.fillStyle = '#3a3028'; for (var x = 0; x < MAP.w; x += 64) for (var y = 0; y < MAP.h; y += 64) { if (((x + y) / 64) % 2) c.fillRect(x, y, 64, 64); }
    // комнаты: паркет
    MAP.rooms.forEach(function (r) {
      c.fillStyle = r.floor; c.fillRect(r.x, r.y, r.w, r.h);
      c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 2; for (var yy = r.y; yy < r.y + r.h; yy += 22) { c.beginPath(); c.moveTo(r.x, yy); c.lineTo(r.x + r.w, yy); c.stroke(); for (var xx = r.x + ((yy / 22) % 2) * 40; xx < r.x + r.w; xx += 80) { c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx, yy + 22); c.stroke(); } }
      // ковёр
      c.fillStyle = 'rgba(140,30,40,.35)'; c.fillRect(r.x + r.w * .3, r.y + r.h * .3, r.w * .4, r.h * .4); c.strokeStyle = 'rgba(230,190,90,.4)'; c.strokeRect(r.x + r.w * .3 + 6, r.y + r.h * .3 + 6, r.w * .4 - 12, r.h * .4 - 12);
    });
    // препятствия
    MAP.obs.forEach(function (o, i) {
      if (o.k === 'shelf') {
        c.fillStyle = '#3d2614'; c.fillRect(o.x, o.y, o.w, o.h); c.fillStyle = '#5a3a1e'; c.fillRect(o.x + 3, o.y + 3, o.w - 6, o.h - 6);
        var vert = o.h > o.w, n = Math.floor((vert ? o.h : o.w) / 8);
        for (var k = 0; k < n; k++) { c.fillStyle = BOOKC[(k * 7 + i * 3) % BOOKC.length]; if (vert) c.fillRect(o.x + 6, o.y + 5 + k * 8, o.w - 12, 6); else c.fillRect(o.x + 5 + k * 8, o.y + 6, 6, o.h - 12); }
      } else {
        c.fillStyle = '#4a2e18'; c.fillRect(o.x + 4, o.y + 6, o.w, o.h); c.fillStyle = '#7a5230'; c.fillRect(o.x, o.y, o.w, o.h); c.fillStyle = '#8d6238'; c.fillRect(o.x + 4, o.y + 4, o.w - 8, o.h - 8);
        c.fillStyle = '#efe3c4'; c.fillRect(o.x + o.w * .2, o.y + o.h * .3, 22, 16); c.fillStyle = '#c9b48a'; c.fillRect(o.x + o.w * .2 + 11, o.y + o.h * .3, 1, 16);
        c.fillStyle = '#ffd77a'; c.beginPath(); c.arc(o.x + o.w * .75, o.y + o.h * .45, 6, 0, 7); c.fill();
      }
    });
    // стены
    MAP.walls.forEach(function (w) { c.fillStyle = '#1a110a'; c.fillRect(w[0], w[1], w[2], w[3]); c.fillStyle = '#4a3020'; c.fillRect(w[0], w[1], w[2], Math.min(8, w[3])); });
    // подписи комнат
    c.font = 'bold 18px system-ui'; c.textAlign = 'center'; c.fillStyle = 'rgba(255,230,180,.35)'; MAP.rooms.forEach(function (r) { c.fillText(r.n, r.x + r.w / 2, r.y + 44); });
  }
  function drawStations(t) {
    var tr = S.me.role === 'traitor', play = S.phase === 'play';
    MAP.stations.forEach(function (s) {
      var rest = S.me.stcd && S.me.stcd[s.id], on;
      if (s.fix) on = play && !S.lights; else on = play && !tr && !rest;
      var p = .6 + .4 * Math.sin(t / 300);
      if (s.fix) { c.fillStyle = '#555'; c.fillRect(s.x - 16, s.y - 22, 32, 44); c.fillStyle = on ? 'rgba(255,60,40,' + p + ')' : '#2a8a3a'; c.fillRect(s.x - 8, s.y - 14, 16, 10); c.fillStyle = '#ddd'; c.fillRect(s.x - 10, s.y + 2, 20, 4); c.fillRect(s.x - 10, s.y + 10, 20, 4); }
      else { c.fillStyle = '#6b4526'; c.fillRect(s.x - 14, s.y - 14, 28, 28); c.fillStyle = '#e8d6a8'; c.fillRect(s.x - 9, s.y - 9, 18, 18); c.fillStyle = '#8c2f2f'; c.fillRect(s.x - 9, s.y - 9, 4, 18); }
      if (on) { c.strokeStyle = s.fix ? 'rgba(255,80,60,' + p + ')' : 'rgba(255,215,90,' + p + ')'; c.lineWidth = 4; c.beginPath(); c.arc(s.x, s.y, 26 + 3 * Math.sin(t / 250), 0, 7); c.stroke(); }
      if (play && !s.fix && !tr && rest) { c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(s.x - 14, s.y - 14, 28, 28); c.fillStyle = '#fff'; c.font = 'bold 12px system-ui'; c.textAlign = 'center'; c.fillText(rest, s.x, s.y + 4); }
    });
  }
  /* свой герой: читатель в мантии с капюшоном и книгой за спиной */
  function hero(x, y, col, d, mv, t, ghost, name, red) {
    c.save(); c.translate(x, y); if (ghost) c.globalAlpha = .45;
    var b = mv ? Math.sin(t / 70) : 0, sw = mv ? Math.sin(t / 70) * 5 : 0;
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(0, 18, 15, 5, 0, 0, 7); c.fill();
    c.scale(d, 1);
    if (!ghost) { c.fillStyle = '#2a1a10'; c.fillRect(-8 + sw, 8, 6, 10); c.fillRect(2 - sw, 8, 6, 10); }
    c.fillStyle = '#7a4a22'; c.fillRect(-17, -10 + b, 8, 18); c.fillStyle = '#e8d6a8'; c.fillRect(-16, -8 + b, 2, 14); // книга за спиной
    c.fillStyle = col; c.beginPath(); c.moveTo(-13, 12 + b); c.quadraticCurveTo(-15, -6 + b, 0, -10 + b); c.quadraticCurveTo(15, -6 + b, 13, 12 + b); c.closePath(); c.fill(); // мантия
    if (ghost) { c.beginPath(); for (var i = -13; i <= 13; i += 6.5) c.lineTo(i, 14 + 4 * Math.sin(t / 150 + i)); c.lineTo(13, 10); c.fill(); }
    c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(-1, -4 + b, 2, 15);
    c.beginPath(); c.arc(0, -16 + b, 12, 0, 7); c.fill(); // капюшон
    c.fillStyle = '#f2cfa6'; c.beginPath(); c.arc(3, -15 + b, 7.5, 0, 7); c.fill(); // лицо
    c.fillStyle = '#2a1a10'; c.fillRect(4, -17 + b, 2, 3); c.fillRect(8, -17 + b, 2, 3);
    c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.arc(-5, -20 + b, 3, 0, 7); c.fill();
    c.restore();
    c.font = 'bold 13px system-ui'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,.7)'; c.strokeText(name, x, y - 34); c.fillStyle = red ? '#ff6b5a' : '#fff'; c.fillText(name, x, y - 34);
  }
  function body(b) { c.save(); c.translate(b.x, b.y); c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(0, 6, 20, 7, 0, 0, 7); c.fill(); c.fillStyle = b.c; c.beginPath(); c.ellipse(0, 0, 18, 10, .2, 0, 7); c.fill(); c.fillStyle = '#7a4a22'; c.fillRect(14, -4, 10, 7); c.fillStyle = '#fff'; c.font = 'bold 16px system-ui'; c.textAlign = 'center'; c.fillText('✖', -4, 6); c.restore(); }

  var fog = document.createElement('canvas'), fc = fog.getContext('2d');
  function vision() { if (!S || S.phase !== 'play' || S.me.dead) return 9999; if (!S.lights && S.me.role !== 'traitor') return 130; return 360; }

  var last = performance.now();
  function frame(t) {
    var dt = Math.min(.05, (t - last) / 1000); last = t; step(dt); buttons();
    c.setTransform(DPR, 0, 0, DPR, 0, 0); c.fillStyle = '#0b0704'; c.fillRect(0, 0, W, H);
    if (MAP && S && placed) {
      var Z = ZOOM, CT = camT(), cx = CT.x - W / 2 / Z, cy = CT.y - H / 2 / Z;
      c.setTransform(DPR * Z, 0, 0, DPR * Z, -cx * Z * DPR, -cy * Z * DPR);
      drawMap(t); drawStations(t);
      var V = vision(), see = function (x, y) { return Math.hypot(x - me.x, y - me.y) < V + 20; };
      (S.bodies || []).forEach(function (b) { if (see(b.x, b.y)) body(b); });
      var list = Object.keys(others).map(function (k) { return others[k]; }).filter(function (o) { return o.p && see(o.x, o.y); });
      list.push({ x: me.x, y: me.y, me: 1 }); list.sort(function (a, b) { return a.y - b.y; });
      var mine = S.ps.filter(function (p) { return p.id === ME; })[0] || {};
      list.forEach(function (o) { if (o.me) hero(me.x, me.y, mine.c || '#fff', me.d, me.mv, t, S.me.dead, mine.n || '', S.me.role === 'traitor' && S.phase === 'play'); else hero(o.x, o.y, o.p.c, o.p.d, o.p.mv, t, o.p.dead, o.p.n + (o.p.on ? '' : ' (нет связи)'), o.p.tr); });
      // лампы
      c.globalCompositeOperation = 'lighter'; (MAP.lamps || []).forEach(function (l) { var g = c.createRadialGradient(l[0], l[1], 0, l[0], l[1], 220); g.addColorStop(0, S.lights ? 'rgba(255,190,100,.16)' : 'rgba(255,190,100,.02)'); g.addColorStop(1, 'rgba(255,190,100,0)'); c.fillStyle = g; c.fillRect(l[0] - 220, l[1] - 220, 440, 440); }); c.globalCompositeOperation = 'source-over';
      // туман: видно только вокруг себя
      if (V < 9999) {
        c.setTransform(1, 0, 0, 1, 0, 0); if (fog.width !== cv.width || fog.height !== cv.height) { fog.width = cv.width; fog.height = cv.height; }
        fc.globalCompositeOperation = 'source-over'; fc.clearRect(0, 0, fog.width, fog.height); fc.fillStyle = S.lights ? 'rgba(5,3,2,.88)' : 'rgba(0,0,0,.97)'; fc.fillRect(0, 0, fog.width, fog.height);
        var px = (me.x - cx) * Z * DPR, py = (me.y - cy) * Z * DPR, rr = V * Z * DPR, g = fc.createRadialGradient(px, py, rr * .55, px, py, rr);
        g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); fc.globalCompositeOperation = 'destination-out'; fc.fillStyle = g; fc.beginPath(); fc.arc(px, py, rr, 0, 7); fc.fill();
        c.drawImage(fog, 0, 0);
      }
    }
    mini(t); requestAnimationFrame(frame);
  }
  var mm = $('#mm'), mc = mm.getContext('2d');
  mm.addEventListener('click', function () { mmBig = !mmBig; mm.classList.toggle('big', mmBig); });
  function mini(t) {
    if (!MAP || !S || !placed) { mm.classList.add('hide'); return; } mm.classList.remove('hide');
    var bw = mm.clientWidth, bh = mm.clientHeight; if (mm.width !== bw * DPR) { mm.width = bw * DPR; mm.height = bh * DPR; }
    var k = Math.min(bw / MAP.w, bh / MAP.h) * DPR, ox = (mm.width - MAP.w * k) / 2, oy = (mm.height - MAP.h * k) / 2, P = function (x, y) { return [ox + x * k, oy + y * k]; };
    mc.setTransform(1, 0, 0, 1, 0, 0); mc.clearRect(0, 0, mm.width, mm.height); mc.fillStyle = 'rgba(20,14,8,.85)'; mc.fillRect(0, 0, mm.width, mm.height);
    mc.fillStyle = '#4a3a2a'; var a = P(40, 40); mc.fillRect(a[0], a[1], (MAP.w - 80) * k, (MAP.h - 80) * k);
    MAP.rooms.forEach(function (r) { var p = P(r.x, r.y); mc.fillStyle = r.floor; mc.fillRect(p[0], p[1], r.w * k, r.h * k); if (mmBig) { mc.fillStyle = 'rgba(255,230,180,.7)'; mc.font = 'bold ' + Math.round(11 * DPR) + 'px system-ui'; mc.textAlign = 'center'; mc.fillText(r.n, p[0] + r.w * k / 2, p[1] + 14 * DPR); } });
    mc.fillStyle = '#120a05'; MAP.walls.forEach(function (w) { var p = P(w[0], w[1]); mc.fillRect(p[0], p[1], Math.max(1, w[2] * k), Math.max(1, w[3] * k)); });
    var play = S.phase === 'play', tr = S.me.role === 'traitor', bl = .5 + .5 * Math.sin(t / 250);
    MAP.stations.forEach(function (s) { var p = P(s.x, s.y), on = s.fix ? play && !S.lights : play && !tr && !(S.me.stcd && S.me.stcd[s.id]); if (!on && !(s.fix && play)) { if (!play || tr) return; mc.fillStyle = 'rgba(160,160,160,.6)'; } else mc.fillStyle = s.fix ? (S.lights ? 'rgba(120,120,120,.7)' : 'rgba(255,60,40,' + (.5 + bl / 2) + ')') : '#ffd24a'; mc.beginPath(); mc.arc(p[0], p[1], (mmBig ? 6 : 3.2) * DPR, 0, 7); mc.fill(); });
    if (S.me.dead || S.phase === 'lobby') Object.keys(others).forEach(function (id) { var o = others[id]; if (!o.p || (o.p.dead && !S.me.dead)) return; var p = P(o.x, o.y); mc.fillStyle = o.p.c; mc.globalAlpha = o.p.dead ? .45 : 1; mc.beginPath(); mc.arc(p[0], p[1], (mmBig ? 5 : 2.6) * DPR, 0, 7); mc.fill(); mc.globalAlpha = 1; });
    var m0 = S.ps.filter(function (p) { return p.id === ME; })[0], q = P(me.x, me.y); mc.fillStyle = m0 ? m0.c : '#fff'; mc.strokeStyle = '#fff'; mc.lineWidth = 1.5 * DPR; mc.beginPath(); mc.arc(q[0], q[1], (mmBig ? 7 : 4) * DPR, 0, 7); mc.fill(); mc.stroke();
  }
  requestAnimationFrame(frame);
})();
