/* Мой герой: выбор персонажа и его настройка + короткое обучение для новичка (один раз).
   Люди — game/people.js (GandalfHardcore, Юки, Simple Girl, Pixel Boy, Boy character), нарисованный студент — game/art.js. */
(function () {
  var G = window.G, A = window.DA, st = C.st, esc = U.esc, PE = window.PEOPLE;
  /* старые сохранения с монстрами из 0x72 ещё рисуются, но в выборе их больше нет */
  var OLD = { knight_m: 28, knight_f: 28, elf_m: 28, elf_f: 28, wizzard_m: 28, wizzard_f: 28, lizard_m: 28, lizard_f: 28, dwarf_m: 28, dwarf_f: 28, pumpkin_dude: 23, doc: 23, orc_shaman: 23, masked_orc: 23, angel: 16, skelet: 16, goblin: 16, ogre: 36 };
  var HAIR = [['spiky', 'Ёжик'], ['short', 'Короткие'], ['long', 'Длинные'], ['bun', 'Пучок'], ['curly', 'Кудри'], ['hood', 'Капюшон']];
  var ITEM = [['sword', 'Меч'], ['book', 'Книга'], ['staff', 'Посох'], ['pen', 'Ручка'], ['none', 'Ничего']];
  var COL = { hair: ['#1f1d2b', '#5a3a22', '#c9a25a', '#b8452f', '#e8e2d0', '#7b4fc9', '#2f6fb3'], skin: ['#ffd9c0', '#f2c4a0', '#e8b48c', '#c98d66', '#8d5a3b', '#5e3a26'], coat: ['#13807a', '#2f5fb3', '#6a3fb0', '#b23a40', '#c9972a', '#3f7a3a', '#2b2a38', '#d0d0d8'], shirt: ['#b23a40', '#e8e2d0', '#2f5fb3', '#e0a92e', '#3a3a46', '#ed93b1'], pants: ['#2b2a38', '#2f4f7a', '#5a4632', '#6b6b78', '#7a2f2f'] };
  var CN = { hair: 'Волосы', skin: 'Кожа', coat: 'Плащ', shirt: 'Рубашка', pants: 'Штаны' };
  var H = 60; /* рост героя в игре */
  /* готовые образы: x — готовый персонаж, pp — собран из слоёв (имена файлов), drawn — нарисованный студент */
  var PRE = [
    ['Альтушка', 'f', { x: 'sgirl' }], ['Альтушка с телефоном', 'f', { x: 'sphone' }], ['Юки', 'f', { x: 'yuki' }],
    ['Альт-девушка', 'f', { pp: { hair: 'female-hair20', hairT: '#ff6fb5', top: 'purple-bodice-long', cloth: '#2b2b36', bottom: 'short-skirt', legs: 'black-thigh', skin: 0 } }],
    ['Готичка', 'f', { pp: { hair: 'female-hair15', hairT: '#2b2b36', dress: 'long-dress-purple', cloth: '#2b2b36', legs: 'black-thigh', hat: 'witch-hat', skin: 0 } }],
    ['Отличница', 'f', { pp: { hair: 'female-hair2', dress: 'f-blue-dress', legs: 'f-boots', skin: 1 } }],
    ['Принцесса', 'f', { pp: { hair: 'female-hair4', dress: 'queen-dress', skin: 0, hat: 'headdress' } }],
    ['Зайка', 'f', { pp: { hair: 'female-hair13', dress: 'long-dress-red', hat: 'bunny-ears1', skin: 2 } }],
    ['Парень в куртке', 'm', { x: 'pboy' }], ['Парень в плаще', 'm', { x: 'cboy' }],
    ['Пикми-мальчик', 'm', { pp: { hair: 'male-hair3', top: 'blue-shirt-v2', bottom: 'blue-pants', legs: 'shoes', skin: 0 } }],
    ['Пикми в кепке', 'm', { pp: { hair: 'male-hair8', top: 'm-shirt-v2', bottom: 'm-pants', legs: 'shoes', hat: 'male-purple-cap', skin: 1 } }],
    ['Рыцарь', 'm', { pp: { hair: 'male-hair1', top: 'chainmail', bottom: 'm-pants', legs: 'm-boots', hat: 'guard-helmet', skin: 2 } }],
    ['Викинг', 'm', { pp: { hair: 'male-hair12', top: 'chainmail', bottom: 'split-hose', legs: 'm-boots', hat: 'viking-helmet-with-horns', skin: 3 } }],
    ['Фермер', 'm', { pp: { hair: 'male-hair5', top: 'green-shirt-v2', bottom: 'orange-pants', legs: 'm-boots', hat: 'farming-hat-m', skin: 4 } }],
    ['Студент', 'm', { drawn: 1 }],
    ['Экзаменатор', 'm', { tu: 'reaper' }], ['Экзаменаторша', 'f', { tu: 'ewiz' }], ['Огненный демон', 'm', { tu: 'fdemon' }], ['Синий демон', 'm', { tu: 'bdemon' }]
  ];
  function idx(sex, k, name) { if (name == null) return -1; if (typeof name === 'number') return name; var a = PE.opt[sex][k] || []; for (var i = 0; i < a.length; i++) if (a[i].indexOf(name) >= 0) return i; return 0; }
  function prePP(z) { var p = z[2].pp, s = z[1], o = { sex: s, skin: p.skin || 0, hair: idx(s, 'hair', p.hair), hairT: p.hairT || null, legs: idx(s, 'legs', p.legs), hat: idx(s, 'hat', p.hat), cloth: p.cloth || null, cloth2: null };
    if (p.dress) { o.dress = idx(s, 'dress', p.dress); o.top = 0; o.bottom = 0; } else { o.dress = -1; o.top = idx(s, 'top', p.top); o.bottom = idx(s, 'bottom', p.bottom); } return o; }
  /* вкладки гардероба */
  var DARK = { reaper: 1, ewiz: 1, fdemon: 1, bdemon: 1, witch: 1 }, STUD = { school: 1, teacher: 1 }, added = 0;
  /* в гардероб — все репетиторы, которых ещё нет */
  function addAll() { if (added || !window.TUTOR_LIST) return; added = 1; var have = {}, X = { cboyT: 1, pboyT: 1 }; PRE.forEach(function (z) { if (z[2].tu) have[z[2].tu] = 1; }); TUTOR_LIST.forEach(function (z) { if (!have[z[0]] && !X[z[0]]) PRE.push([z[1], z[2], { tu: z[0] }]); }); }
  function catOf(z) { var o = z[2]; return o.tu ? (DARK[o.tu] ? 'dark' : STUD[o.tu] ? 'stud' : 'fan') : (o.x || o.drawn || /Альт|Отличница|Пикми/.test(z[0])) ? 'stud' : 'fan'; }
  function fromPre(z) { var o = z[2]; return o.tu ? { t: 'tu:' + o.tu } : o.x ? { t: 'x:' + o.x } : o.pp ? { t: 'pp', pp: prePP(z) } : { t: null }; }
  function def() { return { t: null, h: 0, hair: 'spiky', item: 'sword', col: { hair: '#1f1d2b', skin: '#f2c4a0', coat: '#13807a', shirt: '#b23a40', pants: '#2b2a38' }, name: '' }; }
  /* лист собранного героя: собирается один раз при смене образа */
  var sheets = {};
  function sheetOf(pp) { var k = JSON.stringify(pp); if (!sheets[k]) { sheets[k] = { c: null }; PE.ready.then(function () { return PE.compose(pp); }).then(function (c) { sheets[k].c = c; }); } return sheets[k].c; }
  G.meApply = function () { var m = st.me; if (m && !m.t) A.setLook(m); if (m && m.t === 'pp') sheetOf(m.pp); };
  function drawOld(c, m, t, mv, foot) { var h = OLD[m.t] || 28, w = m.t === 'ogre' ? 32 : 16, s = Math.min(3.2, 66 / h), f = Math.floor(t / (mv ? 95 : 170)) % 4; if (m.h) c.filter = 'hue-rotate(' + m.h + 'deg)'; A.tile(c, m.t + (mv ? '_run_anim_f' : '_idle_anim_f') + f, -w / 2 * s, foot - h * s + s, s, false); c.filter = 'none'; }
  /* нарисовать героя: контекст уже сдвинут к герою и отражён по направлению; false — рисует нарисованного студента */
  function drawAny(c, m, t, mv, foot, h) {
    if (!m || !m.t) return false;
    if (m.t === 'pp') { PE.drawPP(c, sheetOf(m.pp), t, mv, foot, h); return true; }
    if (m.t.indexOf('x:') === 0) return PE.drawX(c, m.t.slice(2), t, mv, foot, h);
    if (m.t.indexOf('tu:') === 0 && window.drawTutorAny) { drawTutorAny(c, m.t.slice(3), t, 0, foot, h / 31, false, { walk: !!mv }); return true; }
    drawOld(c, m, t, mv, foot); return true;
  }
  G.drawMe = function (c, t, mv, foot) { return drawAny(c, st.me, t, mv, foot, H); };
  function paint(cv, m, t, mv, h) { var c = cv.getContext('2d'); c.imageSmoothingEnabled = false; c.clearRect(0, 0, cv.width, cv.height); c.save(); c.translate(cv.width / 2, 0); if (!drawAny(c, m, t, mv, cv.height - 4, h)) A.drawHero(c, mv ? 'walk' : 'idle', mv ? t / 100 : t / 600, 0, cv.height - 4, h / 40); c.restore(); }

  /* выбор и настройка героя; first — первый вход */
  G.me = function (first) {
    PE.ready.then(function () { open(first); });
  };
  function open(first) {
    addAll(); var m = st.me ? JSON.parse(JSON.stringify(st.me)) : null, raf = 0, sel = -1;
    if (!m || (m.t && OLD[m.t])) m = Object.assign(def(), fromPre(PRE[0]), { name: m ? m.name : '' });
    var TABS = [['stud', 'Студенты'], ['fan', 'Фэнтези'], ['dark', 'Тёмные']], tab0 = 'stud'; PRE.forEach(function (z) { var a = fromPre(z); if (a.t === m.t && (a.t !== 'pp' || JSON.stringify(a.pp) === JSON.stringify(m.pp))) tab0 = catOf(z); });
    var html = '<div class="me"><div class="mev"><canvas width="150" height="190" aria-label="Твой герой"></canvas><p class="mut sm">' + (first ? 'Это ты в игре. Поменять можно в Гардеробе в холле.' : 'Меняется сразу.') + '</p></div><div class="mes">'
      + '<div class="metbs">' + TABS.map(function (tb, j) { return '<button class="metb' + (tb[0] === tab0 ? ' on' : '') + '" onclick="var r=this.closest(\'.mes\');r.querySelectorAll(\'.metab\').forEach(function(x){x.hidden=x.getAttribute(\'data-tab\')!==\'' + tb[0] + '\'});r.querySelectorAll(\'.metb\').forEach(function(x){x.classList.remove(\'on\')});this.classList.add(\'on\')">' + tb[1] + '</button>'; }).join('') + '</div>'
      + TABS.map(function (tb) { var f = PRE.map(function (z, i) { return z[1] === 'f' && catOf(z) === tb[0] ? card(z, i) : ''; }).join(''), mm = PRE.map(function (z, i) { return z[1] === 'm' && catOf(z) === tb[0] ? card(z, i) : ''; }).join(''); return '<div class="metab" data-tab="' + tb[0] + '"' + (tb[0] === tab0 ? '' : ' hidden') + '>' + (f ? '<p><b>Девушки</b></p><div class="mec">' + f + '</div>' : '') + (mm ? '<p><b>Парни</b></p><div class="mec">' + mm + '</div>' : '') + '</div>'; }).join('')
      + '<div class="meo"></div><p><b>Имя</b> <span class="mut sm">(репетиторы будут так здороваться)</span></p><input class="men" maxlength="16" placeholder="без имени"></div></div>'
      + '<div class="mbt"><button class="btn" data-rnd>Случайно</button><button class="btn p" data-ok>Готово</button></div>';
    function card(z, i) { return '<button data-pre="' + i + '" aria-label="' + esc(z[0]) + '"><canvas width="56" height="72"></canvas><span>' + esc(z[0]) + '</span></button>'; }
    var d = U.dlg(first ? 'Выбери своего героя' : 'Гардероб', html); d.classList.add('wood', 'wide');
    var pv = d.querySelector('.mev canvas'), opts = d.querySelector('.meo');
    var apply = function () { if (!m.t) A.setLook(m); st.me = JSON.parse(JSON.stringify(m)); C.save(); };
    var step = function (k, label, n, cur, none) { return '<div class="stp"><span>' + label + '</span><button class="ib" data-st="' + k + '" data-d="-1" aria-label="' + label + ': назад">◀</button><b>' + (cur < 0 ? 'нет' : (cur + 1) + ' из ' + n) + '</b><button class="ib" data-st="' + k + '" data-d="1" aria-label="' + label + ': дальше">▶</button></div>'; };
    var sw = function (k, cur) { return '<div class="pcs">' + PE.TINT.map(function (v, i) { return '<button class="sw' + ((cur || null) === v ? ' on' : '') + '" data-tk="' + k + '" data-tv="' + (v || '') + '" title="' + PE.TN[i] + '" aria-label="' + PE.TN[i] + '" style="background:' + (v || 'conic-gradient(#c9a25a,#5a3a22,#1f1d2b,#c9a25a)') + '"></button>'; }).join('') + '</div>'; };
    var fill = function () {
      d.querySelectorAll('[data-pre]').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-pre') === sel); });
      if (m.t === 'pp') {
        var p = m.pp, o = PE.opt[p.sex], f = p.sex === 'f';
        opts.innerHTML = '<p><b>Настроить</b></p><div class="pcs"><button class="chip' + (f ? ' on' : '') + '" data-sex="f">Девушка</button><button class="chip' + (!f ? ' on' : '') + '" data-sex="m">Парень</button>' + (f ? '<button class="chip' + (p.dress >= 0 ? ' on' : '') + '" data-dr="1">Платье</button><button class="chip' + (p.dress < 0 ? ' on' : '') + '" data-dr="0">Верх и юбка</button>' : '') + '</div>'
          + step('skin', 'Кожа', o.skin.length, p.skin) + step('hair', 'Причёска', o.hair.length, p.hair) + '<p class="sm">Цвет волос</p>' + sw('hairT', p.hairT)
          + (f && p.dress >= 0 ? step('dress', 'Платье', o.dress.length, p.dress) : step('top', f ? 'Верх' : 'Рубашка', o.top.length, p.top) + step('bottom', f ? 'Юбка' : 'Штаны', o.bottom.length, p.bottom))
          + '<p class="sm">Цвет одежды</p>' + sw('cloth', p.cloth) + step('legs', 'Обувь', o.legs.length, p.legs, 1) + step('hat', 'Шапка', o.hat.length, p.hat, 1);
      } else if (!m.t) opts.innerHTML = '<p><b>Настроить</b></p><p class="sm">Причёска</p><div class="pcs">' + HAIR.map(function (z) { return '<button class="chip' + (m.hair === z[0] ? ' on' : '') + '" data-hair="' + z[0] + '">' + z[1] + '</button>'; }).join('') + '</div>'
        + Object.keys(COL).map(function (k) { return '<p class="sm">' + CN[k] + '</p><div class="pcs">' + COL[k].map(function (v) { return '<button class="sw' + (m.col[k] === v ? ' on' : '') + '" data-c="' + k + '" data-v="' + v + '" style="background:' + v + '" aria-label="' + CN[k] + ' ' + v + '"></button>'; }).join('') + '</div>'; }).join('')
        + '<p class="sm">В руке</p><div class="pcs">' + ITEM.map(function (z) { return '<button class="chip' + (m.item === z[0] ? ' on' : '') + '" data-item="' + z[0] + '">' + z[1] + '</button>'; }).join('') + '</div>';
      else opts.innerHTML = '<p class="mut sm">Этого персонажа не настроить — он нарисован целиком. Настраиваются образы из одежды и причёсок (Альт-девушка, Готичка, Пикми-мальчик и др.).</p>';
    };
    var thumbs = function () { d.querySelectorAll('[data-pre]').forEach(function (b) { var z = PRE[+b.getAttribute('data-pre')], mm = z[2].drawn ? { t: null } : fromPre(z); paint(b.querySelector('canvas'), mm, 0, false, 52); }); };
    PRE.forEach(function (z, i) { var a = fromPre(z); if (a.t === m.t && (a.t !== 'pp' || JSON.stringify(a.pp) === JSON.stringify(m.pp))) sel = i; });
    d.querySelector('.men').value = m.name || '';
    d.querySelector('.men').oninput = function () { m.name = this.value.trim().slice(0, 16); apply(); };
    d.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !d.contains(b)) return; var p = m.pp;
      if (b.hasAttribute('data-pre')) { sel = +b.getAttribute('data-pre'); var z = PRE[sel]; Object.assign(m, z[2].drawn ? { t: null } : fromPre(z)); }
      else if (b.hasAttribute('data-st')) { var k = b.getAttribute('data-st'), n = (PE.opt[p.sex][k] || []).length, none = k === 'legs' || k === 'hat', v = p[k] + +b.getAttribute('data-d'); if (none) { if (v >= n) v = -1; if (v < -1) v = n - 1; } else v = (v + n) % n; p[k] = v; sel = -1; }
      else if (b.hasAttribute('data-tk')) { p[b.getAttribute('data-tk')] = b.getAttribute('data-tv') || null; if (b.getAttribute('data-tk') === 'cloth') p.cloth2 = null; sel = -1; }
      else if (b.hasAttribute('data-sex')) { var sx = b.getAttribute('data-sex'); if (sx !== p.sex) { m.pp = prePP(PRE.filter(function (z) { return z[1] === sx && z[2].pp; })[0]); } sel = -1; }
      else if (b.hasAttribute('data-dr')) { p.dress = b.getAttribute('data-dr') === '1' ? 0 : -1; sel = -1; }
      else if (b.hasAttribute('data-hair')) m.hair = b.getAttribute('data-hair');
      else if (b.hasAttribute('data-item')) m.item = b.getAttribute('data-item');
      else if (b.hasAttribute('data-c')) m.col[b.getAttribute('data-c')] = b.getAttribute('data-v');
      else if (b.hasAttribute('data-rnd')) { var r = function (n) { return Math.random() * n | 0; }; sel = r(PRE.length); var zz = PRE[sel]; Object.assign(m, zz[2].drawn ? { t: null } : fromPre(zz)); if (m.t === 'pp' && Math.random() < .6) { var q = m.pp, oo = PE.opt[q.sex]; q.hair = r(oo.hair.length); q.hairT = PE.TINT[r(PE.TINT.length)]; q.skin = r(oo.skin.length); q.hat = Math.random() < .5 ? -1 : r(oo.hat.length); sel = -1; } }
      else if (b.hasAttribute('data-ok')) { d.close(); return; }
      else return;
      apply(); fill();
    });
    d.addEventListener('close', function () { cancelAnimationFrame(raf); if (!st.me) { st.me = m; C.save(); } if (first && !st.tour) setTimeout(function () { G.tour(); }, 300); });
    var loop = function (t) { if (!d.open) return; var mv = Math.floor(t / 2400) % 2 === 1, c = pv.getContext('2d'); paint(pv, m, t, mv, 140); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(40, pv.height - 5, 70, 3); raf = requestAnimationFrame(loop); };
    apply(); fill(); thumbs(); setTimeout(thumbs, 400); setTimeout(thumbs, 1200); raf = requestAnimationFrame(loop);
  }

  /* обучение: один раз при первом входе; потом его можно открыть на Столе */
  var BK = function (c, t) { return '<span class="bkl"><i style="background:' + c + '"></i>' + t + '</span>'; };
  var TOUR = [
    ['Добро пожаловать!', '<p>Это игра-библиотека для подготовки к экзаменам. Каждый предмет — своя библиотека, каждый вопрос — книга на полке.</p><p>Сейчас коротко покажу, что тут что. Это один раз.</p>'],
    ['Как ходить', '<p><b>На компьютере:</b> стрелки или A / D, а клавиша E — взять, открыть, войти. Можно просто нажать мышкой на нужное место — герой дойдёт сам.</p><p><b>На телефоне:</b> кнопки ◀ ▶ внизу и «Взять / войти». Или нажми пальцем на место в комнате.</p><p><b>Клавиша S</b> (на компьютере) — в любом месте открыть StudyPlay: расписание и оценки. Esc — обратно. Сайт помнит, где ты был: при новом входе окажешься там же.</p>'],
    ['Холл', '<p>Двери ведут в библиотеки предметов. Над дверью видно, сколько выучено и сколько вопросов осталось на сегодня.</p><p><b>План</b> слева — норма на сегодня. <b>Стол</b> справа — твой герой, прогресс и настройки.</p>'],
    ['Репетитор', '<p>В каждой библиотеке у входа ждёт свой репетитор. Над ним облако <b>«▶ Начать»</b>: он побежит к полкам за книгами, а ты будешь отвечать.</p><p>Шестерёнка <b>⚙</b> рядом — какие темы и какие вопросы он даёт. Галочка <b>«Без повторов»</b> — каждый раз новые вопросы, чтобы пройти все.</p><p>В конце зала стойка <b>🤖 Итоги для ИИ</b>: собирает txt-файл с красными, жёлтыми и пыльными книгами — отправь его Claude или другому ИИ, и он поможет разобраться.</p>'],
    ['Что значит цвет книги', '<p>Книга на полке — это вопрос. По цвету видно, как ты его знаешь:</p><div class="bkls">' + BK('#4a4458', 'серая — ещё не открывал') + BK('#E24B4A', 'красная — тут была ошибка') + BK('#EF9F27', 'жёлтая — один раз ответил верно, закрепляем') + BK('#1D9E75', 'зелёная — выучено') + BK('linear-gradient(#d7d2c3 0 25%,#1D9E75 25%)', 'с пылью сверху — пора повторить') + BK('linear-gradient(#1D9E75 0 15%,#FAC775 15% 35%,#1D9E75 35%)', 'с золотой полоской — рядом стоит похожий вопрос, не перепутай') + '</div><p>Красная книга становится жёлтой после двух верных ответов в разное время, ещё два — и она зелёная. Шкаф, где всё выучено, светится золотом.</p>'],
    ['На уроке', '<p>Отвечай мышкой, пальцем или цифрами 1–5. <b>«Объясни»</b> можно нажать и до ответа — репетитор расскажет тему, а ты сразу выбирай вариант.</p><p>Шестерёнка у репетитора → <b>«Платонус»</b>: доска выглядит как настоящий экзамен (красная рамка, «Вопрос N из M»), а кнопка «Вид» меняет тему, размер и шрифт.</p><p><b>На телефоне:</b> листай вопросы свайпом по доске (влево — дальше, вправо — назад); при ответе телефон коротко вибрирует.</p>'],
    ['Шкаф ошибок', '<p>Красный шкаф у входа — все книги, где ты ошибся. Открой его, когда хочешь исправить ошибки подряд.</p><p>Нажми на любую книгу на полке — откроется именно этот вопрос.</p>'],
    ['Алтарь и диван', '<p><b>Алтарь</b> у входа — силлабус: темы, лекции, лабы и вопросы из УМКД.</p><p><b>Диван</b> — если лень думать: садишься, а репетитор сам рассказывает вопрос, ответ и почему.</p>'],
    ['Огонёк', '<p>У каждого предмета свой огонёк. За каждые 10% выученного он растёт: Искра → Светлячок → … → Звезда знаний.</p><p>Он летает по холлу и иногда заходит к себе в библиотеку. Нажми на него — увидишь стадию.</p>'],
    ['Всё!', '<p>Начни с двери предмета, у которого экзамен ближе всех — он подсвечен в плане. Удачи!</p><p>Занимаешься и на компьютере, и на телефоне? Стол в холле → <b>«Перенос прогресса»</b> → <b>«Автоперенос»</b>: один раз вставь ключ GitHub на каждом устройстве — и прогресс будет одинаковым сам. Там же можно поставить сайт значком на главный экран телефона.</p><p class="mut sm">Эту инструкцию можно открыть снова: Стол в холле → «Как тут всё устроено».</p>']
  ];
  G.tour = function () {
    var i = 0, d = U.dlg(TOUR[0][0], '<div class="tour"></div><div class="mbt"><button class="btn" data-skip>Пропустить</button><button class="btn p" data-nx>Дальше</button></div>'); d.classList.add('wood', 'tourd');
    var show = function () { var h = d.querySelector('.dh b'); if (h) h.textContent = TOUR[i][0]; d.querySelector('.tour').innerHTML = (h ? '' : '<h3>' + TOUR[i][0] + '</h3>') + TOUR[i][1] + '<p class="mut sm">' + (i + 1) + ' из ' + TOUR.length + '</p>'; d.querySelector('[data-nx]').textContent = i === TOUR.length - 1 ? 'Понятно' : 'Дальше'; };
    d.querySelector('[data-nx]').onclick = function () { if (i < TOUR.length - 1) { i++; show(); } else d.close(); };
    d.querySelector('[data-skip]').onclick = function () { d.close(); };
    d.addEventListener('close', function () { st.tour = 1; C.save(); });
    show();
  };
  /* ---------- перенос прогресса между устройствами: код или файл, ответы объединяются ---------- */
  /* v103: переносится ВСЁ — ответы, репетиторы, герой, настройки, книги, удача, монеты, лаборатории.
     Ответы объединяются (по каждому вопросу — самый свежий), счётчики — максимум,
     а выбор (репетиторы, герой, настройки) берётся с того устройства, откуда отправили. */
  var LSX = /^(study-lab-v1|arch-edits-v1|show-speed|spTip|dgAsm:|dgLab:|ewbs:|vclw:)/; /* остальные хранилища сайта: лаборатории, схемы, проекты */
  function num(a, b) { return Math.max(+a || 0, +b || 0); }
  function deepMax(a, b) { if (a == null) return b; if (b == null) return a; if (typeof a === 'number' || typeof b === 'number') return num(a, b); if (typeof a === 'string' && typeof b === 'string') return b > a ? b : a; if (typeof a === 'object' && typeof b === 'object' && !Array.isArray(a)) { var o = Object.assign({}, a); Object.keys(b).forEach(function (k) { o[k] = deepMax(a[k], b[k]); }); return o; } return b; }
  var MAXK = ['days', 'lits', 'litm', 'litSeen', 'exres', 'trips', 'arena', 'read', 'calD'], MIXK = ['exams', 'edits', 'hide', 'pairs', 'labs', 'notes', 'def', 'tut', 'tutor', 'rnd', 'luck', 'rec', 'own2'];
  G.merge = function (L, I) {
    var n = 0;
    Object.keys(I.c || {}).forEach(function (id) { var a = L.c[id], b = I.c[id]; if (!a) { L.c[id] = b; n++; } else if ((b.seen || 0) > (a.seen || 0)) { L.c[id] = b; n++; } });
    MAXK.forEach(function (k) { if (I[k]) L[k] = deepMax(L[k] || {}, I[k]); });
    MIXK.forEach(function (k) { if (I[k] && typeof I[k] === 'object') L[k] = Object.assign({}, L[k] || {}, I[k]); });
    if (I.own) { L.own = L.own || { q: [], lab: [] }; ['q', 'lab'].forEach(function (k) { var ids = {}; L.own[k] = L.own[k] || []; L.own[k].forEach(function (x) { ids[x.id] = 1; }); (I.own[k] || []).forEach(function (x) { if (!ids[x.id]) L.own[k].push(x); }); }); }
    L.lessons = num(L.lessons, I.lessons); L.coin = num(L.coin, I.coin); if (I.tour) L.tour = 1;
    if (I.me) L.me = I.me; if (I.set) L.set = Object.assign({}, L.set || {}, I.set); if (I.sec) L.sec = I.sec; if (I.plan) L.plan = I.plan;
    if (I.room && I.room.cur) { L.room = L.room || { cur: I.room.cur, s: {} }; L.room.cur = I.room.cur; }
    if (I.bk) { var lb = L.bk || {}; L.bk = Object.assign({}, lb, I.bk, { pos: Object.assign({}, lb.pos || {}, I.bk.pos || {}), read: deepMax(lb.read || {}, I.bk.read || {}) }); }
    var DONE = { v: 1, c: 1, own: 1, lessons: 1, coin: 1, tour: 1, me: 1, set: 1, sec: 1, plan: 1, room: 1, bk: 1, _ls: 1 };
    Object.keys(I).forEach(function (k) { if (!DONE[k] && MAXK.indexOf(k) < 0 && MIXK.indexOf(k) < 0) L[k] = I[k]; });
    if (I._ls) Object.keys(I._ls).forEach(function (k) { if (LSX.test(k)) try { localStorage.setItem(k, I._ls[k]); } catch (e) {} });
    return n;
  };
  /* что лежит в посылке — показываем списком, чтобы было видно: всё на месте */
  G.syncList = function (o) {
    var cnt = function (x) { return x ? Object.keys(x).length : 0; }, c = o.c || {}, ids = Object.keys(c), gr = 0, rd = 0, yl = 0;
    ids.forEach(function (id) { var z = c[id]; if (z.err) rd++; else if (z.b < 2) yl++; else gr++; });
    var ls = o._ls || {}, lab = Object.keys(ls).filter(function (k) { return k !== 'spTip' && k !== 'show-speed'; }).length;
    var tu = {}; Object.keys(o.tut || {}).forEach(function (s) { tu[s] = 1; }); Object.keys(o.tutor || {}).forEach(function (s) { tu[s] = 1; });
    var row = function (ok, t) { return '<li class="' + (ok ? 'ok' : 'no') + '">' + (ok ? '✓' : '—') + ' ' + t + '</li>'; };
    return '<ul class="sylist">' + row(ids.length, 'Книги (ответы): <b>' + ids.length + '</b> — зелёных ' + gr + ', жёлтых ' + yl + ', красных ' + rd)
      + row(cnt(tu), 'Репетиторы и их полки: ' + (cnt(tu) ? Object.keys(tu).map(function (s) { return C.name[s] || s; }).join(', ') : 'не выбраны'))
      + row(o.me, 'Мой герой' + (o.me && o.me.name ? ': ' + U.esc(o.me.name) : ''))
      + row(cnt(o.days), 'Дни занятий и серия: ' + cnt(o.days))
      + row(cnt(o.exams), 'Даты экзаменов: ' + cnt(o.exams))
      + row(o.bk || o.read || cnt(o.litSeen), 'Книги-лекции: где остановился и что прочитано')
      + row(cnt(o.luck) || cnt(o.trips) || cnt(o.arena), 'Удача репетитора, обходы, арена')
      + row(o.coin || o.lessons, 'Монеты: ' + (o.coin || 0) + ', уроков: ' + (o.lessons || 0))
      + row((o.own && ((o.own.q || []).length + (o.own.lab || []).length)) || cnt(o.edits) || cnt(o.notes), 'Свои вопросы, правки и заметки')
      + row(lab, 'Лаборатории и проекты: ' + lab)
      + row(o.set, 'Настройки (тема, двери, размер теста)') + '</ul>';
  };
  /* старый вариант: прямо в объект + записи лабораторий из localStorage */
  function bundle() { var o = {}; Object.keys(st).forEach(function (k) { if (k === 'room') o.room = { cur: st.room.cur }; else o[k] = st[k]; }); o._ls = {}; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (LSX.test(k)) o._ls[k] = localStorage.getItem(k); } } catch (e) {} return o; }
  function b64(u8) { var s = '', i; for (i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function unb64(t) { t = t.replace(/-/g, '+').replace(/_/g, '/'); while (t.length % 4) t += '='; var s = atob(t), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
  function pipe(u8, T) { return new Response(new Blob([u8]).stream().pipeThrough(T)).arrayBuffer().then(function (b) { return new Uint8Array(b); }); }
  function pack() { var o = bundle(); var u = new TextEncoder().encode(JSON.stringify(o)); return window.CompressionStream ? pipe(u, new CompressionStream('gzip')).then(function (z) { return 'УЧ1' + b64(z); }) : Promise.resolve('УЧ0' + b64(u)); }
  function unpack(code) { code = String(code || '').replace(/\s+/g, ''); var m = code.match(/УЧ([01])([A-Za-z0-9_-]+)/); if (!m) return Promise.reject(new Error('Это не код прогресса.')); var u = unb64(m[2]); return (m[1] === '1' ? pipe(u, new DecompressionStream('gzip')) : Promise.resolve(u)).then(function (x) { return JSON.parse(new TextDecoder().decode(x)); }); }
  /* ---------- автоперенос через GitHub: секретный gist в аккаунте владельца. Ключ хранится ТОЛЬКО в этом браузере
     (localStorage, не в прогрессе и не в файлах сайта) и уходит только на api.github.com ---------- */
  var GK = 'ucheba-gh-token', GI = 'ucheba-gh-gist', GT = 'ucheba-gh-at', GD = 'Учёба: прогресс (автоперенос, не удалять)', GF = 'ucheba-progress.txt';
  function lsg(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function lss(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function gh(path, o) { o = o || {}; var h = { Authorization: 'Bearer ' + lsg(GK), Accept: 'application/vnd.github+json' }; if (o.body) h['Content-Type'] = 'application/json';
    return fetch('https://api.github.com' + path, { method: o.method || 'GET', headers: h, body: o.body ? JSON.stringify(o.body) : undefined, cache: 'no-store' }).then(function (r) {
      if (r.status === 401) throw new Error('Ключ не подходит или отозван. Создай новый.'); if (r.status === 404) { var e = new Error('404'); e.nf = 1; throw e; } if (!r.ok) throw new Error('GitHub ответил ' + r.status + '. Попробуй позже.'); return r.json(); }); }
  function gfind() { var id = lsg(GI);
    if (id) return gh('/gists/' + id).catch(function (e) { if (e.nf) { lss(GI, null); return gfind(); } throw e; });
    return gh('/gists?per_page=100').then(function (L) { var g = (L || []).filter(function (x) { return x.description === GD; })[0]; if (!g) return null; lss(GI, g.id); return gh('/gists/' + g.id); }); }
  function gread(g) { var f = g && g.files && g.files[GF]; if (!f) return Promise.resolve(''); return f.truncated ? fetch(f.raw_url, { cache: 'no-store' }).then(function (r) { return r.text(); }) : Promise.resolve(f.content || ''); }
  var gBusy = 0, gTimer = 0;
  /* синхронизация = забрать с GitHub → объединить (по каждому вопросу самый свежий) → отправить общий результат */
  G.cloudSync = function () {
    if (!lsg(GK)) return Promise.reject(new Error('Автоперенос не подключён.')); if (gBusy) return gBusy;
    var changed = false;
    gBusy = gfind().then(gread).then(function (code) { return code ? unpack(code) : null; }).then(function (inc) {
      if (inc) { var before = JSON.stringify(st); G.merge(st, inc); changed = JSON.stringify(st) !== before; if (changed) { gQuiet = 1; C.save(); gQuiet = 0; } }
      return pack();
    }).then(function (code) { var body = { description: GD, files: {} }, id = lsg(GI); body.files[GF] = { content: code };
      return id ? gh('/gists/' + id, { method: 'PATCH', body: body }) : gh('/gists', { method: 'POST', body: Object.assign(body, { public: false }) }).then(function (g) { lss(GI, g.id); return g; });
    }).then(function () { lss(GT, String(Date.now())); gBusy = 0; return changed; }, function (e) { gBusy = 0; throw e; });
    return gBusy;
  };
  /* сам: при открытии сайта, через 40 с после изменений и когда уходишь со вкладки */
  var gQuiet = 0, gDirty = 0, saveOrig = C.save;
  C.save = function () { var r = saveOrig.apply(this, arguments); if (!gQuiet && lsg(GK)) { gDirty = 1; clearTimeout(gTimer); gTimer = setTimeout(gAuto, 40000); } return r; };
  function gAuto() { if (!lsg(GK) || !navigator.onLine) return; gDirty = 0; G.cloudSync().catch(function () { gDirty = 1; }); }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden' && gDirty) { clearTimeout(gTimer); gAuto(); } });
  setTimeout(function () { if (!lsg(GK) || !navigator.onLine) return; G.cloudSync().then(function (ch) {
    if (!ch) return; var last = +lsg('ucheba-gh-rl') || 0; if (Date.now() - last < 60000) return; lss('ucheba-gh-rl', String(Date.now()));
    U.toast('Прогресс подтянут с другого устройства. Обновляю…'); setTimeout(function () { location.reload(); }, 1400);
  }).catch(function () {}); }, 1500);
  /* «Установить как приложение» (значок на главный экран) — кнопка появляется, если браузер это умеет */
  var instEv = null; addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); instEv = e; });
  function appUi(d) { var w = d.querySelector('.apw'); if (!w) return; var standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    w.innerHTML = '<h3>📲 Как приложение</h3>' + (standalone ? '<p class="ok">✓ Уже открыто как приложение.</p>' : instEv ? '<p>Значок «Учёба» на главном экране: открывается на весь экран, без адресной строки, и работает без интернета (то, что уже открывал).</p><div class="mbt"><button class="btn p" data-inst>Установить</button></div>' : '<p class="mut sm">Android (Chrome): меню ⋮ → «Добавить на главный экран» / «Установить приложение». iPhone (Safari): «Поделиться» → «На экран «Домой»». Открывается на весь экран и работает без интернета (то, что уже открывал).</p>');
    var b = w.querySelector('[data-inst]'); if (b) b.onclick = function () { instEv.prompt(); instEv.userChoice.then(function () { instEv = null; appUi(d); }); }; }
  function ghUi(d) {
    var w = d.querySelector('.ghw'); if (!w) return;
    var draw = function (msg) { var on = !!lsg(GK), at = +lsg(GT);
      w.innerHTML = '<h3>☁️ Автоперенос (ПК ⇄ телефон)</h3>' + (on
        ? '<p class="ok">✓ Подключено. Прогресс сам сохраняется и подтягивается: при открытии сайта, через минуту после ответов и когда закрываешь вкладку.' + (at ? ' Последний раз: <b>' + new Date(at).toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '</b>.' : '') + '</p><div class="mbt"><button class="btn" data-ghoff>Отключить на этом устройстве</button><button class="btn p" data-ghnow>Синхронизировать сейчас</button></div>'
        : '<p>Один раз на каждом устройстве (ПК и телефон) — и дальше прогресс одинаковый везде сам.</p><ol><li>Открой <a href="https://github.com/settings/tokens/new?scopes=gist&description=%D0%A3%D1%87%D1%91%D0%B1%D0%B0" target="_blank" rel="noopener">эту ссылку</a> (войди в GitHub).</li><li><b>Expiration</b> — «No expiration» (или до лета). Галочка уже стоит только на <b>gist</b>. Внизу <b>Generate token</b> → скопируй ключ <code>ghp_…</code>.</li><li>Вставь сюда и нажми «Подключить». На телефоне — то же самое (можно тем же ключом).</li></ol><input class="syc" type="password" placeholder="ghp_…" autocomplete="off" data-ghk><div class="mbt"><button class="btn p" data-ghon>Подключить</button></div><p class="mut sm">Ключ хранится только в этом браузере и отправляется только в GitHub. Прогресс лежит в твоём секретном gist «' + U.esc(GD) + '» — его видишь только ты (и тот, кому дашь ссылку).</p>') + (msg ? '<p class="' + (msg[0] === '✓' ? 'ok' : 'err') + '">' + U.esc(msg) + '</p>' : '');
      var b;
      if ((b = w.querySelector('[data-ghon]'))) b.onclick = function () { var k = (w.querySelector('[data-ghk]').value || '').trim(); if (!/^(ghp_|github_pat_)[A-Za-z0-9_]{20,}$/.test(k)) return draw('Это не похоже на ключ GitHub: он начинается с ghp_ или github_pat_.'); lss(GK, k); w.querySelector('[data-ghon]').disabled = true; w.querySelector('[data-ghon]').textContent = 'Подключаю…';
        G.cloudSync().then(function (ch) { draw('✓ Готово! ' + (ch ? 'Прогресс с другого устройства объединён — перезагружаю…' : 'Прогресс сохранён в GitHub.')); if (ch) setTimeout(function () { location.reload(); }, 1600); }, function (e) { lss(GK, null); draw(e.message); }); };
      if ((b = w.querySelector('[data-ghnow]'))) b.onclick = function () { this.disabled = true; this.textContent = 'Синхронизирую…'; G.cloudSync().then(function (ch) { draw('✓ Синхронизировано. ' + (ch ? 'Пришли изменения — перезагружаю…' : 'Всё и так одинаковое.')); if (ch) setTimeout(function () { location.reload(); }, 1600); }, function (e) { draw(e.message); }); };
      if ((b = w.querySelector('[data-ghoff]'))) b.onclick = function () { lss(GK, null); lss(GT, null); draw('✓ Отключено на этом устройстве. Прогресс в GitHub остался.'); };
    };
    draw();
  }
  G.sync = function () {
    var d = U.dlg('Перенос прогресса', '<div class="syn"><div class="ghw"></div><h3>📄 Вручную — файлом или кодом</h3><p>Переносится всё: ответы, выбранные репетиторы и их полки, твой герой, дни, экзамены, книги-лекции, монеты, лаборатории и настройки. Ответы не теряются: по каждому вопросу остаётся самый свежий.</p>'
      + '<ol><li>На одном устройстве нажми <b>«Отправить отсюда»</b> → <b>«Сохранить файл»</b> (на телефоне — «Поделиться»).</li><li>Перешли этот файл себе — например, в Telegram в «Избранное».</li><li>На другом устройстве скачай файл, открой Стол → «Перенос прогресса» → <b>«Принять сюда»</b> → «Выбрать файл».</li></ol>'
      + '<p class="mut sm">Чтобы прогресс был одинаковый везде, потом сделай то же самое в обратную сторону.</p>'
      + '<div class="mbt"><button class="btn" data-in>Принять сюда</button><button class="btn p" data-out>Отправить отсюда</button></div><div class="sya"></div></div>');
    d.querySelector('.syn').insertAdjacentHTML('beforeend', '<div class="apw"></div>'); d.classList.add('wood', 'tourd'); ghUi(d); appUi(d); var box = d.querySelector('.sya');
    d.querySelector('[data-out]').onclick = function () {
      box.innerHTML = '<p>Готовлю код…</p>';
      pack().then(function (code) {
        var kb = Math.ceil(code.length / 1024);
        box.innerHTML = '<div class="mbt"><button class="btn" data-cp>Скопировать код</button>' + (navigator.share ? '<button class="btn p" data-sh>Поделиться</button>' : '') + '<button class="btn' + (navigator.share ? '' : ' p') + '" data-fl>Сохранить файл</button></div><p><b>Что поедет:</b></p>' + G.syncList(bundle()) + '<p class="mut sm">Прогресс: ' + kb + ' КБ. Код можно и скопировать, но в Telegram длинный текст разрежется на части — лучше файлом.</p><textarea class="syc" readonly rows="3"></textarea>';
        var ta = box.querySelector('textarea'); ta.value = code;
        box.querySelector('[data-cp]').onclick = function () { (navigator.clipboard ? navigator.clipboard.writeText(code) : Promise.reject()).then(function () { U.toast('Код скопирован. Отправь его себе и вставь на другом устройстве.'); }, function () { ta.select(); document.execCommand('copy'); U.toast('Код скопирован.'); }); };
        box.querySelector('[data-fl]').onclick = function () { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([code], { type: 'text/plain' })); a.download = 'progress-ucheba-' + C.day() + '.txt'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000); };
        var sh = box.querySelector('[data-sh]'); if (sh) sh.onclick = function () { var f = new File([code], 'progress-ucheba-' + C.day() + '.txt', { type: 'text/plain' }); (navigator.canShare && navigator.canShare({ files: [f] }) ? navigator.share({ files: [f], title: 'Прогресс Учёбы' }) : navigator.share({ text: code })).catch(function () {}); };
      }, function () { box.innerHTML = '<p>Не получилось сделать код.</p>'; });
    };
    d.querySelector('[data-in]').onclick = function () {
      box.innerHTML = '<div class="mbt"><label class="btn p">Выбрать файл<input type="file" accept=".txt,text/plain" hidden></label></div><p class="mut sm">или вставь скопированный код:</p><textarea class="syc" rows="3" placeholder="УЧ1…"></textarea><div class="mbt"><button class="btn p" data-go>Объединить</button></div>';
      var ta = box.querySelector('textarea');
      box.querySelector('input[type=file]').onchange = function () { var f = this.files[0]; if (f) f.text().then(function (t) { ta.value = t; box.querySelector('[data-go]').click(); }); };
      box.querySelector('[data-go]').onclick = function () {
        unpack(ta.value).then(function (inc) { box.innerHTML = '<p><b>В коде есть:</b></p>' + G.syncList(inc) + '<p class="mut sm">Ответы объединятся (по каждому вопросу останется самый свежий), а репетиторы, герой и настройки возьмутся из этого кода.</p><div class="mbt"><button class="btn" data-no>Отмена</button><button class="btn p" data-ok>Перенести сюда</button></div>'; box.querySelector('[data-no]').onclick = function () { d.close(); }; box.querySelector('[data-ok]').onclick = function () { var was = Object.keys(st.c).length, n = G.merge(st, inc); C.save(); var add = Object.keys(st.c).length - was; d.close(); U.toast('Готово! Новых книг: ' + add + ', обновлено ответов: ' + (n - add) + '. Репетиторы, герой и настройки перенесены. Перезагружаю…'); setTimeout(function () { location.reload(); }, 1900); }; },
          function (e) { U.toast(e && e.message === 'Это не код прогресса.' ? 'Это не код прогресса. Скопируй его целиком.' : 'Код повреждён: скопируй его целиком ещё раз.'); });
      };
    };
  };
})();
