/* Общее для экранов: текст вопроса, разметка лекции, окна, «Спросить ИИ», лаборатория, правки */
(function () {
  var U = window.U = {}, st = C.st, app = U.app = document.getElementById('app');
  var esc = U.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var $ = U.$ = function (s, r) { return (r || app).querySelector(s); };
  var $$ = U.$$ = function (s, r) { return [].slice.call((r || app).querySelectorAll(s)); };
  var on = U.on = function (s, f, r) { $$(s, r).forEach(function (e) { e.onclick = function () { f(e); }; }); };
  var toast = U.toast = function (m) { var t = document.getElementById('toast'); t.textContent = m; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(function () { t.hidden = true; }, 2600); };
  U.plural = function (n, a, b, c) { var x = n % 100, y = n % 10; return n + ' ' + (x > 10 && x < 20 ? c : y === 1 ? a : y > 1 && y < 5 ? b : c); };
  U.qn = function (n) { return U.plural(n, 'вопрос', 'вопроса', 'вопросов'); };
  U.theme = function () { if (st.set.theme) document.documentElement.setAttribute('data-theme', st.set.theme); else document.documentElement.removeAttribute('data-theme'); };
  U.theme();

  var inl = U.inl = function (s) { return esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); };
  /* текст вопроса: код показываем кодом, даже если в базе он без кавычек */
  U.txt = function (s) {
    s = String(s || '');
    if (s.indexOf('```') >= 0) return s.split(/```\w*\n?/).map(function (p, i) { return i % 2 ? '<pre>' + esc(p.replace(/\n$/, '')) + '</pre>' : inl(p.trim()).replace(/\n/g, '<br>'); }).join('');
    var L = s.split('\n'), code = /[;{}]|cout|printf|\bint\b|->|\| /;
    if (L.length > 1 && L.slice(1).filter(function (l) { return code.test(l); }).length * 2 >= L.length - 1) {
      var k = code.test(L[0]) && /[;{]\s*$/.test(L[0]) ? 0 : 1;
      return (k ? inl(L[0]) : '') + '<pre>' + esc(L.slice(k).join('\n').replace(/^\n+/, '')) + '</pre>';
    }
    return inl(s).replace(/\n/g, '<br>');
  };
  U.md = function (t) {
    var o = [], L = String(t || '').split('\n'), list = null, tb = null, i, m;
    function close() {
      if (list) { o.push('</' + list + '>'); list = null; }
      if (tb) { o.push('<div class="tw"><table>' + tb.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + inl(c.trim()) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>'); tb = null; }
    }
    for (i = 0; i < L.length; i++) {
      var l = L[i];
      if (/^\s*```/.test(l)) { close(); var b = []; i++; while (i < L.length && !/^\s*```/.test(L[i])) b.push(L[i++]); o.push('<pre>' + esc(b.join('\n')) + '</pre>'); continue; }
      if (/^\s*\|.*\|\s*$/.test(l)) { if (list) close(); tb = tb || []; if (!/^[\s|:\-]+$/.test(l)) tb.push(l.trim().replace(/^\||\|$/g, '').split('|')); continue; }
      if ((m = l.match(/^\s*(?:[-•]|(\d+)[.)])\s+(.+)/))) {
        var k = m[1] ? 'ol' : 'ul';
        if (list !== k) { close(); o.push('<' + k + (m[1] && m[1] !== '1' ? ' start="' + m[1] + '"' : '') + '>'); list = k; }
        o.push('<li>' + inl(m[2]) + '</li>'); continue;
      }
      close();
      if ((m = l.match(/^!\[(.*?)\]\((.+?)\)/))) o.push('<p><img loading="lazy" alt="' + esc(m[1]) + '" src="lab/' + esc(m[2]) + '"><br><span class="sm mut">' + esc(m[1]) + '</span></p>');
      else if ((m = l.match(/^!\s*(.+)/))) { var e = /^(Ловушка|Ошибка|Частая|Осторожно)/.test(m[1]), k2 = /^(Коротко|Запомни)/.test(m[1]); o.push('<div class="note' + (e ? ' e' : k2 ? ' k' : '') + '">' + inl(m[1]).replace(/^([А-ЯЁ][^:*<]{2,30}):/, '<b>$1.</b>') + '</div>'); }
      else if ((m = l.match(/^#{2,4} (.+)/))) o.push('<h3>' + inl(m[1]) + '</h3>');
      else if (l.trim()) o.push('<p>' + inl(l) + '</p>');
    }
    close(); return o.join('');
  };
  var dlg = U.dlg = function (title, html, wide) {
    var d = document.createElement('dialog'); if (wide) d.style.width = 'min(960px,calc(100vw - 20px))';
    d.innerHTML = '<div class="dh"><b>' + esc(title) + '</b><button class="ib" data-x aria-label="Закрыть">✕</button></div>' + html;
    document.body.appendChild(d); d.showModal();
    d.addEventListener('close', function () { d.remove(); });
    $('[data-x]', d).onclick = function () { d.close(); };
    d.addEventListener('mousedown', function (e) { if (e.target !== d) return; var r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); });
    return d;
  };
  U.secDlg = function (s, sc) {
    var x = sc.t.secs[sc.i], d = dlg(x.t, '<p class="mut sm">' + C.name[s] + ', тема ' + sc.t.n + ': ' + esc(sc.t.t) + '</p><div class="lec">' + U.md(x.md) + '</div><div class="row"><button class="btn" data-f>Вся лекция</button></div>');
    $('[data-f]', d).onclick = function () { d.close(); dlg(sc.t.t, '<div class="lec">' + sc.t.secs.map(function (y) { return '<h2>' + esc(y.t) + '</h2>' + U.md(y.md); }).join('') + '</div>', 1); };
  };
  /* пояснение; строку про выбранный неверный вариант поднимаем наверх */
  function relHtml(q, k, esc) {
      if (!q.rel || !q.rel.length) return '';
      var rows = q.rel.slice().sort(function (a, b) { return (a[0] === k ? -1 : 0) - (b[0] === k ? -1 : 0); }).map(function (r) {
        var v = q.v[r[0]]; if (!v) return '';
        return '<li' + (r[0] === k ? ' style="font-weight:500"' : '') + '><b>' + esc(v[0].slice(0, 70)) + '</b>' + (r[0] === 0 ? ' <i>(верный здесь)</i>' : r[0] === k ? ' <i>(твой ответ)</i>' : '') + ' — верно в другом вопросе: ' + r[1].map(function (o) { return '«' + esc(o[1]) + '»'; }).join(' · ') + '</li>';
      }).join('');
      return '<div class="relb" style="margin-top:10px;padding:8px 12px;border-left:3px solid #e0a030;background:rgba(224,160,48,.12);border-radius:0 6px 6px 0;font-size:.93em"><b>🔗 Не путай.</b> Эти варианты — правильный ответ на другие вопросы:<ul style="margin:6px 0 0 18px;padding:0">' + rows + '</ul></div>';
    }
  U.why = function (q, k) { return U.why0(q, k) + relHtml(q, k, esc); };
  U.why0 = function (q, k) {
    if (q.wo) { var ln = function (i) { var o = q.wo[i - 1] || '', m = o[0] === '!'; return (m ? '<b>Выдуманный вариант.</b> ' : '') + inl(m ? o.slice(1) : o); }, why = q.why || String(q.ex || '').split('\n')[0]; return (k > 0 ? '<div class="box">Твой ответ «' + esc(q.v[k][0].slice(0, 90)) + '»: ' + ln(k) + '</div>' : '') + '<p><b>Почему верно.</b> ' + inl(why) + '</p><ul>' + q.v.map(function (v, i) { return i && i !== k ? '<li><b>' + esc(v[0].slice(0, 90)) + '</b> — ' + ln(i) + '</li>' : ''; }).join('') + '</ul>' + (/[0-9]/.test(q.ex || '') && q.why ? '<details><summary>подробнее</summary>' + U.md(q.ex) + '</details>' : ''); }
    var L = q.ex.split('\n'), my = null;
    if (k > 0) {
      var w = q.v[k][0].slice(0, 40), w2 = (q.v[k][1] || '~~').slice(0, 40);
      L = L.filter(function (l) { if (!my && /^[—-]/.test(l) && (l.indexOf(w) >= 0 || l.indexOf(w2) >= 0)) { my = l; return false; } return true; });
    }
    return (my ? '<div class="box">Почему не твой: ' + inl(my.replace(/^[—-]\s*/, '')) + '</div>' : '') + U.md(L.join('\n').replace(/^Почему не другие:\s*$/m, '**Почему не другие**'));
  };
  /* откуда вопрос */
  U.src = function (q, s) {
    var a = [], own = /^own/.test(q.id);
    if (own) a.push(['dop', 'свой', 'Этот вопрос ты добавил сам.']);
    else if (q.umkd) a.push(['dop', 'доп. по УМКД', 'Дополнительный вопрос по темам УМКД, которых мало в базе. Попадается после базы.']);
    else if (q.dop && !q.late) a.push(['dop', 'доп.', 'Дополнительный вопрос для тренировки. В базе преподавателя его нет.']);
    else if (q.base) a.push(['base', '★ база', 'Вопрос из базы преподавателя. Такие бывают на экзамене.']);
    else if (s === 'io') a.push(['file', 'по учебнику', 'Вопрос составлен по учебнику. Неверные варианты взяты из других вопросов.']);
    else if (s === 'ict') a.push(['file', 'тест РК' + (q.rk || ''), 'Вопрос из файла теста РК' + (q.rk || '') + '.']);
    else a.push(['file', 'из теста', 'Вопрос из файла с тестами по предмету. Пометки преподавателя в файле нет.']);
    if (q.edited) a.push(['edit', '✎ твоя правка', 'Этот вопрос ты поправил сам.']);
    if (q.orig) a.push(['edit', '✎ изменён', 'В файле была опечатка, лишний текст или не хватало вариантов. Вопрос поправлен.']);
    if (q.nt) a.push(['nt', '⚠ не точно', 'Вопрос или ответ спорный. Ответ оставлен как в базе: на экзамене, скорее всего, ждут его.']);
    return a;
  };
  U.srcHtml = function (q, s) { return '<span class="qms">' + U.src(q, s).map(function (x) { return '<button type="button" tabindex="-1" class="qm ' + x[0] + '" data-qm title="' + esc(x[2]) + '">' + x[1] + '</button>'; }).join('') + '</span>'; };
  U.srcDlg = function (q, s, open) { var d = U.dlg('Откуда вопрос', U.src(q, s).map(function (x) { return '<p><span class="qm ' + x[0] + '">' + x[1] + '</span> ' + esc(x[2]) + '</p>'; }).join('') + (open ? (q.nt ? '<h3>Почему не точно</h3><p>' + esc(q.nt) + '</p>' : '') + (q.orig ? '<h3>Как было в файле</h3><pre>' + esc(q.orig) + '</pre>' : '') : q.nt || q.orig ? '<p class="mut">Подробности покажу после ответа, чтобы не подсказать.</p>' : '')); d.classList.add('wood'); };
  U.tq = function (q) { var P = C.S.cpp && C.S.cpp.pr && q.pr; return { pr: P ? { c: C.S.cpp.pr[P[0]], a: P[1], so: P[2] } : null, q: q.q, tr: q.tr, topic: q.t, type: 'choice', ex: q.ex || '', opts: q.v.map(function (v, i) { return { t: v[0], tr: v[1], right: i === 0 }; }) }; };
  U.hasDemo = function (s, q) { try { return (s === 'cpp' && SHOWMAP.has(U.tq(q))) || (s === 'cpp' || s === 'arch') && TRY.find(U.tq(q), s).length > 0; } catch (e) { return false; } };

  /* ---------- Спросить ИИ: собираем полный контекст и копируем ---------- */
  var ASK = [['Объясни просто', 'Объясни очень просто, по шагам, с примером из жизни.'], ['Почему не мой ответ', 'Почему мой вариант неверный? В чём отличие от правильного?'], ['Как запомнить', 'Придумай короткий способ это запомнить.'], ['Проверь меня', 'Задай мне 3 вопроса по этому месту по одному и проверяй мои ответы.']];
  function copyOld(p, d) { var a = document.createElement('textarea'); a.value = p; d.appendChild(a); a.select(); var r = false; try { r = document.execCommand('copy'); } catch (e) { r = false; } a.remove(); return r; }
  U.prompt = function (s, q, o) {
      var t = o.t, open = o.open, val = (o.val || '').trim();
      var p = 'Ты терпеливый преподаватель. Студент готовится к экзамену по предмету «' + C.name[s] + (s === 'cpp' ? ' (Borland C++ Builder 6)' : '') + '». Отвечай по-русски, просто, коротко, по шагам. Опирайся на лекцию. Если в лекции или тесте ошибка, скажи прямо.\n\n';
      if (q) p += 'ВОПРОС ТЕСТА:\n' + q.q + (q.tr ? '\n(перевод: ' + q.tr + ')' : '') + '\n\nВАРИАНТЫ:\n' + q.v.map(function (v, i) { return '- ' + v[0] + (v[1] ? ' (' + v[1] + ')' : '') + (i === 0 ? '  [верный по базе]' : '') + (i === o.my && i ? '  [мой ответ]' : ''); }).join('\n') + (o.my === 0 ? '\n(я ответил верно, но хочу понять)' : '') + (q.ex ? '\n\nПОЯСНЕНИЕ ИЗ БАЗЫ:\n' + q.ex : '') + (q.nt ? '\n\nПометка: вопрос неточный. ' + q.nt : '') + (q.img ? '\n\n(К вопросу есть рисунок, приложу отдельно.)' : '') + '\n\n';
      if (open) p += 'ОТКРЫТЫЙ ВОПРОС:\n' + open.q + '\n\nЭТАЛОН:\n' + open.a + (val ? '\n\nМОЙ ОТВЕТ:\n' + val : '') + '\n\n';
      if (t && (t.secs || t.text)) {
        if (o.full) p += 'ЛЕКЦИЯ. Тема ' + t.n + ': ' + t.t + '\n' + (t.secs ? t.secs.map(function (x) { return '\n## ' + x.t + '\n' + x.md; }).join('\n') : t.text) + '\n\n';
        else if (o.sec) p += 'РАЗДЕЛ ЛЕКЦИИ «' + o.sec.t + '»:\n' + o.sec.md + '\n\n';
      }
      return p + 'МОЙ ВОПРОС: ' + o.text;
    };
  U.copy = function (p, d, u) {
    var fin = function (ok) { if (!ok) { toast('Не получилось скопировать'); return; } toast('Скопировано. Вставь в чат: Ctrl+V'); if (u) window.open(u, '_blank', 'noopener'); d.close(); };
    if (navigator.clipboard) navigator.clipboard.writeText(p).then(function () { fin(true); }, function () { fin(copyOld(p, d)); }); else fin(copyOld(p, d));
  };
  U.ask = function (s, q, o) {
    var t = o.t, open = o.open, val = (o.val || '').trim();
    var first = o.text || (open && val ? 'Проверь мой ответ: что верно, что упустил, где ошибка. Поставь оценку из 10 и покажи, как дописать.' : '');
    var d = dlg('Спросить ИИ', '<textarea id="aq" aria-label="Твой вопрос" placeholder="Что непонятно? Напиши своими словами.">' + esc(first) + '</textarea><div class="row" style="margin:10px 0">' +
      ASK.filter(function (a, i) { return i !== 1 || (q && o.my > 0); }).map(function (a) { return '<button class="btn sm" data-p="' + esc(a[1]) + '">' + a[0] + '</button>'; }).join('') + '</div>' +
      '<label class="ck"><input type="checkbox" id="af" checked> <span style="margin:0">приложить всю лекцию</span></label><p class="mut sm">Лекция, вопрос, варианты и твой ответ скопируются сами. В чате нажми Ctrl+V и Enter.</p>' +
      '<div class="row"><button class="btn p" data-u="https://claude.ai/new">Claude</button><button class="btn p" data-u="https://chatgpt.com/">ChatGPT</button><button class="btn" data-u="">Только скопировать</button></div>' +
      '<details style="margin-top:10px"><summary class="mut">Что будет скопировано</summary><pre id="av" style="white-space:pre-wrap;max-height:300px"></pre></details>');
    function make() { return U.prompt(s, q, { t: t, sec: o.sec, my: o.my, open: open, val: val, full: $('#af', d).checked, text: $('#aq', d).value.trim() || ASK[0][1] }); }
    var upd = function () { $('#av', d).textContent = make(); };
    upd(); $('#aq', d).oninput = upd; $('#af', d).onchange = upd; $('#aq', d).focus();
    on('[data-p]', function (e) { var a = $('#aq', d); a.value = (a.value.trim() ? a.value.trim() + '\n' : '') + e.getAttribute('data-p'); upd(); }, d);
    on('[data-u]', function (e) {
      var u = e.getAttribute('data-u'), p = make(), fin = function (ok) { if (!ok) { $('details', d).open = true; toast('Скопируй текст ниже вручную'); return; } toast('Скопировано. Вставь в чат: Ctrl+V'); if (u) window.open(u, '_blank', 'noopener'); };
      if (navigator.clipboard) navigator.clipboard.writeText(p).then(function () { fin(true); }, function () { fin(copyOld(p, d)); }); else fin(copyOld(p, d));
    }, d);
    return d;
  };

  /* ---------- лаборатория в рамке ---------- */
  var F = null, back = null;
  function frame(u, cb) { back = cb; F = document.createElement('iframe'); F.id = 'labf'; F.title = 'Практика'; F.allow = 'clipboard-write'; F.src = u; document.body.appendChild(F); document.body.style.overflow = 'hidden'; }
  U.labOpen = function () { return !!F; };
  U.closeLab = function () { if (!F) return; F.remove(); F = null; document.body.style.overflow = ''; var f = back; back = null; if (f) f(); };
  U.dropLab = function () { back = null; U.closeLab(); };
  window.addEventListener('message', function (e) {
    if (!F || e.source !== F.contentWindow || !e.data) return;
    if (e.data.lab === 'exit') U.closeLab();
    if (e.data.lab === 'answer') U.labAns = e.data.k;
    if (e.data.lab === 'done') { var c = 0; (e.data.ids || []).forEach(function (i) { if (!st.labs[i]) { st.labs[i] = C.day(); c++; } }); if (c) { var t = C.today(); t.n++; t.ok++; C.save(); } }
  });
  U.demo = function (s, q, my, cb) { U.labAns = null; try { var tq = U.tq(q); if (my != null) tq.my = my; sessionStorage.setItem('study-try', JSON.stringify(tq)); } catch (e) { return toast('Браузер не даёт открыть пример'); } frame('lab/index.html?v=128#try=1&s=' + s, function () { var k = U.labAns; U.labAns = null; if (cb && k != null) cb(k); }); };
  U.lab = function (s, id, cb) {
    var own = st.own.lab.filter(function (x) { return x.id === id; })[0]; if (own) return ownLab(s, own, cb);
    frame(id === 'tet-10' ? 'files/tetrad10.html?v=122' : 'lab/index.html?v=128#s=' + s + (id ? '&task=' + encodeURIComponent(id) : ''), function () {
      if (!id || !cb) return; if (st.labs[id]) return cb(true);
      var d = dlg('Лаба сделана?', '<p>' + (id === 'tet-10' ? 'Всё переписал и понял?' : 'Автопроверка её пока не засчитала.') + '</p><div class="row"><button class="btn" data-n>Ещё нет</button><button class="btn p" data-y>Да, сделал</button></div>');
      $('[data-n]', d).onclick = function () { d.close(); cb(false); };
      $('[data-y]', d).onclick = function () { st.labs[id] = C.day(); C.today().n++; C.save(); d.close(); cb(true); };
    });
  };
  function ownLab(s, l, cb) {
    var d = dlg(l.n, '<div class="lec">' + U.md(l.d) + '</div>' + (l.a ? '<details><summary>Решение</summary><pre>' + esc(l.a) + '</pre></details>' : '') + '<div class="tools"><button class="btn p" data-y>' + (st.labs[l.id] ? 'Снять отметку' : 'Сделал') + '</button><button class="btn" data-o>Открыть ' + (s === 'cpp' ? 'Builder' : 'компьютер') + '</button><button class="btn" data-e>Изменить</button><button class="btn" data-d>Удалить</button></div>');
    $('[data-y]', d).onclick = function () { if (st.labs[l.id]) delete st.labs[l.id]; else st.labs[l.id] = C.day(); C.save(); d.close(); if (cb) cb(); };
    $('[data-o]', d).onclick = function () { d.close(); U.lab(s, ''); };
    $('[data-e]', d).onclick = function () { d.close(); U.editLab(s, l, cb); };
    $('[data-d]', d).onclick = function () { if (!confirm('Удалить эту лабу?')) return; st.own.lab = st.own.lab.filter(function (x) { return x !== l; }); C.save(); C.apply(); d.close(); if (cb) cb(); };
  }
  U.editLab = function (s, l, cb) {
    var d = dlg(l ? 'Изменить лабу' : 'Своя лаба', '<label><span>Название</span><input type="text" id="n" value="' + esc(l ? l.n : '') + '"></label><label><span>Задание</span><textarea id="t">' + esc(l ? l.d : '') + '</textarea></label><label><span>Решение (можно потом)</span><textarea id="a">' + esc(l ? l.a : '') + '</textarea></label><button class="btn p w" id="ok">Сохранить</button>');
    $('#ok', d).onclick = function () { var n = $('#n', d).value.trim(); if (!n) return toast('Нужно название'); if (!l) { l = { id: 'own-' + Date.now(), s: s }; st.own.lab.push(l); } l.n = n; l.d = $('#t', d).value; l.a = $('#a', d).value; C.save(); C.apply(); d.close(); if (cb) cb(); };
  };
  /* ---------- правка вопроса ---------- */
  U.editQ = function (s, q, cb) {
    var v = q ? q.v.slice() : []; while (v.length < 5) v.push(['']);
    var d = dlg(q ? 'Исправить вопрос' : 'Свой вопрос', '<label><span>Вопрос</span><textarea id="q" style="min-height:100px">' + esc(q ? q.q : '') + '</textarea></label><p class="sm mut">Отметь верный вариант</p>' +
      v.map(function (x, i) { return '<div style="display:flex;gap:10px;align-items:center;margin-bottom:8px"><input type="radio" name="r" value="' + i + '"' + (i ? '' : ' checked') + ' style="width:22px;height:22px;flex:none" aria-label="Верный вариант ' + (i + 1) + '"><textarea data-v rows="1" style="min-height:46px" aria-label="Вариант ' + (i + 1) + '">' + esc(x[0]) + '</textarea></div>'; }).join('') +
      '<label><span>Пояснение</span><textarea id="ex" style="min-height:100px">' + esc(q ? q.ex : '') + '</textarea></label>' + (q ? '' : '<label><span>Тема</span><select id="tp">' + C.S[s].topics.map(function (t) { return '<option value="' + t.n + '">' + esc(t.n + '. ' + t.t) + '</option>'; }).join('') + '</select></label>') +
      '<div class="row"><button class="btn p" id="ok">Сохранить</button>' + (q && q.edited ? '<button class="btn" id="rs">Вернуть как было</button>' : '') + (q ? '<button class="btn" id="hd">' + (/^own/.test(q.id) ? 'Удалить' : 'Скрыть вопрос') + '</button>' : '') + '</div>');
    var fin = function (m) { C.save(); C.apply(); d.close(); toast(m); if (cb) cb(); };
    $('#ok', d).onclick = function () {
      var ri = +$('input[name=r]:checked', d).value, a = $$('[data-v]', d).map(function (e, i) { return { i: i, x: v[i][0] === e.value ? v[i] : [e.value.trim()] }; }).filter(function (o) { return o.x[0]; });
      var r = a.filter(function (o) { return o.i === ri; })[0], t = $('#q', d).value.trim(), ex = $('#ex', d).value.trim();
      if (!t || !r || a.length < 2) return toast('Нужны вопрос, верный ответ и ещё хотя бы один');
      var nv = [r.x].concat(a.filter(function (o) { return o !== r; }).map(function (o) { return o.x; }));
      if (!q) st.own.q.push({ id: 'own-' + Date.now(), s: s, t: +$('#tp', d).value, q: t, v: nv, ex: ex });
      else if (/^own/.test(q.id)) { var w = st.own.q.filter(function (x) { return x.id === q.id; })[0]; w.q = t; w.v = nv; w.ex = ex; }
      else { st.edits[q.id] = { q: t, v: nv, ex: ex }; if (t !== q.q) st.edits[q.id].tr = ''; }
      fin('Сохранено');
    };
    if ($('#rs', d)) $('#rs', d).onclick = function () { delete st.edits[q.id]; fin('Вернул как было'); };
    if ($('#hd', d)) $('#hd', d).onclick = function () { if (/^own/.test(q.id)) { if (!confirm('Удалить вопрос?')) return; st.own.q = st.own.q.filter(function (x) { return x.id !== q.id; }); } else st.hide[q.id] = 1; fin(/^own/.test(q.id) ? 'Удалено' : 'Скрыто. Вернуть можно во вкладке «База»'); };
  };
})();
