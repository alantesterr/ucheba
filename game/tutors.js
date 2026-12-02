/* Репетиторы библиотек: свои пиксельные персонажи (рисуются кодом, без чужих картинок).
   Каждый — сетка 20×32, символ = цвет из палитры, '.' = пусто.
   Анимация: дыхание, моргание, светящиеся детали. */
(function () {
  var T = {
    /* философ: лавровый венок, седая борода, тога с золотой каймой, свиток */
    phil: {
      pal: { L: '#4f9a3a', l: '#7cc35a', H: '#c9c3b8', S: '#e8b48c', s: '#c98d66', e: '#2a1d16', W: '#f2efe8', w: '#cfc9bd', T: '#f4f0e6', t: '#cfc6b2', G: '#e0a92e', g: '#b07f16', P: '#efe0b0', p: '#c7ae6e', b: '#7a4a2a' },
      px: [
        '....................',
        '......lLlLlLl.......',
        '.....L.HHHHH.L......',
        '......HSSSSSH.......',
        '......SSSSSSS.......',
        '......SeSSSeS.......',
        '......SSSsSSS.......',
        '......WSwwwSW.......',
        '......WWWWWWW.......',
        '......wWWWWWw.......',
        '.......WWWWW........',
        '.....TTTwWwTTT......',
        '....TTTTTWTTTTT.....',
        '...TTTTTTTTTTTGT....',
        '...STTtTTTTTTGTS....',
        '...STTtTTTTTGTTSpp..',
        '...STTtTTTTGTTTPPPp.',
        '...SsTtTTTGTTTSPPPp.',
        '....STtTTGTTTTSpPPp.',
        '.....TtTGTTTTT..pp..',
        '.....TtGTTTTTT......',
        '.....TGTTTtTTT......',
        '.....TTTTTtTTT......',
        '....TTTTTTtTTTT.....',
        '....TTTTTTtTTTT.....',
        '....tTTTTTtTTTt.....',
        '....GGGGGGGGGGG.....',
        '....gGgGgGgGgGg.....',
        '......SS...SS.......',
        '......SS...SS.......',
        '.....bbbb.bbbb......',
        '....................'
      ],
      eye: 'e', skin: 'S'
    },
    /* программист: тёмное худи, очки с зелёным отсветом, ноутбук со светящимся </> */
    cpp: {
      pal: { H: '#2b3442', h: '#3b475a', d: '#1c222c', K: '#4a2f1e', S: '#e2a982', s: '#c4876a', g: '#7dffb8', k: '#111', m: '#9c5a48', c: '#e8edf2', L: '#9aa6b5', l: '#5d6878', Q: '#5DCAA5', J: '#2f4f7a', j: '#243d5f', w: '#f2f2f2', r: '#d64545' },
      px: [
        '....................',
        '.......dHHHHd.......',
        '......HHHHHHHH......',
        '.....HHKKKKKKHH.....',
        '.....HKKSSSSKKH.....',
        '.....HSSSSSSSSH.....',
        '.....HkggkkggkH.....',
        '.....HSSSsSSSSH.....',
        '.....HHSSmmSSHH.....',
        '......HHSSSSHH......',
        '.....hHHHHHHHHh.....',
        '....hHHHcHHcHHHh....',
        '...hHHHHcHHcHHHHh...',
        '...HHHHHHHHHHHHHH...',
        '...HHLLLLLLLLLLHH...',
        '...HHLlQllQlQlLHH...',
        '...HHLQllQlllQLHH...',
        '...HHLlQlQllQlLHH...',
        '...HSLllllllllLSH...',
        '...HSLLLLLLLLLLSH...',
        '....HhHHHHHHHHhH....',
        '.....JJJJJJJJJJ.....',
        '.....JJJJjJJJJJ.....',
        '.....JJJJ.jJJJJ.....',
        '.....JJJJ..JJJJ.....',
        '.....JJJJ..JJJJ.....',
        '.....JJJj..JJJJ.....',
        '.....JJJJ..jJJJ.....',
        '.....JJJJ..JJJJ.....',
        '....wwwww..wwwww....',
        '....wrrww..wwrrw....',
        '....................'
      ],
      eye: 'g', skin: 'S', glow: { Q: [93, 202, 165], g: [125, 255, 184] }
    },
    /* ИКТ: девушка-сетевик, гарнитура с микрофоном, куртка, планшет с голограммой */
    ict: {
      pal: { H: '#7b4fc9', h: '#5a35a0', K: '#222831', k: '#3c4655', S: '#f0c09a', s: '#d39a77', e: '#2a1f2e', m: '#c5566e', C: '#36b5c9', c: '#2588a0', P: '#ed93b1', p: '#c96f90', B: '#2a2f3a', b: '#1b1f27', V: '#8ef3ff', v: '#3fb6c9', w: '#f2f2f2' },
      px: [
        '........hHh.........',
        '.......hHHHh........',
        '......HHHHHHH.......',
        '.....HHHHHHHHH......',
        '....KHHSSSSSHHK.....',
        '...KKHSSSSSSSHKK....',
        '...KkHSeSSSeSHkK....',
        '....kHSSSsSSSH......',
        '.....kSSmmSSSH......',
        '.....HkkSSSSHH......',
        '.....HH.SSS.HH......',
        '.....CCCCPCCCCC.....',
        '....CCCCCPCCCCCC....',
        '...CCCcCCPCCcCCCC...',
        '...CCCcCCPCCcCCCC...',
        '...SCCcCCPCCcCCSB...',
        '...SCCcCCPCCcCCSVB..',
        '...SCCcCCPCCcCSvVB..',
        '....CCcCCPCCcCSVVB..',
        '....CCCCCPCCCC.BBB..',
        '....ppppppppppp.....',
        '.....BBBBBBBBB......',
        '.....BBBBbBBBB......',
        '.....BBBB.BBBB......',
        '.....BBBB.BBBB......',
        '.....BBBB.BBBB......',
        '.....BBBb.bBBB......',
        '.....BBBB.BBBB......',
        '.....BBBB.BBBB......',
        '....PPPPP.PPPPP.....',
        '....wwwww.wwwww.....',
        '....................'
      ],
      eye: 'e', skin: 'S', glow: { V: [142, 243, 255] }, holo: 1
    },
    /* архитектура: робот-инженер, антенна с огоньком, визор, процессор на груди */
    arch: {
      pal: { A: '#9aa6b5', r: '#ff5a5a', M: '#b8c3d1', m: '#8592a3', n: '#5f6b7c', E: '#85B7EB', e: '#2b5d93', Q: '#1d2733', q: '#85B7EB', Y: '#e0a92e', B: '#4a5566', b: '#333c49', o: '#2a2f38' },
      px: [
        '.........r..........',
        '.........A..........',
        '.........A..........',
        '......mMMMMMm.......',
        '.....MMMMMMMMM......',
        '.....MeeeeeeeM......',
        '.....MeEeeeEeM......',
        '.....MeeeeeeeM......',
        '.....MMMMMMMMM......',
        '.....nMmMmMmMn......',
        '.......nMMMn........',
        '....MMMMMMMMMMMM....',
        '...BMMMMMMMMMMMMB...',
        '..BBMMYQQQQQYMMMBB..',
        '..BbMMQqqqqqQMMMbB..',
        '..BbMMYQqQqQYMMMbB..',
        '..BbMMQqqqqqQMMMbB..',
        '..mbMMYQQQQQYMMMbm..',
        '..MmMMMMMMMMMMMMmM..',
        '..MM.MMnMMMMnMM.MM..',
        '.....mmmmmmmmmm.....',
        '.....BBBB..BBBB.....',
        '.....bBBb..bBBb.....',
        '.....BBBB..BBBB.....',
        '.....MMMM..MMMM.....',
        '.....BBBB..BBBB.....',
        '.....bBBb..bBBb.....',
        '.....BBBB..BBBB.....',
        '....MMMMM..MMMMM....',
        '....MMMMM..MMMMM....',
        '....ooooo..ooooo....',
        '....................'
      ],
      eye: 'E', skin: 'e', glow: { q: [133, 183, 235], E: [180, 220, 255] }, ant: 'r'
    }
  };
  /* руки и ноги для движений: рукав, кисть, плечи, какие клетки прятать, когда рука поднята или держит книгу */
  var RIG = {
    phil: { sl: '#e8b48c', sd: '#c98d66', hd: '#e8b48c', leg: 28, sh: [[4, 13], [15, 13]], L: [3, 4, 13, 19], R: [14, 18, 13, 20] },
    cpp: { sl: '#2b3442', sd: '#1c222c', hd: '#e2a982', leg: 21, sh: [[4, 12], [15, 12]], L: [3, 4, 12, 20], R: [15, 16, 12, 20] },
    ict: { sl: '#36b5c9', sd: '#2588a0', hd: '#f0c09a', leg: 21, sh: [[4, 12], [15, 12]], L: [3, 4, 13, 19], R: [14, 18, 13, 20] },
    arch: { sl: '#b8c3d1', sd: '#8592a3', hd: '#5f6b7c', leg: 21, sh: [[3, 12], [16, 12]], L: [2, 3, 12, 19], R: [16, 17, 12, 19] }
  };
  window.TUTRIG = RIG;
  function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
  function shade(c, k) { var b = hex(c); return 'rgb(' + b.map(function (v) { return Math.max(0, Math.min(255, Math.round(v * k))); }).join(',') + ')'; }
  window.TUTORS = T;
  /* c — контекст, k — предмет, t — время, x — центр, foot — y ступней, s — масштаб, flip — смотреть влево,
     o — что делает: true/false (говорит) или { talk, walk, run, reach 0..1, both, wave, carry: цвет книги, read }.
     Возвращает точку кисти { x, y } — туда прилетает книга. */
  window.drawTutor = function (c, k, t, x, foot, s, flip, o) {
    var d = T[k]; if (!d) return false; if (typeof o !== 'object' || !o) o = { talk: !!o };
    var G = RIG[k], W = 20, H = 32, x0 = x - W * s / 2, blink = (t % 3400) < 140, gl = .55 + .45 * Math.sin(t / 380), mouth = o.talk && Math.floor(t / 120) % 2;
    var walk = o.walk || o.run, f = walk ? Math.floor(t / (o.run ? 85 : 135)) % 4 : 0, bob = walk ? (f % 2 ? -1 : 0) : (Math.floor(t / 900) % 2 && !o.read ? 1 : 0), y0 = foot - H * s;
    var reach = Math.max(0, Math.min(1, o.reach || 0)), both = o.both, carry = o.carry || o.read, hideR = reach > .05 || carry || o.wave, hideL = (both && reach > .05) || carry;
    var R2 = function (v) { return Math.round(v * 2) / 2; }, P = function (q, r, col, w, h) { var X1 = R2(x0 + q * s), Y1 = R2(y0 + r * s); c.fillStyle = col; c.fillRect(X1, Y1, R2(x0 + (q + (w || 1)) * s) - X1 + .5, R2(y0 + (r + (h || 1)) * s) - Y1 + .5); };
    c.save(); if (flip) { c.translate(x * 2, 0); c.scale(-1, 1); }
    c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(x0 + 4 * s, foot - s * .6, 12 * s, s * 1.2);
    for (var pass = 0; pass < 2; pass++) for (var r = 0; r < H; r++) {
      var row = d.px[r], isLeg = r >= G.leg; if ((pass === 0) !== isLeg) continue;
      for (var q = 0; q < W; q++) {
        var ch = row[q]; if (ch === '.') continue; var col = d.pal[ch], dx = 0, dy = isLeg ? 0 : bob;
        if (!isLeg && hideR && q >= G.R[0] && q <= G.R[1] && r >= G.R[2] && r <= G.R[3]) continue;
        if (!isLeg && hideL && q >= G.L[0] && q <= G.L[1] && r >= G.L[2] && r <= G.L[3]) continue;
        if (isLeg && walk) { var left = q < 10, lift = (f === 1 && left) || (f === 3 && !left); dy = lift ? -1 : 0; dx = f === 1 ? (left ? -1 : 1) : f === 3 ? (left ? 1 : -1) : 0; if (r === H - 1 || (lift && r === G.leg)) dy += 0; }
        if (blink && ch === d.eye) col = d.pal[d.skin];
        if (d.ant === ch && Math.floor(t / 600) % 2) col = '#ffd27a';
        if (mouth && ch === 'm' && k !== 'arch') col = '#7a2f2f';
        if (d.glow && d.glow[ch]) { var g = d.glow[ch], b = hex(d.pal[ch]); col = 'rgb(' + Math.round(b[0] + (g[0] - b[0]) * gl) + ',' + Math.round(b[1] + (g[1] - b[1]) * gl) + ',' + Math.round(b[2] + (g[2] - b[2]) * gl) + ')'; }
        P(q + dx, r + dy, col);
      }
    }
    if (d.holo && !hideR) { c.globalAlpha = .35 + .25 * Math.sin(t / 300); c.fillStyle = '#8ef3ff'; for (var i = 0; i < 3; i++) { var hy = y0 + (12 - i * 3 + Math.sin(t / 400 + i) * .6 + bob) * s; c.fillRect(x0 + (16 + i % 2) * s, hy, s * (2 - i % 2), s * .6); } c.globalAlpha = 1; }
    if (k === 'arch') { c.globalAlpha = .18 + .12 * gl; c.fillStyle = '#85B7EB'; c.fillRect(x0 + 6 * s, y0 + (13 + bob) * s, 7 * s, 5 * s); c.globalAlpha = 1; }
    var hand = null;
    /* рука вверх: к полке, помахать, потянуться */
    var arm = function (side, rr, wav) {
      var sh = G.sh[side], dir = side ? 1 : -1, ex = sh[0] + dir * (1 + (1 - rr) * 1.5) + (wav ? Math.sin(t / 110) * 1.2 : 0), ey = sh[1] + bob + 5 - rr * 13, n = 5;
      for (var j = 0; j <= n; j++) { var qx = sh[0] + (ex - sh[0]) * j / n, qy = sh[1] + bob + (ey - sh[1] - bob) * j / n; P(qx - .7, qy, j % 2 ? G.sd : G.sl, 2.4, 2.2); }
      P(ex - .5, ey - 1.5, G.hd, 2, 2); return [ex, ey - 1];
    };
    if (o.wave) hand = arm(1, .95, true);
    else if (reach > .05) { hand = arm(1, reach, false); if (both) arm(0, reach, false); }
    /* книга в руках: несёт закрытую или читает раскрытую */
    if (carry) {
      var by = 14 + bob, bc = o.carry || '#8a6d4b';
      if (o.read) { P(5, by, '#efe6d8', 5, 5); P(10, by, '#e3d8c2', 5, 5); P(9.6, by, shade(bc, .7), .8, 5); for (var l = 0; l < 3; l++) { P(6, by + 1 + l * 1.3, '#b9ab90', 3, .5); P(11, by + 1 + l * 1.3, '#b9ab90', 3, .5); } P(5, by + 5, bc, 10, 1); }
      else { P(5, by, bc, 10, 6); P(5, by, shade(bc, 1.25), 10, 1); P(5, by + 5, shade(bc, .7), 10, 1); P(5, by + 1, '#efe6d8', 1, 4); P(13, by + 1, 'rgba(250,199,117,.85)', 1, 4); }
      P(3.6, by + 2.5, G.sl, 1.6, 3); P(14.8, by + 2.5, G.sl, 1.6, 3); P(4, by + 3.5, G.hd, 1.6, 1.6); P(14.4, by + 3.5, G.hd, 1.6, 1.6); hand = [10, by + 2];
    }
    c.restore();
    var H2 = hand || [16, 17 + bob], hx = x0 + H2[0] * s; if (flip) hx = 2 * x - hx;
    return { x: hx, y: y0 + H2[1] * s };
  };
})();
