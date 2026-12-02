/* Люди для героя.
   1) Конструктор по слоям — GandalfHardcore «2D Pixel Art Male and Female Character» (бесплатно, можно в играх и на сайтах; файлы не перераздавать).
      Лист 800×448: кадр 80×64, строки: 0 стоит (5), 1 идёт (8), 2 бежит (8). Ноги на y=63, центр x=40.
   2) Готовые персонажи: Юки (RainyViolets, CC BY 4.0), Simple Girl (Gunnar Emiya, CC BY-NC-SA 4.0),
      Pixel Boy (Zeenaz, CC0), Boy character (creationr, свободно). */
(function () {
  var P = window.PEOPLE = {}, base = (window.PEOPLE_BASE || '') + 'game/people/', img = {}, list = null;
  function load(f) { return img[f] || (img[f] = new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = base + f; })); }
  P.ready = fetch(base + 'list.json').then(function (r) { return r.json(); }).then(function (a) {
    list = a; var by = function (cat, sex, re) { return a.filter(function (x) { return x.cat === cat && x.sex === sex && (!re || re.test(x.f)); }).map(function (x) { return x.f; }); };
    var fh = by('hair', 'f').concat(by('hair', 'm', /queen|shield-maiden/)), mh = by('hair', 'm').filter(function (f) { return !/queen|shield-maiden/.test(f); });
    var num = function (f) { var m = f.match(/(\d+)\.png$/); return m ? +m[1] : 0; }; fh.sort(function (x, y) { return num(x) - num(y); }); mh.sort(function (x, y) { return num(x) - num(y); });
    P.opt = {
      f: { skin: by('skin', 'f'), hair: fh, dress: by('cloth', 'f', /dress/), top: by('cloth', 'f', /(bodice|corset).*(long|mid)-sleeves/), bottom: by('cloth', 'f', /skirt/), legs: by('cloth', 'f', /socks|boots/), hat: by('hat', 'f') },
      m: { skin: by('skin', 'm'), hair: mh, top: by('cloth', 'm', /shirt|chainmail/), bottom: by('cloth', 'm', /pants|hose/), legs: by('cloth', 'm', /boots|shoes/), hat: by('hat', 'm') }
    };
  });
  /* оттенки для волос и одежды: перекрашиваем, сохраняя светотень */
  P.TINT = [null, '#ff6fb5', '#b07bff', '#5fc4ff', '#5fe08a', '#ffd25a', '#ff8a3d', '#e8e8f0', '#2b2b36', '#c0303a'];
  P.TN = ['родной', 'розовый', 'фиолетовый', 'голубой', 'зелёный', 'золотой', 'рыжий', 'белый', 'чёрный', 'красный'];
  function tint(im, col) {
    var c = document.createElement('canvas'); c.width = im.width; c.height = im.height; var x = c.getContext('2d'); x.drawImage(im, 0, 0); if (!col) return c;
    var d = x.getImageData(0, 0, c.width, c.height), p = d.data, t = [parseInt(col.slice(1, 3), 16), parseInt(col.slice(3, 5), 16), parseInt(col.slice(5, 7), 16)], dark = (t[0] + t[1] + t[2]) < 200;
    for (var i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; var L = (p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11) / 255, k = dark ? .35 + L * .9 : .25 + L * 1.15; p[i] = Math.min(255, t[0] * k); p[i + 1] = Math.min(255, t[1] * k); p[i + 2] = Math.min(255, t[2] * k); }
    x.putImageData(d, 0, 0); return c;
  }
  /* собрать слоистого героя в один лист */
  P.compose = function (pp) {
    var s = pp.sex === 'm' ? 'm' : 'f', o = P.opt[s], pick = function (k) { var a = o[k] || [], i = pp[k]; return i == null || i < 0 || !a.length ? null : a[i % a.length]; };
    var dress = s === 'f' && pp.dress != null && pp.dress >= 0, layers = [[pick('skin')], ['base/' + s + '.png'], [pick('legs')]];
    if (dress) layers.push([pick('dress'), pp.cloth]); else { layers.push([pick('bottom') || o.bottom[0], s === 'm' ? pp.cloth2 : pp.cloth]); layers.push([pick('top') || o.top[0], pp.cloth]); }
    layers.push([pick('hair'), pp.hairT]); layers.push([pick('hat'), pp.hatT]);
    return Promise.all(layers.map(function (l) { return l[0] ? load(l[0]) : null; })).then(function (ims) {
      var c = document.createElement('canvas'); c.width = 800; c.height = 448; var x = c.getContext('2d');
      ims.forEach(function (im, i) { if (im) x.drawImage(layers[i][1] ? tint(im, layers[i][1]) : im, 0, 0); }); return c;
    });
  };
  /* готовые персонажи: лист, размер кадра, строки ходьбы и стояния, ноги, центр, масштаб, куда смотрят */
  P.X = {
    yuki: { n: 'Юки', sex: 'f', walk: ['extra/yuki-walk.png', 32, 32, 0, 4], idle: ['extra/yuki-walk.png', 32, 32, 0, 1], foot: 31, cx: 16, h: 27, face: 1, sp: 150 },
    sgirl: { n: 'Альтушка', sex: 'f', walk: ['extra/sgirl-walk.png', 150, 85, 0, 8], idle: ['extra/sgirl-idle.png', 150, 85, 0, 8], foot: 79, cx: 72, h: 52, face: -1, sp: 110 },
    sphone: { n: 'Альтушка с телефоном', sex: 'f', walk: ['extra/sgirl-phone.png', 150, 85, 0, 8], idle: ['extra/sgirl-idle.png', 150, 85, 0, 8], foot: 79, cx: 72, h: 52, face: -1, sp: 120 },
    pboy: { n: 'Парень в куртке', sex: 'm', walk: ['extra/pboy-walk.png', 32, 64, 0, 5], idle: ['extra/pboy-idle.png', 32, 64, 0, 4], foot: 62, cx: 16, h: 53, face: -1, sp: 130 },
    cboy: { n: 'Парень в плаще', sex: 'm', walk: ['extra/cboy.png', 80, 160, 1, 5], idle: ['extra/cboy.png', 80, 160, 0, 3], foot: 158, cx: 44, h: 98, face: 1, sp: 120 }
  };
  Object.keys(P.X).forEach(function (k) { var d = P.X[k]; load(d.walk[0]).then(function (i) { d.wi = i; }); load(d.idle[0]).then(function (i) { d.ii = i; }); });
  /* нарисовать: c — контекст, сдвинутый к герою (x=0 — центр); foot — пол; H — желаемый рост */
  P.drawX = function (c, k, t, mv, foot, H) {
    var d = P.X[k]; if (!d) return false; var a = mv ? d.walk : d.idle, im = mv ? d.wi : d.ii; if (!im) return true; var s = H / d.h, f = Math.floor(t / (mv ? d.sp : 220)) % a[4];
    c.save(); if (d.face < 0) c.scale(-1, 1); c.drawImage(im, f * a[1], a[3] * a[2], a[1], a[2], -d.cx * s, foot - d.foot * s - s, a[1] * s, a[2] * s); c.restore(); return true;
  };
  P.drawPP = function (c, sheet, t, mv, foot, H) {
    if (!sheet) return; var s = H / 42, row = mv ? 1 : 0, n = mv ? 8 : 5, f = Math.floor(t / (mv ? 95 : 190)) % n;
    c.save(); c.scale(-1, 1); c.drawImage(sheet, f * 80, row * 64, 80, 64, -40 * s, foot - 63 * s - s, 80 * s, 64 * s); c.restore();
  };
})();
