/* Герои на выбор: студенты, преподаватели, взрослые девушки в своём стиле. Рисуются кодом (как репетиторы),
   собираются из причёски + одежды + палитры. Сетка 20×32, анимации — drawTutor из game/tutors.js. */
(function () {
  var HEAD = {
    short: ['....................', '......hHHHHHHh......', '.....HHHHHHHHHH.....', '.....HHHHHHHHHH.....', '.....HSSSSSSSSH.....', '.....SSSSSSSSSS.....', '.....SSeSSSSeSS.....', '.....SSSSssSSSS.....', '......SSSmmSSS......', '.......SSSSSS.......', '........SSSS........'],
    spiky: ['......H.H..H.H......', '.....HHHHHHHHHH.....', '....HHHHHHHHHHHH....', '.....HHHHHHHHHH.....', '.....HSSSHSSSSH.....', '.....SSSSSSSSSS.....', '.....SSeSSSSeSS.....', '.....SSSSssSSSS.....', '......SSSmmSSS......', '.......SSSSSS.......', '........SSSS........'],
    curly: ['.....h.hh.hh.h......', '....hHHhHHhHHhH.....', '....HHHHHHHHHHHH....', '...HHHHHHHHHHHHHH...', '...HHHSSSSSSSSHHH...', '....HSSSSSSSSSSH....', '....HSSeSSSSeSSH....', '....HSSSSssSSSSH....', '.....HSSSmmSSSH.....', '.......SSSSSS.......', '........SSSS........'],
    long: ['....................', '......hHHHHHHh......', '.....HHHHHHHHHH.....', '....HHHHHHHHHHHH....', '....HHSSSSSSSSHH....', '....HSSSSSSSSSSH....', '....HSSeSSSSeSSH....', '....HSSSSssSSSSH....', '....HHSSSmmSSSHH....', '....HH.SSSSSS.HH....', '....HH..SSSS..HH....'],
    bob: ['....................', '......hHHHHHHh......', '.....HHHHHHHHHH.....', '....HHHHHHHHHHHH....', '....HHSSSSSSSSHH....', '....HSSSSSSSSSSH....', '....HSSeSSSSeSSH....', '....HSSSSssSSSSH....', '....HHSSSmmSSSHH....', '....HH.SSSSSS.HH....', '........SSSS........'],
    pony: ['....................', '......hHHHHHHh......', '.....HHHHHHHHHH.....', '.....HHHHHHHHHHHH...', '.....HSSSSSSSSHHH...', '.....SSSSSSSSSS.HH..', '.....SSeSSSSeSS.HH..', '.....SSSSssSSSS..H..', '......SSSmmSSS...H..', '.......SSSSSS.......', '........SSSS........'],
    bun: ['........hHHh........', '......hHHHHHHh......', '.....HHHHHHHHHH.....', '.....HHHHHHHHHH.....', '.....HSSSSSSSSH.....', '.....HSSSSSSSSH.....', '.....HSeSSSSeSH.....', '.....SSSSssSSSS.....', '......SSSmmSSS......', '.......SSSSSS.......', '........SSSS........']
  };
  /* волосы, спадающие на плечи (рисуются поверх одежды) */
  var BACK = { long: [[11, 4], [11, 5], [11, 14], [11, 15], [12, 4], [12, 15], [13, 4], [13, 15], [14, 4], [14, 15], [15, 4], [15, 15]], bob: [[11, 4], [11, 15]], pony: [[9, 17], [10, 17], [11, 17], [12, 16]] };
  var P20 = function (r) { return r; };
  var LEGS = ['.....PPPPPPPPPP.....', '.....PPPPpPPPPP.....', '.....PPPP..PPPP.....', '.....PPPP..PPPP.....', '.....PpPP..PPpP.....', '.....PPPP..PPPP.....', '.....PpPP..PPpP.....', '.....PPPP..PPPP.....', '....BBBBB..BBBBB....', '....bbbbb..bbbbb....', '....................'];
  var BODY = {
    hoodie: { leg: 21, px: ['.....TTTTTTTTTT.....', '....TTTTTTTTTTTT....', '...TTTTTATTATTTTT...', '...TTTTTATTATTTTT...', '...TtTTTTTTTTTTtT...', '...TtTTTTTTTTTTtT...', '...TtTTAAAAAATTtT...', '...StTTATTTTATTtS...', '...S.TTAAAAAATT.S...', '.....TTTTTTTTTT.....'].concat(LEGS) },
    tie: { leg: 21, px: ['.....WWWWAAWWWW.....', '....WWWWWAAWWWWW....', '...WWWWWWAAWWWWWW...', '...WWWWWWAAWWWWWW...', '...WwWWWWAAWWWWwW...', '...WwWWWWAAWWWWwW...', '...WwWWWWWWWWWWwW...', '...SwWWWWWWWWWWwS...', '...S.WWWWWWWWWW.S...', '.....pppppppppp.....'].concat(LEGS) },
    jacket: { leg: 21, px: ['.....TTTWWWWTTT.....', '....TTTTWWWWTTTT....', '...TTTTTWAAWTTTTT...', '...TTTTTTAATTTTTT...', '...TtTTTTAATTTTtT...', '...TtTTTTWWTTTTtT...', '...TtTTTTTTTTTTtT...', '...StTTTTTTTTTTtS...', '...S.TTTTTTTTTT.S...', '.....TTTTTTTTTT.....'].concat(LEGS) },
    sweater: { leg: 21, px: ['.....TTTTTTTTTT.....', '....TTTTTTTTTTTT....', '...TTTTTTTTTTTTTT...', '...TTTTTTTTTTTTTT...', '...TAAAAAAAAAAAAT...', '...TtTTTTTTTTTTtT...', '...TtTTTTTTTTTTtT...', '...StTTTTTTTTTTtS...', '...S.TTTTTTTTTT.S...', '.....tttttttttt.....'].concat(LEGS) },
    dress: { leg: 26, px: ['.....TTTTTTTTTT.....', '....TTTTTTTTTTTT....', '...TTTTTTTTTTTTTT...', '...TTTTTTTTTTTTTT...', '...STTTTTTTTTTTTS...', '...STTTTTTTTTTTTS...', '...S.AAAAAAAAAA.S...', '...S.TTTTTTTTTT.S...', '...S.TTTTTTTTTT.S...', '.....TTTTTtTTTT.....', '....TTTTTTtTTTTT....', '....TTTTTTtTTTTT....', '...TTTTTTTtTTTTTT...', '...TTTTTTTtTTTTTT...', '...tTTTTTTtTTTTTt...', '......SS....SS......', '......SS....SS......', '......SS....SS......', '.....BBBB..BBBB.....', '.....bbbb..bbbb.....', '....................'] },
    skirt: { leg: 25, px: ['.....WWWWAAWWWW.....', '....WWWWWAAWWWWW....', '...WWWWWWAAWWWWWW...', '...WWWWWWAAWWWWWW...', '...WwWWWWWWWWWWwW...', '...WwWWWWWWWWWWwW...', '...WwWWWWWWWWWWwW...', '...SwWWWWWWWWWWwS...', '...S.WWWWWWWWWW.S...', '.....TTTTTTTTTT.....', '....TTTTTTTTTTTT....', '....TTTTtTTtTTTT....', '...TTTTTtTTtTTTTT...', '...tTTTTTTTTTTTTt...', '......PP....PP......', '......PP....PP......', '......PP....PP......', '......PP....PP......', '.....BBBB..BBBB.....', '.....bbbb..bbbb.....', '....................'] },
    suit: { leg: 25, px: ['.....TTTWWWWTTT.....', '....TTTTWWWWTTTT....', '...TTTTTWWWWTTTTT...', '...TTTTTTWWTTTTTT...', '...TtTTTTWWTTTTtT...', '...TtTTTTTTTTTTtT...', '...TtTTTTTTTTTTtT...', '...StTTTTTTTTTTtS...', '...S.TTTTTTTTTT.S...', '......TTTTTTTT......', '......TTTTTTTT......', '......TTTtTTTT......', '......TTTtTTTT......', '......tTTtTTTt......', '.......PP..PP.......', '.......PP..PP.......', '.......PP..PP.......', '.......PP..PP.......', '......BBB..BBB......', '......bB....Bb......', '....................'] },
    goth: { leg: 25, px: ['.....TTTTAATTTT.....', '....TTTTTAATTTTT....', '...TTTTTTTTTTTTTT...', '...TTTTTTTTTTTTTT...', '...TtTTTTTTTTTTtT...', '...TtTTTTTTTTTTtT...', '...TtAAAAAAAAAAtT...', '...StTTTTTTTTTTtS...', '...S.TTTTTTTTTT.S...', '....TTTTTTTTTTTT....', '....TTTTTtTTTTTT....', '...TTTTTTtTTTTTTT...', '...TTTTTTtTTTTTTT...', '...AtAtAtAtAtAtAt...', '......PP....PP......', '......PP....PP......', '......BB....BB......', '......BB....BB......', '.....BBBB..BBBB.....', '.....bbbb..bbbb.....', '....................'] }
  };
  var SK = { a: ['#ffd9c0', '#e8b48c'], b: ['#f2c4a0', '#d4977a'], c: ['#c98d66', '#a8714f'], d: ['#8d5a3b', '#6e432a'] };
  function shade(c, k) { var n = parseInt(c.slice(1), 16), f = function (v) { return Math.max(0, Math.min(255, Math.round(v * k))); }; return '#' + [f(n >> 16), f(n >> 8 & 255), f(n & 255)].map(function (v) { return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
  /* [ключ, имя, причёска, одежда, кожа, волосы, верх, акцент, рубашка, низ, обувь, очки] */
  var LIST = [
    ['student', 'Студент', 'short', 'hoodie', 'b', '#3a2a20', '#2f5fb3', '#e8edf2', '#ffffff', '#3b4a6b', '#f2f2f2', 0, 'm'],
    ['nerd', 'Ботаник', 'short', 'tie', 'a', '#5a3a22', '#ffffff', '#b23a40', '#f4f4f4', '#6b5236', '#3a2a20', 1, 'm'],
    ['hacker', 'Хакер', 'spiky', 'hoodie', 'b', '#1f1d2b', '#2b3442', '#7dffb8', '#ffffff', '#24324a', '#e8e8e8', 0, 'm'],
    ['prof', 'Профессор', 'short', 'jacket', 'b', '#c9c3b8', '#7a5a3a', '#b23a40', '#f2efe8', '#4a3a2a', '#2a1d14', 1, 'm'],
    ['curly', 'Кудрявый', 'curly', 'sweater', 'c', '#2a1d14', '#3f7a3a', '#e0a92e', '#ffffff', '#2f3e56', '#5a3a22', 0, 'm'],
    ['sport', 'Спортсмен', 'spiky', 'sweater', 'd', '#1a1410', '#b23a40', '#f2f2f2', '#ffffff', '#2b2a38', '#f2f2f2', 0, 'm'],
    ['girl', 'Студентка', 'pony', 'hoodie', 'b', '#7a4a2a', '#ed93b1', '#ffffff', '#ffffff', '#3b4a6b', '#f2f2f2', 0, 'f'],
    ['honor', 'Отличница', 'bun', 'skirt', 'a', '#2a1d14', '#2f3e6b', '#b23a40', '#f6f6f6', '#3a3a46', '#2a1d14', 1, 'f'],
    ['braid', 'Мечтательница', 'long', 'sweater', 'b', '#c9a25a', '#9b7fd6', '#efe6d8', '#ffffff', '#2f4f7a', '#e8e2d0', 0, 'f'],
    ['artist', 'Художница', 'bob', 'dress', 'b', '#b8452f', '#e0a92e', '#7a2f2f', '#ffffff', '#f2c4a0', '#7a2f2f', 0, 'f'],
    ['curlyg', 'Кудряшка', 'curly', 'dress', 'd', '#1a1410', '#3f9a6a', '#e0a92e', '#ffffff', '#8d5a3b', '#2a1d14', 0, 'f'],
    ['librar', 'Библиотекарша', 'bun', 'suit', 'b', '#5a3a22', '#7a5a8a', '#e8e2d0', '#f4f0e6', '#3a2f3a', '#2a1d14', 1, 'f'],
    ['teacher', 'Преподавательница', 'bob', 'suit', 'a', '#1f1d2b', '#4a4f5a', '#e8e2d0', '#ffffff', '#2b2a38', '#1a1a1a', 1, 'f'],
    ['boss', 'Бизнес-леди', 'long', 'suit', 'b', '#2a1d14', '#1d1f26', '#e8e2d0', '#ffffff', '#2b2a38', '#7a1f2f', 0, 'f'],
    ['goth', 'Готика', 'long', 'goth', 'a', '#151018', '#1d1622', '#8e3fb0', '#ffffff', '#2a1f33', '#151018', 0, 'f']
  ];
  function build(z, over) {
    var o = over || {}, hair = o.hair || z[5], top = o.top || z[6], sk = SK[z[4]], head = HEAD[z[2]], body = BODY[z[3]];
    var rows = head.concat(body.px).slice(0, 32); while (rows.length < 32) rows.push('....................');
    rows = rows.map(function (r) { return r.split(''); });
    rows[6].forEach(function (ch, q) { if (ch === 'e' && rows[5][q] === 'S') rows[5][q] = 'e'; });
    (BACK[z[2]] || []).forEach(function (p) { if (rows[p[0]] && p[1] < 20) rows[p[0]][p[1]] = 'H'; });
    if (z[11]) { [[5, 6], [5, 7], [5, 8], [5, 11], [5, 12], [5, 13], [6, 6], [6, 8], [6, 9], [6, 10], [6, 11], [6, 13]].forEach(function (p) { rows[p[0]][p[1]] = 'G'; }); }
    var pal = { H: hair, h: shade(hair, .7), S: sk[0], s: sk[1], e: '#1a1218', m: '#b85a5a', G: '#1a1a1a', T: top, t: shade(top, .72), A: z[7], W: z[8], w: shade(z[8], .82), P: z[9], p: shade(z[9], .75), B: z[10], b: shade(z[10], .6) };
    return { pal: pal, px: rows.map(function (r) { return r.join(''); }), eye: 'e', skin: 'S', rig: { sl: z[3] === 'dress' ? sk[0] : z[3] === 'skirt' || z[3] === 'tie' ? z[8] : top, sd: z[3] === 'dress' ? sk[1] : shade(z[3] === 'skirt' || z[3] === 'tie' ? z[8] : top, .72), hd: sk[0], leg: body.leg, sh: [[4, 12], [15, 12]], L: [3, 4, 12, 19], R: [15, 16, 12, 19] } };
  }
  window.HEROES = LIST.map(function (z) { return { k: 'h_' + z[0], n: z[1], g: z[12], z: z }; });
  window.heroReg = function (k, over) { var h = window.HEROES.filter(function (x) { return x.k === k; })[0]; if (!h) return null; var d = build(h.z, over), key = over ? 'h_me' : k; window.TUTORS[key] = d; window.TUTRIG[key] = d.rig; return key; };
  window.HEROES.forEach(function (h) { window.heroReg(h.k); });
})();
