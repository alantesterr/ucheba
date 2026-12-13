/* Практика к видеоурокам темы 9 (среда C++ Builder, ошибки, отладка). Формат — в kursy/prak.js. */
(function () {
  var C = KZP.CONS, F = KZP.FORM, Z = window.KZ = window.KZ || {};
  var MAIN = 'int main(int argc, char* argv[])\n{';
  var fp = function (P, p) { return String(((P.forms || [])[0] || {}).props && P.forms[0].props[p] || ''); };   /* свойство самой формы */
  var byName = function (P, K, n) { return K.comps(P).filter(function (c) { return c.name === n; })[0]; };
  var fix = function (from, to) { return { a: 'fn', f: async function (s, fast) { s.P.units.Unit1 = s.P.units.Unit1.replace(from, to); s.cur = { unit: 'Unit1', file: 'cpp' }; s.view = 'code'; s.render(); if (!fast) await BSim.wait(500); } }; };

  /* ---------- 9.1 окна IDE и Object Inspector ---------- */
  Z['tema09-chast1'] = {
    qt: 9, qre: /IDE|inspector|palette|property|properties|event|form|VCL|RAD|F12|F11|инспектор|палитр|свойств/i,
    ex: {
      title: 'кнопка «Считать» через Object Inspector', project: F(360, 200),
      cond: 'Положим на форму кнопку, поле и надпись, дадим им понятные <b>имена</b> (Name) и надписи через <b>Object Inspector</b>, а на вкладке <b>Events</b> создадим обработчик.',
      steps: [
        { t: 'Палитра <b>Standard</b> → значок <b>OK</b> (TButton) → щелчок по форме. Появилась <b>Button1</b>.', why: 'Палитра — это готовые классы VCL. Щелчок по форме создаёт объект этого класса.', do: [{ a: 'drop', t: 'TButton', n: 'Button1', x: 24, y: 24 }] },
        { t: 'Сразу меняю <b>Name</b> на <code>btnCalc</code> — пока кода нет. Это имя объекта в программе.', why: 'Понятные имена: btnCalc, edtA, lblRes — через месяц ты поймёшь свой код. Button7 — не поймёшь.', do: [{ a: 'prop', n: 'Button1', p: 'Name', v: 'btnCalc' }] },
        { t: '<b>Caption</b> — надпись на кнопке: «Считать». На форме она поменялась сразу.', why: 'Name — для программиста (имя в коде), Caption — для пользователя (текст на экране). Это частый вопрос теста.', do: [{ a: 'prop', n: 'btnCalc', p: 'Caption', v: 'Считать' }] },
        { t: 'Ещё <b>TLabel</b> для ответа: Name = <code>lblRes</code>, Caption = «?».', do: [{ a: 'drop', t: 'TLabel', n: 'Label1', x: 24, y: 72 }, { a: 'prop', n: 'Label1', p: 'Name', v: 'lblRes' }, { a: 'prop', n: 'lblRes', p: 'Caption', v: '?' }] },
        { t: 'Вкладка <b>Events</b> у кнопки → двойной щелчок в строке <b>OnClick</b>. Builder сам создал метод <code>btnCalcClick</code>.', why: 'Событие — «что случилось» (нажали). Обработчик — метод, который на это отвечает. Двойной щелчок по самой кнопке делает то же самое.', do: [{ a: 'ev', n: 'btnCalc', e: 'OnClick' }] },
        { t: 'Пишу одну строку: надпись меняется на «Нажали!».', why: 'К компоненту в коде — по его Name и через стрелку: <code>lblRes-&gt;Caption</code>.', do: [{ a: 'code', h: 'btnCalcClick', body: 'lblRes->Caption = "Нажали!";' }] },
        { t: '<b>F9</b> — запуск. Жму кнопку — надпись поменялась.', do: [{ a: 'run', play: [{ c: 'btnCalc', click: 1 }] }] }
      ],
      end: 'Палитра → форма → Object Inspector (Properties: Name, Caption) → Events → код. F12 — форма/код, F11 — инспектор.'
    },
    tasks: [
      { title: 'Первые компоненты и свойства', project: F(360, 200),
        cond: 'Положи на форму <b>TLabel</b> и <b>TButton</b>. Через Object Inspector: у кнопки <b>Name</b> = <code>btnHello</code>, <b>Caption</b> = «Привет». У надписи <b>Name</b> = <code>lblMsg</code>. Запусти (F9).',
        checks: [
          ['На форме есть TLabel и TButton', function (P, K) { return K.has(P, 'TLabel') && K.has(P, 'TButton'); }],
          ['Кнопка называется <code>btnHello</code> (Name)', function (P, K) { return !!byName(P, K, 'btnHello'); }],
          ['Caption кнопки — «Привет»', function (P, K) { var b = byName(P, K, 'btnHello'); return !!b && /Привет/i.test(BSim.propOf(b, 'Caption')); }],
          ['Надпись называется <code>lblMsg</code>', function (P, K) { return !!byName(P, K, 'lblMsg'); }],
          ['Запусти (F9)', function (P, K, ran) { return ran; }]
        ],
        hint: 'Выдели компонент щелчком → слева Object Inspector → вкладка <b>Properties</b> → строка Name или Caption → впиши значение и Enter.',
        sol: '// Кода нет — всё делается мышкой в Object Inspector:\n// Button1: Name = btnHello, Caption = Привет\n// Label1:  Name = lblMsg',
        solSteps: [{ a: 'drop', t: 'TLabel', n: 'Label1', x: 24, y: 70 }, { a: 'prop', n: 'Label1', p: 'Name', v: 'lblMsg' }, { a: 'drop', t: 'TButton', n: 'Button1', x: 24, y: 24 }, { a: 'prop', n: 'Button1', p: 'Name', v: 'btnHello' }, { a: 'prop', n: 'btnHello', p: 'Caption', v: 'Привет' }],
        note: 'Name — имя в коде, Caption — текст на экране.' },
      { title: 'Настраиваем саму форму', project: F(360, 200),
        cond: 'Форма — тоже объект со свойствами. Щёлкни по пустому месту формы и в Object Inspector поставь: <b>Caption</b> = «Мой калькулятор», <b>Color</b> = <code>clSkyBlue</code>. И положи кнопку с <b>Enabled</b> = <code>false</code> (серая, не нажимается). Запусти.',
        checks: [
          ['Caption формы — «Мой калькулятор»', function (P) { return /калькулятор/i.test(fp(P, 'Caption')); }],
          ['Color формы — clSkyBlue', function (P) { return /clSkyBlue/i.test(fp(P, 'Color')); }],
          ['Есть кнопка с Enabled = false', function (P, K) { return K.prop(P, 'TButton', 'Enabled', /false/); }],
          ['Запусти (F9)', function (P, K, ran) { return ran; }]
        ],
        hint: 'Чтобы выделить форму, щёлкни по ней там, где нет компонентов (или выбери Form1 в списке над инспектором). Color — выбор из списка.',
        sol: '// Form1:   Caption = Мой калькулятор, Color = clSkyBlue\n// Button1: Enabled = false',
        solSteps: [{ a: 'prop', n: 'Form1', p: 'Caption', v: 'Мой калькулятор' }, { a: 'prop', n: 'Form1', p: 'Color', v: 'clSkyBlue' }, { a: 'drop', t: 'TButton', n: 'Button1', x: 24, y: 24 }, { a: 'prop', n: 'Button1', p: 'Enabled', v: 'false' }],
        note: 'Свойства бывают текстовые (Caption), из списка (Color) и «да/нет» (Enabled, Visible).' },
      { title: 'Событие OnClick', project: F(360, 200), prev: 1,
        cond: 'Возьми форму из задачи 1 (<code>btnHello</code> и <code>lblMsg</code>). На вкладке <b>Events</b> создай <b>OnClick</b> кнопки и напиши, чтобы надпись стала «Привет, Builder!». Нажми <b>🧪 Проверить работу</b>.',
        checks: [
          ['Есть btnHello и lblMsg', function (P, K) { return !!byName(P, K, 'btnHello') && !!byName(P, K, 'lblMsg'); }],
          ['У кнопки есть обработчик OnClick', function (P, K) { var b = byName(P, K, 'btnHello'); return !!b && !!b.events.OnClick; }],
          ['В коде: <code>lblMsg-&gt;Caption = …</code>', function (P, K) { return K.code(P, /lblMsg\s*->\s*Caption\s*=/); }],
          ['Нажали кнопку — на форме «Привет, Builder!»', function (P, K, ran, out) { return ran && /Привет, Builder/.test(out); }]
        ],
        test: [{ c: 'btnHello', click: 1 }],
        hint: 'Двойной щелчок по кнопке тоже создаёт OnClick. В обработчике: <code>lblMsg-&gt;Caption = "Привет, Builder!";</code>',
        sol: 'void __fastcall TForm1::btnHelloClick(TObject *Sender)\n{\n    lblMsg->Caption = "Привет, Builder!";\n}',
        solSteps: [{ a: 'drop', t: 'TLabel', n: 'Label1', x: 24, y: 70 }, { a: 'prop', n: 'Label1', p: 'Name', v: 'lblMsg' }, { a: 'drop', t: 'TButton', n: 'Button1', x: 24, y: 24 }, { a: 'prop', n: 'Button1', p: 'Name', v: 'btnHello' }, { a: 'prop', n: 'btnHello', p: 'Caption', v: 'Привет' }, { a: 'ev', n: 'btnHello', e: 'OnClick' }, { a: 'code', h: 'btnHelloClick', body: 'lblMsg->Caption = "Привет, Builder!";' }],
        note: 'Имя обработчика Builder строит сам: Name кнопки + событие = btnHelloClick. Поэтому Name меняют до кода.' }
    ]
  };

  /* ---------- 9.2 файлы, виды ошибок, отладка ---------- */
  var AVG = '    int a = 2, b = 3, c = 4, d = 4;\n    double avg = (a + b + c + d) / 4;     // ?\n    cout << "Average: " << avg << endl;';
  Z['tema09-chast2'] = {
    qt: 9, qre: /error|syntax|semantic|logic|runtime|debug|breakpoint|watch|F8|F7|F5|compil|link|\.obj|\.exe|\.bpr|\.dfm|ошибк|отлад/i,
    ex: {
      title: 'логическая ошибка в среднем', project: C('', AVG),
      cond: 'Среднее чисел 2, 3, 4, 4 — это 13 / 4 = <b>3.25</b>. Программа компилируется без ошибок, но печатает не то. Найдём, почему.',
      steps: [
        { t: 'Запускаю (<b>F9</b>): «Average: <b>3</b>». Компилятор молчал — значит, это <b>логическая</b> ошибка.', why: 'Синтаксическую и семантическую найдёт компилятор. Логическую — только ты: проверкой или отладчиком.', do: [{ a: 'run' }] },
        { t: 'Смотрю строку: <code>(a + b + c + d) / 4</code>. Слева сумма <b>int</b>, справа <b>int</b> 4.', why: 'В отладчике это видно так: брейкпоинт (F5) на строке, F8 — шаг, а в Watch сумма = 13, avg = 3.', do: [{ a: 'stop' }, { a: 'view', v: 'code', u: 'Unit1' }] },
        { t: '<b>int / int</b> в C++ даёт <b>целое</b>: 13 / 4 = 3, дробная часть отброшена — и только потом кладётся в double.', why: 'То, что переменная avg — double, уже не спасает: деление уже было целым.' },
        { t: 'Исправляю: делю на <code>4.0</code> — одно число дробное, и деление стало дробным.', do: [fix('/ 4;     // ?', '/ 4.0;   // одно число дробное — деление дробное')] },
        { t: 'Запуск: <b>Average: 3.25</b>. Ошибка найдена.', do: [{ a: 'run' }] }
      ],
      end: '4 вида ошибок: синтаксическая (нет ;), семантическая (тип не тот, имя не объявлено), логическая (считает не то), во время работы (деление на ноль). Первые две — компилятор, остальные — отладка.'
    },
    tasks: [
      { title: 'Синтаксическая: почини сборку', project: C('', '    int a = 5\n    int b = 7;\n    cout << "Sum: " << a + b << endl;'),
        cond: 'Программа не собирается. Нажми <b>▶ Запустить</b>, прочитай ошибку внизу (щелчок по ней — курсор встанет на строку) и исправь. Должно напечатать <b>Sum: 12</b>.',
        checks: [
          ['Исправлена строка <code>int a = 5;</code>', function (P, K) { return K.code(P, /int\s+a\s*=\s*5\s*;/); }],
          ['Запусти: <b>Sum: 12</b>', function (P, K, ran, out) { return ran && K.out(out, ['12']); }]
        ],
        hint: 'E2379 <b>Statement missing ;</b> — пропущена точка с запятой. Builder часто показывает строку <b>после</b> ошибки: смотри и на строку выше.',
        sol: '    int a = 5;      // ← была пропущена ;\n    int b = 7;\n    cout << "Sum: " << a + b << endl;',
        note: 'Нарушена запись языка — это синтаксическая ошибка.' },
      { title: 'Семантическая: такого имени нет', project: C('', '    int sum = 0;\n    for (int i = 1; i <= 4; i++)\n        sum = sum + i;\n    cout << Sum << endl;'),
        cond: 'Запись правильная, а программа не работает. Запусти, прочитай ошибку и исправь. Нужно напечатать <b>10</b> (1+2+3+4).',
        checks: [
          ['Печатаем переменную <code>sum</code> (маленькая s)', function (P, K) { return K.code(P, /cout\s*<<\s*sum\b/); }],
          ['Запусти: <b>10</b>', function (P, K, ran, out) { return ran && K.out(out, ['10']); }]
        ],
        hint: 'E2451 <b>Undefined symbol</b> — такого имени нет. В C++ <b>Sum</b> и <b>sum</b> — разные имена: регистр важен.',
        sol: '    int sum = 0;\n    for (int i = 1; i <= 4; i++)\n        sum = sum + i;\n    cout << sum << endl;   // ← было Sum',
        note: 'Запись правильная, но смысл недопустим (имени нет, тип не тот) — семантическая ошибка.' },
      { title: 'Логическая: компилятор молчит', project: C('', '    int s;\n    for (int i = 1; i < 5; i++)\n        s = s + i;\n    cout << "1+2+3+4+5 = " << s << endl;'),
        cond: 'Программа собирается и работает, но сумма 1+…+5 должна быть <b>15</b>. Найди <b>две</b> логические ошибки. (В настоящем Builder тут ещё и «мусор» вместо числа.)',
        checks: [
          ['<code>s</code> обнулена: <code>int s = 0;</code>', function (P, K) { return K.code(P, /int\s+s\s*=\s*0\s*;/); }],
          ['Цикл доходит до 5: <code>i &lt;= 5</code>', function (P, K) { return K.code(P, /i\s*<=\s*5|i\s*<\s*6/); }],
          ['Запусти: <b>15</b>', function (P, K, ran, out) { return ran && K.out(out, ['15']); }]
        ],
        hint: '1) Переменная без начального значения хранит мусор — сумму надо начинать с нуля. 2) <code>i &lt; 5</code> не возьмёт пятёрку. Отладчик: брейкпоинт на цикле, F8 и Watch на i и s.',
        sol: '    int s = 0;                       // ← было int s;\n    for (int i = 1; i <= 5; i++)     // ← было i < 5\n        s = s + i;\n    cout << "1+2+3+4+5 = " << s << endl;',
        note: 'Логическую ошибку видно только по неверному результату — поэтому программы проверяют на примерах.' }
    ]
  };

  /* ---------- 9.3 разбор задач: отладка в уме ---------- */
  var LOOP = '    int p = 1;\n    for (int i = 1; i <= 4; i++)\n    {\n        p = p * 2 + i;\n    }\n    cout << "p = " << p << endl;';
  Z['tema09-chast3'] = {
    qt: 9, qre: /error|debug|breakpoint|watch|step|F8|F7|IDE|VCL|\.dfm|ошибк|отлад|шаг/i,
    ex: {
      title: 'Watch своими руками: печатаем каждый шаг', project: C('', LOOP),
      cond: 'Отладчик показывает переменные на каждом шаге. То же можно увидеть, если печатать <code>i</code> и <code>p</code> внутри цикла — «отладочная печать».',
      steps: [
        { t: 'Запуск: только итог <b>p = 42</b>. Как он получился — не видно.', do: [{ a: 'run' }] },
        { t: 'Добавляю в цикл строку: печатать <code>i</code> и <code>p</code> после каждого шага.', why: 'Это то же, что F8 + Watch в отладчике: видишь, как меняются переменные.', do: [{ a: 'stop' }, { a: 'code', u: 'Unit1', after: '        p = p * 2 + i;', text: '        cout << "i = " << i << ", p = " << p << endl;   // как Watch' }] },
        { t: 'Запуск: 3, 8, 19, 42 — каждый шаг как на ладони.', why: 'i=1: 1·2+1=3; i=2: 3·2+2=8; i=3: 8·2+3=19; i=4: 19·2+4=42. Потом i=5 — условие ложно, цикл кончился.', do: [{ a: 'run' }] }
      ],
      end: 'Если результат неверный — смотри шаги: брейкпоинт (F5), F8 (шаг), Watch (Ctrl+F5). Или отладочная печать.'
    },
    tasks: [
      { title: 'Предскажи и проверь', project: C('', '    int x = 2;\n    for (int i = 1; i <= 3; i++)\n    {\n        x = x * 3 - i;\n    }\n    cout << "x = " << x << endl;'),
        cond: 'Сначала посчитай в уме: x = 2; три шага <code>x = x * 3 - i</code>. Потом добавь в цикл печать <code>i</code> и <code>x</code> и запусти — сравни с тем, что насчитал.',
        checks: [
          ['В цикле печатаются i и x', function (P, K) { return K.code(P, /for[\s\S]*\{[\s\S]*cout[^;]*\bi\b[^;]*\bx\b[\s\S]*\}/); }],
          ['Запусти: шаги 5, 13, 36 и итог x = 36', function (P, K, ran, out) { return ran && K.out(out, ['5', '13', '36', 'x = 36']); }]
        ],
        hint: 'i=1: 2·3−1 = 5; i=2: 5·3−2 = 13; i=3: 13·3−3 = 36.',
        sol: '    int x = 2;\n    for (int i = 1; i <= 3; i++)\n    {\n        x = x * 3 - i;\n        cout << "i = " << i << ", x = " << x << endl;\n    }\n    cout << "x = " << x << endl;',
        note: 'Такие вопросы бывают в тесте: «что напечатает программа?» — считай по шагам, как отладчик.' },
      { title: 'Четыре ошибки сразу', project: C('', '    int n = 5\n    int s;\n    for (int i = 1; i < n; i++)\n        S = s + i;\n    cout << "Sum = " << s << endl;'),
        cond: 'Как в разборе: программа должна сложить числа от 1 до 5 (<b>15</b>). Найди и исправь <b>все 4</b> ошибки. Подумай, какая из них какого вида.',
        checks: [
          ['Синтаксическая: <code>int n = 5;</code>', function (P, K) { return K.code(P, /int\s+n\s*=\s*5\s*;/); }],
          ['Семантическая: <code>s = s + i</code> (маленькая s)', function (P, K) { return !K.code(P, /\bS\s*=/) && K.code(P, /\bs\s*=\s*s\s*\+\s*i|\bs\s*\+=\s*i/); }],
          ['Логическая: <code>int s = 0;</code>', function (P, K) { return K.code(P, /int\s+s\s*=\s*0/); }],
          ['Логическая: <code>i &lt;= n</code>', function (P, K) { return K.code(P, /i\s*<=\s*n/); }],
          ['Запусти: <b>Sum = 15</b>', function (P, K, ran, out) { return ran && K.out(out, ['15']); }]
        ],
        hint: 'Первые две найдёт компилятор (запускай после каждой правки). Две логические — только ты.',
        sol: '    int n = 5;                  // синтаксическая: была пропущена ;\n    int s = 0;                  // логическая: s не обнулили\n    for (int i = 1; i <= n; i++)   // логическая: было i < n\n        s = s + i;              // семантическая: было S — такого имени нет\n    cout << "Sum = " << s << endl;',
        note: 'Тест: «нет ;» — синтаксическая; «не тот результат» — логическая; «деление на ноль» — во время выполнения.' },
      { title: 'Факториал: ищи отладкой', project: C('', '    int n = 5, f = 0;\n    for (int i = 1; i <= n; i++)\n        f = f * i;\n    cout << n << "! = " << f << endl;'),
        cond: 'Нужно 5! = 1·2·3·4·5 = <b>120</b>, а программа печатает 0. Добавь печать <code>f</code> на каждом шаге, найди причину и исправь.',
        checks: [
          ['Начальное значение произведения — <code>f = 1</code>', function (P, K) { return K.code(P, /\bf\s*=\s*1\b/); }],
          ['Запусти: <b>5! = 120</b>', function (P, K, ran, out) { return ran && K.out(out, ['120']); }]
        ],
        hint: 'Печать покажет: f = 0, 0, 0… Ноль умножить на что угодно — ноль. Сумму начинают с 0, а произведение — с 1.',
        sol: '    int n = 5, f = 1;           // ← произведение начинают с 1\n    for (int i = 1; i <= n; i++)\n        f = f * i;\n    cout << n << "! = " << f << endl;',
        note: 'Классическая логическая ошибка: компилятор её не видит.' }
    ]
  };
})();
