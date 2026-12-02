/* Мой герой: выбор персонажа и его настройка + короткое обучение для новичка (один раз).
   Готовые персонажи — из набора 0x72 DungeonTileset II (CC0), свой герой рисуется кодом (game/art.js). */
(function () {
  var G = window.G, A = window.DA, st = C.st, esc = U.esc;
  /* [тайл, имя, высота кадра] */
  var TILES = [['knight_m', 'Рыцарь', 28], ['knight_f', 'Рыцарша', 28], ['elf_m', 'Эльф', 28], ['elf_f', 'Эльфийка', 28], ['wizzard_m', 'Маг', 28], ['wizzard_f', 'Волшебница', 28], ['lizard_m', 'Ящер', 28], ['lizard_f', 'Ящерица', 28], ['dwarf_m', 'Гном', 28], ['dwarf_f', 'Гномиха', 28], ['pumpkin_dude', 'Тыквоголовый', 23], ['doc', 'Чумной доктор', 23], ['orc_shaman', 'Орк-шаман', 23], ['masked_orc', 'Орк в маске', 23], ['angel', 'Ангелок', 16], ['skelet', 'Скелетик', 16], ['goblin', 'Гоблин', 16], ['ogre', 'Огр', 36]];
  var HAIR = [['spiky', 'Ёжик'], ['short', 'Короткие'], ['long', 'Длинные'], ['bun', 'Пучок'], ['curly', 'Кудри'], ['hood', 'Капюшон']];
  var ITEM = [['sword', 'Меч'], ['book', 'Книга'], ['staff', 'Посох'], ['pen', 'Ручка'], ['none', 'Ничего']];
  var COL = { hair: ['#1f1d2b', '#5a3a22', '#c9a25a', '#b8452f', '#e8e2d0', '#7b4fc9', '#2f6fb3'], skin: ['#ffd9c0', '#f2c4a0', '#e8b48c', '#c98d66', '#8d5a3b', '#5e3a26'], coat: ['#13807a', '#2f5fb3', '#6a3fb0', '#b23a40', '#c9972a', '#3f7a3a', '#2b2a38', '#d0d0d8'], shirt: ['#b23a40', '#e8e2d0', '#2f5fb3', '#e0a92e', '#3a3a46', '#ed93b1'], pants: ['#2b2a38', '#2f4f7a', '#5a4632', '#6b6b78', '#7a2f2f'] };
  var CN = { hair: 'Волосы', skin: 'Кожа', coat: 'Плащ', shirt: 'Рубашка', pants: 'Штаны' };
  var HUE = [0, 40, 90, 150, 200, 270, 320];
  function def() { return { t: 'h_student', h: 0, hair: 'spiky', item: 'sword', col: { hair: '#1f1d2b', skin: '#f2c4a0', coat: '#13807a', shirt: '#b23a40', pants: '#2b2a38' }, name: '' }; }
  var TOPC = ['#2f5fb3', '#b23a40', '#3f7a3a', '#e0a92e', '#9b7fd6', '#ed93b1', '#2b3442', '#1d1f26', '#7a5a3a', '#ffffff'];
  var HAIRC = ['#1a1410', '#3a2a20', '#7a4a2a', '#c9a25a', '#b8452f', '#c9c3b8', '#7b4fc9', '#2f6fb3', '#ed93b1'];
  function isH(t) { return /^h_/.test(t || ''); }
  function hkey(m) { var k = m.t + '|' + (m.tc || '') + '|' + (m.hc || ''); if (hkey.k !== k) { hkey.k = k; hkey.v = (m.tc || m.hc) ? window.heroReg(m.t, { top: m.tc, hair: m.hc }) : m.t; } return hkey.v; }
  function drawH(c, m, t, mv, foot, s) { window.drawTutor(c, hkey(m), t, 0, foot, s || 1.95, false, { walk: mv }); }
  function tileH(t) { var x = TILES.filter(function (z) { return z[0] === t; })[0]; return x ? x[2] : 28; }
  function tileW(t) { return t === 'ogre' ? 32 : 16; }
  G.meApply = function () { var m = st.me; if (m && !m.t) A.setLook(m); };
  /* нарисовать готового персонажа (контекст уже сдвинут к герою и отражён по направлению) */
  function drawTile(c, m, t, mv, foot) { var h = tileH(m.t), w = tileW(m.t), s = Math.min(3.2, 66 / h), f = Math.floor(t / (mv ? 95 : 170)) % 4; if (m.h) c.filter = 'hue-rotate(' + m.h + 'deg)'; A.tile(c, m.t + (mv ? '_run_anim_f' : '_idle_anim_f') + f, -w / 2 * s, foot - h * s + s, s, false); c.filter = 'none'; }
  G.drawMe = function (c, t, mv, foot) { var m = st.me; if (!m || !m.t) return false; if (isH(m.t)) drawH(c, m, t, mv, foot + 2); else drawTile(c, m, t, mv, foot); return true; };
  function thumb(cv, t, m) { var c = cv.getContext('2d'); c.imageSmoothingEnabled = false; c.clearRect(0, 0, cv.width, cv.height); c.save(); c.translate(cv.width / 2, 0); if (isH(m.t)) { hkey.k = null; window.drawTutor(c, m.tc || m.hc ? window.heroReg(m.t, { top: m.tc, hair: m.hc }) : m.t, t, 0, cv.height - 2, 1.8, false, {}); hkey.k = null; } else if (m.t) drawTile(c, m, t, false, cv.height - 4); else A.drawHero(c, 'idle', t / 600, 0, cv.height - 4, 1.3); c.restore(); }

  /* выбор и настройка героя; first — первый вход */
  G.me = function (first) {
    var m = st.me ? JSON.parse(JSON.stringify(st.me)) : def(), raf = 0;
    var chip = function (k, v, t, on) { return '<button class="chip' + (on ? ' on' : '') + '" data-' + k + '="' + v + '">' + t + '</button>'; };
    var html = '<div class="me"><div class="mev"><canvas width="120" height="150" aria-label="Твой герой"></canvas><p class="mut sm">' + (first ? 'Это ты в игре. Можно поменять потом на Столе в холле.' : 'Меняется сразу.') + '</p></div><div class="mes">'
      + '<p><b>Кто ты</b></p><div class="mec"><button data-t="" aria-label="Свой герой"><canvas width="44" height="64"></canvas><span>Свой</span></button>' + window.HEROES.map(function (z) { return '<button data-t="' + z.k + '" aria-label="' + z.n + '"><canvas width="44" height="64"></canvas><span>' + z.n + '</span></button>'; }).join('') + '</div>'
      + '<div class="meo"></div><p><b>Имя</b> <span class="mut sm">(репетиторы будут так здороваться)</span></p><input class="men" maxlength="16" placeholder="без имени"></div></div>'
      + '<div class="mbt"><button class="btn" data-rnd>Случайно</button><button class="btn p" data-ok>Готово</button></div>';
    var d = U.dlg(first ? 'Выбери своего героя' : 'Мой герой', html); d.classList.add('wood', 'wide');
    var pv = d.querySelector('.mev canvas'), opts = d.querySelector('.meo');
    var apply = function () { st.meV2 = 1; if (!m.t) A.setLook(m); st.me = JSON.parse(JSON.stringify(m)); C.save(); };
    var fill = function () {
      d.querySelectorAll('.mec button').forEach(function (b) { b.classList.toggle('on', (b.getAttribute('data-t') || null) === m.t); });
      if (isH(m.t)) opts.innerHTML = '<p><b>Цвет одежды</b></p><div class="pcs">' + TOPC.map(function (v) { return '<button class="sw' + (m.tc === v ? ' on' : '') + '" data-tc="' + v + '" style="background:' + v + '" aria-label="Одежда ' + v + '"></button>'; }).join('') + '</div><p><b>Волосы</b></p><div class="pcs">' + HAIRC.map(function (v) { return '<button class="sw' + (m.hc === v ? ' on' : '') + '" data-hc="' + v + '" style="background:' + v + '" aria-label="Волосы ' + v + '"></button>'; }).join('') + '</div>';
      else if (m.t) opts.innerHTML = '<p><b>Оттенок</b></p><div class="pcs">' + HUE.map(function (h) { return '<button class="sw' + (m.h === h ? ' on' : '') + '" data-h="' + h + '" style="filter:hue-rotate(' + h + 'deg)" aria-label="Оттенок ' + h + '"></button>'; }).join('') + '</div>';
      else opts.innerHTML = '<p><b>Причёска</b></p><div class="pcs">' + HAIR.map(function (z) { return chip('hair', z[0], z[1], m.hair === z[0]); }).join('') + '</div>'
        + Object.keys(COL).map(function (k) { return '<p><b>' + CN[k] + '</b></p><div class="pcs">' + COL[k].map(function (v) { return '<button class="sw' + (m.col[k] === v ? ' on' : '') + '" data-c="' + k + '" data-v="' + v + '" style="background:' + v + '" aria-label="' + CN[k] + ' ' + v + '"></button>'; }).join('') + '</div>'; }).join('')
        + '<p><b>В руке</b></p><div class="pcs">' + ITEM.map(function (z) { return chip('item', z[0], z[1], m.item === z[0]); }).join('') + '</div>';
    };
    var thumbs = function () { d.querySelectorAll('.mec button').forEach(function (b) { var t = b.getAttribute('data-t') || null; thumb(b.querySelector('canvas'), 0, t ? { t: t, h: m.t === t ? m.h : 0 } : { t: null }); }); };
    d.querySelector('.men').value = m.name || '';
    d.querySelector('.men').oninput = function () { m.name = this.value.trim().slice(0, 16); apply(); };
    d.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !d.contains(b)) return;
      if (b.hasAttribute('data-t')) { m.t = b.getAttribute('data-t') || null; m.h = 0; m.tc = null; m.hc = null; }
      else if (b.hasAttribute('data-tc')) m.tc = b.getAttribute('data-tc');
      else if (b.hasAttribute('data-hc')) m.hc = b.getAttribute('data-hc');
      else if (b.hasAttribute('data-h')) m.h = +b.getAttribute('data-h');
      else if (b.hasAttribute('data-hair')) m.hair = b.getAttribute('data-hair');
      else if (b.hasAttribute('data-item')) m.item = b.getAttribute('data-item');
      else if (b.hasAttribute('data-c')) m.col[b.getAttribute('data-c')] = b.getAttribute('data-v');
      else if (b.hasAttribute('data-rnd')) { var p = function (a) { return a[Math.random() * a.length | 0]; }; if (Math.random() < .6) { m.t = p(window.HEROES).k; m.h = 0; m.tc = Math.random() < .5 ? p(TOPC) : null; m.hc = null; } else { m.t = null; m.hair = p(HAIR)[0]; m.item = p(ITEM)[0]; Object.keys(COL).forEach(function (k) { m.col[k] = p(COL[k]); }); } }
      else if (b.hasAttribute('data-ok')) { d.close(); return; }
      else return;
      apply(); fill(); thumbs();
    });
    d.addEventListener('close', function () { cancelAnimationFrame(raf); if (!st.me) { st.me = m; C.save(); } if (first && !st.tour) setTimeout(function () { G.tour(); }, 300); });
    var loop = function (t) { if (!d.open) return; var c = pv.getContext('2d'), mv = Math.floor(t / 2200) % 2 === 1; c.imageSmoothingEnabled = false; c.clearRect(0, 0, pv.width, pv.height); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(30, pv.height - 8, 60, 4); c.save(); c.translate(pv.width / 2, 0); if (isH(m.t)) { hkey.k = null; drawH(c, m, t, mv, pv.height - 4, 4.2); } else if (m.t) { c.scale(1.6, 1.6); drawTile(c, m, t, mv, (pv.height - 4) / 1.6); } else A.drawHero(c, mv ? 'walk' : 'idle', mv ? t / 100 : t / 600, 0, pv.height - 4, 2.6); c.restore(); raf = requestAnimationFrame(loop); };
    apply(); fill(); thumbs(); raf = requestAnimationFrame(loop);
  };

  /* обучение: один раз при первом входе; потом его можно открыть на Столе */
  var BK = function (c, t) { return '<span class="bkl"><i style="background:' + c + '"></i>' + t + '</span>'; };
  var TOUR = [
    ['Добро пожаловать!', '<p>Это игра-библиотека для подготовки к экзаменам. Каждый предмет — своя библиотека, каждый вопрос — книга на полке.</p><p>Сейчас коротко покажу, что тут что. Это один раз.</p>'],
    ['Как ходить', '<p><b>На компьютере:</b> стрелки или A / D, а клавиша E — взять, открыть, войти. Можно просто нажать мышкой на нужное место — герой дойдёт сам.</p><p><b>На телефоне:</b> кнопки ◀ ▶ внизу и «Взять / войти». Или нажми пальцем на место в комнате.</p>'],
    ['Холл', '<p>Двери ведут в библиотеки предметов. Над дверью видно, сколько выучено и сколько вопросов осталось на сегодня.</p><p><b>План</b> слева — норма на сегодня. <b>Стол</b> справа — твой герой, прогресс и настройки.</p>'],
    ['Репетитор', '<p>В каждой библиотеке у входа ждёт свой репетитор. Над ним облако <b>«▶ Начать»</b>: он побежит к полкам за книгами, а ты будешь отвечать.</p><p>Шестерёнка <b>⚙</b> рядом — какие темы и какие вопросы он даёт.</p>'],
    ['Что значит цвет книги', '<p>Книга на полке — это вопрос. По цвету видно, как ты его знаешь:</p><div class="bkls">' + BK('#4a4458', 'серая — ещё не открывал') + BK('#E24B4A', 'красная — тут была ошибка') + BK('#EF9F27', 'жёлтая — один раз ответил верно, закрепляем') + BK('#1D9E75', 'зелёная — выучено') + BK('linear-gradient(#d7d2c3 0 25%,#1D9E75 25%)', 'с пылью сверху — пора повторить') + BK('linear-gradient(#1D9E75 0 15%,#FAC775 15% 35%,#1D9E75 35%)', 'с золотой полоской — рядом стоит похожий вопрос, не перепутай') + '</div><p>Красная книга становится жёлтой после двух верных ответов в разное время, ещё два — и она зелёная. Шкаф, где всё выучено, светится золотом.</p>'],
    ['Шкаф ошибок', '<p>Красный шкаф у входа — все книги, где ты ошибся. Открой его, когда хочешь исправить ошибки подряд.</p><p>Нажми на любую книгу на полке — откроется именно этот вопрос.</p>'],
    ['Алтарь и диван', '<p><b>Алтарь</b> у входа — силлабус: темы, лекции, лабы и вопросы из УМКД.</p><p><b>Диван</b> — если лень думать: садишься, а репетитор сам рассказывает вопрос, ответ и почему.</p>'],
    ['Огонёк', '<p>У каждого предмета свой огонёк. За каждые 10% выученного он растёт: Искра → Светлячок → … → Звезда знаний.</p><p>Он летает по холлу и иногда заходит к себе в библиотеку. Нажми на него — увидишь стадию.</p>'],
    ['Всё!', '<p>Начни с двери предмета, у которого экзамен ближе всех — он подсвечен в плане. Удачи!</p><p>Занимаешься и на компьютере, и на телефоне? Стол в холле → <b>«Перенос прогресса»</b> — ответы объединятся.</p><p class="mut sm">Эту инструкцию можно открыть снова: Стол в холле → «Как тут всё устроено».</p>']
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
  var LOCAL = { room: 1, rnd: 1, tut: 1, set: 1, sec: 1, bk: 1, read: 1, t: 1, tr: 1 }; /* у каждого устройства своё */
  function num(a, b) { return Math.max(+a || 0, +b || 0); }
  function deepMax(a, b) { if (a == null) return b; if (b == null) return a; if (typeof a === 'number' || typeof b === 'number') return num(a, b); if (typeof a === 'object' && typeof b === 'object' && !Array.isArray(a)) { var o = Object.assign({}, a); Object.keys(b).forEach(function (k) { o[k] = deepMax(a[k], b[k]); }); return o; } return a; }
  G.merge = function (L, I) {
    var n = 0;
    Object.keys(I.c || {}).forEach(function (id) { var a = L.c[id], b = I.c[id]; if (!a) { L.c[id] = b; n++; } else if ((b.seen || 0) > (a.seen || 0)) { L.c[id] = b; n++; } });
    L.days = deepMax(L.days || {}, I.days || {});
    ['exams', 'edits', 'hide', 'pairs', 'labs', 'notes', 'def'].forEach(function (k) { if (I[k]) L[k] = Object.assign({}, I[k], L[k] || {}); });
    if (I.own) { L.own = L.own || { q: [], lab: [] }; ['q', 'lab'].forEach(function (k) { var ids = {}; (L.own[k] || []).forEach(function (x) { ids[x.id] = 1; }); (I.own[k] || []).forEach(function (x) { if (!ids[x.id]) L.own[k].push(x); }); }); }
    ['lits', 'litm', 'litSeen', 'exres'].forEach(function (k) { if (I[k]) L[k] = deepMax(L[k] || {}, I[k]); });
    L.lessons = num(L.lessons, I.lessons); if (I.tour) L.tour = 1; if (!L.me && I.me) L.me = I.me; if (!L.plan && I.plan) L.plan = I.plan;
    Object.keys(I).forEach(function (k) { if (!(k in L) && !LOCAL[k]) L[k] = I[k]; });
    return n;
  };
  function b64(u8) { var s = '', i; for (i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function unb64(t) { t = t.replace(/-/g, '+').replace(/_/g, '/'); while (t.length % 4) t += '='; var s = atob(t), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
  function pipe(u8, T) { return new Response(new Blob([u8]).stream().pipeThrough(T)).arrayBuffer().then(function (b) { return new Uint8Array(b); }); }
  function pack() { var o = {}; Object.keys(st).forEach(function (k) { if (!LOCAL[k]) o[k] = st[k]; }); var u = new TextEncoder().encode(JSON.stringify(o)); return window.CompressionStream ? pipe(u, new CompressionStream('gzip')).then(function (z) { return 'УЧ1' + b64(z); }) : Promise.resolve('УЧ0' + b64(u)); }
  function unpack(code) { code = String(code || '').replace(/\s+/g, ''); var m = code.match(/УЧ([01])([A-Za-z0-9_-]+)/); if (!m) return Promise.reject(new Error('Это не код прогресса.')); var u = unb64(m[2]); return (m[1] === '1' ? pipe(u, new DecompressionStream('gzip')) : Promise.resolve(u)).then(function (x) { return JSON.parse(new TextDecoder().decode(x)); }); }
  G.sync = function () {
    var d = U.dlg('Перенос прогресса', '<div class="syn"><p>Ответы с компьютера и телефона можно соединить. Ничего не потеряется: по каждому вопросу останется самый свежий ответ.</p>'
      + '<ol><li>На одном устройстве нажми <b>«Отправить отсюда»</b> → <b>«Сохранить файл»</b> (на телефоне — «Поделиться»).</li><li>Перешли этот файл себе — например, в Telegram в «Избранное».</li><li>На другом устройстве скачай файл, открой Стол → «Перенос прогресса» → <b>«Принять сюда»</b> → «Выбрать файл».</li></ol>'
      + '<p class="mut sm">Чтобы прогресс был одинаковый везде, потом сделай то же самое в обратную сторону.</p>'
      + '<div class="mbt"><button class="btn" data-in>Принять сюда</button><button class="btn p" data-out>Отправить отсюда</button></div><div class="sya"></div></div>');
    d.classList.add('wood', 'tourd'); var box = d.querySelector('.sya');
    d.querySelector('[data-out]').onclick = function () {
      box.innerHTML = '<p>Готовлю код…</p>';
      pack().then(function (code) {
        var kb = Math.ceil(code.length / 1024);
        box.innerHTML = '<div class="mbt"><button class="btn" data-cp>Скопировать код</button>' + (navigator.share ? '<button class="btn p" data-sh>Поделиться</button>' : '') + '<button class="btn' + (navigator.share ? '' : ' p') + '" data-fl>Сохранить файл</button></div><p class="mut sm">Прогресс: ' + kb + ' КБ. Код можно и скопировать, но в Telegram длинный текст разрежется на части — лучше файлом.</p><textarea class="syc" readonly rows="3"></textarea>';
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
        unpack(ta.value).then(function (inc) { var was = Object.keys(st.c).length, n = G.merge(st, inc); C.save(); var add = Object.keys(st.c).length - was; d.close(); U.toast('Готово! Новых вопросов: ' + add + ', обновлено ответов: ' + (n - add) + '. Перезагружаю…'); setTimeout(function () { location.reload(); }, 1600); },
          function (e) { U.toast(e && e.message === 'Это не код прогресса.' ? 'Это не код прогресса. Скопируй его целиком.' : 'Код повреждён: скопируй его целиком ещё раз.'); });
      };
    };
  };
})();
