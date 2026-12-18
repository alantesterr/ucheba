/* Маршруты, план дня, настройки */
(function () {
  var app = U.app, $ = U.$, $$ = U.$$, on = U.on, esc = U.esc, toast = U.toast, plural = U.plural, st = C.st, onKey = null;
  function go(h) { if (location.hash === h) route(); else location.hash = h; }
  function top(t, back) { return '<div class="top">' + (back ? '<button class="ib" data-go="' + back + '" aria-label="Назад">←</button>' : '') + '<div class="g">' + esc(t) + '</div></div>'; }
  function skin() { var p = location.hash.slice(2).split('/'), s = p[0] === 'x' ? { nums: 'arch', order: 'io', def: 'io', who: 'phil', words: 'cpp' }[p[1]] : C.S[p[1]] ? p[1] : ''; var keep = ['game', 'paper'].filter(function (k) { return document.body.classList.contains(k); }); document.body.className = keep.concat(s ? ['sk', 'sk-' + s] : ['sk']).join(' '); if (s) st.room.cur = s; }
  function draw(h) {
    onKey = null; skin(); app.innerHTML = (/^#\/(s\/|f\/|hall)/.test(location.hash) ? '' : R.tabs(/sk-(\w+)/.test(document.body.className) ? RegExp.$1 : '')) + h;
    on('[data-go]', function (e) { go(e.getAttribute('data-go')); }); R.bindTabs(); document.getElementById('side').hidden = true; G.paper(); window.scrollTo(0, 0);
    if (h) R.bar({ b: true, bt: 'Назад', f: true, ft: 'К залу', prev: function () { history.length > 1 ? history.back() : go('#/f/' + st.room.cur); }, next: function () { go('#/f/' + st.room.cur); } });
  }
  function openOf(s, t) { return C.S[s].open.filter(function (o) { return !t || o.t === t; }); }
  function allTasks(s) { return C.S[s].labs.reduce(function (a, l) { return a.concat(l.tasks); }, []); }
  function topicOf(s, n) { return C.S[s].topics.filter(function (x) { return x.n === n; })[0]; }
  function start(o) { o.label = o.label || (o.block ? 'по плану' : 'выбранные'); R.start(o); }
  function labRow(t) { return '<button class="li" data-lab="' + esc(t.id) + '"><span class="n">' + (st.labs[t.id] ? '✓' : '○') + '</span><span class="g">' + esc(t.n) + '</span></button>'; }
  function bindLabs(s, cb) { on('[data-lab]', function (e) { var y = scrollY; U.lab(s, e.getAttribute('data-lab'), function () { cb(); scrollTo(0, y); }); }); }
  function settings() {
    var S = st.set, opt = function (v, t, cur) { return '<option value="' + v + '"' + (String(cur) === String(v) ? ' selected' : '') + '>' + t + '</option>'; };
    draw('<h1 class="hi">Настройки</h1><h2>Даты экзаменов</h2><section class="card">' + C.order.map(function (s) { return '<label><span>' + C.name[s] + '</span><input type="date" data-e="' + s + '" value="' + esc(st.exams[s] || '') + '"></label>'; }).join('') + '<p class="sm mut" style="margin:0">Ближе к экзамену вопросы повторяются чаще.</p></section><h2>Начать предмет с нуля</h2><section class="card"><label><span>Предмет</span><select id="zs">' + C.order.map(function (s) { return opt(s, C.name[s], 'cpp'); }).join('') + '</select></label><p class="sm mut" style="margin:6px 0">Забудет весь прогресс по предмету: книги в библиотеке (цвета, ошибки, повторения), результаты экзаменов, арену, журнал совёнка и слова, которые ты переводил лупой. Другие предметы, герой и настройки не тронутся.</p><button class="btn" id="zb" type="button" style="background:#c0392b;color:#fff">🔄 Начать с нуля</button></section><h2>Вид</h2><section class="card"><label class="ck"><input type="checkbox" id="sd"' + (S.rf ? ' checked' : '') + '> <span style="margin:0">сначала кусочек лекции, потом вопрос</span></label><label class="ck"><input type="checkbox" id="lwd"' + (st.set.lupaDw === false ? '' : ' checked') + '> <span style="margin:0">C++: перевод английского слова, если задержать на нём курсор 5 секунд</span></label></section><h2>Прогресс</h2><section class="card"><p class="mut">Хранится в этом браузере. Чтобы перенести на телефон, скачай файл и загрузи его там.</p><div class="row"><button class="btn" id="dn">Скачать</button><button class="btn" id="up">Загрузить</button></div><input type="file" id="fi" accept=".json" hidden></section><section class="card"><p class="mut">Мои правки и свои вопросы: ' + (Object.keys(st.edits).length + st.own.q.length + st.own.lab.length) + '. Этот файл можно отдать Claude, и правки попадут в сайт насовсем.</p><button class="btn" id="de">Скачать правки</button></section><h2>Клавиши</h2><section class="card"><p style="margin:0">1–5 ответ · ← → назад и вперёд · Enter дальше · M все функции · L лекция</p></section>');
    $$('[data-e]').forEach(function (e) { e.onchange = function () { var s = e.getAttribute('data-e'); if (e.value) st.exams[s] = e.value; else delete st.exams[s]; st.plan = null; C.save(); }; });
    $('#sd').onchange = function () { S.rf = this.checked ? 1 : 0; C.save(); };
    $('#zb').onclick = function () { var s = $('#zs').value, nm = C.name[s]; if (!confirm('Начать «' + nm + '» с нуля?\n\nУдалится весь прогресс по этому предмету: книги в библиотеке, результаты экзаменов, журнал совёнка' + (s === 'cpp' ? ' и слова лупы' : '') + '. Вернуть нельзя (разве что из сохранённого файла прогресса).')) return; zero(s); toast('«' + nm + '» начат с нуля'); };
    $('#lwd').onchange = function () { st.set.lupaDw = this.checked; C.save(); };
    $('#dn').onclick = function () { file('ucheba-progress.json', st); }; $('#de').onclick = function () { file('ucheba-pravki.json', { edits: st.edits, own: st.own, hide: st.hide }); }; $('#up').onclick = function () { $('#fi').click(); };
    $('#fi').onchange = function () { var f = this.files[0]; if (!f) return; f.text().then(function (t) { var j = JSON.parse(t); if (j.v !== 1 || !j.c || typeof j.c !== 'object') throw new Error(); if (!confirm('Заменить прогресс на этом устройстве?')) return; localStorage.setItem('study-v1', t); location.reload(); }).catch(function () { toast('Это не файл прогресса'); }); };
  }
  /* «Начать с нуля»: стирает прогресс одного предмета — книги (st.c), экзамены, арену, удачу, журнал совёнка, слова лупы */
  function zero(s) {
    var d = C.S[s]; if (!d) return; (d._q || []).concat(d.q || [], d._o || d.open || []).forEach(function (q) { delete st.c[q.id]; });
    ['exres', 'exresH', 'trips', 'arena', 'luck', 'lits', 'litSeen', 'rnd'].forEach(function (k) { if (st[k]) delete st[k][s]; });
    if (s === 'cpp') { st.lw = {}; st.lwNo = 0; }
    st.plan = null; C.save();
    var gj = function (k, def) { try { return JSON.parse(localStorage.getItem(k)) || def; } catch (e) { return def; } }, sj = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
    var L = gj('pt-log', {}); delete L[s]; sj('pt-log', L);
    sj('pt-words', gj('pt-words', []).filter(function (o) { return o.s !== s; }));
    var lv = gj('pt-live', null); if (lv && lv.s === s) localStorage.removeItem('pt-live');
  }
  function file(n, o) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(o)], { type: 'application/json' })); a.download = n; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000); }
  var A = { go: go, top: top, draw: draw, start: start, topicOf: topicOf, openOf: openOf, allTasks: allTasks, labRow: labRow, bindLabs: bindLabs, keys: function (f) { onKey = f; } };
  R.go = go; R.draw = draw; R.keys = function (f) { onKey = f; };
  function route() {
    var p = location.hash.slice(2).split('/'), S = C.S[p[1]] ? p[1] : null; U.dropLab(); R.leave(); $$('dialog', document).forEach(function (d) { d.close(); }); document.body.classList.remove('two');
    if (!S && !/^(hall|plan|set|pr|e|lec|x)$/.test(p[0])) return go('#/' + (/^(hall|[fs]\/(cpp|phil|arch|ict|io))$/.test(st.room.sc) ? st.room.sc : 'hall'));
    if (G.route(p, S)) return C.save();
    if (p[0] === 'hall') F.hall(); else if (p[0] === 'f' && S) F.show(S); else if (p[0] === 'tp' && S) P.topics(A, S); else if (p[0] === 't' && S) P.topic(A, S, +p[2]); else if (p[0] === 'l' && S) P.lecture(A, S, +p[2], +p[3]); else if (p[0] === 'm' && S) P.map(A, S, p[2]);
    else if (p[0] === 'labs' && S) P.labs(A, S); else if (p[0] === 'o' && S) P.open(A, S); else if (p[0] === 'b' && S) P.base(A, S); else if (p[0] === 'e') P.errors(A, S); else if (p[0] === 'lec') P.lectures(A); else if (p[0] === 'pr') P.progress(A); else if (p[0] === 'set') settings(); else if (p[0] === 'plan') P.home(A);
    else if (p[0] === 'x' && p[1] === 'nums') T.nums(A, null); else if (p[0] === 'x' && p[1] === 'order') T.order(A, +p[2] || 0); else if (p[0] === 'x' && p[1] === 'who') T.who(A); else if (p[0] === 'x' && p[1] === 'words') T.words(A); else if (p[0] === 'x' && p[1] === 'def') T.defence(A);
    else return F.open(C.S[st.room.cur] ? st.room.cur : 'phil');
    C.save();
  }
  window.addEventListener('hashchange', route);
  document.addEventListener('keydown', function (e) { if (e.ctrlKey || e.metaKey || e.altKey || /TEXTAREA|INPUT|SELECT/.test(e.target.tagName) || document.querySelector('dialog[open]') || U.labOpen()) return; if (onKey) onKey(e); if (!e.defaultPrevented) R.key(e); });
  C.load().then(route, function (e) { app.innerHTML = '<h1>Не загрузилось</h1><p>Проверь интернет и обнови страницу. Если открыл файл двойным щелчком, запусти «Открыть сайт.bat».</p><p class="mut sm">' + esc(e.message) + '</p>'; });
})();
