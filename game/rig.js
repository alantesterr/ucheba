/* Скелетная анимация репетиторов (свои персонажи по мотивам, без чужих картинок).
   Как это работает:
   — персонаж собран из частей (бедро, голень, плечо, предплечье, корпус, голова, крылья, плащ);
   — поза считается каждый кадр: шаг = 4 фазы (контакт → опускание → переход → подъём),
     руки идут противоходом к ногам, корпус качается вверх-вниз, голова чуть запаздывает;
   — вторичное движение: плащ, крылья, пламя отстают по фазе от тела (захлёст);
   — рисуем в маленький холст 96×96 (1 точка = 1 пиксель арта), потом «пиксельная обработка»:
     прозрачность 0/1 и тёмный контур в 1 пиксель — так повороты частей остаются пиксель-артом;
   — увеличиваем без сглаживания.
   Демоны (картинки без анимации) режутся на верх и две ноги, ноги шагают вокруг таза. */
(function () {
  var TAU = Math.PI * 2, CV = {};
  function cvs(k) { if (!CV[k]) { var c = document.createElement('canvas'); c.width = 96; c.height = 96; CV[k] = { c: c, g: c.getContext('2d', { willReadFrequently: true }) }; } return CV[k]; }
  function mix(a, b, k) { return a + (b - a) * k; }
  function poly(g, pts, col) { g.fillStyle = col; g.beginPath(); g.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); g.fill(); }
  function R(g, x, y, w, h, col) { g.fillStyle = col; g.fillRect(x, y, w, h); }

  /* пиксельная обработка: альфа 0/1 и контур */
  function finish(g, ol) {
    var im = g.getImageData(0, 0, 96, 96), d = im.data, n = 96 * 96, a = new Uint8Array(n), i;
    for (i = 0; i < n; i++) { if (d[i * 4 + 3] >= 110) { d[i * 4 + 3] = 255; a[i] = 1; } else d[i * 4 + 3] = 0; }
    if (ol) { var r = parseInt(ol.slice(1, 3), 16), gg = parseInt(ol.slice(3, 5), 16), b = parseInt(ol.slice(5, 7), 16);
      for (var y = 1; y < 95; y++) for (var x = 1; x < 95; x++) { i = y * 96 + x; if (a[i]) continue; if (a[i - 1] || a[i + 1] || a[i - 96] || a[i + 96]) { d[i * 4] = r; d[i * 4 + 1] = gg; d[i * 4 + 2] = b; d[i * 4 + 3] = 255; } } }
    g.putImageData(im, 0, 0);
  }

  /* поза: углы в радианах, «вперёд» (по ходу) — положительные */
  function pose(act, t, o) {
    var br = Math.sin(t * TAU / 2800), P = { tF: .07, tB: -.07, kF: .06, kB: .06, sF: .1 + br * .03, sB: -.06 - br * .02, eF: .3, eB: .22, lean: .02, head: Math.sin(t / 1900) * .03, bob: 0, br: br, ph: 0, mv: 0 };
    if (act === 'walk') {
      var ph = (t / (o.run ? 560 : 900)) % 1, s = Math.sin(TAU * ph), c = Math.cos(TAU * ph); P.ph = ph; P.mv = 1;
      P.tF = .44 * s; P.tB = -.44 * s; P.kF = .1 + .8 * Math.max(0, c); P.kB = .1 + .8 * Math.max(0, -c);
      P.bob = -.6 * Math.cos(2 * TAU * ph); P.sF = -.5 * s; P.sB = .5 * s; P.eF = .35 + .25 * Math.max(0, s); P.eB = .35 + .25 * Math.max(0, -s);
      P.lean = .09; P.head = -.05 * Math.cos(2 * TAU * ph - .6);
    } else if (act === 'talk') { P.head = .07 * Math.sin(t / 170); P.sF = .55 + .3 * Math.sin(t / 320); P.eF = 1 + .35 * Math.sin(t / 260); }
    if (o.carry && act !== 'walk') { P.sF = .7; P.eF = 1.3; }
    if (o.carry && act === 'walk') { P.sF = .6; P.eF = 1.3; }
    if (act === 'reach') { var r = Math.min(1, o.reach || 1); P.sF = mix(P.sF, 2.25, r); P.eF = mix(P.eF, .15, r); P.lean = mix(P.lean, .13, r); P.head = -.12 * r; P.sB = mix(P.sB, .35, r); }
    return P;
  }

  /* конечность: отрезок от (x,y) под углом a (0 — вниз, + — вперёд); возвращает конец */
  function limb(g, x, y, a, len, w, col, sh, hi) {
    g.save(); g.translate(x, y); g.rotate(-a);
    R(g, -w / 2, -1, w, len + 2, col); if (sh) R(g, -w / 2, -1, 1.3, len + 2, sh); if (hi) R(g, w / 2 - 1.3, 0, 1.3, len * .75, hi);
    g.restore(); return [x + len * Math.sin(a), y + len * Math.cos(a)];
  }
  function legEnd(L, th, kn) { var kx = L.th * Math.sin(th), ky = L.th * Math.cos(th), sa = th - kn; return { th: th, sa: sa, k: [kx, ky], f: [kx + L.sh * Math.sin(sa), ky + L.sh * Math.cos(sa)] }; }

  /* общий человечек: ch.pal, ch.leg, ch.T, ch.arm и рисовалки частей */
  function human(g, ch, P, t, o, act) {
    var L = ch.leg, fF = legEnd(L, P.tF, P.kF), fB = legEnd(L, P.tB, P.kB), hy = -Math.max(fF.f[1], fB.f[1]) + P.bob, hip = [0, hy];
    var T = ch.T * (1 + P.br * .015), neck = [hip[0] + T * Math.sin(P.lean), hip[1] - T * Math.cos(P.lean)];
    var sh = [neck[0] - .5, neck[1] + 2.5], A = ch.arm, K = { hip: hip, neck: neck, sh: sh, fF: fF, fB: fB, P: P, t: t, o: o, act: act };
    if (ch.back) ch.back(g, K);
    /* дальняя рука и нога — темнее */
    var eb = limb(g, sh[0] - 1, sh[1], P.sB, A.up, A.w, ch.pal.far, null, null); var hb = limb(g, eb[0], eb[1], P.sB + P.eB, A.lo, A.w - .5, ch.pal.far, null, null); K.handB = hb;
    if (ch.handB) ch.handB(g, K);
    legDraw(g, ch, hip, fB, true);
    g.save(); g.translate(hip[0], hip[1]); g.rotate(P.lean); ch.torso(g, K); g.restore();
    g.save(); g.translate(neck[0], neck[1]); g.rotate(P.lean + P.head); ch.head(g, K); g.restore();
    legDraw(g, ch, hip, fF, false);
    if (ch.skirt) ch.skirt(g, K);
    var ef = limb(g, sh[0], sh[1], P.sF, A.up, A.w, ch.pal.arm, ch.pal.armD, ch.pal.armH); K.elbow = ef; K.fa = P.sF + P.eF;
    var hf = limb(g, ef[0], ef[1], P.sF + P.eF, A.lo, A.w - .5, ch.pal.arm2 || ch.pal.arm, ch.pal.armD, null); K.hand = hf;
    if (ch.shoulder) { g.save(); g.translate(sh[0], sh[1]); g.rotate(-P.sF * .4); ch.shoulder(g, K); g.restore(); }
    if (ch.hand) ch.hand(g, K);
    if (ch.front) ch.front(g, K);
    return K;
  }
  function legDraw(g, ch, hip, f, far) {
    if (ch.noLegs) { if (ch.feet) ch.feet(g, hip, f, far); return; }
    var p = ch.pal, k = limb(g, hip[0] + (far ? -1 : 0), hip[1], f.th, ch.leg.th, ch.leg.w, far ? p.far : p.leg, far ? null : p.legD, far ? null : p.legH);
    limb(g, k[0], k[1], f.sa, ch.leg.sh, ch.leg.w - .5, far ? p.far : p.leg2 || p.leg, far ? null : p.legD, null);
    var fx = hip[0] + f.f[0] + (far ? -1 : 0), fy = hip[1] + f.f[1];
    R(g, fx - 2.5, fy - 2.5, 6.5, 3, far ? p.farD || p.far : p.boot); if (!far) R(g, fx + 2, fy - 1.5, 1.5, 2, p.boot);
    if (ch.legFx && !far) ch.legFx(g, k, f, hip);
  }

  /* крыло: веер перьев; phi — от «вверх» в сторону «назад» */
  function wing(g, x, y, base, spread, len, c1, c2, ch) {
    for (var k = 0; k < 7; k++) { var ph = base + k * .3 * spread, l = len * (1 - k * .1), dx = -Math.sin(ph), dy = -Math.cos(ph), px = -dy, py = dx, w = 3.6 - k * .15;
      poly(g, [x + px * w * .4, y + py * w * .4, x + dx * l * .55 + px * w, y + dy * l * .55 + py * w, x + dx * l, y + dy * l, x + dx * l * .55 - px * w * .6, y + dy * l * .55 - py * w * .6, x - px * w * .4, y - py * w * .4], k % 2 ? c2 : c1);
      g.strokeStyle = ch; g.lineWidth = .8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx * l * .8, y + dy * l * .8); g.stroke(); }
    /* кроющие перья у основания — крыло выглядит крылом, а не веером шипов */
    var m = base + .9 * spread, mx = -Math.sin(m) * len * .22, my = -Math.cos(m) * len * .22; g.fillStyle = c2; g.beginPath(); g.ellipse(x + mx, y + my, len * .26, 4.2, -m + Math.PI / 2, 0, TAU); g.fill();
    g.fillStyle = c1; g.beginPath(); g.ellipse(x + mx * .7, y + my * .7, len * .17, 2.8, -m + Math.PI / 2, 0, TAU); g.fill();
  }
  /* плащ: висит от плеч, отстаёт при ходьбе, низ рваный */
  function cape(g, K, top, len, col, colD, rag) {
    var P = K.P, tr = P.mv ? 5 + Math.sin(TAU * P.ph * 2) * 1.2 : 1.5 + Math.sin(K.t / 700) * 1, x0 = top[0] - 1, y0 = top[1], yb = -1, pts = [x0 + 1, y0, x0 - 3, y0 + 1];
    var n = rag || 5, w = 9; for (var i = 0; i <= n; i++) { var u = i / n, xx = x0 - 4 - tr - w * (1 - u) * .2 + u * w * .9, yy = yb - (i % 2 ? 3 + Math.sin(K.t / 230 + i) * 1 : 0); pts.push(xx - (1 - u) * tr * .6, yy); }
    pts.push(x0 + 4, y0 + 6); poly(g, pts, col);
    g.strokeStyle = colD; g.lineWidth = 1; for (var j = 1; j < 4; j++) { g.beginPath(); g.moveTo(x0 - j, y0 + 3); g.lineTo(x0 - 3 - tr * .8 + j * 2.4, yb - 3); g.stroke(); }
  }

  var CH = {
    /* Падший страж: тёмные латы, капюшон без лица, крыло белое и крыло чёрное, тёмный меч с золотой кромкой */
    fguard: { h: 52, ol: '#0b0a10', T: 14, leg: { th: 9, sh: 9, w: 5 }, arm: { up: 7, lo: 7, w: 4 },
      pal: { leg: '#3a3a47', legD: '#24242d', legH: '#62627a', boot: '#1e1e26', far: '#26262f', arm: '#3e3e4c', armD: '#26262f', armH: '#6c6c84', arm2: '#2c2c36' },
      back: function (g, K) { var s = K.P.mv ? .82 + Math.sin(TAU * K.P.ph * 2) * .04 : 1 + Math.sin(K.t * TAU / 2600 - .7) * .12, b = [K.neck[0] - 3, K.neck[1] + 3];
        wing(g, b[0] - 3, b[1] - 3, .3, s * 1.05, 34, '#1f1f27', '#33333f', '#5a5a70'); wing(g, b[0] + 1, b[1] + 1, .62, s, 31, '#ece6d6', '#cbbfa5', '#fffaf0'); },
      torso: function (g, K) { var T = 14; poly(g, [-5, 1, 5, 1, 6.5, -T + 4, 4.5, -T, -4.5, -T, -6, -T + 3], '#3e3e4c'); poly(g, [-6, -T + 3, -4.5, -T, -3.5, -T, -4, 1, -5, 1], '#26262f'); poly(g, [3, -T + 4, 5, -T + 3, 6, -T + 5, 4.5, -4], '#6c6c84');
        R(g, -4, -8, 9, 1, '#26262f'); R(g, -3, -T - 1, 6, 2, '#1d1d24'); R(g, -5, -1.5, 10.5, 2.5, '#2b2119'); R(g, 1, -1.5, 2, 2, '#c99a3e'); },
      skirt: function (g, K) { g.save(); g.translate(K.hip[0], K.hip[1]); g.rotate(K.P.lean * .5); poly(g, [-5.5, 0, 6, 0, 7, 6, 4, 7, 2, 5.5, -1, 7.5, -4, 6, -6.5, 7], '#34343f'); R(g, 3.5, 1, 1.5, 5, '#5c5c72'); R(g, -5, 1, 1.4, 5, '#22222a'); g.restore(); },
      head: function (g) { poly(g, [-4.5, 1, 4.5, 1, 5.5, -5, 3.5, -9.5, -.5, -11, -5, -9, -7.5, -10.5, -5.5, -6, -5, -2], '#17171e'); poly(g, [1.5, -1.5, 4.6, -1.5, 4.6, -7.5, 2, -8], '#050507'); R(g, 3, -5, 1, 1, '#cfe9ff'); R(g, 4.6, -8.5, 1, 7, '#2c2c38'); },
      shoulder: function (g) { poly(g, [-3.5, 1, 3.5, 1, 4, -2, 0, -3.5, -4, -2], '#55556a'); R(g, -3, -1, 6, 1, '#7a7a94'); },
      hand: function (g, K) { var h = K.hand, a = K.fa; g.save(); g.translate(h[0], h[1]); g.rotate(-a); R(g, -3, -.5, 6, 1.5, '#c99a3e'); R(g, -.5, -3, 1.5, 3, '#3a2a1c'); poly(g, [-1.2, 1, 1.2, 1, 1, 17, 0, 19.5, -1, 17], '#2a2a33'); R(g, .6, 2, .9, 15, '#e0ad4a'); g.restore(); R(g, h[0] - 1.5, h[1] - 1.5, 3, 3, '#24242d'); } },

    /* Дама в капюшоне: длинное платье с золотой отделкой, волосы из-под капюшона, своя книга в руке */
    hlady: { h: 50, ol: '#140c08', T: 13, leg: { th: 9, sh: 9.5, w: 4 }, arm: { up: 6.5, lo: 6.5, w: 3.5 }, noLegs: 1,
      pal: { far: '#3a2416', arm: '#5a3a26', armD: '#3a2416', armH: '#7a5436', arm2: '#5a3a26' },
      feet: function (g, hip, f, far) { var fx = hip[0] + f.f[0], fy = hip[1] + f.f[1]; R(g, fx - 1, fy - 2, 4.5, 2, far ? '#1a110b' : '#2a1a10'); },
      back: function (g, K) { var sw = K.P.mv ? 3 + Math.sin(TAU * K.P.ph * 2) : Math.sin(K.t / 800); poly(g, [K.neck[0] - 3, K.neck[1] - 6, K.neck[0] - 1, K.neck[1] - 2, K.neck[0] - 6 - sw, K.neck[1] + 14, K.neck[0] - 8 - sw, K.neck[1] + 11], '#2f1c12'); },
      torso: function (g) { poly(g, [-4, 1, 4, 1, 5, -12, 3, -13.5, -3.5, -13.5, -5, -11], '#5e3c27'); poly(g, [-5, -11, -3.5, -13.5, -2.5, -13, -3, 1, -4, 1], '#3e2718'); R(g, 1.5, -13, 1, 13, '#d6a74e'); R(g, -4, -3, 8.5, 2, '#d6a74e'); R(g, 3, -11, 1.5, 7, '#7f573a'); },
      skirt: function (g, K) { var h = K.hip, F = K.fF.f[0], B = K.fB.f[0], fr = Math.max(F, B), bk = Math.min(F, B), sw = Math.sin(K.t / 900) * .6;
        poly(g, [h[0] - 4, h[1] - 1, h[0] + 4.5, h[1] - 1, h[0] + 6 + fr * .55, -2, h[0] + 3 + fr * .3, -.5, h[0] - 2 + bk * .3, -.5, h[0] - 7.5 + bk * .5 - sw, -1.5], '#5a3a25');
        poly(g, [h[0] - 4, h[1] - 1, h[0] - 2, h[1] - 1, h[0] - 3.5 + bk * .3, -.6, h[0] - 7.5 + bk * .5 - sw, -1.5], '#3c2718');
        R(g, h[0] + 1.5 + fr * .2, h[1], 1, -h[1] - 1.5, '#d6a74e'); R(g, h[0] - 7 + bk * .5, -2.5, 13.5 + (fr - bk) * .4, 1.2, '#d6a74e'); R(g, h[0] + 3.5 + fr * .3, h[1] + 3, 1, -h[1] - 6, '#7a5436'); },
      head: function (g, K) { poly(g, [-5, 2, 4.5, 2, 5.5, -3, 4.5, -8.5, 1, -11, -3.5, -10.5, -6.5, -7, -7, -1], '#5a3a25'); poly(g, [.5, -1.5, 4.3, -1.5, 4.5, -7.5, 1.5, -8.5, .5, -5], '#ecd0b8'); R(g, 3, -5.5, 1, 1, '#2a1a12'); R(g, 3.5, -3, 1, .8, '#b06a5a');
        R(g, .3, -8.5, 1.6, 9, '#3a2418'); R(g, 1.5, -8.7, 3, 1.4, '#3a2418'); R(g, 4.6, -8, 1, 8, '#7a5436'); R(g, -6, -6, 1.2, 6, '#3c2718'); },
      hand: function (g, K) { var h = K.hand; R(g, h[0] - 1.2, h[1] - 1.2, 2.6, 2.6, '#ecd0b8'); if (!K.o.carry && K.act !== 'reach') { R(g, h[0] - 1, h[1] - 5, 5.5, 6.5, '#7a1f2b'); R(g, h[0] + 3.5, h[1] - 4.5, 1, 5.5, '#efe6d8'); R(g, h[0] - 1, h[1] - 3, 5.5, .8, '#d6a74e'); } } },

    /* Тень: фиолетовое пламя без ног, парит; глаза светятся, искры уходят вверх */
    spirit: { h: 46, ol: '#13051f', custom: function (g, P, t, o, act) {
      var by = -7 + Math.sin(t / 620) * 2 + (act === 'walk' ? Math.sin(TAU * P.ph * 2) * .8 : 0), Hs = 38, mv = act === 'walk', lay = [[1, '#3b1060'], [.76, '#6f27b8'], [.52, '#a85cf5'], [.28, '#dcb4ff'], [.12, '#fff4ff']];
      function W(u, sc) { return 10.5 * sc * (u < .28 ? Math.sin(u / .28 * Math.PI / 2) : Math.pow(1 - (u - .28) / .72, 1.25)); }
      function X(u, li, side) { return Math.sin(t / 170 + u * 7 + li) * 2 * u + (mv ? -(1 - u) * (1 - u) * 10 : -(1 - u) * (1 - u) * 3) + side * Math.sin(t / 85 + u * 15 + li * 2 + side) * 1.3 * u; }
      lay.forEach(function (L, li) { var pts = [], N = 22, sc = L[0], up = li * 2.2, hh = Hs * (.5 + .5 * sc);
        for (var i = 0; i <= N; i++) { var u = i / N; pts.push(X(u, li, 1) + W(u, sc), by - up - u * hh); }
        for (var j = N; j >= 0; j--) { var u2 = j / N; pts.push(X(u2, li, -1) - W(u2, sc), by - up - u2 * hh); }
        poly(g, pts, L[1]); });
      for (var q = 0; q < 5; q++) { var qu = .3 + q * .12, side = q % 2 ? 1 : -1, qx = X(qu, 0, side) + side * W(qu, 1) * .9, qy = by - qu * Hs, ql = 6 + Math.sin(t / 110 + q * 3) * 3; poly(g, [qx - 1.5, qy + 1, qx + 1.5, qy + 1, qx + side * 2.5 + Math.sin(t / 150 + q) * 1.5, qy - ql], q % 2 ? '#7a2fc4' : '#3b1060'); }
      for (var k = 0; k < 3; k++) { var tx = -3 + k * 3, th = 5 + Math.sin(t / 140 + k * 2) * 2.5; poly(g, [tx - 2, by - Hs + 6, tx + 2, by - Hs + 6, tx + Math.sin(t / 200 + k) * 1.5, by - Hs + 6 - th], k === 1 ? '#7a2fc4' : '#3b1060'); }
      var ra = act === 'reach' ? Math.min(1, o.reach || 1) : 0, ay = by - Hs * .45, wa = Math.sin(t / 300) * .3;
      g.strokeStyle = '#5a1f96'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(4, ay); g.quadraticCurveTo(9 + ra * 3, ay + 4 - ra * 14 + wa * 3, 11 + ra * 4, ay + 7 - ra * 20); g.stroke();
      g.beginPath(); g.moveTo(-5, ay + 1); g.quadraticCurveTo(-10, ay + 5 + wa * 2, -9, ay + 10); g.stroke();
      var ey = by - Hs * .66 - 1; R(g, .5, ey, 2.4, 1.6, '#ffffff'); R(g, 4, ey, 2, 1.6, '#ffffff'); if (Math.floor(t / 3100) % 4 === 1 && t % 3100 < 140) { R(g, .5, ey, 6, 1.6, '#7a2fc4'); } },
      post: function (g, P, t) { for (var i = 0; i < 12; i++) { var ph = (t / 1500 + i * .137) % 1, x = 48 + Math.sin(i * 12.9) * 8 + Math.sin(t / 300 + i) * 1.2, y = 90 - 12 - ph * 44; if (ph < .85) { g.fillStyle = ph < .4 ? '#f0dcff' : ph < .7 ? '#b56bff' : '#7a2fc4'; g.fillRect(Math.round(x), Math.round(y), 1, 1); } } } },

    /* Рыцарь бездны: чёрные латы со светящимися фиолетовыми линиями, шлем с гребнем, рваный плащ, копьё */
    aknight: { h: 54, ol: '#08070b', T: 15, leg: { th: 10, sh: 10, w: 5.5 }, arm: { up: 7.5, lo: 7.5, w: 4.2 },
      pal: { leg: '#383148', legD: '#1e1a27', legH: '#5c5278', boot: '#1a1622', far: '#221d2c', arm: '#3e3650', armD: '#211c2b', armH: '#665a86', arm2: '#332c42' },
      back: function (g, K) { cape(g, K, [K.neck[0] - 1, K.neck[1] + 1], 30, '#2a1d3d', '#160f22', 6); },
      legFx: function (g, k, f, hip) { g.save(); g.translate(k[0], k[1]); g.rotate(-f.sa); R(g, 1.6, 1, 1, 6, '#b88cff'); g.restore(); },
      torso: function (g, K) { var gl = .6 + .4 * Math.sin(K.t / 400); poly(g, [-5.5, 1, 5.5, 1, 7, -11, 5, -15, -5, -15, -6.5, -12], '#3a3349'); poly(g, [4, -12, 6, -11, 5.5, -3, 4, -4], '#5c5278'); poly(g, [-6.5, -12, -5, -15, -3.5, -15, -4, 1, -5.5, 1], '#141119');
        g.globalAlpha = gl; R(g, -1, -13, 1, 6, '#b88cff'); R(g, 0, -7, 4.5, 1, '#b88cff'); R(g, 3.5, -13, 1, 6, '#b88cff'); R(g, 1, -2, 1.5, 1.5, '#e6d4ff'); g.globalAlpha = 1; R(g, -5.5, -1.5, 11, 2.2, '#0f0d13'); },
      skirt: function (g, K) { g.save(); g.translate(K.hip[0], K.hip[1]); g.rotate(K.P.lean * .5); poly(g, [-6, 0, 6.5, 0, 7.5, 7, 3, 6, 0, 8, -3, 6, -7, 7.5], '#1d1924'); R(g, 4.5, 1, 1, 5, '#b88cff'); g.restore(); },
      head: function (g, K) { poly(g, [-4, 1, 4.5, 1, 5, -4, 4, -9, -3.5, -9.5, -5, -5], '#3a3349'); poly(g, [-3, -9, -2, -14, -.5, -9.2], '#4e4566'); poly(g, [0, -9.4, 1.5, -15.5, 2.5, -9.2], '#4e4566'); poly(g, [2.5, -9.2, 5, -13, 4.2, -8.6], '#4e4566');
        R(g, -5, -5, 1.5, 5, '#141119'); var gl = .7 + .3 * Math.sin(K.t / 260); g.globalAlpha = gl; R(g, 1, -5.5, 4, 1.2, '#e6d4ff'); g.globalAlpha = 1; R(g, 4.2, -8, 1, 6, '#463e5c'); },
      shoulder: function (g) { poly(g, [-4, 1.5, 4, 1.5, 4.5, -2, 1, -5, -2, -3.5, -4.5, -2], '#38314a'); R(g, -3, -1, 1, 1, '#b88cff'); },
      hand: function (g, K) { var h = K.hand; g.save(); g.translate(h[0], h[1]); g.rotate(.1); R(g, -.8, -26, 1.8, 42, '#3a2a20'); R(g, .2, -26, .8, 42, '#5a4232'); poly(g, [-2.2, -26, 2.6, -26, .2, -35], '#7a4fc4'); poly(g, [-.6, -27, 1, -27, .2, -33], '#e6d4ff'); R(g, -2.5, -26.5, 5.5, 1.3, '#38314a'); g.restore(); R(g, h[0] - 1.6, h[1] - 1.6, 3.4, 3.4, '#16131b'); } }
  };

  /* демоны-картинки: режем на верх (дышит, наклоняется) и две ноги (шагают вокруг таза) */
  var IMG = { fdemon: { src: 'game/people/extra/rpg2/4.png', fw: 64, fh: 64, foot: 57, cx: 34, hip: 38, split: 34, h: 50 },
              bdemon: { src: 'game/people/extra/rpg2/2.png', fw: 64, fh: 64, foot: 56, cx: 31, hip: 40, split: 31, h: 46 } };
  var IM = {}; function im(f) { if (!IM[f]) { IM[f] = new Image(); IM[f].src = f; } return IM[f]; }
  function imgRig(g, d, P, act, t) {
    var img = im(d.src); if (!(img.complete && img.naturalWidth)) return false;
    var hy = d.hip - d.foot, px = d.split - d.cx, s = P.mv ? Math.sin(TAU * P.ph) : 0, c = P.mv ? Math.cos(TAU * P.ph) : 0, lift = P.mv ? 1.6 : 0, bob = P.mv ? .9 * Math.abs(s) : 0;
    g.save(); g.translate(48, 90);
    /* левая половина ног */ g.save(); g.translate(px, hy + bob); g.rotate(-s * .22); g.translate(0, -Math.max(0, c) * lift); g.drawImage(img, 0, d.hip - 2, d.split, d.fh - d.hip + 2, -d.split, -2, d.split, d.fh - d.hip + 2); g.restore();
    /* правая */ g.save(); g.translate(px, hy + bob); g.rotate(s * .22); g.translate(0, -Math.max(0, -c) * lift); g.drawImage(img, d.split, d.hip - 2, d.fw - d.split, d.fh - d.hip + 2, 0, -2, d.fw - d.split, d.fh - d.hip + 2); g.restore();
    /* верх: дыхание, наклон, при ходьбе — покачивание плеч */
    var lean = act === 'reach' ? -.1 : P.mv ? s * .05 : Math.sin(t / 1700) * .015, br = P.br;
    g.save(); g.translate(px, hy + bob - (act === 'reach' ? 1 : 0)); g.rotate(lean); g.scale(1 - br * .012, 1 + br * .025); g.drawImage(img, 0, 0, d.fw, d.hip + 1, -d.split, -d.hip, d.fw, d.hip + 1); g.restore();
    g.restore(); return true;
  }

  window.RIGX = {
    has: function (k) { return !!(CH[k] || IMG[k]); },
    /* рисует персонажа k ногами в (x, foot) высотой H; отражение — снаружи */
    draw: function (c, k, t, x, foot, H, act, o) {
      var v = cvs(k), g = v.g, ch = CH[k], d = IMG[k], P = pose(act, t, o || {}); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 96, 96);
      if (d) { if (!imgRig(g, d, P, act, t)) return; finish(g, null); }
      else { g.save(); g.translate(48, 90); if (ch.custom) ch.custom(g, P, t, o || {}, act); else human(g, ch, P, t, o || {}, act); g.restore(); finish(g, ch.ol); if (ch.post) ch.post(g, P, t); }
      var sc = H / (d || ch).h, was = c.imageSmoothingEnabled; c.imageSmoothingEnabled = false; c.drawImage(v.c, x - 48 * sc, foot - 90 * sc - sc, 96 * sc, 96 * sc); c.imageSmoothingEnabled = was;
    }
  };
})();
