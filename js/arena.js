/* Арена: монстры из старой игры (Dungeon) и персонажи этой игры задают вопросы предмета.
   Этажи идут подряд, вопросы случайные, каждые 5 этажей — босс. У монстра столько жизней, сколько вопросов:
   ответил верно — герой бьёт, ошибся — монстр атакует тебя. 3 сердца; после босса +1 сердце и точка продолжения.
   Прогресс: st.arena[s] = { best, cp }. Ответы засчитываются в повторение (C.rate). */
(function () {
  var DD = document, st = C.st, esc = U.esc, W = 400, H = 176, FY = 148;
  var LMP = 'game/people/extra/mon/';
  /* монстры из Dungeon (Luiz Melo, chierit): размер кадра, «ноги», куда смотрят */
  var LM = { mushroom: { n: 'Гриб', fw: 150, cx: 75, foot: 100, flip: true, s: 1.3 }, goblin: { n: 'Гоблин', fw: 150, cx: 75, foot: 100, flip: true, s: 1.3 }, skeleton: { n: 'Скелет', fw: 150, cx: 75, foot: 100, flip: true, s: 1.3 },
    flyingeye: { n: 'Летающий глаз', fw: 150, cx: 75, foot: 100, flip: true, s: 1.3, fly: 1 }, evilwizard: { n: 'Злой маг', fw: 150, cx: 75, foot: 100, flip: false, s: 1.6 }, demonslime: { n: 'Демон-слизень', fw: 288, cx: 145, foot: 158, flip: false, s: .95 } };
  var NORMAL = ['mushroom', 'goblin', 'skeleton', 'flyingeye'], BOSS = ['evilwizard', 'demonslime', 'reaper', 'ewiz', 'king2', 'fdemon', 'bdemon'];
  var img = {}; function im(p) { if (!img[p]) { img[p] = new Image(); img[p].src = p; } return img[p]; }
  function lmImg(k, a) { return im(LMP + k + '/' + a + '.png'); }
  function tname(k) { var z = (window.TUTOR_LIST || []).filter(function (x) { return x[0] === k; })[0]; return z ? z[1] : k === 'fdemon' ? 'Огненный демон' : k === 'bdemon' ? 'Синий демон' : k; }
  function pool() { var t = (window.TUTOR_LIST || []).map(function (z) { return z[0]; }).filter(function (k) { return BOSS.indexOf(k) < 0; }); return NORMAL.concat(t); }
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }

  var A = null, cv, c, raf = 0, root;
  function rec() { st.arena = st.arena || {}; return st.arena[A.s] = st.arena[A.s] || { best: 0, cp: 1 }; }

  /* ---------- окно ---------- */
  function open(s, o) {
    if (A) close(); A = { s: s, me: o && o.me, onClose: o && o.onClose, used: {}, t0: performance.now(), fx: [], shake: 0 };
    root = DD.createElement('div'); root.id = 'arena'; root.className = 'arin'; root.innerHTML = '<div class="arh"><button class="arx" data-x>✕ Выйти</button><b class="arf"></b><span class="arlg">АВТОМАТ</span></div><div class="arcv"><canvas width="' + W * 2 + '" height="' + H * 2 + '"></canvas><div class="arm"></div></div><div class="arq"></div>';
    DD.body.appendChild(root); cv = root.querySelector('canvas'); c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
    root.querySelector('[data-x]').onclick = close; addEventListener('keydown', key, true);
    if (window.MOOD) MOOD.scene('exam'); A.ph = 'menu'; A.mon = null; A.hp = 3; menu(); loop();
  }
  function close() { if (!A || A.closing) return; A.closing = 1; removeEventListener('keydown', key, true); var cb = A.onClose, el = root; el.className = 'arout'; if (window.MOOD) MOOD.scene('lib'); C.save(); setTimeout(function () { cancelAnimationFrame(raf); el.remove(); A = null; if (cb) cb(); }, 380); }
  function key(e) { if (!A) return; e.stopPropagation(); var k = e.key; if (k === 'Escape') { e.preventDefault(); return close(); }
    if (/^[1-9]$/.test(k)) { var b = root.querySelectorAll('.aro')[+k - 1]; if (b && !b.disabled) { e.preventDefault(); b.click(); } return; }
    if (k === 'Enter' || k === ' ') { var n = root.querySelector('.arq .arn'); if (n) { e.preventDefault(); n.click(); } } }
  function menu() {
    var r = rec(), q = root.querySelector('.arq'); hud();
    q.innerHTML = '<div class="armenu"><h3>' + esc(C.name[A.s]) + ': монстры</h3><p class="arblink">▶ ГОТОВ ИГРАТЬ?</p><h3 hidden>' + esc(C.name[A.s]) + '</h3><p>Монстры задают вопросы. Верно — ты бьёшь, ошибся — бьют тебя. У тебя 3 сердца. Каждые 5 этажей — босс: победишь — +1 сердце и сюда можно вернуться.</p>' + (r.best ? '<p class="arrec">Рекорд: этаж ' + r.best + '</p>' : '') +
      '<div class="arbt">' + (r.cp > 1 ? '<button class="arn on" data-f="' + r.cp + '">▶ С этажа ' + r.cp + '</button><button data-f="1">С начала</button>' : '<button class="arn on" data-f="1">▶ Старт</button>') + '</div></div>';
    q.querySelectorAll('[data-f]').forEach(function (b) { b.onclick = function () { A.hp = 3; A.floor = +b.getAttribute('data-f'); spawn(); }; });
  }
  function hud() { if (!A) return; var f = root.querySelector('.arf'), m = A.mon;
    f.innerHTML = A.floor ? 'Этаж ' + A.floor + (m && m.boss ? ' <em>БОСС</em>' : '') : esc(C.name[A.s]); }

  /* ---------- бой ---------- */
  function spawn() {
    var boss = A.floor % 5 === 0, P = Math.random() < .5 ? NORMAL : pool().filter(function (z) { return NORMAL.indexOf(z) < 0; }), k = boss ? BOSS[(A.floor / 5 - 1) % BOSS.length] : P[Math.floor(Math.random() * P.length)], hp = boss ? Math.min(8, 4 + Math.floor(A.floor / 5)) : Math.min(5, 2 + Math.floor(A.floor / 6));
    A.mon = { k: k, lm: LM[k], n: LM[k] ? LM[k].n : tname(k), boss: boss, hp: hp, max: hp, t0: performance.now(), st: 'in' }; A.anim = null; hud();
    if (boss && window.MOOD) MOOD.sfx.boss(); banner(boss ? 'БОСС: ' + A.mon.n : 'Этаж ' + A.floor, boss);
    setTimeout(ask, boss ? 1300 : 800);
  }
  function banner(t, red) { var m = root.querySelector('.arm'); m.className = 'arm show' + (red ? ' red' : ''); m.textContent = t; clearTimeout(banner.h); banner.h = setTimeout(function () { m.className = 'arm'; }, 1300); }
  function pickQ() { var all = F.all(A.s, 'test').filter(function (q) { return q.v && q.v.length > 1 && !q.img; }), free = all.filter(function (q) { return !A.used[q.id]; }); if (!free.length) { A.used = {}; free = all; } var q = free[Math.floor(Math.random() * free.length)]; A.used[q.id] = 1; return q; }
  function txt(s) { s = String(s || ''); var out = '', re = /```(\w*)\n?([\s\S]*?)```/g, m, last = 0; while ((m = re.exec(s))) { out += esc(s.slice(last, m.index)); out += '<pre>' + esc(m[2]) + '</pre>'; last = re.lastIndex; } return out + esc(s.slice(last)); }
  function optTxt(v) { return txt(String(v[0]).replace(/\*\*/g, '')) + (v[1] ? ' <span class="tr">(' + esc(v[1]) + ')</span>' : ''); }
  function ask() {
    if (!A || !A.mon) return; var q = A.q = pickQ(), ord = A.ord = shuf(q.v.map(function (x, i) { return i; })), box = root.querySelector('.arq'); A.ph = 'ask';
    box.innerHTML = '<div class="arqt">' + txt(q.tr || q.q) + '</div><div class="aros">' + ord.map(function (k, i) { return '<button class="aro" data-k="' + k + '"><em>' + (i + 1) + '</em>' + optTxt(q.v[k]) + '</button>'; }).join('') + '</div>';
    box.querySelectorAll('.aro').forEach(function (b) { b.onclick = function () { answer(+b.getAttribute('data-k'), b); }; }); box.scrollTop = 0;
  }
  function answer(k, b) {
    if (A.ph !== 'ask') return; A.ph = 'anim'; var ok = k === 0, box = root.querySelector('.arq'); C.rate(A.s, A.q.id, ok ? 2 : 0); C.save();
    box.querySelectorAll('.aro').forEach(function (x) { x.disabled = true; if (+x.getAttribute('data-k') === 0) x.classList.add('ok'); }); if (!ok) b.classList.add('no');
    A.anim = { who: ok ? 'hero' : 'mon', t0: performance.now(), hit: 0 };
    if (ok) { setTimeout(function () { if (window.MOOD) MOOD.sfx.slash(); }, 180); }
  }
  function why(q) { var w = q.why || String(q.ex || '').split('\n').filter(function (l) { return l && !/^(Почему не|Ловушк|[—-] )/.test(l); }).slice(0, 2).join(' '); return w.length > 320 ? w.slice(0, 317) + '…' : w; }
  function afterHit() {
    var m = A.mon, box = root.querySelector('.arq');
    if (A.anim.who === 'hero') { hud(); if (m.hp <= 0) { m.st = 'die'; m.t0 = performance.now(); if (window.MOOD) MOOD.sfx.die(); setTimeout(won, m.lm ? 1300 : 900); } else setTimeout(ask, 650); A.anim = null; return; }
    hud(); A.anim = null;
    box.insertAdjacentHTML('beforeend', '<div class="arfb"><b>Правильно:</b> ' + optTxt(A.q.v[0]) + (why(A.q) ? '<p>' + esc(why(A.q)) + '</p>' : '') + '<button class="arn on">' + (A.hp > 0 ? 'Дальше' : 'Итог') + '</button></div>');
    box.querySelector('.arfb .arn').onclick = function () { if (A.hp > 0) ask(); else lose(); }; box.querySelector('.arfb').scrollIntoView({ block: 'nearest' });
  }
  function won() {
    if (!A) return; var r = rec(), m = A.mon; r.best = Math.max(r.best || 0, A.floor);
    if (m.boss) { r.cp = A.floor + 1; A.hp = Math.min(3, A.hp + 1); banner('Босс побеждён! +1 ♥', false); }
    C.save(); A.floor++; setTimeout(function () { if (A) spawn(); }, m.boss ? 1400 : 500);
  }
  function lose() {
    var r = rec(), box = root.querySelector('.arq'); A.ph = 'over'; A.mon.st = 'win'; r.best = Math.max(r.best || 0, A.floor - 1); C.save();
    box.innerHTML = '<div class="armenu"><h3>Поражение на этаже ' + A.floor + '</h3><p>Рекорд: этаж ' + (r.best || 0) + '. Ошибки уже в шкафу ошибок — повтори их с репетитором, и в следующий раз пройдёшь дальше.</p><div class="arbt"><button class="arn on" data-r>' + (r.cp > 1 ? 'Ещё раз с этажа ' + r.cp : 'Ещё раз') + '</button><button data-c>В библиотеку</button></div></div>';
    box.querySelector('[data-r]').onclick = function () { A.hp = 3; A.floor = r.cp || 1; spawn(); }; box.querySelector('[data-c]').onclick = close;
  }

  /* ---------- рисование ---------- */
  function px(x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function bg(t, boss) {
    var g = c.createLinearGradient(0, 0, 0, FY); g.addColorStop(0, boss ? '#1a0608' : '#0d0a14'); g.addColorStop(1, boss ? '#3a1010' : '#221a2a'); c.fillStyle = g; c.fillRect(0, 0, W, FY);
    for (var y = 20; y < FY; y += 14) for (var x = (y / 14 % 2) * 14 - 14; x < W; x += 28) { px(x, y, 27, 13, boss ? 'rgba(90,30,30,.35)' : 'rgba(70,60,90,.3)'); }
    [60, 200, 340].forEach(function (x) { c.fillStyle = '#07050a'; c.beginPath(); c.moveTo(x - 34, FY); c.lineTo(x - 34, 70); c.arc(x, 70, 34, Math.PI, 0); c.lineTo(x + 34, FY); c.fill(); });
    [[130, 66], [270, 66]].forEach(function (p, i) { if (window.DA && DA.torch) DA.torch(c, p[0], p[1], t + i * 300); });
    [30, 370].forEach(function (x, i) { var sw = Math.sin(t / 900 + i) * 1.5; px(x - 9, 18, 18, 3, '#3a2412'); c.fillStyle = boss ? '#8a1010' : '#5a2a6a'; c.beginPath(); c.moveTo(x - 8, 21); c.lineTo(x + 8, 21); c.lineTo(x + 8 + sw, 56); c.lineTo(x + sw, 50); c.lineTo(x - 8 + sw, 56); c.fill(); px(x - 3 + sw * .5, 30, 6, 6, '#FAC775'); });
    px(0, FY, W, H - FY, boss ? '#3a2018' : '#3a3040'); for (var i = 0; i < W; i += 24) px(i + ((i / 24) % 2) * 12, FY + 9, 22, 1, 'rgba(0,0,0,.35)'); px(0, FY, W, 2, 'rgba(255,255,255,.08)');
    if (boss) { c.save(); c.globalCompositeOperation = 'lighter'; for (var e = 0; e < 18; e++) { var ex = (e * 71 + t * .02) % W, ey = FY - ((e * 37 + t * .03) % FY); c.fillStyle = 'rgba(255,' + (90 + e * 5) + ',40,.5)'; c.fillRect(ex, ey, 2, 2); } c.restore(); }
  }
  var HEART = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
  function heart(x, y, full, col, beat) { var sc = beat ? 2 : 1.6; HEART.forEach(function (row, j) { for (var i = 0; i < 7; i++) if (row[i] === 'X') { c.fillStyle = full ? (j === 1 && i === 1 ? '#fff' : col) : 'rgba(255,255,255,.14)'; c.fillRect(Math.round(x + (i - 3.5) * sc), Math.round(y + (j - 3) * sc), Math.ceil(sc), Math.ceil(sc)); } if (full) { c.fillStyle = 'rgba(0,0,0,.35)'; } }); }
  function hearts(cx, y, n, max, col, name, t, hitAt) { var gap = 14, x0 = cx - (max - 1) * gap / 2; c.font = 'bold 9px system-ui,sans-serif'; c.textAlign = 'center'; c.fillStyle = 'rgba(0,0,0,.6)'; var tw = c.measureText(name).width; c.fillRect(cx - tw / 2 - 4, y - 23, tw + 8, 12); c.fillStyle = '#fff3d6'; c.fillText(name, cx, y - 14);
    for (var i = 0; i < max; i++) { var lost = hitAt && i === n && t - hitAt < 500; heart(x0 + i * gap, y, i < n, col, lost ? false : i === n - 1 && Math.floor(t / 400) % 2 === 0 && n === 1); if (lost) { var k = (t - hitAt) / 500; c.globalAlpha = 1 - k; heart(x0 + i * gap, y - k * 10, true, '#fff', true); c.globalAlpha = 1; } } }
  function shadow(x, w) { c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(x, FY + 1, w, 3, 0, 0, 7); c.fill(); }
  function hero(t, x) {
    shadow(x, 14); var hurt = A.hurt && t - A.hurt < 400; c.save(); if (hurt && Math.floor((t - A.hurt) / 60) % 2) c.globalAlpha = .45; c.translate(x, 0);
    var ok = A.me && A.me(c, t, A.heroMv, FY); if (!ok) { px(-6, FY - 40, 12, 24, '#3a6ab0'); px(-5, FY - 52, 10, 11, '#f2c4a0'); px(-6, FY - 16, 5, 16, '#2a2a3a'); px(1, FY - 16, 5, 16, '#2a2a3a'); }
    c.restore(); if (hurt) { c.fillStyle = 'rgba(255,40,40,' + (.35 * (1 - (t - A.hurt) / 400)).toFixed(2) + ')'; c.fillRect(0, 0, W, H); }
  }
  function lmFrame(m, act, el, loop) { var L = m.lm, I = lmImg(m.k, act); if (!I.complete || !I.naturalWidth) return null; var n = Math.max(1, Math.round(I.naturalWidth / L.fw)), sp = act === 'idle' ? 130 : act === 'attack' ? (m.k === 'demonslime' ? 55 : 80) : act === 'death' ? (m.k === 'demonslime' ? 50 : 120) : 95, f = Math.floor(el / sp); return { I: I, f: loop ? f % n : Math.min(n - 1, f), n: n, dur: n * sp }; }
  function monster(t, x) {
    var m = A.mon; if (!m) return; var el = t - m.t0, an = A.anim, act = 'idle', ael = 0, dx = 0, alpha = 1, white = 0;
    if (m.st === 'in') { var k = Math.min(1, el / 600); dx = (1 - k) * 160; alpha = k; if (k >= 1) m.st = 'idle'; }
    if (an && an.who === 'mon') { act = 'attack'; ael = t - an.t0; }
    if (an && an.who === 'hero' && an.hit) { var hk = t - an.hit; if (hk < 380) { act = 'takehit'; ael = hk; white = hk < 120; dx = Math.sin(hk / 25) * 3; } }
    if (m.st === 'die') { act = 'death'; ael = el; if (!m.lm) { alpha = Math.max(0, 1 - el / 800); dx = el / 30; } }
    var L = m.lm, sc = m.boss && !L ? 2.5 : 2.1, fy = L && L.fly ? FY - 18 + Math.sin(t / 300) * 4 : FY;
    shadow(x + dx, m.boss ? 30 : 18); c.save(); c.globalAlpha = alpha;
    if (L) { var fr = lmFrame(m, act, act === 'idle' ? t : ael, act === 'idle'); if (!fr && act !== 'idle') fr = lmFrame(m, 'idle', t, true); if (fr) { var s = L.s * (m.boss ? 1.15 : 1); c.save(); c.translate(x + dx, 0); if (L.flip) c.scale(-1, 1); c.drawImage(fr.I, fr.f * L.fw, 0, L.fw, fr.I.naturalHeight, -L.cx * s, fy - L.foot * s, L.fw * s, fr.I.naturalHeight * s); c.restore(); if (act === 'attack' && an && !an.hit && ael > fr.dur * .55) impact(t); if (act === 'attack' && an && ael > fr.dur + 80) endAnim(); } else if (an && an.who === 'mon') { if (!an.hit && ael > 400) impact(t); if (ael > 800) endAnim(); } }
    else { var lun = 0; if (act === 'attack') { lun = Math.sin(Math.min(1, ael / 700) * Math.PI) * 120; if (!an.hit && ael > 380) impact(t); if (ael > 760) endAnim(); } if (window.drawTutorAny) drawTutorAny(c, m.k, act === 'attack' ? ael : t, x + dx - lun, fy, sc, true, { atk: act === 'attack' }); }
    c.restore(); if (white) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x - 40, FY - 110, 80, 110); c.restore(); }
  }
  function impact(t) { var an = A.anim; an.hit = t; A.hurt = t; A.hp = Math.max(0, A.hp - 1); A.shake = t; if (window.MOOD) MOOD.sfx.hurt();  }
  function endAnim() { if (A.anim && !A.anim.done) { A.anim.done = 1; afterHit(); } }
  function heroAttack(t) {
    var an = A.anim, el = t - an.t0, k; if (el < 220) k = el / 220; else if (el < 420) k = 1; else k = Math.max(0, 1 - (el - 420) / 260);
    var hx = 95 + k * 135; A.heroMv = el < 220 || (el > 420 && el < 680);
    if (el > 220 && !an.hit) { an.hit = t; A.shake = t; A.mhit = t; if (A.mon) A.mon.hp = Math.max(0, A.mon.hp - 1);  }
    if (el > 200 && el < 420) { var p = (el - 200) / 220; c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,255,230,' + (1 - p).toFixed(2) + ')'; c.lineWidth = 3; c.beginPath(); c.arc(262, FY - 45, 30 + p * 10, -1.2 + p * .6, .9 + p * .6); c.stroke(); c.strokeStyle = 'rgba(250,199,117,' + (.7 * (1 - p)).toFixed(2) + ')'; c.lineWidth = 1; c.beginPath(); c.arc(262, FY - 45, 22 + p * 10, -1 + p * .6, .8 + p * .6); c.stroke(); c.restore(); }
    if (el > 700) { A.heroMv = false; endAnim(); }
    return hx;
  }
  function loop() {
    raf = requestAnimationFrame(loop); if (!A) return; var t = performance.now(), boss = A.mon && A.mon.boss;
    c.setTransform(2, 0, 0, 2, 0, 0); c.imageSmoothingEnabled = false; var sh = A.shake && t - A.shake < 260 ? (Math.random() - .5) * 6 * (1 - (t - A.shake) / 260) : 0; c.translate(sh, sh * .5);
    bg(t, boss); var hx = 95; A.heroMv = false;
    if (A.anim && A.anim.who === 'hero') hx = heroAttack(t);
    monster(t, 290); hero(t, hx);
    if (A.floor) { hearts(95, 34, A.hp, 3, '#ff4a5a', 'Ты', t, A.hurt); if (A.mon && A.mon.st !== 'die') hearts(290, 34, A.mon.hp, A.mon.max, A.mon.boss ? '#ff7a1a' : '#e0405a', A.mon.n, t, A.mhit); }
    A.fx = A.fx.filter(function (f) { var k = (t - f.t) / 900; if (k > 1) return false; c.globalAlpha = 1 - k; c.fillStyle = f.col; c.font = 'bold 14px system-ui,sans-serif'; c.textAlign = 'center'; c.fillText(f.s, f.x, f.y - k * 26); c.globalAlpha = 1; return true; });
    var vg = c.createRadialGradient(W / 2, H / 2, W * .3, W / 2, H / 2, W * .7); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.5)'); c.fillStyle = vg; c.fillRect(-10, -10, W + 20, H + 20);
  }
  window.ARENA = { open: open, close: close };
})();
