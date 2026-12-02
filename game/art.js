/* =====================================================================
   ГРАФИКА: загрузка наборов (CC0), герой (рисуется кодом), фоны сцен,
   факелы, монстры с анимациями.
   Наборы: Luiz Melo «Monsters Creatures Fantasy», 0x72 «DungeonTileset II».
   ===================================================================== */
(function () {
  'use strict';
  var A = window.DA = {};
  var W = 480, H = 270;
  A.W = W; A.H = H;

  var img = function (src) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { no(new Error(src)); }; i.src = src; }); };

  /* ---------- атлас 0x72 ---------- */
  A.tiles = {};
  A.anim = {};           /* имя → [кадры] */
  A.load = function () {
    var jobs = [img('game/assets/dungeon.png'), fetch('game/assets/dungeon_tiles.txt').then(function (r) { return r.text(); })];
    return Promise.all(jobs).then(function (r) {
      A.sheet = r[0];
      r[1].split(/\r?\n/).forEach(function (line) {
        var p = line.trim().split(/\s+/); if (p.length < 5) return;
        var t = { x: +p[1], y: +p[2], w: +p[3], h: +p[4] }; A.tiles[p[0]] = t;
        var m = p[0].match(/^(.*?)(?:_anim)?_f(\d+)$/); if (m) { (A.anim[m[1]] = A.anim[m[1]] || [])[+m[2]] = t; }
      });
      buildHero();
    });
  };
  A.tile = function (c, name, x, y, s, flip) {
    var t = A.tiles[name]; if (!t) return; s = s || 1;
    if (flip) { c.save(); c.translate(x + t.w * s, y); c.scale(-1, 1); c.drawImage(A.sheet, t.x, t.y, t.w, t.h, 0, 0, t.w * s, t.h * s); c.restore(); }
    else c.drawImage(A.sheet, t.x, t.y, t.w, t.h, x, y, t.w * s, t.h * s);
  };
  /* ---------- ГЕРОЙ: пиксельный парень в бирюзовом плаще ---------- */
  var HW = 48, HH = 44, HX = 18;   /* холст кадра; HX — центр тела, ноги внизу */
  var LOOK = { hair: 'spiky', item: 'sword' };
  function sh(c, k) { var n = parseInt(c.slice(1), 16), f = function (v) { return Math.max(0, Math.min(255, Math.round(v * k))); }; return '#' + [f(n >> 16), f(n >> 8 & 255), f(n & 255)].map(function (v) { return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
  /* свой герой: o = { hair: стиль, item: в руке, col: { hair, skin, coat, shirt, pants } } */
  A.setLook = function (o) {
    o = o || {}; var C2 = o.col || {}; LOOK.hair = o.hair || 'spiky'; LOOK.item = o.item || 'sword';
    if (C2.hair) { PAL.hair = C2.hair; PAL.hairL = sh(C2.hair, 1.6); } if (C2.skin) { PAL.skin = C2.skin; PAL.skinS = sh(C2.skin, .85); }
    if (C2.coat) { PAL.coat = C2.coat; PAL.coatD = sh(C2.coat, .68); PAL.coatL = sh(C2.coat, 1.45); } if (C2.shirt) { PAL.shirt = C2.shirt; PAL.shirtD = sh(C2.shirt, .7); }
    if (C2.pants) { PAL.pants = C2.pants; PAL.pantsD = sh(C2.pants, .72); }
    buildHero();
  };
  A.heroPAL = PAL;
  var PAL = { o: '#120e18', hair: '#1f1d2b', hairL: '#3a3852', skin: '#f2c4a0', skinS: '#d4977a', eye: '#14101c',
    coat: '#13807a', coatD: '#0b5752', coatL: '#2fb3a8', shirt: '#b23a40', shirtD: '#7e2530', pants: '#2b2a38', pantsD: '#1d1c27', boot: '#17141f',
    blade: '#e6e9f2', bladeD: '#9aa0b4', hilt: '#c8922a', guard: '#ffd25a' };
  function px(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
  function line(c, x0, y0, x1, y1, col, th) {
    var dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx - dy; th = th || 1;
    for (var i = 0; i < 200; i++) { px(c, x0, y0, th, th, col); if (x0 === x1 && y0 === y1) break; var e2 = 2 * e; if (e2 > -dy) { e -= dy; x0 += sx; } if (e2 < dx) { e += dx; y0 += sy; } }
  }
  function drawHeroPose(c, pose) {
    /* pose: {legF, legB, lift, coatTail, arm:'idle'|'up'|'slash'|'follow'|'hurt', bob, lean} */
    var b = pose.bob || 0, X = HX + (pose.lean || 0);
    /* задняя нога */
    px(c, X - 3 + pose.legB, 30 + b, 3, 9 - (pose.liftB || 0), PAL.pantsD); px(c, X - 4 + pose.legB, 39 - (pose.liftB || 0), 5, 2, PAL.boot);
    /* передняя нога */
    px(c, X + 1 + pose.legF, 30 + b, 3, 9 - (pose.liftF || 0), PAL.pants); px(c, X + 1 + pose.legF, 39 - (pose.liftF || 0), 5, 2, PAL.boot);
    /* плащ: развевающийся хвост сзади */
    var tail = pose.coatTail || 0;
    for (var y = 18; y <= 35; y++) {
      var k = (y - 18) / 17, l = Math.round(X - 5 - k * (2 + tail)), r = Math.round(X + 5 + k * 1.5);
      px(c, l, y + b, r - l + 1, 1, PAL.coat); px(c, l, y + b, 2, 1, PAL.coatD); px(c, r - 1, y + b, 1, 1, PAL.coatL);
    }
    /* рубашка и пояс */
    px(c, X, 19 + b, 3, 9, PAL.shirt); px(c, X, 19 + b, 1, 9, PAL.shirtD); px(c, X - 4, 28 + b, 9, 1, PAL.pantsD);
    /* воротник */
    px(c, X - 3, 17 + b, 3, 3, PAL.coatD); px(c, X + 3, 17 + b, 3, 3, PAL.coatD);
    /* голова */
    var hy = 6 + b;
    px(c, X - 3, hy + 3, 10, 9, PAL.skin); px(c, X - 3, hy + 10, 10, 2, PAL.skinS); px(c, X + 1, hy + 12, 3, 2, PAL.skinS);
    /* глаз и рот (смотрит вправо) */
    px(c, X + 4, hy + 6, 1, 2, PAL.eye); px(c, X + 4, hy + 10, 2, 1, PAL.skinS);
    /* волосы: острые пряди */
    var hs = LOOK.hair;
    if (hs === 'spiky') {
      px(c, X - 4, hy, 11, 5, PAL.hair); px(c, X - 5, hy + 2, 3, 9, PAL.hair); px(c, X + 5, hy + 3, 3, 3, PAL.hair);
      px(c, X - 1, hy - 2, 2, 2, PAL.hair); px(c, X + 2, hy - 3, 2, 3, PAL.hair); px(c, X + 5, hy - 1, 2, 2, PAL.hair); px(c, X - 4, hy - 1, 2, 2, PAL.hair);
      px(c, X + 6, hy + 5, 2, 3, PAL.hair); px(c, X + 2, hy + 4, 2, 2, PAL.hair);
      px(c, X, hy + 1, 4, 1, PAL.hairL); px(c, X - 3, hy + 2, 2, 1, PAL.hairL);
    } else if (hs === 'short') {
      px(c, X - 4, hy + 1, 11, 4, PAL.hair); px(c, X - 4, hy + 3, 3, 5, PAL.hair); px(c, X + 4, hy + 3, 3, 2, PAL.hair); px(c, X - 1, hy + 1, 5, 1, PAL.hairL);
    } else if (hs === 'long') {
      px(c, X - 4, hy, 11, 5, PAL.hair); px(c, X - 6, hy + 2, 4, 18, PAL.hair); px(c, X + 5, hy + 3, 3, 4, PAL.hair); px(c, X - 5, hy + 18, 3, 3, PAL.hair); px(c, X - 1, hy + 1, 5, 1, PAL.hairL); px(c, X - 5, hy + 4, 1, 10, PAL.hairL);
    } else if (hs === 'bun') {
      px(c, X - 4, hy + 1, 11, 4, PAL.hair); px(c, X - 5, hy + 3, 3, 6, PAL.hair); px(c, X - 4, hy - 4, 6, 5, PAL.hair); px(c, X - 3, hy - 3, 3, 1, PAL.hairL); px(c, X + 4, hy + 3, 3, 2, PAL.hair);
    } else if (hs === 'hood') {
      px(c, X - 5, hy - 1, 13, 5, PAL.coatD); px(c, X - 6, hy + 2, 4, 12, PAL.coatD); px(c, X + 6, hy + 2, 2, 6, PAL.coatD); px(c, X - 3, hy, 8, 1, PAL.coatL);
    } else if (hs === 'curly') {
      for (var ci = 0; ci < 7; ci++) px(c, X - 5 + ci * 2, hy - 1 + (ci % 2), 3, 4, PAL.hair); px(c, X - 6, hy + 2, 3, 7, PAL.hair); px(c, X + 5, hy + 2, 3, 4, PAL.hair); px(c, X - 2, hy, 2, 1, PAL.hairL); px(c, X + 2, hy + 1, 2, 1, PAL.hairL);
    }
    /* рука + меч */
    var sx = X + 4, sy = 19 + b, hx, hyy, tx, ty;
    if (pose.arm === 'up') { hx = X + 2; hyy = 12 + b; tx = X - 8; ty = -2 + b; }
    else if (pose.arm === 'slash') { hx = X + 10; hyy = 21 + b; tx = X + 27; ty = 19 + b; }
    else if (pose.arm === 'follow') { hx = X + 8; hyy = 26 + b; tx = X + 20; ty = 38 + b; }
    else if (pose.arm === 'hurt') { hx = X + 3; hyy = 26 + b; tx = X + 12; ty = 36 + b; }
    else { hx = X + 6; hyy = 26 + b; tx = X + 15; ty = 36 + b; }
    line(c, sx, sy, hx, hyy, PAL.coat, 3); line(c, sx + 1, sy, hx, hyy, PAL.coatL, 1);
    var it = LOOK.item;
    if (it === 'sword') { line(c, hx, hyy, tx, ty, PAL.blade, 2); line(c, hx + 1, hyy + 1, tx, ty, PAL.bladeD, 1); px(c, hx - 1, hyy - 1, 3, 3, PAL.guard); }
    else if (it === 'book') { px(c, hx - 1, hyy - 3, 7, 9, '#7a2f2f'); px(c, hx, hyy - 2, 5, 7, '#a33b3b'); px(c, hx + 5, hyy - 2, 1, 7, '#efe6d8'); px(c, hx + 1, hyy, 3, 1, '#e0a92e'); }
    else if (it === 'staff') { line(c, hx, hyy + 12, hx + 2, hyy - 14, '#7a4a2a', 2); px(c, hx, hyy - 18, 5, 5, '#85B7EB'); px(c, hx + 1, hyy - 17, 2, 2, '#e8f4ff'); }
    else if (it === 'pen') { line(c, hx, hyy, hx + 5, hyy - 7, '#2b3442', 2); px(c, hx + 5, hyy - 8, 2, 2, '#e0a92e'); }
    px(c, hx, hyy, 2, 2, PAL.skin);
  }
  function outline(cv) {
    var c = cv.getContext('2d'), d = c.getImageData(0, 0, cv.width, cv.height), p = d.data, w = cv.width, h = cv.height;
    var a = function (x, y) { return x >= 0 && y >= 0 && x < w && y < h && p[(y * w + x) * 4 + 3] > 0; };
    var o = c.createImageData(w, h), q = o.data;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var i = (y * w + x) * 4;
      if (p[i + 3] > 0) { q[i] = p[i]; q[i + 1] = p[i + 1]; q[i + 2] = p[i + 2]; q[i + 3] = 255; }
      else if (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1)) { q[i] = 18; q[i + 1] = 14; q[i + 2] = 24; q[i + 3] = 255; }
    }
    c.putImageData(o, 0, 0); return cv;
  }
  function mk(pose) { var cv = document.createElement('canvas'); cv.width = HW; cv.height = HH; drawHeroPose(cv.getContext('2d'), pose); return outline(cv); }
  function buildHero() {
    A.hero = {
      idle: [mk({ legF: 0, legB: 0, bob: 0 }), mk({ legF: 0, legB: 0, bob: 1, coatTail: 1 })],
      walk: [mk({ legF: 3, legB: -3, coatTail: 3, liftB: 1 }), mk({ legF: 1, legB: -1, bob: -1, coatTail: 4 }), mk({ legF: -3, legB: 3, coatTail: 3, liftF: 1 }), mk({ legF: -1, legB: 1, bob: -1, coatTail: 4 })],
      attack: [mk({ legF: 2, legB: -2, arm: 'up', lean: -1 }), mk({ legF: 4, legB: -4, arm: 'slash', lean: 2, coatTail: 5 }), mk({ legF: 3, legB: -3, arm: 'follow', lean: 1, coatTail: 3 })],
      hurt: [mk({ legF: -1, legB: 1, arm: 'hurt', lean: -2, coatTail: 2 })]
    };
  }
  /* нарисовать героя: x — центр, y — пол */
  A.drawHero = function (c, anim, f, x, y, s, flash) {
    var list = A.hero[anim] || A.hero.idle, n = list.length; f = Math.floor(f) || 0;
    var fr = list[((f % n) + n) % n]; s = s || 2;
    c.drawImage(fr, Math.round(x - HX * s), Math.round(y - 41 * s), HW * s, HH * s);
    if (flash) { c.save(); c.globalCompositeOperation = 'source-atop'; c.restore(); }
  };

  /* ---------- факел ---------- */
  A.torch = function (c, x, y, t) {
    var f = Math.sin(t / 90) + Math.sin(t / 37) * 0.5;
    var g = c.createRadialGradient(x, y - 6, 2, x, y - 6, 70 + f * 4);
    g.addColorStop(0, 'rgba(255,190,90,0.32)'); g.addColorStop(1, 'rgba(255,150,40,0)');
    c.fillStyle = g; c.fillRect(x - 80, y - 86, 160, 160);
    c.fillStyle = '#2c2630'; c.fillRect(x - 2, y, 4, 9); c.fillStyle = '#4a4252'; c.fillRect(x - 4, y - 1, 8, 3);
    var h = 9 + Math.round(f * 1.5);
    c.fillStyle = '#e0441c'; c.fillRect(x - 3, y - h + 2, 6, h - 1);
    c.fillStyle = '#ff9a1f'; c.fillRect(x - 2, y - h + 3, 4, h - 3);
    c.fillStyle = '#ffe28a'; c.fillRect(x - 1, y - 4, 2, 3);
    if ((Math.floor(t / 140) % 3) === 0) { c.fillStyle = '#ffb347'; c.fillRect(x + (Math.floor(t / 70) % 3) - 1, y - h - 2, 1, 1); }
  };

  /* ---------- фоны ---------- */
  function wall(c, y0, y1, dark) {
    for (var y = y0; y < y1; y += 16) for (var x = 0; x < W; x += 16) A.tile(c, 'wall_mid', x, y);
    for (var x2 = 0; x2 < W; x2 += 16) A.tile(c, 'wall_top_mid', x2, y0 - 16);
    if (dark) { c.fillStyle = 'rgba(8,6,16,' + dark + ')'; c.fillRect(0, y0 - 16, W, y1 - y0 + 16); }
  }
  function floorRow(c, y0) {
    for (var y = y0; y < H; y += 16) for (var x = 0; x < W; x += 16) { var k = ((x * 7 + y * 13) >> 4) % 8; A.tile(c, 'floor_' + (k === 7 ? 3 : k === 6 ? 2 : 1), x, y); }
    c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(0, y0, W, 6);
  }
  function vignette(c, k) {
    var g = c.createRadialGradient(W / 2, H * 0.55, H * 0.35, W / 2, H * 0.55, W * 0.7);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,' + (k || 0.6) + ')'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  }
  A.FLOOR_Y = 214;

  /* МИРЫ ТЕМ: у каждой темы своя гамма стен и пола, свой декор и частицы в воздухе */
  A.THEMES = {
    crypt: { name: 'Склеп', wall: null, floor: null, fx: 'dust' },
    ice: { name: 'Ледяная пещера', wall: '#7fb6ff', floor: '#a8d4ff', fx: 'snow', deco: 'icicles' },
    lava: { name: 'Лавовые залы', wall: '#ff7a45', floor: '#ff9a55', fx: 'embers', deco: 'cracks' },
    library: { name: 'Запретная библиотека', wall: '#d8b27a', floor: '#c99a62', fx: 'dust', deco: 'shelves' },
    swamp: { name: 'Гнилое болото', wall: '#7fae5c', floor: '#6f9a4e', fx: 'bubbles', deco: 'fog' },
    temple: { name: 'Храм мудрецов', wall: '#f0dfae', floor: '#e6cf94', fx: 'sparkle', deco: 'fountain' },
    shadow: { name: 'Теневой разлом', wall: '#8e74d6', floor: '#7a62bf', fx: 'wisps', deco: 'runes' },
    blood: { name: 'Багровая арена', wall: '#d65a5a', floor: '#c24848', fx: 'embers', deco: 'cracks' }
  };
  function tintArea(c, col, y0, y1) { if (!col) return; c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = col; c.fillRect(0, y0, W, y1 - y0); c.restore(); }
  function themeDeco(c, th, t) {
    if (th.deco === 'icicles') { c.fillStyle = 'rgba(220,240,255,.85)'; for (var i = 0; i < W; i += 23) { var hh = 8 + (i * 7) % 14; c.beginPath(); c.moveTo(i, 32); c.lineTo(i + 6, 32); c.lineTo(i + 3, 32 + hh); c.fill(); } }
    if (th.deco === 'cracks') { for (var k = 0; k < 7; k++) { var x = (k * 71 + 20) % W, a = 0.5 + 0.3 * Math.sin(t / 300 + k); c.fillStyle = 'rgba(255,120,30,' + a.toFixed(2) + ')'; c.fillRect(x, A.FLOOR_Y + 10 + (k % 3) * 14, 22, 2); c.fillRect(x + 8, A.FLOOR_Y + 12 + (k % 3) * 14, 2, 6); } }
    if (th.deco === 'shelves') { [[24, 60], [380, 60]].forEach(function (p) { c.fillStyle = '#3a2412'; c.fillRect(p[0], p[1], 70, 90); for (var r = 0; r < 3; r++) for (var b = 0; b < 8; b++) { c.fillStyle = ['#a32d2d', '#185fa5', '#3b6d11', '#ba7517', '#534ab7', '#0f6e56'][(b + r * 3) % 6]; c.fillRect(p[0] + 4 + b * 8, p[1] + 6 + r * 28, 6, 20); } }); }
    if (th.deco === 'fog') { for (var f = 0; f < 4; f++) { var fx = ((t / 60 + f * 140) % (W + 160)) - 80; c.fillStyle = 'rgba(140,200,110,.10)'; c.beginPath(); c.ellipse(fx, A.FLOOR_Y - 6, 90, 14, 0, 0, 7); c.fill(); } }
    if (th.deco === 'fountain') { var ff = Math.floor(t / 150) % 3; A.tile(c, 'wall_fountain_top_1', 232, 48); A.tile(c, 'wall_fountain_mid_blue_anim_f' + ff, 232, 64); A.tile(c, 'wall_fountain_basin_blue_anim_f' + ff, 232, 80); }
    if (th.deco === 'runes') { for (var r2 = 0; r2 < 5; r2++) { var ra = 0.35 + 0.3 * Math.sin(t / 500 + r2 * 1.3); c.strokeStyle = 'rgba(180,140,255,' + ra.toFixed(2) + ')'; c.lineWidth = 2; c.beginPath(); c.arc(60 + r2 * 90, 120, 9, 0, 7); c.moveTo(60 + r2 * 90 - 6, 120); c.lineTo(60 + r2 * 90 + 6, 120); c.stroke(); } }
  }
  function themeFx(c, th, t) {
    if (A.lite) return;
    var n = 26;
    for (var i = 0; i < n; i++) {
      var p = (t / (th.fx === 'snow' ? 7000 : 5000) + i / n) % 1, x = (i * 97 + Math.sin(t / 900 + i) * 12) % W, y;
      if (th.fx === 'snow') { y = p * H; c.fillStyle = 'rgba(235,245,255,.8)'; c.fillRect(x, y, 2, 2); }
      else if (th.fx === 'embers') { y = H - p * H; c.fillStyle = 'rgba(255,' + (120 + (i % 4) * 30) + ',40,' + (1 - p).toFixed(2) + ')'; c.fillRect(x, y, 2, 2); }
      else if (th.fx === 'bubbles') { y = A.FLOOR_Y + 30 - p * 60; c.strokeStyle = 'rgba(150,230,120,' + (1 - p).toFixed(2) + ')'; c.strokeRect(x, y, 3, 3); }
      else if (th.fx === 'sparkle') { y = 40 + (i * 37) % 150; if ((Math.floor(t / 200) + i) % 9 === 0) { c.fillStyle = 'rgba(255,240,180,.9)'; c.fillRect(x, y, 2, 2); } }
      else if (th.fx === 'wisps') { y = 60 + (i * 41) % 140 + Math.sin(t / 700 + i) * 8; c.fillStyle = 'rgba(160,120,240,' + (0.15 + 0.15 * Math.sin(t / 600 + i)).toFixed(2) + ')'; c.fillRect(x, y, 6, 2); }
      else { y = 40 + (i * 29) % 170 + p * 10; c.fillStyle = 'rgba(220,210,190,.18)'; c.fillRect(x, y, 1, 1); }
    }
  }
  A.bgRoom = function (c, t, opt) {
    opt = opt || {};
    var th = A.THEMES[opt.theme] || A.THEMES.crypt;
    c.fillStyle = '#0c0a12'; c.fillRect(0, 0, W, H);
    wall(c, 32, A.FLOOR_Y, 0.25);
    tintArea(c, th.wall, 16, A.FLOOR_Y);
    /* колонны и знамёна */
    [70, 200, 330, 450].forEach(function (x, i) { A.tile(c, 'column', x - 8, A.FLOOR_Y - 48); if (i < 3) A.tile(c, ['wall_banner_red', 'wall_banner_blue', 'wall_banner_green'][(i + (opt.seed || 0)) % 3], x + 57, 70); });
    if (opt.goo) A.tile(c, 'wall_goo', 150, 110);
    if (opt.hole) A.tile(c, 'wall_hole_1', 400, 140);
    floorRow(c, A.FLOOR_Y);
    tintArea(c, th.floor, A.FLOOR_Y, H);
    themeDeco(c, th, t);
    [135, 265, 395].forEach(function (x) { A.torch(c, x, 96, t + x * 7); });
    /* дверь-выход справа */
    if (opt.exit) { A.tile(c, 'doors_frame_left', W - 52, A.FLOOR_Y - 32); A.tile(c, opt.exitOpen ? 'doors_leaf_open' : 'doors_leaf_closed', W - 52, A.FLOOR_Y - 32); }
    themeFx(c, th, t);
    vignette(c, 0.55);
  };

})();
