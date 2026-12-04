/* Звуки и фоновая музыка «Летающей библиотеки». Всё синтезируется в браузере (WebAudio), без файлов и чужой музыки. */
(function () {
  'use strict';
  var SND = window.SND = { m: .35, s: .7, dark: false };
  var AC = null, MUS, FX, DL, timer = null, nextT = 0, step = 0, on = false;

  function ensure() {
    if (!AC) {
      try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
      MUS = AC.createGain(); FX = AC.createGain(); MUS.gain.value = SND.m * .5; FX.gain.value = SND.s;
      // мягкое эхо для музыки
      DL = AC.createDelay(1); DL.delayTime.value = .375; var fb = AC.createGain(); fb.gain.value = .28; var wet = AC.createGain(); wet.gain.value = .35;
      MUS.connect(AC.destination); MUS.connect(DL); DL.connect(fb); fb.connect(DL); DL.connect(wet); wet.connect(AC.destination);
      FX.connect(AC.destination);
    }
    if (AC.state === 'suspended') AC.resume();
    return AC;
  }
  // телефоны разрешают звук только после касания
  ['pointerdown', 'touchend', 'keydown'].forEach(function (e) { addEventListener(e, function () { if (on || AC) ensure(); }, true); });

  SND.setVol = function (m, s) {
    SND.m = m; SND.s = s;
    if (AC) { MUS.gain.setTargetAtTime(m * .5, AC.currentTime, .1); FX.gain.setTargetAtTime(s, AC.currentTime, .05); }
  };

  /* ---------- кирпичики ---------- */
  function tone(f, type, t, dur, vol, dest, o) {
    o = o || {}; var os = AC.createOscillator(), g = AC.createGain(), node = os;
    os.type = type; os.frequency.setValueAtTime(f, t); if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    if (o.det) os.detune.value = o.det;
    if (o.lp) { var fl = AC.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = o.lp; os.connect(fl); node = fl; }
    var a = o.a || .005; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a);
    if (o.hold) g.gain.setValueAtTime(vol, t + dur - (o.r || .3)); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
    node.connect(g); g.connect(dest || FX); os.start(t); os.stop(t + dur + .05);
  }
  var NB = null;
  function noise(t, dur, vol, f, type, to) {
    if (!NB) { NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); var d = NB.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    var s = AC.createBufferSource(), fl = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = NB; s.loop = true;
    fl.type = type || 'bandpass'; fl.frequency.setValueAtTime(f, t); if (to) fl.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
    s.connect(fl); fl.connect(g); g.connect(FX); s.start(t); s.stop(t + dur + .05);
  }
  var N = function (n) { return 440 * Math.pow(2, (n - 69) / 12); };   // номер ноты → Гц

  /* ---------- звуки ---------- */
  var FXS = {
    click: function (t) { tone(900, 'square', t, .05, .05, null, { lp: 2500 }); },
    open: function (t) { tone(N(72), 'triangle', t, .15, .12); tone(N(79), 'triangle', t + .07, .2, .1); },
    ok: function (t) { [76, 79, 84].forEach(function (n, i) { tone(N(n), 'triangle', t + i * .08, .35, .14); }); tone(N(88), 'sine', t + .24, .5, .08); },
    bad: function (t) { tone(220, 'sawtooth', t, .35, .1, null, { to: 140, lp: 900 }); tone(207, 'sawtooth', t + .12, .4, .1, null, { to: 120, lp: 800 }); },
    task: function (t) { [72, 76, 79, 84, 88].forEach(function (n, i) { tone(N(n), 'square', t + i * .06, .18, .05, null, { lp: 3000 }); }); },
    knife: function (t) { noise(t, .35, .25, 3000, 'highpass', 9000); tone(2400, 'sine', t + .02, .4, .05, null, { to: 3600 }); },
    kill: function (t) { noise(t, .12, .5, 1200, 'bandpass', 300); tone(110, 'sine', t, .4, .5, null, { to: 40 }); tone(N(46), 'sawtooth', t + .1, 1.2, .08, null, { lp: 600, a: .05 }); tone(N(47), 'sawtooth', t + .1, 1.2, .08, null, { lp: 600, a: .05 }); },
    death: function (t) { tone(440, 'sawtooth', t, 1.2, .14, null, { to: 70, lp: 1400 }); noise(t, .5, .2, 800, 'lowpass', 100); },
    dark: function (t) { tone(600, 'sawtooth', t, .9, .16, null, { to: 45, lp: 1200 }); noise(t + .05, .4, .2, 200, 'lowpass'); },
    light: function (t) { tone(60, 'sawtooth', t, .6, .1, null, { to: 500, lp: 1500 }); [72, 79, 84].forEach(function (n, i) { tone(N(n), 'triangle', t + .4 + i * .07, .3, .1); }); },
    alarm: function (t) { tone(N(81), 'square', t, .18, .05, null, { lp: 1800 }); tone(N(77), 'square', t + .22, .18, .05, null, { lp: 1800 }); },
    learn: function (t) { tone(N(60), 'sawtooth', t, .5, .1, null, { lp: 1400 }); tone(N(66), 'sawtooth', t + .12, .6, .1, null, { lp: 1400 }); noise(t, .2, .1, 4000); },
    chat: function (t) { tone(N(84), 'sine', t, .1, .1); tone(N(91), 'sine', t + .06, .12, .08); },
    start: function (t) { [57, 60, 64, 69].forEach(function (n, i) { tone(N(n), 'sawtooth', t + i * .12, 1.4 - i * .1, .07, null, { lp: 1600, a: .02 }); }); tone(N(45), 'sine', t, 1.6, .2); },
    win: function (t) { [72, 76, 79, 84, 79, 84, 88].forEach(function (n, i) { tone(N(n), 'triangle', t + i * .11, .4, .12); }); },
    lose: function (t) { [69, 65, 62, 57].forEach(function (n, i) { tone(N(n), 'sawtooth', t + i * .25, .5, .08, null, { lp: 1000 }); }); },
    step: function (t) { noise(t, .06, .05, 500 + Math.random() * 300, 'bandpass'); },
    prog: function (t) { tone(N(91), 'sine', t, .15, .04); },
    lock: function (t) { tone(180, 'square', t, .08, .06, null, { lp: 900 }); tone(140, 'square', t + .09, .1, .06, null, { lp: 900 }); }
  };
  SND.fx = function (name) { if (!SND.s || !ensure()) return; try { FXS[name](AC.currentTime + .01); } catch (e) {} };

  /* ---------- своя фоновая музыка: тихий космо-эмбиент ---------- */
  // 4 такта по аккорду: Dm9 – B♭maj7 – Fmaj7 – Am7 (тёмные тона, библиотека в космосе)
  var CH = [[50, 57, 60, 64, 65], [46, 53, 57, 60, 62], [41, 53, 57, 60, 64], [45, 52, 55, 60, 64]];
  var BEAT = 60 / 76;
  function sched(t) {
    var bar = Math.floor(step / 8) % 4, e = step % 8, ch = CH[bar], dark = SND.dark;
    if (e === 0) {    // пэд на весь такт
      var L = BEAT * 4 + .6;
      ch.slice(1, 4).forEach(function (n) { [-7, 7].forEach(function (d) { tone(N(n), 'sawtooth', t, L, .035, MUS, { det: d, lp: dark ? 380 : 900, a: .9, hold: 1, r: .7 }); }); });
      tone(N(ch[0] - 12), 'sine', t, BEAT * 2.2, dark ? .1 : .16, MUS, { a: .05 });
    }
    if (e === 5 && !dark) tone(N(ch[0] - 12), 'sine', t, BEAT * 1.4, .1, MUS, { a: .05 });
    if (dark) {       // тревожный пульс в темноте
      tone(N(ch[0] - 12), 'triangle', t, BEAT * .4, .09, MUS, { lp: 500 });
      if (e % 4 === 2) tone(N(ch[0] + 13), 'sine', t, .12, .025, MUS);
    } else if (Math.random() < (e % 2 ? .35 : .6)) {   // искорки-арпеджио
      var n = ch[1 + Math.floor(Math.random() * 4)] + 12 + (Math.random() < .3 ? 12 : 0);
      tone(N(n), 'triangle', t, .9, .045, MUS, { a: .01 });
    }
    step++;
  }
  function tick() { if (!AC) return; while (nextT < AC.currentTime + .25) { sched(nextT); nextT += BEAT / 2; } }
  SND.music = function (want) {
    on = want; if (!want) { clearInterval(timer); timer = null; return; }
    if (timer || !ensure()) return; nextT = AC.currentTime + .1; timer = setInterval(tick, 60);
  };
})();
