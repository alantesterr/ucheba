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
    if (m.t === 'hi') { applySet(); MAP = m.map; WORLD.build(MAP); COLORS = m.colors; ME = m.id; $('#join').classList.add('hide'); $('#ctl').classList.remove('hide'); fsBtn(); if (!TOPICS) fetch('/topics').then(function (r) { return r.json(); }).then(function (t) { TOPICS = t; lobbyUI(true); }); return; }
    if (m.t === 'toast') return toast(m.m, m.long);
    if (m.t === 'col') { myCol = m.c; localStorage.setItem('pt-col', m.c); SND.fx('ok'); return; }
    if (m.t === 'ask') return askUI(m);
    if (m.t === 'res') return resUI(m);
    if (m.t === 'st') return state(m);
  }

  /* ---------- состояние от сервера ---------- */
  var prevPhase = null;
  function state(m) {
    var was = S; S = m; window.PT = { S: m, me: me, GD: GD }; events(was, m); chatIn(m);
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
    $('#hud').classList.toggle('hide', m.phase !== 'play'); $('#bWard').classList.toggle('hide', m.phase === 'play'); if (m.phase === 'play') $('#ward').classList.add('hide'); else if (!$('#ward').classList.contains('hide')) wardUI();
    if (mine && myCol && mine.c !== myCol && !state.warned) { state.warned = 1; toast('Твой цвет уже занят — дали другой. Поменять: 👕 вверху справа', 1); }
    if (m.phase === 'lobby') lobbyUI(false);
    if (m.phase === 'play') hud();
    if (m.phase === 'end') endUI();
    if (m.msg) m.msg.forEach(function (x) { toast(x, 1); });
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
    var h = '<div class="nums">' + [['tasks', 'Заданий для победы'], ['traitors', 'Предателей'], ['wrongCd', 'Ждать после ошибки, с'], ['sabCd', 'Саботаж раз в, с'], ['myTasks', 'Заданий сразу у игрока']].map(function (z) { return '<label><input type="number" data-n="' + z[0] + '" value="' + st[z[0]] + '"' + dis + '>' + z[1] + '</label>'; }).join('') + '</div>';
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
    var b = $('#big'); b.innerHTML = '<h1 style="color:' + (tr ? '#ff5a4a' : '#7fe39a') + '">' + (tr ? 'Ты — ПРЕДАТЕЛЬ' : 'Ты — читатель') + '</h1><p>' + (tr ? '🔪 Чтобы убить, нужен нож. Нож даётся за задание: беги к своему жёлтому месту (видно на мини-карте) и ответь верно. Одно задание = один нож.<br>Если читатель в это время отвечает на вопрос, нож подождёт и ударит сразу после ответа.<br>💡 Свет закрыт, пока не сходишь к щитку в Щитовой и не нажмёшь «Научиться». Если 2 минуты не выключал свет — фиолетовая стрелка покажет щиток.' + (mates.length ? '<br>Твои напарники: ' + mates.join(', ') : '') : 'Бегай по станции к жёлтым местам и отвечай на вопросы. Вместе наберите ' + S.tasks + ' заданий.<br>Твои задания светятся жёлтым и видны на мини-карте; если долго ничего не делаешь — появится стрелка-помощь. Если свет погаснет — задания гаснут, беги по красной стрелке к щитку.') + '</p>';
    b.classList.remove('hide'); GD.t0 = GD.act = performance.now(); GD.sabT = 0; setTimeout(function () { if (S.phase === 'play') b.classList.add('hide'); }, tr ? 7000 : 5000);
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
    a.classList.remove('hide'); document.body.classList.add('asking'); SND.fx('open');
    a.querySelector('.ops').onclick = function (e) { var b = e.target.closest('[data-i]'); if (!b || !asking || asking.done) return; asking.done = 1; send({ t: 'answer', kind: m.kind, i: +b.getAttribute('data-i') }); };
    $('#ax').onclick = function () { send({ t: 'cancel' }); closeAsk(); };
  }
  function resUI(r) {
    if (!asking) return; var bs = $('#ask').querySelectorAll('[data-i]'); if (r.ok && r.kind === 'task') { var ns = nearStation(); if (ns) DONE = { x: ns.x, y: ns.y, t: performance.now() }; }
    if (bs[r.i]) bs[r.i].classList.add(r.ok ? 'ok' : 'bad');
    $('#ask .res').innerHTML = r.ok ? '<span style="color:#7fe39a">✓ Верно!' + (r.knife ? ' 🔪 Нож у тебя!' : r.kind === 'knife' ? ' Нож у тебя.' : r.kind === 'fix' ? ' Свет горит.' : ' +1 задание') + '</span>' : '<span style="color:#ff7a6a">✗ Неверно. Жди ' + r.wait + ' с — потом этот же вопрос ещё раз.</span>';
    SND.fx(r.ok ? (r.kind === 'task' ? 'task' : 'ok') : 'bad'); if (!r.ok) vib(200); resT = setTimeout(closeAsk, r.ok ? 1100 : 2600);
  }
  function closeAsk() { asking = null; $('#ask').classList.add('hide'); document.body.classList.remove('asking'); }

  /* ---------- звуки по событиям ---------- */
  function vib(ms) { if (SET.vib && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} }
  function events(a, b) {
    SND.dark = b.phase === 'play' && !b.lights;
    if (!a) return;
    if (a.phase !== b.phase) { if (b.phase === 'play') SND.fx('start'); if (b.phase === 'end') SND.fx((b.win === 'crew') === (b.me.role !== 'traitor') ? 'win' : 'lose'); }
    if (b.phase !== 'play' || a.phase !== 'play') return;
    if (a.lights && !b.lights) { SND.fx('dark'); vib(300); GD.sabT = performance.now(); }
    if (!a.lights && b.lights) SND.fx('light');
    if (!a.me.dead && b.me.dead) { SND.fx('death'); vib([200, 100, 400]); }
    if (!a.me.knife && b.me.knife) { SND.fx('knife'); vib(120); var k = $('#kn'); k.classList.remove('hide', 'go'); void k.offsetWidth; k.classList.add('go'); clearTimeout(events.kt); events.kt = setTimeout(function () { k.classList.add('hide'); }, 2200); }
    if (!a.me.sabOk && b.me.sabOk) SND.fx('learn');
    if ((b.bodies || []).length > (a.bodies || []).length) { var bd = b.bodies[b.bodies.length - 1]; if (b.me.role === 'traitor' || Math.hypot(bd.x - me.x, bd.y - me.y) < vision() + 40) SND.fx('kill'); }
    if (b.progress > a.progress && b.me.done === a.me.done) SND.fx('prog');
  }

  /* ---------- звук без файлов ---------- */
  var AC = null;
  function beep(ok) { SND.fx(ok ? 'ok' : 'bad'); return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); var o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = ok ? 660 : 180; o.type = ok ? 'triangle' : 'sawtooth'; g.gain.setValueAtTime(.15, AC.currentTime); g.gain.exponentialRampToValueAtTime(.001, AC.currentTime + (ok ? .35 : .5)); o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + .5); if (ok) { var o2 = AC.createOscillator(), g2 = AC.createGain(); o2.frequency.value = 990; o2.type = 'triangle'; g2.gain.setValueAtTime(.12, AC.currentTime + .12); g2.gain.exponentialRampToValueAtTime(.001, AC.currentTime + .5); o2.connect(g2); g2.connect(AC.destination); o2.start(AC.currentTime + .12); o2.stop(AC.currentTime + .6); } } catch (e) {} }

  var tT = 0; function toast(m, long) { var t = $('#toast'); t.textContent = m; t.classList.remove('hide'); clearTimeout(tT); tT = setTimeout(function () { t.classList.add('hide'); }, long ? 4500 : 2400); }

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
  function nearVictim() { if (!S) return null; var best = null, bd = 95; S.ps.forEach(function (p) { if (p.id === ME || p.dead || p.tr) return; var o = others[p.id]; if (!o) return; var d = Math.hypot(o.x - me.x, o.y - me.y); if (d < bd) { bd = d; best = p; } }); return best; }
  document.addEventListener('pointerdown', function (e) { if (e.target.closest && e.target.closest('.ab:not(.off),.btn,.tb,.qp')) SND.fx('click'); }, true);
  function doUse() { if (!S || S.phase !== 'play' || asking) return; var s = nearStation(); if (!s) return toast('Подойди к светящемуся месту'); send({ t: 'use', st: s.id }); }
  function doKill() { if (!S || S.phase !== 'play' || S.me.role !== 'traitor' || S.me.dead || asking) return; if (!S.me.knife) return toast('Нож даётся за задание: беги к своему жёлтому месту (мини-карта) и ответь верно', 1); var v = nearVictim(); if (!v) return toast('Рядом никого — подойди вплотную к читателю'); send({ t: 'kill', id: v.id }); }
  function doSab() { if (!S || S.phase !== 'play' || S.me.role !== 'traitor' || S.me.dead) return; send({ t: 'sab' }); }

  function fsBtn() {
    var f = $('#fs'), de = document.documentElement; if ((!de.requestFullscreen && !de.webkitRequestFullscreen) || window.top !== window) return;
    f.classList.remove('hide'); f.onclick = function () { (de.requestFullscreen || de.webkitRequestFullscreen).call(de).then(function () { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(function () {}); }).catch(function () {}); };
    document.addEventListener('fullscreenchange', function () { f.classList.toggle('hide', !!document.fullscreenElement); });
  }
  if (matchMedia('(pointer:coarse)').matches) $('#rot').classList.add('need');

  function buttons() {
    if (!S) return; var play = S.phase === 'play', tr = S.me.role === 'traitor' && play && !S.me.dead, cd = S.me.cd;
    var st = nearStation(), learn = st && st.fix && tr && !S.me.sabOk && S.lights, canUse = play && st && (st.fix ? (!S.lights && !tr && !S.me.dead) || learn : mineT(st) && (tr ? !S.me.knife : S.lights));
    var bu = $('#bUse'); bu.classList.toggle('off', !canUse); bu.classList.toggle('hot', !!canUse); bu.innerHTML = '<span>' + (learn ? '🔌' : st && st.fix ? '🔧' : '✋') + '</span>' + (learn ? 'Научиться' : st && st.fix ? 'Починить' : 'Использовать') + (play && !tr && cd.task > 0 ? '<em>' + Math.ceil(cd.task) + '</em>' : '');
    var bk = $('#bKill'); bk.classList.toggle('hide', !tr); bk.classList.toggle('kill', !!S.me.knife); bk.classList.toggle('knife', !S.me.knife);
    var wait = Math.max(cd.kill, S.me.knife ? 0 : cd.knife), vic = S.me.knife && nearVictim();
    bk.classList.toggle('off', S.me.knife ? !vic && !S.me.wk : true); bk.classList.toggle('hot', !!(S.me.knife && (vic || S.me.wk)));
    bk.innerHTML = '<span>🔪</span>' + (S.me.wk ? 'Ждёт…' : S.me.knife ? 'Убить' : 'Нож') + (wait > 0 && !S.me.knife ? '<em>' + Math.ceil(wait) + '</em>' : '');
    var sp = $('#bSpec'), spp = spec && others[spec]; sp.classList.toggle('hide', !(play && S.me.dead)); sp.innerHTML = '<span>👁</span>' + (spp ? esc(spp.p.n) : 'Смотреть');
    var bs = $('#bSab'); bs.classList.toggle('hide', !tr); bs.classList.toggle('off', !S.me.sabOk || cd.sab > 0 || !S.lights); bs.classList.toggle('hot', !!(S.me.sabOk && sabIdle())); bs.innerHTML = '<span>💡</span>Свет' + (!S.me.sabOk ? '<em>🔒</em>' : cd.sab > 0 ? '<em>' + Math.ceil(cd.sab) + '</em>' : '');
  }

  /* ---------- движение и столкновения ---------- */
  function hit(x, y) { return WORLD.hit(x, y, R); }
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
  function drawMap() { c.imageSmoothingEnabled = false; c.drawImage(WORLD.cv, 0, 0); }
  var DONE = null;
  function drawStations(t) {
    var tr = S.me.role === 'traitor', play = S.phase === 'play';
    MAP.stations.forEach(function (s) {
      var mine = mineT(s), rest = 0, on;
      var learn = s.fix && play && tr && !S.me.dead && !S.me.sabOk && S.lights;
      if (s.fix) on = play && (!S.lights || learn); else on = play && mine && (tr ? !S.me.dead && !S.me.knife : S.lights);
      var p = .6 + .4 * Math.sin(t / 300);
      if (s.fix) { c.fillStyle = '#555'; c.fillRect(s.x - 16, s.y - 22, 32, 44); c.fillStyle = on ? 'rgba(255,60,40,' + p + ')' : '#2a8a3a'; c.fillRect(s.x - 8, s.y - 14, 16, 10); c.fillStyle = '#ddd'; c.fillRect(s.x - 10, s.y + 2, 20, 4); c.fillRect(s.x - 10, s.y + 10, 20, 4); }
      else { c.fillStyle = '#6b4526'; c.fillRect(s.x - 14, s.y - 14, 28, 28); c.fillStyle = '#e8d6a8'; c.fillRect(s.x - 9, s.y - 9, 18, 18); c.fillStyle = '#8c2f2f'; c.fillRect(s.x - 9, s.y - 9, 4, 18); }
      if (play && !s.fix && !tr && mine && !S.lights) { c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(s.x - 14, s.y - 14, 28, 28); }
      if (on) { c.strokeStyle = learn ? 'rgba(190,120,255,' + p + ')' : s.fix ? 'rgba(255,80,60,' + p + ')' : 'rgba(255,215,90,' + p + ')'; c.lineWidth = 4; c.beginPath(); c.arc(s.x, s.y, 26 + 3 * Math.sin(t / 250), 0, 7); c.stroke(); }
      if (play && !s.fix && !tr && rest) { c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(s.x - 14, s.y - 14, 28, 28); c.fillStyle = '#fff'; c.font = 'bold 12px system-ui'; c.textAlign = 'center'; c.fillText(rest, s.x, s.y + 4); }
    });
  }
  function drawDone(t) {   // зелёная галочка над сделанным местом
    if (!DONE) return; var a = (t - DONE.t) / 1400; if (a > 1) { DONE = null; return; }
    c.globalAlpha = 1 - a * a; c.font = 'bold 34px system-ui'; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = '#0b3d18'; c.strokeText('✓', DONE.x, DONE.y - 26 - a * 40); c.fillStyle = '#5fe37f'; c.fillText('✓', DONE.x, DONE.y - 26 - a * 40); c.globalAlpha = 1;
  }
  function hero(x, y, col, d, mv, t, ghost, name, red, id) { WORLD.hero(c, x, y, col, d, mv, t, ghost, name, red, id); }
  function body(b) { WORLD.body(c, b); }

  /* ---------- чат: справа сверху и облачко над игроком ---------- */
  var CHT = {}, chatKey = '', chatOpen = false;
  function chatIn(m) {
    var now = performance.now(), fresh = false;
    (m.chat || []).forEach(function (c) { if (!CHT[c.k + c.id]) { CHT[c.k + c.id] = now - c.a * 1000; if (c.a < 2 && chatIn.ok) fresh = true; } });
    if (fresh) SND.fx('chat'); chatIn.ok = 1;
  }
  function sendChat(txt) { txt = (txt || '').trim(); if (!txt) return; send({ t: 'chat', m: txt.slice(0, 90) }); }
  var tyT = 0; setInterval(function () { if (chatOpen) send({ t: 'typing', on: 1 }); }, 3000);
  function openChat(v) { if (v !== chatOpen) send({ t: 'typing', on: v ? 1 : 0 }); chatOpen = v; $('#chatI').classList.toggle('hide', !v); if (v) setTimeout(function () { $('#chatIn').focus(); }, 30); else $('#chatIn').blur(); }
  $('#bChat').onclick = function () { openChat(!chatOpen); };
  $('#chatIn').onkeydown = function (e) { if (e.key === 'Enter') { sendChat(this.value); this.value = ''; openChat(false); } if (e.key === 'Escape') openChat(false); e.stopPropagation(); };
  $('#chatGo').onclick = function () { sendChat($('#chatIn').value); $('#chatIn').value = ''; openChat(false); };
  $('#chatQ').onclick = function (e) { var b = e.target.closest('.qp'); if (b) { sendChat(b.textContent); openChat(false); } };
  addEventListener('keydown', function (e) { if (e.target.tagName === 'INPUT' || asking || !S) return; if (e.code === 'Enter' || e.code === 'KeyT') { e.preventDefault(); openChat(true); } });
  function typing(o, t, col) {   // облачко «печатает…»
    var x = o.x, y = o.y - 92; c.fillStyle = '#fffaf0'; c.strokeStyle = col; c.lineWidth = 2.5; c.beginPath(); if (c.roundRect) c.roundRect(x - 24, y, 48, 24, 12); else c.rect(x - 24, y, 48, 24); c.moveTo(x - 6, y + 24); c.lineTo(x, y + 32); c.lineTo(x + 6, y + 24); c.fill(); c.stroke();
    for (var i = 0; i < 3; i++) { c.fillStyle = '#5a4630'; c.beginPath(); c.arc(x - 11 + i * 11, y + 12 - Math.max(0, Math.sin(t / 160 - i * .9)) * 4, 3.3, 0, 7); c.fill(); }
  }
  function bubbles(t, see) {
    if (!SET.bub || !S || !S.chat) return; var now = performance.now(), talk = {};
    S.chat.forEach(function (ch) { if ((now - CHT[ch.k + ch.id]) / 1000 < 8) talk[ch.id] = 1; });
    var mine = S.ps.filter(function (p) { return p.id === ME; })[0];
    if (chatOpen && !talk[ME]) typing(me, t, mine ? mine.c : '#fff');
    S.ps.forEach(function (p) { var o = others[p.id]; if (p.id !== ME && p.ty && o && !talk[p.id] && see(o.x, o.y)) typing(o, t, p.c); });
    S.chat.forEach(function (ch) {
      var age = (now - CHT[ch.k + ch.id]) / 1000; if (!(age < 8)) return;
      var o = ch.id === ME ? me : others[ch.id]; if (!o || (ch.id !== ME && !see(o.x, o.y))) return;
      c.font = 'bold 13px system-ui'; var words = ch.m.split(' '), lines = [''], i;
      for (i = 0; i < words.length; i++) { var tl = lines[lines.length - 1], nx = tl ? tl + ' ' + words[i] : words[i]; if (c.measureText(nx).width > 170 && tl) { if (lines.length === 3) { lines[2] += '…'; break; } lines.push(words[i]); } else lines[lines.length - 1] = nx; }
      var w = Math.max.apply(null, lines.map(function (l) { return c.measureText(l).width; })) + 18, h = lines.length * 16 + 10, x = o.x - w / 2, y = o.y - 78 - h;
      c.globalAlpha = age > 7 ? 8 - age : 1; c.fillStyle = '#fffaf0'; c.strokeStyle = ch.c; c.lineWidth = 2.5;
      c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, 9); else c.rect(x, y, w, h); c.moveTo(o.x - 7, y + h); c.lineTo(o.x, y + h + 9); c.lineTo(o.x + 7, y + h); c.fill(); c.stroke();
      c.fillStyle = '#1b130b'; c.textAlign = 'center'; lines.forEach(function (l, k) { c.fillText(l, o.x, y + 19 + k * 16); }); c.globalAlpha = 1;
    });
  }

  /* ---------- гардероб 👕: цвет до начала игры, два одинаковых нельзя ---------- */
  var wardKey = '', wardT = 0;
  function wardUI() {
    if (!S) return; var mine = S.ps.filter(function (p) { return p.id === ME; })[0] || {}, own = {};
    S.ps.forEach(function (p) { if (p.id !== ME) own[p.c] = p.n; });
    var key = mine.c + JSON.stringify(own); if (key === wardKey && !$('#ward').classList.contains('hide')) return; wardKey = key;
    $('#ward').innerHTML = '<div class="k">👕 Гардероб<span class="sp"></span><button class="x" id="wx">✕</button></div><div class="wb"><canvas id="wcv" width="150" height="150"></canvas><div class="wc">' +
      COLORS.map(function (k) { var t = own[k]; return '<button data-c="' + k + '" style="background:' + k + '" class="' + (k === mine.c ? 'on' : '') + (t ? ' taken' : '') + '"' + (t ? ' title="Занят: ' + esc(t) + '"' : '') + '>' + (t ? '<i>' + esc(t.slice(0, 6)) + '</i>' : '') + '</button>'; }).join('') +
      '</div></div><div class="hk">Цвет можно менять, пока игра не началась. Занятый цвет зачёркнут — под ним имя игрока.</div>';
    $('#ward').classList.remove('hide');
    $('#wx').onclick = function () { $('#ward').classList.add('hide'); };
    $('#ward .wc').onclick = function (e) { var b = e.target.closest('[data-c]'); if (!b) return; if (b.classList.contains('taken')) return toast('Этот цвет уже занят: ' + own[b.getAttribute('data-c')]); send({ t: 'color', c: b.getAttribute('data-c') }); };
    if (!wardT) (function spin(t) { var cv = $('#wcv'); if (!cv || $('#ward').classList.contains('hide')) { wardT = 0; return; } wardT = 1; var x = cv.getContext('2d'), mm = S.ps.filter(function (p) { return p.id === ME; })[0]; x.clearRect(0, 0, 150, 150); x.imageSmoothingEnabled = false; x.save(); x.translate(75, 120); x.scale(1.6, 1.6); WORLD.hero(x, 0, 0, mm ? mm.c : '#fff', Math.floor(t / 1500) % 2 ? 1 : -1, 1, t, false, '', false, ME); x.restore(); requestAnimationFrame(spin); })(performance.now());
  }
  $('#bWard').onclick = function () { if ($('#ward').classList.contains('hide')) { wardKey = ''; wardUI(); } else $('#ward').classList.add('hide'); };

  /* ---------- настройки ⚙ ---------- */
  var SET = (function () { var d = { mus: 35, sfx: 70, vib: 1, hint: 1, bub: 1, size: 1, swap: 0 }; try { var x = JSON.parse(localStorage.getItem('pt-set') || '{}'); for (var k in x) d[k] = x[k]; } catch (e) {} return d; })();
  function applySet() {
    localStorage.setItem('pt-set', JSON.stringify(SET)); SND.setVol(SET.mus / 100, SET.sfx / 100); SND.music(SET.mus > 0);
    document.body.classList.toggle('swap', !!SET.swap); document.body.style.setProperty('--z', [.8, 1, 1.2][SET.size]);
  }
  function setUI() {
    var row = function (lab, html) { return '<label class="sr"><span>' + lab + '</span>' + html + '</label>'; }, tg = function (k) { return '<input type="checkbox" data-k="' + k + '"' + (SET[k] ? ' checked' : '') + '>'; };
    $('#setp').innerHTML = '<div class="k">⚙ Настройки<span class="sp"></span><button class="x" id="sx">✕</button></div>' +
      row('🎵 Музыка', '<input type="range" min="0" max="100" data-k="mus" value="' + SET.mus + '">') +
      row('🔊 Звуки', '<input type="range" min="0" max="100" data-k="sfx" value="' + SET.sfx + '">') +
      row('🧭 Подсказки и стрелки', tg('hint')) + row('💬 Облачка чата над игроками', tg('bub')) + row('📳 Вибрация (Android)', tg('vib')) +
      row('🔘 Размер кнопок', '<span class="seg">' + ['Меньше', 'Обычные', 'Больше'].map(function (n, i) { return '<button class="tb' + (SET.size === i ? ' on' : '') + '" data-size="' + i + '">' + n + '</button>'; }).join('') + '</span>') +
      row('↔ Джойстик справа, кнопки слева', tg('swap')) +
      '<div class="sf"><button class="btn" id="sTest">🔔 Проверить звук</button><button class="btn" id="sExit">🚪 Выйти в меню</button></div>' +
      '<div class="hk">На ПК: WASD — ходить, E — использовать, Q — нож, R — свет, Enter или T — чат, 1–4 — ответ.</div>';
    var p = $('#setp'); p.classList.remove('hide');
    p.oninput = function (e) { var k = e.target.getAttribute('data-k'); if (!k) return; SET[k] = e.target.type === 'checkbox' ? (e.target.checked ? 1 : 0) : +e.target.value; applySet(); };
    p.onclick = function (e) { var b = e.target.closest('[data-size]'); if (b) { SET.size = +b.getAttribute('data-size'); applySet(); setUI(); } };
    $('#sx').onclick = function () { p.classList.add('hide'); };
    $('#sTest').onclick = function () { SND.fx('ok'); };
    $('#sExit').onclick = function () { if (!confirm('Выйти из игры в меню?')) return; localStorage.removeItem('pt-in'); location.reload(); };
  }
  $('#bSet').onclick = function () { if ($('#setp').classList.contains('hide')) setUI(); else $('#setp').classList.add('hide'); };
  applySet();

  /* ---------- помощник: подсказка сверху и стрелки по коридорам к цели ---------- */
  var GD = { t0: 0, act: 0, g: null, path: null, pt: 0, key: '', keyT: 0, done: -1, near: [], nearT: 0 };
  var YEL = '#ffd24a', RED = '#ff4a3a', VIO = '#c08aff';
  function mineT(s) { return !!(S && S.me.tasks && S.me.tasks.indexOf(s.id) >= 0); }
  function fuse() { return MAP.stations.filter(function (s) { return s.fix; })[0]; }
  function nearTask() {   // ближайшее доступное задание по длине пути
    var now = performance.now(); if (now - GD.nearT < 1500 && GD.near.length) return GD.near[0];
    GD.nearT = now; var best = null, bl = 1e9;
    MAP.stations.forEach(function (s) { if (s.fix || !mineT(s)) return; if (Math.hypot(s.x - me.x, s.y - me.y) > bl * 20) return; var p = WORLD.path(me.x, me.y, s.x, s.y); if (p && p.length < bl) { bl = p.length; best = s; } });
    GD.near = best ? [best] : []; return best;
  }
  function goal() {   // текст подсказки внизу
    if (!S || S.phase !== 'play' || !MAP) return null;
    var tr = S.me.role === 'traitor', dead = S.me.dead, cd = S.me.cd, now = performance.now();
    if (asking) GD.act = now;
    if (S.me.done !== GD.done || S.me.knife !== GD.kn) { GD.done = S.me.done; GD.kn = S.me.knife; GD.act = now; }
    if (cd.task > 0 && !dead) return { txt: '✗ Ошибка: жди ' + Math.ceil(cd.task) + ' с, потом этот же вопрос', col: tr ? RED : YEL };
    if (tr) {
      if (dead) return null;
      if (S.me.wk) return { txt: '🔪 Нож ждёт: ' + S.me.wk + ' отвечает на вопрос. Стой рядом — ударит, как только ответит', col: RED };
      if (sabIdle()) return S.me.sabOk ? { txt: '💡 Давно не выключал свет — жми «Свет», пусть читатели побегают в темноте', col: VIO, keep: 1 } : { txt: '💡 Давно не выключал свет: иди по фиолетовой стрелке к щитку в Щитовой и нажми «Научиться»', col: VIO, keep: 1 };
      if (S.me.knife) return { txt: '🔪 Нож в руке! Подойди к читателю и жми «Убить». Один нож — одно убийство', col: RED };
      return { txt: '🔪 Чтобы убить, нужен нож: выполни задание у жёлтого места (смотри мини-карту). Одно задание = один нож', col: RED };
    }
    if (!S.lights) {
      if (dead) return { txt: '🌑 Темно: задания стоят, пока живые чинят свет', col: RED };
      return { txt: cd.fix > 0 ? '✗ Ошибка у щитка: жди ' + Math.ceil(cd.fix) + ' с и попробуй снова' : '⚠ Свет погас! Задания не работают. Беги по красной стрелке к щитку в Щитовой и почини', col: RED, keep: 1 };
    }
    var s = nearTask(), close = s && Math.hypot(s.x - me.x, s.y - me.y) < 80;
    if (close) return { txt: '✋ Ты у задания — нажми «Использовать» и ответь на вопрос', col: YEL };
    if (idle()) return { txt: '📚 Давно без заданий — жёлтая стрелка покажет ближайшее', col: YEL, keep: 1 };
    if (S.me.done === 0) return { txt: '📚 Твои задания светятся жёлтым — смотри мини-карту', col: YEL };
    return null;
  }
  var IDLE = 75000;   // через 75 с без заданий появляется стрелка-помощь
  function idle() { return S && !asking && performance.now() - GD.act > IDLE && !(S.me.cd && S.me.cd.task > 0); }
  var SAB_IDLE = 120000;   // через 2 минуты без выключения света — подсказка предателю
  function sabIdle() { if (!S || !S.lights || (S.me.cd && S.me.cd.sab > 0)) return false; return performance.now() - (GD.sabT || GD.t0) > SAB_IDLE; }
  function targets() {   // куда показывают стрелки: только цели, без дорожки
    if (!SET.hint || !S || S.phase !== 'play' || !MAP) return [];
    var tr = S.me.role === 'traitor', dead = S.me.dead, out = [], f = fuse();
    var n = idle() && nearTask(), tasks = n ? [{ x: n.x, y: n.y, col: YEL }] : [];   // одна стрелка — к ближайшему, только если долго без заданий
    if (tr) { if (dead) return []; if (sabIdle() && !S.me.sabOk) out.push({ x: f.x, y: f.y, col: VIO }); if (!S.me.knife) out = out.concat(tasks); return out; }
    if (!S.lights) return dead ? [] : [{ x: f.x, y: f.y, col: RED }];
    return tasks;
  }
  function guideUI() {
    var g = SET.hint ? goal() : null, el = $('#goal'), now = performance.now();
    var key = g ? g.txt.replace(/\d+/g, '') : ''; if (key !== GD.key) { GD.key = key; GD.keyT = now; }
    var show = g && (g.keep || S.me.wk || now - GD.t0 < 60000 || now - GD.keyT < 8000 || /^✗|^✋|^🔪 Нож в/.test(g.txt));
    el.classList.toggle('hide', !show); if (show) { if (el.textContent !== g.txt) el.textContent = g.txt; el.style.borderColor = g.col; }
  }
  function arrow(x, y, ang, col, sz) {
    c.save(); c.translate(x, y); c.rotate(ang); c.beginPath(); c.moveTo(sz, 0); c.lineTo(-sz * .7, -sz * .75); c.lineTo(-sz * .35, 0); c.lineTo(-sz * .7, sz * .75); c.closePath();
    c.fillStyle = col; c.strokeStyle = 'rgba(0,0,0,.8)'; c.lineWidth = 2.5; c.fill(); c.stroke(); c.restore();
  }
  function drawGuide(t, cx, cy, Z) {   // в экранных координатах
    var L = targets(); if (!L.length) return; var bob = Math.sin(t / 220) * 5, mT = 74, m = 34, cxs = W / 2, cys = H / 2;
    L.forEach(function (g) {
      var sx = (g.x - cx) * Z, sy = (g.y - cy) * Z;
      if (sx > m && sx < W - m && sy > mT && sy < H - m) { arrow(sx, sy - 44 * Z + bob, Math.PI / 2, g.col, 13); return; }   // видно — стрелка над местом
      var hx = (me.x - cx) * Z, hy = (me.y - 20 - cy) * Z, an = Math.atan2(sy - hy, sx - hx), R = Math.min(105, H * .28) + Math.sin(t / 200) * 4;   // не видно — стрелка-компас вокруг героя
      arrow(hx + Math.cos(an) * R, hy + Math.sin(an) * R, an, g.col, 15);
    });
  }

  var fog = document.createElement('canvas'), fc = fog.getContext('2d');
  function vision() { if (!S || S.phase !== 'play' || S.me.dead) return 9999; if (!S.lights && S.me.role !== 'traitor') return 130; return 360; }

  var last = performance.now(), stepT = 0, alarmT = 0;
  function frame(t) {
    var dt = Math.min(.05, (t - last) / 1000); last = t; step(dt); buttons();
    c.setTransform(DPR, 0, 0, DPR, 0, 0); c.fillStyle = '#0b0704'; c.fillRect(0, 0, W, H);
    if (MAP && S && placed) {
      var Z = ZOOM, CT = camT(), cx = CT.x - W / 2 / Z, cy = CT.y - H / 2 / Z;
      c.setTransform(DPR * Z, 0, 0, DPR * Z, -cx * Z * DPR, -cy * Z * DPR);
      drawMap(t); drawStations(t); drawDone(t);
      var V = vision(), see = function (x, y) { return Math.hypot(x - me.x, y - me.y) < V + 20; };
      (S.bodies || []).forEach(function (b) { if (see(b.x, b.y)) body(b); });
      var list = Object.keys(others).map(function (k) { return others[k]; }).filter(function (o) { return o.p && see(o.x, o.y); });
      list.push({ x: me.x, y: me.y, me: 1 }); list.sort(function (a, b) { return a.y - b.y; });
      var mine = S.ps.filter(function (p) { return p.id === ME; })[0] || {};
      list.forEach(function (o) { if (o.me) hero(me.x, me.y, mine.c || '#fff', me.d, me.mv, t, S.me.dead, mine.n || '', S.me.role === 'traitor' && S.phase === 'play', ME); else hero(o.x, o.y, o.p.c, o.p.d, o.p.mv, t, o.p.dead, o.p.n + (o.p.on ? '' : ' (нет связи)'), o.p.tr, o.p.id); });
      bubbles(t, see);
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
      c.setTransform(DPR, 0, 0, DPR, 0, 0); drawGuide(t, cx, cy, Z);
    }
    if (S && S.phase === 'play') {
      if (me.mv && t - stepT > 330) { stepT = t; SND.fx('step'); }
      if (!S.lights && !S.me.dead && S.me.role !== 'traitor' && t - alarmT > 2400) { alarmT = t; SND.fx('alarm'); }
    }
    guideUI(); mini(t); requestAnimationFrame(frame);
  }
  var mm = $('#mm'), mc = mm.getContext('2d');
  mm.addEventListener('click', function () { mmBig = !mmBig; mm.classList.toggle('big', mmBig); });
  function mini(t) {
    if (!MAP || !S || !placed) { mm.classList.add('hide'); return; } mm.classList.remove('hide');
    var bw = mm.clientWidth, bh = mm.clientHeight; if (mm.width !== bw * DPR) { mm.width = bw * DPR; mm.height = bh * DPR; }
    var k = Math.min(bw / MAP.w, bh / MAP.h) * DPR, ox = (mm.width - MAP.w * k) / 2, oy = (mm.height - MAP.h * k) / 2, P = function (x, y) { return [ox + x * k, oy + y * k]; };
    mc.setTransform(1, 0, 0, 1, 0, 0); mc.clearRect(0, 0, mm.width, mm.height); mc.fillStyle = 'rgba(20,14,8,.85)'; mc.fillRect(0, 0, mm.width, mm.height);
    mc.imageSmoothingEnabled = true; mc.drawImage(WORLD.cv, ox, oy, MAP.w * k, MAP.h * k);
    if (mmBig) { mc.textAlign = 'center'; mc.font = 'bold ' + Math.round(9 * DPR) + 'px system-ui'; MAP.rooms.forEach(function (r) { var p = P(r.x + r.w / 2, r.y + r.h / 2); mc.fillStyle = 'rgba(0,0,0,.6)'; mc.fillText(r.n, p[0] + 1, p[1] + 1); mc.fillStyle = '#fff3d6'; mc.fillText(r.n, p[0], p[1]); }); }
    var play = S.phase === 'play', tr = S.me.role === 'traitor', bl = .5 + .5 * Math.sin(t / 250);
    MAP.stations.forEach(function (s) { var p = P(s.x, s.y), on = s.fix ? play && !S.lights : play && mineT(s) && (tr ? !S.me.dead && !S.me.knife : S.lights); if (!on && !(s.fix && play)) return; else mc.fillStyle = s.fix ? (S.lights ? 'rgba(120,120,120,.7)' : 'rgba(255,60,40,' + (.5 + bl / 2) + ')') : '#ffd24a'; mc.beginPath(); mc.arc(p[0], p[1], (mmBig ? 6 : 3.2) * DPR, 0, 7); mc.fill(); });
    if (S.me.dead || S.phase === 'lobby') Object.keys(others).forEach(function (id) { var o = others[id]; if (!o.p || (o.p.dead && !S.me.dead)) return; var p = P(o.x, o.y); mc.fillStyle = o.p.c; mc.globalAlpha = o.p.dead ? .45 : 1; mc.beginPath(); mc.arc(p[0], p[1], (mmBig ? 5 : 2.6) * DPR, 0, 7); mc.fill(); mc.globalAlpha = 1; });
    var m0 = S.ps.filter(function (p) { return p.id === ME; })[0], q = P(me.x, me.y); mc.fillStyle = m0 ? m0.c : '#fff'; mc.strokeStyle = '#fff'; mc.lineWidth = 1.5 * DPR; mc.beginPath(); mc.arc(q[0], q[1], (mmBig ? 7 : 4) * DPR, 0, 7); mc.fill(); mc.stroke();
  }
  requestAnimationFrame(frame);
})();
