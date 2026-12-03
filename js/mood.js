/* Атмосфера: фоновая музыка (рисуется кодом — без файлов, почти не грузит), звуки событий,
   советы по учёбе, перерывы, поддержка после ошибок. Всё здесь, в одном месте.
   st.set.snd: 1/пусто — музыка и звуки, 2 — только звуки, 0 — тишина. */
(function () {
  var ac = null, out = null, dly = null, on = false, mood = 'lib', next = 'lib', tm = null, t0 = 0, step = 0;
  function set() { return (window.C && C.st && C.st.set) || {}; }
  function mode() { var v = set().snd; return v === 0 ? 0 : v === 2 ? 2 : 1; }
  function ctx() { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = 0; var lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; out.connect(lp); lp.connect(ac.destination);
      dly = ac.createDelay(); dly.delayTime.value = .48; var fb = ac.createGain(); fb.gain.value = .32; var wet = ac.createGain(); wet.gain.value = .35; dly.connect(fb); fb.connect(dly); dly.connect(wet); wet.connect(out); } return ac; }
  var hz = function (m) { return 440 * Math.pow(2, (m - 69) / 12); };
  /* настроения: аккорды (midi), темп, инструменты */
  var M = {
    lib: { bpm: 68, ch: [[57, 60, 64, 67], [53, 57, 60, 64], [48, 52, 55, 59], [55, 59, 62, 64]], sc: [69, 72, 74, 76, 79, 81, 84], p: .32 },
    hall: { bpm: 74, ch: [[48, 52, 55, 59], [57, 60, 64, 67], [53, 57, 60, 65], [55, 59, 62, 67]], sc: [72, 74, 76, 79, 81, 84, 86], p: .36 },
    exam: { bpm: 84, ch: [[50, 53, 57, 60], [46, 50, 53, 57], [43, 46, 50, 55], [45, 49, 52, 57]], sc: [62, 65, 67, 69, 72, 74], p: .22, tick: 1 },
    rest: { bpm: 56, ch: [[53, 57, 60, 64], [48, 52, 55, 59]], sc: [72, 76, 79, 81, 84], p: .2 }
  };
  function note(f, at, dur, g, type, wet, att) { var o = ac.createOscillator(), v = ac.createGain(); o.type = type || 'sine'; o.frequency.value = f; v.gain.setValueAtTime(0, at); v.gain.linearRampToValueAtTime(g, at + (att || .01)); v.gain.exponentialRampToValueAtTime(.0001, at + dur); o.connect(v); v.connect(out); if (wet) v.connect(dly); o.start(at); o.stop(at + dur + .05); }
  function tick() {
    if (!on) return; var now = ac.currentTime;
    while (t0 < now + .7) {
      var m = M[mood], e = 60 / m.bpm / 2, bar = Math.floor(step / 8), ci = Math.floor(bar / 2) % m.ch.length, ch = m.ch[ci], s8 = step % 16;
      if (s8 === 0) { if (next !== mood) { mood = next; m = M[mood]; step = 0; ci = 0; ch = m.ch[0]; }
        ch.forEach(function (n, i) { note(hz(n), t0, e * 16, .018, i % 2 ? 'triangle' : 'sine', 0, 1.4); }); note(hz(ch[0] - 12), t0, e * 7, .05, 'sine', 0, .05); }
      if (s8 === 8) note(hz(ch[0] - 12), t0, e * 7, .04, 'sine', 0, .05);
      if (s8 === 12 && Math.random() < .5) note(hz(ch[2] - 12), t0, e * 3, .03, 'sine', 0, .05);
      if (Math.random() < m.p * (step % 2 ? .6 : 1)) { var f = m.sc[Math.floor(Math.random() * m.sc.length)]; note(hz(f), t0, 1.6, .028, 'sine', 1); note(hz(f + 12), t0, .6, .006, 'sine', 1); }
      if (m.tick && step % 2 === 0) note(2400, t0, .03, .006, 'square');
      t0 += e; step++;
    }
  }
  function eve() { var h = new Date().getHours(); return h >= 22 || h < 6; }
  function eveTick() { var e = eve(); document.body.classList.toggle('eve', e); if (on && ac && out._e !== e) { out._e = e; try { out.gain.cancelScheduledValues(ac.currentTime); out.gain.setValueAtTime(out.gain.value, ac.currentTime); out.gain.linearRampToValueAtTime(e ? .3 : .55, ac.currentTime + 4); } catch (x) {} } }
  setInterval(eveTick, 60000); setTimeout(eveTick, 50);
  function start() { if (window.MUS && MUS.own()) { if (mode() === 1 && !document.hidden) MUS.play(); return; } if (on || mode() !== 1 || document.hidden) return; try { ctx(); if (ac.state === 'suspended') ac.resume(); on = true; t0 = ac.currentTime + .1; out.gain.cancelScheduledValues(ac.currentTime); out.gain.setValueAtTime(out.gain.value, ac.currentTime); out.gain.linearRampToValueAtTime(eve() ? .3 : .55, ac.currentTime + 3); tm = setInterval(tick, 200); } catch (e) { on = false; } }
  function stop() { if (window.MUS) MUS.pause(); if (!on) return; on = false; clearInterval(tm); try { out.gain.cancelScheduledValues(ac.currentTime); out.gain.setValueAtTime(out.gain.value, ac.currentTime); out.gain.linearRampToValueAtTime(0, ac.currentTime + .6); } catch (e) { } }
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
  ['pointerdown', 'keydown'].forEach(function (ev) { addEventListener(ev, function () { if (!on) start(); }, { passive: true }); });

  /* звуки событий (короткие, мягкие) */
  function blip(f, d, g, type, to, at) { if (mode() === 0) return; try { ctx(); if (ac.state === 'suspended') ac.resume(); var t = ac.currentTime + (at || 0), o = ac.createOscillator(), v = ac.createGain(); o.type = type || 'triangle'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(v); v.connect(ac.destination); o.start(t); o.stop(t + d + .02); } catch (e) { } }
  var sfx = {
    page: function () { blip(900, .06, .012, 'triangle', 500); blip(600, .08, .01, 'triangle', 380, .05); },
    combo: function (n) { [0, 4, 7, 12].forEach(function (k, i) { blip(hz(72 + k + (n >= 10 ? 5 : 0)), .5, .04, 'sine', 0, i * .07); }); },
    gong: function () { blip(110, 2.2, .07, 'sine', 104); blip(220, 1.4, .03, 'sine', 214); },
    win: function (p) { var a = p >= 80 ? [60, 64, 67, 72, 76, 79, 84] : p >= 50 ? [60, 64, 67, 72] : [57, 60, 64]; a.forEach(function (k, i) { blip(hz(k), .6, .045, 'triangle', 0, i * .11); }); },
    soft: function () { blip(hz(76), .9, .03, 'sine'); blip(hz(81), 1.1, .025, 'sine', 0, .18); },
    slash: function () { blip(1400, .12, .03, 'sawtooth', 300); blip(220, .1, .05, 'square', 90, .05); },
    hurt: function () { blip(180, .25, .06, 'sawtooth', 70); blip(90, .3, .05, 'square', 50, .04); },
    die: function () { blip(300, .5, .05, 'triangle', 60); blip(hz(67), .4, .03, 'sine', 0, .35); blip(hz(72), .6, .035, 'sine', 0, .5); },
    boss: function () { blip(80, 1.4, .08, 'sawtooth', 60); blip(hz(45), 1.2, .04, 'square', 0, .2); },
    coin: function () { blip(1320, .08, .03, 'square'); blip(1760, .16, .025, 'square', 0, .07); }
  };

  /* советы — на основе исследований памяти и внимания */
  var TIPS = [
    'Вспоминать полезнее, чем перечитывать. Сначала попробуй ответить сам — даже ошибка закрепит правильный ответ.',
    'Повторяй с перерывами: сегодня, через день, через неделю. Так знания остаются надолго.',
    'Перемешивай темы. Когда вопросы идут вперемешку, мозг учится различать похожее.',
    'Объясни ответ своими словами, как другу. Если получается просто — ты понял.',
    'Телефон в другой комнате — уже плюс к вниманию, даже если он молчит.',
    'Сон — часть учёбы. Ночью мозг переносит выученное в долгую память.',
    'Учиться по 25 минут и отдыхать по 5 — проще, чем сидеть два часа подряд.',
    'Ошибка, которую ты понял, запоминается лучше, чем ответ, который угадал.',
    'Выпей воды. Даже лёгкая жажда снижает внимание.',
    'Начни с маленького: «один обход с репетитором». Дальше обычно идёт само.',
    'Если тема не идёт — переключись на другую и вернись позже. Это не слабость, это метод.',
    'Перед сном пробегись по трудным вопросам — утром они вспомнятся легче.',
    'Похвали себя за сделанное, а не только за результат. Так легче вернуться завтра.',
    'Задай себе вопрос «почему?» к каждому ответу — так связи в памяти крепче.',
    'Рисуй схемы: картинка и слово вместе запоминаются лучше, чем одно слово.',
    'Учиться понемногу каждый день лучше, чем всё за ночь перед экзаменом.',
    'Пройдись или потянись между темами — движение будит мозг.',
    'Сравнивай похожие ответы: чем они отличаются? Именно на этом ловят в тестах.',
    'Сначала бегло посмотри тему, потом вопросы, потом снова тему. Три прохода лучше одного долгого.',
    'Скажи ответ вслух. Голос — ещё одна дорожка в память.',
    'Если устал — это сигнал к перерыву, а не к ругани на себя.',
    'Свет, тишина и порядок на столе экономят силы на учёбу.',
    'Пробный экзамен — лучшая тренировка: мозг привыкает отвечать под временем.',
    'Через 20 минут у экрана посмотри вдаль 20 секунд — глазам легче.',
    'Учи трудное, пока свежий. Лёгкое оставь на конец.',
    'Прогресс маленькими шагами — тоже прогресс. Огонёк растёт от каждого ответа.'
  ];
  var CHEER = ['Ошибки — это нормально. Мозг лучше всего запоминает то, что исправил.', 'Не страшно. Ошибка сейчас — это правильный ответ на экзамене.', 'Сложный кусок. Сделай вдох — и дальше.', 'Ты не обязан знать всё сразу. Ты учишься — так и должно быть.'];
  var PRAISE = { 5: 'Пять подряд! Ты в потоке.', 10: 'Десять подряд — отличная серия!', 20: 'Двадцать подряд! Это уже уровень экзамена.' };

  /* карточка внизу — не мешает, сама исчезает */
  function card(html, ms, btns) { var o = document.getElementById('mood'); if (!o) { o = document.createElement('div'); o.id = 'mood'; document.body.appendChild(o); } o.innerHTML = '<div class="mdx">' + html + '</div>' + (btns ? '<div class="mdb">' + btns.map(function (b, i) { return '<button data-mb="' + i + '"' + (i ? '' : ' class="on"') + '>' + b[0] + '</button>'; }).join('') + '</div>' : '') + '<button class="mdc" aria-label="Закрыть">×</button>'; o.hidden = false; o.className = 'in';
    var close = function () { o.className = ''; clearTimeout(card.t); card.t = setTimeout(function () { o.hidden = true; }, 300); };
    o.querySelector('.mdc').onclick = close; (btns || []).forEach(function (b, i) { o.querySelector('[data-mb="' + i + '"]').onclick = function () { close(); b[1](); }; }); clearTimeout(card.h); if (ms) card.h = setTimeout(close, ms); return o; }
  var lastTip = 0, bad = 0, act = 0, lastAct = Date.now(), studied = 0;
  function tip(force) { var now = Date.now(); if (!force && now - lastTip < 12 * 60e3) return; lastTip = now; var k = (+localStorage.getItem('spTip') || 0); try { localStorage.setItem('spTip', k + 1); } catch (e) { } card('💡 ' + TIPS[k % TIPS.length], 11000); }
  function greet() { var h = new Date().getHours(); if (h >= 0 && h < 5) card('🌙 Уже глубокая ночь. Пару вопросов — и спать: сон закрепит выученное лучше, чем ещё час.', 12000); else tip(true); }

  /* перерывы: считаем активные минуты (было действие в последние 2 минуты) */
  setInterval(function () { if (document.hidden || Date.now() - lastAct > 120e3) return; studied += 15; if (studied >= 25 * 60 && !document.querySelector('dialog[open]')) { studied = 0; offerBreak(); } }, 15000);
  ['pointerdown', 'keydown'].forEach(function (ev) { addEventListener(ev, function () { lastAct = Date.now(); }, { passive: true }); });
  function offerBreak() { sfx.soft(); card('<b>25 минут учёбы — ты молодец.</b><br>Короткий перерыв помогает мозгу уложить выученное. Встань, попей воды, посмотри в окно.' + (C.st.goal ? '<br><i>Помни, зачем: ' + U.esc(C.st.goal) + '</i>' : ''), 0, [['Подышать 1 мин', breathe], ['Перерыв 5 мин', function () { rest(5); }], ['Ещё 10 минут', function () { studied = 15 * 60; }]]); }
  function overlay(html) { var o = document.createElement('div'); o.className = 'mrest'; o.innerHTML = html; document.body.appendChild(o); return o; }
  function breathe() { var was = next; next = 'rest'; var o = overlay('<div class="mbr"><i></i></div><p class="mtx">Вдох</p><p class="msm">Дыши за кругом: вдох 4 — пауза 4 — выдох 4 — пауза 4</p><button>Готово</button>'), ph = ['Вдох', 'Пауза', 'Выдох', 'Пауза'], k = 0, txt = o.querySelector('.mtx'), h = setInterval(function () { k++; txt.textContent = ph[k % 4]; if (k >= 16) end(); }, 4000);
    function end() { clearInterval(h); o.remove(); next = was; card('Отлично. Голова свежее — продолжаем.', 4000); }
    o.querySelector('button').onclick = end; }
  function rest(min) { var was = next; next = 'rest'; var end = Date.now() + min * 60e3, o = overlay('<p class="mtx"></p><p class="msm">Отойди от экрана. Потянись, попей воды, посмотри вдаль. Я подожду.</p><button>Вернуться раньше</button>'), txt = o.querySelector('.mtx'), h = setInterval(upd, 1000);
    function upd() { var l = Math.max(0, end - Date.now()), m = Math.floor(l / 6e4), s = Math.floor(l / 1000) % 60; txt.textContent = m + ':' + (s < 10 ? '0' : '') + s; if (!l) fin(); }
    function fin() { clearInterval(h); o.remove(); next = was; sfx.soft(); card('С возвращением! Начнём с того, что помнишь — разогрев.', 5000); }
    upd(); o.querySelector('button').onclick = fin; }

  window.MOOD = {
    restart: function () { stop(); if (window.MUS && !MUS.own()) MUS.stop(true); start(); },
    scene: function (k) { next = M[k] ? k : 'lib'; if (k === 'exam') sfx.gong(); },
    start: start, stop: function () { stop(); }, mode: mode, sfx: sfx, tip: tip, greet: greet, card: card, breathe: breathe, rest: rest,
    toggle: function () { var v = mode(), n = v === 1 ? 2 : v === 2 ? 0 : 1; set().snd = n; C.save(); if (n === 1) start(); else stop(); return n; },
    label: function () { var v = mode(); return v === 1 ? '♫ музыка' : v === 2 ? '♪ звуки' : '♪ выкл'; },
    answer: function (ok, combo) { if (ok) { bad = 0; if (PRAISE[combo]) { sfx.combo(combo); card('🔥 ' + PRAISE[combo], 3500); } } else { bad++; if (bad === 3 || bad === 7) card('🤍 ' + (bad === 7 && C.st.goal ? 'Тяжело — это нормально. Помни, зачем: ' + U.esc(C.st.goal) : CHEER[Math.floor(Math.random() * CHEER.length)]), 7000); } }
  };
})();
