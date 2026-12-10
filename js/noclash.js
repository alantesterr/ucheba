/* Чтобы плавающие кнопки игры не налезали друг на друга.
   Раз в 400 мс смотрим, что видно на экране, и разводим:
   - доска с вопросом (.bd) не заходит на верхние кнопки (.sign слева, .tbar справа) — опускаем её верх;
   - остальные плавающие кнопки: если налезают на уже стоящие, сдвигаем вверх (если внизу экрана) или вниз
     (если вверху); не помещается — в другую сторону. Сдвиг через CSS translate, сам макет не трогаем. */
(function () {
  var FIX = '.sign, .tbar';                                  /* стоят на месте */
  var MOV = '#gu .arw, #gu .hint0';            /* можно сдвигать, по порядку */
  var GAP = 6;
  function vis(e) { if (!e || e.hidden || e.closest('[hidden]')) return null; var r = e.getBoundingClientRect(); if (!r.width || !r.height) return null; var s = getComputedStyle(e); return s.visibility === 'hidden' || s.display === 'none' || +s.opacity < 0.05 ? null : r; }
  function hit(a, b) { return Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2; }
  function sh(r, dy) { return { left: r.left, right: r.right, top: r.top + dy, bottom: r.bottom + dy }; }
  function board(fixed) {
    var bd = document.querySelector('#gu .bd'); if (!bd || document.body.classList.contains('mob')) return;   /* телефон: доску ставит game.js (mobH/mobShrink) */
    bd.style.removeProperty('top'); if (bd._nh) { bd.style.removeProperty('height'); bd._nh = 0; } var r = vis(bd); if (!r) return;
    var low = 0; fixed.forEach(function (f) { if (hit(r, f)) low = Math.max(low, f.bottom + GAP); });
    var pr = bd.offsetParent ? bd.offsetParent.getBoundingClientRect() : { top: 0 };
    if (!low || r.bottom - low < 120) return;
    bd.style.top = (low - pr.top) + 'px';
    /* у доски задана высота (телефон) — низ оставляем на месте, чтобы не налезть на пузырь */
    var d = bd.getBoundingClientRect().bottom - r.bottom; if (d > 1) { bd.style.height = (parseFloat(getComputedStyle(bd).height) - d) + 'px'; bd._nh = 1; }
  }
  /* верхние кнопки справа налезают на табличку слева — сжимаем кнопки музыки до значка ♫ */
  function tight() {
    var sg = document.querySelector('#gu .sign'), tb = document.querySelector('#gu .tbar'); if (!sg || !tb) return;
    tb.classList.remove('tight'); var a = vis(sg), b = vis(tb); if (a && b && hit(a, b)) tb.classList.add('tight');
  }
  function run() {
    if (!document.getElementById('gu')) return;
    tight();
    var fixed = []; document.querySelectorAll(FIX).forEach(function (e) { var r = vis(e); if (r) fixed.push(r); });
    board(fixed);
    var bd = vis(document.querySelector('#gu .bd')), bu = vis(document.querySelector('#gu .bub'));
    var big = []; if (bd) big.push(bd); if (bu) big.push(bu);
    var placed = fixed.slice(), H = innerHeight;
    document.querySelectorAll(MOV).forEach(function (e) {
      if (e.style.translate) e.style.translate = ''; var r = vis(e); if (!r) return;
      /* стрелки «‹ ›» стоят сбоку от доски — это их место, доска и пузырь им не помеха */
      var obst = e.classList.contains('arw') ? placed : placed.concat(big);
      var bad = function (dy) { var x = sh(r, dy); return x.top < 0 || x.bottom > H || obst.some(function (p) { return hit(x, p); }); };
      var dy = 0;
      if (bad(0)) {
        var up = r.top + r.height / 2 > H / 2;
        for (var s = GAP; s < H; s += GAP) { if (!bad(up ? -s : s)) { dy = up ? -s : s; break; } if (!bad(up ? s : -s)) { dy = up ? s : -s; break; } }
      }
      if (dy) e.style.translate = '0 ' + dy + 'px';
      placed.push(sh(r, dy));
    });
  }
  setInterval(run, 400); addEventListener('resize', run);
})();
