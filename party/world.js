/* Мир «Летающей библиотеки»: своя карта-станция и свои пиксельные герои (космо-библиотекари). */
(function () {
  'use strict';
  var WORLD = window.WORLD = {};
  var T, GW, GH, grid, MAP;

  /* ---------- проходимость: сетка 20 px из комнат и коридоров ---------- */
  function buildGrid(M) {
    T = M.tile || 20; GW = Math.ceil(M.w / T); GH = Math.ceil(M.h / T); grid = new Uint8Array(GW * GH);
    var mark = function (x, y, w, h) { for (var j = Math.floor(y / T); j < Math.ceil((y + h) / T); j++) for (var i = Math.floor(x / T); i < Math.ceil((x + w) / T); i++) if (i >= 0 && j >= 0 && i < GW && j < GH) grid[j * GW + i] = 1; };
    M.rooms.forEach(function (r) { mark(r.x, r.y, r.w, r.h); }); M.cors.forEach(function (c) { mark(c[0], c[1], c[2], c[3]); });
  }
  function open(i, j) { return i >= 0 && j >= 0 && i < GW && j < GH && grid[j * GW + i] === 1; }
  WORLD.hit = function (x, y, R) {
    if (!grid) return false;
    for (var j = Math.floor((y - R) / T); j <= Math.floor((y + R) / T); j++) for (var i = Math.floor((x - R) / T); i <= Math.floor((x + R) / T); i++) if (!open(i, j)) return true;
    for (var k = 0; k < MAP.obs.length; k++) { var o = MAP.obs[k]; if (x + R > o.x && x - R < o.x + o.w && y + R > o.y && y - R < o.y + o.h) return true; }
    return false;
  };

  /* ---------- путь по коридорам (для стрелок-подсказок) ---------- */
  var free = null;
  WORLD.path = function (x0, y0, x1, y1) {
    if (!grid) return null;
    if (!free) { free = new Uint8Array(GW * GH); for (var j = 0; j < GH; j++) for (var i = 0; i < GW; i++) free[j * GW + i] = WORLD.hit(i * T + T / 2, j * T + T / 2, 12) ? 0 : 1; }
    var s = Math.floor(y0 / T) * GW + Math.floor(x0 / T), prev = new Int32Array(GW * GH).fill(-1), q = [s], h = 0, end = -1;
    prev[s] = s;
    while (h < q.length) {
      var k = q[h++], ci = k % GW, cj = (k - ci) / GW;
      if (Math.hypot(ci * T + T / 2 - x1, cj * T + T / 2 - y1) < 60) { end = k; break; }
      for (var d = 0; d < 4; d++) {
        var ni = ci + (d === 0 ? 1 : d === 1 ? -1 : 0), nj = cj + (d === 2 ? 1 : d === 3 ? -1 : 0);
        if (ni < 0 || nj < 0 || ni >= GW || nj >= GH) continue;
        var n = nj * GW + ni; if (prev[n] !== -1 || !free[n]) continue; prev[n] = k; q.push(n);
      }
    }
    if (end < 0) return null;
    var pts = [[x1, y1]]; for (k = end; k !== s; k = prev[k]) pts.push([(k % GW) * T + T / 2, Math.floor(k / GW) * T + T / 2]);
    pts.push([x0, y0]); return pts.reverse();
  };

  /* ---------- рисование карты один раз ---------- */
  var FLOOR = {
    cafe: ['#cfc3a6', '#bfb291', 'check'], green: ['#4e7d3a', '#5a8c44', 'grass'], bridge: ['#2a3a55', '#33476a', 'plate'], lab: ['#d9e4ea', '#c4d3db', 'tile'],
    obs: ['#3b2d5c', '#463670', 'plate'], elec: ['#4a4632', '#58543c', 'stripe'], store: ['#5c5f63', '#6a6d72', 'plate'], gen: ['#5a3a26', '#6b4630', 'plate'],
    med: ['#cfe6f0', '#b9d8e6', 'tile'], archive: ['#7a5232', '#875c38', 'wood'], engine: ['#454a52', '#50565f', 'plate'], server: ['#1f2b40', '#26354f', 'tile']
  };
  function px(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
  function floor(c, x, y, w, h, st) {
    var f = FLOOR[st] || ['#6a6e75', '#757a82', 'plate'], a = f[0], b = f[1], i, j;
    px(c, x, y, w, h, a);
    if (f[2] === 'check') for (j = 0; j < h; j += 40) for (i = ((j / 40) % 2) * 40; i < w; i += 80) px(c, x + i, y + j, 40, 40, b);
    else if (f[2] === 'tile') { for (j = 0; j < h; j += 40) px(c, x, y + j, w, 2, b); for (i = 0; i < w; i += 40) px(c, x + i, y, 2, h, b); }
    else if (f[2] === 'wood') for (j = 0; j < h; j += 20) { px(c, x, y + j, w, 2, b); for (i = ((j / 20) % 3) * 30; i < w; i += 90) px(c, x + i, y + j, 2, 20, b); }
    else if (f[2] === 'grass') for (j = 0; j < h; j += 12) for (i = (j * 7) % 18; i < w; i += 18) px(c, x + i, y + j, 3, 3, b);
    else if (f[2] === 'stripe') for (i = -h; i < w; i += 40) for (j = 0; j < h; j += 4) { var xx = i + j; if (xx >= 0 && xx < w) px(c, x + xx, y + j, 14, 4, b); }
    else { for (j = 0; j < h; j += 60) px(c, x, y + j, w, 3, b); for (j = 0; j < h; j += 60) for (i = 0; i < w; i += 60) { px(c, x + i + 6, y + j + 8, 3, 3, b); px(c, x + i + 50, y + j + 50, 3, 3, b); } }
  }
  function furn(c, o) {
    var x = o.x, y = o.y, w = o.w, h = o.h, k;
    px(c, x + 6, y + h - 4, w, 10, 'rgba(0,0,0,.25)');
    if (o.k === 'table') { c.fillStyle = '#2d5d8a'; c.beginPath(); c.ellipse(x + w / 2, y + h / 2 + 4, w / 2, h / 2 - 6, 0, 0, 7); c.fill(); c.fillStyle = '#4b8cc8'; c.beginPath(); c.ellipse(x + w / 2, y + h / 2, w / 2 - 4, h / 2 - 10, 0, 0, 7); c.fill(); px(c, x + w / 2 - 14, y + h / 2 - 8, 16, 12, '#efe3c4'); px(c, x + w / 2 + 6, y + h / 2 - 4, 8, 8, '#ffd77a'); }
    else if (o.k === 'planter') { px(c, x, y + 20, w, h - 20, '#7a4a2a'); px(c, x, y + 20, w, 6, '#95603a'); for (k = 8; k < w - 8; k += 22) { px(c, x + k, y + 4, 12, 20, '#3f8a3a'); px(c, x + k + 3, y, 6, 8, '#5fb04f'); px(c, x + k + 4, y + 2, 4, 4, '#ff6fa0'); } }
    else if (o.k === 'console') { px(c, x, y, w, h, '#1d2638'); px(c, x + 6, y + 10, w - 12, h - 20, '#0e1522'); for (k = 20; k < h - 20; k += 30) { px(c, x + 12, y + k, w - 24, 14, '#3fd0ff'); px(c, x + 12, y + k, 10, 4, '#b9f2ff'); } }
    else if (o.k === 'chair') { px(c, x, y, w, h, '#8c2f2f'); px(c, x + 4, y + 4, w - 8, h - 16, '#b04040'); }
    else if (o.k === 'bench') { px(c, x, y, w, h, '#8f9aa3'); px(c, x, y, w, 8, '#b7c2ca'); for (k = 12; k < w - 12; k += 34) { px(c, x + k, y + 14, 10, 22, '#66d9a0'); px(c, x + k + 14, y + 20, 10, 16, '#e0a040'); px(c, x + k + 2, y + 10, 6, 6, '#e8f8ff'); } }
    else if (o.k === 'telescope') { c.fillStyle = '#2a2040'; c.beginPath(); c.arc(x + w / 2, y + h / 2, w / 2, 0, 7); c.fill(); c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(-.6); px(c, -12, -60, 24, 70, '#c9c4d6'); px(c, -16, -66, 32, 12, '#8f88a8'); c.restore(); }
    else if (o.k === 'panel') { px(c, x, y, w, h, '#3a3a3a'); for (k = 8; k < w - 8; k += 36) { px(c, x + k, y + 6, 26, h - 12, '#6a6a6a'); px(c, x + k + 4, y + 10, 6, 6, k % 72 ? '#ffcf40' : '#5fe07a'); } }
    else if (o.k === 'crate') { px(c, x, y, w, h, '#5e7a4a'); px(c, x + 4, y + 4, w - 8, h - 8, '#6f8f58'); px(c, x + 4, y + h / 2 - 3, w - 8, 6, '#4a6339'); px(c, x + w / 2 - 3, y + 4, 6, h - 8, '#4a6339'); }
    else if (o.k === 'generator') { px(c, x, y, w, h, '#5a5f66'); px(c, x + 10, y + 10, w - 20, h - 20, '#33373d'); c.fillStyle = '#ff9a3a'; c.beginPath(); c.arc(x + w / 2, y + h / 2, w / 4, 0, 7); c.fill(); c.fillStyle = '#ffe0a0'; c.beginPath(); c.arc(x + w / 2, y + h / 2, w / 9, 0, 7); c.fill(); }
    else if (o.k === 'bed') { px(c, x, y, w, h, '#c9d3da'); px(c, x + 4, y + 4, 34, h - 8, '#ffffff'); px(c, x + 42, y + 4, w - 46, h - 8, '#5aa0d8'); }
    else if (o.k === 'shelf' || o.k === 'rack') { var srv = o.k === 'rack'; px(c, x, y, w, h, srv ? '#141c2a' : '#3d2614'); for (k = 6; k < h - 6; k += 10) px(c, x + 5, y + k, w - 10, 7, srv ? ((k / 10) % 3 ? '#2b3a55' : '#3fe07a') : ['#8c2f2f', '#2f5a8c', '#3b7a3b', '#9a7b2f', '#5c3b7a'][(k / 10 + x) % 5]); }
    else if (o.k === 'engine') { px(c, x, y, w, h, '#6a6f78'); px(c, x + 10, y + 10, w - 20, h - 20, '#3a3f48'); for (k = 20; k < h - 20; k += 40) px(c, x + 20, y + k, w - 40, 20, '#4fc8ff'); }
  }
  function build(M) {
    MAP = M; buildGrid(M); free = null;
    var cv = document.createElement('canvas'); cv.width = M.w; cv.height = M.h; var c = cv.getContext('2d'), i, j;
    // космос со звёздами
    px(c, 0, 0, M.w, M.h, '#070a14'); var s = 7; for (i = 0; i < 900; i++) { s = (s * 9301 + 49297) % 233280; var sx = s % M.w; s = (s * 9301 + 49297) % 233280; var sy = s % M.h; px(c, sx, sy, i % 9 ? 2 : 3, i % 9 ? 2 : 3, i % 5 ? 'rgba(255,255,255,.55)' : 'rgba(160,200,255,.9)'); }
    // корпус станции: всё, что рядом с проходами
    for (j = 0; j < GH; j++) for (i = 0; i < GW; i++) if (!open(i, j)) { var near = false; for (var dj = -3; dj <= 3 && !near; dj++) for (var di = -3; di <= 3; di++) if (open(i + di, j + dj)) { near = true; break; } if (near) { px(c, i * T, j * T, T, T, '#2c3038'); if ((i + j) % 4 === 0) px(c, i * T + 8, j * T + 8, 3, 3, '#3a3f49'); } }
    // полы коридоров
    M.cors.forEach(function (k) { floor(c, k[0], k[1], k[2], k[3], 'corr'); });
    for (j = 0; j < GH; j++) for (i = 0; i < GW; i++) if (open(i, j) && (i + j) % 2 === 0) px(c, i * T + 9, j * T + 9, 2, 2, 'rgba(255,255,255,.06)');
    M.rooms.forEach(function (r) { floor(c, r.x, r.y, r.w, r.h, r.s); });
    // стены: тёмный край и «лицевая» сторона, где под стеной проход (вид чуть сверху)
    for (j = 0; j < GH; j++) for (i = 0; i < GW; i++) if (!open(i, j)) {
      var nb = open(i + 1, j) || open(i - 1, j) || open(i, j + 1) || open(i, j - 1) || open(i + 1, j + 1) || open(i - 1, j + 1) || open(i + 1, j - 1) || open(i - 1, j - 1);
      if (!nb) continue; px(c, i * T, j * T, T, T, '#161a22');
      if (open(i, j + 1)) { px(c, i * T, j * T, T, T, '#4a5260'); px(c, i * T, j * T + T - 4, T, 4, '#2a2f38'); if (i % 6 === 0) px(c, i * T + 6, j * T + 6, 8, 4, '#7fd0ff'); }
    }
    M.obs.forEach(function (o) { furn(c, o); });
    // таблички комнат
    c.textAlign = 'center'; c.font = 'bold 22px system-ui'; M.rooms.forEach(function (r) { c.fillStyle = 'rgba(0,0,0,.35)'; c.fillText(r.n, r.x + r.w / 2 + 2, r.y + 38); c.fillStyle = 'rgba(255,240,210,.55)'; c.fillText(r.n, r.x + r.w / 2, r.y + 36); });
    WORLD.cv = cv;
    return cv;
  }
  WORLD.build = build;

  /* ---------- свои пиксельные герои: космо-библиотекарь в комбинезоне, с рюкзаком-книгой ---------- */
  var BODY = [
    '.....kkkkk......',
    '....khhhhhk.....',
    '...khhhhhhhk....',
    '...khhhhhsk.....',
    '..khhhsssssk....',
    '..khhssseesk....',
    '...kssssssk.....',
    '....kssssk......',
    '..kkkkccccck....',
    '.kbpbkcwccccck..',
    '.kbpbkcwcccCsk..',
    '.kbpbkcccccCsk..',
    '.kbbbkccyyccCk..',
    '..kkkkcccccCk...',
    '.....kcccccCk...'
  ];
  var LEGS = [
    ['.....kcCk.kcCk..', '.....kook.kook..', '.....kkkk.kkkk..'],
    ['....kcCk...kcCk.', '....kook..kook..', '....kkkk..kkkk..'],
    ['.....kcCkkcCk...', '......kookook...', '......kkkkkkk...'],
    ['......kcCk.kcCk.', '.....kook...kook', '.....kkkk...kkkk']
  ];
  var HAIR = ['#3a2416', '#1c1c1c', '#c98a3a', '#e8d27a', '#8a3a2a', '#5a3a7a', '#2a5a8a', '#e0e0e0'];
  function shade(hex, k) { var n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255; var f = function (v) { return Math.max(0, Math.min(255, Math.round(v * k))); }; return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')'; }
  var cache = {};
  function sprite(col, hair, frame, dead) {
    var key = col + hair + frame + (dead ? 'd' : ''); if (cache[key]) return cache[key];
    var rows = BODY.concat(LEGS[frame]), P = 3, cv = document.createElement('canvas'); cv.width = 16 * P; cv.height = rows.length * P; var c = cv.getContext('2d');
    var pal = { k: '#1a1410', h: hair, s: '#f2cfa6', e: dead ? '#1a1410' : '#1a1410', c: col, C: shade(col, .72), w: shade(col, 1.35), b: '#7a4a22', p: '#efe3c4', o: '#3a2a20', y: '#ffd24a' };
    rows.forEach(function (row, j) { for (var i = 0; i < 16; i++) { var ch = row[i]; if (!ch || ch === '.') continue; if (dead && ch === 'e') { c.fillStyle = '#1a1410'; c.fillRect(i * P, j * P, P, P); continue; } c.fillStyle = pal[ch] || '#f0f'; c.fillRect(i * P, j * P, P, P); } });
    return (cache[key] = cv);
  }
  function hairOf(id) { var h = 0; for (var i = 0; i < (id || '').length; i++) h = (h * 31 + id.charCodeAt(i)) & 1023; return HAIR[h % HAIR.length]; }
  /* c — контекст, x,y — ноги героя, d — направление (1 вправо / −1 влево) */
  WORLD.hero = function (c, x, y, col, d, mv, t, ghost, name, red, id) {
    var fr = mv ? [1, 0, 3, 0][Math.floor(t / 110) % 4] : 0, bob = mv ? (fr === 0 ? 0 : -2) : Math.round(Math.sin(t / 500));
    var sp = sprite(col, hairOf(id), fr), w = sp.width, h = sp.height;
    c.save(); c.imageSmoothingEnabled = false;
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(x, y, 16, 5, 0, 0, 7); c.fill();
    if (ghost) { c.globalAlpha = .45; bob = -6 + Math.sin(t / 300) * 4; }
    c.translate(x, y - h + 2 + bob); if (d < 0) { c.scale(-1, 1); c.drawImage(sp, -w / 2, 0); } else c.drawImage(sp, -w / 2, 0);
    c.restore();
    c.font = 'bold 13px system-ui'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,.75)'; c.strokeText(name, x, y - h - 6); c.fillStyle = red ? '#ff6b5a' : '#fff'; c.fillText(name, x, y - h - 6);
  };
  WORLD.body = function (c, b) {
    var sp = sprite(b.c, hairOf(b.n), 0, true);
    c.save(); c.imageSmoothingEnabled = false; c.fillStyle = 'rgba(120,0,0,.35)'; c.beginPath(); c.ellipse(b.x, b.y, 30, 10, 0, 0, 7); c.fill();
    c.translate(b.x, b.y); c.rotate(-Math.PI / 2); c.drawImage(sp, -sp.width / 2 - 4, -sp.height / 2 - 6); c.restore();
    c.fillStyle = '#fff'; c.font = 'bold 16px system-ui'; c.textAlign = 'center'; c.fillText('✖', b.x + 18, b.y - 10);
  };
})();
