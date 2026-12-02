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

  var CH = {}; /* свои персонажи (страж, дама, тень, рыцарь) убраны — не понравились; скелет human/wing/cape оставлен для будущих */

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
