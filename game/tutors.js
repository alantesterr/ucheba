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
  function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
  /* c — контекст, k — предмет, t — время, x — центр, foot — y ступней, s — масштаб, flip — смотреть влево, talk — говорит */
  window.TUTORS = T;
  window.drawTutor = function (c, k, t, x, foot, s, flip, talk) {
    var d = T[k]; if (!d) return false;
    var W = 20, H = 32, x0 = x - W * s / 2, y0 = foot - H * s, blink = (t % 3400) < 140, br = Math.floor(t / 900) % 2, gl = .55 + .45 * Math.sin(t / 380), mouth = talk && Math.floor(t / 120) % 2;
    c.save(); if (flip) { c.translate(x * 2, 0); c.scale(-1, 1); }
    for (var r = 0; r < H; r++) {
      var row = d.px[r], dy = r < 21 && br ? 1 : 0;
      for (var q = 0; q < W; q++) {
        var ch = row[q]; if (ch === '.') continue; var col = d.pal[ch];
        if (blink && ch === d.eye) col = d.pal[d.skin];
        if (d.ant === ch && Math.floor(t / 600) % 2) col = '#ffd27a';
        if (mouth && ch === 'm' && k !== 'arch') col = '#7a2f2f';
        if (d.glow && d.glow[ch]) { var g = d.glow[ch], b = hex(d.pal[ch]); col = 'rgb(' + Math.round(b[0] + (g[0] - b[0]) * gl) + ',' + Math.round(b[1] + (g[1] - b[1]) * gl) + ',' + Math.round(b[2] + (g[2] - b[2]) * gl) + ')'; }
        c.fillStyle = col; c.fillRect(x0 + q * s, y0 + (r + dy) * s, s + .02, s + .02);
      }
    }
    if (d.holo) { c.globalAlpha = .35 + .25 * Math.sin(t / 300); c.fillStyle = '#8ef3ff'; for (var i = 0; i < 3; i++) { var hy = y0 + (12 - i * 3 + Math.sin(t / 400 + i) * .6) * s; c.fillRect(x0 + (16 + i % 2) * s, hy, s * (2 - i % 2), s * .6); } c.globalAlpha = 1; }
    if (k === 'arch') { c.globalAlpha = .18 + .12 * gl; c.fillStyle = '#85B7EB'; c.fillRect(x0 + 6 * s, y0 + 13 * s, 7 * s, 5 * s); c.globalAlpha = 1; }
    c.restore(); return true;
  };
})();
