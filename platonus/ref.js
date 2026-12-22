/* 📖 Справочник C++Builder 6 для тренажёра (platonus.html): компонент → свойства, методы, события.
   Списки сняты с самого Builder 6 (RTTI), каждый пример собран его компилятором. Данные: data/cpp-ref.json.
   Открывается поверх теста: тест не закрывается. Из теста сверху показаны слова этого вопроса. */
(function () {
  'use strict';
  var D = null, box = null, cur = { c: 'TButton', k: 'p', o: null, q: '' }, words = null, tick = 0;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function load() { return D ? Promise.resolve(D) : fetch('data/cpp-ref.json?v=1').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { D = j; D.by = {}; j.c.forEach(function (c) { D.by[c.n] = c; }); return j; }); }
  var KN = { p: 'Свойства', m: 'Методы', e: 'События' }, KQ = { p: 'свойство: какой он', m: 'метод: что сделать', e: 'событие: когда' };
  function has(c, k, n) { return D.by[c][k].some(function (i) { return D.e[i].n === n; }); }
  function ent(c, k, n) { var r = null; D.by[c][k].forEach(function (i) { if (D.e[i].n === n) r = D.e[i]; }); return r; }

  /* ---------- слова текущего вопроса ---------- */
  function fromQ(q) {
    if (!q) return null;
    var t = (q.q + ' ' + q.v.map(function (v) { return v[0]; }).join(' ')), W = {}, out = [], comp = [];
    (t.match(/[A-Za-z_]\w*/g) || []).forEach(function (w) { W[w] = 1; });
    D.c.forEach(function (c) { var s = c.n.slice(1); if (W[c.n] || W[s] || W[s + '1'] || W[c.i]) comp.push(c.n); });
    if (W.form || W.Form1) comp.push('TForm');
    comp = comp.filter(function (x, i) { return comp.indexOf(x) === i; });
    var order = comp.concat(D.c.map(function (c) { return c.n; }));
    Object.keys(W).forEach(function (w) {
      if (w.length < 3 || D.by['T' + w]) return;
      for (var i = 0; i < order.length; i++) for (var k in KN) if (has(order[i], k, w)) { out.push([order[i], k, w]); return; }
    });
    return { c: comp.slice(0, 5), m: out.slice(0, 14) };
  }

  /* ---------- маленький «Builder»: понимает строки примера и рисует компонент ---------- */
  var CL = { clRed: '#f00', clGreen: '#008000', clBlue: '#00f', clYellow: '#ff0', clWhite: '#fff', clBlack: '#000', clBtnFace: '#ece9d8', clFuchsia: '#f0f' };
  function base(c) {
    var s = { c: c, Left: 18, Top: 16, Width: 110, Height: 25, Visible: true, Enabled: true, F: { Size: 8, Color: '#000', S: '' }, Items: [], ItemIndex: -1, Caption: c.slice(1) + '1', Min: 0, Max: 100, Position: 30, Step: 10 };
    var w = { TMemo: [150, 72], TListBox: [120, 66], TPanel: [140, 50], TGroupBox: [140, 60], TRadioGroup: [140, 70], TImage: [100, 60], TShape: [90, 56], TScrollBar: [150, 17], TTrackBar: [150, 32], TProgressBar: [150, 17], TStringGrid: [190, 96], TForm: [210, 110], TStatusBar: [210, 19], TLabel: [60, 15], TSpeedButton: [80, 25], TUpDown: [17, 25] }[c];
    if (w) { s.Width = w[0]; s.Height = w[1]; }
    if (c === 'TEdit' || c === 'TComboBox') s.Text = c === 'TEdit' ? 'Hello, мир' : 'ComboBox1';
    if (c === 'TMemo') s.L = ['первая строка', 'вторая очень длинная строка текста', 'третья'];
    if (c === 'TLabel') s.Caption = 'Длинная надпись Label1';
    if (c === 'TTrackBar') { s.Max = 10; s.Position = 3; }
    if (c === 'TStringGrid') { s.ColCount = 5; s.RowCount = 5; s.FixedCols = 1; s.FixedRows = 1; s.DefaultColWidth = 36; s.DefaultRowHeight = 18; s.Cells = {}; }
   
    if (c === 'TShape') s.Shape = 'stRectangle';
    return s;
  }
  function val(v) {
    v = v.trim(); var m;
    if (/^-?\d+$/.test(v)) return +v; if (v === 'true') return true; if (v === 'false') return false;
    if ((m = /^"((?:[^"\\]|\\.)*)"$/.exec(v))) return m[1].replace(/\\\\/g, '\\'); if ((m = /^'(.)'$/.exec(v))) return m[1];
    if (CL[v]) return CL[v]; if (/^[a-z]{2,4}[A-Z]\w+$/.test(v)) return v; return undefined;
  }
  /* true — строка понята и выполнена */
  function run(s, line, I) {
    var m, v; line = line.trim(); if (!line) return true;
    if (line.indexOf(I + '->') !== 0) return false; line = line.slice(I.length + 2).replace(/;$/, '');
    if ((m = /^Font->Style = TFontStyles\(\) << fs(\w+)$/.exec(line))) { s.F.S = m[1]; return true; }
    if ((m = /^Font->(Size|Color) = (.+)$/.exec(line))) { s.F[m[1]] = val(m[2]); return true; }
    if ((m = /^(Brush|Pen)->(Color|Width) = (.+)$/.exec(line))) { s[m[1] + m[2]] = val(m[3]); return true; }
    if ((m = /^(Items|Lines)->Add\((.+)\)$/.exec(line))) { s[m[1] === 'Lines' ? 'L' : 'Items'].push(val(m[2])); return true; }
    if ((m = /^Lines->Strings\[0\] = (.+)$/.exec(line))) { s.L[0] = val(m[1]); return true; }
    if ((m = /^Cells\[(\d+)\]\[(\d+)\] = (.+)$/.exec(line))) { s.Cells[m[1] + ',' + m[2]] = val(m[3]); return true; }
    if (line === 'Panels->Add()') return true;
    if ((m = /^Panels->Items\[0\]->Text = (.+)$/.exec(line))) { s.pan = val(m[1]); return true; }
    if ((m = /^Selected\[0\] = true$/.exec(line))) { s.ItemIndex = 0; return true; }
    if ((m = /^SetBounds\((\d+), (\d+), (\d+), (\d+)\)$/.exec(line))) { s.Left = +m[1]; s.Top = +m[2]; s.Width = +m[3]; s.Height = +m[4]; return true; }
    if ((m = /^StepBy\((\d+)\)$/.exec(line))) { s.Position += +m[1]; return true; }
    if ((m = /^SetParams\((\d+), (\d+), (\d+)\)$/.exec(line))) { s.Position = +m[1]; s.Min = +m[2]; s.Max = +m[3]; return true; }
    if ((m = /^(\w+)\(\)$/.exec(line))) {
      var f = { Hide: function () { s.Visible = false; }, Show: function () { s.Visible = true; }, Clear: function () { s.Text = ''; s.L = s.L && []; s.Items = []; s.ItemIndex = -1; s.sel = 0; }, SelectAll: function () { s.sel = 1; }, SetFocus: function () { s.foc = 1; }, StepIt: function () { s.Position += s.Step; },
        ClearSelection: function () { if (s.sel) { s.Text = ''; s.L = s.L && []; s.sel = 0; } }, CutToClipboard: function () { if (s.sel) { s.Text = ''; s.L = s.L && []; s.sel = 0; } }, CopyToClipboard: function () { }, DeleteSelected: function () { s.Items.splice(s.ItemIndex, 1); s.ItemIndex = -1; } }[m[1]];
      if (!f) return false; f(); return true;
    }
    if ((m = /^(\w+) = (.+)$/.exec(line)) && (v = val(m[2])) !== undefined) {
      if (m[1] === 'Text' && s.L) s.L = [v]; else if (m[1] === 'SelText') { s.Text = v; if (s.L) s.L = [v]; s.sel = 0; } else s[m[1]] = v;
      if (m[1] === 'Kind' && s.c === 'TBitBtn') s.Caption = { bkClose: '🚪 Close', bkOK: '✔ OK' }[v] || s.Caption; return true;
    }
    return false;
  }
  function amp(t) { return esc(t).replace(/&amp;(.)/, '<u>$1</u>'); }
  function draw(s) {
    var c = s.c, f = s.F, st = 'font-size:' + Math.round(f.Size * 1.5) + 'px;color:' + (s.Enabled ? f.Color : '#a0a0a0') + ';' + ({ Bold: 'font-weight:700;', Italic: 'font-style:italic;', Underline: 'text-decoration:underline;' }[f.S] || '');
    var cs = { crHandPoint: 'pointer', crHourGlass: 'wait', crCross: 'crosshair' }[s.Cursor]; if (cs) st += 'cursor:' + cs + ';';
    if (c === 'TForm') {
      var d = s.BorderStyle === 'bsDialog', big = s.WindowState === 'wsMaximized';
      return s.Visible ? win(amp(s.Caption === 'Form1' ? 'Form1' : s.Caption), '<span class="rw-l" style="position:absolute;left:14px;top:12px;' + st + '">Label1</span>', big ? 270 : Math.min(270, s.ClientWidth || s.Width), big ? 150 : Math.min(150, s.ClientHeight || s.Height), s.Color, d, s.AlphaBlend ? Math.max(.12, (s.AlphaBlendValue == null ? 255 : s.AlphaBlendValue) / 255) : 1, s.BorderStyle === 'bsNone') : '<div class="rw-none">окна не видно</div>';
    }
    if (!s.Visible) return win('Form1', '', 240, 120);
    var L = s.Left, T = s.Top, W = s.Width, H = s.Height, A = s.Align, bx = '', inn = '', cl = 'rw-c ', j = { taCenter: 'center', taRightJustify: 'right', taLeftJustify: 'left' }[s.Alignment];
    if (c === 'TStatusBar') { A = A || 'alBottom'; }
    if (s.Orientation && /Vertical/.test(s.Orientation) || s.Kind === 'sbVertical') { var z = W; W = H; H = Math.min(100, z); T = 8; }
    if (A === 'alTop' || A === 'alBottom') { L = 0; W = 240; T = A === 'alTop' ? 0 : 120 - H; } if (A === 'alLeft' || A === 'alRight') { T = 0; H = 120; L = A === 'alLeft' ? 0 : 240 - W; } if (A === 'alClient') { L = T = 0; W = 240; H = 120; }
    bx = 'left:' + L + 'px;top:' + T + 'px;width:' + W + 'px;height:' + H + 'px;' + st;
    var co = s.Color ? 'background:' + s.Color + ';' : '', tx = function (t) { t = s.CharCase === 'ecUpperCase' ? t.toUpperCase() : s.CharCase === 'ecLowerCase' ? t.toLowerCase() : t; if (s.PasswordChar) t = t.replace(/./g, s.PasswordChar); return s.sel ? '<mark>' + esc(t) + '</mark>' : s.SelLength && s.SelStart != null ? esc(t.slice(0, s.SelStart)) + '<mark>' + esc(t.substr(s.SelStart, s.SelLength)) + '</mark>' + esc(t.slice(s.SelStart + s.SelLength)) : esc(t); };
    if (c === 'TButton' || c === 'TBitBtn' || c === 'TSpeedButton') { cl += 'rw-b' + (s.Down ? ' dn' : '') + (s.Flat ? ' fl' : '') + (s.Default || s.foc ? ' df' : ''); inn = amp(s.Caption); }
    else if (c === 'TEdit') { cl += 'rw-e' + (s.BorderStyle === 'bsNone' ? ' nb' : '') + (s.foc ? ' fo' : ''); bx += co; inn = tx(s.Text); }
    else if (c === 'TMemo') { cl += 'rw-e rw-m' + (s.foc ? ' fo' : ''); bx += co + (j ? 'text-align:' + j + ';' : '') + (s.WordWrap === false ? 'white-space:pre;' : '') + (s.ScrollBars === 'ssVertical' || s.ScrollBars === 'ssBoth' ? 'border-right:15px solid #c9c5b5;' : ''); inn = s.L.map(tx).join('<br>'); }
    else if (c === 'TLabel' || c === 'TStaticText') { cl += 'rw-l'; bx = 'left:' + L + 'px;top:' + T + 'px;' + (s.WordWrap || s.AutoSize === false || j || A ? 'width:' + Math.max(W, A ? W : 90) + 'px;' : '') + (s.AutoSize === false || A ? 'height:' + H + 'px;' : '') + st + co + (s.WordWrap ? 'white-space:normal;' : '') + (j ? 'text-align:' + j + ';width:200px;' : '') + (s.Layout === 'tlCenter' ? 'line-height:' + H + 'px;' : '') + (s.BorderStyle === 'sbsSunken' ? 'border:1px inset #999;padding:1px 4px;' : ''); inn = amp(s.Caption); }
    else if (c === 'TPanel') { cl += 'rw-p' + (s.BevelOuter === 'bvLowered' ? ' lo' : ''); bx += co + 'justify-content:' + ({ left: 'flex-start', right: 'flex-end' }[j] || 'center') + ';'; inn = amp(s.Caption); }
    else if (c === 'TGroupBox') { cl += 'rw-g'; bx += co; inn = '<b>' + amp(s.Caption) + '</b>'; }
    else if (c === 'TRadioGroup') { cl += 'rw-g'; bx += co; inn = '<b>' + amp(s.Caption) + '</b><div style="columns:' + (s.Columns || 1) + '">' + s.Items.map(function (x, i) { return '<div>' + (i === s.ItemIndex ? '◉' : '○') + ' ' + esc(x) + '</div>'; }).join('') + '</div>'; }
    else if (c === 'TCheckBox' || c === 'TRadioButton') { var on = s.Checked || s.State === 'cbChecked', g = s.State === 'cbGrayed', ic = c === 'TCheckBox' ? '<i class="rw-ck' + (g ? ' g' : '') + '">' + (on || g ? '✓' : '') + '</i>' : '<i class="rw-ck r">' + (on ? '●' : '') + '</i>'; cl += 'rw-k'; bx += co; inn = s.Alignment === 'taLeftJustify' ? amp(s.Caption) + ic : ic + amp(s.Caption); }
    else if (c === 'TListBox') { var it = s.Items.slice(); if (s.Sorted) it.sort(); cl += 'rw-e rw-m'; bx += co + (s.Columns ? 'columns:' + s.Columns + ';' : ''); inn = it.map(function (x, i) { return '<div' + (i === s.ItemIndex ? ' class="on"' : '') + '>' + esc(x) + '</div>'; }).join(''); }
    else if (c === 'TComboBox') { cl += 'rw-e rw-cb'; bx += co; inn = tx(s.ItemIndex >= 0 ? s.Items[s.ItemIndex] || '' : s.Style === 'csDropDownList' ? '' : s.Text || '') + '<i>▾</i>'; }
    else if (c === 'TProgressBar' || c === 'TScrollBar' || c === 'TTrackBar') { var p = Math.max(0, Math.min(100, (s.Position - s.Min) / ((s.Max - s.Min) || 1) * 100)), v = H > W; cl += c === 'TProgressBar' ? 'rw-pr' : 'rw-sc'; inn = c === 'TProgressBar' ? '<i style="' + (v ? 'width:100%;bottom:0;height:' : 'height:100%;width:') + p + '%"></i>' : '<i style="' + (v ? 'width:100%;height:12px;top:' : 'height:100%;width:12px;left:') + 'calc(' + p + '% - ' + p * .12 + 'px)"></i>'; }
    else if (c === 'TShape') { var r = /Circle|Square/.test(s.Shape), m = Math.min(W, H); cl += 'rw-sh'; bx = 'left:' + L + 'px;top:' + T + 'px;width:' + (r ? m : W) + 'px;height:' + (r ? m : H) + 'px;background:' + (s.BrushColor || '#fff') + ';border:' + (s.PenWidth || 1) + 'px solid ' + (s.PenColor || '#000') + ';border-radius:' + (/Circle|Ellipse/.test(s.Shape) ? '50%' : /Round/.test(s.Shape) ? '14px' : 0) + ';'; }
    else if (c === 'TStatusBar') { cl += 'rw-st'; inn = esc(s.SimplePanel ? s.SimpleText || '' : s.pan || ''); }
    else if (c === 'TStringGrid') { cl += 'rw-gr'; var h = ''; for (var y = 0; y < s.RowCount; y++) { h += '<div>'; for (var x = 0; x < s.ColCount; x++) h += '<span class="' + (x < s.FixedCols || y < s.FixedRows ? 'fx' : '') + '" style="width:' + s.DefaultColWidth + 'px;height:' + s.DefaultRowHeight + 'px">' + esc(s.Cells[x + ',' + y] || '') + '</span>'; h += '</div>'; } inn = h; }
    else return null;
    return win('Form1', '<div class="' + cl + '" style="' + bx + '">' + inn + '</div>', 240, 120);
  }
  function win(t, inn, w, h, col, dlg, op, bare) { return '<div class="rw" style="width:' + (w + 2) + 'px;opacity:' + (op || 1) + '">' + (bare ? '' : '<div class="rw-t"><span>' + t + '</span><i>' + (dlg ? '✕' : '— ▢ ✕') + '</i></div>') + '<div class="rw-f" style="height:' + h + 'px;' + (col ? 'background:' + col : '') + '">' + inn + '</div></div>'; }
  function preview(c, code) {
    var a = base(c), b = base(c), ls = code.split('\n'), i; if (!draw(a)) return '';
    for (i = 0; i < ls.length; i++) if (!run(b, ls[i], D.by[c].i)) return '';
    if (/Height = /.test(code) && /ComboBox|Label/.test(c) && !/Layout/.test(code)) return '';   /* высоту держит сам компонент */
    var x = draw(a), y = draw(b); if (x === y) return '';
    return '<div class="rf-ba"><div><small>Было</small>' + x + '</div><div><small>Стало</small>' + y + '</div></div>';
  }

  /* ---------- страница ---------- */
  function hl(s) { return esc(s).replace(/(&quot;.*?&quot;|'[^']*')/g, '<em>$1</em>'); }
  function code(c, k, e) {
    var I = D.by[c].i; if (!e.x) return '';
    if (k !== 'e') return e.x.replace(/\$/g, I);
    return 'void __fastcall TForm1::' + (c === 'TForm' ? 'Form' : I) + e.n.slice(2) + '(' + e.a + ')\n{\n  ' + e.x.replace(/\$->/g, c === 'TForm' ? '' : I + '->') + '\n}';
  }
  function others(c, k, n) { return D.c.filter(function (o) { return o.n !== c && has(o.n, k, n); }).map(function (o) { return o.n; }); }
  function detail(c, k, e) {
    var cd = code(c, k, e), o = others(c, k, e.n), h = '<div class="rf-d">';
    if (e.d) h += '<p>' + esc(e.d) + '</p>';
    if (e.rt) h += '<p class="muted">В Object Inspector его нет, пишут только в коде.</p>';
    if (e.v) h += '<p class="rf-h">' + (/—/.test(e.v) ? 'Что можно написать' : 'Значения') + '</p><table class="tbl tbl-b rf-v"><tbody>' + e.v.split('; ').map(function (x) { var i = x.indexOf(' — '); return i < 0 ? '<tr><td colspan="2">' + esc(x) + '</td></tr>' : '<tr><td><code>' + esc(x.slice(0, i)) + '</code></td><td>' + esc(x.slice(i + 3)) + '</td></tr>'; }).join('') + '</tbody></table>';
    if (cd) h += '<p class="rf-h">Пример</p><pre>' + hl(cd) + '</pre>' + (k === 'e' ? '<p class="muted">Как создать: выдели ' + (c === 'TForm' ? 'форму' : D.by[c].i) + ', в Object Inspector открой вкладку Events, дважды щёлкни справа от ' + e.n + '.</p>' : '<p class="muted">Куда писать: ' + (c === 'TButton' || k === 'm' && e.n === 'Click' ? 'в OnClick другой кнопки.' : 'в OnClick любой кнопки.') + '</p>');
    if (e.r) h += '<p><b>Что будет.</b> ' + esc(e.r.replace(/\$/g, D.by[c].i)) + '</p>';
    if (cd && k !== 'e') h += preview(c, cd);
    if (e.t) h += '<p class="rf-tr"><b>Не путай.</b> ' + esc(e.t) + '</p>';
    if (!e.d && !cd) h += '<p class="muted">Редкое. Достаточно знать, что оно значит.</p>';
    if (o.length) h += '<p class="muted">Есть ещё у ' + o.length + ': ' + o.map(function (x) { return x.slice(1); }).join(', ') + '.</p>'; else h += '<p class="muted">Из компонентов справочника есть только у ' + c.slice(1) + '.</p>';
    return h + '</div>';
  }
  function row(c, k, e) {
    var on = cur.o === e.n;
    return '<div class="rf-r' + (on ? ' on' : '') + '"><button type="button" data-o="' + e.n + '" aria-expanded="' + on + '"><code>' + e.n + (k === 'm' ? '()' : '') + '</code><span>' + esc(e.s) + '</span><i>' + (on ? '−' : '+') + '</i></button>' + (on ? detail(c, k, e) : '') + '</div>';
  }
  var TRY = { TButton: 1, TBitBtn: 1, TSpeedButton: 1, TEdit: 1, TMemo: 1, TLabel: 1, TPanel: 1, TCheckBox: 1 };
  function rows(c, k) {
    var g = [[], [], []]; D.by[c][k].forEach(function (i) { var e = D.e[i]; g[!e.x ? 2 : k !== 'e' && others(c, k, e.n).length > 12 || /^(Name|Tag)$/.test(e.n) ? 1 : 0].push(e); });
    var T = c === 'TForm' ? 'Формы' : c.slice(1), N = [k === 'e' ? 'События ' + T : 'Главные для ' + T, 'Общие, как у многих', 'Редкие'], h = '';
    g.forEach(function (l, i) { if (l.length) { var op = i < 2 || l.some(function (e) { return e.n === cur.o; }); h += '<details class="rf-g"' + (op ? ' open' : '') + '><summary>' + N[i] + ' <span>' + l.length + '</span></summary>' + l.map(function (e) { return row(c, k, e); }).join('') + '</details>'; } });
    return h || '<p class="muted">' + (k === 'm' ? 'Своих методов, которые нужны для теста, нет.' : 'Нет.') + '</p>';
  }
  function found(q) {
    var s = q.toLowerCase(), seen = {}, r = [];
    D.c.forEach(function (c) { if (c.n.toLowerCase().indexOf(s) >= 0 || c.d.toLowerCase().indexOf(s) >= 0) r.push([c.n.toLowerCase() === s || c.n.toLowerCase() === 't' + s ? 0 : 3, c.n, 'p', null, c.n, c.d]); });
    D.c.forEach(function (c) { ['p', 'm', 'e'].forEach(function (k) { c[k].forEach(function (i) { if (seen[k + i]) return; var e = D.e[i], n = e.n.toLowerCase(); if (n.indexOf(s) >= 0 || e.s.toLowerCase().indexOf(s) >= 0) { seen[k + i] = 1; r.push([n === s ? 0 : n.indexOf(s) === 0 ? 1 : n.indexOf(s) > 0 ? 2 : 4, c.n, k, e.n, e.n + (k === 'm' ? '()' : '') + ' у ' + c.n.slice(1), e.s]); } }); }); });
    r.sort(function (a, b) { return a[0] - b[0]; });
    return r.length ? r.slice(0, 60).map(function (x) { return '<div class="rf-r"><button type="button" data-go="' + x[1] + '|' + x[2] + '|' + (x[3] || '') + '"><code>' + esc(x[4]) + '</code><span>' + esc(x[5]) + '</span><i>›</i></button></div>'; }).join('') : '<p class="muted">Ничего не нашлось. Попробуй часть слова, например «Mouse» или «цвет».</p>';
  }
  function main() {
    var c = D.by[cur.c], m = box.querySelector('.rf-main');
    box.querySelectorAll('[data-c]').forEach(function (b) { b.classList.toggle('on', !cur.q && b.getAttribute('data-c') === cur.c); });
    box.querySelector('#rfsel').value = cur.c;
    if (cur.q) { m.innerHTML = '<h4 class="h4">Найдено по «' + esc(cur.q) + '»</h4>' + found(cur.q); return; }
    var w = words && (words.c.length || words.m.length) ? '<div class="rf-w"><b>В этом вопросе:</b> ' + words.c.map(function (x) { return '<button type="button" data-go="' + x + '|p|">' + x.slice(1) + '</button>'; }).join('') + words.m.map(function (x) { return '<button type="button" data-go="' + x.join('|') + '">' + x[2] + '</button>'; }).join('') + '</div>' : '';
    m.innerHTML = w + '<h4 class="h4">' + c.n + ' <span class="muted">' + esc(c.d) + '</span></h4><p class="muted rf-an">Предки: ' + c.a.join(' → ') + '. В Builder: вкладка ' + c.t + '.</p>' +
      '<div class="rf-tabs">' + ['p', 'm', 'e'].map(function (k) { return '<button type="button" data-k="' + k + '"' + (cur.k === k ? ' class="on"' : '') + '>' + KN[k] + ' <span>' + c[k].length + '</span></button>'; }).join('') + '<small>' + KQ[cur.k] + '</small></div>' +
      (cur.k === 'e' && TRY[c.n] ? play(c.n) : '') + rows(c.n, cur.k);
    if (cur.k === 'e' && TRY[c.n]) bindPlay(c.n);
    var o = m.querySelector('.rf-r.on'); if (o) { var sc = box.querySelector('.rf-main'), r = o.getBoundingClientRect(), q = sc.getBoundingClientRect(); if (r.top < q.top || r.top > q.bottom - 200) sc.scrollTop += r.top - q.top - 10; }
  }

  /* ---------- «Попробуй сам»: какие события и в каком порядке приходят (порядок как в VCL 6) ---------- */
  function play(c) {
    var el = { TEdit: '<input class="rw-e" id="rfp" value="печатай тут">', TMemo: '<textarea class="rw-e rw-m" id="rfp">печатай тут</textarea>', TLabel: '<span class="rw-l" id="rfp">' + c.slice(1) + '1</span>', TPanel: '<div class="rw-p" id="rfp">Panel1</div>', TCheckBox: '<label id="rfp"><input type="checkbox"> CheckBox1</label>' }[c] || '<button type="button" class="rw-b" id="rfp"' + (c === 'TSpeedButton' ? ' tabindex="-1"' : '') + '>' + c.slice(1) + '1</button>';
    return '<div class="rf-play"><div><b>Попробуй сам</b><p class="muted">Щёлкай' + (c === 'TEdit' || c === 'TMemo' ? ', печатай, уходи из поля' : '') + ' и смотри, какие события приходят.</p><div class="rf-pl">' + el + '</div></div><ol id="rflog" aria-live="polite"><li class="muted">Тут появятся события</li></ol></div>';
  }
  function bindPlay(c) {
    var p = box.querySelector('#rfp'), lg = box.querySelector('#rflog'), mv = 0, dbl = 0, fresh = 1, down = 0, inp = p.querySelector('input') || p;
    function log(n, x) {
      if (!has(c, 'e', n)) return; if (fresh) { lg.innerHTML = ''; fresh = 0; }
      if (n === 'OnMouseMove' && mv) { mv++; lg.lastChild.innerHTML = '<code>OnMouseMove</code> ×' + mv + ' ' + esc(x); return; }
      mv = n === 'OnMouseMove' ? 1 : 0; var li = document.createElement('li'); li.innerHTML = '<code>' + n + '</code> ' + esc(x || ''); lg.appendChild(li); while (lg.children.length > 40) lg.removeChild(lg.firstChild); lg.scrollTop = 1e6;
    }
    var B = ['mbLeft', 'mbMiddle', 'mbRight'], xy = function (e) { var r = p.getBoundingClientRect(); return 'X=' + Math.round(e.clientX - r.left) + ', Y=' + Math.round(e.clientY - r.top); };
    p.addEventListener('mouseenter', function () { log('OnMouseEnter'); }); p.addEventListener('mouseleave', function () { log('OnMouseLeave'); });
    p.addEventListener('mousemove', function (e) { log('OnMouseMove', xy(e)); });
    p.addEventListener('mousedown', function (e) { dbl = e.button === 0 && e.detail % 2 === 0 && e.detail > 0 && c !== 'TSpeedButton' && has(c, 'e', 'OnDblClick'); var t = xy(e), b = B[e.button], d = dbl; down = 1; setTimeout(function () { if (d) log('OnDblClick'); log('OnMouseDown', b + ', ' + t); }, 0); });
    p.addEventListener('mouseup', function (e) { if (!down) return; down = 0; var t = B[e.button] + ', ' + xy(e), ck = e.button === 0 && !dbl; setTimeout(function () { if (c === 'TSpeedButton') { log('OnMouseUp', t); if (ck) log('OnClick'); return; } if (ck) log('OnClick'); log('OnMouseUp', t); }, 0); });
    p.addEventListener('contextmenu', function (e) { e.preventDefault(); log('OnContextPopup'); });
    inp.addEventListener('focus', function () { log('OnEnter'); }); inp.addEventListener('blur', function () { log('OnExit'); });
    inp.addEventListener('input', function () { log('OnChange'); });
    inp.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Tab' || (inp.tagName === 'BUTTON' && e.key === 'Enter')) return; log('OnKeyDown', e.key); if (e.key.length === 1 && !e.ctrlKey || /^(Enter|Escape|Backspace)$/.test(e.key)) log('OnKeyPress', e.key); });
    inp.addEventListener('keyup', function (e) { if (e.key === 'Tab') return; log('OnKeyUp', e.key); if (e.key === ' ' && (c === 'TButton' || c === 'TBitBtn' || c === 'TCheckBox')) log('OnClick', 'от Пробела'); });
  }

  function close() { if (box) box.remove(); box = null; document.documentElement.style.overflow = ''; }
  function open(q, c, k, n) {
    load().then(function () {
      if (box) close(); words = fromQ(q); cur.q = '';
      if (c) { cur.c = c; cur.k = k || 'p'; cur.o = n || null; } else if (words && words.m.length) { cur.c = words.m[0][0]; cur.k = words.m[0][1]; cur.o = null; } else if (words && words.c.length) { cur.c = words.c[0]; cur.o = null; }
      var tabs = {}; D.c.forEach(function (x) { (tabs[x.t] = tabs[x.t] || []).push(x); });
      box = document.createElement('div'); box.className = 'rf'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Справочник');
      box.innerHTML = '<div class="rf-box"><div class="rf-top"><b>Справочник C++Builder 6</b><input type="search" id="rfq" placeholder="Найти: OnChange, Caption, цвет" aria-label="Поиск по справочнику"><button type="button" class="btn btn-primary" data-x>Закрыть</button></div>' +
        '<select class="pick-sel rf-sel" id="rfsel" aria-label="Компонент">' + D.c.map(function (x) { return '<option value="' + x.n + '">' + x.n + ' — ' + esc(x.d) + '</option>'; }).join('') + '</select>' +
        '<div class="rf-in"><div class="rf-nav">' + Object.keys(tabs).map(function (t) { return '<small>' + t + '</small>' + tabs[t].map(function (x) { return '<button type="button" data-c="' + x.n + '" title="' + esc(x.d) + '">' + x.n.slice(1) + '</button>'; }).join(''); }).join('') + '</div><div class="rf-main"></div></div></div>';
      document.body.appendChild(box); document.documentElement.style.overflow = 'hidden'; main();
      box.querySelector('#rfsel').onchange = function () { cur.c = this.value; cur.o = null; main(); };
      box.querySelector('#rfq').oninput = function () { var v = this.value.trim(); clearTimeout(tick); tick = setTimeout(function () { if (box) { cur.q = v; main(); } }, 150); };
      box.onclick = function (e) {
        if (e.target === box) return close(); var b = e.target.closest('button'); if (!b) return; var a = function (n) { return b.getAttribute(n); };
        if (b.hasAttribute('data-x')) return close();
        if (a('data-c')) { cur.c = a('data-c'); cur.o = null; cur.q = ''; box.querySelector('#rfq').value = ''; main(); box.querySelector('.rf-main').scrollTop = 0; }
        else if (a('data-k')) { cur.k = a('data-k'); cur.o = null; main(); }
        else if (a('data-o')) { cur.o = cur.o === a('data-o') ? null : a('data-o'); main(); }
        else if (a('data-go')) { var g = a('data-go').split('|'); cur.c = g[0]; cur.k = g[1]; cur.o = g[2] || null; cur.q = ''; box.querySelector('#rfq').value = ''; main(); }
      };
      box.querySelector('#rfq').focus();
    }, function () { window.PT.toast('warn', 'Справочник не открылся', 'Проверь интернет и обнови страницу'); });
  }
  document.addEventListener('keydown', function (e) { if (box && e.key === 'Escape') { e.stopPropagation(); close(); } }, true);
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('[data-ref]')) return; e.preventDefault();
    var S = window.PT.S, t = S.T && !S.T.done ? S.T : null, x = t && !t.all ? t.it[t.i] : null;
    if (x && window.PTH && PTH.used) PTH.used('ref'); open(x && /^cpp/.test(S.s) ? x.q : null);
  });
  window.REF = { open: open, close: close, test: function () { return load().then(function () { var n = 0, ex = 0; D.c.forEach(function (c) { ['p', 'm', 'e'].forEach(function (k) { c[k].forEach(function (i) { var e = D.e[i]; ex++; detail(c.n, k, e); if (k !== 'e' && e.x && preview(c.n, code(c.n, k, e))) n++; }); }); }); return { entries: ex, previews: n }; }); } };
})();
