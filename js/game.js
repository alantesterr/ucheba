/* Игра на весь экран: холл, залы-библиотеки, класс с доской. Картинка на canvas, слова — доски и таблички прямо в сцене. */
(function () {
  var G = window.G = {}, A = window.DA, esc = U.esc, plural = U.plural, st = C.st, DD = document, FL = 214, FOOT = 246, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var el = DD.createElement('div'); el.id = 'game'; el.innerHTML = '<canvas id="gc" aria-hidden="true"></canvas><div id="gl"></div><div id="gu"></div>'; DD.body.insertBefore(el, DD.body.firstChild);
  var cv = DD.getElementById('gc'), c = cv.getContext('2d'), layer = DD.getElementById('gl'), ui = DD.getElementById('gu'), $ = function (s, r) { return (r || ui).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || ui).querySelectorAll(s)); };
  var ready = false, OY = 0, W = 480, K = 2, cam = 0, sc = null, hero = { x: 60, dir: 1, to: null, cb: null }, sage = { x: 30, dir: 1 }, pet = { x: 40 }, held = {}, parts = [];
  A.lite = calm; A.load().then(function () { ready = true; G.meApply(); setTimeout(function first() { /* знакомство (герой, обучение) — только после экрана «Ошибка 406» и только новичку */
      if (DD.getElementById('gate406') || DD.querySelector('dialog[open]') || DD.body.classList.contains('spOn')) return setTimeout(first, 900);
      if (Object.keys(st.c || {}).length > 15) { if (!st.tour) { st.tour = 1; C.save(); } if (!st.me) return; return; }
      if (!st.me) G.me(1); else if (!st.tour) G.tour(); }, 700); }, function () { U.toast('Картинки не загрузились'); });
  function size() { var mob = innerWidth < 760 && innerHeight > innerWidth * 1.1; DD.body.classList.toggle('mob', mob); DD.body.classList.toggle('touch', mob || matchMedia('(hover: none), (pointer: coarse)').matches); OY = 0; if (mob) { W = 250; K = innerWidth / W; OY = Math.max(0, Math.round((innerHeight - 96 - 270 * K) * .6)); } else { K = innerHeight / 270; W = Math.max(400, innerWidth / K); if (W === 400) K = innerWidth / 400; } cv.width = Math.round(W * 2); cv.height = Math.round(innerHeight / K * 2); el.style.setProperty('--k', K); cv.style.transform = OY ? 'translateY(' + OY + 'px)' : ''; }
  addEventListener('resize', function () { size(); if (sc && sc.resize) sc.resize(); }); size();
  function px(x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }

  /* ---------- звук ---------- */
  var ac = null;
  function tone(f, d, type, v, to) { if (st.set.snd === 0) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = type || 'triangle'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(v || .04, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(ac.destination); o.start(); o.stop(t + d); } catch (e) { /* звук недоступен */ } }
  var VOICE = { nun: [620, 'triangle'], warrior: [540, 'square'], school: [720, 'triangle'], ewiz: [470, 'sawtooth'], robo: [900, 'square'], keeper: [600, 'triangle'], witch: [500, 'sawtooth'], queen: [660, 'triangle'], teacher: [580, 'triangle'], cboyT: [330, 'square'], pboyT: [370, 'square'], libm: [300, 'triangle'], guardm: [250, 'square'], reaper: [140, 'sawtooth'], arch: [440, 'square'], striker: [390, 'square'], samurai: [280, 'triangle'], samurai2: [310, 'triangle'], hknight: [240, 'square'], king2: [210, 'triangle'], fdemon: [170, 'sawtooth'], bdemon: [190, 'sawtooth'] };
  var snd = { step: function () { tone(95, .05, 'triangle', .025); }, type: function () { var k = window.tutorOf ? tutorOf(tutS(), (st.tutor || {})[tutS()]) : '', v = VOICE[k] || (((window.TUTOR_LIST || []).filter(function (z) { return z[0] === k; })[0] || [])[2] === 'm' ? [320, 'square'] : [600, 'triangle']); tone(v[0] * (.92 + Math.random() * .16), .04, v[1], v[1] === 'sawtooth' ? .005 : .008); }, ok: function (n) { tone(520 + Math.min(n, 12) * 35, .12); setTimeout(function () { tone(780 + Math.min(n, 12) * 35, .2); }, 90); }, bad: function () { tone(190, .28, 'sawtooth', .025, 110); }, book: function () { tone(160, .08, 'square', .02, 90); }, door: function () { tone(120, .25, 'triangle', .05, 70); }, pick: function () { tone(620, .05, 'triangle', .025); }, up: function (big) { [523, 659, 784, 1047].concat(big ? [1319, 1568] : []).forEach(function (f, i) { setTimeout(function () { tone(f, big ? .32 : .22, 'triangle', .045); }, i * 110); }); } };

  /* ---------- герой, репетитор, коты ---------- */
  function walk(x, cb) { x = Math.max(16, Math.min(sc.w - 16, x)); if (calm || !ready) { hero.x = x; if (cb) cb(); return; } hero.to = x; hero.cb = cb || null; if (cb) setTimeout(function () { if (hero.cb !== cb) return; hero.x = x; hero.to = null; hero.cb = null; cb(); }, Math.min(2600, 400 + Math.abs(x - hero.x) * 5)); }
  var lastStep = 0;
  function move(t, dt) {
    var v = dt * .26, k = (held.r ? 1 : 0) - (held.l ? 1 : 0), mv = false;
    if (k && sc.walk && !busy()) { hero.to = null; hero.cb = null; hero.dir = k; hero.x = Math.max(16, Math.min(sc.w - 16, hero.x + k * v)); mv = true; }
    else if (hero.to != null) { var d = hero.to - hero.x; hero.dir = d < 0 ? -1 : 1; if (Math.abs(d) <= v) { hero.x = hero.to; hero.to = null; var f = hero.cb; hero.cb = null; if (f) setTimeout(f, 40); } else hero.x += d < 0 ? -v : v; mv = true; }
    if (mv && t - lastStep > 260) { lastStep = t; snd.step(); }
    hero.mv = mv;
  }
  function body(t) { if (sc.combo > 2 && !calm) { var R = 22 + Math.min(sc.combo, 12) * 1.5 + Math.sin(t / 120) * 2, g = c.createRadialGradient(hero.x, FOOT - 30, 4, hero.x, FOOT - 30, R); g.addColorStop(0, 'rgba(250,199,117,.5)'); g.addColorStop(1, 'rgba(250,199,117,0)'); c.fillStyle = g; c.fillRect(hero.x - R, FOOT - 30 - R, R * 2, R * 2); } c.save(); c.translate(hero.x, 0); if (hero.pz) { var pz = hero.pz, zp = 1 - pz * .9; c.translate(0, FOOT - pz * 88 - (1 - zp) * 30); c.scale(zp, zp); c.translate(0, -FOOT); c.globalAlpha = Math.max(0, 1 - pz * pz); } if (hero.dz) { var zz = 1 - hero.dz * .28; c.translate(0, FOOT - hero.dz * 9); c.scale(zz, zz); c.translate(0, -FOOT); c.globalAlpha = Math.max(0, 1 - hero.dz * 1.05); } if (hero.dir < 0) c.scale(-1, 1); if (!G.drawMe || !G.drawMe(c, t, hero.mv, FOOT)) A.drawHero(c, hero.mv ? 'walk' : 'idle', hero.mv ? t / 100 : t / 600, 0, FOOT, 1.5); c.restore(); }
  var TUT = { phil: 'wizzard_m', cpp: 'elf_m', ict: 'dwarf_f', arch: 'knight_m', io: 'wizzard_f' };
  function tutS() { return (sc && sc.name) || (ls && ls.s) || st.room.cur; }
  function wiz(t, x, s, talk, o) { var y = FOOT - 27 * s + (talk ? Math.sin(t / 90) * 1 : 0); o = Object.assign({}, o || {}, { carry: 0, read: 0 }); var tk = window.tutorOf ? tutorOf(tutS(), (st.tutor || {})[tutS()]) : tutS(); if (window.drawTutorAny && (window.TUTORS[tk] || (window.TUTOR_LIST || []).some(function (z) { return z[0] === tk; }))) { if (talk && !o.walk && !o.run && !o.reach && !o.carry && !o.wave) { o.reach = .22 + .12 * Math.sin(t / 260); } o.talk = talk; var hp = drawTutorAny(c, tk, t, x, FOOT + s, s, o.fl != null ? o.fl : hero.x < x, o); sage.hx = hp.x; sage.hy = hp.y; return; } px(x - 9, FOOT - 2, 18, 3, 'rgba(0,0,0,.3)'); A.tile(c, (TUT[tutS()] || 'wizzard_m') + '_idle_anim_f' + Math.floor(t / 180) % 4, x - 8 * s, y, s, hero.x < x); }
  /* огонёк предмета: один на предмет, растёт за каждые 10% выученной базы (11 стадий).
     Летает по холлу, иногда улетает к себе в библиотеку и летает там рядом с тобой. */
  var LC = { phil: '255,207,106', cpp: '93,202,165', ict: '237,147,177', arch: '133,183,235', io: '159,225,203' };
  /* огонёк предмета: живёт на месте (над дверью в холле, на алтаре в библиотеке), 5 форм.
     Основа — «FREE Fire Ghost» (RainCStudios, свободно), форма растёт с уровнем (каждые 10% выученной базы). */
  var FORMS = ['Искорка', 'Огонёк', 'Дух', 'Хранитель', 'Звезда знаний'];
  function formOf(n) { return n >= 9 ? 5 : n >= 7 ? 4 : n >= 5 ? 3 : n >= 2 ? 2 : 1; }
  var STAGE = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) { return FORMS[formOf(n) - 1]; });
  G.stage = function (n) { return STAGE[Math.max(0, Math.min(10, n))]; };
  function lvl(s) { var T0 = Math.floor(performance.now() / 1000); if (!lvl.n || lvl.at !== T0) { lvl.at = T0; lvl.n = {}; C.main.concat('io').forEach(function (z) { lvl.n[z] = F.lights(z); }); } return Math.min(10, lvl.n[s] || 0); }
  function spiritAt(t, s, x, y) {
    var n = lvl(s), F = formOf(n), L = LC[s] || '255,220,150', T = calm ? 0 : t, by = y + Math.sin(T / 700 + s.length) * 3, k = 1 + (n - [0, 0, 2, 5, 7, 9][F]) * .05, R = (12 + F * 3) * k;
    (sc.spPos = sc.spPos || {})[s] = { x: x, y: by };
    var seen = st.litSeen = st.litSeen || {}; if (seen[s] == null) seen[s] = n; if (n > seen[s]) { var big = formOf(n) > formOf(seen[s]); seen[s] = n; C.save(); (sc.grow = sc.grow || {})[s] = { t0: t, big: big }; snd.up(big); spark(x, by, big ? 50 : 30, 'rgb(' + L + ')'); spark(x, by, big ? 30 : 14, '#fff1b8'); U.toast(big ? '✨ Огонёк стал новым: ' + G.stage(n) + ' (' + C.name[s] + ')!' : 'Огонёк вырос: ' + C.name[s] + ' — уровень ' + n + ', ' + G.stage(n) + '!'); } else if (n < seen[s]) seen[s] = n;
    var gw = sc.grow && sc.grow[s], gp = gw ? (t - gw.t0) / (gw.big ? 2600 : 1700) : 1; if (gw && gp >= 1) { sc.grow[s] = null; gp = 1; } if (gp < 1) R *= 1 + (gw.big ? .9 : .5) * Math.sin(Math.PI * Math.min(1, gp * 1.4));
    c.save(); c.globalCompositeOperation = 'lighter';
    if (gp < 1) { for (var ri = 0; ri < (gw.big ? 4 : 2); ri++) { var rp = gp * 1.3 - ri * .18; if (rp <= 0 || rp >= 1) continue; c.strokeStyle = 'rgba(' + L + ',' + (.7 * (1 - rp)).toFixed(3) + ')'; c.lineWidth = 2; c.beginPath(); c.arc(x, by, 8 + rp * (gw.big ? 90 : 55), 0, 7); c.stroke(); } c.fillStyle = 'rgba(255,241,184,' + (.35 * (1 - gp)).toFixed(3) + ')'; c.fillRect(x - 1, by - 120 * (1 - gp), 2, 120 * (1 - gp)); }
    var g = c.createRadialGradient(x, by, 1, x, by, R * 2.2); g.addColorStop(0, 'rgba(' + L + ',' + (.28 + F * .05) + ')'); g.addColorStop(1, 'rgba(' + L + ',0)'); c.fillStyle = g; c.fillRect(x - R * 2.4, by - R * 2.4, R * 4.8, R * 4.8);
    if (F >= 5 && !WSP.ok) { c.strokeStyle = 'rgba(' + L + ',.22)'; c.lineWidth = 1; for (var i = 0; i < 8; i++) { var aa = T / 2400 + i * Math.PI / 4, l = R * (1.15 + .15 * Math.sin(T / 260 + i)); c.beginPath(); c.moveTo(x + Math.cos(aa) * R * .7, by + Math.sin(aa) * R * .7); c.lineTo(x + Math.cos(aa) * l, by + Math.sin(aa) * l); c.stroke(); } }
    if (F >= 4 && !WSP.ok) { var fw = .65 + .35 * Math.sin(T / 120); c.fillStyle = 'rgba(' + L + ',.3)'; [-1, 1].forEach(function (d) { c.beginPath(); c.ellipse(x + d * R * .7, by - R * .05, R * .45 * fw, R * .28, d * .5, 0, 7); c.fill(); }); }
    c.restore();
    if (wispSp(x, by, F, T, s, gp)) return;
    wisp(x, by, R, L, F, T, s);
    c.save(); c.globalCompositeOperation = 'lighter';
    if (F >= 2) { for (var j = 0; j < 3; j++) { var fh = R * (.35 + .12 * Math.sin(T / 90 + j * 2)), fx = x + (j - 1) * R * .22; c.fillStyle = 'rgba(' + L + ',' + (.5 - j % 2 * .15) + ')'; c.beginPath(); c.moveTo(fx - R * .12, by - R * .55); c.quadraticCurveTo(fx + Math.sin(T / 130 + j) * R * .1, by - R * .55 - fh, fx + R * .12, by - R * .55); c.fill(); } }
    for (var q = 0; q < (F >= 3 ? F - 1 : 0); q++) { var ang = T / (900 - q * 80) + q * 2.1, rr = R * (1 + q * .12); c.fillStyle = q % 2 ? 'rgba(255,241,184,.9)' : 'rgba(' + L + ',.95)'; c.fillRect(x + Math.cos(ang) * rr - 1, by + Math.sin(ang) * rr * .6 - 1, 2, 2); }
    if (F >= 4) { c.strokeStyle = 'rgba(255,230,150,.75)'; c.lineWidth = 1; c.beginPath(); c.ellipse(x, by - R * .95, R * .4, R * .12, 0, 0, 7); c.stroke(); }
    if (F >= 5) { c.fillStyle = 'rgba(255,215,90,.95)'; [-2, 0, 2].forEach(function (d) { c.fillRect(x + d * 2 - 1, by - R * .8 - (d ? 2 : 4), 2, d ? 3 : 5); }); }
    c.restore();
  }
  /* v107: огонёк-картинка (лист game/people/extra/wisp.png, клетка 176): ряды 0 покой, 1 моргает, 2 смотрит, 3 радуется, 4 грустит, 5 спит, 6 вспышка роста, 7 пять форм, 8 формы 4 и 5 в движении.
     Перекрашивается в цвет предмета. Если картинка не загрузилась — рисуется старый огонёк. */
  var WSP = { ok: false, C: 176 };
  (function () { var i = new Image(); i.onload = function () { WSP.ok = true; }; i.src = 'game/people/extra/wisp.png?v=110'; WSP.im = i; })();
  /* кадр перекрашиваем на лету в маленьком холсте: так картинка остаётся чёткой и не держит в памяти 5 больших листов */
  var WSPC = new Map();
  function wspFrame(s, row, f) {
    var key = s + row + '-' + f, hit = WSPC.get(key); if (hit) { WSPC.delete(key); WSPC.set(key, hit); return hit; }
    var C0 = WSP.C, cv = DD.createElement('canvas'); cv.width = C0; cv.height = C0; var x = cv.getContext('2d');
    WSPC.set(key, cv); if (WSPC.size > 48) WSPC.delete(WSPC.keys().next().value);
    x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, C0, C0); x.drawImage(WSP.im, f * C0, row * C0, C0, C0, 0, 0, C0, C0);
    if (s !== 'phil') { x.globalCompositeOperation = 'color'; x.fillStyle = 'rgba(' + (LC[s] || '255,220,150') + ',.8)'; x.fillRect(0, 0, C0, C0); x.globalCompositeOperation = 'destination-in'; x.drawImage(WSP.im, f * C0, row * C0, C0, C0, 0, 0, C0, C0); x.globalCompositeOperation = 'source-over'; }
    return cv;
  }
  function wispSp(x, by, F, T, s, gp) {
    if (!WSP.ok) return false; var dx = hero.x - x, near = Math.abs(dx) < 46, ph = s.length * 1.7, tk = calm ? 0 : T, row, f;
    if (gp < 1) { row = 6; f = Math.min(7, Math.floor(gp * 8)); }
    else if (F === 3) { row = 7; f = 2; }
    else if (F === 4) { row = 8; f = Math.floor(tk / 260) % 3; }
    else if (F === 5) { row = 8; f = 3 + Math.floor(tk / 220) % 5; }
    else if (near) { row = 3; f = Math.floor(tk / 110) % 8; }
    else if (DD.body.classList.contains('eve')) { row = 5; f = Math.floor(tk / 380) % 6; }
    else { var bt = (tk + ph * 997) % 4200; if (bt < 480) { row = 1; f = Math.min(3, Math.floor(bt / 120)); } else if (Math.abs(dx) < 160) { row = 2; f = dx < 0 ? 1 : 5; } else { row = 0; f = Math.floor(tk / 140) % 8; } }
    var hop = near && F > 2 && !calm ? Math.abs(Math.sin(T / 210 + ph)) * 3 : 0, sz = WSP.C * .42 * [1, .8, 1, .95, .82, .78][F] * (calm ? 1 : 1 + Math.sin(T / 600 + ph) * .03);
    c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(wspFrame(s, row, f), x - sz / 2, by - hop - sz / 2, sz, sz); c.restore(); return true;
  }
  /* огонёк: пламя-капля с глазами; смотрит на героя, моргает, радуется, когда ты рядом */
  function wisp(x, by, R, L, F, T, s) {
    var dx = hero.x - x, near = Math.abs(dx) < 46, ph = s.length * 1.7, hop = near && !calm ? Math.abs(Math.sin(T / 210 + ph)) * 4 : 0, y = by - hop, r = R * .62, sw = calm ? 0 : Math.sin(T / 300 + ph) * r * .35;
    var bl = !calm && ((T + ph * 997) % 4200) < 130, lk = Math.max(-1, Math.min(1, dx / 70));
    c.save(); var gr = c.createRadialGradient(x, y + r * .25, r * .1, x, y, r * 1.5); gr.addColorStop(0, '#fffbe8'); gr.addColorStop(.45, 'rgb(' + L + ')'); gr.addColorStop(1, 'rgba(' + L + ',.15)'); c.fillStyle = gr;
    c.beginPath(); c.moveTo(x - r, y + r * .1); c.bezierCurveTo(x - r, y + r * 1.25, x + r, y + r * 1.25, x + r, y + r * .1); c.bezierCurveTo(x + r * .95, y - r * .7, x + sw * .5 + r * .3, y - r * 1.2, x + sw, y - r * 1.9); c.bezierCurveTo(x + sw * .5 - r * .3, y - r * 1.2, x - r * .95, y - r * .7, x - r, y + r * .1); c.fill();
    c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,250,225,.35)'; c.beginPath(); c.ellipse(x - r * .3, y - r * .2, r * .25, r * .4, -.4, 0, 7); c.fill(); c.globalCompositeOperation = 'source-over';
    var ex = r * .36, ey = y + r * .12, ew = Math.max(1.6, r * .2), eh = bl ? .6 : Math.max(2, r * .27);
    [-1, 1].forEach(function (d) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x + d * ex + lk * r * .1, ey, ew, eh, 0, 0, 7); c.fill(); if (!bl) { c.fillStyle = '#2a1a2e'; c.beginPath(); c.ellipse(x + d * ex + lk * r * .2, ey + eh * .15, ew * .6, eh * .6, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.fillRect(x + d * ex + lk * r * .2 - ew * .3, ey - eh * .35, 1, 1); } });
    if (near || F >= 3) { c.strokeStyle = '#2a1a2e'; c.lineWidth = 1; c.beginPath(); c.arc(x + lk * r * .15, ey + r * .3, r * (near ? .2 : .13), .15 * Math.PI, .85 * Math.PI); c.stroke(); } else { c.fillStyle = '#2a1a2e'; c.fillRect(x + lk * r * .15 - 1, ey + r * .32, 2, 2); }
    if (near) { c.fillStyle = 'rgba(255,120,150,.55)'; c.fillRect(x - ex - ew - 1 + lk * r * .1, ey + eh + 1, 3, 2); c.fillRect(x + ex + ew - 2 + lk * r * .1, ey + eh + 1, 3, 2); }
    if (F >= 2 && !calm) { [-1, 1].forEach(function (d) { var hw = Math.sin(T / 260 + d + ph) * (near ? 3 : 1.2); c.fillStyle = 'rgb(' + L + ')'; c.fillRect(x + d * (r + 1) - (d < 0 ? 2 : 0), y + r * .45 - hw, 2, 3); }); }
    c.restore();
  }
  function spark(x, y, n, col) { if (calm) return; for (var i = 0; i < n; i++) parts.push({ x: x, y: y, a: Math.random() * 7, v: .02 + Math.random() * .07, t: performance.now(), col: col }); }
  function drawParts(t) { parts = parts.filter(function (p) { var k = (t - p.t) / 900; if (k > 1) return false; px(p.x + Math.cos(p.a) * p.v * (t - p.t), p.y + Math.sin(p.a) * p.v * (t - p.t) + k * k * 24, 2, 2, p.col); return true; }); }
  var last = performance.now(), err = 0;
  function frame(t) {
    requestAnimationFrame(frame); var dt = Math.min(200, t - last); last = t; if (!ready || !sc || err > 5) return; if (DD.body.classList.contains('spOn')) return;
    try {
      c.setTransform(2, 0, 0, 2, 0, 0); c.imageSmoothingEnabled = false; c.fillStyle = '#0c0a12'; c.fillRect(0, 0, W, Math.max(400, cv.height / 2)); move(t, dt);
      cam = sc.w <= W ? (sc.w - W) / 2 : Math.max(0, Math.min(sc.w - W, (sc.tr ? (hero.x + sage.x) / 2 : hero.x) - W / 2)); if (sc.still) cam = 0; c.save(); c.translate(-Math.round(cam * 2) / 2, 0); sc.draw(t, dt); drawParts(t); c.restore();
      layer.style.transform = 'translate(' + (-cam * K) + 'px,' + OY + 'px)';
    } catch (e) { err++; console.error(e); }
  }
  requestAnimationFrame(frame);
  function walls(s, w) { var P = TP(s), L = A.LP; for (var i = 0; i * 480 < w; i++) { c.save(); c.translate(i * 480, 0); (L.wall[s] || L.wall.phil)(c, P, performance.now()); L.floor(c, P, s); L.windowLight(c, P, performance.now(), s); L.lamp(c, P, performance.now(), 120, s); L.lamp(c, P, performance.now(), 360, s); c.restore(); } var tw = (THP[theme()] || {}).wall; if (tw) { c.globalAlpha = .38; c.fillStyle = tw; c.fillRect(0, 0, w, FL - 2); c.globalAlpha = 1; } themeDecor(performance.now(), w); return P; }
  function dim(a) { if (a > .01) { c.fillStyle = 'rgba(6,4,14,' + a.toFixed(3) + ')'; c.fillRect(cam - 10, 0, W + 20, 400); } }

  /* ---------- речь: текст печатается по буквам ---------- */
  var talk = null;
  function say(html, keys) {
    var b = $('.bub'), key = html + '|' + (keys || '');
    if (b && !b.hidden && b._k === key) return; /* та же фраза уже на экране — не печатаем заново */
    var was = b && !b.hidden && b._full ? b._full.slice(0, talk ? talk.i : b._full.length) : '', pop = !b || b.hidden; stop(); $$('.bubg').forEach(function (z) { z.remove(); }); if (!b) { b = DD.createElement('div'); b.className = 'bub'; b.setAttribute('role', 'status'); ui.appendChild(b); } b._k = key;
    b.hidden = false; b.classList.toggle('talk', !(sc && sc.klass)); b.style.setProperty('--tc', 'rgb(' + (LC[tutS()] || '58,36,18') + ')'); b.innerHTML = '<div class="bt">' + html + lupaNote() + '</div><div class="bk">' + (keys || '') + '</div>'; b.classList.toggle('long', b.textContent.length > 330);
    /* весь текст сразу занимает своё место (невидимый), печать только «проявляет» буквы — пузырь не прыгает и не меняет размер */
    var nodes = [], tw = DD.createTreeWalker($('.bt', b), 4), n; while ((n = tw.nextNode())) if (n.nodeValue) nodes.push(n);
    nodes = nodes.map(function (x) { var v = DD.createElement('span'), h = DD.createElement('span'), s = x.nodeValue; h.className = 'tz'; h.textContent = s; x.parentNode.insertBefore(v, x); x.parentNode.insertBefore(h, x); x.parentNode.removeChild(x); return [v, h, s]; });
    $('.bt', b).style.height = Math.ceil($('.bt', b).getBoundingClientRect().height) + 'px'; if (sc && sc.klass && ls && ls.state) fit();
    var full = nodes.map(function (x) { return x[2]; }).join(''); b.setAttribute('aria-label', full); b._full = full; var from = was && full.indexOf(was) === 0 ? was.length : 0;
    var show = function (r) { nodes.forEach(function (x) { var k = Math.max(0, Math.min(x[2].length, r)); if (x[0].textContent.length !== k) { x[0].textContent = x[2].slice(0, k); x[1].textContent = x[2].slice(k); } r -= x[2].length; }); };
    var T = talk = { i: 0, n: full.length, end: function () { clearInterval(T.h); show(T.n); T.i = T.n; } };
    if (calm) { T.end(); return; }
    /* ритм как в играх: ровно, с короткими паузами на точках и запятых */
    var per = 1000 / (full.length > 260 ? 85 : 55), at = [], acc = 0, cap = 0; for (var i = 0; i < full.length; i++) { acc += per; var ch = full[i], pz = /[.!?…]/.test(ch) ? 200 : /[,;:—]/.test(ch) ? 90 : 0; if (pz && cap < 900 && /\s/.test(full[i + 1] || ' ')) { acc += pz; cap += pz; } at.push(acc); }
    var t0 = performance.now() - (from ? at[from - 1] : 0) + (pop ? 450 : 0), last = from; T.i = from; show(from);
    T.h = setInterval(function () { var e = performance.now() - t0, k = T.i; while (k < T.n && at[k] <= e) k++; if (k !== T.i) { T.i = k; show(k); if (k - last >= 3 && /\S/.test(full[k - 1] || '')) { last = k; snd.type(); } } if (T.i >= T.n) T.end(); }, 30);
  }
  function stop() { if (talk) clearInterval(talk.h); talk = null; }
  /* репетитор ещё печатает фразу */
  function talking() { return !!talk && talk.i < talk.n; }
  /* герой зашёл за табличку — табличка становится почти прозрачной, чтобы героя было видно */
  setInterval(function () {
    if (!sc || sc.klass || !ready) return; var lr = layer.getBoundingClientRect(), hx0 = lr.left + (hero.x - 14) * K, hx1 = lr.left + (hero.x + 14) * K, hy0 = lr.top + (FOOT - 64) * K, hy1 = lr.top + FOOT * K;
    [].forEach.call(layer.querySelectorAll('.lab'), function (b) { var r = b.getBoundingClientRect(); b.classList.toggle('thru', !!r.width && r.left < hx1 && r.right > hx0 && r.top < hy1 && r.bottom > hy0); });
  }, 120);
  function typing() { return !!talk && talk.i < talk.n; }
  function speak(x, y) {
    var b = $('.bub'); if (!b || b.hidden) return; b.classList.add('talk'); var tc = sc && sc.tc && !sc.tc.hidden ? sc.tc.getBoundingClientRect() : null, bot = tc ? innerHeight - tc.top + 6 : innerHeight - y * K - OY, p = (x - cam) * K, h = $('.sign') ? $('.sign').getBoundingClientRect().bottom + 6 : 60;
    var put = function () { var w = b.offsetWidth, l = Math.max(10, Math.min(innerWidth - w - 10, p - w / 2)); b.style.left = l + 'px'; b.style.bottom = bot + 'px'; b.style.setProperty('--tail', Math.max(26, Math.min(w - 26, p - l)) + 'px'); };
    b.classList.remove('side'); put(); if (b.getBoundingClientRect().top >= h) { if (b.classList.contains('wide') && b.offsetHeight < 90) { b.classList.remove('wide'); put(); } return; }
    b.classList.add('wide'); put(); if (b.getBoundingClientRect().top >= h) return;
    b.classList.add('side'); var w = b.offsetWidth, right = p + 34 * K + w < innerWidth - 10, l = right ? p + 30 * K : Math.max(10, p - 30 * K - w); b.style.left = l + 'px'; b.style.bottom = Math.max(10, innerHeight - FOOT * K - OY) + 'px';
  }
  function curtain() { if (calm) return; var f = DD.createElement('div'); f.className = 'curt'; DD.body.appendChild(f); f.animate([{ opacity: .92 }, { opacity: 0 }], { duration: 420, easing: 'ease-out' }).onfinish = function () { f.remove(); }; setTimeout(function () { f.remove(); }, 480); }
  function hush() { stop(); var b = $('.bub'); if (b && !b.hidden && !calm && b.parentNode) { var z = b.cloneNode(true); z.classList.add('bubg'); z.removeAttribute('role'); z.setAttribute('aria-hidden', 'true'); z.innerHTML = z.innerHTML.replace(/ data-[a-z]+(="[^"]*")?/g, ''); b.parentNode.insertBefore(z, b.nextSibling); z.animate([{ opacity: 1 }, { opacity: 0, translate: '0 8px' }], { duration: 200, easing: 'ease-in' }).onfinish = function () { z.remove(); }; setTimeout(function () { z.remove(); }, 240); } if (b) b.hidden = true; }
  function busy() { return !!DD.querySelector('dialog[open]') || DD.body.classList.contains('paper') || U.labOpen(); }

  /* ---------- сцены ---------- */
  function scene(o) { hush(); curtain(); hero.dz = 0; hero.pz = 0; parts = []; held = {}; hero.to = null; hero.cb = null; sc = o; layer.innerHTML = ''; ui.innerHTML = ''; DD.body.classList.remove('paper', 'two', 'plm'); DD.body.classList.add('game'); if (o.walk) pad(); }
  /* телефон: ◀ взять ▶ — держишь стрелку, герой идёт; средняя кнопка — как E */
  function pad() {
    ui.insertAdjacentHTML('beforeend', '<div class="pad"><button data-pl aria-label="Влево">◀</button><button data-pe>Взять / войти</button><button data-pr aria-label="Вправо">▶</button></div>');
    var hold = function (b, k) { var on = function (e) { e.preventDefault(); held[k] = 1; hero.to = null; hero.cb = null; sc.hov = null; }, off = function () { held[k] = 0; }; b.addEventListener('pointerdown', on); ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (x) { b.addEventListener(x, off); }); b.oncontextmenu = function (e) { e.preventDefault(); }; };
    hold($('[data-pl]', ui), 'l'); hold($('[data-pr]', ui), 'r'); $('[data-pe]', ui).onclick = function () { if (busy()) return; if (sc.tr) return tripFast(); if (!sc.klass && !sc.walk) return; var o = near(); if (o) goSpot(o); else if (sc.enter) sc.enter(); };
  }
  /* шкала «сколько книг библиотеки я уже видел» (и сколько из них выучено) — под табличкой сверху, и в зале, и во время теста */
  function seenBooks(s) { var D = C.S[s]; if (!D) return null; var a = D.q.concat(s === 'arch' || !D.q.length ? D.open : []), n = F.seen(a), ok = F.okn(a); return { n: n, ok: ok, all: a.length }; }
  function seenHtml(s) { var z = seenBooks(s); if (!z || !z.all) return ''; var p = z.n / z.all * 100, g = z.ok / z.all * 100, pt = z.n && p < 1 ? '<1' : Math.floor(p); return '<i class="sk" style="width:' + p.toFixed(2) + '%"></i><i class="sg" style="width:' + g.toFixed(2) + '%"></i><em>📚 видел ' + z.n + ' из ' + z.all + ' книг · ' + pt + '%' + (z.n >= z.all ? ' — все!' : '') + '</em>'; }
  setInterval(function () { var b = DD.querySelector('#gu .seenb'); if (!b) return; var h = seenHtml(b.getAttribute('data-s')); if (h !== b._h) { b._h = h; b.innerHTML = h; } }, 800);
  function hud(back, name, right, s) { ui.insertAdjacentHTML('beforeend', '<div class="sign"><button data-back>Esc ← ' + back + '</button><b>' + name + '</b><span>' + right + '</span>' + FUN.coins() + (s && seenHtml(s) ? '<div class="seenb" data-s="' + s + '" title="Сколько книг этой библиотеки ты уже видел (светлое) и сколько выучил (зелёное)">' + seenHtml(s) + '</div>' : '') + '</div><div class="tbar"><button class="snd thb" data-th>' + THEMES[theme()][0] + '</button><button class="snd" data-mus aria-label="Музыка">' + MUS.label() + '</button><button class="snd" data-snd aria-label="Звук">' + MOOD.label() + '</button></div>'); $('[data-mus]').onclick = function () { this.blur(); snd.pick(); MUS.menu(); }; $('[data-snd]').onclick = function () { MOOD.toggle(); this.textContent = MOOD.label(); this.blur(); snd.pick(); }; $('[data-back]').onclick = function () { sc.esc(); }; $('[data-th]').onclick = function () { this.blur(); if (DD.body.classList.contains('plm')) plTheme(); else pickTheme(); }; }
  function label(x, y, html, f, cls) { var b = DD.createElement('button'); b.className = 'lab ' + (cls || ''); b.style.cssText = 'left:calc(' + x + 'px*var(--k));top:calc(' + y + 'px*var(--k))'; b.innerHTML = html; b.tabIndex = -1; b.onclick = function () { f(); b.blur(); }; layer.appendChild(b); return b; }
  /* оформление: цвета доски и облачка, воздух в комнате */
  var THEMES = { night: ['Ночь', 'спокойная тёмная доска', '#22322f', '#f3ead6'], paper: ['Бумага', 'светлая тетрадь, днём', '#f6efdd', '#2c2016'], forest: ['Лес', 'зелень и светлячки', '#1d3a26', '#e9f5dc'], space: ['Космос', 'звёзды', '#14193a', '#dfe6ff'], cafe: ['Кафе', 'дерево и дождь', '#3b2a1e', '#f7e6cc'], sea: ['Море', 'волны и пузырьки', '#0f3550', '#dcf1fb'], sakura: ['Сакура', 'лепестки', '#45243a', '#ffe9f1'], dusk: ['Контраст', 'чёрное и белое, крупно', '#000000', '#ffffff'] };
  function theme() { return THEMES[st.set.th] ? st.set.th : 'night'; }
  function useTheme() { el.setAttribute('data-th', theme()); }
  function pickTheme() { var k = Object.keys(THEMES), d = board('Оформление', '<div class="ths">' + k.map(function (x) { var T = THEMES[x]; return '<button data-t="' + x + '" aria-pressed="' + (x === theme()) + '" style="background:' + T[2] + ';color:' + T[3] + '"><b>' + T[0] + '</b><span>' + T[1] + '</span></button>'; }).join('') + '</div>' + (sc && sc.klass && ls ? '<div class="opts" style="margin-top:12px">' + opt('pl', 'Вид Платонуса — доска как окно теста в Платонусе') + '</div>' : '')); pick(d, function (o) { if (o === 'pl') { st.set.pl = 1; C.save(); plMode(); } }); U.on('[data-t]', function (b) { st.set.th = b.getAttribute('data-t'); C.save(); useTheme(); d.close(); var t = $('[data-th]'); if (t) t.textContent = THEMES[theme()][0]; if (sc.klass) fit(); }, d); }
  useTheme();
  var TINT = { paper: 'rgba(255,240,205,.12)', forest: 'rgba(30,110,50,.1)', space: 'rgba(12,16,60,.22)', cafe: 'rgba(120,64,18,.1)', sea: 'rgba(10,90,140,.14)', sakura: 'rgba(150,40,90,.08)', dusk: 'rgba(0,0,0,.45)' };
  var THP = {
    paper: { wall: '#e9dcc0', wall2: '#dccdab', floorA: '#e4d6bb', floorB: '#cdbd9c', carpet: '#b5543c', carpet2: '#f0c98a', wood: '#a8754a', woodD: '#7a5232', woodL: '#c99868', board: '#b07c50' },
    forest: { wall: '#1f3324', wall2: '#182a1d', floorA: '#3a3a2a', floorB: '#303022', carpet: '#2f5a2a', carpet2: '#a8d070', wood: '#4a3520', woodD: '#2c1f12', woodL: '#6e5232', board: '#56402a' },
    space: { wall: '#141833', wall2: '#0f1229', floorA: '#22263f', floorB: '#1c2036', carpet: '#3a2a7a', carpet2: '#9f8cff', wood: '#3a3f5a', woodD: '#22263a', woodL: '#6a7398', board: '#454b6a' },
    cafe: { wall: '#4a2f22', wall2: '#3d261b', floorA: '#5a3e2a', floorB: '#4a3222', carpet: '#7a3a22', carpet2: '#e8b070', wood: '#6a4226', woodD: '#43291a', woodL: '#8f5e38', board: '#704a2c' },
    sea: { wall: '#0f3044', wall2: '#0b2636', floorA: '#1c4050', floorB: '#163744', carpet: '#0f5a6e', carpet2: '#7fdcd0', wood: '#355058', woodD: '#1f343a', woodL: '#5a7c84', board: '#3f5f68' },
    sakura: { wall: '#4a2a3e', wall2: '#3e2234', floorA: '#5a3a4a', floorB: '#4a2f3e', carpet: '#8a2f4e', carpet2: '#ffb3cf', wood: '#5a2f2a', woodD: '#3a1c1a', woodL: '#8a4a42', board: '#6a3a34' },
    dusk: { wall: '#0c0c0c', wall2: '#050505', floorA: '#1a1a1a', floorB: '#111', carpet: '#262626', carpet2: '#ffffff', wood: '#222', woodD: '#000', woodL: '#666', board: '#333' }
  }, TPc = {};
  function TP(s) { var k = theme() + ':' + s; return TPc[k] || (TPc[k] = Object.assign({}, A.LIBPAL[s] || A.LIBPAL.phil, THP[theme()] || {})); }
  /* свой декор у каждой темы — поверх стен, дёшево */
  function themeDecor(t, w) {
    var k = theme(), T = calm ? 0 : t, x0 = Math.max(0, cam - 40), x1 = Math.min(w, cam + W + 40), x, i;
    if (k === 'forest') { for (x = Math.floor(x0 / 70) * 70 + 20; x < x1; x += 70) { var vl = 22 + (x * 7) % 34, sw = Math.sin(T / 1500 + x) * 2; px(x + sw * .3, 0, 2, vl, '#2f5a2a'); for (i = 6; i < vl; i += 7) { px(x + sw * (i / vl) + (i % 14 ? 2 : -4), i, 4, 3, i % 21 ? '#4f8a3a' : '#7fb850'); } px(x - 8, FL - 3, 22, 3, '#3f6a2a'); px(x - 4, FL - 5, 10, 2, '#5a8a3a'); }
      for (i = 0; i < 6; i++) { var lx = cam + ((i * 151 + T * .012) % W), ly = (T * .02 + i * 67) % 230; px(lx + Math.sin(T / 600 + i) * 10, ly, 3, 2, i % 2 ? '#7fb850' : '#c8a040'); } }
    else if (k === 'cafe') { for (x = Math.floor(x0 / 120) * 120; x < x1; x += 120) { for (i = 0; i <= 12; i++) { var bx = x + i * 10, by = 30 + Math.sin(i / 12 * Math.PI) * 14; px(bx, by, 10, 1, '#2a1a10'); if (i % 2 === 0 && i < 12) { var on = .6 + .4 * Math.sin(T / 400 + bx); c.fillStyle = 'rgba(255,200,120,' + (.18 * on).toFixed(2) + ')'; c.fillRect(bx - 4, by - 1, 10, 10); px(bx + 1, by + 2, 3, 4, 'rgba(255,214,140,' + on.toFixed(2) + ')'); } } } }
    else if (k === 'space') { var pxx = cam * .6 + 200 + Math.sin(T / 9000) * 20; c.fillStyle = '#5a4aa8'; c.beginPath(); c.arc(pxx, 44, 16, 0, 7); c.fill(); c.fillStyle = '#7a6ad0'; c.beginPath(); c.arc(pxx - 4, 40, 10, 0, 7); c.fill(); c.strokeStyle = 'rgba(200,190,255,.6)'; c.lineWidth = 1; c.beginPath(); c.ellipse(pxx, 44, 26, 6, -.3, 0, 7); c.stroke(); c.fillStyle = '#c86a4a'; c.beginPath(); c.arc(cam * .6 + 470, 70, 6, 0, 7); c.fill();
      var sh = (T % 7000) / 7000; if (sh < .12) { var sx = cam + W * .2 + sh * 900, sy = 20 + sh * 300; c.strokeStyle = 'rgba(255,255,255,' + (1 - sh / .12).toFixed(2) + ')'; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx - 18, sy - 6); c.stroke(); } }
    else if (k === 'sea') { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(140,230,240,.08)'; c.lineWidth = 2; for (i = 0; i < 7; i++) { c.beginPath(); for (x = x0; x < x1; x += 12) { var yy = 30 + i * 28 + Math.sin(x / 40 + T / 900 + i) * 5; if (x === x0) c.moveTo(x, yy); else c.lineTo(x, yy); } c.stroke(); } c.restore(); for (x = Math.floor(x0 / 90) * 90 + 30; x < x1; x += 90) { for (i = 0; i < 4; i++) { var sw2 = Math.sin(T / 800 + x + i) * (i + 1); px(x + i * 3 + sw2, FL - 8 - i * 7, 3, 8, i % 2 ? '#2a8a6a' : '#3aa07a'); } } }
    else if (k === 'sakura') { for (x = Math.floor(x0 / 160) * 160 + 40; x < x1; x += 160) { px(x - 30, 8, 70, 3, '#3a1c1a'); px(x + 10, 11, 3, 10, '#3a1c1a'); for (i = 0; i < 9; i++) px(x - 28 + i * 8, 4 + (i % 3) * 4, 5, 4, i % 2 ? '#ffb3cf' : '#ff8fb8'); var lw = Math.sin(T / 1200 + x) * 1.5; px(x + 8 + lw, 21, 1, 8, '#3a1c1a'); px(x + 3 + lw, 29, 11, 14, '#d8403a'); px(x + 3 + lw, 29, 11, 2, '#2a1010'); px(x + 3 + lw, 41, 11, 2, '#2a1010'); c.fillStyle = 'rgba(255,170,120,.16)'; c.fillRect(x - 6 + lw, 24, 29, 24); } }
    else if (k === 'paper') { c.fillStyle = 'rgba(255,248,225,.10)'; c.fillRect(x0, 0, x1 - x0, FL); }
  }
  function themeTint() { var x = TINT[theme()]; if (x) { c.fillStyle = x; c.fillRect(cam - 10, 0, W + 20, 290); } }
  function themeFx(t) {
    var k = theme(), i, x, y, p; if (calm) t = 0;
    for (i = 0; i < 34; i++) { x = cam + ((i * 83.7 + (k === 'cafe' ? t * .05 : 0)) % W);
      if (k === 'forest') { p = .5 + .5 * Math.sin(t / 500 + i * 1.9); c.fillStyle = 'rgba(220,255,120,' + (p * .8).toFixed(2) + ')'; c.fillRect(x + Math.sin(t / 1400 + i) * 14, 60 + (i * 47) % 180 + Math.cos(t / 1700 + i) * 9, 2, 2); }
      else if (k === 'space') { p = .4 + .6 * Math.abs(Math.sin(t / 900 + i * 2.1)); c.fillStyle = 'rgba(230,235,255,' + p.toFixed(2) + ')'; c.fillRect(x, (i * 61) % 210, i % 5 ? 1 : 2, i % 5 ? 1 : 2); }
      else if (k === 'cafe') { y = (t * .22 + i * 37) % 270; c.fillStyle = 'rgba(190,205,230,.28)'; c.fillRect(x, y, 1, 7); }
      else if (k === 'sea') { y = 260 - (t * .02 + i * 41) % 250; c.strokeStyle = 'rgba(200,240,255,.4)'; c.lineWidth = 1; c.strokeRect(x + Math.sin(t / 700 + i) * 4, y, 3, 3); }
      else if (k === 'sakura' && i < 22) { y = (t * .018 + i * 53) % 270; c.fillStyle = i % 2 ? '#ffc4da' : '#ff9fc2'; c.fillRect(x + Math.sin(t / 900 + i) * 16, y, 3, 2); } }
  }
  function spotAt(x, y) { return sc.spots.filter(function (o) { return x >= o.x0 && x <= o.x1 && y >= o.y0 && y <= o.y1; })[0]; }
  function goSpot(o) { if (o) walk(o.at, function () { snd.pick(); o.f(); }); }
  el.addEventListener('mousedown', function (e) { if (DD.body.classList.contains('paper')) { e.preventDefault(); G.close(); } });
  function leave() { var d = board(live() ? 'Пробный экзамен идёт' : 'Выйти в зал?', '<div class="opts">' + opt('a', 'Решать дальше') + opt('b', live() ? 'Закончить и узнать результат' : 'Выйти в зал', live() ? '' : 'место сохранится') + '</div>'); pick(d, function (k) { if (k === 'b') { if (live()) finish(); else if (ls.S.ret) { ls.S.i = ls.S.it.length; next(); } else R.go('#/f/' + ls.s); } }); }
  cv.onclick = function (e) { if (sc && sc.klass && !busy()) { if (e.clientY < innerHeight * .8 || !sc.dr) leave(); return; } if (sc && sc.tr) { tripFast(); return; } if (!sc || busy() || !sc.walk) return; var hit = Object.keys(sc.spPos || {}).filter(function (z) { var p = sc.spPos[z]; return Math.hypot(p.x - (e.clientX / K + cam), p.y - (e.clientY - OY) / K) < 14; })[0]; if (hit) { var nn = lvl(hit); U.toast('Огонёк: ' + C.name[hit] + ' — ' + STAGE[nn] + ' (' + nn + ' из 10).' + (nn < 10 ? ' До роста: ' + U.plural(F.toLight(hit), 'книга', 'книги', 'книг') + '.' : ' Вырос полностью!')); return; } var x = e.clientX / K + cam, y = (e.clientY - OY) / K, o = spotAt(x, y); if (onSage(x, y)) return sc.name ? startWalk(sc.name) : again(); if (o) goSpot(o); else walk(x); };
  DD.addEventListener('mousemove', function (e) { if (!sc || !sc.klass) return; var k = e.clientY / innerHeight; if (k > .86) drawer(1); else if (k < .68) drawer(0); });
  function drawer(v) { v = v && TOOLS.length ? 1 : 0; if (sc.open === v) return; sc.open = v; var t = $('.tools'), h = $('.hint0'); if (t) t.classList.toggle('on', !!v); if (h) h.hidden = !!v; }
  cv.onmousemove = function (e) { if (!sc || !sc.spots || sc.tr) return; var sx = onSage(e.clientX / K + cam, (e.clientY - OY) / K); sc.hov = sx ? null : spotAt(e.clientX / K + cam, (e.clientY - OY) / K) || null; cv.title = sx ? (sc.name ? 'Пройтись по полкам' : 'Поговорить') : ''; if (sx) { cv.style.cursor = 'pointer'; return; } cv.style.cursor = sc.hov ? 'pointer' : 'default'; };
  function near() { var r = null, d = 34; (sc.spots || []).forEach(function (o) { if (o.book) return; var k = Math.abs(o.at - hero.x); if (k < d) { d = k; r = o; } }); return r; }
  function act() { var o = sc.hov || near(); if (!sc.tip) return; var tx = o ? o.tip : ''; if (tx !== sc.tipt) { sc.tipt = tx; sc.tip.hidden = !o; if (o) { sc.tip.innerHTML = '<b>E</b> ' + esc(o.tip); sc.tip.style.left = 'calc(' + Math.max(60, Math.min(sc.w - 60, o.at)) + 'px*var(--k))'; } } return o; }
  /* подсветка того, к чему подошёл: мягкое пятно света на полу и покачивающаяся стрелка сверху (вместо жёлтой рамки) */
  function frameBox(o, t, col) { if (o.book) { c.fillStyle = 'rgba(255,241,184,.55)'; c.fillRect(o.x0, o.y0, 5, o.y1 - o.y0); return; } var cl = col || '255,225,150', cx = (o.x0 + o.x1) / 2, hw = (o.x1 - o.x0) / 2 + 8, T = calm ? 0 : t, a = .55 + .2 * Math.sin(T / 400);
    c.save(); c.globalCompositeOperation = 'lighter'; var g = c.createRadialGradient(cx, FL + 4, 2, cx, FL + 4, hw); g.addColorStop(0, 'rgba(' + cl + ',' + (.28 * a).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + cl + ',0)'); c.fillStyle = g; c.save(); c.translate(cx, FL + 4); c.scale(1, .28); c.translate(-cx, -(FL + 4)); c.fillRect(cx - hw, FL + 4 - hw, hw * 2, hw * 2); c.restore(); c.restore();
    var ay = o.y0 - 9 + Math.sin(T / 300) * 2.5; c.fillStyle = 'rgba(' + cl + ',' + (.75 + .25 * a).toFixed(2) + ')'; c.beginPath(); c.moveTo(cx - 4, ay); c.lineTo(cx + 4, ay); c.lineTo(cx, ay + 4.5); c.closePath(); c.fill(); }
  function tipEl() { sc.tip = DD.createElement('div'); sc.tip.className = 'gtip'; sc.tip.hidden = true; layer.appendChild(sc.tip); }
  function offer(text, what, f) { sc.enter = f; sc.hx = hero.x; sc.off = 0; say(text, what ? '<button data-e><kbd>Enter</kbd> ' + what + '</button>' : ''); var b = $('[data-e]'); if (b) b.onclick = f; }
  /* деревянная доска с выбором: цифры нажимают пункты */
  function board(title, html) { var d = U.dlg(title, html); d.classList.add('wood'); d.addEventListener('keydown', function (e) { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; if (/^[1-9]$/.test(e.key)) { var b = d.querySelectorAll('[data-o]')[+e.key - 1]; if (b) { e.preventDefault(); b.click(); } } }); return d; }
  function opt(id, t, sub, dis) { return '<button class="opt" data-o="' + id + '"' + (dis ? ' disabled' : '') + '><b>' + t + '</b>' + (sub ? '<span>' + sub + '</span>' : '') + '</button>'; }
  function pick(d, f) { U.on('[data-o]', function (b) { var k = b.getAttribute('data-o'); snd.pick(); d.close(); f(k); }, d); }

  /* ---------- полки ---------- */
  F.shelves = function (s) {
    var tl = F.list(s, 'test'), ol = F.list(s, 'open');
    return C.S[s].topics.map(function (t) { var q = C.S[s].q.filter(function (x) { return x.t === t.n; }), o = C.S[s].open.filter(function (x) { return x.t === t.n; }), a = q.length ? q : o; return { n: t.n, t: t, qs: a, q: q, o: o, m: q.length ? 'test' : 'open', les: (q.length ? tl : ol).filter(function (x) { return x.qs.some(function (y) { return y.t === t.n; }); }), pct: F.pct(a), okn: F.okn(a), due: C.due(a).length }; }).filter(function (x) { return x.qs.length || x.t.secs; });
  };
  function notOk(q) { var k = st.c[q.id]; return !k || k.err || k.b < 2; }
  function start(s, qs, label, o) { if (!qs.length) return U.toast('Здесь уже всё пройдено'); R.start(Object.assign({ s: s, qs: qs, label: label, back: '#/f/' + s, prep: LES.prep(s) }, o || {})); }
  function inOrder(s, qs) { return LES.order(s, qs, 0); }

  G.shelf = function (s, i) {
    var sh = F.shelves(s), dO = F.dopOpen(s), bD = F.baseDone(s) || ((s === 'cpp' || s === 'arch') && dO); sh.forEach(function (z) { var b = z.q.filter(function (q) { return F.dopOk(s, q, dO, bD); }); if (b.length) z.q = b; }); var f = sh[i], k = Math.floor(i / 4), part = sh.slice(k * 4, k * 4 + 4), left = part.reduce(function (a, x) { return a.concat(x.q.filter(notOk)); }, []), nx = f.les.filter(function (x) { return !F.done(x); })[0] || f.les.slice().sort(function (a, b) { return F.pct(a.qs) - F.pct(b.qs); })[0], er = C.errs(f.qs).length, tasks = C.S[s].labs.filter(function (l) { return l.t === f.n; }).reduce(function (a, l) { return a.concat(l.tasks); }, []);
    var d = board('Тема ' + f.n + '. ' + f.t.t, F.meter(f.qs) + '<p class="mut">на полке ' + f.okn + ' из ' + f.qs.length + ', ' + f.pct + '%</p>' + '<div class="opts">' +
      (f.q.length ? opt('rnd', 'Репетитор по этой полке', 'сначала новые, потом ошибки и пыльные') : '') + (f.t.secs ? opt('lec', 'Лекция', 'читать как удобно') : '') + (er ? opt('er', 'Ошибки полки', er + ' шт.') : '') + (f.o.length ? opt('op', s === 'phil' ? 'Написать по теме' : 'Своими словами', F.pct(f.o) + '%') : '') + (tasks.length ? opt('lab', 'Лаба', tasks.filter(function (t) { return st.labs[t.id]; }).length + ' из ' + tasks.length) : '') + (f.t.page ? opt('pdf', 'Учебник', 'стр. ' + f.t.page) : '') + '</div>');
    U.on('[data-les]', function (b) { d.close(); F.go(s, f.m, +b.getAttribute('data-les')); }, d);
    pick(d, function (o) {
      if (o === 'les') F.go(s, f.m, nx.k); else if (o === 'sec') start(s, inOrder(s, left), 'Раздел ' + (k + 1)); else if (o === 'rnd') { var ids = {}; f.q.forEach(function (q) { ids[q.id] = 1; }); G.walk(s, F.luck(s, 15, function (q) { return ids[q.id]; }), 'Обход: тема ' + f.n, 0); } else if (o === 'lec') G.book(s, f.n, -1); else if (o === 'er') { var e = C.errs(f.qs); start(s, C.shuf(e), 'Ошибки темы ' + f.n, { open: !e[0].v }); }
      else if (o === 'op') start(s, C.pick(f.o, s === 'phil' ? 1 : 5), 'Своими словами', { open: 1 }); else if (o === 'lab') { var t = tasks.filter(function (t) { return !st.labs[t.id]; })[0] || tasks[0]; U.lab(s, t.id, function () { G.lib(s); }); } else window.open('files/io.pdf#page=' + f.t.page, '_blank', 'noopener');
    });
  };
  /* главный режим: случайные вопросы со всех тем, умный отбор */
  G.x = { board: board, opt: opt, pick: pick, snd: snd };
  G.sofa = function (s) { R.start({ s: s, qs: F.smart(s, 15), label: 'На диване', prep: function (S) { S.les = 1; S.sofa = 1; S.rnd = 1; } }); };
  G.rand = function (s) { var c = R.conf(s), S = c.sets.test; if (S && (S.rnd || S.walk) && !S.sofa && F.live(S) && C.day(S.t || Date.now()) === C.day()) { c.mode = 'test'; return R.go('#/s/' + s); } var a = F.all(s, 'test'), op = !a.length; R.start({ s: s, qs: op ? C.pick(C.shuf(C.S[s].open), 5) : F.smart(s, 15), open: op, label: 'Случайные', prep: function (S) { LES.prep(s)(S); S.rnd = 1; FUN.gild(S); if (!op) S.it.forEach(function (x, i) { if (i > 2 && !st.c[x.id] && !x.first && Math.random() < .1) x.tell = 1; }); } }); };
  /* пульт рандома */
  G.rnd = function (s) {
    var tag = function (q, t) { return U.src(q, s).some(function (x) { return x[0] === t; }); };
    st.rnd = st.rnd || {}; var sh = F.shelves(s).filter(function (f) { return f.q.length; }), m = st.rnd[s] = st.rnd[s] || { t: sh.map(function (f) { return f.n; }), n: 20, f: C.S[s].q.some(function (q) { return q.dop; }) ? 'base' : 'all' }, N = [10, 20, 50, 0], KF = [['all', 'все'], ['none', 'новые'], ['err', 'ошибки'], ['due', 'повтор'], ['weak', 'непройденные']].concat(C.S[s].q.some(function (q) { return q.dop; }) ? [['base', 'из базы']] : [], C.S[s].q.some(function (q) { return tag(q, 'dop'); }) ? [['dop', 'доп.']] : [], C.S[s].q.some(function (q) { return q.nt; }) ? [['nt', 'не точно']] : [], C.S[s].q.some(function (q) { return q.orig; }) ? [['orig', 'изменённые']] : []);
    var d = board('Пульт рандома', '<div class="rc"><div><div class="lv">' + sh.map(function (f) { return '<button data-t="' + f.n + '"><i></i><span>' + f.n + '. ' + esc(f.t.t) + '</span><b>' + f.pct + '%</b></button>'; }).join('') + '</div></div><div class="rs"><p>Темы</p><div class="pcs"><button class="chip" data-all="1">все</button><button class="chip" data-all="0">убрать все</button><button class="chip" data-all="2">слабые</button></div><p>Сколько</p><div class="pcs">' + N.map(function (n) { return '<button class="chip" data-n="' + n + '">' + (n || 'все') + '</button>'; }).join('') + '</div><p>Какие</p><div class="pcs">' + KF.map(function (x) { return '<button class="chip" data-f="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div><button class="btn p w contb" data-o="go"></button><button class="btn w contb" data-o="walk">Пусть репетитор бегает за книгами</button></div></div>');
    d.classList.add('wide');
    var pool = function () { return C.S[s].q.filter(function (q) { var k = st.c[q.id]; return m.t.indexOf(q.t) >= 0 && (m.f === 'none' ? !k : m.f === 'err' ? k && k.err : m.f === 'due' ? k && k.due <= Date.now() : m.f === 'weak' ? notOk(q) : m.f === 'base' ? q.base : m.f === 'dop' ? tag(q, 'dop') : m.f === 'nt' ? q.nt : m.f === 'orig' ? q.orig : true); }); };
    var upd = function () { var a = pool(); $$('[data-t]', d).forEach(function (b) { b.setAttribute('aria-pressed', m.t.indexOf(+b.getAttribute('data-t')) >= 0); }); $$('[data-n]', d).forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-n') === m.n); }); $$('[data-f]', d).forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-f') === m.f); }); var g = $('[data-o]', d); g.disabled = !a.length; $('[data-o="walk"]', d).disabled = !a.length; g.textContent = a.length ? 'Поехали: ' + U.qn(Math.min(m.n || a.length, a.length)) : 'Таких вопросов нет'; C.save(); };
    U.on('[data-t]', function (b) { var t = +b.getAttribute('data-t'), i = m.t.indexOf(t); if (i < 0) m.t.push(t); else m.t.splice(i, 1); snd.pick(); upd(); }, d); U.on('[data-n]', function (b) { m.n = +b.getAttribute('data-n'); upd(); }, d); U.on('[data-f]', function (b) { m.f = b.getAttribute('data-f'); upd(); }, d);
    U.on('[data-all]', function (b) { var v = b.getAttribute('data-all'); m.t = v === '1' ? sh.map(function (f) { return f.n; }) : v === '0' ? [] : sh.filter(function (f) { return f.pct < 60; }).map(function (f) { return f.n; }); upd(); }, d);
    pick(d, function (how) { if (how === 'walk') { var aw = C.shuf(pool()); return G.walk(s, F.blocks(s, aw, m.n || aw.length), 'Обход по выбору', 0); } var a = C.shuf(pool()), ts = m.t.slice().sort(function (x, y) { return x - y; }); start(s, F.blocks(s, a, m.n || a.length), 'Рандом: ' + (ts.length === sh.length ? 'все темы' : ts.length > 5 ? plural(ts.length, 'тема', 'темы', 'тем') : 'темы ' + ts.join(', ')), { rnd: 1 }); }); upd();
  };
  /* шкаф ошибок */
  G.errs = function (s) { var e = F.errs(s), t = e.filter(function (q) { return q.v; }); if (!e.length) return quiet('Красный шкаф пуст. Красота.'); var d = board('Шкаф ошибок', '<p>Книг: ' + e.length + '. Два верных ответа в разное время — книга пожелтеет и уйдёт отсюда. Ещё два — станет зелёной.</p><div class="opts">' + opt('fix', 'Исправлять', U.qn(Math.min(15, (t.length ? t : e).length))) + opt('all', 'Все подряд', U.qn((t.length ? t : e).length)) + opt('list', 'Посмотреть список', 'что выбрал и что верно') + '</div>'); pick(d, function (o) { if (o === 'list') return R.go('#/e/' + s); var a = C.shuf(t.length ? t : e); start(s, o === 'fix' ? a.slice(0, 15) : a, 'Полка ошибок', { open: !t.length }); }); };
  /* книги темы: похожие стоят рядом */
  function bookOrder(f) { var used = {}, o = []; f.qs.slice().sort(function (a, b) { return (a.dop ? 1 : 0) - (b.dop ? 1 : 0); }).forEach(function (q) { if (used[q.id]) return; used[q.id] = 1; o.push(q); if (q.pg != null) f.qs.forEach(function (z) { if (z.pg === q.pg && !used[z.id] && !!z.dop === !!q.dop) { used[z.id] = 1; o.push(z); } }); }); return o; }
  function bookSt(q) { var k = st.c[q.id]; return !k ? 0 : k.err ? 1 : k.b < 2 ? 2 : 3; }
  var BST = ['ещё не открывал', 'тут была ошибка', 'один раз верно', 'выучено'], was = {}, GREEN = ['#1D9E75', '#2fb183', '#178562', '#48b98a'], RED = ['#E24B4A', '#c93b3b', '#d65a4a'], AMB = ['#EF9F27', '#d98d1c', '#f0b04a'];
  function openBook(s, q) { MOOD.sfx.page(); var g = [q].concat(F.mates(s, q).filter(function (z) { return !!z.v === !!q.v; }).slice(0, 2)); start(s, g, g.length > 1 ? 'Книга и похожие' : 'Книга', { open: !q.v, prep: null, rnd: 0 }); }
  /* шкаф C++/архитектуры в два этажа: сверху база, перегородка «ДОП», снизу доп. Шкаф на DV пикселей выше, низ на месте. */
  var DV = 10;
  function rowR(k, r) { var R = A.libRowRect(k.x, k.w, r); if (k.dv && r < k.dRow) R.y -= DV; return R; }
  function caseTop(k) { return A.LIB.CASE_TOP - (k.dv ? DV : 0); }
  function caseBooks(k, PL, t, anim) {
    if (k.x > cam + W + 20 || k.x + k.w < cam - 20) return;
    for (var r = 0; r < 4; r++) { var R = rowR(k, r), by = R.y + R.h - 3; px(R.x, R.y, R.w, R.h - 3, PL.woodD); for (var gx = R.x + 3; gx < R.x + R.w; gx += 7) px(gx, R.y, 1, R.h - 3, 'rgba(255,255,255,.03)'); px(R.x, R.y, R.w, 4, 'rgba(0,0,0,.35)'); if (k.gold) px(R.x, R.y, R.w, R.h - 3, 'rgba(250,199,117,' + (.14 + .07 * Math.sin(t / 500 + r)).toFixed(3) + ')'); if (k.dv && r >= k.dRow && r < k.dRow + k.dRows) px(R.x, R.y, R.w, R.h - 3, 'rgba(133,183,235,.09)'); px(R.x - 1, by, R.w + 2, 3, PL.board); px(R.x - 1, by, R.w + 2, 1, PL.woodL); }
    for (var rr = 0; rr < 4; rr++) { var RR = rowR(k, rr), inRow = k.b.filter(function (b) { return b.r === rr; }), byy = RR.y + RR.h - 3;
      if (!inRow.length) { px(RR.x, RR.y, RR.w, RR.h - 3, PL.wood); var hw = Math.floor(RR.w / 2); [0, 1].forEach(function (z) { var dx = RR.x + z * hw; px(dx + 2, RR.y + 2, hw - 4, RR.h - 7, PL.woodD); px(dx + 4, RR.y + 4, hw - 8, RR.h - 11, PL.wood); px(dx + 4, RR.y + 4, hw - 8, 1, PL.woodL); }); px(RR.x + hw - 1, RR.y, 2, RR.h - 3, PL.woodD); px(RR.x + hw - 4, RR.y + RR.h / 2 - 3, 2, 3, '#c8922a'); px(RR.x + hw + 2, RR.y + RR.h / 2 - 3, 2, 3, '#c8922a'); }
      else { var lx = Math.max.apply(null, inRow.map(function (b) { return b.x; })) + 6; if (lx + 6 < RR.x + RR.w) { px(lx, byy - 11, 2, 11, '#9a8f86'); px(lx, byy - 2, 5, 2, '#9a8f86'); px(lx, byy - 11, 1, 11, '#c9c0b6'); } } }
    if (k.oRow >= 0) { var OR = rowR(k, k.oRow); px(OR.x, OR.y, OR.w, OR.h - 3, 'rgba(120,160,230,.10)'); px(OR.x, OR.y + 1, 3, 5, '#d9c9a0'); }
    k.b.forEach(function (b, i) {
      var s = b.s, h = b.h, y = b.y - h, x = b.x, col;
      if (!b.hide && st.notes[b.q.id]) { px(x + 1, y - 4, 3, 6, '#ffd84a'); px(x + 1, y - 4, 3, 1, '#fff3a8'); px(x + 3, y - 4, 1, 6, '#c9a227'); } /* своя заметка — жёлтый стикер-закладка торчит из книги */
      if (b.op && !b.hide) { px(x, y, 5, h, s ? '#efe3c4' : 'rgba(239,227,196,.42)'); px(x, y, 1, h, 'rgba(90,70,40,.45)'); px(x + 2, y + 3, 2, 1, 'rgba(60,90,160,.6)'); px(x + 2, y + 6, 2, 1, 'rgba(60,90,160,.6)'); if (s) px(x, y, 5, 4, (s === 3 ? GREEN : s === 1 ? RED : AMB)[0]); if (b.dust) px(x, y, 5, h, 'rgba(120,115,105,.4)'); return; }
      if (!s && !b.hide) { px(x, y, 5, 1, 'rgba(255,255,255,.10)'); px(x, y, 1, h, 'rgba(255,255,255,.06)'); px(x + 4, y, 1, h, 'rgba(255,255,255,.06)'); if (b.q.pg != null && b.near) px(x, b.y - 1, 5, 1, 'rgba(250,199,117,.25)'); return; }
      if (b.hide) { px(x, y, 5, h, 'rgba(0,0,0,.35)'); return; }
      if (b.fresh != null) { var z = (performance.now() - anim.t0 - 400 - b.fresh * 120) / 600; if (z < 0) return; if (z < 1) y -= 46 * Math.pow(1 - z, 2); else if (z < 2) px(x - 1, y - 2 - z * 3, 1, 1, '#FAC775'); }
      col = (s === 3 ? GREEN : s === 1 ? RED : AMB)[b.v % 3]; px(x, y, 5, h, col); px(x, y, 5, 1, 'rgba(255,255,255,.3)'); px(x + 4, y, 1, h, 'rgba(0,0,0,.3)'); if (b.v % 2) px(x, y + h - 7, 5, 1, 'rgba(0,0,0,.28)');
      if (b.near) px(x, y + 2, 5, 3, '#FAC775'); if (b.dust) { px(x, y, 5, h, 'rgba(120,115,105,.45)'); px(x, y, 5, 2, 'rgba(215,210,195,.8)'); }
    });
    if (k.dv) { var dy = rowR(k, k.dRow).y - DV, mx = Math.round(k.x + k.w / 2), tp = caseTop(k);
      px(k.x - 2, dy, k.w + 4, DV, PL.wood); px(k.x - 2, dy, k.w + 4, 1, PL.woodL); px(k.x - 2, dy + DV - 2, k.w + 4, 2, PL.woodD); px(k.x - 3, dy + 3, k.w + 6, 2, PL.woodD);
      px(mx - 15, dy + 1, 30, 8, '#c9a227'); px(mx - 14, dy + 2, 28, 6, '#efe3c4');
      c.save(); c.textAlign = 'center'; c.font = 'bold 6px system-ui,sans-serif'; c.fillStyle = '#5a3a10'; c.fillText('ДОП ▼', mx, dy + 7.4); c.restore(); px(mx - 15, tp + 5, 30, 7, '#c9a227'); px(mx - 14, tp + 6, 28, 5, '#f5e6b8'); c.save(); c.textAlign = 'center'; c.font = 'bold 5px system-ui,sans-serif'; c.fillStyle = '#5a3a10'; c.fillText('★ БАЗА', mx, tp + 10.2); c.restore(); }
    if (k.dRow >= 0) for (var dr = k.dRow; dr < k.dRow + k.dRows; dr++) {
      var DR = rowR(k, dr), inD = k.b.filter(function (b) { return b.r === dr; }), lkd = inD.filter(function (b) { return b.lk; });
      if (dr === k.dRow && !k.dv) px(DR.x - 1, DR.y - 1, DR.w + 2, 2, '#c9a227');
      lkd.forEach(function (b) { px(b.x, b.y - b.h, 5, b.h, 'rgba(10,8,12,.55)'); });
      if (lkd.length * 2 > inD.length) { var cy = DR.y + Math.round(DR.h / 2), cx = DR.x + Math.round(DR.w / 2);
        for (var gx = DR.x; gx < DR.x + DR.w - 3; gx += 6) { px(gx, cy - 1, 5, 3, '#8d8d94'); px(gx + 1, cy, 3, 1, '#2a2a30'); px(gx, cy - 1, 5, 1, '#c4c4cc'); }
        px(cx - 3, cy - 8, 6, 2, '#b9b9c2'); px(cx - 3, cy - 8, 2, 5, '#b9b9c2'); px(cx + 1, cy - 8, 2, 5, '#b9b9c2'); px(cx - 5, cy - 3, 10, 8, '#d9a420'); px(cx - 5, cy - 3, 10, 1, '#f5d37a'); px(cx - 1, cy, 2, 3, '#4a3000'); }
      else lkd.forEach(function (b) { var ly = b.y - Math.round(b.h / 2); px(b.x, ly - 1, 5, 4, '#d9a420'); px(b.x + 2, ly, 1, 2, '#4a3000'); });
    }
    if (k.gold) { c.save(); c.globalCompositeOperation = 'lighter'; var g = c.createRadialGradient(k.x + k.w / 2, 56, 4, k.x + k.w / 2, 56, 80); g.addColorStop(0, 'rgba(255,205,110,.30)'); g.addColorStop(1, 'rgba(255,190,90,0)'); c.fillStyle = g; c.fillRect(k.x - 40, 0, k.w + 80, 140); c.restore(); px(k.x + k.w / 2 - 3, 46, 6, 6, '#FAC775'); px(k.x + k.w / 2 - 1, 43, 2, 3, '#fff1b8'); }
  }

  /* ---------- обход: репетитор бегает к полкам, приносит книгу, потом ставит её на место нужным цветом ---------- */
  var COL = ['#8a8a8a', '#E24B4A', '#EF9F27', '#1D9E75'];
  G.walk = function (s, qs, label, rnd, nr) { qs = qs || F.smart(s, 15); if (!qs.length) return U.toast('Здесь уже всё пройдено'); R.start({ s: s, qs: qs, label: label || 'Обход', prep: function (S) { LES.prep(s)(S); S.walk = 1; S.op = -1; if (rnd !== 0) S.rnd = 1; if (nr) S.nr = 1; } }); };
  function onSage(x, y) { return !sc.klass && Math.abs(x - sage.x) < 17 && y > 190 && y < FOOT + 6; }
  function startWalk(s) { snd.pick(); sc.offer = null; var S0 = R.conf(s).sets.test; if (S0 && S0.walk && F.live(S0) && C.day(S0.t || Date.now()) === C.day()) return G.rand(s); G.walk(s); }
  function needTrip(S) { var x = S.it[S.i]; if (!S.walk || S.exam) return false; if (!x) return !!S.held; return S.op !== S.i && x.a == null && !x.told; }
  function putLine(x, z, z0, id) {
    if (!x || (x.a == null && !x.told && x.g == null)) return 'Не ответил. Ставлю на место.'; if (x.told) return z === 3 ? 'Разобрали вместе. Ставлю на место.' : 'Разобрали вместе. Ставлю жёлтой.';
    if (x.a) return z0 === 1 ? 'Опять ошибка. Останется красной, вернёмся к ней попозже.' : 'Тут ошибка. Ставлю красной, попадётся как-нибудь позже.';
    if (z === 3) return z0 === 2 ? 'Снова верно. Жёлтая стала зелёной.' : 'Верно. Ставлю зелёной.'; if (z === 2) return z0 === 1 ? 'Второй раз верно. Красная стала жёлтой.' : z0 === 2 && st.c[id] && st.c[id].ex ? 'Верно. Ещё раз так же, и станет зелёной.' : 'Верно, но пока неуверенно. Ставлю жёлтой.';
    return 'Верно! Раньше тут была ошибка. Ещё раз верно, и пожелтеет.';
  }
  function trip(s) {
    st.trips = st.trips || {}; st.trips[s] = (st.trips[s] || 0) + 1; C.save();
    var S = R.conf(s).sets[R.conf(s).mode], x = S.it[S.i], q = x && C.S[s].by[x.id], h = S.held; G.lib(s); sc.esc = function () { R.go('#/f/' + s); }; var bk = {}; sc.cs.forEach(function (k) { k.b.forEach(function (b) { bk[b.q.id] = [b, k]; b.fresh = null; }); });
    var T = { s: s, S: S, put: h && bk[h.id] ? bk[h.id][0] : null, b: q && bk[q.id] ? bk[q.id][0] : null, k: q && bk[q.id] ? bk[q.id][1] : null, t0: 0 }; T.line = h ? putLine(S.it.filter(function (y) { return y.id === h.id && (y.a != null || y.told || y.g != null); }).pop(), T.put ? T.put.s : 0, h.z || 0, h.id) : '';
    if (q && !T.b) { var kf = sc.cs.filter(function (k) { return k.f.n === q.t; })[0]; if (kf && kf.b.length) { T.b = kf.b[Math.floor(kf.b.length / 2)]; T.k = kf; T.fake = 1; } }
    T.old = h && h.z ? h.z : 0; T.x = h ? S.it.filter(function (y) { return y.id === h.id && (y.a != null || y.told || y.g != null); }).pop() : null; T.same = !!(q && T.put && q.pg != null && T.put.q.pg === q.pg && T.put.q !== q); if (T.put) { sage.x = T.put.x; hero.x = Math.max(20, T.put.x - 40); T.put.hide = 1; } T.ph = T.put ? 'put' : 'go'; sc.tr = T; S.held = null; $('.sign span').textContent = 'обход · ' + Math.min(S.i + 1, S.it.length) + ' из ' + S.it.length; sc.enter = function () { tripEnd(); }; ui.insertAdjacentHTML('beforeend', '<button class="snd tw"></button>'); var tw = $('.tw'), N = { 0.7: 'медленно', 1: 'спокойно', 1.6: 'быстро' }, nm = function () { tw.textContent = 'Темп: ' + N[st.set.tw || 1]; }; nm(); tw.onclick = function () { var v = st.set.tw || 1; st.set.tw = v === 1 ? 1.6 : v === 1.6 ? .7 : 1; C.save(); nm(); this.blur(); };
    if (!T.put && !T.b) tripEnd();
  }
  /* клик во время обхода — быстрее: ×2, ×4, ×8 (анимация остаётся видна) */
  function tripFast() { var T = sc && sc.tr; if (!T) return; T.spT = Math.min(8, (T.spT || 1) * 2); var b = $('.tw'); if (b) b.textContent = 'Скорость ×' + T.spT; }
  function tripEnd() { var T = sc && sc.tr; if (!T) return; sc.tr = null; var S = T.S, x = S.it[S.i]; S.op = S.i; S.held = x ? { id: x.id, z: C.S[T.s].by[x.id] ? bookSt(C.S[T.s].by[x.id]) : 0 } : null; C.save(); hush(); DD.body.classList.add('bkin'); setTimeout(function () { DD.body.classList.remove('bkin'); }, 900); G.lesson(T.s); }
  function ease(k) { k = Math.max(0, Math.min(1, k)); return k * k * k * (k * (6 * k - 15) + 10); }
  /* z = 0 в руках, 1 на полке; сначала книга выдвигается из ряда, потом плавно летит по дуге */
  function flyBook(b, z, col, t) {
    var e = ease(z), hx = hero.x + 6, hy = FOOT - 62, x = hx + (b.x - hx) * e, y = hy + (b.y - b.h - hy) * e - Math.sin(e * Math.PI) * 14;
    var m = 1 + .35 * (1 - e), w = 5 * m, h = b.h * m; c.fillStyle = 'rgba(255,241,184,.16)'; c.fillRect(x - 5, y - 5, w + 10, h + 10); c.fillStyle = 'rgba(255,241,184,.75)'; c.fillRect(x - 1, y - 1, w + 2, h + 2); c.fillStyle = col; c.fillRect(x, y, w, h); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x, y, w, 1); if (b.near) { c.fillStyle = '#FAC775'; c.fillRect(x, y + 2, w, 3); }
    return [x, y];
  }
  function glow(b, t, col) { var a = .45 + .4 * Math.sin(t / 260); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = 1.5; c.strokeRect(b.x - 2, b.y - b.h - 2, 9, b.h + 4); c.globalAlpha = 1; var y = b.y - b.h - 12 + Math.sin(t / 260) * 2; px(b.x + 1, y, 3, 4, col); px(b.x, y + 4, 5, 1, col); }
  function tripTick(t, dt) {
    var T = sc.tr; if (!T.t0) { T.t0 = t; if (T.ph !== 'put') tripSay(T); } var run = false, col = T.b && T.b.s ? COL[T.b.s] : '#a08c6c', to, v, k;
    if (T.e == null) T.e = 0; T.sp = (T.sp || 1) + ((T.spT || 1) - (T.sp || 1)) * Math.min(1, dt * .0025); var SPD = T.sp; T.e += Math.min(dt, 100) * (st.set.tw || 1) * SPD; var e = T.e, next = function (ph) { T.ph = ph; T.e = 0; }; if (typing()) T.q = t;
    if (T.ph === 'put') {
      var b = T.put, o0 = T.old ? COL[T.old] : '#a08c6c', nc = COL[b.s];
      if (!T.say1) { T.say1 = 1; say(esc(T.line)); }
      T.o = { fl: b.x < sage.x - 2 }; if (e >= 500) T.o.reach = Math.max(0, Math.min(1, (e - 500) / 300, (2500 - e) / 400));
      /* книга летит на полку и по пути меняет цвет: старый → вспышка → новый */
      if (e >= 500 && e < 2100) { var zf = (e - 500) / 1600, pp = flyBook(b, zf, zf < .5 ? o0 : nc, t); if (zf >= .5 && !T.flash) { T.flash = 1; snd.book(); if (pp) spark(pp[0] + 3, pp[1] + 8, 14, nc); } if (pp && zf > .42 && zf < .62) { c.fillStyle = 'rgba(255,255,255,' + (.7 * (1 - Math.abs(zf - .52) / .1)).toFixed(2) + ')'; c.fillRect(pp[0] - 3, pp[1] - 3, 13, b.h * 1.2 + 6); } }
      else if (e >= 2100) { if (b.hide) { b.hide = 0; spark(b.x + 2, b.y - b.h / 2, 8, nc); } glow(b, t, nc); }
      if (e > 3000 && (t - (T.q || 0)) * SPD > 900) { if (!T.b) return tripEnd(); next('go'); tripSay(T); }
    } else if (T.ph === 'go') {
      if (T.x0 == null) { T.x0 = sage.x; T.d = Math.max(900, Math.abs(T.b.x - 6 - sage.x) * 9); if (T.d > 5200) T.d = 5200; }
      k = (e - 700) / T.d; T.o = k > 0 && k < 1 ? { walk: 1, fl: T.b.x - 6 < T.x0 } : { fl: false }; sage.x = T.x0 + (T.b.x - 6 - T.x0) * (k <= 0 ? 0 : k >= 1 ? 1 : .5 - Math.cos(k * Math.PI) / 2); run = k > 0 && k < 1; if (run && t - lastStep > 260) { lastStep = t; snd.step(); } glow(T.b, t, T.b.s ? COL[T.b.s] : '#FAC775');
      if (k >= 1 && (t - (T.q || 0)) * SPD > 500) next('look');
    } else if (T.ph === 'look') { glow(T.b, t, T.b.s ? COL[T.b.s] : '#FAC775'); T.o = { reach: Math.min(1, e / 700), fl: false }; if (e > 1100) { snd.book(); T.b.hide = 1; next('take'); } }
    else { var zt = 1 - (e - 350) / 2000; if (zt > 0) { flyBook(T.b, zt, col, t); T.o = { reach: Math.min(1, .4 + zt), fl: false }; } else { T.o = { fl: hero.x < sage.x }; var gz = ease((e - 2350) / 800), sx = hero.x + 6, sy = FOOT - 62, gx = sx + (hero.x - sx) * gz, gy = sy + (FOOT - 70 - sy) * gz - Math.sin(gz * Math.PI) * 22, gm = 1 + gz * 1.6, gw = 9 * gm, gh = 7 * gm; c.fillStyle = 'rgba(255,241,184,' + (.25 * gz).toFixed(2) + ')'; c.fillRect(gx - gw, gy - gh, gw * 2, gh * 2); if (gz < .6) { c.fillStyle = col; c.fillRect(gx - gw / 2, gy - gh / 2, gw, gh); c.fillStyle = '#efe6d8'; c.fillRect(gx - gw / 2, gy - gh / 2, 2, gh); } else { var op = (gz - .6) / .4; c.fillStyle = '#efe6d8'; c.fillRect(gx - gw / 2 - gw / 2 * op, gy - gh / 2, gw / 2 + gw / 2 * op, gh); c.fillRect(gx, gy - gh / 2, gw / 2 + gw / 2 * op, gh); c.fillStyle = col; c.fillRect(gx - 1, gy - gh / 2, 2, gh); if (!T.sp) { T.sp = 1; spark(gx, gy, 16, '#fff1b8'); } } if (e > 3300) { T.fd = (T.fd || 0) + Math.min(dt, 100) * SPD; if (T.fd > 380) return tripEnd(); } } }
    to = Math.max(20, Math.min(sc.w - 20, sage.x - 40)); v = to - hero.x; var mx = dt * .7 * SPD, st1 = Math.max(-mx, Math.min(mx, v * Math.min(1, dt * .009 * SPD))); hero.x += st1; hero.mv = Math.abs(v) > 4; hero.dir = hero.mv && v < 0 ? -1 : 1;
    wiz(t, sage.x, 1.8, typing(), T.o); body(t); speak(sage.x, 190); if (T.fd) dim(.8 * Math.min(1, T.fd / 420));
  }
  function tripSay(T) { var b = T.b, z = b.s; if (T.fake) return say(esc((T.put ? 'Теперь тема ' : 'Иду к теме ') + T.k.f.n + '. ') + 'Тут открытый вопрос: ответь своими словами.'); if (!b.q.v) return say(esc((T.put ? 'Теперь тема ' : 'Иду к теме ') + T.k.f.n + '. ') + 'Светлая тетрадь: открытый вопрос, ответь своими словами.'); say(T.same ? 'А вот похожая. Стоит рядом, не перепутай.' : esc((T.put ? 'Теперь тема ' : 'Иду к теме ') + T.k.f.n + '. ') + (z === 1 ? 'Красная, тут ты ошибался.' : z === 2 ? 'Жёлтая, закрепим.' : z === 3 ? (b.dust ? 'Зелёная, но запылилась. Проверим.' : 'Зелёная, проверим память.') : 'Эту ты ещё не открывал.')); }

  /* ---------- зал предмета ---------- */
  G.lib = function (s) {
    G._boot = 1; MOOD.scene('lib'); st.room.cur = s; st.room.sc = 'f/' + s;   /* запоминаем библиотеку: новый вход на сайт — сюда же, а не к двери */ var sh = F.shelves(s), cs = [], l2 = [], labs = C.S[s].labs.length > 0, hasSide = labs || s === 'phil', xl = 100, xA = hasSide ? 176 : 104, x0 = xA + 82, er = F.errs(s), a = F.all(s, 'test'), P = F.pct(a), anim = { t0: performance.now() }, nf = 0;
    var DS = s === 'cpp' || s === 'arch', dOpen = F.dopOpen(s), bDone = F.baseDone(s) || (DS && dOpen), dOk = function (q) { return F.dopOk(s, q, dOpen, bDone); };
    sh.forEach(function (f, i) { var LT = bookOrder({ qs: DS ? f.q.filter(function (q) { return !q.dop; }) : f.q }), LD = DS ? bookOrder({ qs: f.q.filter(function (q) { return q.dop; }) }) : [], LO = bookOrder({ qs: s === 'arch' ? f.o : [] }), per = 9; while (Math.ceil(LT.length / per) + Math.ceil(LD.length / per) + Math.ceil(LO.length / per) > 4) per++; var rT = Math.ceil(LT.length / per), rD = Math.ceil(LD.length / per), L = LT.concat(LD, LO), k = { x: x0, w: per * 6 + 11, f: f, i: i, gold: L.length && f.pct === 100, b: [], oRow: LO.length ? rT + rD : -1, dRow: LD.length ? rT : -1, dRows: rD, dv: DS && rT > 0 && rD > 0 }; L.forEach(function (q, j) { var op = j >= LT.length + LD.length, dp = !op && j >= LT.length, jj = op ? j - LT.length - LD.length : dp ? j - LT.length : j, ro = op ? rT + rD + Math.floor(jj / per) : dp ? rT + Math.floor(jj / per) : Math.floor(jj / per), R = rowR(k, ro), v = (parseInt(q.id.replace(/\D/g, ''), 10) || 0), z = bookSt(q), b = { q: q, op: op, dp: dp, lk: dp && !dOk(q), s: z, x: R.x + 2 + (jj % per) * 6, y: R.y + R.h - 3, r: ro, v: v, h: op ? 16 + (v * 5) % 5 : 19 + (v * 7) % 10, near: q.pg != null && ((L[j - 1] && L[j - 1].pg === q.pg) || (L[j + 1] && L[j + 1].pg === q.pg)), dust: z === 3 && st.c[q.id].due <= Date.now() }; if (was[q.id] != null && was[q.id] !== 3 && z === 3) b.fresh = nf++; was[q.id] = z; k.b.push(b); }); cs.push(k); x0 += k.w + 14; });
    var errC = { x: x0 + 6, w: 63, fill: Math.min(36, er.length) }, xa = errC.x + 63 + 74, xe = xa + 116, xr = xe + 98, w = Math.max(xr + 52, 640);
    scene({ w: w, walk: 1, spots: [], row: 0, esc: function () { R.go('#/hall'); } }); sc.name = s; sc.libS = s; sc.cs = cs; hud('холл', C.name[s], 'выучено ' + P + '%' + (norm(s) ? ' · сегодня ' + (norm(s).left ? norm(s).d + ' из ' + norm(s).n : '✓ готово') : '') + ' · прогноз ' + FUN.fore(s) + '%' + (F.leftText(s) ? ' · экзамен ' + F.when(s) : ''), s); tipEl();
    hero.x = Math.max(20, Math.min(w - 20, (st.room.hx || {})[s] || 60)); if (G._in === s) { G._in = null; hero.x = 24; hero.dir = 1; }  var lc = cs[cs.length - 1]; sc.lo = cs.length ? cs[0].x + 12 : x0; sc.hi = cs.length ? lc.x + lc.w - 12 : x0; sc.post = sc.lo + 20; sc.fol = Math.abs(hero.x - sc.post) > 170; sage.x = Math.max(sc.lo, Math.min(sc.hi, sc.fol ? hero.x + 30 : sc.post)); var add = function (o) { sc.spots.push(o); }; calInit(s); add({ x0: 68, x1: 89, y0: 40, y1: 74, at: 78, tip: 'Календарь: дней до экзамена', f: function () { G.cal(); } }), toHall = function () { R.go('#/hall'); };
    add({ x0: 10, x1: 66, y0: 130, y1: FL, at: 40, exit: 1, tip: 'В холл', f: function () { walk(36, function () { exitLib(s); }); } }); add({ x0: errC.x, x1: errC.x + 63, y0: 56, y1: FL, at: errC.x + 27, tip: 'Шкаф ошибок: ' + er.length, f: function () { G.errs(s); } });
    cs.forEach(function (k) {
      k.b.forEach(function (b) { add({ book: 1, x0: b.x, x1: b.x + 5, y0: b.y - b.h, y1: b.y, at: Math.round(b.x + 2), tip: (b.lk ? '🔒 Доп (откроется ' + (b.q.late && s !== 'cpp' ? 'после всей базы' : 'при 20% базы') + '): ' : b.dp ? 'Доп: ' : b.op ? '✎ Открытый вопрос: ' : DS ? '★ База: ' : '') + stemT(b.q).slice(0, 100) + ' · ' + BST[b.s] + (b.near ? ' · рядом похожий' : b.dust ? ' · пора повторить' : '') + (st.notes[b.q.id] ? ' · 📝 есть заметка' : ''), f: function () { if (b.lk) { MOOD.sfx.page(); var a = F.all(s, 'test'); U.toast(b.q.late && s !== 'cpp' ? '🔒 Этот вопрос «не точно / изменён» — откроется, когда пройдёшь всю базу.' : '🔒 Доп-полка заперта. Откроется, когда выучишь 20% базы (сейчас ' + Math.round(F.okn(a) / a.length * 100) + '%).'); return; } openBook(s, b.q); } }); });
      var o = { x0: k.x, x1: k.x + k.w, y0: 54, y1: FL, at: Math.round(k.x + k.w / 2), tip: k.f.n + '. ' + k.f.t.t + (k.dv ? ': сверху ★ база, под перегородкой — доп · ' : ': ') + k.f.okn + ' из ' + k.f.qs.length, f: function () { G.shelf(s, k.i); } }; add(o); label(k.x + k.w / 2, 36, (k.w > 130 ? esc(k.f.t.t.split('.')[0].slice(0, 26)) : 'Тема ' + k.f.n) + '<span>' + (k.gold ? '★ ' : '') + (DS && k.dRow >= 0 ? k.b.filter(function (b) { return !b.dp; }).length + ' база · ' + k.b.filter(function (b) { return b.dp; }).length + ' доп' : plural(k.b.length, 'книга', 'книги', 'книг')) + ' · ✓ ' + k.f.okn + '</span>', function () { goSpot(o); }); });
    label(errC.x + 27, 36, 'Ошибки<span>' + er.length + '</span>', function () { goSpot(sc.spots[1]); }, 'red');
    var arena = function () { if (!window.ARENA || sc.arE || sc.arX) return; sc.arE = performance.now(); sc.walk = 0; held = {}; hero.to = null; if (window.MOOD) MOOD.sfx.coin(); }; add({ x0: xa - 26, x1: xa + 26, y0: 100, y1: FL, at: xa, tip: 'Автомат: монстры задают вопросы', f: arena }); label(xa, 70, 'Автомат<span>' + (((st.arena || {})[s] || {}).best ? 'рекорд: этаж ' + st.arena[s].best : 'монстры с вопросами') + '</span>', function () { walk(xa, arena); }, 'red');
    var side = labs ? ['Лабы', function () { R.go('#/labs/' + s); }] : s === 'phil' ? ['Кто это?', function () { R.go('#/x/who'); }] : null; if (side) { add({ x0: xl - 28, x1: xl + 28, y0: 150, y1: FL, at: xl, tip: side[0], f: side[1] }); l2.push([label(xl, 122, side[0], function () { walk(xl, side[1]); }), xl]); }
    if (s === 'cpp' && window.LUPA) { var xw = Math.round((xl + xA) / 2) + 2, wbook = function () { LUPA.book(); }; add({ x0: xw - 12, x1: xw + 12, y0: 150, y1: FL, at: xw, tip: 'Мои слова: какие английские слова ты переводил, тренировка и настройка перевода', f: wbook }); l2.push([label(xw, 142, '📒 Мои слова<span>' + Object.keys(st.lw || {}).length + '</span>', function () { walk(xw, wbook); }), xw]); }
    add({ x0: xA - 20, x1: xA + 20, y0: 150, y1: FL, at: xA, tip: 'Алтарь: силлабус, темы, лабы, вопросы', f: function () { G.alt(s); } }); l2.push([label(xA, 186, 'Силлабус<span>по УМКД</span>', function () { walk(xA, function () { G.alt(s); }); }), xA]);
    var tg = label(xA, 72, esc(C.name[s]) + '<span>огонёк · ' + G.stage(lvl(s)) + '</span>', function () { walk(xA, function () { G.alt(s); }); }, 'sptag'); tg.style.setProperty('--sc', 'rgb(' + (LC[s] || '255,220,150') + ')');
    var tc = DD.createElement('div'); tc.className = 'tutc'; tc.innerHTML = '<button data-go' + ((st.trips || {})[s] ? '' : ' class="pulse"') + '><b>▶ Начать</b><span>' + esc(tdesc(s)) + '</span></button><button data-gear title="Какие темы и вопросы" aria-label="Настроить темы">⚙</button>'; layer.appendChild(tc); $('[data-go]', tc).onclick = function () { G.tut(s); }; $('[data-gear]', tc).onclick = function () { G.tutSet(s); }; sc.tc = tc;
    var ex = (st.exres || {})[s], lock = !(st.exres || {})[s] && ((st.trips || {})[s] || 0) < 2, exam = function () { if (lock) { return say('Экзамен пока закрыт. Пробегись со мной ещё ' + (2 - ((st.trips || {})[s] || 0)) + ' раз — нажми «Начать». С репетитором учиться легче.'); } if (sc.exE) return; sc.exE = performance.now(); sc.walk = 0; held = {}; hero.to = null; snd.door(); }; add({ x0: xe - 40, x1: xe + 40, y0: 120, y1: FL, at: xe, tip: 'Пробный экзамен', f: exam }); label(xe, 98, 'Экзамен<span>' + (lock ? '🔒 после 2 обходов' : ex ? 'лучший ' + ex + '%' : 'на время') + '</span>', function () { walk(xe, exam); });
    if (window.AITXT) { var aix = function () { AITXT.open(s); }; add({ x0: xr - 26, x1: xr + 26, y0: 120, y1: FL, at: xr, tip: 'Итоги для ИИ: txt-файл для Claude', f: aix }); l2.push([label(xr, 120, '🤖 Итоги для ИИ<span>txt-файл</span>', function () { walk(xr, aix); }), xr]); }
    sc.draw = function (t, dt) {
      l2.forEach(function (z) { z[0].classList.toggle('far', Math.abs(hero.x - z[1]) > 120); }); var L = A.LP, PL = walls(s, w); sc.dop = (sc.dop || 0) + (((sc.ex || sc.inA || hero.x < 96) ? 1 : 0) - (sc.dop || 0)) * Math.min(1, dt * .006); calendar(76, 44, s, t); libExit(40, sc.dop, TP(s), t, s); L.caseFrame(c, PL, errC.x, errC.w, true); for (var r = 0; r < 4; r++) L.books(c, PL, t, errC.x, errC.w, r, { fill: Math.max(0, Math.min(9, errC.fill - r * 9)) }, 900 + r, true, null);
      cs.forEach(function (k) { if (k.x < cam + W + 20 && k.x + k.w > cam - 20) L.caseFrame(c, PL, k.x, k.w, false, caseTop(k)); caseBooks(k, PL, t, anim); });
      arcade(xa, t, PL, Math.abs(hero.x - xa) < 40 || !!sc.arE);
      altar(xA, t, PL);
      if (s === 'cpp' && window.LUPA) { /* полочка «Мои слова»: две полки с корешками и раскрытый словарь сверху */ var wx = Math.round((xl + xA) / 2) + 2, BC = ['#c84040', '#2f6db0', '#e0a63a', '#3f8f5f', '#8a4fb0']; px(wx - 11, FL - 44, 22, 44, PL.woodD); px(wx - 9, FL - 42, 18, 40, '#2a1a10'); px(wx - 11, FL - 22, 22, 3, PL.woodL); px(wx - 12, FL - 45, 24, 3, PL.woodL); for (var wb = 0; wb < 5; wb++) { px(wx - 8 + wb * 3, FL - 38 + (wb % 2) * 2, 2, 16 - (wb % 2) * 2, BC[wb]); px(wx - 8 + wb * 3, FL - 17 + (wb % 3), 2, 15 - (wb % 3), BC[(wb + 2) % 5]); } px(wx - 9, FL - 50, 8, 5, '#f4ecd8'); px(wx + 1, FL - 50, 8, 5, '#efe4c8'); px(wx - 1, FL - 51, 2, 6, '#8a5a2a'); px(wx - 7, FL - 48, 5, 1, '#9a8a70'); px(wx + 3, FL - 48, 5, 1, '#9a8a70'); }
      if (side) { px(xl - 28, FL - 26, 56, 5, PL.woodL); px(xl - 24, FL - 21, 5, 21, PL.woodD); px(xl + 19, FL - 21, 5, 21, PL.woodD); if (labs) { px(xl - 16, FL - 52, 32, 24, '#2a2d38'); px(xl - 13, FL - 49, 26, 17, '#123c34'); for (var l = 0; l < 4; l++) px(xl - 11, FL - 47 + l * 4, 8 + (l * 7 + Math.floor(t / 500)) % 14, 1, '#5DCAA5'); } else { px(xl - 12, FL - 30, 24, 4, '#efe6d8'); px(xl + 6, FL - 44, 2, 16, '#d8d2e8'); } }
      sc.eop = (sc.eop || 0) + (((sc.exE || Math.abs(hero.x - xe) < 46) && !lock ? 1 : 0) - (sc.eop || 0)) * Math.min(1, dt * .006); examDoor(xe, lock ? 0 : sc.eop, PL, t); if (window.AITXT) aiDesk(xr, t, PL); if (lock) { px(xe - 6, FL - 44, 12, 10, '#c8922a'); px(xe - 4, FL - 50, 8, 2, '#c8922a'); px(xe - 4, FL - 50, 2, 6, '#c8922a'); px(xe + 2, FL - 50, 2, 6, '#c8922a'); px(xe - 1, FL - 41, 2, 4, '#3a2412'); }
      if (sc.exE) { var ee = performance.now() - sc.exE; hero.x += (xe - hero.x) * Math.min(1, dt * .008); hero.mv = ee < 600 && Math.abs(hero.x - xe) > 1.5; hero.dir = 1; hero.dz = Math.max(0, Math.min(1, (ee - 500) / 550)); if (ee > 1150 && !sc.exGo) { sc.exGo = 1; R.sync(s); location.href = 'platonus.html?s=' + s + '&from=lib'; setTimeout(function () { hero.dz = 0; sc.exE = 0; sc.exGo = 0; sc.walk = 1; }, 60); } }
      if (sc.arE) { var ae = performance.now() - sc.arE; hero.x += (xa - hero.x) * Math.min(1, dt * .01); hero.mv = ae < 450 && Math.abs(hero.x - xa) > 1.5; hero.dir = 1; hero.pz = Math.max(0, Math.min(1, (ae - 450) / 700)); if (ae > 450 && !calm && Math.random() < .6) spark(hero.x + (Math.random() - .5) * 30, FOOT - 20 - Math.random() * 40, 1, 'rgb(' + (LC[s] || '255,220,150') + ')');
        if (ae > 1200 && !sc.arGo) { sc.arGo = 1; ARENA.open(s, { me: G.drawMe, onClose: function () { if (sc && sc.name === s) { sc.arE = 0; sc.arGo = 0; sc.arX = performance.now(); } } }); } }
      if (sc.arX) { var ax = performance.now() - sc.arX; hero.pz = Math.max(0, 1 - ax / 650); if (ax < 60) spark(xa, FL - 58, 24, '#fff1b8'); if (ax > 650) { hero.pz = 0; sc.arX = 0; sc.walk = 1; } }
      libVibe(t, w, s); dim(.34 * (1 - P / 100)); 
      if (sc.tr) { tc.hidden = true; themeTint(); themeFx(t); spiritAt(t, s, xA, FL - 70); return tripTick(t, dt); }
      var o = act(); if (o) frameBox(o, t); if (!sc.fol && Math.abs(hero.x - sc.post) > 170) sc.fol = 1; var ox = sage.x; sage.x += (Math.max(sc.lo, Math.min(sc.hi, sc.fol ? hero.x + (hero.dir > 0 ? -34 : 34) : sc.post)) - sage.x) * Math.min(1, dt * .004); themeTint(); themeFx(t); spiritAt(t, s, xA, FL - 70); wiz(t, Math.max(12, Math.min(w - 12, sage.x)), 1.8, typing(), life(t, sage.x - ox, dt)); body(t); doorFx(t, dt, s); guide(t); tc.hidden = false; tc.style.left = 'calc(' + Math.round(Math.max(60, cam + 64, Math.min(w - 60, cam + W - 64, sage.x))) + 'px*var(--k))'; tc.style.top = 'calc(' + (FOOT - 58) + 'px*var(--k))'; (st.room.hx = st.room.hx || {})[s] = Math.round(hero.x);
    };
    var todo = C.plan().b.filter(function (b) { return b.s === s && !b.opt; }), td = todo.filter(F.bdone).length;
    sc.enter = function () { var o = near(); if (o && o.exit && Math.abs(hero.x - o.at) > 14) o = null; if (o && Math.abs(hero.x - sage.x) > 22) return goSpot(o); if (sc.offer) return take(); if (Math.abs(hero.x - sage.x) > 60) return walk(sage.x + (hero.x < sage.x ? -24 : 24), function () { startWalk(s); }); startWalk(s); }; st.room.sc = 'f/' + s; if (hero.x === 24) { sc.inA = performance.now(); sc.walk = 0; setTimeout(function () { if (sc && sc.name === s) walk(64); }, 250); }
    C.save();
  };
  /* стойка «Итоги для ИИ»: деревянная конторка, стопка листов, светящийся экранчик и свиток с цветными строками (красные/жёлтые/пыльные) */
  function aiDesk(x, t, PL) {
    var a = .22 + .12 * Math.sin(t / 700); c.save(); c.globalCompositeOperation = 'lighter'; var g = c.createRadialGradient(x + 10, FL - 46, 2, x + 10, FL - 46, 30); g.addColorStop(0, 'rgba(140,190,255,' + a.toFixed(3) + ')'); g.addColorStop(1, 'rgba(120,170,255,0)'); c.fillStyle = g; c.fillRect(x - 30, FL - 80, 80, 70); c.restore();
    px(x - 22, FL - 30, 44, 30, PL.woodD); px(x - 25, FL - 34, 50, 4, PL.woodL); px(x - 19, FL - 26, 38, 22, '#2a1a10');
    var sl = 14 + Math.round(2 * Math.sin(t / 900)); px(x - 7, FL - 29, 14, sl, '#efe4c8'); px(x - 7, FL - 29 + sl, 14, 2, '#cdbf9e'); var CL = ['#E24B4A', '#EF9F27', '#9a958a', '#E24B4A', '#EF9F27']; for (var i = 0; i < 5 && i * 3 + 3 < sl; i++) { px(x - 5, FL - 26 + i * 3, 2, 1, CL[i]); px(x - 2, FL - 26 + i * 3, 7 - (i * 3) % 5, 1, '#9a8a70'); }
    px(x - 18, FL - 38, 12, 4, '#f4ecd8'); px(x - 17, FL - 39, 12, 1, '#e3d8c2'); px(x - 16, FL - 37, 7, 1, '#b9ab90');
    px(x + 9, FL - 38, 2, 4, '#3d3946'); px(x + 4, FL - 37, 12, 2, '#3d3946'); px(x + 1, FL - 54, 18, 16, '#1b2238'); px(x + 3, FL - 52, 14, 12, '#203a6a');
    for (var l = 0; l < 3; l++) px(x + 5, FL - 50 + l * 3, 3 + (l * 5 + Math.floor(t / 400)) % 9, 1, '#9fd0ff'); if (Math.floor(t / 500) % 2) px(x + 13, FL - 44, 2, 2, '#e8f4ff');
  }
  /* живой репетитор: шаги, приветствие рукой, а когда стоит без дела — оглядывается, читает, потягивается */
  function life(t, dx, dt) {
    var L = sage.life = sage.life || { next: t + 6000, k: null, end: 0 }, sp = Math.abs(dx) / Math.max(1, dt);
    if (sp > .02) { L.k = null; L.next = t + 5000 + Math.random() * 5000; return { walk: 1, run: sp > .16 ? 1 : 0, fl: dx < 0 }; }
    if (sc.offer && typing()) return { wave: 1 };
    if (typing() || sc.offer) { L.k = null; return {}; }
    if (L.k && t > L.end) { L.k = null; L.next = t + 7000 + Math.random() * 8000; }
    if (!L.k && t > L.next) { var r = Math.random(); L.k = r < .35 ? 'look' : r < .7 ? 'read' : r < .9 ? 'stretch' : 'wave'; L.end = t + { look: 1800, read: 6000, stretch: 1500, wave: 1600 }[L.k]; L.t0 = t; }
    if (L.k === 'look') return { fl: !(hero.x < sage.x) };
    if (L.k === 'read') return { read: 1, carry: ((sc.name ? TP(sc.name) : {})).accent || '#8a6d4b' };
    if (L.k === 'stretch') { var z = (t - L.t0) / 1500; return { reach: Math.sin(Math.min(1, z) * Math.PI), both: 1 }; }
    if (L.k === 'wave') return { wave: 1 };
    return {};
  }
  /* гардероб в холле: шкаф, на двери зеркало, в нём отражается свет */
  function wardrobe(x, t) {
    var y = FL - 92, near = Math.abs(hero.x - x) < 36, T = calm ? 0 : t; sc.wO = (sc.wO || 0) + ((near ? 1 : 0) - (sc.wO || 0)) * .09; var o = sc.wO, dw = Math.max(3, Math.round(24 * (1 - o * .86)));
    px(x - 32, y - 6, 64, 8, '#5a3a1e'); px(x - 27, y - 12, 54, 7, '#6b4526'); px(x - 9, y - 19, 18, 8, '#8a5e34'); px(x - 3, y - 24, 6, 6, '#e0a92e'); px(x - 1, y - 23, 2, 2, '#fff1b8'); px(x - 30, y - 7, 2, 2, '#e0a92e'); px(x + 28, y - 7, 2, 2, '#e0a92e');
    px(x - 29, y, 58, 92, '#3b2614'); px(x - 29, y, 58, 3, '#6b4526'); px(x - 25, y + 5, 50, 80, '#1a110a'); px(x - 23, y + 10, 46, 2, '#b8a27a');
    var CL = [['#b23a40', 30], ['#2f5fb3', 40], ['#e0a92e', 28], ['#3f7a3a', 36], ['#7a4fb0', 32]];
    CL.forEach(function (q, i) { var cx = x - 19 + i * 9.5, sw = Math.sin(T / 520 + i * 1.3) * o * 1.6; px(cx, y + 9, 1, 4, '#d8d2e8'); c.save(); c.translate(cx, y + 13); c.rotate(sw * .05); px(-4, 0, 9, 3, q[0]); px(-3, 3, 7, q[1] - 3, q[0]); px(-3, 3, 2, q[1] - 3, 'rgba(255,255,255,.12)'); px(-1, 1, 3, 3, 'rgba(0,0,0,.25)'); c.restore(); });
    [[x - 18, '#5a2a1a'], [x - 6, '#2a2a3a'], [x + 8, '#7a4a2a']].forEach(function (q) { px(q[0], y + 79, 7, 4, q[1]); px(q[0] + 5, y + 77, 2, 2, q[1]); });
    if (o > .02) { c.fillStyle = 'rgba(255,220,150,' + (o * .16).toFixed(3) + ')'; c.fillRect(x - 25, y + 5, 50, 80); }
    [[x - 25, 1], [x + 25 - dw, -1]].forEach(function (q) { px(q[0], y + 5, dw, 80, '#4a3019'); if (dw > 7) { px(q[0] + 2, y + 9, dw - 4, 32, '#563820'); px(q[0] + 2, y + 47, dw - 4, 32, '#563820'); } px(q[1] > 0 ? q[0] + dw - 4 : q[0] + 2, y + 42, 2, 6, '#e0a92e'); if (o > .05) { var ow = Math.round(o * 11); px(q[1] > 0 ? q[0] - ow : q[0] + dw, y + 4, ow, 82, '#5a3a1e'); px(q[1] > 0 ? q[0] - ow : q[0] + dw + ow - 1, y + 4, 1, 82, '#2a1b0e'); } });
    if (dw > 12) { px(x - 22, y + 12, dw - 6, 26, '#9fb7c9'); px(x - 21, y + 13, dw - 8, 24, '#c7dbe8'); c.fillStyle = 'rgba(255,255,255,' + (.25 + .15 * Math.sin(T / 900)).toFixed(2) + ')'; c.fillRect(x - 19, y + 15, 2, 18); }
    px(x - 27, FL - 4, 5, 4, '#2a1b0e'); px(x + 22, FL - 4, 5, 4, '#2a1b0e');
    if (near && !calm && Math.sin(T / 300) > .7) { px(x - 14 + (Math.floor(T / 300) * 7) % 28, y - 4 - (T / 40) % 10, 2, 2, '#fff1b8'); }
  }
  /* старинные часы: показывают настоящее время, маятник качается */
  /* отрывной календарь: дней до экзамена; в новый день лист отрывается и падает */
  function calS(s) { return s || C.main.filter(function (z) { var n = C.left(z); return n != null && n >= 0; }).sort(function (a, b) { return C.left(a) - C.left(b); })[0]; }
  function calInit(s) { var k = s || 'hall'; st.calD = st.calD || {}; if (st.calD[k] !== C.day() && !calm && calS(s)) sc.calT = performance.now(); st.calD[k] = C.day(); }
  function calendar(x, y, s, t) {
    var z = calS(s), n = z ? C.left(z) : null; if (n == null || n < 0) return; var col = 'rgb(' + (LC[z] || '226,75,74') + ')', urg = n <= 3;
    if (urg && !calm) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(226,75,74,' + (.08 + .06 * Math.sin(t / 300)).toFixed(3) + ')'; c.fillRect(x - 16, y - 6, 32, 38); c.restore(); }
    px(x - 12, y, 24, 28, '#3a2412'); px(x - 11, y + 2, 22, 25, '#d8cdb4'); px(x - 11, y + 1, 22, 24, '#f3ead6'); px(x - 11, y + 1, 22, 7, col); px(x - 7, y - 3, 2, 5, '#8a8a8a'); px(x + 5, y - 3, 2, 5, '#8a8a8a');
    c.save(); c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = 'bold 5px system-ui,sans-serif'; c.fillText((C.name[z] || '').slice(0, 4).toUpperCase(), x, y + 6.3); c.fillStyle = urg ? '#b02a2a' : '#2a1a0a'; c.font = 'bold ' + (n > 99 ? 9 : 12) + 'px system-ui,sans-serif'; c.fillText(n, x, y + 19.5); c.font = '4px system-ui,sans-serif'; c.fillStyle = '#6a5a4a'; c.fillText(n === 0 ? 'сегодня' : plural(n, 'день', 'дня', 'дней').replace(/^\d+ /, ''), x, y + 24.5);
    if (sc.calT) { var e = performance.now() - sc.calT - 800; if (e > -800 && e < 1500) { var k = Math.max(0, e) / 1500, kk = k * k; c.globalAlpha = 1 - Math.max(0, k - .6) / .4; c.translate(x + Math.sin(k * 6) * 6 * k + k * 10, y + 9 + kk * 120); c.rotate(Math.sin(k * 5) * .6 * k); px(-11, -8, 22, 17, '#f3ead6'); px(-11, -8, 22, 1, '#c8bca0'); c.fillStyle = '#2a1a0a'; c.font = 'bold 12px system-ui,sans-serif'; c.fillText(n + 1, 0, 4); } }
    c.restore();
  }
  G.cal = function () { var h = C.main.map(function (s) { var n = C.left(s); return '<p><b>' + esc(C.name[s]) + '</b> — ' + (st.exams[s] ? esc(F.when(s) || '') + ' · ' + (n < 0 ? 'уже прошёл' : n === 0 ? '<b>сегодня</b>' : 'через ' + plural(n, 'день', 'дня', 'дней')) : 'дата не задана') + '</p>'; }).join(''); var d = board('До экзаменов', h + '<div class="opts">' + opt('set', 'Изменить даты', 'в настройках') + '</div>'); pick(d, function () { R.go('#/set'); }); };
  /* старый компьютер в зале: на экране «живой» StudyPlay; подходишь — тебя затягивает в экран, и StudyPlay открывается на весь экран */
  function computer(x, t, near, pull) {
    var T = calm ? 0 : t, i;
    px(x - 22, FL - 26, 44, 4, '#6a4428'); px(x - 22, FL - 26, 44, 1, '#8a5e38'); px(x - 20, FL - 22, 3, 22, '#4a2e1a'); px(x + 17, FL - 22, 3, 22, '#4a2e1a'); px(x - 20, FL - 10, 40, 2, '#4a2e1a');
    px(x - 15, FL - 62, 30, 34, '#cfc4a8'); px(x - 15, FL - 62, 30, 1, '#e6dcc2'); px(x + 14, FL - 62, 1, 34, '#9a907a'); px(x - 10, FL - 28, 20, 2, '#b0a68c'); px(x - 6, FL - 26, 12, 1, '#9a907a');
    px(x - 12, FL - 59, 24, 25, '#2a2a2a'); var sx = x - 11, sy = FL - 58, sw = 22, sh = 22;
    c.save(); c.beginPath(); c.rect(sx, sy, sw, sh); c.clip(); px(sx, sy, sw, sh, near ? '#13324a' : '#0d2436');
    px(sx, sy, sw, 3, '#2f6f9a'); px(sx + 1, sy + 1, 6, 1, '#cfe8ff');
    var cols = ['#5DCAA5', '#FAC775', '#85B7EB', '#ED93B1']; for (i = 0; i < 4; i++) { var cy = sy + 5 + i * 4; px(sx + 2, cy, 2, 2, cols[i]); px(sx + 5, cy, 9 + ((i * 5 + (T / 900 | 0)) % 6), 1, 'rgba(220,235,255,.75)'); px(sx + 5, cy + 2, 6, 1, 'rgba(220,235,255,.35)'); }
    if (Math.floor(T / 530) % 2) px(sx + 2 + ((T / 2600 | 0) % 3) * 6, sy + 19, 3, 1, '#cfe8ff');
    for (i = 0; i < sh; i += 2) px(sx, sy + i, sw, 1, 'rgba(0,0,0,.22)');
    if (pull) { c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(200,235,255,' + (pull * .85).toFixed(2) + ')'; c.fillRect(sx, sy, sw, sh); }
    c.restore();
    c.save(); c.globalCompositeOperation = 'lighter'; var gl = c.createRadialGradient(x, FL - 47, 2, x, FL - 47, 34 + pull * 30); gl.addColorStop(0, 'rgba(120,190,255,' + ((near ? .22 : .1) + pull * .5).toFixed(3) + ')'); gl.addColorStop(1, 'rgba(120,190,255,0)'); c.fillStyle = gl; c.fillRect(x - 70, FL - 110, 140, 110); c.restore();
    px(x + 9, FL - 32, 2, 1, Math.floor(T / 900) % 2 ? '#5DCAA5' : '#2a6a52');
    px(x - 14, FL - 30, 0, 0, '#000'); px(x - 13, FL - 29, 18, 3, '#bfb59a'); for (i = 0; i < 6; i++) px(x - 12 + i * 3, FL - 28, 2, 1, '#8a806a'); px(x + 10, FL - 29, 4, 3, '#bfb59a'); px(x + 13, FL - 27, 1, 1, '#8a806a');
    c.strokeStyle = '#2a2a2a'; c.lineWidth = .8; c.beginPath(); c.moveTo(x + 12, FL - 27); c.quadraticCurveTo(x + 16, FL - 18, x + 19, FL - 26); c.stroke();
  }
  var SPURL = 'https://alantesterr.github.io/testerw/';
  G.sp = function (cb) {
    var w = DD.getElementById('spw'); if (!w) { w = DD.createElement('div'); w.id = 'spw'; w.hidden = true; w.innerHTML = '<div class="spbar"><button data-spx class="spback" title="Вернуться в зал (Esc)"><i>←</i><svg viewBox="0 0 16 18" aria-hidden="true"><path d="M2 17V7a6 6 0 0 1 12 0v10z" fill="currentColor" opacity=".25"/><path d="M2 17V7a6 6 0 0 1 12 0v10M8 1v16" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="10.5" cy="11" r="1" fill="currentColor"/></svg>В зал<kbd>Esc</kbd></button><b>StudyPlay</b><span>расписание · оценки · предметы</span><button data-spr title="Обновить">↻</button></div><iframe title="StudyPlay" allow="clipboard-write; fullscreen" referrerpolicy="no-referrer"></iframe>'; DD.body.appendChild(w); w.querySelector('[data-spr]').onclick = function () { var f = w.querySelector('iframe'); f.src = SPURL; }; }
    var f = w.querySelector('iframe'); if (!f.getAttribute('src')) f.src = SPURL;
    w._cb = cb; w.hidden = false; w.className = calm ? '' : 'spin'; DD.body.classList.add('spOn'); if (window.MOOD) MOOD.scene('rest');
    w.querySelector('[data-spx]').onclick = G.spClose; setTimeout(function () { try { f.focus(); } catch (e) {} }, 400);
  };
  /* ПК: клавиша S (Ы) в любом месте сайта — открыть StudyPlay; Esc — назад. Не срабатывает, когда печатаешь */
  DD.addEventListener('keydown', function (e) {
    if (e.code !== 'KeyS' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || DD.body.classList.contains('mob') || DD.body.classList.contains('spOn')) return;
    var a = e.target; if (a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable)) return;
    if (DD.getElementById('gate406')) return;
    e.preventDefault(); e.stopImmediatePropagation(); G.sp();
  }, true);
  G.spClose = function () { var w = DD.getElementById('spw'); if (!w || w.hidden || w._cl) return; w._cl = 1; w.className = calm ? '' : 'spout'; setTimeout(function () { w.hidden = true; w._cl = 0; DD.body.classList.remove('spOn'); if (window.MOOD) MOOD.scene('hall'); var cb = w._cb; w._cb = null; if (cb) cb(); }, calm ? 0 : 360); };
  function clock(x, t) {
    var y = FL - 104, d = new Date(), T = calm ? 0 : t;
    px(x - 13, y, 26, 104, '#3b2614'); px(x - 15, y - 6, 30, 8, '#5a3a1e'); px(x - 6, y - 12, 12, 6, '#6b4526'); px(x - 11, y + 4, 22, 22, '#e8dcc0'); px(x - 11, y + 4, 22, 1, '#8a7a5a');
    c.fillStyle = '#efe6d0'; c.beginPath(); c.arc(x, y + 15, 9, 0, 7); c.fill(); c.strokeStyle = '#3a2412'; c.lineWidth = 1; for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; px(x + Math.cos(a) * 7.5 - .5, y + 15 + Math.sin(a) * 7.5 - .5, 1, 1, '#3a2412'); }
    var hA = ((d.getHours() % 12) + d.getMinutes() / 60) / 12 * Math.PI * 2 - Math.PI / 2, mA = d.getMinutes() / 60 * Math.PI * 2 - Math.PI / 2; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, y + 15); c.lineTo(x + Math.cos(hA) * 4.5, y + 15 + Math.sin(hA) * 4.5); c.stroke(); c.lineWidth = 1; c.beginPath(); c.moveTo(x, y + 15); c.lineTo(x + Math.cos(mA) * 7, y + 15 + Math.sin(mA) * 7); c.stroke();
    px(x - 9, y + 32, 18, 58, '#1c120a'); var pa = Math.sin(T / 500) * .35; c.save(); c.translate(x, y + 34); c.rotate(pa); px(-.5, 0, 1, 40, '#c8922a'); c.fillStyle = '#e0a92e'; c.beginPath(); c.arc(0, 42, 4, 0, 7); c.fill(); c.restore(); px(x - 13, FL - 8, 26, 8, '#5a3a1e');
  }
  /* стол библиотекаря: лампа, глобус, раскрытая книга */
  function desk(x, t, near) {
    var T = calm ? 0 : t; c.save(); c.globalCompositeOperation = 'lighter'; var lg = c.createRadialGradient(x + 16, FL - 40, 2, x + 16, FL - 40, 60); lg.addColorStop(0, 'rgba(255,214,140,' + (near ? .3 : .18) + ')'); lg.addColorStop(1, 'rgba(255,214,140,0)'); c.fillStyle = lg; c.fillRect(x - 50, FL - 100, 130, 100); c.restore();
    px(x - 36, FL - 30, 72, 6, '#8a5e34'); px(x - 36, FL - 24, 72, 2, '#5a3a1e'); px(x - 33, FL - 24, 22, 24, '#5a3a1e'); px(x - 31, FL - 20, 18, 8, '#6b4526'); px(x - 23, FL - 17, 3, 2, '#e0a92e'); px(x + 28, FL - 24, 5, 24, '#5a3a1e');
    px(x + 14, FL - 32, 8, 2, '#3a2412'); px(x + 17, FL - 46, 2, 14, '#3a2412'); px(x + 11, FL - 50, 14, 5, '#2f7a5a'); px(x + 13, FL - 45, 10, 1, '#fff1b8');
    px(x - 30, FL - 32, 2, 2, '#3a2412'); c.fillStyle = '#3f7fbf'; c.beginPath(); c.arc(x - 24, FL - 42, 7, 0, 7); c.fill(); c.fillStyle = '#5DCAA5'; var gp = (T / 90) % 14; px(x - 30 + gp % 8, FL - 46, 4, 3, '#5DCAA5'); px(x - 27 + (gp + 5) % 8, FL - 40, 3, 3, '#5DCAA5'); px(x - 25, FL - 34, 2, 2, '#3a2412'); px(x - 28, FL - 32, 8, 2, '#3a2412');
    px(x - 10, FL - 35, 22, 4, '#efe6d8'); px(x + 1, FL - 36, 1, 5, '#b8a27a'); for (var l = 0; l < 3; l++) { px(x - 8, FL - 34 + l, 7, 1, '#8a7a5a'); px(x + 3, FL - 34 + l, 7, 1, '#8a7a5a'); } var fl = (T / 1600) % 1; if (fl < .3) { var k = fl / .3; px(x + 1 + (k < .5 ? 0 : -Math.round((k - .5) * 20)), FL - 36, Math.max(1, Math.round((k < .5 ? k : 1 - k) * 20)), 4, '#fff8ea'); }
    if (near && !calm) { px(x - 2, FL - 60 - (T / 60) % 6, 3, 3, '#FAC775'); px(x + 4, FL - 64 - (T / 70) % 6, 2, 2, '#FAC775'); }
  }
  /* тумба с телевизором «Курсы C++» справа от стола: на экране мигает ▶ и бегут строки кода */
  function tvStand(x, t, near) {
    var T = calm ? 0 : t, pu = calm ? .5 : .5 + .5 * Math.sin(T / 300), i;
    c.save(); c.globalCompositeOperation = 'lighter'; var g = c.createRadialGradient(x, FL - 58, 2, x, FL - 58, 56); g.addColorStop(0, 'rgba(93,202,165,' + ((near ? .3 : .16) + .08 * pu).toFixed(3) + ')'); g.addColorStop(1, 'rgba(93,202,165,0)'); c.fillStyle = g; c.fillRect(x - 60, FL - 120, 120, 120); c.restore();
    px(x - 26, FL - 26, 52, 26, '#5a3a1e'); px(x - 26, FL - 26, 52, 2, '#8a5e34'); px(x - 23, FL - 21, 22, 17, '#6b4526'); px(x + 1, FL - 21, 22, 17, '#6b4526'); px(x - 4, FL - 14, 2, 3, '#e0a92e'); px(x + 3, FL - 14, 2, 3, '#e0a92e');
    px(x - 4, FL - 32, 8, 6, '#2a2a2a'); px(x - 10, FL - 28, 20, 2, '#2a2a2a');
    px(x - 28, FL - 82, 56, 52, '#1b1b1f'); px(x - 28, FL - 82, 56, 1, '#45454d');
    var sx = x - 25, sy = FL - 79, sw = 50, sh = 44; c.save(); c.beginPath(); c.rect(sx, sy, sw, sh); c.clip(); px(sx, sy, sw, sh, near ? '#0f4a40' : '#0b3a33');
    var cols = ['#c792ea', '#FAC775', '#85B7EB', '#5DCAA5', '#efe6d8']; for (i = 0; i < 7; i++) { var ln = (i + (T / 700 | 0)) % 9; px(sx + 3 + (ln % 3) * 3, sy + 4 + i * 6, 6 + (ln * 7) % 24, 2, cols[ln % 5]); }
    px(sx, sy, sw, sh, 'rgba(0,0,0,.35)');
    c.fillStyle = 'rgba(255,255,255,' + (.7 + .3 * pu).toFixed(2) + ')'; c.beginPath(); c.moveTo(x - 7, FL - 67); c.lineTo(x + 10, FL - 57); c.lineTo(x - 7, FL - 47); c.closePath(); c.fill();
    for (i = 0; i < sh; i += 2) px(sx, sy + i, sw, 1, 'rgba(0,0,0,.18)');
    c.restore();
    px(x - 23, FL - 34, 2, 1, Math.floor(T / 800) % 2 ? '#5DCAA5' : '#2a6a52');
    if (near && !calm) { px(x - 2, FL - 92 - (T / 60) % 6, 3, 3, '#5DCAA5'); px(x + 5, FL - 96 - (T / 70) % 6, 2, 2, '#9FE1CB'); }
  }
  /* Курсы C++: видеокурс (kursy/) и курс ООП в Builder (oop/) */
  G.kursy = function () {
    var d = board('Курсы C++', '<p class="mut">Тут собраны курсы по C++. Начни с видеоуроков, потом закрепи в курсе с тренажёром Builder.</p><div class="opts">' + opt('vid', '🎬 Видеоуроки «ООП в C++»', 'темы 7–11 · короткие ролики с кодом на экране и разбором задач') + opt('oop', '📘 Курс ООП в C++Builder 6', 'темы 7–15: теория, анимация в Builder, задачи, тесты') + '</div>');
    pick(d, function (k) { location.href = k === 'vid' ? 'kursy/' : 'oop/'; });
  };
  /* «атмосфера» библиотеки: столбы света, пылинки, тёплая виньетка */
  function libVibe(t, w, s) {
    var L = LC[s] || '255,220,150', T = calm ? 0 : t; c.save(); c.globalCompositeOperation = 'lighter';
    var th = theme(), lc = { forest: '210,255,170', space: '190,190,255', sea: '170,240,255', sakura: '255,210,230' }[th] || '255,236,190'; for (var sx = 260; sx < w; sx += 540) { if (sx + 140 < cam || sx - 60 > cam + W) continue; var a = .07 + .025 * Math.sin(T / 2200 + sx); var gr = c.createLinearGradient(0, 0, 0, FL); gr.addColorStop(0, 'rgba(' + lc + ',' + a.toFixed(3) + ')'); gr.addColorStop(1, 'rgba(' + lc + ',0)'); c.fillStyle = gr; c.beginPath(); c.moveTo(sx - 18, 0); c.lineTo(sx + 22, 0); c.lineTo(sx + 120, FL); c.lineTo(sx + 40, FL); c.fill(); }
    for (var i = 0; i < 46; i++) { var mx = (i * 97.3) % w + Math.sin(T / 2600 + i) * 12; if (mx < cam - 4 || mx > cam + W + 4) continue; var my = FL - 6 - ((i * 53 + T * .005 * (1 + i % 3)) % 190), al = .18 + .2 * Math.sin(T / 700 + i * 2); if (al <= 0) continue; c.fillStyle = (i % 3 ? 'rgba(255,236,190,' : 'rgba(' + L + ',') + al.toFixed(3) + ')'; c.fillRect(mx, my, i % 5 ? 1 : 2, i % 5 ? 1 : 2); }
    c.restore(); if (th === 'paper' || th === 'dusk') return; var vg = c.createRadialGradient(cam + W / 2, 140, W * .3, cam + W / 2, 140, W * .8); vg.addColorStop(0, 'rgba(20,10,4,0)'); vg.addColorStop(1, 'rgba(20,10,4,.38)'); c.fillStyle = vg; c.fillRect(cam, 0, W, 300);
  }
  /* дверь-арка в стене библиотеки: створки открываются, когда ты рядом или уходишь */
  function door(x, o, PL) {
    var y = FL - 78, wd = 48, hh = 78; px(x - 30, y - 6, 60, hh + 6, '#2b2533'); px(x - 30, y - 6, 60, 3, '#4a4458');
    for (var i = 0; i < 6; i++) px(x - 26 + i * 9, y - 4 + (i % 2), 8, 4, i % 2 ? '#3a3346' : '#463e55');
    var g = c.createLinearGradient(0, y, 0, FL); g.addColorStop(0, '#05040a'); g.addColorStop(1, '#120e1c'); c.fillStyle = g; c.fillRect(x - wd / 2, y + 2, wd, hh - 2);
    c.fillStyle = 'rgba(250,199,117,' + (.05 + .1 * o).toFixed(3) + ')'; c.fillRect(x - wd / 2, FL - 6, wd, 6);
    var lw = Math.max(3, Math.round(wd / 2 * (1 - o * .82)));
    [[x - wd / 2, 1], [x + wd / 2 - lw, -1]].forEach(function (q) { px(q[0], y + 2, lw, hh - 2, PL.wood); for (var j = 1; j < 4; j++) px(q[0], y + 2 + j * 19, lw, 1, PL.woodD); px(q[0] + (q[1] > 0 ? lw - 1 : 0), y + 2, 1, hh - 2, PL.woodD); if (lw > 8) px(q[0] + (q[1] > 0 ? lw - 5 : 3), y + hh / 2, 2, 5, '#c8922a'); });
    px(x - wd / 2 - 2, FL - 2, wd + 4, 2, '#4a4458');
  }
  function archP(x) { var r = 25, y = FL - 80; c.beginPath(); c.moveTo(x - r, FL); c.lineTo(x - r, y + r); c.arc(x, y + r, r, Math.PI, 0); c.lineTo(x + r, FL); c.closePath(); }
  /* вход в библиотеку: каменная рама из блоков, резные двустворчатые двери с железом, герб предмета, руны светятся, когда подходишь */
  function emblem(x, y, s, P, k) {
    var A2 = P.accent, D = '#2a1a0e'; c.fillStyle = '#2a2430'; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); c.fillStyle = A2; c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); c.fillStyle = '#3b3442'; c.beginPath(); c.arc(x, y, 6.5, 0, 7); c.fill();
    if (s === 'phil') { px(x - 4, y - 4, 2, 2, A2); px(x + 2, y - 4, 2, 2, A2); px(x - 3, y - 2, 6, 5, A2); px(x - 2, y - 1, 1, 1, D); px(x + 1, y - 1, 1, 1, D); px(x, y + 1, 1, 1, '#c8922a'); }
    else if (s === 'cpp') { px(x - 5, y - 3, 1, 7, A2); px(x - 4, y - 4, 1, 1, A2); px(x - 4, y + 4, 1, 1, A2); px(x - 6, y, 1, 1, A2); px(x + 4, y - 3, 1, 7, A2); px(x + 3, y - 4, 1, 1, A2); px(x + 3, y + 4, 1, 1, A2); px(x + 5, y, 1, 1, A2); px(x - 1, y, 2, 1, A2); }
    else if (s === 'arch') { c.save(); c.translate(x, y); c.rotate(k * .6); c.fillStyle = A2; for (var i = 0; i < 6; i++) { c.rotate(Math.PI / 3); c.fillRect(-1, -5, 2, 2); } c.beginPath(); c.arc(0, 0, 3.4, 0, 7); c.fill(); c.fillStyle = '#3b3442'; c.fillRect(-1, -1, 2, 2); c.restore(); }
    else if (s === 'ict') { c.strokeStyle = A2; c.lineWidth = 1; c.beginPath(); c.arc(x, y, 4.5, 0, 7); c.stroke(); c.beginPath(); c.ellipse(x, y, 2, 4.5, 0, 0, 7); c.stroke(); px(x - 4, y, 9, 1, A2); }
    else { [[-3, 2], [0, -3], [3, 2]].forEach(function (p) { px(x + p[0] - 1, y + p[1] - 1, 2, 2, A2); }); px(x - 2, y, 4, 1, A2); }
  }
  /* ---------- двери зала А1–А4: створки уходят внутрь с перспективой, витражи в цвет предмета ---------- */
  var GLS = ['250,199,117', '133,183,235', '237,147,177', '93,202,165', '201,160,255'];
  function shade(h, k) { var n = parseInt(h.slice(1), 16); return 'rgb(' + Math.round((n >> 16 & 255) * k) + ',' + Math.round((n >> 8 & 255) * k) + ',' + Math.round((n & 255) * k) + ')'; }
  function dLeaf(hx, y0, y1, w, d, o, base, deco) {
    var a = o * 1.3, cw = Math.cos(a), sh = Math.sin(a) * 6, k = 1 - o * .5, M = function (u, v) { return [hx + d * u * w * cw, y0 + sh * u + (y1 - y0 - 2 * sh * u) * v]; };
    var q = function (u0, v0, u1, v1, col) { var p = [M(u0, v0), M(u1, v0), M(u1, v1), M(u0, v1)]; c.fillStyle = col.charAt(0) === '#' ? shade(col, k) : col; c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (var i = 1; i < 4; i++) c.lineTo(p[i][0], p[i][1]); c.closePath(); c.fill(); };
    q(0, 0, 1, 1, base); if (deco) deco(q, k);
    if (o > .03) { var e0 = M(1, 0), e1 = M(1, 1), th = d * 2.5 * Math.sin(a); c.fillStyle = shade(base, .35); c.beginPath(); c.moveTo(e0[0], e0[1]); c.lineTo(e0[0] + th, e0[1]); c.lineTo(e1[0] + th, e1[1]); c.lineTo(e1[0], e1[1]); c.closePath(); c.fill(); }
  }
  function aPath(x, top, sy, bot, hw, pt) { c.beginPath(); c.moveTo(x - hw, bot); c.lineTo(x - hw, sy); if (pt) { c.quadraticCurveTo(x - hw, top + (sy - top) * .12, x, top); c.quadraticCurveTo(x + hw, top + (sy - top) * .12, x + hw, sy); } else c.arc(x, sy, hw, Math.PI, 0); c.lineTo(x + hw, bot); c.closePath(); }
  function qB(x, top, sy, hw, u, side) { var p0 = [x - hw * side, sy], p1 = [x - hw * side, top + (sy - top) * .12], p2 = [x, top], m = 1 - u; return [m * m * p0[0] + 2 * m * u * p1[0] + u * u * p2[0], m * m * p0[1] + 2 * m * u * p1[1] + u * u * p2[1]]; }
  function dIn(x, top, hw, o, L) {
    var g = c.createLinearGradient(0, top, 0, FL); g.addColorStop(0, '#120c10'); g.addColorStop(1, '#24170e'); c.fillStyle = g; c.fillRect(x - hw, top, hw * 2, FL - top);
    for (var bx = x - hw + 2; bx < x + hw - 3; bx += 8) { px(bx, top + 12, 6, FL - top - 16, '#1c120c'); for (var by = top + 15; by < FL - 8; by += 7) { for (var b = 0; b < 3; b++) px(bx + 1 + b * 2, by, 1, 5, ['#6a3424', '#2e4a6a', '#7a5a22', '#3a5a32'][(bx + by + b) & 3]); px(bx, by + 5, 6, 1, '#3a2a1c'); } }
    var lg = c.createRadialGradient(x, FL - 14, 2, x, FL - 14, hw * 2.4); lg.addColorStop(0, 'rgba(255,226,170,' + (.6 * o).toFixed(3) + ')'); lg.addColorStop(.5, 'rgba(' + L + ',' + (.28 * o).toFixed(3) + ')'); lg.addColorStop(1, 'rgba(' + L + ',0)'); c.fillStyle = lg; c.fillRect(x - hw, top, hw * 2, FL - top);
  }
  function dSpill(x, hw, o) { if (o < .03) return; c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,220,160,' + (.2 * o).toFixed(3) + ')'; c.beginPath(); c.moveTo(x - hw, FL); c.lineTo(x + hw, FL); c.lineTo(x + hw + 18, FOOT + 6); c.lineTo(x - hw - 18, FOOT + 6); c.closePath(); c.fill(); c.restore(); }
  function dGlass(x0, y0, x1, y1, L, T, cs, al) { cs = cs || 4; var i = 0, yy, xx; for (yy = y0; yy < y1; yy += cs) for (xx = x0; xx < x1; xx += cs) { var k = ((Math.floor(xx / cs) * 3 + Math.floor(yy / cs) * 7) % 6 + 6) % 6, cl = k < 2 ? L : GLS[k % 5]; c.fillStyle = 'rgba(' + cl + ',' + ((al || .7) + .15 * Math.sin(T / 700 + i++)).toFixed(3) + ')'; c.fillRect(xx, yy, cs, cs); } c.fillStyle = '#1a1420'; for (yy = y0; yy <= y1; yy += cs) c.fillRect(x0, yy, x1 - x0, .7); for (xx = x0; xx <= x1; xx += cs) c.fillRect(xx, y0, .7, y1 - y0); }
  function dRose(x, y, r, L, T, s, P) {
    c.fillStyle = '#2a2430'; c.beginPath(); c.arc(x, y, r + 1.6, 0, 7); c.fill(); var rot = T / 14000, i;
    for (i = 0; i < 12; i++) { c.fillStyle = 'rgba(' + (i % 2 ? L : GLS[i % 5]) + ',.88)'; c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, rot + i * Math.PI / 6, rot + (i + 1) * Math.PI / 6); c.closePath(); c.fill(); }
    c.strokeStyle = '#2a2430'; c.lineWidth = .8; for (i = 0; i < 12; i++) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(rot + i * Math.PI / 6) * r, y + Math.sin(rot + i * Math.PI / 6) * r); c.stroke(); } c.beginPath(); c.arc(x, y, r * .62, 0, 7); c.stroke();
    c.save(); c.translate(x, y); c.scale(.5, .5); emblem(0, 0, s, P, T / 900); c.restore();
    c.save(); c.globalCompositeOperation = 'lighter'; var gg = c.createRadialGradient(x, y, 1, x, y, r * 2.4); gg.addColorStop(0, 'rgba(' + L + ',.22)'); gg.addColorStop(1, 'rgba(' + L + ',0)'); c.fillStyle = gg; c.fillRect(x - r * 2.4, y - r * 2.4, r * 4.8, r * 4.8); c.restore();
  }
  function dBeams(x, y, w, L, T, a) { if (calm) a *= .6; c.save(); c.globalCompositeOperation = 'lighter'; for (var i = 0; i < 4; i++) { var u = x - w / 2 + w * (i + .5) / 4; c.fillStyle = 'rgba(' + (i % 2 ? L : GLS[i]) + ',' + (a * (.75 + .25 * Math.sin(T / 1300 + i))).toFixed(3) + ')'; c.beginPath(); c.moveTo(u - 2, y); c.lineTo(u + 2, y); c.lineTo(u + 16 + i * 5, FOOT + 4); c.lineTo(u + 4 + i * 5, FOOT + 4); c.closePath(); c.fill(); } c.restore(); }
  function sconce(x, y, L, T) { px(x - 1, y, 3, 6, '#3a3440'); px(x - 2, y + 5, 5, 2, '#5a5068'); var f = calm ? 0 : Math.sin(T / 110 + x) * .8; px(x, y - 3 - f, 1, 3 + f, '#ffd27a'); px(x - .5, y - 1, 2, 1, 'rgb(' + L + ')'); c.save(); c.globalCompositeOperation = 'lighter'; var g = c.createRadialGradient(x, y - 2, 1, x, y - 2, 16); g.addColorStop(0, 'rgba(255,210,140,.35)'); g.addColorStop(1, 'rgba(255,210,140,0)'); c.fillStyle = g; c.fillRect(x - 16, y - 18, 32, 32); c.restore(); }
  function woodDeco(q) { q(.13, .06, .87, .44, '#33200f'); q(.18, .09, .82, .41, '#5c3a1e'); q(.13, .54, .87, .93, '#33200f'); q(.18, .57, .82, .9, '#5c3a1e'); q(0, .2, .86, .235, '#4a4650'); q(0, .76, .86, .795, '#4a4650'); for (var u = .1; u < .85; u += .18) { q(u, .205, u + .04, .225, '#a89a82'); q(u, .765, u + .04, .785, '#a89a82'); } q(.74, .49, .86, .53, '#c8922a'); }
  function hallDoor(x, o, P, t, s) {
    var k = 4; var T = calm ? 0 : t, L = LC[s] || '255,220,150', i, j;
    if (k === 1) { /* А1: готическая стрельчатая, роза над дверью */
      c.fillStyle = '#4e4658'; aPath(x, FL - 110, FL - 62, FL, 29, 1); c.fill(); c.fillStyle = '#6a6274'; aPath(x, FL - 106, FL - 62, FL, 26, 1); c.fill(); c.fillStyle = '#7a7284'; aPath(x, FL - 103, FL - 62, FL, 23.5, 1); c.fill();
      c.strokeStyle = '#4a4254'; c.lineWidth = 1; for (j = -1; j <= 1; j += 2) for (i = 1; i < 6; i++) { var a = qB(x, FL - 106, FL - 62, 26, i / 6, j), b = qB(x, FL - 99, FL - 62, 21, i / 6, j); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
      for (i = FL - 56; i < FL; i += 8) { px(x - 26, i, 5, 1, '#4a4254'); px(x + 21, i, 5, 1, '#4a4254'); }
      c.save(); aPath(x, FL - 99, FL - 62, FL, 21, 1); c.clip(); dIn(x, FL - 100, 21, o, L); px(x - 21, FL - 100, 42, 42, '#2a2430'); dRose(x, FL - 78, 12, L, T, s, P); px(x - 21, FL - 61, 42, 3, '#5e5866'); px(x - 21, FL - 61, 42, 1, '#8a8294');
      dLeaf(x - 21, FL - 58, FL, 21, 1, o, '#4a2e1a', woodDeco); dLeaf(x + 21, FL - 58, FL, 21, -1, o, '#4a2e1a', woodDeco); c.restore();
      px(x - 3, FL - 112, 6, 6, '#7a7284'); px(x - 1, FL - 116, 2, 4, '#8a8294'); sconce(x - 34, FL - 58, L, T); sconce(x + 34, FL - 58, L, T); dBeams(x, FL - 70, 18, L, T, .05); dSpill(x, 21, o); px(x - 32, FL - 3, 64, 3, '#5e5866'); px(x - 32, FL - 3, 64, 1, '#7a7284');
    } else if (k === 2) { /* А2: полукруглая арка из клинчатых камней, витраж-веер */
      for (i = 0; i < 11; i++) { var a0 = Math.PI + i * Math.PI / 11, a1 = a0 + Math.PI / 11; c.fillStyle = i === 5 ? '#8a8294' : i % 2 ? '#6a6274' : '#5c5468'; c.beginPath(); c.arc(x, FL - 60, i === 5 ? 31 : 29, a0, a1); c.arc(x, FL - 60, 21, a1, a0, true); c.closePath(); c.fill(); }
      px(x - 3, FL - 92, 6, 4, 'rgb(' + L + ')'); for (i = FL - 60; i < FL; i += 7) { px(x - 29, i, 8, 6, (i / 7 | 0) % 2 ? '#6a6274' : '#5c5468'); px(x + 21, i, 8, 6, (i / 7 | 0) % 2 ? '#5c5468' : '#6a6274'); }
      c.save(); aPath(x, 0, FL - 60, FL, 21, 0); c.clip(); dIn(x, FL - 82, 21, o, L);
      for (i = 0; i < 7; i++) { c.fillStyle = 'rgba(' + (i % 2 ? L : GLS[i % 5]) + ',' + (.8 + .1 * Math.sin(T / 800 + i)).toFixed(3) + ')'; c.beginPath(); c.moveTo(x, FL - 60); c.arc(x, FL - 60, 21, Math.PI + i * Math.PI / 7, Math.PI + (i + 1) * Math.PI / 7); c.closePath(); c.fill(); }
      c.strokeStyle = '#2a2430'; c.lineWidth = 1.2; for (i = 0; i <= 7; i++) { c.beginPath(); c.moveTo(x, FL - 60); c.lineTo(x + 21 * Math.cos(Math.PI + i * Math.PI / 7), FL - 60 + 21 * Math.sin(Math.PI + i * Math.PI / 7)); c.stroke(); } c.beginPath(); c.arc(x, FL - 60, 13, Math.PI, 0); c.stroke();
      c.fillStyle = '#2a2430'; c.beginPath(); c.arc(x, FL - 60, 6, Math.PI, 0); c.fill(); px(x - 21, FL - 61, 42, 3, '#5e5866');
      var plank = function (q) { for (var u = .2; u < 1; u += .2) q(u, 0, u + .03, 1, '#3a2414'); q(0, .14, .9, .19, '#2f2a33'); q(0, .8, .9, .85, '#2f2a33'); q(.05, .145, .2, .185, '#a89a82'); q(.74, .48, .86, .53, '#c8922a'); };
      dLeaf(x - 21, FL - 58, FL, 21, 1, o, '#5e3c20', plank); dLeaf(x + 21, FL - 58, FL, 21, -1, o, '#5e3c20', plank); c.restore();
      c.save(); c.translate(x, FL - 96); c.scale(.6, .6); emblem(0, 0, s, P, T / 900); c.restore();
      dBeams(x, FL - 64, 30, L, T, .07); dSpill(x, 21, o); px(x - 32, FL - 3, 64, 3, '#5e5866');
    } else if (k === 3) { /* А3: створки целиком из витража, свет просвечивает всегда */
      c.fillStyle = '#4e4658'; aPath(x, FL - 108, FL - 64, FL, 27, 1); c.fill(); c.fillStyle = '#6a6274'; aPath(x, FL - 104, FL - 64, FL, 24, 1); c.fill();
      c.save(); aPath(x, FL - 99, FL - 64, FL, 20, 1); c.clip(); dIn(x, FL - 100, 20, Math.max(o, .35), L); dGlass(x - 20, FL - 100, x + 20, FL - 62, L, T, 4, .62); px(x - 20, FL - 62, 40, 3, '#3a3040');
      var gd = function (q, kk) { for (var jj = 0; jj < 7; jj++) for (var ii = 0; ii < 3; ii++) { var cl = (ii + jj) % 3 === 0 ? L : GLS[(ii * 2 + jj) % 5]; q(.1 + ii * .28, .04 + jj * .136, .34 + ii * .28, .16 + jj * .136, 'rgba(' + cl + ',' + (.5 + .35 * kk).toFixed(2) + ')'); } };
      dLeaf(x - 20, FL - 59, FL, 20, 1, o, '#2a2030', gd); dLeaf(x + 20, FL - 59, FL, 20, -1, o, '#2a2030', gd); c.restore();
      c.save(); c.globalCompositeOperation = 'lighter'; var hg = c.createRadialGradient(x, FL - 40, 2, x, FL - 40, 48); hg.addColorStop(0, 'rgba(' + L + ',.16)'); hg.addColorStop(1, 'rgba(' + L + ',0)'); c.fillStyle = hg; c.fillRect(x - 50, FL - 90, 100, 100);
      for (i = 0; i < 12; i++) { c.fillStyle = 'rgba(' + (i % 2 ? L : GLS[i % 5]) + ',' + (.16 + .07 * Math.sin(T / 700 + i)).toFixed(3) + ')'; c.fillRect(x - 26 + i * 4.5 + (i % 3) * 2, FL + 2 + (i % 4) * 6, 4, 3); } c.restore();
      dSpill(x, 20, o); px(x - 30, FL - 3, 60, 3, '#5e5866');
    } else { /* А4: портал с колоннами, табличка, роза и узкие окна, ступени */
      for (j = -1; j <= 1; j += 2) { var cx = x + j * 32; px(cx - 4, FL - 92, 8, 4, '#9a94a4'); px(cx - 5, FL - 95, 10, 3, '#aaa4b4'); px(cx - 3, FL - 88, 6, 84, '#857f90'); px(cx - 1, FL - 88, 1, 84, '#6e6878'); px(cx + 1, FL - 88, 1, 84, '#6e6878'); px(cx - 4, FL - 6, 8, 3, '#9a94a4'); }
      px(x - 38, FL - 104, 76, 9, '#6a6274'); px(x - 38, FL - 104, 76, 1, '#8a8294'); px(x - 36, FL - 96, 72, 2, '#4e4658'); px(x - 16, FL - 103, 32, 7, '#2a1a0e'); px(x - 15, FL - 102, 30, 5, 'rgba(' + L + ',' + (.75 + .2 * Math.sin(T / 600)).toFixed(3) + ')');
      c.fillStyle = '#6a6274'; aPath(x, 0, FL - 60, FL, 25, 0); c.fill(); c.fillStyle = '#7a7284'; aPath(x, 0, FL - 60, FL, 22.5, 0); c.fill();
      c.save(); aPath(x, 0, FL - 60, FL, 20, 0); c.clip(); dIn(x, FL - 80, 20, o, L); px(x - 20, FL - 80, 40, 22, '#2a2430'); dRose(x, FL - 68, 8.5, L, T, s, P); dGlass(x - 18, FL - 70, x - 12, FL - 58, L, T, 2, .7); dGlass(x + 12, FL - 70, x + 18, FL - 58, L, T, 2, .7); px(x - 20, FL - 58, 40, 3, '#5e5866');
      dLeaf(x - 20, FL - 55, FL, 20, 1, o, '#4a2e1a', woodDeco); dLeaf(x + 20, FL - 55, FL, 20, -1, o, '#4a2e1a', woodDeco); c.restore();
      dBeams(x, FL - 66, 16, L, T, .05); dSpill(x, 20, o); px(x - 34, FL - 3, 68, 3, '#5e5866'); px(x - 30, FL - 5, 60, 2, '#6e6878');
    }
  }
  function libExit(x, o, P, t, s) {
    var T = calm ? 0 : t, L = LC[s] || '255,220,150', j, i;
    for (j = -1; j <= 1; j += 2) { var cx = x + j * 27; px(cx - 4, FL - 88, 8, 4, '#9a94a4'); px(cx - 5, FL - 91, 10, 3, '#aaa4b4'); px(cx - 3, FL - 84, 6, 80, '#857f90'); px(cx - 1, FL - 84, 1, 80, '#6e6878'); px(cx + 1, FL - 84, 1, 80, '#6e6878'); px(cx - 4, FL - 6, 8, 3, '#9a94a4'); }
    px(x - 33, FL - 100, 66, 9, '#6a6274'); px(x - 33, FL - 100, 66, 1, '#8a8294'); px(x - 31, FL - 92, 62, 2, '#4e4658');
    var pa = .7 + .2 * Math.sin(T / 700) + .1 * o; px(x - 13, FL - 99, 26, 7, '#2a1a0e'); px(x - 12, FL - 98, 24, 5, 'rgba(255,214,140,' + pa.toFixed(3) + ')'); px(x - 7, FL - 96, 9, 1, '#3a2412'); px(x - 8, FL - 97, 1, 3, '#3a2412'); px(x - 9, FL - 96, 1, 1, '#3a2412'); px(x - 7, FL - 98, 1, 1, '#3a2412'); px(x - 7, FL - 94, 1, 1, '#3a2412'); px(x + 4, FL - 97, 4, 3, '#3a2412'); px(x + 5, FL - 96, 2, 1, 'rgba(255,214,140,1)');
    c.fillStyle = '#6a6274'; aPath(x, 0, FL - 58, FL, 22, 0); c.fill(); c.fillStyle = '#7a7284'; aPath(x, 0, FL - 58, FL, 19.5, 0); c.fill();
    c.save(); aPath(x, 0, FL - 58, FL, 17, 0); c.clip();
    px(x - 17, FL - 76, 34, 76, '#3b3346'); for (i = FL - 72; i < FL - 8; i += 6) { px(x - 17, i, 34, 1, '#2e2838'); for (j = ((i / 6) | 0) % 2 * 6; j < 34; j += 12) px(x - 17 + j, i, 1, 6, '#2e2838'); }
    px(x - 17, FL - 8, 34, 8, '#2a2420'); px(x + 7, FL - 40, 2, 7, '#3a2a1a'); var ff = calm ? 0 : Math.sin(T / 90) * 1.2; px(x + 7, FL - 45 - ff, 2, 5 + ff, '#ffcf5a'); px(x + 7.5, FL - 43, 1, 2, '#fff1b8');
    var hl = c.createRadialGradient(x + 8, FL - 42, 1, x + 8, FL - 42, 30); hl.addColorStop(0, 'rgba(255,200,120,' + (.25 + .35 * o).toFixed(3) + ')'); hl.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = hl; c.fillRect(x - 17, FL - 76, 34, 76);
    px(x - 17, FL - 76, 34, 19, '#2a2430'); for (i = 0; i < 5; i++) { c.fillStyle = 'rgba(' + (i % 2 ? L : GLS[i % 5]) + ',' + (.55 + .12 * Math.sin(T / 900 + i)).toFixed(3) + ')'; c.beginPath(); c.moveTo(x, FL - 58); c.arc(x, FL - 58, 16, Math.PI + i * Math.PI / 5, Math.PI + (i + 1) * Math.PI / 5); c.closePath(); c.fill(); }
    c.strokeStyle = '#2a2430'; c.lineWidth = 1; for (i = 0; i <= 5; i++) { c.beginPath(); c.moveTo(x, FL - 58); c.lineTo(x + 16 * Math.cos(Math.PI + i * Math.PI / 5), FL - 58 + 16 * Math.sin(Math.PI + i * Math.PI / 5)); c.stroke(); } c.fillStyle = '#2a2430'; c.beginPath(); c.arc(x, FL - 58, 4, Math.PI, 0); c.fill();
    px(x - 17, FL - 57, 34, 3, '#5e5866'); dLeaf(x - 17, FL - 54, FL, 17, 1, o, '#4a2e1a', woodDeco); dLeaf(x + 17, FL - 54, FL, 17, -1, o, '#4a2e1a', woodDeco); c.restore();
    dSpill(x, 17, o * .7); px(x - 30, FL - 3, 60, 3, '#5e5866'); px(x - 26, FL - 5, 52, 2, '#6e6878');
  }
  function libDoor(x, o, P, t, s) {
    var y = FL - 80, r = 25, i, T = calm ? 0 : t, glow = .25 + .55 * o + (calm ? 0 : .12 * Math.sin(T / 500));
    for (i = 0; i < 11; i++) { var by = y - 14 + i * 9; [[x - 35, 9], [x + 26, 9]].forEach(function (q, j) { px(q[0], by, q[1], 8, (i + j) % 2 ? '#4a4256' : '#544b62'); px(q[0], by + 7, q[1], 1, '#2a2430'); }); }
    px(x - 36, y - 16, 72, 4, '#3b3442'); px(x - 38, y - 20, 76, 5, '#5a5068'); px(x - 38, y - 20, 76, 1, P.accent);
    c.fillStyle = '#4a4256'; c.beginPath(); c.moveTo(x - r - 3, FL); c.lineTo(x - r - 3, y + r); c.arc(x, y + r, r + 3, Math.PI, 0); c.lineTo(x + r + 3, FL); c.closePath(); c.fill();
    c.fillStyle = '#07050c'; archP(x); c.fill(); var lg = c.createLinearGradient(0, y, 0, FL); lg.addColorStop(0, 'rgba(' + P.glow + ',' + (.1 + .45 * o).toFixed(3) + ')'); lg.addColorStop(1, 'rgba(255,240,200,' + (.08 + .5 * o).toFixed(3) + ')'); c.fillStyle = lg; archP(x); c.fill();
    c.save(); archP(x); c.clip(); var lw = Math.max(2, Math.round(r * (1 - o * .86)));
    [[x - r, 1], [x + r - lw, -1]].forEach(function (q) { var L = q[0], R2 = L + lw; px(L, y, lw, 80, '#6b4526'); for (var j = 0; j < lw; j += 5) px(L + j, y, 1, 80, '#5a3a1e');
      if (lw > 10) { var ix = q[1] > 0 ? L + 3 : L + 3; px(ix, y + 10, lw - 6, 24, '#5a3a1e'); px(ix + 1, y + 11, lw - 8, 22, '#7a5230'); px(ix + Math.floor((lw - 6) / 2) - 1, y + 14, 2, 16, '#5a3a1e'); px(ix + 2, y + 21, lw - 10, 2, '#5a3a1e'); px(ix, y + 42, lw - 6, 28, '#5a3a1e'); px(ix + 1, y + 43, lw - 8, 26, '#7a5230'); }
      px(L, y + 36, lw, 3, '#2f2a33'); px(L, FL - 10, lw, 3, '#2f2a33'); for (var k2 = 0; k2 < lw; k2 += 6) { px(L + k2 + 1, y + 37, 1, 1, '#a89a82'); px(L + k2 + 1, FL - 9, 1, 1, '#a89a82'); }
      px(q[1] > 0 ? R2 - 1 : L, y, 1, 80, '#2a1a0e'); if (lw > 9) { var hx = q[1] > 0 ? R2 - 6 : L + 3; c.strokeStyle = '#c8922a'; c.lineWidth = 1; c.beginPath(); c.arc(hx + 1.5, y + 48, 2.5, 0, 7); c.stroke(); px(hx, y + 44, 3, 2, '#8a6a2a'); } });
    c.restore();
    c.save(); c.globalCompositeOperation = 'lighter'; for (i = 0; i < 9; i++) { var an = Math.PI + (i + .5) * Math.PI / 9, rx = x + Math.cos(an) * (r + 1.5), ry = y + r + Math.sin(an) * (r + 1.5), gl = Math.max(0, glow + (calm ? 0 : .25 * Math.sin(T / 300 + i * 1.3))); c.fillStyle = 'rgba(' + P.glow + ',' + Math.min(1, gl).toFixed(3) + ')'; c.fillRect(rx - 1, ry - 1, i % 3 === 1 ? 2 : 1, i % 3 === 2 ? 2 : 1); c.fillRect(rx, ry - 1, 1, 3); }
    if (o > .05) { var fg = c.createRadialGradient(x, FL, 2, x, FL, 46); fg.addColorStop(0, 'rgba(255,236,190,' + (.32 * o).toFixed(3) + ')'); fg.addColorStop(1, 'rgba(255,236,190,0)'); c.fillStyle = fg; c.fillRect(x - 50, FL - 30, 100, 40); }
    c.restore(); emblem(x, y - 6, s || '', P, T / 900);
    px(x - 34, FL - 3, 68, 3, '#4a4256'); px(x - 34, FL - 3, 68, 1, '#5a5068');
  }
  /* игровой автомат: корпус, светящаяся вывеска с лампочками, экран с «демо» боя, джойстик и кнопки; рядом — экран светится ярче */
  function arcade(x, t, PL, near) {
    var T = calm ? 0 : t, y = FL - 100, ac = PL.accent || '#ED93B1', sy = FL - 72, sw = 34, sh = 26, pull = sc.arE ? Math.min(1, (performance.now() - sc.arE) / 1100) : 0;
    c.save(); c.globalCompositeOperation = 'lighter'; var fg = c.createRadialGradient(x, FL, 2, x, FL, 50); fg.addColorStop(0, 'rgba(120,200,255,' + (near ? .22 : .1) + ')'); fg.addColorStop(1, 'rgba(120,200,255,0)'); c.fillStyle = fg; c.fillRect(x - 54, FL - 30, 108, 34); c.restore();
    px(x - 24, y + 14, 48, 86, '#241a34'); px(x - 26, y + 14, 4, 86, '#18122a'); px(x + 22, y + 14, 4, 86, '#18122a'); px(x - 26, y + 30, 4, 50, ac); px(x + 22, y + 30, 4, 50, ac);
    px(x - 26, y, 52, 16, '#18122a'); px(x - 24, y + 2, 48, 12, '#3a1450'); for (var i = 0; i < 8; i++) { var on = calm || Math.floor(T / 160 + i) % 3 !== 0; px(x - 22 + i * 6, y + 3, 2, 2, on ? '#ffd34d' : '#5a4a20'); px(x - 22 + i * 6, y + 11, 2, 2, on ? '#ff6ab5' : '#5a2040'); }
    px(x - 14, y + 6, 4, 4, '#5DCAA5'); px(x - 8, y + 6, 4, 4, '#FAC775'); px(x - 2, y + 6, 4, 4, '#E24B4A'); px(x + 4, y + 6, 4, 4, '#85B7EB'); px(x + 10, y + 6, 4, 4, '#ED93B1');
    px(x - sw / 2 - 3, sy - 3, sw + 6, sh + 6, '#0c0a14'); px(x - sw / 2, sy, sw, sh, near ? '#10223a' : '#0a1424');
    c.save(); c.beginPath(); c.rect(x - sw / 2, sy, sw, sh); c.clip();
    for (var st2 = 0; st2 < 7; st2++) px(x - sw / 2 + ((st2 * 11 + T / 60) % sw), sy + 3 + st2 * 3, 1, 1, 'rgba(255,255,255,.5)');
    px(x - sw / 2, sy + sh - 5, sw, 5, '#2a2040'); var hb = Math.abs(Math.sin(T / 300)) * 2; px(x - 11, sy + sh - 12 - hb, 4, 7, '#5DCAA5'); px(x - 10, sy + sh - 15 - hb, 3, 3, '#f2c4a0');
    var mb = Math.sin(T / 400) * 1.5; px(x + 4, sy + sh - 14 + mb, 9, 9, '#E24B4A'); px(x + 5, sy + sh - 12 + mb, 2, 2, '#fff'); px(x + 9, sy + sh - 12 + mb, 2, 2, '#fff'); px(x + 4, sy + 3, 9, 2, '#E24B4A'); px(x + 4, sy + 3, Math.round(9 * (.5 + .5 * Math.sin(T / 1300))), 2, '#5DCAA5');
    if (Math.floor(T / 500) % 2 && !pull) { px(x - 9, sy + 6, 18, 1, '#ffd34d'); }
    for (var l = 0; l < sh; l += 2) px(x - sw / 2, sy + l, sw, 1, 'rgba(0,0,0,.25)');
    if (pull) { c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(200,240,255,' + (pull * .8).toFixed(2) + ')'; c.fillRect(x - sw / 2, sy, sw, sh); }
    c.restore();
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(120,200,255,' + (near ? .2 : .08) + ')'; c.fillRect(x - sw / 2 - 6, sy - 6, sw + 12, sh + 12); if (pull) { var sp = c.createRadialGradient(x, sy + sh / 2, 1, x, sy + sh / 2, 30 + pull * 30); sp.addColorStop(0, 'rgba(220,245,255,' + (.6 * pull).toFixed(2) + ')'); sp.addColorStop(1, 'rgba(220,245,255,0)'); c.fillStyle = sp; c.fillRect(x - 70, sy - 50, 140, 130); } c.restore();
    px(x - 26, FL - 44, 52, 6, '#3a2a50'); px(x - 26, FL - 44, 52, 1, '#5a4a70'); px(x - 14, FL - 50, 2, 6, '#888'); px(x - 16, FL - 53, 6, 5, '#E24B4A'); px(x - 2, FL - 46, 4, 2, '#FAC775'); px(x + 5, FL - 46, 4, 2, '#5DCAA5'); px(x + 12, FL - 46, 4, 2, '#85B7EB');
    px(x - 4, FL - 30, 8, 10, '#18122a'); px(x - 1, FL - 28, 2, 5, Math.floor(T / 400) % 2 ? '#ff9a3a' : '#c8622a'); px(x - 24, FL - 4, 48, 4, '#18122a');
  }
  /* дверь экзамена: каменная арка, тёмно-красные створки с железом, печать, факелы; открывается, когда подходишь */
  function examDoor(x, o, PL, t) {
    var hh = 80, wd = 50, y = FL - hh, r = wd / 2, i;
    px(x - 33, y - 12, 66, hh + 12, '#3b3442'); px(x - 33, y - 12, 66, 3, '#5a5266'); for (i = 0; i < 7; i++) px(x - 31 + i * 9, y - 10 + (i % 2), 8, 6, i % 2 ? '#4a4256' : '#544b62');
    var arch = function () { c.beginPath(); c.moveTo(x - r, FL); c.lineTo(x - r, y + r); c.arc(x, y + r, r, Math.PI, 0); c.lineTo(x + r, FL); c.closePath(); };
    c.fillStyle = '#07050c'; arch(); c.fill(); c.fillStyle = 'rgba(255,140,90,' + (.22 * o).toFixed(3) + ')'; arch(); c.fill();
    c.save(); arch(); c.clip(); var lw = Math.max(2, Math.round(r * (1 - o * .86)));
    [[x - r, 1], [x + r - lw, -1]].forEach(function (q) { px(q[0], y, lw, hh, '#5a2620'); for (var j = 1; j < 4; j++) px(q[0] + j * 6 * (q[1] > 0 ? 1 : -1) + (q[1] > 0 ? 0 : lw - 1), y, 1, hh, '#3e1915'); px(q[0], y + 22, lw, 3, '#2b2329'); px(q[0], FL - 20, lw, 3, '#2b2329'); for (var k = 2; k < lw - 1; k += 6) { px(q[0] + k, y + 23, 1, 1, '#9a90a2'); px(q[0] + k, FL - 19, 1, 1, '#9a90a2'); } px(q[0] + (q[1] > 0 ? lw - 1 : 0), y, 1, hh, '#2a100d'); if (lw > 9) { px(q[0] + (q[1] > 0 ? lw - 7 : 4), y + hh / 2 + 4, 3, 3, '#c8922a'); px(q[0] + (q[1] > 0 ? lw - 6 : 5), y + hh / 2 + 7, 1, 3, '#c8922a'); } });
    c.restore(); c.strokeStyle = '#2a2430'; c.lineWidth = 2; arch(); c.stroke();
    px(x - 5, y - 13, 10, 9, '#c8922a'); px(x - 3, y - 11, 6, 5, '#8a1f22'); px(x - 1, y - 10, 2, 3, '#f0c060');
    [x - 40, x + 37].forEach(function (tx, n) { px(tx, FL - 52, 3, 12, '#6b4526'); px(tx - 1, FL - 53, 5, 2, '#3a2412'); var f = Math.sin(t / 90 + n * 2); px(tx - 1, FL - 60 - f, 5, 7, '#ff9a1f'); px(tx, FL - 58 - f, 3, 4, '#ffe28a'); c.fillStyle = 'rgba(255,170,80,.08)'; c.fillRect(tx - 12, FL - 72, 27, 30); });
    px(x - 30, FL - 3, 60, 3, '#4a4256');
  }
  /* уход из библиотеки: дошёл до двери — створки открываются, ты заходишь в темноту, свет гаснет */
  function exitLib(s) { if (sc.ex) return; sc.ex = performance.now(); sc.walk = 0; held = {}; hero.to = null; hero.dir = -1; snd.door(); }
  function doorFx(t, dt, s) {
    var now = performance.now();
    if (!sc.ex && !sc.inA && sc.walk && hero.x <= 52 && held.l) exitLib(s);
    if (sc.inA) { var k = (now - sc.inA) / 900; if (k < 1) { c.fillStyle = 'rgba(5,4,10,' + Math.max(0, 1 - k * 1.6).toFixed(3) + ')'; c.fillRect(16, FL - 76, 48, 76); } else { sc.inA = 0; sc.walk = 1; } }
    if (!sc.ex) return; var e = now - sc.ex;
    if (e < 1300) { hero.x += (40 - hero.x) * Math.min(1, dt * .008); hero.mv = e < 650 && Math.abs(hero.x - 40) > 1.5; hero.dz = Math.max(0, Math.min(1, (e - 550) / 600)); }
    var a = Math.max(0, Math.min(1, (e - 500) / 600)); c.fillStyle = 'rgba(5,4,10,' + a.toFixed(3) + ')'; c.fillRect(16, FL - 76, 48, 76);
    if (e > 1150) { c.fillStyle = 'rgba(6,4,14,' + Math.min(1, (e - 1150) / 400).toFixed(3) + ')'; c.fillRect(cam - 10, 0, W + 20, 400); }
    if (e > 1600 && !sc.exDone) { sc.exDone = 1; G._from = s; R.go('#/hall'); }
  }
  function altar(x, t, PL) {
    px(x - 13, FL - 30, 26, 30, '#4d4858'); px(x - 13, FL - 30, 26, 2, '#6a6478'); px(x - 17, FL - 6, 34, 6, '#3d3946'); px(x - 18, FL - 36, 36, 7, '#6a6478'); px(x - 18, FL - 36, 36, 1, '#8b85a0');
    for (var i = 0; i < 3; i++) px(x - 8 + i * 7, FL - 24, 3, 14, 'rgba(0,0,0,.25)');
    var a = .25 + .15 * Math.sin(t / 500); c.save(); c.globalCompositeOperation = 'lighter'; var g = c.createRadialGradient(x, FL - 44, 2, x, FL - 44, 34); g.addColorStop(0, 'rgba(255,225,150,' + a.toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = g; c.fillRect(x - 40, FL - 80, 80, 70); c.restore();
    px(x - 14, FL - 45, 13, 9, '#efe6d8'); px(x + 1, FL - 45, 13, 9, '#e3d8c2'); px(x - 1, FL - 46, 2, 10, '#8a6d4b'); for (var l = 0; l < 3; l++) { px(x - 12, FL - 43 + l * 2, 9, 1, '#b9ab90'); px(x + 3, FL - 43 + l * 2, 9, 1, '#b9ab90'); }
    var y = FL - 54 + Math.sin(t / 600) * 2; px(x - 1, y, 2, 2, '#FAC775');
  }
  function tOpen(s) { return C.S[s].open.filter(function (o) { return o.more; }); }
  function tcfg(s) {
    st.tut = st.tut || {}; var all = C.S[s].topics.map(function (t) { return t.n; }), m = st.tut[s];
    if (!m) m = st.tut[s] = { t: s === 'arch' ? all.filter(function (n) { return n >= 6; }) : all, m: 'test', n: 20 };
    m.t = (m.t || []).filter(function (n) { return all.indexOf(n) >= 0; }); if (!m.t.length) m.t = all;   /* тем стало меньше (философия: 16 → 15) — убираем несуществующие */
    if (!tOpen(s).length) m.m = 'test'; if (!C.S[s].q.length) m.m = 'open'; return m;
  }
  function ranges(a) { a = a.slice().sort(function (x, y) { return x - y; }); var o = [], i = 0; while (i < a.length) { var j = i; while (j + 1 < a.length && a[j + 1] === a[j] + 1) j++; o.push(j > i + 1 ? a[i] + '–' + a[j] : j > i ? a[i] + ', ' + a[j] : '' + a[i]); i = j + 1; } return o.join(', '); }
  var TM = { test: 'тесты', open: 'открытые', mix: 'тесты и открытые' };
  /* база и доп: «сначала база» — доп подмешивается, когда база пройдена; «база + доп» — сразу всё, замок доп-полок снят; «только доп» — одни доп-вопросы */
  var TD = { base: 'сначала база', mix: 'база + доп', dop: 'только доп' }, TDH = { base: 'Только база, пока не выучишь 90% базы. Потом репетитор сам переключится на «база + доп». Доп-полки в библиотеке открыты всегда — бери вручную.', mix: 'База и доп вперемешку, но база чаще: примерно 7 вопросов из 10 — база, 3 — доп.', dop: 'Только доп-вопросы — когда база уже выучена и хочется нового.' };
  function hasD(s) { return C.S[s].q.some(function (q) { return q.dop; }); }
  function tdesc(s) { var m = tcfg(s), n = C.S[s].topics.length; return (m.t.length === n ? 'все темы' : m.t.length ? (m.t.length > 1 ? 'темы ' : 'тема ') + ranges(m.t) : 'темы не выбраны') + ' · ' + TM[m.m] + (hasD(s) && m.m !== 'open' ? ' · ' + TD[m.d || 'base'] : '') + (m.nr ? ' · без повторов' : ''); }
  /* шестерёнка у облака: какие темы и какие вопросы даёт репетитор */
  G.tutSet = function (s) {
    var m = tcfg(s), sh = C.S[s].topics, hasO = tOpen(s).length > 0, hasT = C.S[s].q.length > 0, N = [10, 20, 30, 50];
    var d = board('Что даёт ' + ({ phil: 'репетитор философии', cpp: 'репетитор C++', ict: 'репетитор ИКТ', arch: 'репетитор архитектуры', io: 'репетитор ИО' }[s] || 'репетитор'), '<div class="rc"><div><div class="lv">' + sh.map(function (f) { return '<button data-t="' + f.n + '"><i></i><span>' + f.n + '. ' + esc(f.t) + '</span></button>'; }).join('') + '</div></div><div class="rs"><p>Темы</p><div class="pcs"><button class="chip" data-all="1">все</button><button class="chip" data-all="0">убрать все</button>' + (s === 'arch' ? '<button class="chip" data-all="rk2">РК2: 6–15</button>' : '') + '</div>' + (hasO && hasT ? '<p>Какие вопросы</p><div class="pcs">' + ['test', 'open', 'mix'].map(function (k) { return '<button class="chip" data-m="' + k + '">' + TM[k] + '</button>'; }).join('') + '</div>' : '') + (hasT && hasD(s) ? '<p>База и доп</p><div class="pcs">' + ['base', 'mix', 'dop'].map(function (k) { return '<button class="chip" data-d="' + k + '">' + TD[k] + '</button>'; }).join('') + '</div><p class="mut tdh"></p>' : '') + '<p>Вид доски</p><label class="nrw"><input type="checkbox" data-pl> <b>Платонус</b> — доска с вопросом выглядит как окно теста в Платонусе: белая карточка, вопрос жирным, варианты в полосатой таблице с кружками. Репетитор объясняет как обычно.</label><p>Повторы</p><label class="nrw"><input type="checkbox" data-nr> <b>Без повторов</b> — каждый раз новые вопросы: сначала те, что ещё не видел, потом те, что видел давно всех. Ошибки в этом заходе не возвращаются. Чтобы пройти все вопросы подряд, а не крутиться вокруг красных и жёлтых.</label><p>Сколько за раз</p><div class="pcs">' + N.map(function (n) { return '<button class="chip" data-n="' + n + '">' + n + '</button>'; }).join('') + '</div><p class="tsm"></p><button class="btn p w contb" data-o="go">Начать</button><button class="btn w contb" data-o="ok">Сохранить</button></div></div>');
    d.classList.add('wide');
    var upd = function () { $$('[data-t]', d).forEach(function (b) { b.setAttribute('aria-pressed', m.t.indexOf(+b.getAttribute('data-t')) >= 0); }); $$('[data-m]', d).forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-m') === m.m); }); $$('[data-n]', d).forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-n') === m.n); }); $$('[data-d]', d).forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-d') === (m.d || 'base')); }); var th = $('.tdh', d); if (th) th.textContent = TDH[m.d || 'base']; var p = tpool(s), nv = function (a) { return a.filter(function (q) { return !st.c[q.id]; }).length; }; $('[data-nr]', d).checked = !!m.nr; $('.tsm', d).textContent = 'Будет: ' + tdesc(s) + '. В этих темах тестов ' + p.T.length + (hasO ? ', открытых ' + p.O.length : '') + '.' + (m.nr ? ' Ещё не видел: ' + (m.m !== 'open' ? nv(p.T) + ' тестов' : '') + (m.m !== 'test' && hasO ? (m.m === 'mix' ? ', ' : '') + nv(p.O) + ' открытых' : '') + '.' : ''); $('[data-o="go"]', d).disabled = !m.t.length; var g = sc && sc.tc && $('[data-go] span', sc.tc); if (g) g.textContent = tdesc(s); C.save(); };
    U.on('[data-t]', function (b) { var t = +b.getAttribute('data-t'), i = m.t.indexOf(t); if (i < 0) m.t.push(t); else m.t.splice(i, 1); snd.pick(); upd(); }, d);
    U.on('[data-all]', function (b) { var v = b.getAttribute('data-all'); m.t = v === '1' ? sh.map(function (f) { return f.n; }) : v === 'rk2' ? sh.map(function (f) { return f.n; }).filter(function (n) { return n >= 6; }) : []; upd(); }, d);
    U.on('[data-m]', function (b) { m.m = b.getAttribute('data-m'); upd(); }, d); U.on('[data-d]', function (b) { m.d = b.getAttribute('data-d'); snd.pick(); upd(); }, d); $('[data-pl]', d).checked = !!st.set.pl; $('[data-pl]', d).onchange = function () { st.set.pl = this.checked ? 1 : 0; C.save(); snd.pick(); plMode(); }; $('[data-nr]', d).onchange = function () { m.nr = this.checked ? 1 : 0; snd.pick(); upd(); }; U.on('[data-n]', function (b) { m.n = +b.getAttribute('data-n'); upd(); }, d);
    var tl = DD.createElement('div'); tl.className = 'tsel'; var tcard = function (z) { return '<button data-tu="' + z[0] + '"><canvas width="56" height="72"></canvas><span>' + esc(z[1]) + '</span></button>'; }; tl.innerHTML = '<p><b>Репетитор</b> <span class="tr">— можно сменить в любой момент</span></p>' + (function () { var cur0 = tutorOf(s, (st.tutor || {})[s]), more = [], h = [['f', 'Девушки'], ['m', 'Парни и роботы']].map(function (gp) { var L = (window.TUTOR_LIST || []).filter(function (z) { return z[2] === gp[0]; }), top = L.filter(function (z, i) { return i < 3 || z[0] === cur0; }); more = more.concat(L.filter(function (z) { return top.indexOf(z) < 0; })); return '<p class="tgp">' + gp[1] + '</p><div class="mec">' + top.map(tcard).join('') + '</div>'; }).join(''); return h + (more.length ? '<button class="btn tmb" onclick="var m=this.nextElementSibling;m.hidden=!m.hidden;this.textContent=m.hidden?\'Ещё \u2193 (' + more.length + ')\':\'Скрыть \u2191\'">Ещё ↓ (' + more.length + ')</button><div class="mec tmore" hidden>' + more.map(tcard).join('') + '</div>' : ''); })(); $('.rs', d).appendChild(tl);
    var tdraw = function () { var cur = tutorOf(s, (st.tutor || {})[s]); $$('[data-tu]', d).forEach(function (b) { var k = b.getAttribute('data-tu'), cv = b.querySelector('canvas'), x = cv.getContext('2d'); b.classList.toggle('on', k === cur); x.imageSmoothingEnabled = false; x.clearRect(0, 0, cv.width, cv.height); drawTutorAny(x, k, performance.now(), 28, 68, 1.9, false, {}); }); };
    U.on('[data-tu]', function (b) { st.tutor = st.tutor || {}; st.tutor[s] = b.getAttribute('data-tu'); C.save(); snd.pick(); tdraw(); }, d); tdraw(); setTimeout(tdraw, 500); setTimeout(tdraw, 1500);
    pick(d, function (o) { if (o === 'go') G.tut(s); }); upd();
  };
  function tpool(s) { var m = tcfg(s), inT = function (q) { return m.t.indexOf(q.t) >= 0; }; var dO = F.dopAuto(s), bD = F.baseDone(s); return { T: C.S[s].q.filter(function (q) { return inT(q) && (m.d === 'dop' ? !!q.dop : m.d === 'mix' || !q.dop); }), O: tOpen(s).filter(inT) }; }
  /* «Начать» у репетитора: сначала ошибки, потом новые, потом пора повторить, потом остальное */
  G.tut = function (s) {
    var m = tcfg(s), p = tpool(s), now = Date.now(), n = m.n || 20, rank = function (q) { var k = st.c[q.id]; return !k ? 1 : k.err ? 0 : k.due <= now ? 2 : 3; }, ord = function (a) { return C.shuf(a).sort(function (x, y) { return rank(x) - rank(y); }); }, qs;
    if (!m.t.length) return G.tutSet(s);
    /* v110: «сначала база» — пока не выучено 90% базы, только база; дальше репетитор сам переключается на «база + доп» */
    var B0 = F.all(s, 'test'); if ((m.d || 'base') === 'base' && hasD(s) && B0.length && F.okn(B0) >= B0.length * .9) { m.d = 'mix'; C.save(); p = tpool(s); setTimeout(function () { snd.up(1); U.toast('🎉 Выучено 90% базы — репетитор теперь даёт «база + доп»'); }, 600); }
    /* v106: тесты у репетитора — тем же «броском удачи», что и обход: новые чаще всего, красные/жёлтые редко, зелёные почти никогда, похожие — изредка */
    var inT = {}, luck = function (k) { return F.luck(s, k, function (q) { return inT[q.id]; }); }; p.T.forEach(function (q) { inT[q.id] = 1; });
    /* «без повторов»: сначала ни разу не виденные, потом те, что видел давнее всех — так по кругу проходятся все вопросы */
    if (m.nr) { var fr = function (a) { var u = C.shuf(a.filter(function (q) { return !st.c[q.id]; })), o = C.shuf(a.filter(function (q) { return st.c[q.id]; })).sort(function (x, y) { return (st.c[x.id].seen || 0) - (st.c[y.id].seen || 0); }); return u.concat(o); }; luck = function (k) { return fr(p.T).slice(0, k); }; ord = fr; }
    /* «база + доп»: база попадается чаще — примерно 7 из 10 тестов база, 3 доп */
    if (m.d === 'mix') { var TB = p.T.filter(function (q) { return !q.dop; }), TD2 = p.T.filter(function (q) { return q.dop; }); if (TB.length && TD2.length) luck = function (k) {
      var sub = function (a, x) { if (x <= 0) return []; if (m.nr) return ord(a).slice(0, x); var h = {}; a.forEach(function (q) { h[q.id] = 1; }); return F.luck(s, x, function (q) { return h[q.id]; }); };
      var kb = Math.round(k * .7), a = sub(TB, kb), b = sub(TD2, k - a.length); if (a.length + b.length < k) { var u = {}; a.forEach(function (q) { u[q.id] = 1; }); a = a.concat(sub(TB.filter(function (q) { return !u[q.id]; }), k - a.length - b.length)); }
      return C.shuf(a.concat(b)); }; }
    if (m.m === 'open' || !p.T.length) qs = ord(p.O).slice(0, n);
    else if (m.m === 'test' || !p.O.length) qs = luck(n);
    else { var k = Math.max(1, Math.round(n / 4)), O = ord(p.O).slice(0, k), T = luck(n - O.length); qs = []; T.forEach(function (q, i) { qs.push(q); if (i % 3 === 2 && O.length) qs.push(O.shift()); }); qs = qs.concat(O); }
    if (!qs.length) return U.toast('В этих темах вопросов нет');
    G.walk(s, qs, 'Репетитор: ' + tdesc(s), 0, m.nr);
  };
  /* алтарь: силлабус только по УМКД. Тема → суть и лекция → (лабораторная и СРО) (вопросы) */
  G.alt = function (s) {
    var D = C.S[s], Y = D.syl || [], li = function (x) { return '<li>' + esc(x) + '</li>'; };
    var TT = Y.length ? Y.map(function (y) { return D.topics.filter(function (t) { return t.n === y.n; })[0] || { n: y.n, t: y.lec ? y.lec.t : 'Тема ' + y.n }; }) : D.topics;
    var html = TT.map(function (t) {
      var y = Y.filter(function (z) { return z.n === t.n; })[0];
      if (!y || !y.lec) return '<details class="alt"><summary><b>' + t.n + '.</b> ' + esc(t.t) + '</summary></details>';
      var en = s === 'cpp';
      return '<details class="alt"><summary><b>' + t.n + '.</b> ' + esc(en || s === 'ict' && false ? t.t : y.lec.t) + '</summary><div class="ain">'
        + (en ? '<p class="gl"><i>' + esc(y.lec.t) + '</i></p>' : '') + (y.lec.goal ? '<p><b>' + (en ? 'Goal.' : 'Суть.') + '</b> ' + esc(y.lec.goal) + '</p>' : '') + (y.lec.th.length ? '<p><b>' + (en ? 'Main points of the lecture:' : s === 'ict' ? 'Главное:' : s === 'phil' ? 'Что в теме:' : 'Что в лекции:') + '</b></p><ul>' + y.lec.th.map(li).join('') + '</ul>' : '')
        + (y.lab || y.sro ? '<details><summary>' + (y.sro ? 'Лабораторная и СРО' : 'Лабораторная') + '</summary>' + (y.lab ? '<p><b>' + (en ? 'Lab ' : 'Лабораторная работа № ') + t.n + '. ' + esc(y.lab.t) + '</b></p><p><b>' + (en ? 'Lab objective:' : 'Цель:') + '</b> ' + esc(y.lab.goal) + '</p><p><b>' + (en ? 'Main activity:' : 'Что делают:') + '</b> ' + esc(y.lab.act) + '</p>' : '') + (y.sro ? '<p><b>СРО:</b> ' + esc(y.sro.task) + '</p><p><b>Форма отчётности:</b> ' + esc(y.sro.form) + '</p>' : '') + '</details>' : '')
        + (y.qs && y.qs.length ? '<details><summary>Вопросы к экзамену (' + y.qs.length + ')</summary><ol>' + y.qs.map(li).join('') + '</ol></details>' : '')
        + '</div></details>';
    }).join('');
    board('Силлабус: ' + C.name[s], (Y.length ? '' : '<p class="gl">УМКД этого предмета ещё не загружен.</p>') + '<div class="alts">' + html + '</div>').classList.add('wide');
  };
  /* ---------- холл ---------- */
  G.hall = function () {
    if (C.main.indexOf(st.room.cur) < 0) st.room.cur = C.main[0];
    if (!G._boot) { G._boot = 1; var g0 = C.main.filter(function (s) { var m = norm(s); return m && m.left > 0; }).sort(function (a, b) { return C.left(a) - C.left(b); })[0] || st.room.cur; G._in = g0; return R.go('#/f/' + g0); }
    MOOD.scene('hall');
    var X = [220, 332, 444, 556, 668], w = 910, xw = 140, nb = C.plan().b.filter(function (b) { return b.t === 'rand' && !F.bdone(b); })[0], er = C.main.reduce(function (n, s) { return n + F.errs(s).length; }, 0), todo = C.plan().b.filter(function (b) { return !b.opt; }), td = todo.filter(F.bdone).length, sk = C.streak();
    scene({ w: w, walk: 1, spots: [], row: 0, esc: function () { R.go('#/f/' + st.room.cur); } }); hud('в зал', 'Холл', sk ? plural(sk, 'день', 'дня', 'дней') + ' подряд' : ''); tipEl(); var go1 = C.main.filter(function (s) { var m = norm(s); return m && m.left > 0; }).sort(function (a, b) { return C.left(a) - C.left(b); })[0]; if (go1 && (st.room.hd !== C.day() || !norm(st.room.cur) || !norm(st.room.cur).left)) st.room.cur = go1; st.room.hd = C.day(); hero.x = X[Math.max(0, C.main.indexOf(st.room.cur))]; sage.x = -999; if (G._from) { var fi = C.main.indexOf(G._from); G._from = null; if (fi >= 0) { hero.x = X[fi]; sc.hout = { x: X[fi], t0: performance.now() }; } }
    var ow = { x0: xw - 26, x1: xw + 26, y0: FL - 92, y1: FL, at: xw, tip: 'Гардероб: выбрать и переодеть героя', f: function () { G.me(); } };
    sc.spots.push(ow); label(xw, 98, 'Гардероб<span>мой герой</span>', function () { goSpot(ow); });
    C.main.forEach(function (s, i) { var f = function () { if (sc.hin) return; snd.door(); st.room.cur = s; sc.hin = { x: X[i], t0: performance.now(), go: function () { G._in = s; R.go('#/f/' + s); } }; sc.walk = 0; held = {}; }, o = { x0: X[i] - 36, x1: X[i] + 36, y0: FL - 72, y1: FL, at: X[i], tip: C.name[s] + ': войти', f: f }; sc.spots.push(o); label(X[i], 30, '<em>' + (i + 1) + '</em>' + C.name[s] + '<span>' + F.pct(F.all(s, 'test')) + '%' + (norm(s) ? norm(s).left ? ' · сегодня ' + norm(s).left : ' · ✓' : '') + '</span><span class="d">' + (F.when(s) || '') + '</span>', function () { goSpot(o); }, 'sptag').style.setProperty('--sc', 'rgb(' + (LC[s] || '255,220,150') + ')'); });
    var spGo = function () { if (sc.spE || sc.spX) return; sc.spE = performance.now(); sc.spGo = 0; sc.walk = 0; held = {}; hero.to = null; if (window.MOOD) MOOD.sfx.coin(); }, ospc = { x0: 16, x1: 64, y0: FL - 64, y1: FL, at: 40, tip: 'Компьютер: открыть StudyPlay', f: spGo }; sc.spots.push(ospc); label(40, 112, 'StudyPlay<span>расписание · оценки</span>', function () { goSpot(ospc); });
    calInit(null); var oc = { x0: 792, x1: 820, y0: 46, y1: 84, at: 790, tip: 'Календарь: сколько дней до экзаменов', f: function () { G.cal(); } }; sc.spots.push(oc);
    var xd = 760, o3 = { x0: xd - 40, x1: xd + 40, y0: 150, y1: FL, at: xd, tip: 'Стол: план, ошибки, итоги, отдых, настройки', f: function () { G.desk(er); } }; sc.spots.push(o3); label(xd, 120, 'Стол<span>план · ошибки · итоги</span>', function () { goSpot(o3); });
    var xk = 862, ok5 = { x0: xk - 30, x1: xk + 30, y0: 120, y1: FL, at: xk, tip: 'Курсы C++: видеоуроки', f: G.kursy }; sc.spots.push(ok5); label(xk, 108, 'Курсы C++<span>видеоуроки ООП</span>', function () { goSpot(ok5); }); sc.pickN = function (n) { if (C.main[n]) { snd.door(); st.room.cur = C.main[n]; (st.room.hx = st.room.hx || {})[C.main[n]] = 60; R.go('#/f/' + C.main[n]); } };
    sc.draw = function (t, dt) {
      for (var i = 0; i * 480 < w; i++) { c.save(); c.translate(i * 480, 0); A.bgRoom(c, t, { theme: 'crypt' }); c.restore(); } c.fillStyle = 'rgba(120,84,40,.12)'; c.fillRect(0, 0, w, 270); var hw = (THP[theme()] || {}).wall; if (hw) { c.globalAlpha = .45; c.fillStyle = hw; c.fillRect(0, 0, w, FL); c.globalAlpha = 1; } themeDecor(t, w);
      clock(92, t); calendar(806, 52, null, t);
      if (sc.spE) { var se = performance.now() - sc.spE; hero.x += (40 - hero.x) * Math.min(1, dt * .01); hero.mv = se < 450 && Math.abs(hero.x - 40) > 1.5; hero.dir = -1; hero.pz = Math.max(0, Math.min(1, (se - 450) / 650)); if (se > 450 && !calm && Math.random() < .6) spark(hero.x + (Math.random() - .5) * 26, FOOT - 20 - Math.random() * 40, 1, 'rgb(150,210,255)');
        if (se > 1100 && !sc.spGo) { sc.spGo = 1; G.sp(function () { if (sc && !sc.name && sc.spE) { sc.spE = 0; sc.spGo = 0; sc.spX = performance.now(); } }); } }
      if (sc.spX) { var sx2 = performance.now() - sc.spX; hero.pz = Math.max(0, 1 - sx2 / 600); if (sx2 < 60) spark(40, FL - 47, 20, '#cfe8ff'); if (sx2 > 600) { hero.pz = 0; sc.spX = 0; sc.walk = 1; } }
      computer(40, t, Math.abs(hero.x - 40) < 34 || !!sc.spE, sc.spE ? Math.min(1, (performance.now() - sc.spE) / 1000) : 0);
      [206, 318, 430, 542].forEach(function (x, i) { A.torch(c, x, 130, t + i * 300); });
      wardrobe(xw, t);
      C.main.forEach(function (s, i) { var P = TP(s), n = Math.abs(hero.x - X[i]) < 26; sc.dO = sc.dO || {}; sc.dO[s] = (sc.dO[s] || 0) + (((n || (sc.hin && sc.hin.x === X[i])) ? 1 : 0) - (sc.dO[s] || 0)) * .12; hallDoor(X[i], sc.dO[s], P, t, s); });
      desk(760, t, Math.abs(hero.x - 760) < 44); tvStand(862, t, Math.abs(hero.x - 862) < 34);
      var o = act(); if (o) frameBox(o, t); sage.x = -999; var LT = C.main.reduce(function (a, z) { return a + lvl(z); }, 0); dim(.42 * (1 - LT / (C.main.length * 10))); themeTint(); themeFx(t); C.main.forEach(function (z, i) { spiritAt(t, z, X[i], FL - 118); }); body(t); if (sc.hin) { var hk = (performance.now() - sc.hin.t0) / 750; c.fillStyle = 'rgba(5,4,10,' + Math.min(1, Math.max(0, hk * 1.3 - .2)).toFixed(3) + ')'; c.save(); archP(sc.hin.x); c.clip(); c.fillRect(sc.hin.x - 32, FL - 80, 64, 80); c.restore(); hero.x += (sc.hin.x - hero.x) * .15; hero.dz = Math.max(0, Math.min(1, hk * 1.5 - .25)); if (hk > .75) { c.fillStyle = 'rgba(6,4,14,' + Math.min(1, (hk - .75) * 4).toFixed(3) + ')'; c.fillRect(cam - 10, 0, W + 20, 400); } if (hk >= 1 && !sc.hin.done) { sc.hin.done = 1; sc.hin.go(); } } if (sc.hout) { var ho = (performance.now() - sc.hout.t0) / 700; if (ho < 1) { c.fillStyle = 'rgba(5,4,10,' + (1 - ho).toFixed(3) + ')'; c.save(); archP(sc.hout.x); c.clip(); c.fillRect(sc.hout.x - 32, FL - 80, 64, 80); c.restore(); } else sc.hout = null; }
    };
    sc.enter = function () { var o = near(); if (o) goSpot(o); }; st.room.sc = 'hall';
  };

  G.desk = function (er) {
    var d = board('Стол библиотекаря', '<p class="tgp">Сегодня</p><div class="opts">' + opt('plan', 'План на сегодня', 'что осталось и огоньки') + opt('err', 'Все ошибки', er + ' — повторить') + opt('week', 'Итоги недели', 'сколько и как отвечал') + opt('goal', 'Моя цель', st.goal ? esc(st.goal).slice(0, 40) : 'зачем я учусь') + '</div>'
      + '<p class="tgp">Отдых</p><div class="opts">' + opt('br', 'Подышать минуту', 'снять напряжение') + opt('rest', 'Перерыв 5 минут', 'таймер') + '</div>'
      + '<p class="tgp">Ещё</p><div class="opts">' + opt('oop', '📘 Курс ООП в C++Builder', 'темы 7–15: теория, анимация в Builder, практика') + opt('me', 'Мой герой', 'выбрать и настроить') + opt('sync', 'Перенос прогресса', 'компьютер ↔ телефон') + opt('tour', 'Как тут всё устроено', 'короткая инструкция') + opt('#/pr', 'Прогресс') + opt('#/set', 'Настройки и даты') + opt('#/lec', 'Поиск по лекциям') + opt('#/f/io', 'ИО', 'почитать, если захочется') + '</div>');
    pick(d, function (k) { if (k === 'plan') FUN.board(); else if (k === 'err') R.go('#/e'); else if (k === 'week') G.week(); else if (k === 'goal') G.goal(); else if (k === 'br') MOOD.breathe(); else if (k === 'rest') MOOD.rest(5); else if (k === 'me') G.me(); else if (k === 'sync') G.sync(); else if (k === 'tour') G.tour(); else if (k === 'oop') location.href = 'oop/'; else R.go(k); });
  };
  /* итоги недели: ответы по дням, точность, серия */
  G.week = function () {
    var dd = new Date(), days = [], N = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб']; dd.setDate(dd.getDate() - 6); for (var i = 0; i < 7; i++) { var x = st.days[C.day(dd)] || { n: 0, ok: 0 }; days.push({ d: N[dd.getDay()], n: x.n || 0, ok: x.ok || 0, today: i === 6 }); dd.setDate(dd.getDate() + 1); }
    var mx = Math.max(10, Math.max.apply(null, days.map(function (z) { return z.n; }))), tot = days.reduce(function (a, z) { return a + z.n; }, 0), ok = days.reduce(function (a, z) { return a + z.ok; }, 0), act = days.filter(function (z) { return z.n; }).length, best = days.reduce(function (a, z) { return z.n > a.n ? z : a; }, days[0]);
    var msg = !tot ? 'На этой неделе пока тихо. Начни с одного обхода — это 5 минут.' : act >= 5 ? 'Ты занимался ' + act + ' дней из 7 — это и есть секрет: понемногу, но часто.' : 'Ты занимался ' + act + ' ' + plural(act, 'день', 'дня', 'дней').replace(/^\d+ /, '') + '. Попробуй добавить ещё пару коротких дней — память любит регулярность.';
    board('Итоги недели', '<div class="wk">' + days.map(function (z) { var h = Math.round(z.n / mx * 100), p = z.n ? Math.round(z.ok / z.n * 100) : 0; return '<div class="wkd' + (z.today ? ' on' : '') + '"><em>' + (z.n || '') + '</em><i style="height:' + Math.max(2, Math.round(h * 1.2)) + 'px"><b style="height:' + p + '%"></b></i><span>' + z.d + '</span></div>'; }).join('') + '</div>'
      + '<p>Ответов: <b>' + tot + '</b> · верно: <b>' + (tot ? Math.round(ok / tot * 100) : 0) + '%</b> · серия: <b>' + plural(C.streak(), 'день', 'дня', 'дней') + '</b>' + (best.n ? ' · лучший день: <b>' + best.d + '</b>' : '') + '</p><p class="mut">' + msg + '</p><p class="mut sm">Зелёная часть столбика — верные ответы.</p>');
  };
  /* моя цель: человек, который помнит «зачем», учится охотнее */
  G.goal = function () {
    var d = board('Моя цель', '<p class="mut">Напиши, зачем ты учишься. Например: «сдать сессию без пересдач и поехать летом отдыхать». Я напомню, когда будет тяжело.</p><textarea id="gl" rows="3" maxlength="160" style="width:100%">' + esc(st.goal || '') + '</textarea><div class="opts">' + opt('save', 'Сохранить') + '</div>');
    var gv = st.goal || ''; $('#gl', d).oninput = function () { gv = this.value; }; pick(d, function () { st.goal = gv.trim(); C.save(); U.toast(st.goal ? 'Цель сохранена. Ты справишься.' : 'Цель убрана.'); });
  };

  /* ---------- класс: доска и вопрос ---------- */
  var ALL = [['e', 'Объясни', 'KeyE'], ['g', 'Google', 'KeyG'], ['l', 'Лекция', 'KeyL'], ['n', 'Заметка', 'KeyN'], ['p', 'Перевод', 'KeyP'], ['r', 'Показать', 'KeyR']], LT = { e: 'E', g: 'G', l: 'L', n: 'N', p: 'P', r: 'R' }, TOOLS = ALL, SP = 50;
  function canTry(q) { return !!q && !!q.v && (ls.s === 'cpp' || ls.s === 'arch') && U.hasDemo(ls.s, q); }
  var ls = null;
  function Q() { var x = ls.S.it[ls.S.i]; return x ? C.S[ls.s].by[x.id] || ls.S.extra : null; }
  G.lesson = function (s) {
    R.sync(s); var cf = R.conf(s), S = cf.sets[cf.mode]; if (needTrip(S)) return trip(s); var old = ls && ls.S === S ? ls : null, keep = ls && ls.s === s && ls.S === S && sc && sc.klass; st.room.cur = s;
    if (!S.exam && !S.les) { S.les = 1; } if (!keep) { ls = { s: s, S: S, best: old ? old.best : 0, combo: old ? old.combo : 0, fly: [], lit: 0 }; room(s); }
    clearInterval(ls.h); if (S.exam && !S.over) { var tick = function () { var l = Math.ceil((S.exam - Date.now()) / 1000), e = $('.clock'); if (l <= 0) return finish(); if (e) e.textContent = Math.floor(l / 60) + ':' + ('0' + l % 60).slice(-2); }; ls.h = setInterval(tick, 500); }
    ask();
  };
  /* где стоял в библиотеке — чтобы при новом входе появиться там же */
  function keepX() { if (sc && sc.libS && hero) { st.room.hx = st.room.hx || {}; st.room.hx[sc.libS] = Math.round(hero.x); } }
  addEventListener('pagehide', function () { keepX(); C.save(); }); DD.addEventListener('visibilitychange', function () { if (DD.visibilityState === 'hidden') { keepX(); C.save(); } });
  G.leave = function () { keepX(); if (ls) clearInterval(ls.h); DD.body.classList.remove('plm'); };
  /* шестерёнка → «Платонус»: доска в виде окна теста Платонуса (только вид, всё остальное как обычно) */
  /* оформление для режима «Платонус»: тема карточки, размер текста, строки, шрифт — чтобы удобно читать */
  var PLT = { cls: ['Классика', 'белый, как в Платонусе', '#ffffff', '#212529', '#d71920'], soft: ['Мягкий', 'тёплый белый, глаза не устают', '#fbf8f1', '#33302a', '#c8412f'], sep: ['Сепия', 'как бумага', '#f3ead6', '#3b2f1e', '#a8432a'], mint: ['Мята', 'спокойный зелёный', '#eef7f1', '#1f3a2c', '#c0392b'], night: ['Ночной', 'тёмный, для вечера', '#1f232a', '#e8e6e3', '#e0464e'], hc: ['Контраст', 'чёрный текст, жирные линии', '#ffffff', '#000000', '#c00000'] },
    PLS = { a: ['Авто', 'как доска: крупно, сколько влезет'], l: ['Крупный', 'до 28 px'], m: ['Средний', 'до 22 px'], s: ['Как в Платонусе', 'до 17 px'] },
    PLG = { t: ['Плотно', 'больше вариантов видно сразу'], n: ['Обычно', ''], w: ['Свободно', 'строки дальше друг от друга'] },
    PLF = { r: ['Как в Платонусе', 'Roboto / Arial'], v: ['Читаемый', 'Verdana — широкие буквы'], g: ['С засечками', 'Georgia — как в книге'] };
  function plTheme() {
    var grp = function (title, key, L, def) { return '<p class="tgp">' + title + '</p><div class="pcs plo">' + Object.keys(L).map(function (k) { return '<button class="chip" data-pk="' + key + '" data-pv="' + k + '" aria-pressed="' + (k === (st.set[key] || def)) + '"><b>' + L[k][0] + '</b>' + (L[k][1] ? '<span>' + L[k][1] + '</span>' : '') + '</button>'; }).join('') + '</div>'; };
    var d = board('Оформление: Платонус', '<div class="ths plths">' + Object.keys(PLT).map(function (x) { var T = PLT[x]; return '<button data-pt="' + x + '" aria-pressed="' + (x === (st.set.plt || 'cls')) + '" style="background:' + T[2] + ';color:' + T[3] + ';box-shadow:inset 0 5px 0 ' + T[4] + '"><b>' + T[0] + '</b><span>' + T[1] + '</span></button>'; }).join('') + '</div>' + grp('Размер текста', 'pls', PLS, 'a') + grp('Строки', 'plg', PLG, 'n') + grp('Шрифт', 'plf', PLF, 'r') + '<p class="mut">Меняется только вид доски. Вопросы и объяснения репетитора — как обычно.</p><div class="opts">' + opt('off', 'Выключить вид Платонуса — вернуть обычную доску') + '</div>');
    d.classList.add('wide');
    var upd = function () { $$('[data-pt]', d).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-pt') === (st.set.plt || 'cls')); }); $$('[data-pk]', d).forEach(function (b) { var k = b.getAttribute('data-pk'); b.setAttribute('aria-pressed', b.getAttribute('data-pv') === (st.set[k] || { pls: 'a', plg: 'n', plf: 'r' }[k])); }); DD.body.classList.remove('plm'); plMode(); fit(); };
    pick(d, function (k) { if (k === 'off') { st.set.pl = 0; C.save(); plMode(); } });
    U.on('[data-pt]', function (b) { st.set.plt = b.getAttribute('data-pt'); C.save(); snd.pick(); upd(); }, d);
    U.on('[data-pk]', function (b) { st.set[b.getAttribute('data-pk')] = b.getAttribute('data-pv'); C.save(); snd.pick(); upd(); }, d);
  }
  function plMode() { var on = !!st.set.pl && !!ls && !!sc && !!sc.klass, was = DD.body.classList.contains('plm'), B = DD.body; B.classList.toggle('plm', on);
    if (on) { B.setAttribute('data-plt', st.set.plt || 'cls'); B.setAttribute('data-plg', st.set.plg || 'n'); B.setAttribute('data-plf', st.set.plf || 'r'); B.setAttribute('data-pls', st.set.pls || 'a'); } else ['data-plt', 'data-plg', 'data-plf', 'data-pls'].forEach(function (a) { B.removeAttribute(a); });
    var tb = $('[data-th]'); if (tb) tb.textContent = on ? 'Вид: ' + PLT[st.set.plt || 'cls'][0] : THEMES[theme()][0]; if (ls && $('.bb') && on !== was) { head(); fit(); } }
  /* телефон: маленькая аватарка репетитора у облачка (сцена с героями на телефоне почти не видна) */
  function tavDraw(t) { var cv = $('.tav'); if (!cv || !window.drawTutorAny || !ls) return; var x = cv.getContext('2d'); x.imageSmoothingEnabled = false; x.clearRect(0, 0, cv.width, cv.height); try { drawTutorAny(x, tutorOf(ls.s, (st.tutor || {})[ls.s]), t, 24, 57, 1.55, false, { talk: typing() }); } catch (e) {} }
  /* телефон: свайп по доске — влево следующий вопрос, вправо прошлый */
  /* телефон: высоты по настоящим краям — шапка сверху, нижняя полоса (на айфоне с отступом под «домой»), облачко над полосой */
  function mobH(bd, bu) { var tl = $('.tools'), sg = $('.sign'), bot = tl ? tl.getBoundingClientRect().top : innerHeight - 62, top = sg ? Math.max(44, sg.getBoundingClientRect().bottom + 4) : 44;
    ui.style.setProperty('--tb', Math.max(0, innerHeight - bot + 4) + 'px'); bd.style.top = top + 'px';
    var bh = bu && !bu.hidden ? bu.offsetHeight + 8 : 0; bd.style.bottom = 'auto'; bd.style.height = Math.max(200, bot - top - bh - 6) + 'px'; }
  /* телефон: доска не выше, чем нужно вопросу с вариантами, и прижата вниз — пустота уходит наверх (там видно комнату) */
  function mobShrink() { var bd = $('.bd'), b = $('.bb'); if (!bd || !b || !DD.body.classList.contains('mob') || !sc || !sc.klass) return; var H = bd.offsetHeight, br = b.getBoundingClientRect(), m = 0;
    [].forEach.call(b.children, function (c) { m = Math.max(m, c.getBoundingClientRect().bottom - br.top + b.scrollTop); }); if (b.scrollHeight > b.clientHeight + 2) return;
    var need = Math.ceil(m + (H - b.clientHeight) + parseFloat(getComputedStyle(b).paddingBottom || 0) + 6); if (need >= H - 8) return; var top = parseFloat(bd.style.top) || bd.offsetTop; bd.style.top = Math.round(top + (H - need) * 0.38) + 'px'; bd.style.height = need + 'px'; }   /* чуть выше середины свободного места: удобно читать; длинный вопрос сам займёт верх */
  function mobSwipe() { if (ui._sw) return; ui._sw = 1; var x0 = 0, y0 = 0, on = 0;
    ui.addEventListener('touchstart', function (e) { on = !!(e.target.closest && e.target.closest('.bd')) && DD.body.classList.contains('mob') && sc && sc.klass; if (on) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; } }, { passive: true });
    ui.addEventListener('touchend', function (e) { if (!on) return; on = 0; var t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.6) return; var b = $(dx < 0 ? '.arw.r' : '.arw.l'); if (b && !b.disabled) { b.click(); if (navigator.vibrate) navigator.vibrate(8); } }, { passive: true }); }
  function room(s) { st.room.sc = 's/' + s;
    scene({ w: W, still: 1, klass: 1, combo: 0, esc: function () { clearTimeout(ls.at); if (ls.S.exam && !ls.S.over) { var d = board('Пробный экзамен идёт', '<div class="opts">' + opt('a', 'Вернуться к вопросам') + opt('b', 'Закончить и узнать результат') + '</div>'); pick(d, function (k) { if (k === 'b') finish(); }); return; } if (ls.S.ret) { ls.S.i = ls.S.it.length; return next(); } R.go('#/f/' + s); }, resize: function () { sc.w = W; hero.x = 64; place(); fit(); } });
    hero.x = 64; hero.dir = 1; sc.w = W; hud('в зал', C.name[s], '', s); ui.insertAdjacentHTML('beforeend', '<div class="bd"><div class="bh"></div><div class="bb"></div></div><div class="tools">' + TOOLS.map(function (t) { return '<button data-tool="' + t[0] + '"><kbd>' + LT[t[0]] + '</kbd>' + t[1] + '</button>'; }).join('') + '</div><button class="hint0">▲ предметы</button><button class="arw l" aria-label="Прошлый вопрос">‹</button><button class="arw r" aria-label="Следующий вопрос">›</button><div class="cmb" hidden></div><canvas class="tav" width="48" height="60" aria-hidden="true"></canvas>'); mobSwipe(); $('.hint0').onclick = function () { drawer(1); this.blur(); }; $('.arw.l').onclick = function () { this.blur(); go(-1); }; $('.arw.r').onclick = function () { this.blur(); go(1); };
    sc.draw = function (t) {
      if (DD.body.classList.contains('mob')) tavDraw(t);
      var PL = walls(s, W), L = A.LP, S = ls.S, it = S.it, rx = W - 36; L.caseFrame(c, PL, -30, 66, false); L.caseFrame(c, PL, rx, 60, true);
      var good = it.filter(function (x) { return x.g === 2; }).length, bad = it.filter(function (x) { return x.g === 0; }).length, per = Math.max(1, Math.ceil(it.length / 36)), g = Math.round(good / per), b = Math.min(36, bad), hold = ls.fly.filter(function (f) { return t - f.t < 620; });
      g -= hold.filter(function (f) { return f.ok; }).length; b -= hold.filter(function (f) { return !f.ok; }).length;
      for (var r = 0; r < 4; r++) { L.books(c, PL, t, -30, 66, r, { n: 1, fill: Math.max(0, Math.min(9, g - r * 9)) }, 40 + r, false, null); L.books(c, PL, t, rx, 60, r, { fill: Math.max(0, Math.min(9, b - r * 9)) }, 900 + r, true, null); }
      /* парта с предметами */
      var n = TOOLS.length, sp = SP, dx = W / 2 - sp * (n - 1) / 2; sc.dr = (sc.dr || 0) + ((sc.open ? 1 : 0) - (sc.dr || 0)) * .2; if (sc.dr < .01) sc.dr = 0; var off = (1 - sc.dr) * 70; c.save(); c.translate(0, off); if (n && sc.dr) { var dl = dx - 34, dw = sp * (n - 1) + 68; px(dl, FL + 18, dw, 4, PL.woodL); px(dl, FL + 22, dw, 13, PL.wood); px(dl + 6, FL + 35, 5, 14, PL.woodD); px(dl + dw - 11, FL + 35, 5, 14, PL.woodD); }
      if (sc.dr) TOOLS.forEach(function (o, i) { c.save(); c.translate(dx + sp * i, FL + 18); c.scale(.72, .72); thing(o[0], 0, 0, t); c.restore(); }); c.restore();
      themeTint(); ls.lit += ((good / Math.max(1, it.length)) - ls.lit) * .03; dim(.28 * (1 - ls.lit)); sc.combo = ls.combo; themeFx(t); c.save(); c.translate(0, 18); if (ls.S.sofa) { c.save(); c.translate(74, 12); couch(0, PL.carpet); c.restore(); } wiz(t, W - 60, 1.9, typing()); if (ls.S.sofa) { c.save(); c.translate(8, -16); c.beginPath(); c.rect(0, 0, 200, 246); c.clip(); body(t); c.restore(); } else body(t); c.restore();
      ls.fly = ls.fly.filter(function (f) { var k = (t - f.t) / 620; if (k >= 1) { if (!f.done) { f.done = 1; snd.book(); spark(f.x1, f.y1, f.ok ? 14 : 6, f.ok ? '#FAC775' : '#E24B4A'); } return false; } var e = 1 - Math.pow(1 - k, 2), x = f.x0 + (f.x1 - f.x0) * e, y = f.y0 + (f.y1 - f.y0) * e - Math.sin(k * Math.PI) * 40; c.save(); c.translate(x, y); c.rotate(k * 7); c.fillStyle = f.col; c.fillRect(-5, -8, 10, 16); c.fillStyle = '#fff6da'; c.fillRect(-3, -6, 2, 12); c.restore(); if (!calm && f.ok) parts.push({ x: x, y: y, a: Math.random() * 7, v: .01, t: t, col: '#FAC775' }); return true; });
    };
  }
  function couch(x, col) { px(x - 34, FL - 44, 68, 40, col); px(x - 40, FL - 28, 12, 30, '#00000030'); px(x - 40, FL - 30, 12, 32, col); px(x + 28, FL - 30, 12, 32, col); px(x - 28, FL - 18, 56, 14, '#ffffff22'); px(x - 1, FL - 18, 1, 14, '#0004'); px(x - 34, FL + 2, 6, 5, '#3a2412'); px(x + 28, FL + 2, 6, 5, '#3a2412'); px(x - 22, FL - 34, 14, 14, '#FAC775'); }
  function thing(k, x, y, t) {
    if (k === 'e') { c.fillStyle = '#f6ecd2'; c.fillRect(x - 10, y - 18, 20, 13); c.fillRect(x - 4, y - 5, 5, 4); c.fillStyle = '#3a2412'; c.font = 'bold 11px sans-serif'; c.fillText('?', x - 3, y - 7); }
    else if (k === 'g') { px(x - 6, y - 4, 12, 4, '#6b4526'); c.fillStyle = '#85B7EB'; c.beginPath(); c.arc(x, y - 11, 8, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,' + (.4 + .3 * Math.sin(t / 400)).toFixed(2) + ')'; c.fillRect(x - 4, y - 16, 3, 3); }
    else if (k === 'c' || k === 't') { px(x - 7, y - 16, 14, 16, '#efe2c4'); px(x - 9, y - 18, 18, 4, '#d8c39a'); px(x - 9, y - 3, 18, 3, '#d8c39a'); for (var i = 0; i < 3; i++) px(x - 4, y - 12 + i * 3, 8, 1, '#8a7a5a'); px(x - 2, y - 6, 4, 4, k === 'c' ? '#D85A30' : '#1D9E75'); }
    else if (k === 'h') { px(x - 1, y - 12, 3, 12, '#caa04e'); var f = Math.sin(t / 90); px(x - 2, y - 18 - f, 5, 6, '#ff9a1f'); px(x - 1, y - 17 - f, 2, 3, '#ffe28a'); }
    else if (k === 'l') { px(x - 10, y - 8, 10, 8, '#efe6d8'); px(x, y - 8, 10, 8, '#e0d4bc'); px(x - 11, y - 1, 22, 1, '#7a1f2b'); }
    else if (k === 'n') { px(x - 6, y - 7, 8, 7, '#26355a'); c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 2, y - 7); c.lineTo(x + 8, y - 22); c.stroke(); }
    else if (k === 'p') { px(x - 9, y - 17, 18, 14, '#efe2c4'); px(x, y - 17, 9, 14, st.set.ru ? '#FAC775' : '#d8c39a'); c.fillStyle = '#2a1a0a'; c.font = 'bold 9px sans-serif'; c.fillText('A', x - 7, y - 7); c.fillText('Я', x + 1, y - 7); }
    else if (k === 'r') { px(x - 9, y - 18, 18, 14, '#2a2d38'); px(x - 7, y - 16, 14, 10, '#123c34'); px(x - 5, y - 14, 4 + Math.floor(t / 300) % 6, 1, '#5DCAA5'); px(x - 5, y - 11, 8, 1, '#5DCAA5'); px(x - 3, y - 4, 6, 4, '#3a3f52'); }
    else { px(x - 9, y - 10, 18, 10, '#8a5e34'); px(x - 9, y - 10, 18, 3, '#b08a5a'); px(x - 2, y - 8, 4, 4, '#FAC775'); }
  }
  function tools(q) { document.body.classList.toggle('on-sofa', !!(ls && ls.S.sofa)); TOOLS = live() || ls.S.sofa ? [] : ALL.filter(function (t) { return t[0] === 'r' ? canTry(q) : t[0] === 'e' ? true : t[0] === 'p' ? ls.s === 'cpp' && !!q && !!q.tr : true; }); $('.tools').innerHTML = TOOLS.map(function (t) { return '<button data-tool="' + t[0] + '"><kbd>' + LT[t[0]] + '</kbd>' + (t[0] === 'p' && st.set.ru ? 'Без перевода' : t[1]) + '</button>'; }).join(''); $$('[data-tool]').forEach(function (b) { b.onclick = function () { b.blur(); tool(b.getAttribute('data-tool')); }; }); place(); }
  function place() { var n = TOOLS.length, sp = SP, dx = W / 2 - sp * (n - 1) / 2; $$('[data-tool]').forEach(function (b, i) { b.style.left = (dx + sp * i) * K + 'px'; b.style.top = (FL + 22) * K + 'px'; b.style.width = (sp - 1) * K + 'px'; }); }
  function fit() { var bd = $('.bd'); if (!bd || calm) { fit0(); return mobShrink(); } var pr = bd.offsetParent ? bd.offsetParent.getBoundingClientRect() : null, r0 = bd.getBoundingClientRect(); if (bd._an) { bd._an.cancel(); bd._an = null; } fit0(); mobShrink(); var r1 = bd.getBoundingClientRect(); if (pr && r0.height > 20 && Math.abs(r0.bottom - r1.bottom) > 3) { bd.classList.add('anim'); var an = bd._an = bd.animate([{ bottom: (pr.bottom - r0.bottom) + 'px', offset: 0 }], { duration: 750, easing: 'cubic-bezier(.45,.05,.25,1)' }); var done = function () { if (bd._an === an) bd._an = null; if (!bd._an) bd.classList.remove('anim'); }; an.onfinish = an.oncancel = done; setTimeout(done, 800); } }
  function fit0() { var b = $('.bb'); if (!b) return; var bd = $('.bd'); var bu = $('.bub'); bd.style.maxHeight = ''; bd.classList.toggle('tall', !bu || bu.hidden); bd.style.bottom = bu && !bu.hidden ? Math.max(92 * K, 88 * K + bu.offsetHeight) + 'px' : '';
    /* телефон: доска на всю высоту до облачка; внизу одна полоса — стрелки и инструменты */
    if (DD.body.classList.contains('mob')) { mobH(bd, bu); } else bd.style.height = '';
    var cap = DD.body.classList.contains('plm') ? { l: 28, m: 22, s: 17 }[st.set.pls] || 40 : 40; var go = function (min) { for (var f = Math.min(cap, Math.max(Math.min(21, cap), K * 9.6)); f >= min; f -= 1) { b.style.fontSize = f + 'px'; if (b.scrollHeight <= b.clientHeight + 1) return true; } return false; }; if (go(17)) return; var xo = ls.S && ls.S.it[ls.S.i]; if (ls.state === 'open' && xo && xo.sh) { b.style.fontSize = Math.max(17, Math.min(22, K * 7)) + 'px'; return; } if (ls.state === 'q' || ls.state === 'open') { bd.classList.add('tall'); hush(); if (DD.body.classList.contains('mob')) mobH(bd, null); else bd.style.bottom = 14 * K + 'px'; if (go(17)) return; } go(14); b.scrollTop = 0; }
  function head() { var S = ls.S, q = Q(), T = q && C.S[ls.s].topics.filter(function (t) { return t.n === q.t; })[0]; $('.bh').innerHTML = DD.body.classList.contains('plm') ? '<span class="pln"><span class="plb">Вопрос ' + Math.min(S.i + 1, S.it.length) + '<i>▾</i></span><small>из ' + S.it.length + '</small></span><span class="tpl">' + (T ? 'тема ' + T.n + '. ' + esc(T.t) : '') + '</span><span class="clock"></span>' + (q ? U.srcHtml(q, ls.s) : '') : '<span class="tpl">' + (T ? 'тема ' + T.n + '. ' + esc(T.t) : '') + '</span><span class="clock"></span>' + (q ? U.srcHtml(q, ls.s) : '') + '<span>' + (DD.body.classList.contains('mob') ? '' : esc(S.label || '') + ' · ') + Math.min(S.i + 1, S.it.length) + ' из ' + S.it.length + '</span>'; $$('.bh [data-qm]').forEach(function (b) { b.onclick = function () { U.srcDlg(q, ls.s, !live() && (ls.state === 'rev' || (ls.state === 'tell' && ls.k > 1))); }; }); var m = $('.cmb'); m.hidden = ls.combo < 2; m.innerHTML = '<b>×' + ls.combo + '</b> подряд'; }
  function x0() { var x = ls.S.it[ls.S.i]; return x && x.gold && !x.re; }
  function live() { return ls.S.exam && !ls.S.over; }
  function ask(atEnd) {
    clearTimeout(ls.hn); ls.exp = 0; ls.opt = null; clearTimeout(ls.at); var S = ls.S, x = S.it[S.i], q = Q(); ls.steps = null; DD.body.classList.toggle('exam', !!live()); if (needTrip(S)) return trip(ls.s); if (!x) return live() ? askEnd() : end(); if (!q) { S.i++; return ask(); }
    plMode(); head(); tools(q); if (ls.lq !== x) { ls.lq = x; if (!calm && $('.bb')) $('.bb').animate([{ opacity: 0, translate: '0 10px' }, { opacity: 1, translate: '0 0' }], { duration: 280, easing: 'ease-out' }); } if (!q.v) return openQ(q, x);
    if (LES.reading(S, x, ls.s, q)) return read(q, x); if (!S.exam && x.first) x.first = 0;
    if (!x.ord || x.ord.length !== q.v.length) x.ord = C.shuf(q.v.map(function (_, i) { return i; }));
    var ru = ls.s === 'cpp' && st.set.ru, code = /```|\n/.test(q.q) && q.q.length > 60, long = q.v.some(function (v) { return v[0].length > 46 || /\n/.test(v[0]); }), done = x.a != null && !live(); ls.state = done ? 'rev' : 'q'; if (!done && ls.tx !== x) { ls.tx = x; ls.t0 = Date.now(); }
    $('.bb').innerHTML = '<div class="qa' + (code || q.img ? ' side' : '') + (done || (!live() && (x.told || ((ls.S.sofa || x.tell) && !x.self && x.a == null))) ? ' cmp' : '') + '"><div class="qt">' + (q.nt ? '<span class="plnt" title="' + esc(q.nt) + '">⚠ не точно</span>' : '') + U.txt(q.q) + (ru && q.tr ? '<span class="tr">' + U.txt(q.tr) + '</span>' : '') + (q.img ? '<img class="qi" alt="Рисунок к вопросу" src="' + esc(q.img) + '">' : '') + '</div><div class="as' + (long || code || q.img ? '' : ' two') + '">' + x.ord.map(function (k, i) { var v = q.v[k], cl = done ? (k === 0 ? ' ok' : k === x.a ? ' no' : ' off') : live() && x.a === k ? ' sel' : ''; return '<button class="pl' + cl + '" data-a="' + k + '"' + (done ? ' disabled' : '') + '><i>' + (i + 1) + '</i><span>' + U.txt(v[0]) + (ru && v[1] ? '<span class="tr">' + esc(v[1]) + '</span>' : '') + '</span></button>'; }).join('') + '</div></div>';
    var im = $('.bb img'); if (im) im.onload = fit; $$('.bb [data-a]').forEach(function (b) { b.onclick = function () { answer(+b.getAttribute('data-a')); }; });
    $('.arw.l').disabled = !S.i; $$('.bb [data-a]').forEach(function (b) { if (!done) return; var k = +b.getAttribute('data-a'), h = 0; b.disabled = false; b.onclick = function () { askOpt(k); }; b.onmouseenter = function () { clearInterval(h); var t0 = Date.now(), quiet = 0, waited = false; h = setInterval(function () { /* пока репетитор договаривает — ждём; договорил — даём 1,5 с дочитать */ if (!ls || ls.state !== 'rev' || ls.opt === k) return clearInterval(h); if (talking()) { waited = true; quiet = 0; return; } if (!quiet) quiet = Date.now(); if (waited ? Date.now() - quiet >= 1500 : Date.now() - t0 >= 450) { clearInterval(h); askOpt(k); } }, 100); }; b.onmouseleave = function () { clearInterval(h); }; });
    if (!done && !live() && (x.told || ((ls.S.sofa || x.tell) && !x.self && x.a == null))) { hush(); return tell(q, x, atEnd); }
    hush(); if (done) review(q, x, 1); else { if (st.notes[q.id]) say('Твоя заметка: ' + esc(st.notes[q.id])); else if (!live() && prevMate()) say('Похоже на прошлый вопрос. Найди, чем отличается.'); else if (x.re) say('Мы это уже видели.'); } fit();
  }
  function fly(ok) { var t = performance.now(), n = ls.S.it.filter(function (x) { return x.g === (ok ? 2 : 0); }).length - 1, r = Math.min(3, Math.floor(Math.max(0, n) / 9)); ls.fly.push({ t: t, ok: ok, x0: W / 2, y0: 110, x1: ok ? 6 + n % 5 * 6 : W - 30 + n % 5 * 5, y1: 84 + r * 36, col: ok && ls.S.it[ls.S.i] && ls.S.it[ls.S.i].gold ? '#ffd34d' : ok ? ['#5DCAA5', '#FAC775', '#85B7EB', '#ED93B1'][n % 4 < 0 ? 0 : n % 4] : '#C84040' }); }
  /* что подсмотрел через лупу — дописывается строкой к каждой реплике разбора этого вопроса, кнопки «дальше / почему так» остаются */
  var lwNote = null;
  function lupaNote() { if (!lwNote || !ls || !ls.S || ls.S !== lwNote.S || ls.S.i !== lwNote.i) return ''; return '<div class="lwn">' + lwNote.h + '</div>'; }
  function answer(k) {
    var S = ls.S, x = S.it[S.i], q = Q(); if (live()) { x.a = k; C.save(); snd.pick(); S.i++; return ask(); } if (ls.state === 'talk' && ls.from === 'q') { var ov = $('.ov'); if (ov) ov.remove(); hush(); ls.state = 'q'; }   /* «Объясни» до ответа: ответить можно прямо во время рассказа */
    if (x.a != null || ls.state !== 'q') return;
    if (DD.body.classList.contains('mob') && navigator.vibrate) navigator.vibrate(k === 0 ? 25 : [60, 50, 60]);   /* телефон: коротко — верно, двойная — ошибка */
    x.a = k; x.prev = st.c[q.id] ? JSON.stringify(st.c[q.id]) : ''; if (k) { var p = st.pairs[q.id] || { n: 0 }; p.n++; p.w = q.v[k][0]; st.pairs[q.id] = p; }
    var was = st.c[q.id] && st.c[q.id].err; LES.rate(S, x, ls.s, k); if (!k) { ls.combo++; ls.best = Math.max(ls.best, ls.combo); snd.ok(ls.combo); spark(hero.x, FOOT - 40, 6 + Math.min(ls.combo, 14), '#FAC775'); if (x.g === 2) fly(true); } else { ls.combo = 0; snd.bad(); fly(false); } FUN.answer(x, q, k, ls.combo, ls.s, was); MOOD.answer(!k, ls.combo); var lw = ls.s === 'cpp' && window.LUPA ? LUPA.after(q, !k) : null; lwNote = lw ? { S: S, i: S.i, h: lw } : null; if (!x.re) F.after(ls.s, S, x, q, k, ls.tx === x ? Date.now() - ls.t0 : 0); C.save();
    var b = $('.bd'); b.classList.remove('g', 'r'); void b.offsetWidth; b.classList.add(k ? 'r' : 'g'); if (calm) { ask(); return; }
    $$('.bb [data-a]').forEach(function (e) { var a = +e.getAttribute('data-a'); e.disabled = true; e.classList.add(a === 0 ? 'ok' : a === k ? 'no' : 'off'); });
    var hi = S.i, bb = $('.bb'), same = function () { return ls && ls.S === S && S.i === hi && ls.state === 'q'; };
    setTimeout(function () { if (!same()) return; var fo = bb.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: 'ease-in-out', fill: 'forwards' }); setTimeout(function () { fo.cancel(); if (!same()) return; ask(); bb.animate([{ opacity: 0, translate: '0 8px' }, { opacity: 1, translate: '0 0' }], { duration: 520, easing: 'cubic-bezier(.3,.6,.3,1)' }); }, 220); }, 420);
  }
  /* разбор: верно — одна фраза, ошибка — рассказ по репликам; код и таблицы выносятся на доску */
  function strip(t) { return String(t || '').replace(/^#+ /, '').replace(/^!\s*/, '').replace(/^\s*(?:[-•—]|\d+[.)])\s+/, ''); }
  function steps(md) { var r = [], buf = ''; md.split('\n').forEach(function () {}); LES.blocks(md).forEach(function (b) { if (/^\s*```|^\s*\||^!\[/.test(b)) { if (buf) { r.push({ t: buf }); buf = ''; } r.push({ t: 'Смотри на доску.', b: b }); return; } if (/^#/.test(b)) return; b = strip(b); if (buf && buf.length + b.length > 260) { r.push({ t: buf }); buf = ''; } if (b.length > 420) { (b.match(/[^.!?]+[.!?]*\s*/g) || [b]).forEach(function (z) { if (buf.length + z.length > 300 && buf) { r.push({ t: buf }); buf = ''; } buf += z; }); } else buf += (buf ? ' ' : '') + b; }); if (buf) r.push({ t: buf }); return r; }
  function first(ex) { var l = String(ex || '').split('\n').filter(function (z) { return z.trim() && !/^\s*(```|\||[—-]\s|Почему не)/.test(z); })[0] || ''; l = strip(l); if (l.length > 420) l = (l.match(/^(?:[^.!?]+[.!?]+\s*){1,3}/) || [l.slice(0, 400) + '…'])[0]; return l.trim(); }   /* до 3 фраз пояснения, а не одна */
  function review(q, x, again) {
    var ok = x.a === 0, fr = LES.frag(ls.s, q), a = [];
    if (ok) a.push({ t: ['Верно.', 'Точно.', 'Есть!', 'Так и есть.'][ls.S.i % 4] + (ls.combo && ls.combo % 5 === 0 ? ' ' + FUN.praise[ls.combo / 5 % FUN.praise.length] : '') + (x.g === 1 ? ' С подсказкой, поэтому спрошу ещё раз.' : '') });
    else {
      var l = optLine(q, x.a), f = whyOf(q), det = q.why ? detail(q) : String(q.ex || '').split('\n').slice(1).filter(function (z) { return z && !/^(Почему|Ловушк|Как в тесте|[—-] )/.test(z); }).join(' ').slice(0, 420);
      a.push({ t: 'Твой ответ: **' + optT(q, x.a).slice(0, 120) + '**. ' + (l || 'Он не подходит: вопрос про другое.') });
      a.push({ t: 'Верно: **' + optT(q, 0).slice(0, 160) + '**. ' + f + (det ? ' ' + det : '') }); if (hasWo(q)) a.push({ t: 'На доске все варианты: почему подходит или нет.', vr: 1 });
      if (fr && !q.why) a = a.concat(steps(fr.best));
    }
    if (q.nt) a.push({ t: 'Осторожно, вопрос неточный: ' + q.nt }); if (q.orig && !ok) a.push({ t: 'Вопрос поправлен. Как было в файле, покажет значок ✎ сверху.' }); if (st.notes[q.id]) a.push({ t: 'Твоя заметка: ' + st.notes[q.id] });
    if (pg(q) && ((!ok && !nextMate()) || (prevMate() && !nextMate()))) a.push(pairStep(q));
    ls.steps = a; ls.k = again && ls.kq === x ? Math.min(ls.k, a.length - 1) : 0; ls.kq = x; step();
  }
  function step() {
    var s = ls.steps[ls.k], x = ls.S.it[ls.S.i], q = Q(), end = ls.k === ls.steps.length - 1, bh = $('.ov'); if (bh) bh.remove(); over(s, q);
    say(U.inl(s.t), '<button data-nx><kbd>Enter</kbd> ' + (end ? (ls.state === 'read' ? 'спрашивай' : ls.state === 'talk' ? 'понял' : 'дальше') : 'ещё ' + (ls.steps.length - ls.k - 1)) + '</button>' + (ls.state === 'rev' ? keysRev(q) : ls.state === 'talk' ? '<button data-bk><kbd>Esc</kbd> хватит</button><button data-gg><kbd>G</kbd> спросить Google</button>' : ''));
    $('[data-nx]').onclick = enter; if ($('[data-gu]')) $('[data-gu]').onclick = guessed; wire(); if ($('[data-gg]')) $('[data-gg]').onclick = function () { R.sync(ls.s); R.g('google', ''); }; if ($('[data-bk]')) $('[data-bk]').onclick = endTalk;
  }
  /* репетитор раскрывает тему: суть, место про вопрос, остальной раздел, в конце предлагает спросить Google */
  function secOf(q) { var k = C.src(ls.s, q); return k && k.t.secs ? { t: k.t, s: k.t.secs[Math.max(0, k.i)] } : null; }
  function topicTalk() {
    var q = Q(), z = secOf(q); if (!z || (ls.state !== 'rev' && ls.state !== 'tell' && ls.state !== 'q')) return U.toast('Лекции по этой теме нет'); ls.from = ls.state; clearTimeout(ls.at); var B = LES.blocks(z.s.md), key = B.filter(function (b) { return /^!\s*Коротко/.test(b); })[0], end = B.filter(function (b) { return /^!\s*(Запомни|Ловушка)/.test(b); }), fr = LES.frag(ls.s, q), used = {}, a = [], add = function (b) { if (b && !used[b]) { used[b] = 1; a = a.concat(steps(b)); } };
    add(key); if (fr && fr.best !== key) add(fr.best); B.forEach(function (b) { if (!/^#/.test(b) && end.indexOf(b) < 0) add(b); }); a = a.slice(0, 9); var e2 = []; end.slice(0, 2).forEach(function (b) { if (!used[b]) e2 = e2.concat(steps(b)); }); a = a.concat(e2); if (!a.length) return;
    a[0] = { t: '**' + z.s.t + '.** ' + a[0].t, b: a[0].b }; if (/\d/.test(q.q) && a.some(function (s) { return /\d/.test(s.t + ' ' + (s.b || '')); })) a.splice(1, 0, { t: 'Внимание: в лекции примеры со **своими числами** — это не числа твоего вопроса. ' + (canTry(q) ? 'Решение именно с числами из вопроса — кнопка **«Показать»** (R).' : 'Подставь в правило числа из своего вопроса.') + (ls.state === 'rev' && q.why ? ' Коротко для твоего вопроса: ' + q.why : '') }); if (ls.state === 'q') a.push({ t: 'Это тема вопроса. Теперь попробуй ответить сам — жми Enter, вернёмся к вариантам.' }); else a.push({ t: 'Вот и вся тема. Понял — жми Enter. Не понял — жми G, вопрос уже будет в Google, останется спросить своими словами.' }); ls.back = [ls.steps, ls.k]; ls.state = 'talk'; ls.steps = a; ls.k = 0; FUN.ev('read', 1); step(); fit();
  }
  function endTalk() { var o = $('.ov'); if (o) o.remove(); if (ls.from === 'q') { ls.state = 'q'; hush(); return ask(); } ls.state = ls.from || 'rev'; ls.steps = ls.back[0]; ls.k = ls.from === 'tell' ? ls.back[1] : ls.steps.length - 1; if (ls.from === 'tell') tellStep(); else step(); fit(); }
  function go(d) { if (!ls || ls.state === 'fin') return; clearTimeout(ls.at); if (d < 0) { if (ls.S.i > 0) { ls.S.i--; C.save(); ask(); } return; } if (ls.S.i < ls.S.it.length) { if (ls.state === 'tell') tellDone(); ls.S.i++; C.save(); ask(); } else next(); }
  function variants() { var q = Q(), x = ls.S.it[ls.S.i], d = U.dlg('Разбор вариантов', '<div class="lec">' + U.why(q, x.a) + '</div>' + (q.orig ? '<details><summary>как было в файле</summary><pre>' + esc(q.orig) + '</pre></details>' : '')); d.classList.add('wood'); }
  function guessed() { var S = ls.S, x = S.it[S.i], q = Q(); if (x.a || x.g !== 2 || x.re || x.prev == null) return; if (x.prev) st.c[q.id] = JSON.parse(x.prev); else delete st.c[q.id]; var d = C.today(); d.n--; d.ok--; d.s[ls.s]--; x.g = 1; C.rate(ls.s, q.id, 1); x.prev = null; LES.again(S, x); C.save(); ls.kq = null; ask(); }
  function read(q, x) { var fr = LES.frag(ls.s, q); ls.state = 'read'; ls.steps = steps([fr.pre, fr.best, fr.post].join('\n')); ls.k = 0; $('.bb').innerHTML = '<div class="rd lec"><h2>' + esc(fr.title) + '</h2>' + U.md([fr.pre, fr.best, fr.post].join('\n')) + '</div>'; fit(); ls.steps = [{ t: 'Прочитай кусочек на доске. Потом спрошу.' }]; step(); fit(); }
  function openQ(q, x) {
    ls.state = 'open'; var ks = R.kw(q), v = (x.val || '').trim(), hit = ks.filter(function (w) { return R.has(v, w); }); $('.bb').innerHTML = '<div class="qt">' + (q.nt ? '<span class="plnt" title="' + esc(q.nt) + '">⚠ не точно</span>' : '') + U.txt(q.q) + '</div>' + (x.sh ? (v ? '<div class="mine"><b>Твой ответ:</b> ' + esc(v) + '</div>' : '') + '<div class="mod lec">' + U.md((q.more ? '**Суть.** ' : '') + q.a) + '</div>' + (x.ez && q.easy ? '<div class="mod ez">' + U.md('**Проще.** ' + q.easy) + '</div>' : '') + (q.more ? '<details class="mor"' + (x.mo ? ' open' : '') + '><summary>Подробно, как в лекции</summary><div class="mod lec">' + U.md(q.more) + '</div></details>' : '') : '<textarea id="ta" aria-label="Твой ответ" placeholder="' + (q.long ? 'Пиши по памяти, 5–7 предложений.' : 'Ответь вслух или напиши.') + '">' + esc(x.val || '') + '</textarea><button class="pl go" data-sh>Показать ответ</button>'); fit();
    if (!x.sh) { $('#ta').oninput = function () { x.val = this.value; C.save(); }; $('[data-sh]').onclick = function () { x.sh = 1; C.save(); ask(); }; return hush(); }
    var dm = $('.bb .mor'); if (dm) dm.ontoggle = function () { x.mo = dm.open; C.save(); fit(); if (dm.open) { var bb = $('.bb'), qh = $('.bb .qt') ? $('.bb .qt').offsetHeight : 0; bb.scrollTo({ top: dm.offsetTop - bb.offsetTop - qh - 8, behavior: calm ? 'auto' : 'smooth' }); } };
    if (q.easy) { if (x.ez) { say('Вот проще. Этот вопрос вернётся чуть позже.', '<button data-nx><kbd>Enter</kbd> дальше</button>'); $('[data-nx]').onclick = function () { grade(0); }; fit(); var ez = $('.bb .ez'); if (ez) ez.scrollIntoView({ block: 'nearest' }); return; } say((v ? 'Опорных слов ' + hit.length + ' из ' + ks.length + '. ' : '') + 'Сравни со своим. Понял?', '<button data-u="1"><kbd>1</kbd> не понял</button><button data-u="2"><kbd>2</kbd> понял</button>'); $$('[data-u]').forEach(function (b) { b.onclick = function () { ogr(+b.getAttribute('data-u')); }; }); return fit(); }
    say((v ? 'Опорных слов ' + hit.length + ' из ' + ks.length + '. ' + (hit.length < ks.length ? 'Не было: ' + esc(ks.filter(function (w) { return hit.indexOf(w) < 0; }).slice(0, 6).join(', ')) + '. ' : '') : '') + 'Сравни и оцени честно.', [0, 1, 2].map(function (g) { return '<button data-g="' + g + '"' + (x.g === g ? ' class="on"' : '') + '><kbd>' + (g + 1) + '</kbd> ' + ['не знал', 'частично', 'знал'][g] + '</button>'; }).join('')); $$('[data-g]').forEach(function (b) { b.onclick = function () { grade(+b.getAttribute('data-g')); }; }); fit();
  }
  function ogr(k) { var S = ls.S, x = S.it[S.i], q = Q(); if (!q.easy) { if (k < 4) grade(k - 1); return; } if (x.ez) return grade(0); if (k === 1) { x.ez = 1; x.mo = 0; if (!x.back && !S.exam) S.it.splice(Math.min(S.it.length, S.i + 5), 0, { id: q.id, ord: null, back: 1 }); C.save(); openQ(q, x); } else if (k === 2) grade(2); }
  function grade(g) { var x = ls.S.it[ls.S.i], q = Q(); if (x.g == null) { x.g = g; if (!/^sec-/.test(q.id)) C.rate(ls.s, q.id, g); if (g === 2) { ls.combo++; snd.ok(ls.combo); fly(true); } else { ls.combo = 0; if (!g) fly(false); } FUN.answer(x, q, g === 2 ? 0 : 1, ls.combo, ls.s, null); C.save(); } next(); }
  function next() {
    var S = ls.S, cf = R.conf(ls.s);
    if (S.i >= S.it.length) { if (S.walk) { cf.sets[cf.mode] = null; C.save(); lastOffer[ls.s] = 0; return R.go('#/f/' + ls.s); } if (S.ret) { var r = S.ret; cf.sets[cf.mode] = null; cf.mode = r.mode; cf.sets[r.mode] = r.set; C.save(); return G.lesson(ls.s); } if (S.rnd) { cf.sets[cf.mode] = null; C.save(); if (!S.sofa && norm(ls.s) && !norm(ls.s).left && nextSub(ls.s)) { st.room.cur = nextSub(ls.s); return G.rand(st.room.cur); } return S.sofa ? G.sofa(ls.s) : G.rand(ls.s); } if (S.fl != null) { var f = F.next(ls.s, cf.mode, S.fl); if (f && f.k !== S.fl) return F.go(ls.s, cf.mode, f.k); } cf.sets[cf.mode] = null; C.save(); return R.go('#/f/' + ls.s); }
    S.i++; C.save(); ask();
  }
  function enter() {
    if (typing() && (sc.klass || sc.offer)) { talk.end(); return; } if (!ls || !sc.klass) { if (sc.enter) sc.enter(); return; }
    if (ls.state === 'tell') { if (ls.k < ls.steps.length - 1) { ls.k++; return tellStep(); } tellDone(); return next(); }
    if (ls.state === 'talk') { if (ls.k < ls.steps.length - 1) { ls.k++; return step(); } return endTalk(); }
    if (ls.state === 'rev' || ls.state === 'read') { if (ls.k < ls.steps.length - 1) { ls.k++; return step(); } if (ls.state === 'read') { var x = ls.S.it[ls.S.i]; x.rdd = 1; x.first = 0; C.save(); return ask(); } return next(); }
    if (ls.state === 'open' && ls.S.it[ls.S.i] && ls.S.it[ls.S.i].ez) return grade(0);
    if (ls.state === 'end') return next(); if (ls.state === 'fin') return finish();
  }
  function askEnd() { var n = ls.S.it.filter(function (x) { return x.a == null; }).length; ls.state = 'fin'; $('.bb').innerHTML = '<div class="big2">' + (n ? 'Без ответа: ' + n : 'Ответил на всё') + '</div>' + (n ? '<button class="pl go" data-b>К вопросам без ответа</button>' : ''); if (n) $('[data-b]').onclick = function () { ls.S.it.some(function (x, i) { if (x.a == null) { ls.S.i = i; return true; } }); ask(); }; say('Закончить экзамен?', '<button data-nx><kbd>Enter</kbd> закончить</button>'); $('[data-nx]').onclick = finish; }
  function finish() { var S = ls.S; clearInterval(ls.h); if (S.over) return; S.over = 1; S.it.forEach(function (x) { var q = C.S[ls.s].by[x.id]; if (!q || x.g != null) return; x.g = x.a === 0 ? 2 : 0; if (x.a > 0) { var p = st.pairs[q.id] || { n: 0 }; p.n++; p.w = q.v[x.a][0]; st.pairs[q.id] = p; } if (x.a != null) C.rate(ls.s, q.id, x.g); }); var pe = Math.round(S.it.filter(function (x) { return x.a === 0; }).length / S.it.length * 100); st.exres = st.exres || {}; if (S.it.length >= 10) st.exres[ls.s] = Math.max(st.exres[ls.s] || 0, pe); S.i = S.it.length; C.save(); ask(); }
  function end() {
    var S = ls.S, cf = R.conf(ls.s), I = S.it.filter(function (x) { return !x.re; }), told = I.filter(function (x) { return x.told; }).length, n = I.filter(function (x) { return x.g != null && !x.told; }).length, ok = I.filter(function (x) { return x.g === 2; }).length, bad = I.filter(function (x) { return x.g === 0; }), fl = S.fl != null && F.list(ls.s, cf.mode)[S.fl], nf = fl && F.next(ls.s, cf.mode, S.fl), nt = S.ret ? 'к вопросу' : S.rnd ? (!S.sofa && norm(ls.s) && !norm(ls.s).left ? (nextSub(ls.s) ? 'дальше: ' + C.name[nextSub(ls.s)] : 'ещё вопросы (на сегодня всё готово)') : 'ещё вопросы') : nf && nf.k !== S.fl ? F.name(nf).toLowerCase() : 'в зал';
    ls.state = 'end'; head(); if (!calm) setTimeout(function () { $$('.res2 .big2').forEach(function (el) { var m = /^(\d+)%$/.exec(el.textContent); if (!m) return; var to = +m[1], t0 = performance.now(); (function f() { var k = Math.min(1, (performance.now() - t0) / 1100); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))) + '%'; if (k < 1 && el.isConnected) requestAnimationFrame(f); })(); }); }, 0); if (S.plan >= 0 && C.day(S.t) === C.day() && C.plan().b[S.plan]) C.plan().b[S.plan].done = 1; var cat = n ? LES.end(S) : ''; C.save();
    $('.bb').innerHTML = '<div class="res2"><div>' + (told ? '<p>разобрали вопросов: ' + told + '</p>' : '') + (told && !n ? '<div class="big2">Хорошо посидели</div><div hidden>' : '<div>') + '<div class="big2">' + (n ? Math.round(ok / (S.exam ? I.length : n) * 100) : 0) + '%</div><p>спас с первого раза ' + ok + ' из ' + (S.exam ? I.length : n) + '</p><p>лучшая серия ×' + ls.best + '</p>' + (fl ? '<p>на полке ' + F.pct(fl.qs) + '%</p>' : '') + (S.exam ? '' : '<p>прогноз экзамена ' + FUN.fore(ls.s) + '%</p>') + '</div></div>' + (bad.length ? '<div class="bads"><b>В красный шкаф ушли</b>' + bad.slice(0, 8).map(function (x) { var q = C.S[ls.s].by[x.id]; return q ? '<p>' + esc(q.q.replace(/```\w*/g, ' ').slice(0, 80)) + '<em>' + esc(q.v ? q.v[0][0].slice(0, 70) : '') + '</em></p>' : ''; }).join('') + '</div>' : '') + '</div>' + (bad.length ? '<button class="pl go" data-rb>Спасти ' + U.plural(bad.length, 'книгу', 'книги', 'книг') + ' сейчас</button>' : ''); fit();
    if ($('[data-rb]')) $('[data-rb]').onclick = function () { start(ls.s, C.shuf(bad.map(function (x) { return C.S[ls.s].by[x.id]; }).filter(Boolean)), 'Спасение книг', { open: cf.mode === 'open' }); };
    say(S.exam ? 'Экзамен окончен. Esc — в зал.' : esc(phrase()) + ' ' + cat, '<button data-nx><kbd>Enter</kbd> ' + nt + '</button>'); $('[data-nx]').onclick = next; fit();
  }
  function tool(k) {
    if (live()) return; var q = Q(), x = ls.S.it[ls.S.i]; if (!q) return; snd.pick(); R.sync(ls.s);
    if (k === 'e') { if (ls.state === 'rev') explain(); else if (ls.state === 'tell' || ls.state === 'q') topicTalk(); return; }   /* до ответа — рассказ темы по лекции, без ответа */ if (k === 'g') R.g('google', ''); else if (k === 'p') { st.set.ru = !st.set.ru; C.save(); ask(); } else if (k === 'l') R.lecture(q); else if (k === 'n') { var n = board('Моя заметка', '<textarea id="nt" aria-label="Заметка">' + esc(st.notes[q.id] || '') + '</textarea><button class="btn p w contb" id="ok">Сохранить</button>'); n.querySelector('#nt').focus(); n.querySelector('#ok').onclick = function () { st.notes[q.id] = n.querySelector('#nt').value.trim(); C.save(); n.close(); ls.kq = null; if (ls.state !== 'read') ask(); }; }
    else if (k === 'r' && canTry(q)) U.demo(ls.s, q, ls.s === 'cpp' ? (ls.state === 'tell' ? 0 : x.a) : null, function (a) { if (Q() === q && x.a == null && ls.state === 'q') { x.peek = 1; answer(a); } });
  }
  R.lecture = function (q) { var k = C.src(ls && sc && sc.klass ? ls.s : st.room.cur, q), x = ls && ls.S.it[ls.S.i]; if (!k || !k.t.secs) return U.toast('Лекции по этой теме нет'); if (ls && live()) return; if (x && x.a == null && x.g == null) { x.peek = 1; C.save(); } if (k.i < 0) k.i = 0; var fr = LES.frag(st.room.cur, q); G.book(st.room.cur, k.t.n, k.i, { mark: fr ? fr.best : '' }); };

  /* ---------- тихие реплики: сказал и убрал ---------- */
  var SAYS = ['Хорошо тут, тихо.', 'Люблю запах старых книг.', 'Видишь огонёк? Он растёт, когда ты учишь.', 'Я однажды заблудился между шкафами на два дня.', 'Говорят, по ночам книги шепчутся.', 'Не спеши.', 'Мой колпак мне велик, но я привык.', 'Когда-то я тоже сдавал экзамены. Страшно было.', 'Ошибки — это просто следы пути.', 'Чай бы сейчас.', 'Смотри, пыль в луче света.', 'Эту плиту кладут уже триста лет.', 'Хорошая погода для прогулки.', 'Кто-то опять переставил шкафы.', 'Знание легче носить, чем рюкзак.', 'Раз, два, три… сбился со счёта книг.', 'Ты сегодня бодрый.', 'Молчу, молчу.', 'Мне нравится, как ты ходишь.', 'У каждой книги свой характер.', 'Забыл, зачем сюда шёл. Бывает.', 'Если прислушаться, слышно дождь.', 'Меч у тебя красивый. Зачем он в библиотеке?', 'Сократ тоже много гулял.', 'Кто-то опять оставил свечу у Аристотеля.', 'Хочешь помолчим вместе?', 'Где-то тут я уронил очки.', 'Звёзды сегодня яркие.', 'Маленький шаг тоже шаг.', 'Не все, кто бродит, заблудились.', 'Обожаю пятницы. Сегодня пятница?', 'Даже я не прочитал всё.'], bag = [];
  var SUBS = {
    phil: ['Сократ говорил: я знаю, что ничего не знаю. Но к экзамену лучше знать.', 'Платон бы сказал, что эти книги — лишь тени идей.', 'Декарт сомневался во всём. Кроме того, что ты сдашь.', 'Тут каждая полка спорит с соседней.', 'Кант вставал в одно и то же время. Мне бы так.', 'Бытие, сознание, познание… Всё на этих полках.', 'Философия начинается с удивления. Удивляйся смелее.', 'Аристотель любил порядок. Поэтому книги по темам.', 'Если не понял ответ — это тоже начало философии.', 'Гераклит прав: в одну библиотеку нельзя войти дважды.'],
    cpp: ['Точка с запятой — моя любимая буква.', 'Где-то здесь потерялась фигурная скобка.', 'Указатель на книгу — не сама книга, помни.', 'Тут тихо, как в программе без вывода.', 'Компилятор строже меня, не бойся.', 'Индексы начинаются с нуля. Полки тоже.', 'int, double, char… у каждой книги свой тип.', 'Цикл while: пока не выучишь — повторяем.', 'Деструктор приберёт за тобой. Я — нет.', 'Каждый класс — это чертёж, а объект — дом по нему.'],
    ict: ['Где-то тут лежит самый первый байт.', 'Интернет — это много библиотек, соединённых проводами.', 'Облако — это просто чужой компьютер. И эти полки.', 'Пароль от библиотеки — знания.', 'HTML, CSS, JavaScript… У каждой книги свой формат.', 'Сеть, протокол, адрес — всё как у книг на полках.', 'Сохраняй почаще. Это я про память, не про файлы.', 'Здесь всё заучивается. Главное — повторять.', 'Кибербезопасность начинается с того, что ты не говоришь пароль.', 'Тут книг больше, чем писем в спаме.'],
    arch: ['Слышишь? Это триггеры щёлкают.', 'Кэш у меня в кармане, ОЗУ — на полках.', 'Каждая книга тут — один бит знаний.', 'Тактовый генератор у меня в голове тикает.', 'Двоичная система: или знаешь, или нет.', 'Шина данных сегодня свободна, можно отвечать.', 'Прерывание! Шучу. Продолжай.', 'Регистр — самая быстрая полка. Эта — нет.', 'Код Хэмминга исправил бы мою память.', 'Дополнительный код — это не код, который дополняет экзамен.'],
    io: ['Здесь живут методы исследования.', 'Гипотеза, эксперимент, вывод — и тихо.', 'Каждая книга — маленькое исследование.', 'Выборка из этих полок вполне репрезентативна.']
  };
  var bags = {};
  function phrase() { var k = tutS(), L = SUBS[k]; if (!L) { if (!bag.length) bag = C.shuf(SAYS); return bag.pop(); } if (!bags[k] || !bags[k].length) bags[k] = C.shuf(L); return bags[k].pop(); }
  function quiet(text, ms) { say(text); sc.sayEnd = performance.now() + (ms || 1800 + text.length * 70); }
  function guide(t) {
    var x = Math.max(12, Math.min(sc.w - 12, sage.x)), b = $('.bub'); if (sc.next == null) sc.next = t + (sc.name && canOffer() ? 600 : 2500 + Math.random() * 1500); if (sc.offer && hero.mv && !sc.take) return decline(t);
    if (b && !b.hidden) { speak(x, 190); if (sc.sayEnd && performance.now() > sc.sayEnd && !typing() && !sc.hold) { if (sc.more) { var z = sc.more; sc.more = null; quiet(z, 3500 + z.length * 60); } else { if (sc.offer) return decline(t); hush(); sc.sayEnd = 0; sc.next = t + 14000 + Math.random() * 14000; } } }
    else if (t > sc.next && !busy()) { sc.n = (sc.n || 0) + 1; if (sc.name && sc.n === 1 && canOffer() && offer(sc.name)) return; fact(); }
  }
  function again() { sc.more = null; sc.offer = null; fact(); }
  /* что стоит сделать сейчас в этом предмете: одно предложение, отказаться можно молча */
  var lastOffer = {};
  function canOffer() { return Date.now() - (lastOffer[sc.name] || 0) > 5 * 6e4 && Date.now() - (noOff[sc.name] || 0) > 20 * 6e4; }
  /* отказался или просто пошёл: больше не зову, только говорю */
  var noOff = {}; function decline(t) { noOff[sc.name] = Date.now(); sc.offer = null; sc.sayEnd = 0; hush(); sc.next = t + 3500; }
  function norm(s) { var b = C.plan().b.filter(function (b) { return b.s === s && b.t === 'rand'; })[0]; if (!b) return null; var d = Math.min(b.n, C.today().s[s] || 0); return { n: b.n, d: d, left: b.n - d }; }
  function nextSub(s) { return C.main.filter(function (x) { var m = norm(x); return x !== s && m && m.left > 0; }).sort(function (a, b) { return C.left(a) - C.left(b); })[0]; }
  function offers(s) {
    var o = [], m = norm(s), l = C.left(s), er = F.errs(s).filter(function (q) { return q.v; }), all = F.all(s, 'test'), due = C.due(all), ex = C.plan().b.filter(function (b) { return b.s === s && b.t === 'exam' && !b.done; })[0], nx = nextSub(s), sh = F.shelves(s).filter(function (f) { return f.q.length > 3 && F.seen(f.q) > 2 && f.pct < 70; }).sort(function (a, b) { return a.pct - b.pct; })[0], run = function (a, n) { return function () { G.walk(s, F.blocks(s, C.shuf(a), a.length), n); }; }, S0 = R.conf(s).sets.test, on = S0 && S0.walk && F.live(S0) && C.day(S0.t || Date.now()) === C.day();
    if (s === 'io' || (l != null && l < 0)) return o;
    if (on) return [['Продолжим обход? Осталось ' + U.qn(S0.it.length - S0.i) + '.', function () { G.rand(s); }, 9]];
    if (ex) o.push([l === 1 ? 'Завтра экзамен. Прогоним пробный?' : 'До экзамена три дня. Проверимся на пробном?', function () { R.sync(s); R.exam(); }, 9]);
    if (l != null && l >= 0 && l <= 2) { var wk = all.filter(notOk); if (wk.length) o.push(['Экзамен ' + F.when(s) + '. Пройдём только то, что ещё шатается? Осталось ' + wk.length + '.', run(C.shuf(er.concat(wk.filter(function (q) { return er.indexOf(q) < 0; })).slice(0, 25)), 'Последний прогон'), 8]); }
    if (C.S[s].q.length || C.S[s].open.length) o.push(['Привет' + (st.me && st.me.name ? ', ' + st.me.name : '') + '! Жми «▶ Начать» подо мной — побегу за книгами, а ты отвечай. Сейчас: ' + tdesc(s).replace(' · ', ', ') + '. Поменять — шестерёнка ⚙.', function () { G.tut(s); }, 8.5]);
    if (m && m.left) o.push([(m.d ? 'Пройдёмся ещё по полкам? На сегодня осталось ' + U.qn(m.left) + '.' : 'Пройдёмся по полкам? Я побегу за книгами, а ты отвечай. На сегодня ' + U.qn(m.n) + '.'), function () { G.walk(s); }, 7]); else if (all.length && !m) o.push(['Пройдёмся по полкам? Я побегу за книгами, а ты отвечай.', function () { G.walk(s); }, 7]);
    if (er.length >= 3) o.push(['В красном шкафу ' + U.qn(er.length) + '. Вернём хотя бы пять?', run(C.shuf(er).slice(0, 5), 'Полка ошибок'), 3]);
    if (due.length >= 4) o.push(['Пора повторить ' + U.qn(due.length) + ', пока не забылись. Давай восемь?', run(C.shuf(due).slice(0, 8), 'Повторение'), 3]);
    if (sh) o.push(['Слабее всего тема «' + sh.t.t + '», ' + sh.pct + '%. Восемь вопросов по ней?', run(F.blocks(s, C.shuf(sh.q.filter(function (q) { return F.dopOk(s, q, F.dopAuto(s)); })), 8), 'Слабая тема ' + sh.n), 2]);
    if (all.length) o.push(['Не хочется думать? Садись на диван, я сам всё покажу.', function () { G.sofa(s); }, 1]);
    var last = all.reduce(function (m, q) { var c = st.c[q.id]; return Math.max(m, c ? c.seen : 0); }, 0); if (last && Date.now() - last > 3 * 864e5) o.push(['Давно мы сюда не заходили. Освежим десять вопросов?', run(F.smart(s, 10), 'Освежить'), 5]);
    var lab = C.S[s].labs.reduce(function (a, z) { return a.concat(z.tasks.filter(function (t) { return !st.labs[t.id]; }).map(function (t) { return [z.t, t]; })); }, []).filter(function (z) { return sh ? z[0] === sh.n : 1; })[0]; if (lab) o.push(['Есть задание руками: «' + lab[1].n + '». Попробуем?', function () { U.lab(s, lab[1].id, function () { G.lib(s); }); }, 2]);
    if (FUN.can(s)) o.push(['Может, блиц на минутку?', function () { FUN.blitz(s); }, 1]);
    if (m && !m.left && nx) o.push(['Норма на сегодня готова. Заглянем в ' + (nx === 'phil' ? 'философию' : nx === 'arch' ? 'архитектуру' : C.name[nx]) + '? Там осталось ' + U.qn(norm(nx).left) + '.', function () { st.room.cur = nx; (st.room.hx = st.room.hx || {})[nx] = 60; R.go('#/f/' + nx); }, 6]);
    else if (m && !m.left) o.push(['На сегодня всё сделано. Можешь отдыхать, а можешь на диван.', function () { G.sofa(s); }, 6]);
    return o;
  }
  function offer(s) {
    var o = offers(s), sum = 0, r, p; if (!o.length) return false; if (sc.n === 1) p = o.slice().sort(function (a, b) { return b[2] - a[2]; })[0]; else { o.forEach(function (x) { sum += x[2]; }); r = Math.random() * sum; p = o.filter(function (x) { return (r -= x[2]) <= 0; })[0] || o[0]; }
    lastOffer[s] = Date.now(); say(esc(p[0]), '<button data-of><kbd>F</kbd> давай</button><button data-no>потом</button>'); sc.offer = p[1]; sc.more = null; sc.sayEnd = performance.now() + 15000; $('[data-of]').onclick = take; $('[data-no]').onclick = function () { decline(performance.now()); }; return true;
  }
  G.offers = offers;
  function take() { var f = sc && sc.offer; if (!f) return; sc.offer = null; hush(); f(); }
  /* полезное на ходу: вопрос и через пару секунд ответ, своя ошибка, строка кода, слово, мысль из лекции */
  var told = [];
  function fact() {
    var s = sc.name || null; if (!s) { var L = C.main.filter(function (x) { return !(C.left(x) < 0); }); s = Math.random() < .35 && L.length ? L.slice().sort(function (a, b) { return C.left(a) - C.left(b); })[0] : L[Math.random() * L.length | 0] || st.room.cur; }
    if (Math.random() < .3) return quiet(esc(phrase()));
    var D = C.S[s], pre = sc.name === s ? '' : '<b>' + C.name[s] + '.</b> ', k = Math.random(), bad = /следующ|перечисл|following|укаж|вариант|неверн|не явля|\bNOT\b|соответств|рисун|на схеме|ниже|выше|_{2,}|\.{3,}|…|all of|все ответы|оба ответа|верны все/i;
    var ok = function (q) { return q.v && !q.dop && !q.img && !/```|\n/.test(q.q) && told.indexOf(q.id) < 0 && stemT(q).length < 150 && optT(q, 0).length < 120 && !bad.test(q.q + ' ' + (q.tr || '') + ' ' + optT(q, 0)); };
    if (s === 'cpp' && k < .3) { var P = D.q.filter(function (q) { return q.pr && !q.dop && q.pr[1] && told.indexOf(q.id) < 0 && D.pr[q.pr[0]][q.pr[1] - 1][0].length < 60 && notOk(q) && !q.q.match(/```/) && !bad.test(q.q) && stemT(q).length < 140 && !/Ответ в базе|в тесте/i.test(q.pr[2]); }), p = P[Math.random() * P.length | 0]; if (p) { tell1(p.id); var t0 = pre + U.inl(stemT(p)); sc.more = t0 + '<br><code>' + esc(D.pr[p.pr[0]][p.pr[1] - 1][0].trim()) + '</code><br>' + esc(p.pr[2]); return quiet(t0, 3200 + t0.length * 45); } }
    if (s === 'cpp' && k < .4 && D.words) { var w = D.words[Math.random() * D.words.length | 0]; return quiet('Словечко: <b>' + esc(w[0]) + '</b> — ' + esc(w[1]), 6000); }
    if (k > .78) { var a = []; D.topics.forEach(function (t) { (t.secs || []).forEach(function (z) { (z.md.match(/^!\s*(Коротко|Запомни): ?.+$/gm) || []).forEach(function (l) { l = l.replace(/^!\s*\S+: ?/, ''); if (l.length < 220 && told.indexOf(l) < 0) a.push([l, z.t]); }); }); }); var l = a[Math.random() * a.length | 0]; if (l) { tell1(l[0]); return quiet(pre + '<b>' + esc(l[1]) + '.</b> ' + U.inl(l[0]), 5000 + l[0].length * 65); } }
    var A = D.q.filter(ok), e = A.filter(function (q) { var c = st.c[q.id]; return c && c.err; }), wk = A.filter(notOk), pool = e.length && Math.random() < .12 ? e : wk.length ? wk : A, q = pool[Math.random() * pool.length | 0]; if (!q) { told = []; return quiet(esc(phrase())); }
    tell1(q.id); var mine = st.c[q.id] && st.c[q.id].err, t = pre + (mine ? 'Тут ты ошибался. ' : '') + U.inl(stemT(q)); sc.more = t + '<br><b>→ ' + esc(optT(q, 0)) + '</b>'; quiet(t, 3200 + t.length * 45);
  }
  function tell1(x) { told.push(x); if (told.length > 60) told.shift(); }


  /* ---------- разбор: когда лень решать ---------- */
  function stemT(q) { var ru = q.tr || q.q; return String(ru).replace(/```[\s\S]*?```/g, '').replace(/\s+/g, ' ').trim(); }
  function optT(q, k) { var v = q.v[k], a = v[0].replace(/```\w*/g, '').replace(/\s*\n\s*/g, ' ').replace(/\*\*/g, '').trim(); return a + (v[1] ? ' (' + v[1] + ')' : ''); }
  /* пояснение к неверному варианту: своё (wo) или из общего разбора; «!» — вариант выдуманный */
  function made(q, k) { return !!(q.wo && q.wo[k - 1] && q.wo[k - 1][0] === '!'); }
  function optLine(q, k) { if (q.wo && q.wo[k - 1]) { var o = q.wo[k - 1]; return made(q, k) ? '**Выдуманный вариант.** ' + o.slice(1) : o; } var w = q.v[k][0].slice(0, 40), r = (q.v[k][1] || '~~~~').slice(0, 40), l = String(q.ex || '').split('\n').filter(function (z) { return /^[—-]/.test(z) && (z.indexOf(w) >= 0 || z.indexOf(r) >= 0); })[0]; return l ? strip(l).replace(/^«.*?»:?\s*/, '') : ''; }
  function trapOf(q) { var m = String(q.ex || '').match(/^Ловушк[^:]*: ?(.+)$/m); return m ? m[1] : ''; }
  function whyOf(q) { if (q.why) return q.why; var m = String(q.ex || '').match(/^Почему верно: ?([\s\S]+?)(?=\n(?:Ловушк|Почему не|[—-] )|$)/m); return (m ? m[1] : first(q.ex)).replace(/\s*\n\s*/g, ' ').trim(); }
  function optWhy(q, k) { if (!k) return '**' + optT(q, 0).slice(0, 120) + '** — верно. ' + whyOf(q); var l = optLine(q, k), t = trapOf(q), w = q.v[k][0].split(/\s+/).filter(function (z) { return z.length > 3; })[0]; return '**' + optT(q, k).slice(0, 120) + '** — не подходит. ' + (l || (t && w && t.toLowerCase().indexOf(w.slice(0, 6).toLowerCase()) >= 0 ? t : 'Вопрос про другое: верно «' + optT(q, 0).slice(0, 90) + '». ' + whyOf(q))); }
  /* пример кода к вопросу: каждая строка пояснена, зелёная строка — сам ответ, в конце связь с вопросом */
  function exSteps(q) {
    var P = C.S[ls.s].pr[q.pr[0]], A = q.pr[1] - 1, L = []; P.forEach(function (z, i) { if (z[1]) L.push(i); });
    if (L.length > 6) { var near = A < 0 ? L.slice(0, 5) : L.slice().sort(function (a, b) { return Math.abs(a - A) - Math.abs(b - A); }).slice(0, 5); L = L.filter(function (i) { return near.indexOf(i) >= 0; }); }
    var a = [{ t: A < 0 ? 'Вот маленький пример. Пройдём по строкам, а в конце свяжем с вопросом.' : 'Вот маленький пример. Зелёная строка — то, о чём спрашивают. Пройдём по строкам.', x: -1, h: 'ok' }];
    L.forEach(function (i) { a.push({ t: (i === A ? '**Это и есть место ответа.** ' : '') + P[i][1], x: i, h: 'ok' }); });
    a.push({ t: '**Как это связано с вопросом.** ' + q.pr[2], x: A, fin: 1, h: 'ok' }); return a;
  }
  /* похожие вопросы рядом: что спрашивают, что отвечать, по какому слову узнать */
  function pg(q) { var P = C.S[ls.s].pairs; return P && q.pg != null ? P[q.pg] : null; }
  function prevMate() { var S = ls.S, q = Q(), y = S.it[S.i - 1], z = y && C.S[ls.s].by[y.id]; return !!(q && z && z !== q && q.pg != null && z.pg === q.pg); }
  function nextMate() { var S = ls.S, q = Q(), y = S.it[S.i + 1], z = y && C.S[ls.s].by[y.id]; return !!(q && z && z !== q && q.pg != null && z.pg === q.pg && y.a == null); }
  function fitPair() { var e = $('.prv'); if (!e) return; for (var f = 18; f >= 12; f -= .5) { e.style.fontSize = f + 'px'; if (e.scrollHeight <= e.clientHeight + 1) break; } }
  function pairStep(q) { var g = pg(q); return { t: '**Не перепутай.** ' + g[1], pair: 1, h: 'ok' }; }
  function pairHtml(q) {
    var g = pg(q), L = g[0].map(function (x) { return [C.S[ls.s].by[x[0]], x[1]]; }).filter(function (x) { return x[0]; }); L.sort(function (a, b) { return (b[0] === q) - (a[0] === q); }); L = L.slice(0, 6);
    var T = L.map(function (x) { return stemT(x[0]); }), W = T.map(function (t) { return t.toLowerCase().split(/[^a-zа-яё0-9_#+\-<>=!&|%]+/i); });
    return '<div class="ov prv n' + Math.min(3, L.length) + '">' + L.map(function (x, i) { var n = 0, h = T[i].slice(0, 170).split(/(\s+)/).map(function (w) { var k = w.toLowerCase().replace(/[^a-zа-яё0-9_#+\-<>=!&|%]/gi, ''), u = k.length > 1 && W.every(function (z, j) { return j === i || z.indexOf(k) < 0; }); if (u && n++ < 5 && T[i].length < 130) return '<mark>' + esc(w) + '</mark>'; return esc(w); }).join(''), code = (x[0].q.match(/```\w*\n?([\s\S]*?)```/) || [])[1]; return '<div class="' + (x[0] === q ? 'me' : '') + '">' + (x[0].img && T.every(function (z) { return z === T[0]; }) ? '' : '<p>' + h + '</p>') + (code ? '<pre>' + esc(code.trim().slice(0, 170)) + '</pre>' : '') + (x[0].img && L.length < 6 ? '<img alt="" src="' + esc(x[0].img) + '">' : '') + '<b>→ ' + esc(optT(x[0], 0).slice(0, 90)) + '</b><small>узнать: ' + esc(x[1]) + '</small></div>'; }).join('') + '</div>';
  }
  function showEx() { ls.steps.splice.apply(ls.steps, [ls.k, 1].concat(exSteps(Q()))); tellStep(); }
  function over(s, q) {
    var bd = $('.bd'); if (s.b) bd.insertAdjacentHTML('beforeend', '<div class="ov lec">' + U.md(s.b) + '</div>'); if (s.pair) { bd.insertAdjacentHTML('beforeend', pairHtml(q)); setTimeout(function () { fitPair(); }, 0); fitPair(); } if (s.vr) { bd.insertAdjacentHTML('beforeend', vrHtml(q)); setTimeout(fitVr, 0); fitVr(); } if (s.x == null) return; var P = C.S[ls.s].pr[q.pr[0]], A = q.pr[1] - 1;
    bd.insertAdjacentHTML('beforeend', '<div class="ov exv"><div class="exq">' + esc(stemT(q)) + ' <b>→ ' + esc(optT(q, 0).slice(0, 140)) + '</b></div><div class="exc">' + P.map(function (z, i) { return '<div class="' + (i === A ? 'ans ' : '') + (i === s.x ? 'cur ' : '') + '"><i>' + (i + 1) + '</i><code>' + esc(z[0]) + '</code>' + (i === A ? '<em>← ответ здесь</em>' : '') + '</div>'; }).join('') + '</div></div>');
    var c = bd.querySelector('.exc .cur') || bd.querySelector('.exc .ans'), o = bd.querySelector('.exv'); if (c) o.scrollTop = Math.max(0, c.offsetTop - o.clientHeight / 2);
  }
  function tellSteps(q) {
    var a = [{ t: (/```|\n/.test(q.q) && q.q.length > 60 ? 'Смотри код на доске. ' : '') + stemT(q), h: 'q0' }, { t: 'Варианты на доске. Подумай, какой бы выбрал.', h: 'q' }, { t: 'Верный ответ: **' + optT(q, 0).slice(0, 220) + '**.', h: 'ok' }], w = whyOf(q), fr = LES.frag(ls.s, q), bad = [];
    if (w) a.push({ t: w, h: 'ok' }); if (q.nt) a.push({ t: '**Вопрос неточный.** ' + q.nt + ' Но на экзамене, скорее всего, ждут ответ из базы.', h: 'ok' }); if (q.orig) a.push({ t: 'Этот вопрос поправлен: в файле была опечатка или не хватало вариантов. Как было, покажет значок ✎ сверху.', h: 'ok' }); if (fr && ls.s !== 'cpp') steps(fr.best).slice(0, 2).forEach(function (z) { if (z.t !== w) a.push({ t: z.t, b: z.b, h: 'ok' }); });
    if (q.why && detail(q)) a.push({ t: detail(q), h: 'ok' }); if (hasWo(q)) a.push({ t: 'Все варианты на доске: почему подходит или нет.', h: 'ok', vr: 1 }); else if (trapOf(q)) a.push({ t: 'Не перепутай: ' + trapOf(q), h: 'no' });
    if (pg(q)) a.push(pairStep(q)); if (C.S[ls.s].pr && q.pr) { a.push({ t: 'Хочешь, покажу на примере кода и объясню, где тут ответ?', h: 'ok', offer: 1 }); } a.push({ t: 'Запомни так: ' + stemT(q).replace(/[:?.…\s]+$/, '') + ' → **' + optT(q, 0).slice(0, 160) + '**.', h: 'ok' }); if (canTry(q)) a.push({ t: 'Хочешь, покажу это на практике?', h: 'ok', show: 1 }); a[a.length - 1].last = 1; return a;
  }
  function tell(q, x, atEnd) { ls.state = 'tell'; ls.steps = tellSteps(q); ls.k = atEnd ? ls.steps.length - 1 : 0; tellStep(); fit(); }
  function tellStep() {
    var s = ls.steps[ls.k], x = ls.S.it[ls.S.i], q = Q(), o = $('.ov'); if (o) o.remove(); over(s, q); $$('.bb [data-a]').forEach(function (b) { var k = +b.getAttribute('data-a'); b.disabled = true; b.classList.remove('ok', 'no', 'off', 'dim'); b.parentNode.style.visibility = s.h === 'q0' ? 'hidden' : ''; if (s.h !== 'q' && s.h !== 'q0') b.classList.add(k ? 'dim' : 'ok'); if (s.h === 'no' && k) b.classList.remove('dim'); });
    say(U.inl(s.t), '<span class="cnt">' + (ls.k + 1) + ' / ' + ls.steps.length + '</span>' + (s.offer ? '<button data-ex><kbd>E</kbd> да, покажи</button>' : '') + (s.show ? '<button data-rr><kbd>R</kbd> да, покажи</button>' : '') + '<button data-pv' + (ls.k || ls.S.i ? '' : ' disabled') + '>← назад</button><button data-nx>вперёд →</button>');
    $('[data-nx]').onclick = enter; $('[data-pv]').onclick = tellBack; if ($('[data-ex]')) $('[data-ex]').onclick = showEx; if ($('[data-rr]')) $('[data-rr]').onclick = function () { tool('r'); };
  }
  function tellBack() { if (ls.k) { ls.k--; return tellStep(); } if (ls.S.i > 0) { ls.S.i--; C.save(); ask(1); } }
  function tellDone() { var x = ls.S.it[ls.S.i], q = Q(); if (x.told) return; x.told = 1; x.g = 1; if (!st.c[q.id]) C.rate(ls.s, q.id, 1); FUN.ev('ans', 1, ls.s); if (!ls.S.sofa) LES.again(ls.S, x); C.save(); }
  /* после ответа: любой вариант можно спросить */
  function askOpt(k) { var q = Q(); ls.opt = k; $$('.bb [data-a]').forEach(function (b) { b.classList.toggle('cur', +b.getAttribute('data-a') === k); }); say(U.inl(optWhy(q, k)), '<button data-nx><kbd>Enter</kbd> дальше</button>' + keysRev(q)); wire(); fit(); }
  function keysRev(q) { var x = ls.S.it[ls.S.i]; return '<button data-d><kbd>E</kbd> ' + (x.a === 0 && !ls.exp ? 'почему так' : 'подробнее') + '</button>'; }
  function hasWo(q) { return q.v.some(function (_, k) { return k && optLine(q, k); }); }
  function detail(q) { if (q.why && /[=:]/.test(q.why)) return ''; var t = String(q.ex || '').split('\n').filter(function (l) { return l && !/^(Почему|Ловушк|Как в тесте|[—-] )/.test(l); }).join(' ').trim(); return t.length > 12 && t.length < 330 && /[0-9=⊕]/.test(t) ? 'Расчёт: ' + t : ''; }
  function vrHtml(q) {
    var x = ls.S.it[ls.S.i], o = (x.ord && x.ord.length === q.v.length ? x.ord : q.v.map(function (_, i) { return i; })); return '<div class="ov vrv">' + o.map(function (k, i) { var m = k && made(q, k), t = k ? optLine(q, k).replace(/^\*\*Выдуманный вариант\.\*\* ?/, '') : whyOf(q); return '<div class="' + (k ? 'n' : 'y') + (k && x.a === k ? ' my' : '') + '"><i>' + (k ? '✕' : '✓') + '</i><div><b>' + (i + 1) + '. ' + esc(optT(q, k).slice(0, 110)) + '</b>' + (m ? '<em>выдуманный</em>' : '') + (k && x.a === k ? '<em class="me">твой</em>' : '') + '<p>' + U.inl(t) + '</p></div></div>'; }).join('') + '</div>';
  }
  function fitVr() { var e = $('.vrv'); if (!e) return; for (var f = 18; f >= 12; f -= .5) { e.style.fontSize = f + 'px'; if (e.scrollHeight <= e.clientHeight + 1) break; } }
  function showPair() { if (ls.state !== 'rev' || !pg(Q())) return; ls.steps = [pairStep(Q())]; ls.k = 0; step(); fit(); }
  function wire() { if ($('[data-pq]')) $('[data-pq]').onclick = showPair;  if ($('[data-nx]')) $('[data-nx]').onclick = enter; if ($('[data-gu]')) $('[data-gu]').onclick = guessed; if ($('[data-d]')) $('[data-d]').onclick = explain; }
  function explain() { if (ls.state !== 'rev') return; var q = Q(), x = ls.S.it[ls.S.i]; if (x.a === 0 && !ls.exp) { ls.exp = 1; ls.steps = tellSteps(q).slice(2).reduce(function (a, s) { return a.concat(s.offer ? exSteps(q) : s.show ? [] : [s]); }, []).map(function (s) { return { t: s.t, b: s.b, x: s.x, pair: s.pair, vr: s.vr }; }); ls.k = 0; return step(); } topicTalk(); }
  /* ---------- маршруты и клавиши ---------- */
  G.route = function (p, S) {
    G.leave(); if (p[0] === 'hall') { G.hall(); return true; } if (p[0] === 'f' && S) { G.lib(S); return true; } if (p[0] === 's' && S) { if (sc && !sc.klass) ls = null; DD.body.classList.remove('paper'); G.lesson(S); return true; }
    if ((p[0] === 'l' || p[0] === 'tp') && S) { if (!sc || sc.name !== S) G.lib(S); G.book(S, p[0] === 'l' ? +p[2] : null, p[0] === 'l' ? +p[3] : null, { close: function () { if (/^#\/(l|tp)\//.test(location.hash)) R.go('#/f/' + S); } }); return true; }
    if (!sc || sc.klass) { if (p[0] === 'plan' || p[0] === 'set' || p[0] === 'pr') G.hall(); else G.lib(S || st.room.cur); } hush(); DD.body.classList.add('game', 'paper'); return false;
  };
  G.paper = function () { var a = U.app; a.insertAdjacentHTML('afterbegin', '<button class="px" data-px aria-label="Закрыть">Esc ✕</button>'); a.querySelector('[data-px]').onclick = G.close; a.scrollTop = 0; };
  G.close = function () { var h = location.hash, s = st.room.cur; if (ls && ls.S && F.live(ls.S) && /^#\/x\//.test(h) && R.conf(s).sets[R.conf(s).mode] === ls.S) return R.go('#/s/' + s); R.go(/^#\/(plan|set|pr)/.test(h) || h === '#/e' ? '#/hall' : '#/f/' + s); };
  R.key = function (e) {
    var k = e.code; if (DD.body.classList.contains('spOn')) { if (e.key === 'Escape') { e.preventDefault(); G.spClose(); } return; } if (DD.body.classList.contains('paper')) { if (e.key === 'Escape') { e.preventDefault(); G.close(); } return; } if (!sc) return;
    if (e.key === 'Escape') { e.preventDefault(); if (sc.klass && ls.state === 'talk') return endTalk(); return sc.esc(); } if (e.key === 'Enter' || (e.key === ' ' && sc.klass)) { e.preventDefault(); if (e.repeat || (!sc.klass && !sc.walk && !sc.tr)) return; return enter(); }
    if (sc.tr) return; if (sc.walk) {
      if (sc.pickN && /^[1-5]$/.test(e.key)) { e.preventDefault(); return sc.pickN(+e.key - 1); }
      if (k === 'KeyQ') { again(); return; } if (k === 'KeyF' && sc.offer) { take(); return; } if (k === 'KeyA' || k === 'ArrowLeft') held.l = 1; else if (k === 'KeyD' || k === 'ArrowRight') held.r = 1; else if (k === 'KeyW' || k === 'ArrowUp') sc.row = Math.max(0, sc.row - 1); else if (k === 'KeyS' || k === 'ArrowDown') sc.row = Math.min(3, sc.row + 1); else if (k === 'KeyE') { sc.hov = null; var o = near(); if (o) goSpot(o); } else if (k === 'KeyR' && sc.name) G.tutSet(sc.name); else if (k === 'KeyB' && sc.name && FUN.can(sc.name)) FUN.blitz(sc.name); else return; if (/^Arrow|Key[ADWS]/.test(k)) sc.hov = null; e.preventDefault(); return;
    }
    if (!ls || !sc.klass) return; if (/^[1-9]$/.test(e.key)) { if (ls.state === 'q' || (ls.state === 'talk' && ls.from === 'q')) { var b = $$('.bb [data-a]')[+e.key - 1]; if (b) b.click(); } else if (ls.state === 'open' && ls.S.it[ls.S.i].sh && +e.key < 4) ogr(+e.key); return; }
    if (k === 'ArrowLeft' && ls.state === 'talk') { if (ls.k) { ls.k--; step(); } return; }
    if (k === 'ArrowLeft' && ls.S.i > 0) { ls.S.i--; C.save(); return ask(); } if (k === 'ArrowRight' && ls.S.i < ls.S.it.length && (ls.state === 'q' || ls.state === 'rev')) return next();
    if (ls.state === 'tell') { if (k === 'ArrowLeft') return tellBack(); if (k === 'ArrowRight') return enter(); if (k === 'KeyE' && ls.steps[ls.k].offer) return showEx(); if (k === 'KeyR') return tool('r'); return; } if (k === 'KeyD' && ls.state === 'rev') return topicTalk(); if (/^[1-9]$/.test(e.key) && ls.state === 'rev') { var bo = $$('.bb [data-a]')[+e.key - 1]; if (bo) askOpt(+bo.getAttribute('data-a')); return; } if (k === 'ArrowLeft' && ls.state === 'talk' && ls.k) { ls.k--; return step(); } if (k === 'KeyV' && ls.state === 'rev' && Q().ex) return variants(); var t = TOOLS.filter(function (z) { return z[2] === k; })[0]; if (t) { e.preventDefault(); tool(t[0]); }
  };
  DD.addEventListener('keyup', function (e) { if (e.code === 'KeyA' || e.code === 'ArrowLeft') held.l = 0; if (e.code === 'KeyD' || e.code === 'ArrowRight') held.r = 0; }); addEventListener('blur', function () { held = {}; });
  R.show = G.lesson; F.show = G.lib; F.hall = G.hall; R.leave = G.leave;
})();
