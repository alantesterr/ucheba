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
    /* робот-девушка: хвостики-кабели, визор с розовыми глазами, сердце-ядро, юбка из пластин */
    robo: {
      pal: { c: '#2a9bb0', C: '#5fd4e8', W: '#e9eef5', w: '#b9c3d1', K: '#2b3442', V: '#1d2733', E: '#ff7ab8', m: '#c96a8a', P: '#ff5fa8', S: '#3a4a7a', s: '#2a355a', h: '#e9eef5' },
      px: [
        '....................',
        '.......cCCCCc.......',
        '......cCCCCCCc......',
        '.....cCWWWWWWCc.....',
        '..cC.CWWWWWWWWC.Cc..',
        '..CC.KVVVVVVVVK.CC..',
        '..CC.KVEVVVVEVK.CC..',
        '..CC.KVVVVVVVVK.CC..',
        '..Cc..WWWWWWWW..cC..',
        '..Cc..WWWmmWWW..cC..',
        '..cC...wWWWWw...Cc..',
        '..CC....KwwK....CC..',
        '..Cc.WWWWWWWWWW.cC..',
        '..cC.WcWWWWWWcW.Cc..',
        '...CWWcWWPPWWcWWC...',
        '....WWcWPPPPWcWW....',
        '....WWcWWPPWWcWW....',
        '....Ww.WWWWWW.wW....',
        '....W..KKKKKK..W....',
        '....w.SSSSSSSS.w....',
        '....h.SsSSSSsS.h....',
        '.....SSSsSSsSSSS....',
        '.....SSSSSSSSSSS....',
        '......ssssssss......',
        '......ww....ww......',
        '......WW....WW......',
        '......KK....KK......',
        '......WW....WW......',
        '......WW....WW......',
        '.....CCC....CCC.....',
        '.....KKK....KKK.....',
        '....................'
      ],
      eye: 'E', skin: 'V', glow: { E: [255, 190, 225], P: [255, 160, 210], C: [150, 240, 255] }
    },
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
    robo: { sl: '#e9eef5', sd: '#b9c3d1', hd: '#e9eef5', leg: 24, sh: [[4, 12], [15, 12]], L: [3, 5, 12, 20], R: [14, 16, 12, 20] },
    arch: { sl: '#b8c3d1', sd: '#8592a3', hd: '#5f6b7c', leg: 21, sh: [[3, 12], [16, 12]], L: [2, 3, 12, 19], R: [16, 17, 12, 19] }
  };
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

  /* репетиторы из картинок: маг и волшебница (Calciumtrice, CC BY 3.0), мудрец (Purple Mage, Foozle, CC0),
     и девушки из конструктора GandalfHardcore (собираются в game/people.js) */
  var SP = {
    wizf: { src: 'game/people/extra/wizard.png', fw: 32, fh: 32, idle: [5, 10], walk: [7, 10], talk: [6, 10], reach: [8, 10], foot: 31, cx: 15, h: 31, left: 1 },
    wizm: { src: 'game/people/extra/wizard.png', fw: 32, fh: 32, idle: [0, 10], walk: [2, 10], talk: [1, 10], reach: [3, 10], foot: 31, cx: 15, h: 31, left: 1 },
    nun: { src: 'game/people/extra/nun-idle.png', walkS: 'game/people/extra/nun-walk.png', pray: 'game/people/extra/nun-pray.png', fw: 64, fh: 64, idle: [0, 14], walk: [0, 10, 'walkS'], talk: [0, 14], reach: [0, 6, 'pray'], foot: 63, cx: 31, h: 50 },
    reaper: { src: 'game/people/extra/reaper.png', fw: 64, fh: 64, idle: [0, 4], walk: [1, 9], talk: [0, 4], reach: [0, 4], attack: [3, 8], foot: 63, cx: 32, h: 37 },
    warrior: { fr: { idle: [1, 2, 3, 4, 5, 6].map(function (i) { return 'game/people/extra/warrior/idle' + i + '.png'; }), walk: [1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { return 'game/people/extra/warrior/run' + i + '.png'; }), attack: [1, 2, 3, 4, 5, 6].map(function (i) { return 'game/people/extra/warrior/atk' + i + '.png'; }) }, fw: 64, fh: 44, foot: 42, cx: 26, h: 33 },
    ewiz: { src: 'game/people/extra/ewiz3/Idle.png', walkS: 'game/people/extra/ewiz3/Walk.png', atk: 'game/people/extra/ewiz3/Attack.png', fw: 140, fh: 140, idle: [0, 10], walk: [0, 8, 'walkS'], talk: [0, 10], reach: [0, 10], attack: [0, 13, 'atk'], foot: 96, cx: 70, h: 50 },
    samurai: { src: 'game/people/extra/samurai/idle.png', walkS: 'game/people/extra/samurai/run.png', atk: 'game/people/extra/samurai/attack1.png', attack: [0, 6, 'atk'], fw: 200, fh: 200, idle: [0, 8], walk: [0, 8, 'walkS'], talk: [0, 8], reach: [0, 8], foot: 121, cx: 94, h: 52 },
    samurai2: { src: 'game/people/extra/samurai2/idle.png', walkS: 'game/people/extra/samurai2/run.png', atk: 'game/people/extra/samurai2/attack1.png', attack: [0, 4, 'atk'], fw: 200, fh: 200, idle: [0, 4], walk: [0, 8, 'walkS'], talk: [0, 4], reach: [0, 4], foot: 127, cx: 97, h: 56 },
    hknight: { src: 'game/people/extra/hknight/idle.png', walkS: 'game/people/extra/hknight/run.png', atk: 'game/people/extra/hknight/attack1.png', attack: [0, 7, 'atk'], fw: 180, fh: 180, idle: [0, 11], walk: [0, 8, 'walkS'], talk: [0, 11], reach: [0, 11], foot: 113, cx: 96, h: 51 },
    king2: { src: 'game/people/extra/king2/idle.png', walkS: 'game/people/extra/king2/run.png', atk: 'game/people/extra/king2/attack1.png', attack: [0, 4, 'atk'], fw: 160, fh: 111, idle: [0, 8], walk: [0, 8, 'walkS'], talk: [0, 8], reach: [0, 8], foot: 104, cx: 77, h: 54 },
    striker: { src: 'game/people/extra/striker/idle.png', walkS: 'game/people/extra/striker/run.png', fw: 96, fh: 96, idle: [0, 8], walk: [0, 8, 'walkS'], talk: [0, 8], reach: [0, 8], foot: 67, cx: 37, h: 45 },
    school: { src: 'game/people/extra/school/Idle.png', walkS: 'game/people/extra/school/Walk.png', dlg: 'game/people/extra/school/Dialogue.png', fw: 128, fh: 128, idle: [0, 9], walk: [0, 12, 'walkS'], talk: [0, 11, 'dlg'], reach: [0, 11, 'dlg'], foot: 127, cx: 63, h: 70 },
    /* ms — скорость кадров, pp — туда-обратно (без рывка в начало), fade — мягкий переход между кадрами, hold — жест проигрывается один раз и замирает */
    scholar: { src: 'game/people/extra/scholar.png?v=109', fw: 173, fh: 168, idle: [0, 4], walk: [1, 8], run: [2, 8], talk: [3, 4], reach: [4, 4], happy: [5, 4], think: [6, 4], foot: 162, cx: 86, h: 137, ms: { idle: 340, talk: 260, walk: 125, run: 85 }, pp: 1, fade: 1, hold: 1 },
    ronin: { src: 'game/people/extra/ronin.png?v=109', fw: 153, fh: 166, idle: [0, 3], walk: [1, 6], run: [2, 7], talk: [3, 5], reach: [4, 5], happy: [5, 5], think: [6, 5], foot: 160, cx: 76, h: 135, ms: { idle: 380, talk: 260, walk: 140, run: 90 }, pp: 1, fade: 1, hold: 1 },
    sage: { src: 'game/people/extra/pmage-idle.png', run: 'game/people/extra/pmage-run.png', cast: 'game/people/extra/pmage-cast.png', fw: 128, fh: 128, idle: [0, 6], walk: [0, 6, 'run'], talk: [0, 6], reach: [0, 10, 'cast'], foot: 127, cx: 64, h: 60 }
  };
  var XT = { cboyT: 'cboy', pboyT: 'pboy' };
  var IM = {}; function im(f) { if (!IM[f]) { IM[f] = new Image(); IM[f].src = f; } return IM[f]; }
  var PPT = {
    keeper: { sex: 'f', skin: 0, hair: 'female-hair22', dress: 'long-dress-green', hat: 'headdress', legs: 'f-boots' },
    witch: { sex: 'f', skin: 1, hair: 'female-hair15', hairT: '#2b2b36', dress: 'long-dress-purple', hat: 'witch-hat', legs: 'black-thigh' },
    queen: { sex: 'f', skin: 0, hair: 'female-hair4', dress: 'queen-dress', hat: 'headdress' },
    teacher: { sex: 'f', skin: 2, hair: 'female-hair12', dress: 'f-blue-dress', legs: 'f-boots' },
    libm: { sex: 'm', skin: 1, hair: 'fancy-hair', top: 'purple-shirt-v2', bottom: 'purple-pants', legs: 'm-boots', hat: 'chaperon' },
    guardm: { sex: 'm', skin: 0, hair: 'male-hair1', top: 'chainmail', bottom: 'split-hose', legs: 'm-boots', hat: 'guard-helmet' }
  };
  var ppSheets = {};
  function ppSheet(k) {
    if (ppSheets[k] !== undefined) return ppSheets[k]; ppSheets[k] = null; var P = window.PEOPLE; if (!P) return null;
    P.ready.then(function () { var d = PPT[k], s = d.sex, idx = function (cat, n) { if (n == null) return -1; var a = P.opt[s][cat] || []; for (var i = 0; i < a.length; i++) if (a[i].indexOf(n) >= 0) return i; return 0; };
      return P.compose({ sex: s, skin: d.skin, hair: idx('hair', d.hair), hairT: d.hairT || null, dress: idx('dress', d.dress), top: d.top ? idx('top', d.top) : 0, bottom: d.bottom ? idx('bottom', d.bottom) : 0, legs: idx('legs', d.legs), hat: idx('hat', d.hat), cloth: null }); }).then(function (c) { ppSheets[k] = c; });
    return null;
  }
  /* [ключ, имя, группа]. По умолчанию: философия — монахиня, C++ — робот-девушка, ИКТ — парень в плаще, архитектура — страж знаний, ИО — школьница */
  window.TUTOR_LIST = [['nun', 'Монахиня', 'f'], ['warrior', 'Воительница', 'f'], ['school', 'Школьница', 'f'], ['ewiz', 'Тёмная волшебница', 'f'], ['robo', 'Робот-девушка', 'f'], ['keeper', 'Хранительница', 'f'], ['witch', 'Ведьма знаний', 'f'], ['queen', 'Королева знаний', 'f'], ['teacher', 'Учительница', 'f'],
    ['cboyT', 'Парень в плаще', 'm'], ['pboyT', 'Парень в куртке', 'm'], ['libm', 'Библиотекарь', 'm'], ['guardm', 'Страж знаний', 'm'], ['reaper', 'Жнец', 'm'], ['arch', 'Робот', 'm'], ['striker', 'Киберпанк', 'm'], ['samurai', 'Самурай', 'm'], ['samurai2', 'Самурай в красном', 'm'], ['hknight', 'Рыцарь-герой', 'm'], ['king2', 'Король', 'm'], ['scholar', 'Тёмный учёный', 'm'], ['ronin', 'Странник в красном', 'm']];
  /* репетитор библиотеки: свой выбор или по умолчанию; старые (философ, программист, сетевик, мудрец, волшебница, маг) больше не выдаются */
  var DEFT = { phil: 'nun', cpp: 'robo', ict: 'cboyT', arch: 'guardm', io: 'school' };
  window.tutorOf = function (s, chosen) { var ok = window.TUTOR_LIST.some(function (z) { return z[0] === chosen; }); return ok ? chosen : DEFT[s] || 'arch'; };
  function book(c, x, y, s, col) { c.fillStyle = col || '#8a6d4b'; c.fillRect(x - 5 * s, y - 3 * s, 10 * s, 7 * s); c.fillStyle = '#efe6d8'; c.fillRect(x - 5 * s, y - 2 * s, s, 5 * s); c.fillStyle = 'rgba(250,199,117,.85)'; c.fillRect(x + 3 * s, y - 2 * s, s, 5 * s); }
  /* любой репетитор: рисованный (drawTutor), из картинок или из конструктора. H — рост, как у рисованных (32 клетки × s) */
  window.drawTutorAny = function (c, k, t, x, foot, s, flip, o) {
    if (T[k]) return window.drawTutor(c, k, t, x, foot, s, flip, o);
    if (typeof o !== 'object' || !o) o = { talk: !!o }; var H = 31 * s, mv = o.walk || o.run, act = o.atk && SP[k] && (SP[k].attack || (SP[k].fr && SP[k].fr.attack)) ? 'attack' : o.reach > .3 || o.wave ? 'reach' : mv ? 'walk' : o.talk ? 'talk' : 'idle', hy;
    c.save(); if (flip) { c.translate(x * 2, 0); c.scale(-1, 1); }
    c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(x - 6 * s, foot - s * .6, 12 * s, s * 1.2);
    if (XT[k] && window.PEOPLE) { c.save(); c.translate(x, 0); PEOPLE.drawX(c, XT[k], t, !!mv, foot, H * 1.05); c.restore(); hy = foot - H * .55; }
    else if (window.RIGX && RIGX.has(k)) { RIGX.draw(c, k, t, x, foot, H, act, o); hy = foot - H * .55; }
    else if (SP[k] && SP[k].one) { var dz = SP[k], iz = im(dz.one), sz = H / dz.h, bz = mv ? -Math.abs(Math.sin(t / 130)) * 2.2 * s : 0, br = mv ? 0 : Math.sin(t / 520) * .025, lz = act === 'reach' ? -.06 : mv ? .04 * Math.sin(t / 130) : 0;
      c.save(); c.translate(x, foot + bz); c.rotate(lz); c.scale(1 - br * .5, 1 + br); if (iz.complete && iz.naturalWidth) c.drawImage(iz, -dz.cx * sz, -dz.foot * sz - sz, dz.fw * sz, dz.fh * sz); c.restore(); hy = foot - H * .55; }
    else if (SP[k] && SP[k].fr) { var dq = SP[k], L = dq.fr[act] || dq.fr.idle, sq = H / dq.h, fq = Math.floor(t / (act === 'walk' ? 110 : act === 'attack' ? 90 : 160)) % L.length, iq = im(L[fq]); if (iq.complete && iq.naturalWidth) c.drawImage(iq, x - dq.cx * sq, foot - dq.foot * sq - sq, dq.fw * sq, dq.fh * sq); hy = foot - H * .55; }
    else if (SP[k]) { var d = SP[k], ak = act === 'walk' && o.run && d.run ? 'run' : act, a = d[ak], img = im(a[2] ? d[a[2]] : d.src), sc = H / d.h, n = a[1], spd = (d.ms && d.ms[ak]) || (act === 'walk' ? 120 : act === 'attack' ? 90 : 160), ph = t / (act === 'walk' && o.run && ak !== 'run' ? spd * .65 : spd), f = Math.floor(ph) % n, f2 = (f + 1) % n, fr = ph - Math.floor(ph);
      if (d.pp && act !== 'walk' && n > 2) { var m = 2 * n - 2, i0 = Math.floor(ph) % m; f = i0 < n ? i0 : m - i0; f2 = (i0 + 1) % m; f2 = f2 < n ? f2 : m - f2; }
      if (d.hold && act === 'reach') { f = Math.min(n - 1, Math.floor(Math.max(0, Math.min(1, ((o.reach || 1) - .3) / .5)) * n)); fr = 0; }
      if (d.left) { c.translate(x * 2, 0); c.scale(-1, 1); } if (img.complete && img.naturalWidth) { var dw = function (ff) { c.drawImage(img, ff * d.fw, a[0] * d.fh, d.fw, d.fh, x - d.cx * sc, foot - d.foot * sc - sc, d.fw * sc, d.fh * sc); }; dw(f); if (d.fade && (act === 'idle' || act === 'talk') && fr > .55 && f2 !== f) { c.save(); c.globalAlpha = (fr - .55) / .45; dw(f2); c.restore(); } } hy = foot - H * .55; }
    else if (PPT[k]) { var sh = ppSheet(k), sc2 = H / 42, row = act === 'walk' ? 1 : act === 'reach' ? 5 : 0, nn = row === 1 ? 8 : row === 5 ? 6 : 5, ff = Math.floor(t / (row === 1 ? (o.run ? 75 : 100) : row === 5 ? 120 : 200)) % nn;
      c.translate(x * 2, 0); c.scale(-1, 1); if (sh) c.drawImage(sh, ff * 80, row * 64, 80, 64, x - 40 * sc2, foot - 63 * sc2 - sc2, 80 * sc2, 64 * sc2); hy = foot - H * .55; }
    c.restore(); c.save(); if (flip) { c.translate(x * 2, 0); c.scale(-1, 1); }
    if (o.carry) book(c, x + 3 * s, foot - H * .5, s * .8, o.read ? '#5DCAA5' : o.carry);
    c.restore();
    var hx = x + (flip ? -1 : 1) * 6 * s; if (o.reach > .3) hy = foot - H * .95;
    return { x: hx, y: hy || foot - H * .55 };
  };
})();
