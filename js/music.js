/* Фоновая музыка: выбранные треки, переключаются кнопкой «♫» вверху.
   Наши мелодии рисуются кодом (без файлов). Чужие — через официальный плеер YouTube, звук 25% (в 4 раза тише).
   st.set.mt — номер трека, st.set.mr — 1: все по кругу, 0: один трек по кругу.
   Последний пункт «Музыка игры по месту» — старая музыка из mood.js (меняется в зале, библиотеке, на экзамене). */
(function () {
  var L = [
    ['own', 'lib', 'Тихая библиотека', 'наша мелодия'],
    ['own', 'hall', 'Огоньки над залом', 'наша мелодия'],
    ['yt', 'lq1vZxM-Iic', 'Wet Hands', 'C418 · Minecraft'],
    ['yt', 'oGxQNQtnr6Q', 'Living Mice', 'C418 · Minecraft'],
    ['yt', 'maWHojZTnTg', 'Aria Math', 'C418 · Minecraft'],
    ['own', 'steps', 'Тихие шаги в архиве', 'наша мелодия'],
    ['yt', 'Hf37-KDQBxw', 'City of Tears', 'Christopher Larkin · Hollow Knight'],
    ['yt', '4argNUTtB0w', 'Memory (10 Years Later)', 'Toby Fox · Undertale'],
    ['yt', 't6vWDz5NzOY', 'Light of Nibel', 'Gareth Coker · Ori and the Blind Forest'],
    ['yt', 'Ig0iciWk2Uk', '5 PM', 'Kazumi Totaka · Animal Crossing: New Horizons'],
    ['yt', '5Amwk16RgEo', 'Night', 'Scott Lloyd Shelly · Terraria'],
    ['own', 'stars', 'Формула звёзд', 'наша мелодия'],
    ['old', '', 'Музыка игры по месту', 'старая: своя в зале, библиотеке и на экзамене']
  ];
  var YTV = 25, OWN_MS = 3 * 60 * 1000;
  function S() { return (window.C && C.st && C.st.set) || {}; }
  function idx() { var i = +S().mt; return i >= 0 && i < L.length ? i : 0; }
  function cur() { return L[idx()]; }
  function rr() { return S().mr !== 0; } /* по умолчанию — все по кругу */

  /* ---------- синтезатор для наших мелодий ---------- */
  var AC = null, master, verb, now = null, timer = null, rainSrc = null, ownT0 = 0;
  function ctx() {
    if (AC) return AC;
    AC = new (window.AudioContext || window.webkitAudioContext)();
    master = AC.createGain(); master.gain.value = .4; master.connect(AC.destination);
    verb = AC.createConvolver(); var len = AC.sampleRate * 3, ir = AC.createBuffer(2, len, AC.sampleRate);
    for (var ch = 0; ch < 2; ch++) { var b = ir.getChannelData(ch); for (var i = 0; i < len; i++) b[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    verb.buffer = ir; var vg = AC.createGain(); vg.gain.value = .42; verb.connect(vg); vg.connect(master);
    return AC;
  }
  var hz = function (m) { return 440 * Math.pow(2, (m - 69) / 12); }, pickOf = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  function note(kind, m, t, dur, vol, out) {
    var g = AC.createGain(), f = hz(m), o1 = AC.createOscillator(), o2 = AC.createOscillator(), lp = AC.createBiquadFilter();
    lp.type = 'lowpass'; g.connect(lp); lp.connect(out); lp.connect(verb);
    if (kind === 'keys') { o1.type = 'triangle'; o2.type = 'sine'; o1.frequency.value = f; o2.frequency.value = f * 2; lp.frequency.setValueAtTime(3200, t); lp.frequency.exponentialRampToValueAtTime(700, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + dur); }
    else if (kind === 'bell') { o1.type = 'sine'; o2.type = 'sine'; o1.frequency.value = f; o2.frequency.value = f * 3.01; lp.frequency.value = 6000; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .005); g.gain.exponentialRampToValueAtTime(.0005, t + dur); }
    else if (kind === 'pad') { o1.type = 'sawtooth'; o2.type = 'sawtooth'; o1.frequency.value = f; o2.frequency.value = f * 1.006; lp.frequency.value = 900; lp.Q.value = .3; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * .4); g.gain.linearRampToValueAtTime(0, t + dur); }
    else if (kind === 'arp') { o1.type = 'square'; o2.type = 'sawtooth'; o1.frequency.value = f; o2.frequency.value = f * 1.004; lp.frequency.setValueAtTime(2600, t); lp.frequency.exponentialRampToValueAtTime(500, t + dur); lp.Q.value = 2; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0006, t + dur); }
    else { o1.type = 'sine'; o2.type = 'triangle'; o1.frequency.value = f; o2.frequency.value = f; lp.frequency.value = 500; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .03); g.gain.exponentialRampToValueAtTime(.001, t + dur); }
    var g2 = AC.createGain(); g2.gain.value = kind === 'bell' ? .18 : .35; o1.connect(g); o2.connect(g2); g2.connect(g);
    o1.start(t); o2.start(t); o1.stop(t + dur + .05); o2.stop(t + dur + .05);
  }
  var OWN = {
    lib: { bpm: 66, ch: [[57, [0, 3, 7]], [53, [0, 4, 7]], [48, [0, 4, 7]], [55, [0, 4, 7]], [57, [0, 3, 7]], [50, [0, 3, 7]], [52, [0, 4, 7, 10]], [57, [0, 3, 7]]],
      bar: function (t, b, c, out) { var r = c[0], iv = c[1]; note('bass', r - 12, t, b * 4, .32, out); note('pad', r, t, b * 4, .035, out); note('pad', r + iv[1], t, b * 4, .03, out); note('pad', r + iv[2], t, b * 4, .03, out);
        var arp = [0, 1, 2, 1, 2, 1, 0, 1]; for (var i = 0; i < 8; i++) note('keys', r + iv[arp[i] % iv.length] + 12, t + i * b / 2, b * 1.6, i % 4 ? .08 : .12, out);
        if (Math.random() < .7) { var sc = [0, 2, 3, 5, 7, 8, 10], n = 2 + Math.floor(Math.random() * 3); for (var j = 0; j < n; j++) note('bell', 69 + pickOf(iv.concat([pickOf(sc)])), t + (j * 4 / n + (Math.random() < .3 ? .5 : 0)) * b, b * 3, .07, out); } } },
    hall: { bpm: 84, ch: [[50, [0, 3, 7, 10]], [55, [0, 4, 7, 9]], [53, [0, 4, 7, 11]], [48, [0, 4, 7, 9]], [50, [0, 3, 7, 10]], [46, [0, 4, 7, 11]], [48, [0, 4, 7]], [57, [0, 3, 7]]],
      bar: function (t, b, c, out) { var r = c[0], iv = c[1]; note('bass', r - 12, t, b * 1.8, .3, out); note('bass', r - 5, t + b * 2.5, b * 1.2, .2, out);
        iv.forEach(function (x, i) { note('pad', r + x + 12, t, b * 4, .022, out); note('keys', r + x + 12, t + i * .04, b * 2.5, .05, out); });
        var pent = [0, 2, 5, 7, 9], pos = 0; while (pos < 4) { var d = pickOf([.5, .5, 1, 1, 1.5]); if (pos + d > 4) d = 4 - pos; if (Math.random() < .8) note('bell', 74 + pickOf(pent) + (Math.random() < .25 ? 12 : 0), t + pos * b, b * 2.2, .085, out); pos += d; } } },
    steps: { bpm: 72, ch: [[48, [0, 4, 7]], [52, [0, 3, 7]], [45, [0, 3, 7]], [41, [0, 4, 7]], [48, [0, 4, 7]], [43, [0, 4, 7]], [41, [0, 4, 7, 11]], [43, [0, 5, 7]]], motif: null,
      bar: function (t, b, c, out) { var r = c[0], iv = c[1], me = this; for (var i = 0; i < 4; i++) note('keys', (i % 2 ? r + 7 : r) - (r > 46 ? 12 : 0), t + i * b, b * 1.6, i ? .07 : .1, out); note('pad', r + 12, t, b * 4, .02, out);
        if (!me.motif || Math.random() < .2) me.motif = [0, 1, 2, 3].map(function () { return [Math.floor(Math.random() * 8) / 2, Math.floor(Math.random() * 3)]; });
        if (Math.random() < .8) me.motif.forEach(function (m) { note('keys', r + 24 + iv[m[1]], t + m[0] * b, b * 2, .06, out); }); } },
    stars: { bpm: 96, ch: [[53, [0, 3, 7, 12]], [49, [0, 4, 7, 11]], [44, [0, 4, 7, 12]], [51, [0, 4, 7, 10]], [53, [0, 3, 7, 10]], [46, [0, 3, 7, 12]], [49, [0, 4, 7, 9]], [48, [0, 4, 7, 10]]],
      bar: function (t, b, c, out) { var r = c[0], iv = c[1]; note('bass', r - 12, t, b * 2, .3, out); note('bass', r - 12, t + b * 2, b * 2, .24, out); iv.forEach(function (x) { note('pad', r + x, t, b * 4, .025, out); });
        var up = [0, 1, 2, 3, 2, 1, 2, 3]; for (var i = 0; i < 16; i++) note('arp', r + (i >= 8 ? 24 : 12) + iv[up[i % 8] % iv.length], t + i * b / 4, b * .7, .04, out);
        if (Math.random() < .6) note('bell', r + 24 + pickOf(iv), t + pickOf([0, 1, 2]) * b, b * 3, .06, out); } }
  };
  function ownPlay(k) {
    ctx(); if (AC.state === 'suspended') AC.resume();
    var tr = OWN[k], out = AC.createGain(); out.gain.value = 0; out.gain.linearRampToValueAtTime(1, AC.currentTime + 1.5); out.connect(master);
    var b = 60 / tr.bpm, bar = 0, next = AC.currentTime + .1; ownT0 = Date.now();
    now = { out: out };
    function sched() { while (next < AC.currentTime + 1.2) { tr.bar(next, b, tr.ch[bar % tr.ch.length], out); next += b * 4; bar++; }
      if (rr() && Date.now() - ownT0 > OWN_MS && bar % 8 === 0) MUS.next(); }
    sched(); timer = setInterval(sched, 250);
  }
  function ownStop() { clearInterval(timer); timer = null; if (now && now.out) { var o = now.out; o.gain.setTargetAtTime(0, AC.currentTime, .3); setTimeout(function () { o.disconnect(); }, 1500); } }

  /* ---------- YouTube ---------- */
  var box = null, fr = null, ytId = null;
  function ytSend(func, args) { try { fr.contentWindow.postMessage(JSON.stringify({ event: 'command', func: func, args: args || [] }), '*'); } catch (e) { } }
  function ytPlay(id) {
    if (!box) { box = document.createElement('div'); box.style.cssText = 'position:fixed;left:-400px;top:0;width:320px;height:180px;opacity:0;pointer-events:none'; box.setAttribute('aria-hidden', 'true'); document.body.appendChild(box); }
    if (ytId === id && fr) { ytSend('setVolume', [YTV]); ytSend('playVideo'); return; }
    ytId = id; box.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&enablejsapi=1&controls=0' + (rr() ? '' : '&loop=1&playlist=' + id) + '" allow="autoplay; encrypted-media" referrerpolicy="strict-origin-when-cross-origin" width="320" height="180" tabindex="-1"></iframe>';
    fr = box.firstChild;
    fr.addEventListener('load', function () { [0, 300, 800, 1500, 2500, 4000, 6000].forEach(function (ms) { setTimeout(function () { ytSend('setVolume', [YTV]); if (ms === 300) try { fr.contentWindow.postMessage(JSON.stringify({ event: 'listening' }), '*'); } catch (e) { } }, ms); }); });
  }
  addEventListener('message', function (e) {
    if (!fr || e.source !== fr.contentWindow) return; var d; try { d = JSON.parse(e.data); } catch (x) { return; }
    if (d && d.info && d.info.playerState === 0 && rr()) MUS.next();
  });
  function ytStop(hard) { if (!fr) return; if (hard) { box.innerHTML = ''; fr = null; ytId = null; } else ytSend('pauseVideo'); }

  /* ---------- общее ---------- */
  var playing = null; /* номер трека, который сейчас играет (не 'old') */
  function stopAll(hard) { ownStop(); ytStop(hard); playing = null; }
  function label() { var t = cur(); return '♫ ' + (t[0] === 'old' ? 'по месту' : t[2]); }
  function upd() { var b = document.querySelector('[data-mus]'); if (b) b.textContent = label(); }

  window.MUS = {
    list: L,
    own: function () { return cur()[0] !== 'old'; },               /* true — играет наш плеер, а не старая музыка */
    label: label,
    play: function (force) {
      var i = idx(), t = L[i]; if (t[0] === 'old') { stopAll(true); return; }
      if (playing === i && !force) { if (t[0] === 'yt') ytSend('playVideo'); return; }
      stopAll(t[0] !== 'yt'); playing = i;
      if (t[0] === 'own') { ytStop(true); ownPlay(t[1]); } else ytPlay(t[1]);
    },
    pause: function () { if (playing == null) return; var t = L[playing]; if (t[0] === 'yt') { ytStop(false); playing = null; } else stopAll(false); },
    set: function (i) {
      S().mt = i; if (window.C) C.save(); upd();
      var m = S().snd; if (m === 0 || m === 2) { S().snd = 1; if (window.C) C.save(); var sb = document.querySelector('[data-snd]'); if (sb && window.MOOD) sb.textContent = MOOD.label(); }
      if (window.MOOD) MOOD.restart();
    },
    next: function (d) { var n = L.length - 1, i = idx(); if (L[i][0] === 'old') i = d < 0 ? 0 : n - 1; MUS.set(((i + (d || 1)) % n + n) % n); },
    menu: function () {
      var B = window.G && G.x && G.x.board; if (!B) return;
      var row = function (t, i) { return '<button data-o="' + i + '" class="mus1' + (i === idx() ? ' on' : '') + '"><b>' + (i < 9 ? '<kbd>' + (i + 1) + '</kbd> ' : '') + U.esc(t[2]) + (t[0] === 'own' ? ' <i>наша</i>' : '') + '</b><span>' + U.esc(t[3]) + '</span></button>'; };
      var d = B('Музыка', '<div class="musl">' + L.map(row).join('') + '</div><div class="musc"><button class="btn" data-mp>◀ Пред.</button><button class="btn" data-mn>След. ▶</button><button class="btn" data-mr>' + (rr() ? '🔁 Все по кругу' : '🔂 Один трек') + '</button></div><p class="musn">Треки с YouTube играют тише обычного (25%) и нужен интернет. Авторы указаны под названием.</p>');
      d.classList.add('musd');
      var re = function () { [].forEach.call(d.querySelectorAll('[data-o]'), function (b) { b.classList.toggle('on', +b.getAttribute('data-o') === idx()); }); };
      U.on('[data-o]', function (b) { MUS.set(+b.getAttribute('data-o')); re(); }, d);
      d.querySelector('[data-mp]').onclick = function () { MUS.next(-1); re(); };
      d.querySelector('[data-mn]').onclick = function () { MUS.next(1); re(); };
      d.querySelector('[data-mr]').onclick = function () { S().mr = rr() ? 0 : 1; C.save(); this.textContent = rr() ? '🔁 Все по кругу' : '🔂 Один трек'; if (cur()[0] === 'yt') MUS.play(true); };
    },
    stop: stopAll
  };
})();
