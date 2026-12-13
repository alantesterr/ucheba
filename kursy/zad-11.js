/* Практика к видеоурокам темы 11 (свойства, методы и события формы). Формат — в kursy/prak.js. */
(function () {
  var F = KZP.FORM, Z = window.KZ = window.KZ || {};
  var drop = function (t, n, x, y, p, f) { return { a: 'drop', t: t, n: n, x: x, y: y, p: p || {}, f: f }; };
  var prop = function (n, p, v) { return { a: 'prop', n: n, p: p, v: v }; };
  /* обработчик: у компонента — имя+событие (btnGoClick), у формы — Form+событие (FormCreate) */
  var on = function (n, e, body) { var h = (/^Form\d$/.test(n) ? 'Form' : n) + e.slice(2); return [{ a: 'ev', n: n, e: e }, { a: 'code', h: h, body: body }]; };
  var flat = function () { return [].concat.apply([], arguments); };
  var byName = function (P, K, n) { return K.comps(P).filter(function (c) { return c.name === n; })[0]; };
  var named = function (P, K, n, t) { var c = byName(P, K, n); return !!c && (!t || c.type === t); };
  var fp = function (P, p) { var f = (P.forms || [])[0] || {}; return String((f.props || {})[p] || ''); };
  var fev = function (P, e) { var f = (P.forms || [])[0] || {}; return !!(f.events || {})[e]; };

  /* ---------- 11.1 свойство, метод, событие ---------- */
  Z['tema11-chast1'] = {
    qt: 11, qre: /propert|method|event|свойств|метод|событ|Width|Caption|Show|Close|OnClick/i,
    ex: {
      title: 'кнопка «Больше»: все три вещи сразу', project: F(380, 200, 'Свойства'),
      cond: '<b>Свойство</b> — «какой» (Width, Color): читаем и присваиваем. <b>Метод</b> — «что сделать» (Clear(), Show()): вызываем со скобками. <b>Событие</b> — «когда» (OnClick): пишем обработчик.',
      steps: [
        { t: 'Кнопка <code>btnBig</code> «Больше», поле <code>edtNote</code> и надпись <code>lblInfo</code>.', do: [drop('TButton', 'btnBig', 24, 24, { Caption: 'Больше' }), drop('TEdit', 'edtNote', 140, 26, { Text: 'заметка' }), drop('TLabel', 'lblInfo', 24, 72, { Caption: '...' })] },
        { t: '<b>Событие</b>: двойной щелчок по кнопке — обработчик OnClick.', why: 'Событие не «делают», на него <b>отвечают</b>: VCL сама вызовет этот метод, когда кнопку нажмут.', do: [{ a: 'ev', n: 'btnBig', e: 'OnClick' }] },
        { t: '<b>Свойства</b> меняем присваиванием: ширина +50, цвет, надпись. <b>Метод</b> — со скобками: <code>edtNote-&gt;Clear()</code>.', why: 'Пишем просто <code>Width</code>, без Form1-&gt;: обработчик — метод класса формы, и Width тут — ширина <b>этой</b> формы (this-&gt;Width).', do: [{ a: 'code', h: 'btnBigClick', body: 'Width = Width + 50;                  // свойство: присвоили\nColor = clSkyBlue;                   // свойство\nedtNote->Clear();                    // метод: вызвали со скобками\nlblInfo->Caption = "Ширина: " + IntToStr(Width);\nif (Width > 500) btnBig->Enabled = false;' }] },
        { t: 'Запуск: жмём три раза. На третий ширина 530 — кнопка выключилась.', why: 'Свойство VCL — не просто переменная: присвоил Color — форма сразу перерисовалась.', do: [{ a: 'run', play: [{ c: 'btnBig', click: 1 }, { c: 'btnBig', click: 1 }, { c: 'btnBig', click: 1 }] }] }
      ],
      end: 'Свойство — существительное (ширина), метод — глагол (очистить), событие — «когда…» (нажали).'
    },
    tasks: [
      { title: 'Шире на 40', project: F(360, 200),
        cond: 'Кнопка <code>btnWide</code> и надпись <code>lblInfo</code>. При каждом нажатии форма становится шире на 40, а надпись пишет <b>Ширина: N</b>. 🧪 нажмёт 2 раза (форма 360 → 440).',
        checks: [
          ['Есть btnWide и lblInfo', function (P, K) { return named(P, K, 'btnWide', 'TButton') && named(P, K, 'lblInfo', 'TLabel'); }],
          ['Свойство меняем присваиванием: <code>Width = Width + 40</code>', function (P, K) { return K.code(P, /Width\s*(=\s*Width\s*\+|\+=)\s*40/); }],
          ['🧪 «Ширина: 440»', function (P, K, ran, out) { return ran && /Ширина: 440/.test(out); }]
        ],
        test: [{ c: 'btnWide', click: 1 }, { c: 'btnWide', click: 1 }],
        hint: '<code>Width</code> без стрелки — ширина своей формы. В текст — через <code>IntToStr(Width)</code>.',
        sol: 'void __fastcall TForm1::btnWideClick(TObject *Sender)\n{\n    Width = Width + 40;\n    lblInfo->Caption = "Ширина: " + IntToStr(Width);\n}',
        solSteps: flat([drop('TButton', 'btnWide', 24, 24, { Caption: 'Шире' }), drop('TLabel', 'lblInfo', 24, 72)], on('btnWide', 'OnClick', 'Width = Width + 40;\nlblInfo->Caption = "Ширина: " + IntToStr(Width);')) },
      { title: 'Шире и уже, с пределами', project: F(360, 200), prev: 1,
        cond: 'Добавь кнопку <code>btnNarrow</code> «Уже» (−40). «Шире» выключается, когда ширина больше 480; «Уже» — когда меньше 320. Каждая кнопка снова включает другую. 🧪: 4 раза «Шире».',
        checks: [
          ['Есть btnWide и btnNarrow', function (P, K) { return named(P, K, 'btnWide') && named(P, K, 'btnNarrow'); }],
          ['<code>Width - 40</code> в «Уже»', function (P, K) { return K.code(P, /Width\s*(=\s*Width\s*-|-=)\s*40/); }],
          ['Выключение через <code>Enabled = false</code>', function (P, K) { return K.code(P, /btnWide\s*->\s*Enabled\s*=\s*(false|Width\s*<=)/) || K.code(P, /btnWide\s*->\s*Enabled\s*=/); }],
          ['🧪 После 4 нажатий кнопка «Шире» выключена', function (P, K, ran, out, S) { var b = S && S.$ && S.$.run.querySelector('[data-c="btnWide"] button'); return ran && /Ширина: (5\d\d|4[89]\d)/.test(out) && (!S || (b && b.disabled)); }]
        ],
        test: [{ c: 'btnWide', click: 1 }, { c: 'btnWide', click: 1 }, { c: 'btnWide', click: 1 }, { c: 'btnWide', click: 1 }],
        hint: 'Можно одной строкой: <code>btnWide-&gt;Enabled = Width &lt;= 480;</code> — условие уже true/false.',
        sol: 'void __fastcall TForm1::btnWideClick(TObject *Sender)\n{\n    Width = Width + 40;\n    lblInfo->Caption = "Ширина: " + IntToStr(Width);\n    btnWide->Enabled = Width <= 480;\n    btnNarrow->Enabled = true;\n}\nvoid __fastcall TForm1::btnNarrowClick(TObject *Sender)\n{\n    Width = Width - 40;\n    lblInfo->Caption = "Ширина: " + IntToStr(Width);\n    btnNarrow->Enabled = Width >= 320;\n    btnWide->Enabled = true;\n}',
        solSteps: flat([drop('TButton', 'btnWide', 24, 24, { Caption: 'Шире' }), drop('TButton', 'btnNarrow', 120, 24, { Caption: 'Уже' }), drop('TLabel', 'lblInfo', 24, 72)], on('btnWide', 'OnClick', 'Width = Width + 40;\nlblInfo->Caption = "Ширина: " + IntToStr(Width);\nbtnWide->Enabled = Width <= 480;\nbtnNarrow->Enabled = true;'), on('btnNarrow', 'OnClick', 'Width = Width - 40;\nlblInfo->Caption = "Ширина: " + IntToStr(Width);\nbtnNarrow->Enabled = Width >= 320;\nbtnWide->Enabled = true;')) },
      { title: 'Разложи по полочкам', project: F(380, 200),
        cond: 'Кнопка <code>btnGo</code>, поле <code>edtName</code>, надпись <code>lblRes</code>. В OnClick: 1) <b>свойство</b>: <code>edtName-&gt;Color = clYellow</code>; 2) <b>метод</b>: <code>edtName-&gt;Clear()</code> и <code>edtName-&gt;SetFocus()</code>; 3) надпись <b>Готово</b>. Напиши рядом комментарии: где свойство, где метод.',
        checks: [
          ['Свойство: <code>edtName-&gt;Color = clYellow</code>', function (P, K) { return K.code(P, /edtName\s*->\s*Color\s*=\s*clYellow/); }],
          ['Методы: <code>Clear()</code> и <code>SetFocus()</code>', function (P, K) { return K.code(P, /edtName\s*->\s*Clear\s*\(\s*\)/) && K.code(P, /edtName\s*->\s*SetFocus\s*\(\s*\)/); }],
          ['Есть комментарии <code>//</code> в обработчике', function (P) { return /btnGoClick[\s\S]*\/\/[\s\S]*\/\//.test(P.units.Unit1 || ''); }],
          ['🧪 «Готово»', function (P, K, ran, out) { return ran && /Готово/.test(out); }]
        ],
        test: [{ c: 'edtName', type: 'Ерлан' }, { c: 'btnGo', click: 1 }],
        hint: 'Тестовый вопрос «что это: Show, Width, OnClick?» — Show() метод, Width свойство, OnClick событие.',
        sol: 'void __fastcall TForm1::btnGoClick(TObject *Sender)   // обработчик события OnClick\n{\n    edtName->Color = clYellow;   // свойство\n    edtName->Clear();            // метод\n    edtName->SetFocus();         // метод\n    lblRes->Caption = "Готово";  // свойство\n}',
        solSteps: flat([drop('TButton', 'btnGo', 200, 22, { Caption: 'Go' }), drop('TEdit', 'edtName', 24, 24, { Text: '' }), drop('TLabel', 'lblRes', 24, 72)], on('btnGo', 'OnClick', 'edtName->Color = clYellow;   // свойство\nedtName->Clear();            // метод\nedtName->SetFocus();         // метод\nlblRes->Caption = "Готово";  // свойство')) }
    ]
  };

  /* ---------- 11.2 главные свойства формы, Visible и Enabled ---------- */
  Z['tema11-chast2'] = {
    qt: 11, qre: /Caption|Position|BorderStyle|BorderIcons|WindowState|FormStyle|AlphaBlend|Visible|Enabled|KeyPreview|ClientWidth|poScreenCenter|bsDialog|bsSingle/i,
    ex: {
      title: 'Visible или Enabled — ловушка с экзамена', project: F(380, 200, 'Свойства формы'),
      cond: 'Сначала свойства формы в Object Inspector, потом две кнопки: одна исчезает (<b>Visible</b>), другая сереет (<b>Enabled</b>).',
      steps: [
        { t: 'Форма: <b>Caption</b> — заголовок окна, <b>Position</b> = <code>poScreenCenter</code> — откроется по центру экрана, <b>BorderStyle</b> = <code>bsSingle</code> — размер не тянется.', why: 'Это свойства <b>времени проектирования</b>: заданы в инспекторе, сохраняются в .dfm.', do: [prop('Form1', 'Caption', 'Главное окно'), prop('Form1', 'Position', 'poScreenCenter'), prop('Form1', 'BorderStyle', 'bsSingle')] },
        { t: 'Две кнопки-«жертвы» и кнопка-«пульт».', do: [drop('TButton', 'btnA', 24, 24, { Caption: 'Я исчезну' }), drop('TButton', 'btnB', 140, 24, { Caption: 'Я посерею' }), drop('TButton', 'btnGo', 24, 80, { Caption: 'Нажми' })] },
        { t: 'Код: <code>btnA-&gt;Visible = false</code>, <code>btnB-&gt;Enabled = false</code>.', why: 'Visible = false — компонента <b>не видно совсем</b>. Enabled = false — он <b>на месте</b>, но серый и не реагирует.', do: on('btnGo', 'OnClick', 'btnA->Visible = false;   // исчезла совсем\nbtnB->Enabled = false;   // на месте, но серая\nCaption = "Сравни!";') },
        { t: 'Запуск и нажатие.', do: [{ a: 'run', play: [{ c: 'btnGo', click: 1 }] }] }
      ],
      end: 'Caption — заголовок, Position — где откроется, BorderStyle — рамка. Visible — видно ли, Enabled — работает ли.'
    },
    tasks: [
      { title: 'Окно-диалог в инспекторе', project: F(360, 200),
        cond: 'Только мышкой, без кода. У формы: <b>Caption</b> = «Анкета», <b>Position</b> = <code>poScreenCenter</code>, <b>BorderStyle</b> = <code>bsDialog</code>, <b>Color</b> = <code>clCream</code>. Запусти.',
        checks: [
          ['Caption формы «Анкета»', function (P) { return /Анкета/.test(fp(P, 'Caption')); }],
          ['Position = poScreenCenter', function (P) { return fp(P, 'Position') === 'poScreenCenter'; }],
          ['BorderStyle = bsDialog', function (P) { return fp(P, 'BorderStyle') === 'bsDialog'; }],
          ['Color = clCream', function (P) { return fp(P, 'Color') === 'clCream'; }],
          ['Запусти (F9)', function (P, K, ran) { return ran; }]
        ],
        hint: 'Щёлкни по пустому месту формы — в инспекторе появятся её свойства. bsDialog — рамка диалога: размер не меняется, нет «свернуть».',
        sol: '// Form1 в Object Inspector:\n// Caption = Анкета\n// Position = poScreenCenter\n// BorderStyle = bsDialog\n// Color = clCream',
        solSteps: [prop('Form1', 'Caption', 'Анкета'), prop('Form1', 'Position', 'poScreenCenter'), prop('Form1', 'BorderStyle', 'bsDialog'), prop('Form1', 'Color', 'clCream')] },
      { title: 'Показать / спрятать', project: F(380, 200),
        cond: 'Надпись <code>lblSecret</code> «Секрет: 42» с <b>Visible = false</b> (в инспекторе). Кнопка <code>btnShow</code>: если надпись спрятана — показывает её и пишет на кнопке «Спрятать», иначе прячет и пишет «Показать». 🧪 нажмёт один раз.',
        checks: [
          ['lblSecret в инспекторе: Visible = false', function (P, K) { var c = byName(P, K, 'lblSecret'); return !!c && BSim.propOf(c, 'Visible') === 'false'; }],
          ['Переключение: <code>lblSecret-&gt;Visible = !lblSecret-&gt;Visible</code> или if', function (P, K) { return K.code(P, /lblSecret\s*->\s*Visible\s*=\s*!\s*lblSecret\s*->\s*Visible/) || K.code(P, /if\s*\(\s*!?\s*lblSecret\s*->\s*Visible/); }],
          ['Надпись кнопки меняется', function (P, K) { return K.code(P, /btnShow\s*->\s*Caption\s*=/); }],
          ['🧪 После нажатия на кнопке «Спрятать»', function (P, K, ran, out) { return ran && /Спрятать/.test(out); }]
        ],
        test: [{ c: 'btnShow', click: 1 }],
        hint: '<code>!</code> — «не»: <code>!true</code> = false. Подпись кнопки — тернарным: <code>lblSecret-&gt;Visible ? "Спрятать" : "Показать"</code>.',
        sol: 'void __fastcall TForm1::btnShowClick(TObject *Sender)\n{\n    lblSecret->Visible = !lblSecret->Visible;\n    btnShow->Caption = lblSecret->Visible ? "Спрятать" : "Показать";\n}',
        solSteps: flat([drop('TLabel', 'lblSecret', 24, 72, { Caption: 'Секрет: 42', Visible: 'false' }), drop('TButton', 'btnShow', 24, 24, { Caption: 'Показать' })], on('btnShow', 'OnClick', 'lblSecret->Visible = !lblSecret->Visible;\nbtnShow->Caption = lblSecret->Visible ? "Спрятать" : "Показать";')) },
      { title: 'Настройка окна из кода (OnCreate)', project: F(360, 200),
        cond: 'То же, что в задаче 1, но <b>кодом</b> — в событии формы <b>OnCreate</b> (вкладка Events у Form1): <code>Caption = "Анкета"</code>, <code>Color = clCream</code>, <code>Width = 420</code>. Добавь надпись <code>lblInfo</code>, где OnCreate напишет <b>Размер: 420</b>.',
        checks: [
          ['Обработчик <b>OnCreate</b> у формы', function (P) { return fev(P, 'OnCreate'); }],
          ['<code>Caption = …</code>, <code>Color = …</code>, <code>Width = 420</code>', function (P, K) { return K.code(P, /FormCreate[\s\S]*Caption\s*=/) && K.code(P, /FormCreate[\s\S]*Color\s*=/) && K.code(P, /Width\s*=\s*420/); }],
          ['🧪 «Размер: 420»', function (P, K, ran, out) { return ran && /Размер: 420/.test(out); }]
        ],
        test: [{ wait: 200 }],
        hint: 'OnCreate срабатывает один раз при запуске — тут делают начальные настройки. Внутри просто <code>Caption</code> — это заголовок формы.',
        sol: 'void __fastcall TForm1::FormCreate(TObject *Sender)\n{\n    Caption = "Анкета";\n    Color = clCream;\n    Width = 420;\n    lblInfo->Caption = "Размер: " + IntToStr(Width);\n}',
        solSteps: flat([drop('TLabel', 'lblInfo', 24, 30)], on('Form1', 'OnCreate', 'Caption = "Анкета";\nColor = clCream;\nWidth = 420;\nlblInfo->Caption = "Размер: " + IntToStr(Width);')),
        note: 'Design time (инспектор) и run time (код) — два способа задать одно и то же свойство.' }
    ]
  };

  /* ---------- 11.3 свойства только для чтения и методы ---------- */
  Z['tema11-chast3'] = {
    qt: 11, qre: /ComponentCount|ControlCount|Components|ClassName|read.?only|Show|ShowModal|Hide|Close|SetFocus|Repaint|BringToFront|Terminate|только для чтения|метод/i,
    ex: {
      title: 'перечислим компоненты формы', project: F(420, 240, 'Компоненты'),
      cond: '<b>ComponentCount</b> и <b>Components[i]</b> есть только в коде (в инспекторе их нет) и только для чтения. <b>ClassName()</b> — метод: вернёт имя класса.',
      steps: [
        { t: 'Кнопка <code>btnList</code>, Memo <code>memOut</code>, надпись <code>lblTitle</code>.', do: [drop('TButton', 'btnList', 16, 16, { Caption: 'Список' }), drop('TMemo', 'memOut', 16, 56, { Lines: '' }), drop('TLabel', 'lblTitle', 120, 20, { Caption: 'Компоненты формы' })] },
        { t: 'Сначала очищаем Memo и пишем, сколько компонентов принадлежит форме.', why: 'Форма — <b>владелец</b> (Owner) всего, что на ней лежит. ComponentCount считает VCL сама.', do: on('btnList', 'OnClick', 'memOut->Lines->Clear();\nmemOut->Lines->Add("Всего: " + IntToStr(ComponentCount));') },
        { t: 'Цикл: имя и класс каждого.', why: '<code>Components[i]</code> — i-й компонент. <code>ClassName()</code> — метод, поэтому скобки.', do: [{ a: 'code', u: 'Unit1', after: 'memOut->Lines->Add("Всего: " + IntToStr(ComponentCount));', text: '    for (int i = 0; i < ComponentCount; i++)\n        memOut->Lines->Add(Components[i]->Name + " — " + Components[i]->ClassName());' }] },
        { t: 'Запуск, жмём «Список».', why: 'А <code>ComponentCount = 5;</code> не скомпилируется: свойство только для чтения.', do: [{ a: 'run', play: [{ c: 'btnList', click: 1 }] }] }
      ],
      end: 'Только читать: ComponentCount, Components[i], ClassName(). Методы: Show, ShowModal, Hide, Close, SetFocus, Clear.'
    },
    tasks: [
      { title: 'Сколько компонентов?', project: F(380, 200),
        cond: 'Положи 2 кнопки (одна — <code>btnCount</code>), поле и надпись <code>lblRes</code>. По <code>btnCount</code> надпись: <b>Компонентов: N</b> через <code>ComponentCount</code>. 🧪 ожидает 4.',
        checks: [
          ['<code>ComponentCount</code> в коде', function (P, K) { return K.code(P, /ComponentCount/); }],
          ['На форме 4 компонента', function (P, K) { return K.comps(P).length === 4; }],
          ['🧪 «Компонентов: 4»', function (P, K, ran, out) { return ran && /Компонентов: 4/.test(out); }]
        ],
        test: [{ c: 'btnCount', click: 1 }],
        hint: '<code>lblRes-&gt;Caption = "Компонентов: " + IntToStr(ComponentCount);</code>',
        sol: 'void __fastcall TForm1::btnCountClick(TObject *Sender)\n{\n    lblRes->Caption = "Компонентов: " + IntToStr(ComponentCount);\n}',
        solSteps: flat([drop('TButton', 'btnCount', 16, 16, { Caption: 'Сколько?' }), drop('TButton', 'Button2', 120, 16), drop('TEdit', 'Edit1', 16, 56), drop('TLabel', 'lblRes', 16, 100)], on('btnCount', 'OnClick', 'lblRes->Caption = "Компонентов: " + IntToStr(ComponentCount);')) },
      { title: 'Список кнопок в ListBox', project: F(420, 240),
        cond: 'Кнопки <code>btnA</code>, <code>btnB</code>, кнопка <code>btnScan</code> и ListBox <code>lstNames</code>. По <code>btnScan</code> в список попадают <b>только кнопки</b>: перебери Components[i] и сравни <code>ClassName() == "TButton"</code>. 🧪 ждёт btnA, btnB, btnScan.',
        checks: [
          ['Цикл по <code>ComponentCount</code>', function (P, K) { return K.code(P, /for\s*\([^)]*ComponentCount/); }],
          ['Фильтр <code>ClassName() == "TButton"</code>', function (P, K) { return K.code(P, /ClassName\s*\(\s*\)\s*==\s*"TButton"/); }],
          ['<code>lstNames-&gt;Items-&gt;Add(…)</code>', function (P, K) { return K.code(P, /lstNames\s*->\s*Items\s*->\s*Add\s*\(/); }],
          ['🧪 В списке btnA, btnB, btnScan (без lstNames)', function (P, K, ran, out) { return ran && K.out(out, ['btnAbtnBbtnScan']); }]
        ],
        test: [{ c: 'btnScan', click: 1 }],
        hint: 'Перед циклом очисти список: <code>lstNames-&gt;Items-&gt;Clear();</code> — иначе при втором нажатии всё задвоится.',
        sol: 'void __fastcall TForm1::btnScanClick(TObject *Sender)\n{\n    lstNames->Items->Clear();\n    for (int i = 0; i < ComponentCount; i++)\n        if (Components[i]->ClassName() == "TButton")\n            lstNames->Items->Add(Components[i]->Name);\n}',
        solSteps: flat([drop('TButton', 'btnA', 16, 16, { Caption: 'A' }), drop('TButton', 'btnB', 100, 16, { Caption: 'B' }), drop('TButton', 'btnScan', 190, 16, { Caption: 'Найти' }), drop('TListBox', 'lstNames', 16, 56)], on('btnScan', 'OnClick', 'lstNames->Items->Clear();\nfor (int i = 0; i < ComponentCount; i++)\n    if (Components[i]->ClassName() == "TButton")\n        lstNames->Items->Add(Components[i]->Name);')) },
      { title: 'Методы Hide, Show, SetFocus', project: F(400, 200),
        cond: 'Поле <code>edtPass</code>, кнопки <code>btnHide</code> и <code>btnShow</code>. «Спрятать» вызывает метод <code>edtPass-&gt;Hide()</code>. «Показать» — <code>edtPass-&gt;Show()</code> и сразу <code>edtPass-&gt;SetFocus()</code>, чтобы курсор был в поле. Добавь надпись <code>lblState</code>: «скрыто» / «видно».',
        checks: [
          ['<code>edtPass-&gt;Hide()</code>', function (P, K) { return K.code(P, /edtPass\s*->\s*Hide\s*\(\s*\)/); }],
          ['<code>edtPass-&gt;Show()</code> и <code>SetFocus()</code>', function (P, K) { return K.code(P, /edtPass\s*->\s*Show\s*\(\s*\)/) && K.code(P, /edtPass\s*->\s*SetFocus\s*\(\s*\)/); }],
          ['🧪 Спрятать → показать: «видно»', function (P, K, ran, out) { return ran && /видно/.test(out); }]
        ],
        test: [{ c: 'btnHide', click: 1 }, { c: 'btnShow', click: 1 }],
        hint: 'Hide() — то же, что Visible = false; Show() — Visible = true. SetFocus работает только у видимого компонента — поэтому сначала Show.',
        sol: 'void __fastcall TForm1::btnHideClick(TObject *Sender)\n{\n    edtPass->Hide();\n    lblState->Caption = "скрыто";\n}\nvoid __fastcall TForm1::btnShowClick(TObject *Sender)\n{\n    edtPass->Show();\n    edtPass->SetFocus();\n    lblState->Caption = "видно";\n}',
        solSteps: flat([drop('TEdit', 'edtPass', 16, 16, { Text: '' }), drop('TButton', 'btnHide', 180, 14, { Caption: 'Спрятать' }), drop('TButton', 'btnShow', 270, 14, { Caption: 'Показать' }), drop('TLabel', 'lblState', 16, 60)], on('btnHide', 'OnClick', 'edtPass->Hide();\nlblState->Caption = "скрыто";'), on('btnShow', 'OnClick', 'edtPass->Show();\nedtPass->SetFocus();\nlblState->Caption = "видно";')) }
    ]
  };

  /* ---------- 11.4 события, Sender, Tag ---------- */
  var DIG = [drop('TButton', 'btn1', 16, 56, { Caption: '1' }), drop('TButton', 'btn2', 100, 56, { Caption: '2' }), drop('TButton', 'btn3', 184, 56, { Caption: '3' })];
  Z['tema11-chast4'] = {
    qt: 11, qre: /Sender|event|handler|Tag|OnCreate|OnShow|OnActivate|OnClose|OnCloseQuery|OnDestroy|dynamic_cast|обработчик|событ/i,
    ex: {
      title: 'один обработчик на три кнопки', project: F(400, 200, 'Цифры'),
      cond: '<b>Sender</b> — кто вызвал событие. Благодаря ему <b>один</b> метод обслуживает много кнопок.',
      steps: [
        { t: 'Надпись-«дисплей» <code>lblDisp</code> и три кнопки 1, 2, 3.', do: [drop('TLabel', 'lblDisp', 16, 16, { Caption: '', FontSize: '16' })].concat(DIG) },
        { t: 'Обработчик для первой кнопки — назову его по смыслу: <code>btn1Click</code>.', why: '<code>dynamic_cast&lt;TButton*&gt;(Sender)</code> — «если Sender — кнопка, дай её как кнопку», иначе NULL.', do: on('btn1', 'OnClick', 'TButton *b = dynamic_cast<TButton*>(Sender);   // кто нажат\nif (b) lblDisp->Caption = lblDisp->Caption + b->Caption;') },
        { t: 'Две другие кнопки получают <b>тот же</b> обработчик. В Builder: Events → OnClick → выбрать btn1Click из списка. Или кодом в OnCreate.', why: 'Обработчик — просто адрес метода. Свойство OnClick можно присвоить, как любое другое.', do: on('Form1', 'OnCreate', 'btn2->OnClick = btn1Click;\nbtn3->OnClick = btn1Click;') },
        { t: 'Запуск: 1, 2, 3, 2 → <b>1232</b>.', do: [{ a: 'run', play: [{ c: 'btn1', click: 1 }, { c: 'btn2', click: 1 }, { c: 'btn3', click: 1 }, { c: 'btn2', click: 1 }] }] }
      ],
      end: 'Обработчик вызывает VCL. Sender — кто вызвал. Tag — своё число у компонента. При запуске: OnCreate → OnShow → OnActivate.'
    },
    tasks: [
      { title: 'Кто нажат?', project: F(400, 200),
        cond: 'Три кнопки <code>btnRed</code>, <code>btnGreen</code>, <code>btnBlue</code> с надписями Red, Green, Blue и надпись <code>lblRes</code>. <b>Один</b> обработчик <code>btnRedClick</code> на все три (в OnCreate формы присвой его двум другим). Пишет: <b>Нажата: &lt;надпись кнопки&gt;</b>. 🧪 нажмёт Green.',
        checks: [
          ['Обработчик <code>btnRedClick</code> использует <code>Sender</code>', function (P, K) { return K.code(P, /btnRedClick[\s\S]*Sender[\s\S]*Caption/); }],
          ['Остальным кнопкам присвоен он же', function (P, K) { return K.code(P, /btnGreen\s*->\s*OnClick\s*=\s*btnRedClick/) && K.code(P, /btnBlue\s*->\s*OnClick\s*=\s*btnRedClick/); }],
          ['🧪 «Нажата: Green»', function (P, K, ran, out) { return ran && /Нажата: Green/.test(out); }]
        ],
        test: [{ c: 'btnGreen', click: 1 }],
        hint: 'Короткий способ привести тип: <code>((TButton*)Sender)-&gt;Caption</code>. Надёжный — <code>dynamic_cast</code>.',
        sol: 'void __fastcall TForm1::FormCreate(TObject *Sender)\n{\n    btnGreen->OnClick = btnRedClick;\n    btnBlue->OnClick = btnRedClick;\n}\nvoid __fastcall TForm1::btnRedClick(TObject *Sender)\n{\n    TButton *b = dynamic_cast<TButton*>(Sender);\n    lblRes->Caption = "Нажата: " + b->Caption;\n}',
        solSteps: flat([drop('TButton', 'btnRed', 16, 16, { Caption: 'Red' }), drop('TButton', 'btnGreen', 100, 16, { Caption: 'Green' }), drop('TButton', 'btnBlue', 184, 16, { Caption: 'Blue' }), drop('TLabel', 'lblRes', 16, 60)], on('btnRed', 'OnClick', 'TButton *b = dynamic_cast<TButton*>(Sender);\nlblRes->Caption = "Нажата: " + b->Caption;'), on('Form1', 'OnCreate', 'btnGreen->OnClick = btnRedClick;\nbtnBlue->OnClick = btnRedClick;')) },
      { title: 'Счётчик нажатий в Tag', project: F(400, 200), prev: 1,
        cond: 'Тот же общий обработчик, но теперь каждая кнопка считает, сколько раз её нажали: <code>b-&gt;Tag++</code>, а надпись: <b>Green: 2</b> (надпись кнопки и её Tag). 🧪: Green, Green, Red.',
        checks: [
          ['<code>-&gt;Tag++</code> (или Tag = Tag + 1)', function (P, K) { return K.code(P, /->\s*Tag\s*(\+\+|\+=\s*1|=\s*\w+\s*->\s*Tag\s*\+\s*1)/); }],
          ['Вывод через <code>IntToStr(…-&gt;Tag)</code>', function (P, K) { return K.code(P, /IntToStr\s*\(\s*\w+\s*->\s*Tag\s*\)/); }],
          ['🧪 Последнее: «Red: 1» (а Green было 2)', function (P, K, ran, out) { return ran && /Red: 1/.test(out); }]
        ],
        test: [{ c: 'btnGreen', click: 1 }, { c: 'btnGreen', click: 1 }, { c: 'btnRed', click: 1 }],
        hint: '<b>Tag</b> — просто число у каждого компонента, VCL его не трогает. У каждой кнопки свой Tag — удобно хранить «своё».',
        sol: 'void __fastcall TForm1::btnRedClick(TObject *Sender)\n{\n    TButton *b = dynamic_cast<TButton*>(Sender);\n    b->Tag++;\n    lblRes->Caption = b->Caption + ": " + IntToStr(b->Tag);\n}',
        solSteps: flat([drop('TButton', 'btnRed', 16, 16, { Caption: 'Red' }), drop('TButton', 'btnGreen', 100, 16, { Caption: 'Green' }), drop('TButton', 'btnBlue', 184, 16, { Caption: 'Blue' }), drop('TLabel', 'lblRes', 16, 60)], on('btnRed', 'OnClick', 'TButton *b = dynamic_cast<TButton*>(Sender);\nb->Tag++;\nlblRes->Caption = b->Caption + ": " + IntToStr(b->Tag);'), on('Form1', 'OnCreate', 'btnGreen->OnClick = btnRedClick;\nbtnBlue->OnClick = btnRedClick;')) },
      { title: 'Операции через Tag', project: F(420, 220),
        cond: 'Поля <code>edtA</code>, <code>edtB</code>, кнопки <code>btnPlus</code> (+), <code>btnMinus</code> (−), <code>btnMul</code> (×) и надпись <code>lblRes</code>. В OnCreate: Tag кнопок = 1, 2, 3 и всем — обработчик <code>btnPlusClick</code>. В нём <code>switch (((TButton*)Sender)-&gt;Tag)</code>. 🧪: 6 и 3, жмёт ×.',
        checks: [
          ['Tag = 1, 2, 3 в OnCreate', function (P, K) { return K.code(P, /btnPlus\s*->\s*Tag\s*=\s*1/) && K.code(P, /btnMinus\s*->\s*Tag\s*=\s*2/) && K.code(P, /btnMul\s*->\s*Tag\s*=\s*3/); }],
          ['<code>switch</code> по Tag отправителя', function (P, K) { return K.code(P, /switch\s*\([^{]*Tag/); }],
          ['Общий обработчик у минуса и умножения', function (P, K) { return K.code(P, /btnMinus\s*->\s*OnClick\s*=\s*btnPlusClick/) && K.code(P, /btnMul\s*->\s*OnClick\s*=\s*btnPlusClick/); }],
          ['🧪 6 × 3 = 18', function (P, K, ran, out) { return ran && /18/.test(out); }]
        ],
        test: [{ c: 'edtA', type: '6' }, { c: 'edtB', type: '3' }, { c: 'btnMul', click: 1 }],
        hint: 'Tag удобнее надписи: «+», «−», «×» легко перепутать в сравнении строк, а число — нет.',
        sol: 'void __fastcall TForm1::FormCreate(TObject *Sender)\n{\n    btnPlus->Tag = 1;  btnMinus->Tag = 2;  btnMul->Tag = 3;\n    btnMinus->OnClick = btnPlusClick;\n    btnMul->OnClick = btnPlusClick;\n}\nvoid __fastcall TForm1::btnPlusClick(TObject *Sender)\n{\n    int a = StrToInt(edtA->Text), b = StrToInt(edtB->Text), r = 0;\n    switch (((TButton*)Sender)->Tag)\n    {\n        case 1: r = a + b; break;\n        case 2: r = a - b; break;\n        case 3: r = a * b; break;\n    }\n    lblRes->Caption = IntToStr(r);\n}',
        solSteps: flat([drop('TEdit', 'edtA', 16, 16, { Text: '' }), drop('TEdit', 'edtB', 16, 48, { Text: '' }), drop('TButton', 'btnPlus', 180, 14, { Caption: '+' }), drop('TButton', 'btnMinus', 180, 46, { Caption: '−' }), drop('TButton', 'btnMul', 180, 78, { Caption: '×' }), drop('TLabel', 'lblRes', 16, 100)], on('btnPlus', 'OnClick', 'int a = StrToInt(edtA->Text), b = StrToInt(edtB->Text), r = 0;\nswitch (((TButton*)Sender)->Tag)\n{\n    case 1: r = a + b; break;\n    case 2: r = a - b; break;\n    case 3: r = a * b; break;\n}\nlblRes->Caption = IntToStr(r);'), on('Form1', 'OnCreate', 'btnPlus->Tag = 1;  btnMinus->Tag = 2;  btnMul->Tag = 3;\nbtnMinus->OnClick = btnPlusClick;\nbtnMul->OnClick = btnPlusClick;')) }
    ]
  };

  /* ---------- 11.5 полезные события и секундомер ---------- */
  Z['tema11-chast5'] = {
    qt: 11, qre: /OnCreate|OnKeyPress|Key|OnMouseMove|OnCloseQuery|CanClose|OnResize|Timer|Interval|OnTimer|событ|таймер/i,
    ex: {
      title: 'поле только для цифр (OnKeyPress)', project: F(380, 200, 'Только цифры'),
      cond: '<b>OnKeyPress</b> получает символ в переменной <code>Key</code>, и её можно поменять. <code>Key = 0</code> — символ не попадёт в поле.',
      steps: [
        { t: 'Поле <code>edtAge</code> и надпись-подсказка.', do: [drop('TEdit', 'edtAge', 24, 24, { Text: '' }), drop('TLabel', 'lblHint', 24, 64, { Caption: 'Введите возраст (только цифры)' })] },
        { t: 'Events → <b>OnKeyPress</b> у поля.', why: 'Срабатывает <b>до</b> того, как символ попадёт в поле — поэтому его можно отменить.', do: on('edtAge', 'OnKeyPress', 'if ((Key < \'0\' || Key > \'9\') && Key != 8)   // не цифра и не Backspace (код 8)\n    Key = 0;                                   // «съели» символ') },
        { t: 'Запуск: печатаем 1, 2, а, 3 — буква не напечаталась.', do: [{ a: 'run' }, { a: 'fn', f: async function (s) { await KZP.play(s, [{ c: 'edtAge', keys: '12а3' }]); } }] }
      ],
      end: 'OnCreate — начальные настройки. OnKeyPress — фильтр клавиш (Key = 0). OnCloseQuery — переспросить (CanClose = false). OnTimer — всё, что по времени.'
    },
    tasks: [
      { title: 'Начальные настройки в OnCreate', project: F(360, 200),
        cond: 'Надпись <code>lblTime</code> и поле <code>edtName</code>. В <b>OnCreate</b> формы: заголовок <b>Секундомер</b>, надпись <b>0.0</b>, в поле текст <b>гость</b>. 🧪 просто запустит.',
        checks: [
          ['OnCreate у формы', function (P) { return fev(P, 'OnCreate'); }],
          ['Заголовок: <code>Caption = "Секундомер"</code>', function (P, K) { return K.code(P, /FormCreate[\s\S]*\bCaption\s*=\s*"Секундомер"/); }],
          ['🧪 На форме «0.0» и «гость»', function (P, K, ran, out) { return ran && /0\.0/.test(out) && /гость/.test(out); }]
        ],
        test: [{ wait: 200 }],
        hint: 'OnCreate — вкладка Events у самой формы (или двойной щелчок по пустому месту формы).',
        sol: 'void __fastcall TForm1::FormCreate(TObject *Sender)\n{\n    Caption = "Секундомер";\n    lblTime->Caption = "0.0";\n    edtName->Text = "гость";\n}',
        solSteps: flat([drop('TLabel', 'lblTime', 24, 24), drop('TEdit', 'edtName', 24, 60, { Text: '' })], on('Form1', 'OnCreate', 'Caption = "Секундомер";\nlblTime->Caption = "0.0";\nedtName->Text = "гость";')) },
      { title: 'Фильтр: только буквы', project: F(380, 200),
        cond: 'Наоборот примеру: в поле <code>edtName</code> нельзя вводить <b>цифры</b> (остальное можно). Сделай в <b>OnKeyPress</b>. 🧪 напечатает «Ая2н» — в поле должно остаться «Аян».',
        checks: [
          ['OnKeyPress у edtName', function (P, K) { var c = byName(P, K, 'edtName'); return !!c && !!c.events.OnKeyPress; }],
          ['Сравнение Key с <code>\'0\'</code> и <code>\'9\'</code>, и <code>Key = 0</code>', function (P, K) { return K.code(P, /Key\s*>=\s*'0'/) && K.code(P, /Key\s*<=\s*'9'/) && K.code(P, /Key\s*=\s*0/); }],
          ['🧪 В поле «Аян»', function (P, K, ran, out) { return ran && /Аян/.test(out) && !/Ая2н/.test(out); }]
        ],
        test: [{ c: 'edtName', keys: 'Ая2н' }],
        hint: 'Цифра — это <code>Key &gt;= \'0\' &amp;&amp; Key &lt;= \'9\'</code>. Тогда <code>Key = 0;</code>',
        sol: 'void __fastcall TForm1::edtNameKeyPress(TObject *Sender, char &Key)\n{\n    if (Key >= \'0\' && Key <= \'9\')\n        Key = 0;\n}',
        solSteps: flat([drop('TEdit', 'edtName', 24, 24, { Text: '' })], on('edtName', 'OnKeyPress', 'if (Key >= \'0\' && Key <= \'9\')\n    Key = 0;')) },
      { title: 'Секундомер', project: F(380, 200),
        cond: 'Надпись <code>lblTime</code> «0.0», кнопки <code>btnStart</code>, <code>btnStop</code>, <code>btnReset</code>, таймер <code>tmr</code>: Interval <b>100</b>, Enabled <b>false</b>. Глобальная переменная <code>int t = 0;</code> (десятые доли). В OnTimer: <code>t++</code> и надпись <b>секунды.десятые</b> (<code>t / 10</code> и <code>t % 10</code>). 🧪: старт, 1,2 секунды, стоп.',
        checks: [
          ['Таймер tmr: Interval = 100, Enabled = false', function (P, K) { var c = byName(P, K, 'tmr'); return !!c && BSim.propOf(c, 'Interval') === '100' && BSim.propOf(c, 'Enabled') === 'false'; }],
          ['<code>t / 10</code> и <code>t % 10</code>', function (P, K) { return K.code(P, /\bt\s*\/\s*10/) && K.code(P, /\bt\s*%\s*10/); }],
          ['Старт/стоп: <code>tmr-&gt;Enabled = true / false</code>', function (P, K) { return K.code(P, /tmr\s*->\s*Enabled\s*=\s*true/) && K.code(P, /tmr\s*->\s*Enabled\s*=\s*false/); }],
          ['🧪 Секундомер пошёл и остановился (не 0.0)', function (P, K, ran, out) { return ran && /[1-9]\.\d|0\.[1-9]/.test(out); }]
        ],
        test: [{ c: 'btnStart', click: 1, pause: 1 }, { wait: 1250 }, { c: 'btnStop', click: 1 }],
        hint: 'Переменную объяви над обработчиками (после <code>TForm1 *Form1;</code>), чтобы она жила между тиками. Ресет: выключить таймер, t = 0, надпись "0.0".',
        sol: 'int t = 0;     // десятые доли секунды\n\nvoid __fastcall TForm1::tmrTimer(TObject *Sender)\n{\n    t++;\n    lblTime->Caption = IntToStr(t / 10) + "." + IntToStr(t % 10);\n}\nvoid __fastcall TForm1::btnStartClick(TObject *Sender) { tmr->Enabled = true; }\nvoid __fastcall TForm1::btnStopClick(TObject *Sender)  { tmr->Enabled = false; }\nvoid __fastcall TForm1::btnResetClick(TObject *Sender)\n{\n    tmr->Enabled = false;\n    t = 0;\n    lblTime->Caption = "0.0";\n}',
        solSteps: flat([drop('TLabel', 'lblTime', 24, 24, { Caption: '0.0', FontSize: '18' }), drop('TButton', 'btnStart', 24, 80, { Caption: 'Старт' }), drop('TButton', 'btnStop', 110, 80, { Caption: 'Стоп' }), drop('TButton', 'btnReset', 196, 80, { Caption: 'Сброс' }), drop('TTimer', 'tmr', 300, 20, { Interval: '100', Enabled: 'false' }), { a: 'code', u: 'Unit1', after: 'TForm1 *Form1;', text: 'int t = 0;     // десятые доли секунды' }],
          on('tmr', 'OnTimer', 't++;\nlblTime->Caption = IntToStr(t / 10) + "." + IntToStr(t % 10);'), on('btnStart', 'OnClick', 'tmr->Enabled = true;'), on('btnStop', 'OnClick', 'tmr->Enabled = false;'), on('btnReset', 'OnClick', 'tmr->Enabled = false;\nt = 0;\nlblTime->Caption = "0.0";')),
        note: 'Interval 100 мс = 10 тиков в секунду, поэтому считаем десятые.' }
    ]
  };

  /* ---------- 11.6 разбор задач: убегающая кнопка, калькулятор с одним обработчиком ---------- */
  var CALC = [drop('TEdit', 'edtA', 16, 16, { Text: '' }), drop('TEdit', 'edtB', 16, 48, { Text: '' }), drop('TButton', 'btnAdd', 180, 14, { Caption: '+' }), drop('TButton', 'btnSub', 260, 14, { Caption: '−' }), drop('TButton', 'btnMul', 180, 46, { Caption: '×' }), drop('TButton', 'btnDiv', 260, 46, { Caption: '÷' }), drop('TLabel', 'lblRes', 16, 96)];
  var INIT = 'btnAdd->Tag = 1;  btnSub->Tag = 2;  btnMul->Tag = 3;  btnDiv->Tag = 4;\nbtnSub->OnClick = btnAddClick;\nbtnMul->OnClick = btnAddClick;\nbtnDiv->OnClick = btnAddClick;';
  var CALC1 = 'double a = StrToFloat(edtA->Text), b = StrToFloat(edtB->Text), r = 0;\nswitch (((TButton*)Sender)->Tag)\n{\n    case 1: r = a + b; break;\n    case 2: r = a - b; break;\n    case 3: r = a * b; break;\n    case 4: r = a / b; break;\n}\nlblRes->Caption = FloatToStr(r);';
  var CALC2 = 'double a, b, r = 0;\ntry\n{\n    a = StrToFloat(edtA->Text);\n    b = StrToFloat(edtB->Text);\n}\ncatch (...)\n{\n    ShowMessage("Введите числа!");\n    return;\n}\nswitch (((TButton*)Sender)->Tag)\n{\n    case 1: r = a + b; break;\n    case 2: r = a - b; break;\n    case 3: r = a * b; break;\n    case 4: r = a / b; break;\n}\nlblRes->Caption = FloatToStr(r);';
  var CALC3 = CALC2.replace('    case 4: r = a / b; break;', '    case 4:\n        if (b == 0) { ShowMessage("На ноль делить нельзя"); return; }\n        r = a / b; break;');
  Z['tema11-chast6'] = {
    qt: 11, qre: /random|Randomize|OnMouseMove|ClientWidth|Tag|Sender|try|catch|FloatToStr|WindowState|FormStyle|AlphaBlend/i,
    ex: {
      title: 'кнопка «Catch me» убегает', project: F(420, 260, 'Поймай!'),
      cond: 'Наводишь мышь — кнопка прыгает в случайное место формы. <code>random(n)</code> — случайное от 0 до n−1.',
      steps: [
        { t: 'Кнопка <code>btnCatch</code> «Catch me».', do: [drop('TButton', 'btnCatch', 160, 110, { Caption: 'Catch me' })] },
        { t: 'В <b>OnCreate</b> — <code>randomize()</code> один раз.', why: 'Без него случайные числа при каждом запуске одни и те же.', do: on('Form1', 'OnCreate', 'randomize();') },
        { t: 'Событие <b>OnMouseMove</b> у кнопки: новое место.', why: '<code>ClientWidth - btnCatch-&gt;Width</code> — чтобы кнопка не вылезла за правый край.', do: on('btnCatch', 'OnMouseMove', 'btnCatch->Left = random(ClientWidth - btnCatch->Width);\nbtnCatch->Top = random(ClientHeight - btnCatch->Height);') },
        { t: 'Запуск: наводим — убежала, ещё раз — снова.', do: [{ a: 'run' }, { a: 'fn', f: async function (s) { await KZP.play(s, [{ c: 'btnCatch', hover: 1, pause: 700 }, { c: 'btnCatch', hover: 1, pause: 700 }]); } }] }
      ],
      end: 'Случайное место — random и randomize. Много кнопок — один обработчик, Sender и Tag. Ввод — try/catch.'
    },
    tasks: [
      { title: 'Калькулятор: один обработчик на 4 кнопки', project: F(420, 220),
        cond: 'Поля <code>edtA</code>, <code>edtB</code>, кнопки <code>btnAdd</code> <code>btnSub</code> <code>btnMul</code> <code>btnDiv</code>, надпись <code>lblRes</code>. В OnCreate: Tag 1–4 и всем — <code>btnAddClick</code>. Числа дробные (<code>StrToFloat</code>), ответ — <code>FloatToStr</code>. 🧪: 6 и 3, жмёт ÷.',
        checks: [
          ['Tag 1–4 и общий обработчик', function (P, K) { return K.code(P, /btnDiv\s*->\s*Tag\s*=\s*4/) && K.code(P, /btnDiv\s*->\s*OnClick\s*=\s*btnAddClick/); }],
          ['<code>StrToFloat</code> и <code>FloatToStr</code>', function (P, K) { return K.code(P, /StrToFloat/) && K.code(P, /FloatToStr/); }],
          ['<code>switch</code> по Tag', function (P, K) { return K.code(P, /switch\s*\([^{]*Tag/); }],
          ['🧪 6 ÷ 3 = 2', function (P, K, ran, out) { return ran && /\|\s*2\s*$|\b2\b(?![,.]\d)/.test(out.split('|').pop()); }]
        ],
        test: [{ c: 'edtA', type: '6' }, { c: 'edtB', type: '3' }, { c: 'btnDiv', click: 1 }],
        hint: 'Как «Операции через Tag» из части 4, только 4 кнопки и double.',
        sol: 'void __fastcall TForm1::FormCreate(TObject *Sender)\n{\n    ' + INIT.replace(/\n/g, '\n    ') + '\n}\nvoid __fastcall TForm1::btnAddClick(TObject *Sender)\n{\n    ' + CALC1.replace(/\n/g, '\n    ') + '\n}',
        solSteps: flat(CALC, on('btnAdd', 'OnClick', CALC1), on('Form1', 'OnCreate', INIT)) },
      { title: '+ защита от букв (try / catch)', project: F(420, 220), prev: 1,
        cond: 'Если ввели не число, <code>StrToFloat</code> бросает исключение и программа падает. Оберни чтение в <code>try { … } catch (...) { ShowMessage("Введите числа!"); return; }</code>. 🧪 введёт «abc».',
        checks: [
          ['<code>try</code> вокруг StrToFloat', function (P, K) { return K.code(P, /try\s*\{[^}]*StrToFloat/); }],
          ['<code>catch (...)</code> с ShowMessage и return', function (P, K) { return K.code(P, /catch\s*\([^)]*\)\s*\{[^}]*ShowMessage[^}]*return/); }],
          ['🧪 «Введите числа!»', function (P, K, ran, out) { return ran && /Введите числа/.test(out); }]
        ],
        test: [{ c: 'edtA', type: 'abc' }, { c: 'edtB', type: '3' }, { c: 'btnAdd', click: 1 }],
        hint: 'Переменные a и b объяви <b>до</b> try — иначе после блока их не будет видно.',
        sol: 'void __fastcall TForm1::btnAddClick(TObject *Sender)\n{\n    ' + CALC2.replace(/\n/g, '\n    ') + '\n}',
        solSteps: flat(CALC, on('btnAdd', 'OnClick', CALC2), on('Form1', 'OnCreate', INIT)) },
      { title: '+ деление на ноль', project: F(420, 220), prev: 1,
        cond: 'Последний шаг: в <code>case 4</code> проверь <code>b == 0</code> — сообщение <b>На ноль делить нельзя</b> и <code>return</code>. 🧪: 5 ÷ 0.',
        checks: [
          ['Проверка <code>b == 0</code>', function (P, K) { return K.code(P, /if\s*\(\s*b\s*==\s*0\s*\)/); }],
          ['Защита от букв осталась (try/catch)', function (P, K) { return K.code(P, /try\s*\{/) && K.code(P, /catch\s*\(/); }],
          ['🧪 «нельзя»', function (P, K, ran, out) { return ran && /нельзя/.test(out); }]
        ],
        test: [{ c: 'edtA', type: '5' }, { c: 'edtB', type: '0' }, { c: 'btnDiv', click: 1 }],
        hint: 'С double деление на ноль не роняет программу, а даёт INF — тоже неправильный ответ. Поэтому проверяем сами.',
        sol: 'void __fastcall TForm1::btnAddClick(TObject *Sender)\n{\n    ' + CALC3.replace(/\n/g, '\n    ') + '\n}',
        solSteps: flat(CALC, on('btnAdd', 'OnClick', CALC3), on('Form1', 'OnCreate', INIT)),
        note: 'Это и есть задача 11.3 с сайта: Tag + Sender + try/catch + проверка нуля.' }
    ]
  };
})();
