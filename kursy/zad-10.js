/* Практика к видеоурокам темы 10 (проект, форма, компоненты). Формат — в kursy/prak.js. */
(function () {
  var F = KZP.FORM, Z = window.KZ = window.KZ || {};
  /* помощники шагов: положить компонент, свойство, обработчик события с кодом */
  var drop = function (t, n, x, y, p, f) { return { a: 'drop', t: t, n: n, x: x, y: y, p: p || {}, f: f }; };
  var prop = function (n, p, v) { return { a: 'prop', n: n, p: p, v: v }; };
  var on = function (n, e, body) { return [{ a: 'ev', n: n, e: e }, { a: 'code', h: n + e.slice(2), body: body }]; };
  var flat = function () { return [].concat.apply([], arguments); };
  var byName = function (P, K, n) { return K.comps(P).filter(function (c) { return c.name === n; })[0]; };
  var named = function (P, K, n, t) { var c = byName(P, K, n); return !!c && (!t || c.type === t); };

  /* ---------- 10.1 проект, форма — это класс, первая кнопка ---------- */
  Z['tema10-chast1'] = {
    qt: 10, qre: /form|TForm|__published|__fastcall|Sender|handler|Unit1\.h|class|форм|обработчик/i,
    ex: {
      title: '«Откуда ты?» — Edit, Button, Label', project: F(380, 200, 'Откуда ты?'),
      cond: 'Порядок всегда один: <b>компоненты → свойства → обработчик → код → F9</b>. Сделаем: вводишь город, жмёшь кнопку — надпись отвечает.',
      steps: [
        { t: 'Кладу <b>TEdit</b> и сразу называю его <code>edtCity</code>.', why: 'Компонент кладут так: щелчок по значку в палитре, потом по форме.', do: [drop('TEdit', 'edtCity', 24, 24, { Text: '' })] },
        { t: '<b>TButton</b> <code>btnGo</code> с надписью «Ответить» и <b>TLabel</b> <code>lblOut</code>.', do: [drop('TButton', 'btnGo', 200, 22, { Caption: 'Ответить' }), drop('TLabel', 'lblOut', 24, 72, { Caption: '...' })] },
        { t: 'Смотрю <b>Unit1.h</b>: Builder сам записал компоненты в класс <code>TForm1</code> — это <b>указатели</b> (<code>TEdit *edtCity;</code>).', why: 'Форма — это класс TForm1, наследник TForm. Компоненты — его поля-указатели, поэтому к ним всегда <b>стрелка</b>.', do: [{ a: 'view', v: 'code', u: 'Unit1', file: 'h' }] },
        { t: 'Двойной щелчок по кнопке — обработчик <code>btnGoClick</code>. Пишу одну строку.', why: '<code>__fastcall</code> — обязательное слово у методов формы. <code>Sender</code> — кто вызвал событие (здесь кнопка).', do: on('btnGo', 'OnClick', 'lblOut->Caption = "Ты из города " + edtCity->Text + "!";') },
        { t: '<b>F9</b>, пишу «Алматы», жму кнопку.', do: [{ a: 'run', play: [{ c: 'edtCity', type: 'Алматы' }, { c: 'btnGo', click: 1 }] }] }
      ],
      end: 'Форма — класс, компоненты — указатели (стрелка), двойной щелчок — обработчик. Теперь сам!'
    },
    tasks: [
      { title: 'Привет по имени', project: F(380, 200),
        cond: 'На форме: <b>TEdit</b> <code>edtName</code>, <b>TButton</b> <code>btnGo</code>, <b>TLabel</b> <code>lblOut</code>. При нажатии надпись: <b>Привет, &lt;имя&gt;!</b>. Нажми 🧪 — программа сама введёт «Аня».',
        checks: [
          ['Есть edtName (TEdit), btnGo (TButton), lblOut (TLabel)', function (P, K) { return named(P, K, 'edtName', 'TEdit') && named(P, K, 'btnGo', 'TButton') && named(P, K, 'lblOut', 'TLabel'); }],
          ['Обработчик OnClick у btnGo', function (P, K) { var b = byName(P, K, 'btnGo'); return !!b && !!b.events.OnClick; }],
          ['В коде <code>edtName-&gt;Text</code> и <code>lblOut-&gt;Caption</code>', function (P, K) { return K.code(P, /lblOut\s*->\s*Caption\s*=[^;]*edtName\s*->\s*Text/); }],
          ['🧪 Аня → «Привет, Аня!»', function (P, K, ran, out) { return ran && /Привет, Аня!/.test(out); }]
        ],
        test: [{ c: 'edtName', type: 'Аня' }, { c: 'btnGo', click: 1 }],
        hint: 'Имя компонента задают в Object Inspector → <b>Name</b>. Строки склеивает <code>+</code>: <code>"Привет, " + edtName-&gt;Text + "!"</code>',
        sol: 'void __fastcall TForm1::btnGoClick(TObject *Sender)\n{\n    lblOut->Caption = "Привет, " + edtName->Text + "!";\n}',
        solSteps: flat([drop('TEdit', 'edtName', 24, 24, { Text: '' }), drop('TButton', 'btnGo', 200, 22, { Caption: 'Go' }), drop('TLabel', 'lblOut', 24, 72)], on('btnGo', 'OnClick', 'lblOut->Caption = "Привет, " + edtName->Text + "!";')),
        note: 'Text — то, что ввели в поле. Caption — текст надписи.' },
      { title: 'Имя и фамилия', project: F(380, 220), prev: 1,
        cond: 'Добавь второй <b>TEdit</b> <code>edtSurname</code>. Надпись: <b>Студент: &lt;фамилия&gt; &lt;имя&gt;</b> (фамилия первой, через пробел).',
        checks: [
          ['Есть edtName и edtSurname', function (P, K) { return named(P, K, 'edtName', 'TEdit') && named(P, K, 'edtSurname', 'TEdit'); }],
          ['Склейка: фамилия + " " + имя', function (P, K) { return K.code(P, /edtSurname\s*->\s*Text\s*\+\s*" "\s*\+\s*edtName\s*->\s*Text/); }],
          ['🧪 Аня Ким → «Студент: Ким Аня»', function (P, K, ran, out) { return ran && /Студент: Ким Аня/.test(out); }]
        ],
        test: [{ c: 'edtName', type: 'Аня' }, { c: 'edtSurname', type: 'Ким' }, { c: 'btnGo', click: 1 }],
        hint: 'Пробел — это тоже строка: <code>" "</code>.',
        sol: 'void __fastcall TForm1::btnGoClick(TObject *Sender)\n{\n    lblOut->Caption = "Студент: " + edtSurname->Text + " " + edtName->Text;\n}',
        solSteps: flat([drop('TEdit', 'edtName', 24, 24, { Text: '' }), drop('TEdit', 'edtSurname', 24, 56, { Text: '' }), drop('TButton', 'btnGo', 200, 22, { Caption: 'Go' }), drop('TLabel', 'lblOut', 24, 100)], on('btnGo', 'OnClick', 'lblOut->Caption = "Студент: " + edtSurname->Text + " " + edtName->Text;')) },
      { title: 'Кнопка «Очистить»', project: F(380, 220), prev: 1,
        cond: 'Добавь кнопку <code>btnClear</code> «Очистить»: она очищает оба поля методом <code>Clear()</code>, стирает надпись и ставит курсор в поле имени (<code>SetFocus()</code>).',
        checks: [
          ['Есть кнопка btnClear с OnClick', function (P, K) { var b = byName(P, K, 'btnClear'); return !!b && !!b.events.OnClick; }],
          ['<code>edtName-&gt;Clear()</code> и <code>edtSurname-&gt;Clear()</code>', function (P, K) { return K.code(P, /edtName\s*->\s*Clear\s*\(\s*\)/) && K.code(P, /edtSurname\s*->\s*Clear\s*\(\s*\)/); }],
          ['Надпись стёрта: <code>lblOut-&gt;Caption = ""</code>', function (P, K) { return K.code(P, /lblOut\s*->\s*Caption\s*=\s*""/); }],
          ['<code>edtName-&gt;SetFocus()</code>', function (P, K) { return K.code(P, /edtName\s*->\s*SetFocus\s*\(/); }],
          ['🧪 После «Очистить» надписи «Студент» нет', function (P, K, ran, out) { return ran && !/Студент:/.test(out); }]
        ],
        test: [{ c: 'edtName', type: 'Аня' }, { c: 'edtSurname', type: 'Ким' }, { c: 'btnGo', click: 1 }, { c: 'btnClear', click: 1 }],
        hint: '<code>Clear()</code> — метод (действие) поля. <code>SetFocus()</code> — поставить в поле курсор, чтобы сразу печатать.',
        sol: 'void __fastcall TForm1::btnClearClick(TObject *Sender)\n{\n    edtName->Clear();\n    edtSurname->Clear();\n    lblOut->Caption = "";\n    edtName->SetFocus();\n}',
        note: 'Свойство — «какой» (Text, Caption), метод — «что сделать» (Clear, SetFocus).' }
    ]
  };
  Z['tema10-chast1'].tasks[2].solSteps = Z['tema10-chast1'].tasks[1].solSteps.concat([drop('TButton', 'btnClear', 200, 54, { Caption: 'Очистить' })], on('btnClear', 'OnClick', 'edtName->Clear();\nedtSurname->Clear();\nlblOut->Caption = "";\nedtName->SetFocus();'));

  /* ---------- 10.2 Label, Edit, Button, StrToInt ---------- */
  var two = function (btn) { return [drop('TEdit', 'edtA', 24, 24, { Text: '' }), drop('TEdit', 'edtB', 24, 56, { Text: '' }), drop('TButton', btn, 200, 38, { Caption: '=' }), drop('TLabel', 'lblRes', 24, 100, { Caption: '?' })]; };
  Z['tema10-chast2'] = {
    qt: 10, qre: /StrToInt|IntToStr|StrToFloat|FloatToStr|FormatFloat|Caption|Text|Edit|Label|Button|Enabled|PasswordChar|MaxLength|ReadOnly/i,
    ex: {
      title: 'ловушка «2 + 3 = 23»', project: F(380, 200, 'Сумма'),
      cond: 'Сложим два числа из полей. Сначала «как есть» — и увидим ловушку, потом исправим через <code>StrToInt</code>.',
      steps: [
        { t: 'Два <b>TEdit</b> (<code>edtA</code>, <code>edtB</code>), кнопка «=» и надпись <code>lblRes</code>.', do: two('btnSum') },
        { t: 'Пишу «в лоб»: <code>edtA-&gt;Text + edtB-&gt;Text</code>.', do: on('btnSum', 'OnClick', 'lblRes->Caption = edtA->Text + edtB->Text;   // ?') },
        { t: 'Запуск: 2 и 3 → <b>23</b>!', why: 'Text — это <b>строка</b>. Плюс у строк — склейка: "2" + "3" = "23".', do: [{ a: 'run', play: [{ c: 'edtA', type: '2' }, { c: 'edtB', type: '3' }, { c: 'btnSum', click: 1 }] }] },
        { t: 'Исправляю: текст → число <code>StrToInt</code>, сумма, число → текст <code>IntToStr</code>.', why: 'Всё, что пришло из Edit, — текст. Считать можно только числа. Ответ в Caption — снова текст.', do: [{ a: 'stop' }, { a: 'fn', f: async function (s) { s.P.units.Unit1 = s.P.units.Unit1.replace('lblRes->Caption = edtA->Text + edtB->Text;   // ?', 'int a = StrToInt(edtA->Text);\n    int b = StrToInt(edtB->Text);\n    lblRes->Caption = IntToStr(a + b);'); s.view = 'code'; s.render(); } }] },
        { t: 'Запуск: 2 и 3 → <b>5</b>.', do: [{ a: 'run', play: [{ c: 'edtA', type: '2' }, { c: 'edtB', type: '3' }, { c: 'btnSum', click: 1 }] }] }
      ],
      end: 'Из Edit — StrToInt / StrToFloat, в Caption — IntToStr / FloatToStr / FormatFloat.'
    },
    tasks: [
      { title: 'Произведение', project: F(380, 200),
        cond: 'Поля <code>edtA</code>, <code>edtB</code>, кнопка <code>btnMul</code>, надпись <code>lblRes</code>. По кнопке: <b>Произведение: &lt;a·b&gt;</b>. 🧪 введёт 6 и 7.',
        checks: [
          ['Компоненты edtA, edtB, btnMul, lblRes', function (P, K) { return named(P, K, 'edtA') && named(P, K, 'edtB') && named(P, K, 'btnMul') && named(P, K, 'lblRes'); }],
          ['<code>StrToInt</code> для обоих полей', function (P, K) { return (K.all(P).match(/StrToInt\s*\(/g) || []).length >= 2; }],
          ['Ответ через <code>IntToStr</code>', function (P, K) { return K.code(P, /IntToStr\s*\(/); }],
          ['🧪 6 и 7 → «Произведение: 42»', function (P, K, ran, out) { return ran && /Произведение: 42/.test(out); }]
        ],
        test: [{ c: 'edtA', type: '6' }, { c: 'edtB', type: '7' }, { c: 'btnMul', click: 1 }],
        hint: '<code>lblRes-&gt;Caption = "Произведение: " + IntToStr(a * b);</code>',
        sol: 'void __fastcall TForm1::btnMulClick(TObject *Sender)\n{\n    int a = StrToInt(edtA->Text);\n    int b = StrToInt(edtB->Text);\n    lblRes->Caption = "Произведение: " + IntToStr(a * b);\n}',
        solSteps: flat(two('btnMul'), on('btnMul', 'OnClick', 'int a = StrToInt(edtA->Text);\nint b = StrToInt(edtB->Text);\nlblRes->Caption = "Произведение: " + IntToStr(a * b);')) },
      { title: 'Фаренгейт → Цельсий (дробные)', project: F(380, 200),
        cond: 'Поле <code>edtF</code>, кнопка <code>btnConv</code>, надпись <code>lblRes</code>. C = (F − 32) · 5 / 9. Число дробное — <code>StrToFloat</code>, ответ с одной цифрой после запятой — <code>FormatFloat("0.0", c)</code>. 🧪: 100 → <b>37,8</b>.',
        checks: [
          ['<code>StrToFloat(edtF-&gt;Text)</code>', function (P, K) { return K.code(P, /StrToFloat\s*\(\s*edtF\s*->\s*Text\s*\)/); }],
          ['Формула (F − 32) · 5 / 9', function (P, K) { return K.code(P, /-\s*32\s*\)\s*\*\s*5\s*\/\s*9|5\s*\/\s*9\.0|5\.0\s*\/\s*9/); }],
          ['<code>FormatFloat("0.0", …)</code>', function (P, K) { return K.code(P, /FormatFloat\s*\(\s*"0\.0"/); }],
          ['🧪 100 → 37,8', function (P, K, ran, out) { return ran && /37[,.]8/.test(out); }]
        ],
        test: [{ c: 'edtF', type: '100' }, { c: 'btnConv', click: 1 }],
        hint: 'Тип <code>double</code>. Ловушка: <code>5 / 9</code> в int даёт 0! Пиши <code>(f - 32) * 5 / 9</code> — слева уже double, и всё дробное.',
        sol: 'void __fastcall TForm1::btnConvClick(TObject *Sender)\n{\n    double f = StrToFloat(edtF->Text);\n    double c = (f - 32) * 5 / 9;\n    lblRes->Caption = FormatFloat("0.0", c) + " °C";\n}',
        solSteps: flat([drop('TEdit', 'edtF', 24, 24, { Text: '' }), drop('TButton', 'btnConv', 200, 22, { Caption: '→ °C' }), drop('TLabel', 'lblRes', 24, 72)], on('btnConv', 'OnClick', 'double f = StrToFloat(edtF->Text);\ndouble c = (f - 32) * 5 / 9;\nlblRes->Caption = FormatFloat("0.0", c) + " °C";')),
        note: 'В русской Windows дробные вводят через запятую: 36,6.' },
      { title: 'Деление без падений', project: F(380, 200),
        cond: 'Поля <code>edtA</code>, <code>edtB</code>, кнопка <code>btnDiv</code>, надпись <code>lblRes</code>. Ввод — через <code>StrToIntDef(…, 0)</code> (буквы не уронят программу). Если b = 0 — <code>ShowMessage("На ноль делить нельзя")</code>, иначе выведи <b>a / b</b> дробным (<code>FormatFloat("0.00", …)</code>). 🧪: 10 / 0.',
        checks: [
          ['<code>StrToIntDef(…, 0)</code>', function (P, K) { return K.code(P, /StrToIntDef\s*\([^)]*,\s*0\s*\)/); }],
          ['Проверка <code>if (b == 0)</code>', function (P, K) { return K.code(P, /if\s*\(\s*b\s*==\s*0\s*\)/); }],
          ['<code>ShowMessage</code> с предупреждением', function (P, K) { return K.code(P, /ShowMessage\s*\(/); }],
          ['🧪 10 и 0 → сообщение «нельзя»', function (P, K, ran, out) { return ran && /нельзя/.test(out); }]
        ],
        test: [{ c: 'edtA', type: '10' }, { c: 'edtB', type: '0' }, { c: 'btnDiv', click: 1 }],
        hint: '<code>if (b == 0) { ShowMessage("…"); return; }</code> — <b>return</b> выходит из обработчика. Дробный ответ: <code>(double)a / b</code>.',
        sol: 'void __fastcall TForm1::btnDivClick(TObject *Sender)\n{\n    int a = StrToIntDef(edtA->Text, 0);\n    int b = StrToIntDef(edtB->Text, 0);\n    if (b == 0)\n    {\n        ShowMessage("На ноль делить нельзя");\n        return;\n    }\n    lblRes->Caption = FormatFloat("0.00", (double)a / b);\n}',
        solSteps: flat(two('btnDiv'), on('btnDiv', 'OnClick', 'int a = StrToIntDef(edtA->Text, 0);\nint b = StrToIntDef(edtB->Text, 0);\nif (b == 0)\n{\n    ShowMessage("На ноль делить нельзя");\n    return;\n}\nlblRes->Caption = FormatFloat("0.00", (double)a / b);')),
        note: 'Деление на ноль — ошибка во время выполнения. Хорошая программа проверяет ввод заранее.' }
    ]
  };

  /* ---------- 10.3 Memo, ListBox, ComboBox ---------- */
  Z['tema10-chast3'] = {
    qt: 10, qre: /Memo|Lines|ListBox|ComboBox|Items|ItemIndex|Add|Strings|Count|Sorted|список/i,
    ex: {
      title: 'выбор города в ListBox + журнал в Memo', project: F(420, 240, 'Города'),
      cond: '<b>ListBox</b> — выбор из списка (Items, ItemIndex). <b>Memo</b> — много строк (Lines). Щёлкнешь по городу — он появится в надписи и запишется в журнал.',
      steps: [
        { t: '<b>TListBox</b>: в свойстве <b>Items</b> — строки (в Builder каждая с новой строки, здесь через |).', do: [drop('TListBox', 'lstCity', 24, 24, { Items: 'Алматы|Астана|Шымкент' })] },
        { t: '<b>TLabel</b> <code>lblCity</code> и <b>TMemo</b> <code>memLog</code> для журнала.', do: [drop('TLabel', 'lblCity', 170, 28, { Caption: 'Выбери город' }), drop('TMemo', 'memLog', 170, 60, { Lines: '' })] },
        { t: 'Событие <b>OnClick</b> у списка: берём номер выбранной строки <code>ItemIndex</code>.', why: 'Нумерация с нуля. <b>-1</b> — ничего не выбрано: тогда Strings[-1] упадёт, поэтому проверяем.', do: on('lstCity', 'OnClick', 'int i = lstCity->ItemIndex;\nif (i == -1) return;\nAnsiString c = lstCity->Items->Strings[i];\nlblCity->Caption = "Город: " + c;\nmemLog->Lines->Add(c);   // строка в конец Memo') },
        { t: 'Запуск: щёлкаю Астану, потом Шымкент.', why: '<code>Lines-&gt;Add</code> — в конец Memo, <code>Items-&gt;Strings[i]</code> — строка номер i.', do: [{ a: 'run', play: [{ wait: 300 }] }, { a: 'fn', f: async function (s, fast) { var g = function (i) { var e = s.$.run.querySelector('[data-c="lstCity"] [data-i="' + i + '"]'); if (e) e.click(); }; g(1); await BSim.wait(fast ? 0 : 900); g(2); } }] }
      ],
      end: 'Memo → Lines (Add, Clear, Count). ListBox/ComboBox → Items + ItemIndex (−1 = ничего).'
    },
    tasks: [
      { title: 'Список покупок в Memo', project: F(400, 240),
        cond: '<b>TEdit</b> <code>edtItem</code>, кнопка <code>btnAdd</code>, <b>TMemo</b> <code>memList</code>. «Добавить» кладёт текст поля в конец Memo и очищает поле. 🧪 добавит «молоко» и «хлеб».',
        checks: [
          ['Есть edtItem, btnAdd, memList (TMemo)', function (P, K) { return named(P, K, 'edtItem') && named(P, K, 'btnAdd') && named(P, K, 'memList', 'TMemo'); }],
          ['<code>memList-&gt;Lines-&gt;Add(edtItem-&gt;Text)</code>', function (P, K) { return K.code(P, /memList\s*->\s*Lines\s*->\s*Add\s*\(\s*edtItem\s*->\s*Text\s*\)/); }],
          ['Поле очищается', function (P, K) { return K.code(P, /edtItem\s*->\s*Clear\s*\(|edtItem\s*->\s*Text\s*=\s*""/); }],
          ['🧪 В Memo: молоко, хлеб', function (P, K, ran, out) { return ran && K.out(out, ['молоко', 'хлеб']); }]
        ],
        test: [{ c: 'edtItem', type: 'молоко' }, { c: 'btnAdd', click: 1 }, { c: 'edtItem', type: 'хлеб' }, { c: 'btnAdd', click: 1 }],
        hint: 'Цепочка стрелок: Memo → его Lines → метод Add.',
        sol: 'void __fastcall TForm1::btnAddClick(TObject *Sender)\n{\n    memList->Lines->Add(edtItem->Text);\n    edtItem->Clear();\n}',
        solSteps: flat([drop('TEdit', 'edtItem', 24, 24, { Text: '' }), drop('TButton', 'btnAdd', 200, 22, { Caption: 'Добавить' }), drop('TMemo', 'memList', 24, 64, { Lines: '' })], on('btnAdd', 'OnClick', 'memList->Lines->Add(edtItem->Text);\nedtItem->Clear();')) },
      { title: 'Что выбрали в ListBox', project: F(400, 240),
        cond: '<b>TListBox</b> <code>lstFood</code> с Items: <b>Плов|Бешбармак|Манты</b>, надпись <code>lblRes</code>. По щелчку по строке: <b>Вы выбрали: …</b>. Не забудь проверку <code>ItemIndex == -1</code>. 🧪 щёлкнет «Манты».',
        checks: [
          ['lstFood — ListBox с тремя блюдами', function (P, K) { var c = byName(P, K, 'lstFood'); return !!c && c.type === 'TListBox' && /Плов/.test(BSim.propOf(c, 'Items')) && /Манты/.test(BSim.propOf(c, 'Items')); }],
          ['Обработчик OnClick у lstFood', function (P, K) { var c = byName(P, K, 'lstFood'); return !!c && !!c.events.OnClick; }],
          ['Проверка <code>ItemIndex == -1</code>', function (P, K) { return K.code(P, /ItemIndex/) && K.code(P, /==\s*-1|<\s*0|>=\s*0|!=\s*-1/); }],
          ['<code>Items-&gt;Strings[…]</code>', function (P, K) { return K.code(P, /Items\s*->\s*Strings\s*\[/); }],
          ['🧪 «Вы выбрали: Манты»', function (P, K, ran, out) { return ran && /Вы выбрали: Манты/.test(out); }]
        ],
        test: [{ c: 'lstFood', item: 2 }],
        hint: 'Items пишется в Object Inspector (здесь через |). Код как в примере: номер → проверка → Strings[номер].',
        sol: 'void __fastcall TForm1::lstFoodClick(TObject *Sender)\n{\n    int i = lstFood->ItemIndex;\n    if (i == -1) return;          // ничего не выбрано\n    lblRes->Caption = "Вы выбрали: " + lstFood->Items->Strings[i];\n}',
        solSteps: flat([drop('TListBox', 'lstFood', 24, 24, { Items: 'Плов|Бешбармак|Манты' }), drop('TLabel', 'lblRes', 170, 28)], on('lstFood', 'OnClick', 'int i = lstFood->ItemIndex;\nif (i == -1) return;\nlblRes->Caption = "Вы выбрали: " + lstFood->Items->Strings[i];')) },
      { title: 'ComboBox меняет цвет формы', project: F(400, 220),
        cond: '<b>TComboBox</b> <code>cbColor</code> с Items: <b>Красный|Зелёный|Синий</b>. В событии <b>OnChange</b> через <code>switch (cbColor-&gt;ItemIndex)</code> поменяй цвет формы (<code>Color = clRed</code> …) и выведи в <code>lblRes</code> <b>Цвет: …</b>. 🧪 выберет «Зелёный».',
        checks: [
          ['cbColor — ComboBox с тремя цветами', function (P, K) { var c = byName(P, K, 'cbColor'); return !!c && c.type === 'TComboBox' && /Зел/.test(BSim.propOf(c, 'Items')); }],
          ['Обработчик OnChange', function (P, K) { var c = byName(P, K, 'cbColor'); return !!c && !!c.events.OnChange; }],
          ['<code>switch (cbColor-&gt;ItemIndex)</code> с case 0, 1, 2', function (P, K) { return K.code(P, /switch\s*\(\s*cbColor\s*->\s*ItemIndex\s*\)[\s\S]*case\s+0[\s\S]*case\s+1[\s\S]*case\s+2/); }],
          ['<code>Color = clRed / clGreen / clBlue</code>', function (P, K) { return K.code(P, /Color\s*=\s*clRed/) && K.code(P, /Color\s*=\s*cl(Green|Lime)/) && K.code(P, /Color\s*=\s*clBlue/); }],
          ['🧪 «Цвет: Зелёный»', function (P, K, ran, out) { return ran && /Цвет: Зел/.test(out); }]
        ],
        test: [{ c: 'cbColor', pick: 1 }],
        hint: 'У каждого case — <b>break;</b>, иначе выполнится и следующий. Внутри обработчика формы <code>Color</code> — это цвет самой формы.',
        sol: 'void __fastcall TForm1::cbColorChange(TObject *Sender)\n{\n    switch (cbColor->ItemIndex)\n    {\n        case 0: Color = clRed;   break;\n        case 1: Color = clGreen; break;\n        case 2: Color = clBlue;  break;\n    }\n    lblRes->Caption = "Цвет: " + cbColor->Items->Strings[cbColor->ItemIndex];\n}',
        solSteps: flat([drop('TComboBox', 'cbColor', 24, 24, { Items: 'Красный|Зелёный|Синий' }), drop('TLabel', 'lblRes', 24, 70)], on('cbColor', 'OnChange', 'switch (cbColor->ItemIndex)\n{\n    case 0: Color = clRed;   break;\n    case 1: Color = clGreen; break;\n    case 2: Color = clBlue;  break;\n}\nlblRes->Caption = "Цвет: " + cbColor->Items->Strings[cbColor->ItemIndex];')),
        note: 'У ComboBox главное событие — OnChange (выбор поменялся).' }
    ]
  };

  /* ---------- 10.4 CheckBox, RadioGroup, Panel, Timer ---------- */
  Z['tema10-chast4'] = {
    qt: 10, qre: /CheckBox|Checked|Radio|RadioGroup|Panel|GroupBox|Image|Picture|Timer|Interval|OnTimer|Align|флажок|таймер/i,
    ex: {
      title: 'размер пиццы — RadioGroup и CheckBox', project: F(420, 230, 'Пицца'),
      cond: 'RadioGroup — выбрать <b>один</b> вариант (ItemIndex). CheckBox — «да/нет» (Checked). Посчитаем цену.',
      steps: [
        { t: '<b>TRadioGroup</b> <code>rgSize</code>: Items — размеры, ItemIndex = 0 (выбран первый).', why: 'Из группы можно выбрать только один — поэтому это «переключатели».', do: [drop('TRadioGroup', 'rgSize', 24, 16, { Caption: 'Размер', Items: 'Маленькая|Средняя|Большая', ItemIndex: '0' })] },
        { t: '<b>TCheckBox</b> <code>chkCheese</code> «Двойной сыр», кнопка и надпись.', do: [drop('TCheckBox', 'chkCheese', 230, 24, { Caption: 'Двойной сыр' }), drop('TButton', 'btnPrice', 230, 56, { Caption: 'Цена' }), drop('TLabel', 'lblRes', 230, 100)] },
        { t: 'Код: <code>switch</code> по ItemIndex, и если флажок стоит — +500.', why: '<code>Checked</code> — true/false. Его удобно сразу ставить в if.', do: on('btnPrice', 'OnClick', 'int p = 0;\nswitch (rgSize->ItemIndex)\n{\n    case 0: p = 2000; break;\n    case 1: p = 3000; break;\n    case 2: p = 4000; break;\n}\nif (chkCheese->Checked) p = p + 500;\nlblRes->Caption = "Цена: " + IntToStr(p) + " тг";') },
        { t: 'Запуск: «Средняя» + сыр → <b>3500 тг</b>.', do: [{ a: 'run', play: [{ c: 'rgSize', pick: 1 }, { c: 'chkCheese', check: 1 }, { c: 'btnPrice', click: 1 }] }] }
      ],
      end: 'CheckBox → Checked. RadioGroup → ItemIndex + switch. Timer → Interval + OnTimer.'
    },
    tasks: [
      { title: 'Галочка «Согласен»', project: F(380, 200),
        cond: '<b>TCheckBox</b> <code>chkAgree</code> «Согласен с правилами», кнопка <code>btnNext</code> «Далее» с <b>Enabled = false</b> и надпись <code>lblRes</code>. В OnClick флажка: <code>btnNext-&gt;Enabled = chkAgree-&gt;Checked;</code>. «Далее» пишет <b>Продолжаем!</b>. 🧪 поставит галочку и нажмёт «Далее».',
        checks: [
          ['btnNext в инспекторе: Enabled = false', function (P, K) { var b = byName(P, K, 'btnNext'); return !!b && BSim.propOf(b, 'Enabled') === 'false'; }],
          ['OnClick у chkAgree: <code>Enabled = …Checked</code>', function (P, K) { return K.code(P, /btnNext\s*->\s*Enabled\s*=\s*chkAgree\s*->\s*Checked/); }],
          ['«Далее» пишет «Продолжаем!»', function (P, K) { return K.code(P, /Продолжаем/); }],
          ['🧪 Галочка → кнопка ожила → «Продолжаем!»', function (P, K, ran, out) { return ran && /Продолжаем!/.test(out); }]
        ],
        test: [{ c: 'chkAgree', check: 1 }, { c: 'btnNext', click: 1 }],
        hint: 'Одной строкой: что в флажке (true/false), то и в Enabled кнопки.',
        sol: 'void __fastcall TForm1::chkAgreeClick(TObject *Sender)\n{\n    btnNext->Enabled = chkAgree->Checked;\n}\nvoid __fastcall TForm1::btnNextClick(TObject *Sender)\n{\n    lblRes->Caption = "Продолжаем!";\n}',
        solSteps: flat([drop('TCheckBox', 'chkAgree', 24, 24, { Caption: 'Согласен с правилами' }), drop('TButton', 'btnNext', 24, 60, { Caption: 'Далее', Enabled: 'false' }), drop('TLabel', 'lblRes', 24, 100)], on('chkAgree', 'OnClick', 'btnNext->Enabled = chkAgree->Checked;'), on('btnNext', 'OnClick', 'lblRes->Caption = "Продолжаем!";')) },
      { title: 'Напиток по выбору', project: F(400, 220),
        cond: '<b>TRadioGroup</b> <code>rgDrink</code> с Items <b>Чай|Кофе|Сок</b>, кнопка <code>btnPrice</code>, надпись <code>lblRes</code>. Цены: чай 200, кофе 300, сок 250. Выведи <b>Цена: …</b>, а если ничего не выбрано (ItemIndex = −1) — <b>Выберите напиток</b>. 🧪 выберет «Кофе».',
        checks: [
          ['rgDrink — RadioGroup (Чай, Кофе, Сок)', function (P, K) { var c = byName(P, K, 'rgDrink'); return !!c && c.type === 'TRadioGroup' && /Кофе/.test(BSim.propOf(c, 'Items')); }],
          ['<code>switch (rgDrink-&gt;ItemIndex)</code>', function (P, K) { return K.code(P, /switch\s*\(\s*rgDrink\s*->\s*ItemIndex\s*\)/); }],
          ['Случай «ничего не выбрано» (<code>default</code> или −1)', function (P, K) { return K.code(P, /default\s*:|ItemIndex\s*==\s*-1|ItemIndex\s*<\s*0/); }],
          ['🧪 Кофе → «Цена: 300»', function (P, K, ran, out) { return ran && /Цена: 300/.test(out); }]
        ],
        test: [{ c: 'rgDrink', pick: 1 }, { c: 'btnPrice', click: 1 }],
        hint: '<code>default:</code> в switch срабатывает, если ни один case не подошёл — как раз для −1.',
        sol: 'void __fastcall TForm1::btnPriceClick(TObject *Sender)\n{\n    switch (rgDrink->ItemIndex)\n    {\n        case 0: lblRes->Caption = "Цена: 200"; break;\n        case 1: lblRes->Caption = "Цена: 300"; break;\n        case 2: lblRes->Caption = "Цена: 250"; break;\n        default: lblRes->Caption = "Выберите напиток";\n    }\n}',
        solSteps: flat([drop('TRadioGroup', 'rgDrink', 24, 16, { Caption: 'Напиток', Items: 'Чай|Кофе|Сок' }), drop('TButton', 'btnPrice', 230, 24, { Caption: 'Цена' }), drop('TLabel', 'lblRes', 230, 64)], on('btnPrice', 'OnClick', 'switch (rgDrink->ItemIndex)\n{\n    case 0: lblRes->Caption = "Цена: 200"; break;\n    case 1: lblRes->Caption = "Цена: 300"; break;\n    case 2: lblRes->Caption = "Цена: 250"; break;\n    default: lblRes->Caption = "Выберите напиток";\n}')) },
      { title: 'Обратный отсчёт на таймере', project: F(380, 200),
        cond: '<b>TLabel</b> <code>lblCount</code> с Caption = <b>3</b>, <b>TTimer</b> <code>tmr</code> с Interval = <b>1000</b>. В <b>OnTimer</b>: число в надписи уменьшается на 1; когда стало 0 — надпись <b>Старт!</b> и таймер выключается (<code>tmr-&gt;Enabled = false</code>). 🧪 подождёт 4 секунды.',
        checks: [
          ['Таймер tmr, Interval = 1000', function (P, K) { var c = byName(P, K, 'tmr'); return !!c && c.type === 'TTimer' && BSim.propOf(c, 'Interval') === '1000'; }],
          ['Обработчик OnTimer', function (P, K) { var c = byName(P, K, 'tmr'); return !!c && !!c.events.OnTimer; }],
          ['Выключение: <code>tmr-&gt;Enabled = false</code>', function (P, K) { return K.code(P, /tmr\s*->\s*Enabled\s*=\s*false/); }],
          ['🧪 Через 3 секунды — «Старт!»', function (P, K, ran, out) { return ran && /Старт!/.test(out); }]
        ],
        test: [{ wait: 4200 }],
        hint: 'Число из надписи: <code>int n = StrToInt(lblCount-&gt;Caption) - 1;</code> Таймер — невидимый компонент (вкладка System).',
        sol: 'void __fastcall TForm1::tmrTimer(TObject *Sender)\n{\n    int n = StrToInt(lblCount->Caption) - 1;\n    if (n > 0) lblCount->Caption = IntToStr(n);\n    else\n    {\n        lblCount->Caption = "Старт!";\n        tmr->Enabled = false;\n    }\n}',
        solSteps: flat([drop('TLabel', 'lblCount', 40, 40, { Caption: '3', FontSize: '20' }), drop('TTimer', 'tmr', 300, 20, { Interval: '1000' })], on('tmr', 'OnTimer', 'int n = StrToInt(lblCount->Caption) - 1;\nif (n > 0) lblCount->Caption = IntToStr(n);\nelse\n{\n    lblCount->Caption = "Старт!";\n    tmr->Enabled = false;\n}')),
        note: 'Interval 1000 мс = 1 секунда. OnTimer — единственное событие таймера.' }
    ]
  };

  /* ---------- 10.5 калькулятор, две формы, кнопки из кода ---------- */
  Z['tema10-chast5'] = {
    qt: 10, qre: /Show|ShowModal|ModalResult|Form2|new TButton|Parent|Owner|Sender|FormatFloat|модальн|форм/i,
    ex: {
      title: 'кнопки, созданные кодом', project: F(420, 240, 'Кнопки из кода'),
      cond: 'Нажимаешь «Создать» — на панели появляется новая кнопка. Нажимаешь созданную — надпись говорит, какую нажали (<code>Sender</code>).',
      steps: [
        { t: 'Кнопка <code>btnAdd</code> «Создать», панель <code>pnl</code> (контейнер) и надпись <code>lblRes</code>.', do: [drop('TButton', 'btnAdd', 16, 16, { Caption: 'Создать' }), drop('TPanel', 'pnl', 16, 56, { Caption: '' }), prop('pnl', 'Width', '380'), prop('pnl', 'Height', '110'), drop('TLabel', 'lblRes', 120, 20, { Caption: '...' })] },
        { t: 'Свой обработчик <code>DynClick</code> для всех новых кнопок: через <code>Sender</code> узнаём, кого нажали.', why: 'Sender — объект, который вызвал событие. Приводим его к TButton*, чтобы взять Caption.', do: [{ a: 'code', u: 'Unit1', after: '    : TForm(Owner)\n{\n}', text: '//---------------------------------------------------------------------------\nvoid __fastcall TForm1::DynClick(TObject *Sender)\n{\n    TButton *b = (TButton*)Sender;     // кто нажат\n    lblRes->Caption = "Нажата: " + b->Caption;\n}' }] },
        { t: 'В «Создать»: <code>new TButton(this)</code>, <b>Parent</b>, место, надпись и <b>OnClick</b>.', why: '<b>Owner</b> (this — форма) потом сам удалит кнопку. <b>Parent</b> — где её видно. Без Parent кнопка есть в памяти, но не на экране!', do: [].concat([{ a: 'code', u: 'Unit1', after: 'TForm1 *Form1;', text: 'int cnt = 0;      // сколько кнопок уже создали' }], on('btnAdd', 'OnClick', 'cnt++;\nTButton *b = new TButton(this);        // Owner — форма\nb->Parent = pnl;                       // Parent — где видно\nb->Left = 8 + (cnt - 1) * 90;\nb->Top = 8;\nb->Caption = "Кнопка " + IntToStr(cnt);\nb->OnClick = DynClick;')) },
        { t: 'Запуск: создаю две кнопки и жму вторую.', do: [{ a: 'run', play: [{ c: 'btnAdd', click: 1 }, { c: 'btnAdd', click: 1 }, { wait: 300 }] }, { a: 'fn', f: async function (s) { var bs = s.$.run.querySelectorAll('[data-c="pnl"] button'); if (bs[1]) bs[1].click(); } }] }
      ],
      end: 'new TButton(this) + Parent + OnClick. Owner удаляет, Parent показывает. Sender — кто вызвал событие.'
    },
    tasks: [
      { title: 'Калькулятор скидки', project: F(400, 220),
        cond: 'Поля <code>edtPrice</code> (цена) и <code>edtDisc</code> (скидка в %), кнопка <code>btnCalc</code>, надпись <code>lblRes</code>. Итог = цена − цена·скидка/100, с двумя знаками (<code>FormatFloat("0.00", …)</code>). Если скидка больше 50 — цвет надписи красный (<code>lblRes-&gt;Font-&gt;Color = clRed</code>). 🧪: 2000 и 15 → <b>1700,00</b>.',
        checks: [
          ['<code>StrToFloat</code> для цены и скидки', function (P, K) { return (K.all(P).match(/StrToFloat\s*\(/g) || []).length >= 2; }],
          ['<code>FormatFloat("0.00", …)</code>', function (P, K) { return K.code(P, /FormatFloat\s*\(\s*"0\.00"/); }],
          ['<code>if (… &gt; 50)</code> → <code>Font-&gt;Color = clRed</code>', function (P, K) { return K.code(P, /if\s*\([^)]*>\s*50\s*\)[\s\S]*Font\s*->\s*Color\s*=\s*clRed/); }],
          ['🧪 2000 и 15 → 1700,00', function (P, K, ran, out) { return ran && /1700[,.]00/.test(out); }]
        ],
        test: [{ c: 'edtPrice', type: '2000' }, { c: 'edtDisc', type: '15' }, { c: 'btnCalc', click: 1 }],
        hint: 'Как в калькуляторе ИМТ из ролика: читаем дробные, считаем, if меняет цвет, FormatFloat красиво печатает.',
        sol: 'void __fastcall TForm1::btnCalcClick(TObject *Sender)\n{\n    double price = StrToFloat(edtPrice->Text);\n    double d = StrToFloat(edtDisc->Text);\n    double total = price - price * d / 100;\n    lblRes->Caption = "Итого: " + FormatFloat("0.00", total);\n    if (d > 50) lblRes->Font->Color = clRed;\n    else lblRes->Font->Color = clBlack;\n}',
        solSteps: flat([drop('TEdit', 'edtPrice', 24, 24, { Text: '' }), drop('TEdit', 'edtDisc', 24, 56, { Text: '' }), drop('TButton', 'btnCalc', 200, 38, { Caption: 'Посчитать' }), drop('TLabel', 'lblRes', 24, 100)], on('btnCalc', 'OnClick', 'double price = StrToFloat(edtPrice->Text);\ndouble d = StrToFloat(edtDisc->Text);\ndouble total = price - price * d / 100;\nlblRes->Caption = "Итого: " + FormatFloat("0.00", total);\nif (d > 50) lblRes->Font->Color = clRed;\nelse lblRes->Font->Color = clBlack;')) },
      { title: 'Вторая форма показывает имя', project: F(380, 200),
        cond: 'На Form1: <code>edtName</code> и кнопка <code>btnOpen</code>. <b>File → New → Form</b> — появится Form2: положи на неё <b>TLabel</b> <code>lblHi</code>. Подключи заголовок (<b>File → Include Unit Hdr</b>). По кнопке: <code>Form2-&gt;lblHi-&gt;Caption = "Привет, " + edtName-&gt;Text;</code> и <code>Form2-&gt;ShowModal();</code>. 🧪 введёт «Дана».',
        checks: [
          ['Есть Form2 с надписью lblHi', function (P, K) { return K.forms(P, 2) && K.comps(P, 'TLabel', 'Form2').some(function (c) { return c.name === 'lblHi'; }); }],
          ['В Unit1.cpp подключён <code>#include "Unit2.h"</code>', function (P) { return /#include\s+"Unit2\.h"/.test(P.units.Unit1 || ''); }],
          ['<code>Form2-&gt;lblHi-&gt;Caption = …</code>', function (P, K) { return K.code(P, /Form2\s*->\s*lblHi\s*->\s*Caption\s*=/); }],
          ['<code>Form2-&gt;ShowModal()</code>', function (P, K) { return K.code(P, /Form2\s*->\s*ShowModal\s*\(/); }],
          ['🧪 Вторая форма: «Привет, Дана»', function (P, K, ran, out) { return ran && /Привет, Дана/.test(out); }]
        ],
        test: [{ c: 'edtName', type: 'Дана' }, { c: 'btnOpen', click: 1 }],
        hint: 'К компоненту другой формы — через неё: <b>Form2 → lblHi → Caption</b>. ShowModal — окно-диалог: пока открыто, первая форма заблокирована.',
        sol: '//===== Unit1.cpp\n#include "Unit2.h"\n...\nvoid __fastcall TForm1::btnOpenClick(TObject *Sender)\n{\n    Form2->lblHi->Caption = "Привет, " + edtName->Text;\n    Form2->ShowModal();\n}',
        solSteps: flat([drop('TEdit', 'edtName', 24, 24, { Text: '' }), drop('TButton', 'btnOpen', 200, 22, { Caption: 'Открыть' }), { a: 'newform' }, drop('TLabel', 'lblHi', 24, 30, {}, 'Form2'), { a: 'incl', u: 'Unit1', h: 'Unit2' }], on('btnOpen', 'OnClick', 'Form2->lblHi->Caption = "Привет, " + edtName->Text;\nForm2->ShowModal();')),
        note: 'Show — окна рядом, код идёт дальше. ShowModal — диалог, код ждёт закрытия и получает ModalResult (mrOk / mrCancel).' },
      { title: 'Сколько кнопок — столько кнопок', project: F(420, 240),
        cond: 'Поле <code>edtN</code>, кнопка <code>btnMake</code>, панель <code>pnl</code>. По кнопке создай на панели <b>N</b> кнопок с надписями 1, 2, … N (в цикле <code>for</code>, <code>new TButton(this)</code>, <b>Parent = pnl</b>). 🧪: N = 3.',
        checks: [
          ['<code>new TButton(this)</code> внутри цикла <code>for</code>', function (P, K) { return K.code(P, /for\s*\([\s\S]*new\s+TButton\s*\(\s*this\s*\)/); }],
          ['<code>-&gt;Parent = pnl</code>', function (P, K) { return K.code(P, /->\s*Parent\s*=\s*pnl/); }],
          ['Надпись через <code>IntToStr</code>', function (P, K) { return K.code(P, /->\s*Caption\s*=\s*IntToStr\s*\(/); }],
          ['🧪 На панели кнопки 1, 2, 3', function (P, K, ran, out) { return ran && K.out(out, ['1', '2', '3']); }]
        ],
        test: [{ c: 'edtN', type: '3' }, { c: 'btnMake', click: 1 }],
        hint: 'Чтобы кнопки не легли друг на друга: <code>b-&gt;Left = 8 + i * 50;</code> и ширина <code>b-&gt;Width = 44;</code>',
        sol: 'void __fastcall TForm1::btnMakeClick(TObject *Sender)\n{\n    int n = StrToInt(edtN->Text);\n    for (int i = 0; i < n; i++)\n    {\n        TButton *b = new TButton(this);\n        b->Parent = pnl;\n        b->Left = 8 + i * 50;\n        b->Top = 8;\n        b->Width = 44;\n        b->Caption = IntToStr(i + 1);\n    }\n}',
        solSteps: flat([drop('TEdit', 'edtN', 16, 16, { Text: '' }), drop('TButton', 'btnMake', 180, 14, { Caption: 'Создать' }), drop('TPanel', 'pnl', 16, 56, { Caption: '' }), prop('pnl', 'Width', '380'), prop('pnl', 'Height', '100')], on('btnMake', 'OnClick', 'int n = StrToInt(edtN->Text);\nfor (int i = 0; i < n; i++)\n{\n    TButton *b = new TButton(this);\n    b->Parent = pnl;\n    b->Left = 8 + i * 50;\n    b->Top = 8;\n    b->Width = 44;\n    b->Caption = IntToStr(i + 1);\n}')),
        note: 'Owner = this — форма сама удалит кнопки при закрытии, delete писать не нужно.' }
    ]
  };

  /* ---------- 10.6 разбор задач: конвертер, список дел, две формы ---------- */
  Z['tema10-chast6'] = {
    qt: 10, qre: /ItemIndex|Items|Trim|SetFocus|ShowModal|Form2|switch|default|GUI|ComboBox|ListBox|Delete|Clear/i,
    ex: {
      title: 'список дел: Trim, Add, Delete', project: F(420, 240, 'Список дел'),
      cond: 'Поле, три кнопки и ListBox. Пустое дело не добавляем (<code>Trim</code>), удаляем только выбранное (<code>ItemIndex &gt;= 0</code>).',
      steps: [
        { t: 'Компоненты: <code>edtTask</code>, <code>btnAdd</code>, <code>btnDel</code>, <code>lstTasks</code>.', do: [drop('TEdit', 'edtTask', 16, 16, { Text: '' }), drop('TButton', 'btnAdd', 180, 14, { Caption: 'Добавить' }), drop('TButton', 'btnDel', 270, 14, { Caption: 'Удалить' }), drop('TListBox', 'lstTasks', 16, 56)] },
        { t: '«Добавить»: <code>Trim</code> убирает пробелы по краям — если пусто, выходим.', why: 'Иначе в список попадут «пустые» дела из одних пробелов.', do: on('btnAdd', 'OnClick', 'if (edtTask->Text.Trim() == "") return;\nlstTasks->Items->Add(edtTask->Text);\nedtTask->Clear();\nedtTask->SetFocus();') },
        { t: '«Удалить»: только если что-то выбрано.', why: 'ItemIndex = −1 — ничего не выбрано. Delete(−1) уронил бы программу.', do: on('btnDel', 'OnClick', 'int i = lstTasks->ItemIndex;\nif (i >= 0) lstTasks->Items->Delete(i);') },
        { t: 'Запуск: «Учить C++», пробелы (не добавятся), «Сдать лабу».', do: [{ a: 'run', play: [{ c: 'edtTask', type: 'Учить C++' }, { c: 'btnAdd', click: 1 }, { c: 'edtTask', type: '   ' }, { c: 'btnAdd', click: 1 }, { c: 'edtTask', type: 'Сдать лабу' }, { c: 'btnAdd', click: 1 }] }] }
      ],
      end: 'Пустой ввод — Trim. Ничего не выбрано — −1. Это любимые проверки на лабах.'
    },
    tasks: [
      { title: 'Конвертер валют', project: F(420, 220),
        cond: '<code>edtSum</code> (тенге), <b>TComboBox</b> <code>cbCur</code> с Items <b>USD|EUR|RUB</b>, кнопка <code>btnConv</code>, надпись <code>lblRes</code>. Курс через <code>switch (cbCur-&gt;ItemIndex)</code>: 500, 550, 6. <code>default:</code> — <b>Выберите валюту</b> и <code>return</code>. Ответ с двумя знаками и названием валюты. 🧪: 1000 → USD.',
        checks: [
          ['<code>switch (cbCur-&gt;ItemIndex)</code>', function (P, K) { return K.code(P, /switch\s*\(\s*cbCur\s*->\s*ItemIndex\s*\)/); }],
          ['<code>default:</code> с <code>return</code>', function (P, K) { return K.code(P, /default\s*:[\s\S]*return/); }],
          ['Ответ через <code>FormatFloat("0.00", …)</code>', function (P, K) { return K.code(P, /FormatFloat\s*\(\s*"0\.00"/); }],
          ['🧪 1000 тенге → 2,00 USD', function (P, K, ran, out) { return ran && /2[,.]00 USD/.test(out); }]
        ],
        test: [{ c: 'edtSum', type: '1000' }, { c: 'cbCur', pick: 0 }, { c: 'btnConv', click: 1 }],
        hint: 'Название валюты: <code>cbCur-&gt;Items-&gt;Strings[cbCur-&gt;ItemIndex]</code>.',
        sol: 'void __fastcall TForm1::btnConvClick(TObject *Sender)\n{\n    double sum = StrToFloat(edtSum->Text), rate;\n    switch (cbCur->ItemIndex)\n    {\n        case 0: rate = 500; break;\n        case 1: rate = 550; break;\n        case 2: rate = 6;   break;\n        default: ShowMessage("Выберите валюту"); return;\n    }\n    lblRes->Caption = FormatFloat("0.00", sum / rate) + " " + cbCur->Items->Strings[cbCur->ItemIndex];\n}',
        solSteps: flat([drop('TEdit', 'edtSum', 16, 16, { Text: '' }), drop('TComboBox', 'cbCur', 16, 50, { Items: 'USD|EUR|RUB' }), drop('TButton', 'btnConv', 200, 30, { Caption: 'Перевести' }), drop('TLabel', 'lblRes', 16, 100)], on('btnConv', 'OnClick', 'double sum = StrToFloat(edtSum->Text), rate;\nswitch (cbCur->ItemIndex)\n{\n    case 0: rate = 500; break;\n    case 1: rate = 550; break;\n    case 2: rate = 6;   break;\n    default: ShowMessage("Выберите валюту"); return;\n}\nlblRes->Caption = FormatFloat("0.00", sum / rate) + " " + cbCur->Items->Strings[cbCur->ItemIndex];')) },
      { title: 'Список дел + «Очистить всё» + счётчик', project: F(440, 240),
        cond: 'Повтори список дел из примера (<code>edtTask</code>, <code>btnAdd</code>, <code>btnDel</code>, <code>lstTasks</code>, с Trim и проверкой −1) и добавь: кнопку <code>btnClear</code> (<code>Items-&gt;Clear()</code>) и надпись <code>lblCount</code>: <b>Дел: N</b> — обновляется после каждого действия (<code>Items-&gt;Count</code>). 🧪 добавит «а», пробелы, «б».',
        checks: [
          ['Trim: пустое не добавляется', function (P, K) { return K.code(P, /Trim\s*\(\s*\)\s*==\s*""/); }],
          ['Удаление только при <code>ItemIndex &gt;= 0</code>', function (P, K) { return K.code(P, /ItemIndex[\s\S]{0,60}(>=\s*0|!=\s*-1|>\s*-1)[\s\S]{0,80}Delete/) || K.code(P, /(>=\s*0|!=\s*-1)[\s\S]{0,60}Items\s*->\s*Delete/); }],
          ['<code>lstTasks-&gt;Items-&gt;Clear()</code>', function (P, K) { return K.code(P, /lstTasks\s*->\s*Items\s*->\s*Clear\s*\(/); }],
          ['Счётчик через <code>Items-&gt;Count</code>', function (P, K) { return K.code(P, /Items\s*->\s*Count/); }],
          ['🧪 «Дел: 2»', function (P, K, ran, out) { return ran && /Дел: 2/.test(out); }]
        ],
        test: [{ c: 'edtTask', type: 'а' }, { c: 'btnAdd', click: 1 }, { c: 'edtTask', type: '   ' }, { c: 'btnAdd', click: 1 }, { c: 'edtTask', type: 'б' }, { c: 'btnAdd', click: 1 }],
        hint: 'Чтобы не писать подсчёт три раза, сделай метод формы или просто повтори строку <code>lblCount-&gt;Caption = "Дел: " + IntToStr(lstTasks-&gt;Items-&gt;Count);</code> в конце каждого обработчика.',
        sol: 'void __fastcall TForm1::btnAddClick(TObject *Sender)\n{\n    if (edtTask->Text.Trim() == "") return;\n    lstTasks->Items->Add(edtTask->Text);\n    edtTask->Clear();\n    edtTask->SetFocus();\n    lblCount->Caption = "Дел: " + IntToStr(lstTasks->Items->Count);\n}\nvoid __fastcall TForm1::btnDelClick(TObject *Sender)\n{\n    int i = lstTasks->ItemIndex;\n    if (i >= 0) lstTasks->Items->Delete(i);\n    lblCount->Caption = "Дел: " + IntToStr(lstTasks->Items->Count);\n}\nvoid __fastcall TForm1::btnClearClick(TObject *Sender)\n{\n    lstTasks->Items->Clear();\n    lblCount->Caption = "Дел: 0";\n}',
        solSteps: flat([drop('TEdit', 'edtTask', 16, 16, { Text: '' }), drop('TButton', 'btnAdd', 170, 14, { Caption: 'Добавить' }), drop('TButton', 'btnDel', 250, 14, { Caption: 'Удалить' }), drop('TButton', 'btnClear', 330, 14, { Caption: 'Очистить' }), drop('TListBox', 'lstTasks', 16, 56), drop('TLabel', 'lblCount', 170, 60, { Caption: 'Дел: 0' })],
          on('btnAdd', 'OnClick', 'if (edtTask->Text.Trim() == "") return;\nlstTasks->Items->Add(edtTask->Text);\nedtTask->Clear();\nedtTask->SetFocus();\nlblCount->Caption = "Дел: " + IntToStr(lstTasks->Items->Count);'),
          on('btnDel', 'OnClick', 'int i = lstTasks->ItemIndex;\nif (i >= 0) lstTasks->Items->Delete(i);\nlblCount->Caption = "Дел: " + IntToStr(lstTasks->Items->Count);'),
          on('btnClear', 'OnClick', 'lstTasks->Items->Clear();\nlblCount->Caption = "Дел: 0";')) },
      { title: 'Вход: вторая форма-приветствие', project: F(380, 200),
        cond: 'Form1: <code>edtLogin</code>, кнопка <code>btnLogin</code>. Если логин пустой (Trim) — <code>ShowMessage("Введите логин")</code>. Иначе Form2 (надпись <code>lblWelcome</code> и кнопка <code>btnOk</code> «ОК») показывает <b>Welcome, &lt;логин&gt;!</b> модально. Кнопка «ОК» на Form2 закрывает её: <code>Close();</code>. 🧪 введёт «admin».',
        checks: [
          ['Form2 с lblWelcome и btnOk', function (P, K) { return K.forms(P, 2) && K.comps(P, null, 'Form2').some(function (c) { return c.name === 'lblWelcome'; }) && K.comps(P, null, 'Form2').some(function (c) { return c.name === 'btnOk'; }); }],
          ['Проверка пустого логина с <code>Trim</code>', function (P, K) { return K.code(P, /edtLogin\s*->\s*Text\s*\.\s*Trim\s*\(\s*\)\s*==\s*""/); }],
          ['<code>Form2-&gt;lblWelcome-&gt;Caption = …</code> и <code>ShowModal()</code>', function (P, K) { return K.code(P, /Form2\s*->\s*lblWelcome\s*->\s*Caption\s*=/) && K.code(P, /Form2\s*->\s*ShowModal\s*\(/); }],
          ['«ОК» на Form2: <code>Close();</code>', function (P, K) { return /btnOkClick[\s\S]*Close\s*\(\s*\)/.test(P.units.Unit2 || ''); }],
          ['🧪 «Welcome, admin!»', function (P, K, ran, out) { return ran && /Welcome, admin!/.test(out); }]
        ],
        test: [{ c: 'edtLogin', type: 'admin' }, { c: 'btnLogin', click: 1 }],
        hint: 'Обработчик кнопки на Form2 пишется в Unit2.cpp (двойной щелчок по кнопке на Form2). В настоящем Builder вместо Close() можно поставить кнопке ModalResult = mrOk — форма закроется сама и ShowModal вернёт mrOk.',
        sol: '//===== Unit1.cpp\n#include "Unit2.h"\nvoid __fastcall TForm1::btnLoginClick(TObject *Sender)\n{\n    if (edtLogin->Text.Trim() == "")\n    {\n        ShowMessage("Введите логин");\n        return;\n    }\n    Form2->lblWelcome->Caption = "Welcome, " + edtLogin->Text + "!";\n    Form2->ShowModal();\n}\n//===== Unit2.cpp\nvoid __fastcall TForm2::btnOkClick(TObject *Sender)\n{\n    Close();\n}',
        solSteps: flat([drop('TEdit', 'edtLogin', 24, 24, { Text: '' }), drop('TButton', 'btnLogin', 200, 22, { Caption: 'Войти' }), { a: 'newform' }, drop('TLabel', 'lblWelcome', 24, 24, {}, 'Form2'), drop('TButton', 'btnOk', 24, 70, { Caption: 'ОК' }, 'Form2')], on('btnOk', 'OnClick', 'Close();'), [{ a: 'incl', u: 'Unit1', h: 'Unit2' }], on('btnLogin', 'OnClick', 'if (edtLogin->Text.Trim() == "")\n{\n    ShowMessage("Введите логин");\n    return;\n}\nForm2->lblWelcome->Caption = "Welcome, " + edtLogin->Text + "!";\nForm2->ShowModal();')),
        note: 'Чужая форма — через неё: Form2->lblWelcome. И не забудь #include "Unit2.h".' }
    ]
  };
})();
