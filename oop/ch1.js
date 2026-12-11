/* 📗 Курс ООП — темы 7–11 (по УМКД): принципы ООП, классы и объекты, IDE, проект и формы, свойства/методы/события */
(function () {
  'use strict';
  var H = function (c) { return OOPC.hlc(c); };
  var CH = window.OOP_CHAPTERS = window.OOP_CHAPTERS || [];
  var F1 = function (w, h, cap) { return { forms: [{ name: 'Form1', w: w || 380, h: h || 250, props: cap ? { Caption: cap } : {} }] }; };
  var CONS = function (body) { return { console: true, units: { Unit1: '//---------------------------------------------------------------------------\n#include <iostream>\n#include <conio.h>\n#pragma hdrstop\nusing namespace std;\n//---------------------------------------------------------------------------\n' + (body || '') + '#pragma argsused\nint main(int argc, char* argv[])\n{\n    getch();\n    return 0;\n}\n//---------------------------------------------------------------------------\n' } }; };
  window.OOP_CONS = CONS; window.OOP_F1 = F1;
  var term = function (rows) { return '<div class="term">' + rows.map(function (r) { return '<b>' + r[0] + (r[1] ? ' <span class="en">' + r[1] + '</span>' : '') + '</b><div>' + r[2] + '</div>'; }).join('') + '</div>'; };
  window.OOP_TERM = term;

  /* ======================= 7 ======================= */
  CH.push({
    n: 7, title: 'Основные понятия и принципы ООП', short: 'Класс, объект, поле, метод. Инкапсуляция, наследование, полиморфизм, абстракция.',
    theory: function () {
      return '<div class="sec"><h3>Что такое ООП</h3><p><b>ООП</b> <span class="en">object-oriented programming</span> — способ писать программы, где всё строится из <b>объектов</b>. Объект хранит свои данные и сам умеет с ними работать.</p>' +
        '<div class="two"><div class="tip"><b>Процедурный подход</b> <span class="en">procedural</span> (темы 1–6): данные отдельно, функции отдельно. <code>int age; void print(int age)</code>. Программа — это список действий.</div><div class="ok-box"><b>Объектный подход</b> <span class="en">object-oriented</span>: данные и функции вместе в объекте. <code>s.print()</code> — студент сам себя выводит. Программа — это объекты, которые общаются между собой.</div></div></div>' +
        '<div class="sec"><h3>Главные слова (они будут в тестах на английском)</h3>' + term([
          ['Класс', 'class', 'Шаблон, чертёж. Описывает, какие у объектов будут данные и действия. Сам по себе ничего не хранит.'],
          ['Объект', 'object / instance', 'Конкретная вещь, сделанная по чертежу. «Экземпляр класса». Объектов одного класса может быть много.'],
          ['Поле, атрибут', 'field / attribute / data member', 'Переменная внутри класса — данные объекта: <code>name</code>, <code>age</code>.'],
          ['Метод', 'method / member function', 'Функция внутри класса — что объект умеет: <code>show()</code>, <code>birthday()</code>.'],
          ['Состояние', 'state', 'Текущие значения полей. У двух объектов одного класса состояние разное.'],
          ['Поведение', 'behavior', 'Набор методов — что объект может делать.'],
          ['Сообщение', 'message', 'Один объект «просит» другой: вызывает его метод. Так объекты взаимодействуют.']]) +
        '<div class="diag"><svg viewBox="0 0 640 200" width="640"><rect x="10" y="40" width="190" height="120" rx="8" fill="#1e2740" stroke="#ffb648" stroke-dasharray="6 4"/><text x="105" y="62" fill="#ffb648" text-anchor="middle" font-weight="700">class Car (чертёж)</text><text x="24" y="90" fill="#e7ecf5" font-family="Consolas">brand, speed</text><text x="24" y="112" fill="#9aa6bd" font-size="12">поля — данные</text><text x="24" y="138" fill="#e7ecf5" font-family="Consolas">go(), stop()</text><text x="24" y="156" fill="#9aa6bd" font-size="12">методы — действия</text>' +
        [['car1', 'Toyota', '60', 20], ['car2', 'BMW', '120', 80], ['car3', 'Lada', '0', 140]].map(function (o, i) { return '<path d="M200 100 C 260 100, 270 ' + (o[3] + 20) + ', 330 ' + (o[3] + 20) + '" stroke="#5aa0ff" fill="none" marker-end="url(#ar)"/><g class="anim-obj" style="animation-delay:' + (0.4 + i * 0.5) + 's"><rect x="335" y="' + o[3] + '" width="290" height="44" rx="8" fill="#13291f" stroke="#2bb673"/><text x="347" y="' + (o[3] + 18) + '" fill="#2bb673" font-weight="700">объект ' + o[0] + '</text><text x="347" y="' + (o[3] + 36) + '" fill="#e7ecf5" font-family="Consolas" font-size="13">brand="' + o[1] + '"  speed=' + o[2] + '</text></g>'; }).join('') +
        '<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#5aa0ff"/></marker></defs></svg><p style="text-align:center;color:#9aa6bd;margin:4px 0 0;font-size:14px">Один класс → много объектов. Методы у всех одинаковые, а <b>состояние</b> (значения полей) у каждого своё.</p></div></div>' +
        '<div class="sec"><h3>4 принципа ООП</h3><table class="t"><tr><th>Принцип</th><th>По-простому</th><th>Где это в C++Builder</th></tr>' +
        '<tr><td><b>Инкапсуляция</b><br><span class="en">encapsulation</span></td><td>Данные и методы — в одной «капсуле», а внутренности спрятаны. Менять данные можно только через методы.</td><td>Ты пишешь <code>Edit1-&gt;Text</code>, а как Edit рисует буквы, тебе не видно. В своём классе поля прячут в <code>private:</code>.</td></tr>' +
        '<tr><td><b>Наследование</b><br><span class="en">inheritance</span></td><td>Новый класс делается на основе старого и получает всё его содержимое, плюс добавляет своё.</td><td><code>class TForm1 : public TForm</code> — твоя форма получила от TForm всё: заголовок, рамку, Show(), Close().</td></tr>' +
        '<tr><td><b>Полиморфизм</b><br><span class="en">polymorphism</span></td><td>«Много форм»: один и тот же вызов, а поведение у разных объектов разное.</td><td>У всех компонентов есть <code>Visible</code>, <code>Left</code>, <code>OnClick</code>, но щелчок у кнопки и у Label делает каждый своё. В своих классах — через <code>virtual</code>.</td></tr>' +
        '<tr><td><b>Абстракция</b><br><span class="en">abstraction</span></td><td>Берём только важное для задачи, лишнее отбрасываем.</td><td>У студента в программе — имя, возраст, GPA. Цвет глаз не нужен.</td></tr></table>' +
        '<div class="tip"><b>Абстракция ≠ инкапсуляция</b> (частый вопрос). Абстракция — <i>ЧТО</i> показать (выбираем главное). Инкапсуляция — <i>КАК</i> спрятать детали (private + методы доступа).</div>' +
        '<h4>Плюсы ООП</h4><ul><li><b>Повторное использование</b> <span class="en">reuse</span> — один класс, много объектов, наследование вместо копирования.</li><li><b>Модульность</b> — каждый класс отвечает за своё, ошибки легче искать.</li><li><b>Похоже на реальный мир</b> — Студент, Счёт, Кнопка — это объекты.</li><li><b>Легче расширять</b> — новый класс-наследник не ломает старый код.</li></ul>' +
        '<h4>Где применяют</h4><p>Оконные программы (вся VCL Builder — это классы), игры, банковские системы, моделирование.</p></div>' +
        '<div class="sec"><h3>Главный секрет Builder</h3><p>В C++Builder <b>всё — объекты</b>. Кинул на форму кнопку — Builder создал <b>объект</b> <code>Button1</code> <b>класса</b> <code>TButton</code>. Это видно в файле Unit1.h:</p>' +
        H('class TForm1 : public TForm          // наследование: TForm1 — наследник TForm\n{\n__published:\n        TButton *Button1;          // объект Button1 класса TButton\n        TEdit *Edit1;              // объект Edit1 класса TEdit\n        void __fastcall Button1Click(TObject *Sender);   // метод (обработчик)\n};') +
        '<p>В следующем шаге увидишь, как это появляется само.</p></div>';
    },
    demo: {
      project: F1(380, 220),
      first: 'Покажу, что каждый компонент на форме — это объект класса, а форма сама — объект. Жми «Начать».',
      steps: [
        { t: 'Это новый проект: <b>File → New → Application</b>. Серое окно с точками — <b>Form1</b>. Форма уже объект класса <code>TForm1</code>.', hl: 'form' },
        { t: 'Вверху — <b>палитра компонентов</b> <span class="en">Component Palette</span>, вкладка <b>Standard</b>. Это готовые классы: TButton, TEdit, TLabel…', hl: 'palette' },
        { t: 'Щёлкаю на кнопку <b>OK (TButton)</b>, потом на форму → появился <b>объект Button1</b> класса TButton.', a: 'drop', t2: 1, why: 'Класс TButton — чертёж. Button1 — конкретная кнопка (объект, экземпляр).', do: [{ a: 'drop', t: 'TButton', n: 'Button1', x: 24, y: 24 }] },
        { t: 'Ещё одна кнопка — <b>Button2</b>. Тот же класс, второй объект.', do: [{ a: 'drop', t: 'TButton', n: 'Button2', x: 24, y: 64 }] },
        { t: 'Слева <b>Object Inspector</b>. У Button1 меняю свойство <b>Caption</b> (надпись) на «Привет».', hl: 'oi', why: 'Свойство Caption — это поле объекта. У разных кнопок разное значение = разное <b>состояние</b>.', do: [{ a: 'prop', n: 'Button1', p: 'Caption', v: 'Привет' }] },
        { t: 'У Button2 Caption — «Пока». Класс один, а состояние у объектов разное.', do: [{ a: 'prop', n: 'Button2', p: 'Caption', v: 'Пока' }] },
        { t: 'Добавлю поле ввода <b>TEdit</b> — объект <b>Edit1</b>.', do: [{ a: 'drop', t: 'TEdit', n: 'Edit1', x: 128, y: 26 }, { a: 'prop', n: 'Edit1', p: 'Text', v: '' }] },
        { t: 'Открываю <b>Unit1.h</b>. Builder <b>сам</b> записал все объекты в класс формы: <code>TButton *Button1;</code>, <code>TEdit *Edit1;</code>. А строка <code>class TForm1 : public TForm</code> — это <b>наследование</b>.', hl: 'code', why: 'Компоненты — это поля (data members) класса TForm1. Поэтому в коде к ним можно обращаться по имени.', do: [{ a: 'view', v: 'code', u: 'Unit1', file: 'h' }] },
        { t: 'Теперь <b>поведение</b>: двойной щелчок по Button1 → создаётся метод <code>Button1Click</code> — он сработает при нажатии.', do: [{ a: 'view', v: 'form' }, { a: 'dbl', n: 'Button1' }] },
        { t: 'Пишу код: объект Button1 «посылает сообщение» объекту Edit1 — меняет его свойство Text.', why: '<code>Edit1-&gt;Text</code>: стрелка <code>-&gt;</code>, потому что Edit1 — указатель на объект (в Unit1.h: <code>TEdit *Edit1</code>).', do: [{ a: 'code', h: 'Button1Click', body: 'Edit1->Text = "Привет, я объект Edit1!";' }] },
        { t: 'И для Button2: очистить поле — вызвать <b>метод</b> <code>Clear()</code> объекта Edit1.', do: [{ a: 'view', v: 'form' }, { a: 'dbl', n: 'Button2' }, { a: 'code', h: 'Button2Click', body: 'Edit1->Clear();     // Clear() — метод объекта Edit1' }] },
        { t: '<b>F9</b> — запуск. Нажимаю «Привет», потом «Пока».', hl: 'run', do: [{ a: 'run', play: [{ f: 'Form1', c: 'Button1', click: 1, pause: 900 }, { f: 'Form1', c: 'Button2', click: 1, pause: 800 }, { f: 'Form1', c: 'Button1', click: 1 }] }] },
        { t: 'Итог: <b>класс</b> = TButton (чертёж), <b>объекты</b> = Button1, Button2. <b>Свойство</b> = Caption (состояние), <b>метод</b> = Clear() (поведение), <b>событие</b> = нажатие. Закрой программу (×) и переходи к практике.', do: [{ a: 'stop' }] }
      ]
    },
    tasks: [{
      title: 'Три объекта — три цвета', cond: 'Положи на форму <b>3 кнопки</b> (3 объекта класса TButton) с надписями <b>«Красный», «Зелёный», «Синий»</b>. По нажатию форма меняет цвет: свойство формы <code>Color</code> = <code>clRed</code> / <code>clGreen</code> / <code>clBlue</code>.',
      project: F1(380, 200),
      checks: [
        ['3 кнопки на форме (палитра Standard → OK)', function (P, K) { return K.has(P, 'TButton', 3); }],
        ['Caption: Красный, Зелёный, Синий (Object Inspector)', function (P, K) { return ['Крас', 'Зел', 'Син'].every(function (w) { return K.prop(P, 'TButton', 'Caption', new RegExp(w, 'i')); }); }],
        ['У каждой кнопки есть OnClick (двойной щелчок по кнопке)', function (P, K) { return K.comps(P, 'TButton').filter(function (c) { return c.events.OnClick; }).length >= 3; }],
        ['В коде: Color = clRed; clGreen; clBlue;', function (P, K) { return K.code(P, /Color\s*=\s*clRed/) && K.code(P, /Color\s*=\s*cl(Green|Lime)/) && K.code(P, /Color\s*=\s*clBlue/); }],
        ['Запусти F9 и понажимай', function (P, K, ran) { return ran; }]
      ],
      hint: 'Внутри обработчика формы можно писать просто <code>Color = clRed;</code> — это свойство самой формы (как <code>Form1-&gt;Color</code>).',
      sol: 'void __fastcall TForm1::Button1Click(TObject *Sender)\n{\n    Color = clRed;       // свойство Color у объекта Form1\n}\n//---------------------------------------------------------------------------\nvoid __fastcall TForm1::Button2Click(TObject *Sender)\n{\n    Color = clGreen;\n}\n//---------------------------------------------------------------------------\nvoid __fastcall TForm1::Button3Click(TObject *Sender)\n{\n    Color = clBlue;\n}',
      solNote: '3 объекта одного класса TButton, у каждого своё состояние (Caption) и свой обработчик события.'
    }]
  });

  /* ======================= 8 ======================= */
  var TRI8 = 'class Triangle\n{\nprivate:                      // закрыто: только для методов класса\n    int x1, y1, x2, y2, x3, y3;\npublic:                       // открыто: можно вызывать из main\n    void info()\n    {\n        cout << "You are working with class Triangle" << endl;\n    }\n    void SetCoord(int a, int b, int c, int d, int e, int f)   // setter\n    {\n        x1 = a; y1 = b; x2 = c; y2 = d; x3 = e; y3 = f;\n    }\n    void GetCoord()           // getter (вывод)\n    {\n        cout << "x1=" << x1 << " y1=" << y1 << "  x2=" << x2 << " y2=" << y2\n             << "  x3=" << x3 << " y3=" << y3 << endl;\n    }\n};\n//---------------------------------------------------------------------------\n';
  CH.push({
    n: 8, title: 'ООП: объекты и классы', short: 'Как объявить класс, private/public/protected, setter/getter, this, static, точка и стрелка.',
    theory: function () {
      return '<div class="sec"><h3>Как объявить класс</h3>' + H('class Student                  // имя класса\n{\nprivate:                       // доступ только изнутри класса\n    AnsiString name;           // поля (data members)\n    int age;\npublic:                        // доступ отовсюду\n    void setData(AnsiString n, int a) { name = n; age = a; }   // методы\n    void birthday() { age++; }                                 // (member functions)\n    AnsiString info() { return name + ", " + IntToStr(age); }\n};                             // ← точка с запятой ОБЯЗАТЕЛЬНА!') +
        '<p><b>Создать объект</b> — как переменную: <code>Student s;</code>. Обратиться к члену — через <b>точку</b>: <code>s.birthday();</code></p>' +
        '<p>Через <b>указатель</b> — <code>Student *p = new Student;</code>, тогда через <b>стрелку</b>: <code>p-&gt;birthday();</code>, а в конце <code>delete p;</code>.</p>' +
        '<div class="tip">Компоненты Builder (Button1, Edit1) — всегда <b>указатели</b>, поэтому у них всегда <code>-&gt;</code>: <code>Edit1-&gt;Text</code>.</div></div>' +
        '<div class="sec"><h3>Спецификаторы доступа</h3><table class="t"><tr><th>Раздел</th><th>Кто видит</th><th>Для чего</th></tr><tr><td><code>private:</code></td><td>только методы этого класса</td><td>данные (поля) — прячем</td></tr><tr><td><code>protected:</code></td><td>этот класс + <b>наследники</b></td><td>то, что нужно детям (тема 12)</td></tr><tr><td><code>public:</code></td><td>все</td><td>методы-«кнопки» для пользователя класса</td></tr></table>' +
        '<ul><li>В <code>class</code> по умолчанию всё <b>private</b>, в <code>struct</code> — <b>public</b>.</li><li>Это и есть <b>инкапсуляция</b>: поля private, работа — через public-методы.</li></ul>' +
        '<div class="trap">Написать <code>tr1.x1 = 10;</code>, если x1 в private, нельзя. Builder выдаст ошибку <b>E2247 \'Triangle::x1\' is not accessible</b>. Нужен <b>setter</b> — метод, который записывает значение.</div></div>' +
        '<div class="sec"><h3>Setter и getter</h3>' + term([['Setter', 'set-метод', 'Записывает значение в private-поле (можно с проверкой): <code>void setAge(int a) { if (a &gt; 0) age = a; }</code>'], ['Getter', 'get-метод', 'Возвращает значение поля: <code>int getAge() { return age; }</code>']]) + '</div>' +
        '<div class="sec"><h3>this, static и взаимодействие объектов</h3>' + term([
          ['this', 'указатель this', 'Указатель на <b>текущий</b> объект. Нужен, когда имя параметра совпадает с полем: <code>this-&gt;age = age;</code>'],
          ['static поле', 'static member', 'Одно на <b>все</b> объекты класса (общий счётчик). Обращаются <code>Student::count</code>.'],
          ['Взаимодействие', 'objects interaction', 'Объект передают в метод другого: <code>bool older(Student other) { return age &gt; other.age; }</code> — внутри класса доступ к private чужого объекта <b>того же класса</b> разрешён.']]) +
        H('class Student\n{\nprivate:\n    int age;\npublic:\n    static int count;                         // общий для всех\n    Student(int age) { this->age = age; count++; }   // this-> — поле, age — параметр\n    bool older(Student other) { return age > other.age; }\n};\nint Student::count = 0;                       // static поле задаётся снаружи') + '</div>' +
        '<div class="sec"><h3>Лабораторная «Class creation» (файл 1) — по шагам</h3><ol><li>Класс <code>Triangle</code> с public полями x1…y3 → объект <code>tr1</code>, <code>tr1.x1 = 10;</code> работает.</li><li>Добавили метод <code>info()</code> — функция внутри класса.</li><li>Переносим поля в <code>private</code> → <code>tr1.x1 = 10;</code> больше <b>не компилируется</b>.</li><li>Пишем <b>setter</b> <code>SetCoord()</code> (ввод через cin) и <b>getter</b> <code>GetCoord()</code> (вывод).</li></ol><p>В «Смотри в Builder» — всё это в консольном проекте (<b>File → New → Other → Console Wizard</b>), включая ошибку доступа.</p></div>' +
        '<div class="sec"><h3>Задачи из твоего файла «class tasks» — одна схема</h3><table class="t"><tr><th>Класс</th><th>private-поля</th><th>public-методы</th></tr><tr><td>Student</td><td>name, age, gpa</td><td>setData, changeGpa, birthday (age++), show</td></tr><tr><td>Car</td><td>brand, year, speed</td><td>setData, speedUp, slowDown (не ниже 0), show</td></tr><tr><td>Rectangle</td><td>width, height</td><td>setSize, area, perimeter, show</td></tr><tr><td>BankAccount</td><td>owner, number, balance</td><td>deposit, withdraw (если хватает), getBalance, show</td></tr><tr><td>Circle</td><td>radius</td><td>setRadius, area (πr²), circumference (2πr), show</td></tr><tr><td>Employee / Product / Book / Phone / Temperature</td><td colspan="2">так же: данные — private, действия — public, show() — вывод</td></tr></table></div>';
    },
    demo: {
      project: CONS(),
      first: 'Консольный проект (как в лабораторной «Class creation»). Покажу класс Triangle, объекты, private/public и ошибку доступа.',
      steps: [
        { t: 'Это консольное приложение: <b>File → New → Other → Console Wizard</b>. Программа начинается с <code>main()</code>. Палитра и формы тут не нужны.', hl: 'code' },
        { t: 'Пишу класс <b>Triangle</b> над main: поля в <code>private</code>, методы в <code>public</code>.', why: 'Класс объявляется ДО main, чтобы main о нём знал. После } класса — точка с запятой.', do: [{ a: 'code', u: 'Unit1', after: 'using namespace std;\n//---------------------------------------------------------------------------', text: TRI8 }] },
        { t: 'В main создаю объект <code>tr1</code> и вызываю его методы через <b>точку</b>.', do: [{ a: 'code', u: 'Unit1', after: 'int main(int argc, char* argv[])\n{', text: '    Triangle tr1;                        // объект класса Triangle\n    tr1.info();\n    tr1.SetCoord(0, 0, 3, 0, 0, 4);      // setter\n    tr1.GetCoord();                      // getter\n\n    Triangle tr2;                        // второй объект — своё состояние\n    tr2.SetCoord(1, 1, 5, 1, 1, 6);\n    tr2.GetCoord();' }] },
        { t: '<b>F9</b>. Каждый объект хранит свои координаты.', hl: 'run', do: [{ a: 'run', play: [{ wait: 2200 }] }] },
        { t: 'А что, если записать в private-поле напрямую? Добавлю <code>tr1.x1 = 10;</code> и запущу…', do: [{ a: 'stop' }, { a: 'code', u: 'Unit1', after: '    tr1.GetCoord();                      // getter', text: '    tr1.x1 = 10;                         // ← ПОПРОБУЕМ' }, { a: 'run' }] },
        { t: 'Ошибка внизу: <b>E2247 \'Triangle::x1\' is not accessible</b>. Это работа <b>инкапсуляции</b>: x1 в private. Менять — только через setter <code>SetCoord</code>.', why: 'На тестах: «private members can be accessed only by member functions of the class».' },
        { t: 'Убираю ошибочную строку — всё снова компилируется.', do: [{ a: 'fn', f: function (s) { s.setCode('Unit1', s.P.units.Unit1.replace('    tr1.x1 = 10;                         // ← ПОПРОБУЕМ\n', '')); } }, { a: 'run', play: [{ wait: 1500 }] }] },
        { t: 'Итог: <code>class</code> — чертёж; <code>Triangle tr1;</code> — объект; <code>tr1.метод()</code> — вызов через точку; private защищает данные; setter/getter — «двери» к ним.', do: [{ a: 'stop' }] }
      ]
    },
    tasks: [{
      title: 'Класс Student (задача 1)', cond: 'Консольный проект. Создай класс <b>Student</b>: private-поля <b>name, age, gpa</b>; public-методы: задать данные, изменить GPA, увеличить возраст на 1, вывести информацию. В main создай студента и вызови все методы.',
      en: 'Create a class Student. Fields (private): name, age, gpa. Methods (public): set the student\'s data, change the GPA, increase the age by 1, display student information.',
      project: CONS(),
      checks: [
        ['Есть class Student', function (P, K) { return K.code(P, /class\s+Student/); }],
        ['Поля в private:', function (P, K) { return K.code(P, /private\s*:[\s\S]*?\bgpa\b/); }],
        ['Методы в public:', function (P, K) { return K.code(P, /public\s*:/); }],
        ['Метод увеличивает возраст на 1 (age++)', function (P, K) { return K.code(P, /age\s*\+\+|\+\+\s*age|age\s*\+=\s*1|age\s*=\s*age\s*\+\s*1/); }],
        ['В main создан объект Student и вызваны методы', function (P, K) { return K.code(P, /Student\s+\w+\s*[;(]/) && K.code(P, /\b\w+\.\w+\s*\(/); }],
        ['Запусти F9 — вывод в консоли', function (P, K, ran) { return ran; }]
      ],
      hint: 'Строки в консоли — <code>string</code> (нужен <code>#include &lt;string&gt;</code>) или <code>AnsiString</code>. Вывод: <code>cout &lt;&lt; name &lt;&lt; " " &lt;&lt; age &lt;&lt; endl;</code>',
      sol: '#include <string>\nclass Student\n{\nprivate:\n    string name;\n    int age;\n    double gpa;\npublic:\n    void setData(string n, int a, double g) { name = n; age = a; gpa = g; }\n    void changeGpa(double g) { gpa = g; }\n    void birthday() { age++; }\n    void show() { cout << name << ", age " << age << ", GPA " << gpa << endl; }\n};\n\nint main(int argc, char* argv[])\n{\n    Student s;\n    s.setData("Aidar", 18, 3.2);\n    s.show();\n    s.changeGpa(3.6);\n    s.birthday();\n    s.show();\n    getch();\n    return 0;\n}'
    }, {
      title: 'Triangle из лабораторной', cond: 'Сделай как в файле «Class creation 1»: класс <b>Triangle</b>, координаты в <b>private</b>, setter <code>SetCoord()</code> вводит <b>все 6</b> координат через <code>cin</code>, getter <code>GetCoord()</code> выводит все 6. В main: создать tr1, вызвать info(), SetCoord(), GetCoord().',
      project: CONS(),
      checks: [
        ['class Triangle с private-полями', function (P, K) { return K.code(P, /class\s+Triangle[\s\S]*private\s*:/); }],
        ['SetCoord вводит все 6 координат (6 раз cin >>)', function (P, K) { return (K.all(P).match(/>>/g) || []).length >= 6; }],
        ['GetCoord выводит x3 и y3', function (P, K) { return K.code(P, /GetCoord[\s\S]*cout[\s\S]*x3[\s\S]*y3/); }],
        ['main вызывает tr1.SetCoord() и tr1.GetCoord()', function (P, K) { return K.code(P, /\.\s*SetCoord\s*\(/) && K.code(P, /\.\s*GetCoord\s*\(/); }],
        ['Запусти F9 и введи числа', function (P, K, ran) { return ran; }]
      ],
      hint: 'Ввод в тренажёре появится окошком «Программа ждёт ввод». В настоящем Builder — печатаешь в чёрном окне и жмёшь Enter.',
      sol: 'class Triangle\n{\nprivate:\n    int x1, y1, x2, y2, x3, y3;\npublic:\n    void info() { cout << "You are working with class Triangle" << endl; }\n    void SetCoord()\n    {\n        cout << "Coordinates of triangle vertices:" << endl;\n        cout << "x1 = "; cin >> x1;\n        cout << "y1 = "; cin >> y1;\n        cout << "x2 = "; cin >> x2;\n        cout << "y2 = "; cin >> y2;\n        cout << "x3 = "; cin >> x3;\n        cout << "y3 = "; cin >> y3;\n    }\n    void GetCoord()\n    {\n        cout << "x1 = " << x1 << " y1 = " << y1 << endl;\n        cout << "x2 = " << x2 << " y2 = " << y2 << endl;\n        cout << "x3 = " << x3 << " y3 = " << y3 << endl;\n    }\n};\n\nint main(int argc, char* argv[])\n{\n    Triangle tr1;\n    tr1.info();\n    tr1.SetCoord();\n    tr1.GetCoord();\n    getch();\n    return 0;\n}'
    }]
  });

  /* ======================= 9 ======================= */
  CH.push({
    n: 9, title: 'Среда разработки Borland C++Builder', short: 'Части IDE, файлы проекта, компиляция и отладка, ошибки, визуальные и невизуальные компоненты.',
    theory: function () {
      return '<div class="sec"><h3>IDE и C++Builder</h3>' + term([['IDE', 'Integrated Development Environment', 'Интегрированная среда разработки: редактор кода + конструктор форм + компилятор + отладчик в одной программе.'], ['C++Builder 6', 'Borland, 2002', 'IDE для языка C++ с <b>визуальным</b> проектированием окон (RAD — <span class="en">Rapid Application Development</span>). Основа — библиотека классов <b>VCL</b> <span class="en">Visual Component Library</span>.']]) + '</div>' +
        '<div class="sec"><h3>Части окна Builder</h3><table class="t"><tr><th>Часть</th><th>Что делает</th></tr>' +
        [['Main Menu, Speed Bar', 'главное меню (File, Edit, View, Project, Run…) и панель быстрых кнопок (▶ Run)'], ['Component Palette', 'палитра компонентов по вкладкам: Standard, Additional, Win32, System, Dialogs, Samples… Каждый значок — класс VCL'], ['Form Designer', 'конструктор формы: окно с сеткой точек, сюда кидают компоненты, двигают и растягивают'], ['Object Inspector (F11)', 'свойства (<b>Properties</b>) и события (<b>Events</b>) выделенного компонента'], ['Code Editor (Source Code Editor)', 'редактор кода Unit1.cpp / Unit1.h; F12 — переключиться форма ↔ код'], ['Project Manager', 'список файлов проекта (View → Project Manager, Ctrl+Alt+F11)'], ['Class Explorer', 'дерево классов и методов проекта']].map(function (r) { return '<tr><td><b>' + r[0] + '</b></td><td>' + r[1] + '</td></tr>'; }).join('') + '</table></div>' +
        '<div class="sec"><h3>Файлы проекта</h3><table class="t"><tr><th>Файл</th><th>Что внутри</th></tr>' + [['Project1.bpr', 'файл проекта (настройки, список модулей)'], ['Project1.cpp', 'главный файл: WinMain, Application-&gt;CreateForm(…), Application-&gt;Run()'], ['Unit1.cpp', 'твой код: обработчики событий'], ['Unit1.h', 'объявление класса формы TForm1 (компоненты, методы)'], ['Unit1.dfm', 'вид формы: какие компоненты, их свойства из Object Inspector'], ['Project1.res', 'ресурсы (иконка)'], ['*.obj', 'скомпилированные модули'], ['Project1.exe', 'готовая программа']].map(function (r) { return '<tr><td><code>' + r[0] + '</code></td><td>' + r[1] + '</td></tr>'; }).join('') + '</table></div>' +
        '<div class="sec"><h3>Компиляция и запуск</h3><div class="life"><span>Код .cpp</span><i>→ компилятор →</i><span>.obj</span><i>→ компоновщик (linker) →</i><span>.exe</span><i>→</i><span>запуск</span></div>' +
        '<table class="t"><tr><th>Клавиша</th><th>Действие</th></tr>' + [['F9', 'Run — собрать и запустить'], ['Ctrl+F9', 'Make — только скомпилировать'], ['Ctrl+F2', 'Program Reset — остановить программу'], ['F5', 'поставить точку останова (breakpoint)'], ['F7 / F8', 'шаг с заходом в функцию (Trace Into) / шаг без захода (Step Over)'], ['F4', 'выполнить до курсора'], ['Ctrl+F5', 'добавить переменную в Watch (следить за значением)'], ['F12', 'форма ↔ код'], ['F11', 'Object Inspector'], ['Alt+F11', 'File → Include Unit Hdr (подключить другую форму)']].map(function (r) { return '<tr><td><b>' + r[0] + '</b></td><td>' + r[1] + '</td></tr>'; }).join('') + '</table>' +
        '<p><b>Отладка</b> <span class="en">debugging</span> — поиск и исправление ошибок: ставим breakpoint, идём по шагам F7/F8, смотрим значения переменных (наведи мышь или Watch).</p></div>' +
        '<div class="sec"><h3>3 вида ошибок</h3><table class="t"><tr><th>Вид</th><th>Пример</th><th>Кто найдёт</th></tr><tr><td><b>Синтаксическая</b> <span class="en">syntax</span></td><td>забыл <code>;</code>, <code>}</code>, опечатка в слове <code>itn</code></td><td>компилятор, сразу (E2379 Statement missing ;)</td></tr><tr><td><b>Семантическая</b> <span class="en">semantic</span></td><td>правила языка нарушены по смыслу: необъявленная переменная, строка в int, доступ к private</td><td>компилятор (Undefined symbol, not accessible)</td></tr><tr><td><b>Логическая</b> <span class="en">logical</span></td><td>программа работает, но ответ неверный: <code>area = w + h</code></td><td>только ты — тестированием и отладкой</td></tr></table></div>' +
        '<div class="sec"><h3>Визуальные и невизуальные компоненты</h3><div class="two"><div class="ok-box"><b>Визуальные</b> <span class="en">visual controls</span><br>Видны в работающей программе: <b>TButton, TEdit, TLabel, TMemo, TListBox, TImage</b>. Пользователь на них смотрит и нажимает. Наследники <code>TControl</code>.</div><div class="tip"><b>Невизуальные</b> <span class="en">non-visual components</span><br>На форме в Builder — маленький значок, а в программе их <b>не видно</b>. Работают «за кадром»: <b>TTimer</b> (таймер), <b>TOpenDialog</b> (окно открытия файла), <b>TMainMenu</b> (меню). Наследники <code>TComponent</code>, но не TControl.</div></div></div>';
    },
    demo: {
      project: F1(360, 170, 'Часы'),
      first: 'Экскурсия по Builder: подсвечу каждую часть. Потом сделаем часы на невизуальном Timer и посмотрим синтаксическую ошибку.',
      steps: [
        { t: '<b>Главное меню</b> <span class="en">Main Menu</span>: File (новый проект, новая форма, сохранить), View, Project, Run, Component.', hl: 'menu' },
        { t: '<b>Speed Bar</b> — быстрые кнопки. Зелёный ▶ — Run (F9), F12 — форма/код.', hl: 'speed' },
        { t: '<b>Component Palette</b> — классы VCL по вкладкам. Standard — основные, System — Timer, Dialogs — окна выбора файла.', hl: 'palette' },
        { t: '<b>Object Inspector</b>: вкладка <b>Properties</b> — свойства (как выглядит).', hl: 'props' },
        { t: 'Вкладка <b>Events</b> — события (когда сработает твой код).', hl: 'events' },
        { t: '<b>Form Designer</b> — окно будущей программы. Сюда кидаем компоненты.', hl: 'form' },
        { t: '<b>Code Editor</b> — Unit1.cpp (твой код) и Unit1.h (объявление класса формы). Вкладки файлов сверху. Это F12.', hl: 'code', do: [{ a: 'view', v: 'code', u: 'Unit1' }] },
        { t: 'Делаем часы. Кладу <b>TLabel</b> и ставлю крупный шрифт.', hl: null, do: [{ a: 'view', v: 'form' }, { a: 'drop', t: 'TLabel', n: 'Label1', x: 40, y: 48 }, { a: 'prop', n: 'Label1', p: 'Caption', v: '00:00:00' }, { a: 'prop', n: 'Label1', p: 'FontSize', v: '28' }] },
        { t: 'Вкладка <b>System</b> → <b>TTimer</b>. На форме он — маленький значок: это <b>невизуальный</b> компонент, в программе его не будет видно.', do: [{ a: 'drop', t: 'TTimer', n: 'Timer1', x: 300, y: 8 }] },
        { t: 'Свойство <b>Interval = 1000</b> (мс) — событие OnTimer раз в секунду.', do: [{ a: 'prop', n: 'Timer1', p: 'Interval', v: '1000' }] },
        { t: 'Events → <b>OnTimer</b> → двойной щелчок. Пишу код… и специально забываю <code>;</code>.', do: [{ a: 'ev', n: 'Timer1', e: 'OnTimer' }, { a: 'code', h: 'Timer1Timer', body: 'Label1->Caption = TimeToStr(Time())' }] },
        { t: 'F9 → внизу <b>синтаксическая ошибка</b> <code>E2379 Statement missing ;</code>, строка выделена.', why: 'Синтаксические ошибки ловит компилятор ещё до запуска.', do: [{ a: 'run' }] },
        { t: 'Ставлю <code>;</code> и снова F9. Часы идут, а Timer на форме не видно — он невизуальный.', do: [{ a: 'fn', f: function (s) { s.setCode('Unit1', s.P.units.Unit1.replace('TimeToStr(Time())\n', 'TimeToStr(Time());   // TimeToStr — время в текст\n')); } }, { a: 'run', play: [{ wait: 3200 }] }] },
        { t: 'Итог: палитра → форма → Object Inspector (Properties/Events) → код → F9. Это путь любой программы в Builder.', do: [{ a: 'stop' }] }
      ]
    },
    tasks: [{
      title: 'Секундомер', cond: 'Сделай секундомер: <b>Label</b> показывает число секунд, невизуальный <b>Timer</b> каждую секунду прибавляет 1, кнопка <b>«Старт/Стоп»</b> включает и выключает таймер (<code>Timer1-&gt;Enabled</code>).',
      project: F1(320, 170, 'Секундомер'),
      checks: [
        ['На форме Label, Button и Timer (вкладка System)', function (P, K) { return K.has(P, 'TLabel') && K.has(P, 'TButton') && K.has(P, 'TTimer'); }],
        ['У Timer есть событие OnTimer', function (P, K) { return K.ev(P, 'TTimer', 'OnTimer'); }],
        ['Счётчик увеличивается (k++)', function (P, K) { return K.code(P, /\+\+|\+=\s*1/); }],
        ['Кнопка включает/выключает таймер (Enabled)', function (P, K) { return K.code(P, /Timer1\s*->\s*Enabled\s*=/); }],
        ['Запусти и проверь', function (P, K, ran) { return ran; }]
      ],
      hint: 'Счётчик — глобальная переменная над обработчиками: <code>int k = 0;</code>. Чтобы таймер не тикал сразу, поставь у Timer1 свойство <b>Enabled = false</b>.',
      sol: 'int k = 0;                       // глобальная переменная — счётчик\n\nvoid __fastcall TForm1::Timer1Timer(TObject *Sender)\n{\n    k++;\n    Label1->Caption = IntToStr(k) + " сек";\n}\n//---------------------------------------------------------------------------\nvoid __fastcall TForm1::Button1Click(TObject *Sender)\n{\n    Timer1->Enabled = !Timer1->Enabled;   // включить ↔ выключить\n}'
    }]
  });

  /* ======================= 10 ======================= */
  var V2 = {
    b1: 'if (Edit1->Text == "" || Edit2->Text == "" || Edit3->Text == "")\n{\n    ShowMessage("Заполните все поля!");\n    return;\n}\nif (Application->MessageBox("Подтвердить покупку?", "Подтверждение", MB_YESNO) == IDYES)\n{\n    Form2->Label1->Caption = Edit1->Text;      // передаём данные\n    Form2->Label2->Caption = Edit2->Text;      // во вторую форму\n    Form2->Label3->Caption = Edit3->Text;\n    Form2->Show();\n}',
    show: 'double price = StrToFloat(Label2->Caption);\nint qty = StrToInt(Label3->Caption);\ndouble total = price * qty;\nLabel4->Caption = "Итого: " + FloatToStr(total) + " тг";\nif (total >= 100000)\n    Label5->Caption = "Крупный заказ — скидка 10%!";\nelse if (total >= 20000)\n    Label5->Caption = "Хороший заказ — доставка бесплатно";\nelse\n    Label5->Caption = "Небольшой заказ";'
  };
  CH.push({
    n: 10, title: 'Создание проекта. Формы. Дизайнер форм', short: 'Этапы создания приложения, форма и её код, несколько форм: Show, ShowModal, Hide, Close.',
    theory: function () {
      return '<div class="sec"><h3>Проект и форма</h3>' + term([['Проект', 'project', 'Набор файлов, из которых собирается одна программа .exe (Project1.bpr + модули Unit + формы .dfm).'], ['Форма', 'form', 'Окно программы. Объект класса <code>TForm1</code> — наследника <code>TForm</code>. На форму кладут компоненты.'], ['GUI', 'graphical user interface', 'Графический интерфейс: окна, кнопки, поля — вместо чёрной консоли.'], ['Form Designer', 'дизайнер форм', 'Окно с сеткой, где мышью расставляют компоненты.']]) + '</div>' +
        '<div class="sec"><h3>Этапы создания приложения</h3><ol><li><b>File → New → Application</b> — новый проект с Form1.</li><li>Положить компоненты с палитры (щелчок по значку → щелчок по форме).</li><li>Настроить свойства в Object Inspector (Caption, Name, Text…).</li><li>Создать обработчики событий (Events / двойной щелчок) и написать код.</li><li><b>File → Save All</b> — сохранить (Unit1.cpp, Project1.bpr) в <b>свою папку</b>.</li><li><b>F9</b> — запуск, проверка.</li></ol>' +
        '<h4>Положение и размер компонента</h4><ul><li>Мышью: перетащить (двигать), тянуть за чёрные квадратики (размер).</li><li>Точно: свойства <b>Left, Top</b> (координаты), <b>Width, Height</b> (размер) в Object Inspector.</li><li>Выровнять несколько: выделить с Shift → Edit → Align.</li></ul>' +
        '<h4>Связь формы и кода</h4><table class="t"><tr><td><code>Unit1.dfm</code></td><td>вид: компоненты и их свойства (меняешь мышью/Object Inspector)</td></tr><tr><td><code>Unit1.h</code></td><td>класс TForm1: список компонентов и обработчиков (Builder пишет сам)</td></tr><tr><td><code>Unit1.cpp</code></td><td>тело обработчиков — твой код</td></tr></table></div>' +
        '<div class="sec"><h3>Несколько форм</h3><ol><li><b>File → New → Form</b> → появится Form2 (Unit2.cpp, Unit2.h).</li><li>В Unit1.cpp: <b>File → Include Unit Hdr…</b> (Alt+F11) → Unit2. Появится <code>#include "Unit2.h"</code>. Без этого — ошибка <b>Undefined symbol \'Form2\'</b>.</li><li>Обращение к чужой форме: <code>Form2-&gt;Label1-&gt;Caption = Edit1-&gt;Text;</code></li></ol>' +
        '<table class="t"><tr><th>Метод</th><th>Что делает</th></tr><tr><td><code>Form2-&gt;Show();</code></td><td>показать окно; обе формы работают одновременно (<b>немодальное</b>)</td></tr><tr><td><code>Form2-&gt;ShowModal();</code></td><td>показать <b>модально</b>: пока не закроешь Form2, Form1 недоступна (как окно «Сохранить как»)</td></tr><tr><td><code>Form2-&gt;Hide();</code></td><td>спрятать (объект живёт, данные сохраняются)</td></tr><tr><td><code>Close();</code></td><td>закрыть форму. Закрыть <b>главную</b> (Form1) = завершить программу</td></tr></table>' +
        '<div class="tip">Все формы создаются при запуске сами — в Project1.cpp: <code>Application-&gt;CreateForm(__classid(TForm2), &amp;Form2);</code>. Главная — та, что создана первой (Form1).</div></div>' +
        '<div class="sec"><h3>Частые ошибки</h3><ul><li>Нет <code>#include "Unit2.h"</code> → Undefined symbol \'Form2\'.</li><li><code>Form2.Label1</code> через точку → ошибка: формы и компоненты — указатели, нужно <code>-&gt;</code>.</li><li>Form2 не появилась → забыл <code>Form2-&gt;Show()</code>.</li></ul></div>';
    },
    demo: {
      project: F1(330, 170, 'Заказ билетов'),
      first: 'Сделаем заказ билетов на двух формах и увидим разницу Show и ShowModal.',
      steps: [
        { t: 'Form1: подпись <b>Label</b> «Имя:» и поле <b>Edit1</b>.', do: [{ a: 'drop', t: 'TLabel', n: 'Label1', x: 16, y: 20 }, { a: 'prop', n: 'Label1', p: 'Caption', v: 'Имя:' }, { a: 'drop', t: 'TEdit', n: 'Edit1', x: 96, y: 16 }, { a: 'prop', n: 'Edit1', p: 'Text', v: '' }] },
        { t: '«Билетов:» и <b>Edit2</b>.', do: [{ a: 'drop', t: 'TLabel', n: 'Label2', x: 16, y: 56 }, { a: 'prop', n: 'Label2', p: 'Caption', v: 'Билетов:' }, { a: 'drop', t: 'TEdit', n: 'Edit2', x: 96, y: 52 }, { a: 'prop', n: 'Edit2', p: 'Text', v: '' }] },
        { t: 'Кнопка <b>«Заказать»</b>.', do: [{ a: 'drop', t: 'TButton', n: 'Button1', x: 96, y: 96, w: 121 }, { a: 'prop', n: 'Button1', p: 'Caption', v: 'Заказать' }] },
        { t: '<b>File → New → Form</b> — вторая форма <b>Form2</b> (и файлы Unit2.cpp, Unit2.h).', hl: 'menu', do: [{ a: 'newform' }] },
        { t: 'На Form2 — Label1 и Label2 для чека и кнопка «OK».', hl: null, do: [{ a: 'prop', n: 'Form2', p: 'Caption', v: 'Ваш заказ' }, { a: 'drop', t: 'TLabel', n: 'Label1', x: 20, y: 24, f: 'Form2' }, { a: 'drop', t: 'TLabel', n: 'Label2', x: 20, y: 52, f: 'Form2' }, { a: 'drop', t: 'TButton', n: 'Button1', x: 20, y: 100, f: 'Form2' }, { a: 'prop', n: 'Button1', p: 'Caption', v: 'OK' }] },
        { t: 'Кнопка OK закрывает Form2: двойной щелчок → <code>Close();</code>', do: [{ a: 'dbl', n: 'Button1' }, { a: 'code', h: 'Button1Click', u: 'Unit2', body: 'Close();          // закрыть эту форму' }] },
        { t: 'Важно: имена Label1, Button1 есть на обеих формах — это разные объекты, у каждой формы свои.', why: 'Поэтому из Form1 пишут <code>Form2-&gt;Label1</code> — «Label1, который на Form2».' },
        { t: 'Возвращаюсь к Form1 и подключаю вторую форму: <b>File → Include Unit Hdr → Unit2</b> (Alt+F11).', hl: 'code', do: [{ a: 'view', v: 'form', f: 'Form1' }, { a: 'incl', u: 'Unit1', h: 'Unit2' }] },
        { t: 'Код кнопки «Заказать»: проверить поля, посчитать и передать текст в Label на Form2, открыть её <b>модально</b>.', hl: null, do: [{ a: 'view', v: 'form', f: 'Form1' }, { a: 'dbl', n: 'Button1' }, { a: 'code', h: 'Button1Click', u: 'Unit1', body: 'if (Edit1->Text == "" || Edit2->Text == "")\n{\n    ShowMessage("Заполните имя и количество!");\n    return;\n}\nint n = StrToInt(Edit2->Text);\nForm2->Label1->Caption = "Покупатель: " + Edit1->Text;\nForm2->Label2->Caption = "Билетов: " + IntToStr(n) + ", к оплате " + IntToStr(n * 2000) + " тг";\nForm2->ShowModal();      // пока Form2 открыта, Form1 недоступна' }] },
        { t: 'F9: ввожу данные, жму «Заказать». Пока Form2 открыта, по Form1 щёлкнуть нельзя — это <b>ShowModal</b>.', hl: 'run', do: [{ a: 'run', play: [{ f: 'Form1', c: 'Edit1', type: 'Аружан' }, { f: 'Form1', c: 'Edit2', type: '3' }, { f: 'Form1', c: 'Button1', click: 1, pause: 1800 }, { f: 'Form2', c: 'Button1', click: 1 }] }] },
        { t: 'Если заменить <code>ShowModal()</code> на <code>Show()</code>, обе формы будут работать одновременно. Закрыть Form1 (×) = выйти из программы.', do: [{ a: 'stop' }] }
      ]
    },
    tasks: [{
      title: 'Вариант 2 (срез): стоимость покупки', cond: 'На <b>Form1</b> пользователь вводит название товара, цену и количество. <b>После подтверждения</b> данные передаются на <b>Form2</b>. Form2 показывает детали покупки, считает итог и выводит сообщение в зависимости от суммы.',
      en: 'Create an application for calculating the cost of a purchase. On the first form, the user must enter the product name, price, and quantity. After confirmation, transfer the data to the second form. The second form must display the purchase details, calculate the total cost, and show a message depending on the order total.',
      project: F1(330, 200, 'Покупка'),
      checks: [
        ['Form1: 3 поля Edit (товар, цена, количество) и кнопка', function (P, K) { return K.has(P, 'TEdit', 3, 'Form1') && K.has(P, 'TButton', 1, 'Form1'); }],
        ['Есть Form2 (File → New → Form)', function (P, K) { return K.forms(P, 2); }],
        ['В Unit1.cpp подключён Unit2.h (Alt+F11)', function (P) { return /#include\s*"Unit2\.h"/.test(P.units.Unit1); }],
        ['Подтверждение: MessageBox(… MB_YESNO) или CheckBox', function (P, K) { return K.code(P, /MessageBox|Checked/); }],
        ['Данные передаются: Form2->… = Edit…->Text', function (P, K) { return K.code(P, /Form2\s*->\s*\w+\s*->\s*\w+\s*=\s*Edit\d\s*->\s*Text/); }],
        ['Form2 показана: Show() или ShowModal()', function (P, K) { return K.code(P, /Form2\s*->\s*Show(Modal)?\s*\(/); }],
        ['Итог = цена × количество и сообщение по сумме (if)', function (P, K) { return K.code(P, /\w+\s*\*\s*\w+/) && K.code(P, /if\s*\(\s*\w*total|if\s*\(\s*\w*sum|if\s*\(\s*\w+\s*>=?/i); }],
        ['Запусти и проверь', function (P, K, ran) { return ran; }]
      ],
      hint: 'Итог удобно считать в событии <b>OnShow</b> формы Form2 (Form2 → Object Inspector → Events → OnShow): оно срабатывает, когда форма появляется.',
      sol: '//===== Unit1.cpp =====\n#include "Unit2.h"            // Alt+F11\n\nvoid __fastcall TForm1::Button1Click(TObject *Sender)\n{\n' + V2.b1.split('\n').map(function (l) { return '    ' + l; }).join('\n') + '\n}\n\n//===== Unit2.cpp  (Form2: Label1..Label5, событие OnShow) =====\nvoid __fastcall TForm2::FormShow(TObject *Sender)\n{\n' + V2.show.split('\n').map(function (l) { return '    ' + l; }).join('\n') + '\n}',
      solNote: 'Form1 только собирает и передаёт данные, а Form2 сама считает итог в OnShow — как в условии.'
    }]
  });

  /* ======================= 11 ======================= */
  var V4 = {
    b1: 'if (Edit1->Text == "" || Edit2->Text == "" || Edit3->Text == "")\n{\n    ShowMessage("Заполните все поля!");\n    return;\n}\nForm2->Memo1->Lines->Clear();\nForm2->Memo1->Lines->Add("Сотрудник: " + Edit1->Text);\nForm2->Memo1->Lines->Add("Отработано часов: " + Edit2->Text);\nForm2->Memo1->Lines->Add("Ставка: " + Edit3->Text + " тг/час");\nForm2->Show();',
    show: 'int hours = StrToInt(Form1->Edit2->Text);\ndouble rate = StrToFloat(Form1->Edit3->Text);\ndouble salary = hours * rate;\nMemo1->Lines->Add("Зарплата: " + FloatToStr(salary) + " тг");\nif (salary >= 500000)\n{\n    Label1->Caption = "Категория: высокий доход";\n    Label1->Color = clLime;\n}\nelse if (salary >= 200000)\n{\n    Label1->Caption = "Категория: средний доход";\n    Label1->Color = clYellow;\n}\nelse\n{\n    Label1->Caption = "Категория: низкий доход";\n    Label1->Color = clRed;\n}'
  };
  CH.push({
    n: 11, title: 'Работа с формами: свойства, методы, события', short: 'Свойство ≠ метод ≠ событие. Object Inspector и код, обработчики, Sender, порядок событий формы.',
    theory: function () {
      return '<div class="sec"><h3>Три главных слова</h3><table class="t"><tr><th></th><th>Что это</th><th>Пример</th><th>Как узнать</th></tr>' +
        '<tr><td><b>Свойство</b><br><span class="en">property</span></td><td>характеристика объекта: какой он</td><td><code>Caption</code>, <code>Color</code>, <code>Width</code>, <code>Text</code></td><td>пишется <b>с =</b>: <code>Label1-&gt;Caption = "Hi";</code></td></tr>' +
        '<tr><td><b>Метод</b><br><span class="en">method</span></td><td>действие объекта: что он умеет</td><td><code>Show()</code>, <code>Close()</code>, <code>Clear()</code>, <code>SetFocus()</code></td><td>пишется <b>со скобками ()</b>: <code>Edit1-&gt;Clear();</code></td></tr>' +
        '<tr><td><b>Событие</b><br><span class="en">event</span></td><td>сигнал «что-то случилось»</td><td><code>OnClick</code>, <code>OnCreate</code>, <code>OnChange</code>, <code>OnKeyPress</code></td><td>начинается с <b>On…</b>, на вкладке Events</td></tr></table>' +
        '<p><b>Обработчик события</b> <span class="en">event handler</span> — метод формы, который выполняется, когда событие произошло:</p>' + H('void __fastcall TForm1::Button1Click(TObject *Sender)\n{\n    // сюда пишешь, что делать при нажатии Button1\n}') +
        '<ul><li><b>Связь события с методом</b>: в Object Inspector → Events у Button1 в строке OnClick записано имя <code>Button1Click</code>. Двойной щелчок по строке создаёт метод.</li><li>Один обработчик можно выбрать для нескольких кнопок (стрелка в строке события). Кто нажат — подскажет <b>Sender</b>.</li><li><code>__fastcall</code> — способ вызова, обязателен для методов VCL.</li></ul></div>' +
        '<div class="sec"><h3>Менять свойства: два способа</h3><div class="two"><div class="ok-box"><b>На этапе проектирования</b> <span class="en">design time</span><br>Object Inspector → Properties → вписал значение. Сохраняется в .dfm.</div><div class="tip"><b>Во время работы</b> <span class="en">run time</span><br>Кодом в обработчике: <code>Form1-&gt;Color = clRed;</code> или внутри своей формы просто <code>Color = clRed;</code></div></div></div>' +
        '<div class="sec"><h3>Главные свойства формы</h3><table class="t">' + [['Caption', 'текст в заголовке окна'], ['Name', 'имя в коде (Form1)'], ['Color', 'цвет фона: clRed, clBtnFace…'], ['Width, Height / Left, Top', 'размер / положение'], ['Position', 'poScreenCenter — по центру экрана'], ['BorderStyle', 'bsSizeable (можно тянуть), bsSingle, bsDialog, bsNone'], ['BorderIcons', 'кнопки в заголовке: свернуть, развернуть'], ['WindowState', 'wsNormal, wsMaximized, wsMinimized'], ['FormStyle', 'fsStayOnTop — поверх всех окон'], ['Font', 'шрифт для всех компонентов формы'], ['Visible, Enabled', 'видна / доступна']].map(function (r) { return '<tr><td><b>' + r[0] + '</b></td><td>' + r[1] + '</td></tr>'; }).join('') + '</table>' +
        '<h4>Методы формы</h4><p><code>Show()</code>, <code>ShowModal()</code>, <code>Hide()</code>, <code>Close()</code>, <code>Repaint()</code>, <code>SetFocus()</code></p>' +
        '<h4>События формы и компонентов</h4><table class="t">' + [['OnCreate', 'форма создана (один раз при запуске) — начальные настройки'], ['OnShow', 'форма появляется на экране'], ['OnActivate', 'форма стала активной'], ['OnClose', 'форму закрывают'], ['OnDestroy', 'форма уничтожается'], ['OnClick / OnDblClick', 'щелчок / двойной щелчок'], ['OnKeyPress', 'нажата клавиша (Key — какая)'], ['OnChange', 'изменился текст (Edit, Memo, ComboBox)'], ['OnMouseMove', 'мышь двигается'], ['OnResize', 'изменился размер'], ['OnPaint', 'надо перерисовать'], ['OnTimer', 'сработал таймер']].map(function (r) { return '<tr><td><b>' + r[0] + '</b></td><td>' + r[1] + '</td></tr>'; }).join('') + '</table>' +
        '<div class="life"><b>Порядок событий формы:</b> <span>OnCreate</span><i>→</i><span>OnShow</span><i>→</i><span>OnActivate</span><i>→</i><span>OnPaint</span><i>… работа …</i><span>OnClose</span><i>→</i><span>OnDestroy</span></div></div>' +
        '<div class="sec"><h3>Компоненты и их главное</h3><table class="t"><tr><th>Компонент</th><th>Свойство</th><th>Метод</th><th>Событие</th></tr>' + [['TEdit', 'Text', 'Clear(), SetFocus()', 'OnChange, OnKeyPress'], ['TLabel', 'Caption, Font->Color', '—', 'OnClick'], ['TButton', 'Caption, Enabled', '—', 'OnClick'], ['TMemo', 'Lines, Text', 'Lines->Add(), Clear()', 'OnChange'], ['TListBox', 'Items, ItemIndex', 'Items->Add(), Clear()', 'OnClick'], ['TComboBox', 'Items, ItemIndex, Text', 'Items->Add()', 'OnChange'], ['TCheckBox', 'Checked, Caption', '—', 'OnClick'], ['TRadioGroup', 'Items, ItemIndex', '—', 'OnClick'], ['TTimer', 'Interval, Enabled', '—', 'OnTimer']].map(function (r) { return '<tr><td><b>' + r[0] + '</b></td><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td></tr>'; }).join('') + '</table>' +
        '<h4>Перевод текст ↔ число</h4>' + H('int a = StrToInt(Edit1->Text);          // текст → целое\ndouble x = StrToFloat(Edit2->Text);      // текст → дробное (в рус. Windows: 2,5)\nLabel1->Caption = IntToStr(a);           // целое → текст\nLabel2->Caption = FloatToStr(x);         // дробное → текст') + '</div>';
    },
    demo: {
      project: F1(360, 190, 'Form1'),
      first: 'Строим вариант 4 со среза — расчёт зарплаты на двух формах. Увидим свойства, методы и разные события: OnCreate, OnKeyPress, OnClick, OnShow.',
      steps: [
        { t: 'Form1: три подписи и три поля — ФИО, часы, ставка.', do: [{ a: 'drop', t: 'TLabel', n: 'Label1', x: 16, y: 18 }, { a: 'prop', n: 'Label1', p: 'Caption', v: 'ФИО:' }, { a: 'drop', t: 'TEdit', n: 'Edit1', x: 128, y: 14, w: 200 }, { a: 'prop', n: 'Edit1', p: 'Text', v: '' }, { a: 'drop', t: 'TLabel', n: 'Label2', x: 16, y: 52 }, { a: 'prop', n: 'Label2', p: 'Caption', v: 'Часы:' }, { a: 'drop', t: 'TEdit', n: 'Edit2', x: 128, y: 48 }, { a: 'prop', n: 'Edit2', p: 'Text', v: '' }, { a: 'drop', t: 'TLabel', n: 'Label3', x: 16, y: 86 }, { a: 'prop', n: 'Label3', p: 'Caption', v: 'Ставка тг/час:' }, { a: 'drop', t: 'TEdit', n: 'Edit3', x: 128, y: 82 }, { a: 'prop', n: 'Edit3', p: 'Text', v: '' }] },
        { t: 'Кнопка «Рассчитать».', do: [{ a: 'drop', t: 'TButton', n: 'Button1', x: 128, y: 124, w: 121 }, { a: 'prop', n: 'Button1', p: 'Caption', v: 'Рассчитать' }] },
        { t: 'Событие <b>формы OnCreate</b>: выделяю форму → Events → OnCreate. Меняю <b>свойство</b> Caption кодом (run time).', why: 'OnCreate срабатывает один раз при запуске — место для начальных настроек.', do: [{ a: 'ev', n: 'Form1', e: 'OnCreate' }, { a: 'code', h: 'FormCreate', u: 'Unit1', body: 'Caption = "Зарплата сотрудника";   // свойство формы' }] },
        { t: 'Событие <b>OnKeyPress</b> у Edit2: в «Часы» можно вводить только цифры.', why: '<code>Key</code> — нажатая клавиша. <code>Key = 0</code> — «отменить» её. 8 — код Backspace.', do: [{ a: 'view', v: 'form', f: 'Form1' }, { a: 'ev', n: 'Edit2', e: 'OnKeyPress' }, { a: 'code', h: 'Edit2KeyPress', u: 'Unit1', body: 'if ((Key < \'0\' || Key > \'9\') && Key != 8)\n    Key = 0;          // не цифра — не вводим' }] },
        { t: '<b>File → New → Form</b> → Form2: Memo1 для информации, Label1 для категории, кнопка «Закрыть».', do: [{ a: 'newform' }, { a: 'prop', n: 'Form2', p: 'Caption', v: 'Расчёт' }, { a: 'drop', t: 'TMemo', n: 'Memo1', x: 12, y: 12, w: 290, h: 100, f: 'Form2' }, { a: 'prop', n: 'Memo1', p: 'Lines', v: '' }, { a: 'drop', t: 'TLabel', n: 'Label1', x: 12, y: 124, f: 'Form2' }, { a: 'prop', n: 'Label1', p: 'Caption', v: 'Категория' }, { a: 'drop', t: 'TButton', n: 'Button1', x: 12, y: 160, f: 'Form2' }, { a: 'prop', n: 'Button1', p: 'Caption', v: 'Закрыть' }, { a: 'dbl', n: 'Button1' }, { a: 'code', h: 'Button1Click', u: 'Unit2', body: 'Close();' }] },
        { t: 'Событие <b>OnShow</b> у Form2: когда форма появляется, она сама <b>считает зарплату и категорию</b> (так в условии). Данные берёт с Form1 — значит, Unit2 тоже подключает <b>Unit1.h</b>.', why: 'Label1->Color = clLime — меняем свойство цвета кодом, по результату.', do: [{ a: 'incl', u: 'Unit2', h: 'Unit1' }, { a: 'ev', n: 'Form2', e: 'OnShow' }, { a: 'code', h: 'FormShow', u: 'Unit2', body: V4.show }] },
        { t: 'Form1: подключаю Unit2 (Alt+F11) и пишу OnClick кнопки: передать данные в Memo1 на Form2 (<b>метод</b> Lines->Add) и показать форму (<b>метод</b> Show).', do: [{ a: 'view', v: 'form', f: 'Form1' }, { a: 'incl', u: 'Unit1', h: 'Unit2' }, { a: 'view', v: 'form', f: 'Form1' }, { a: 'dbl', n: 'Button1' }, { a: 'code', h: 'Button1Click', u: 'Unit1', body: V4.b1 }] },
        { t: 'F9. Заголовок поменял OnCreate, буквы в «Часы» не вводятся (OnKeyPress), после «Рассчитать» Form2 сама посчитала (OnShow).', hl: 'run', do: [{ a: 'run', play: [{ f: 'Form1', c: 'Edit1', type: 'Иванов Иван' }, { f: 'Form1', c: 'Edit2', type: '160' }, { f: 'Form1', c: 'Edit3', type: '2500' }, { f: 'Form1', c: 'Button1', click: 1, pause: 2500 }] }] },
        { t: 'Итог: <b>свойства</b> (Caption, Color, Text) — с «=», <b>методы</b> (Show, Close, Lines->Add) — со скобками, <b>события</b> (OnCreate, OnKeyPress, OnClick, OnShow) — когда выполнять код.', do: [{ a: 'stop' }] }
      ]
    },
    tasks: [{
      title: 'Конвертер температуры (OnChange)', cond: 'Edit для градусов Цельсия. <b>Пока печатаешь</b> (событие <b>OnChange</b>), Label показывает градусы Фаренгейта: F = C × 9 / 5 + 32. <b>CheckBox</b> «Кельвины» — если отмечен, показать ещё K = C + 273,15. Кнопка «Очистить» вызывает <b>метод</b> <code>Edit1-&gt;Clear()</code>.',
      en: 'Class Temperature: set temperature, convert to Fahrenheit, display temperature.',
      project: F1(340, 170, 'Температура'),
      checks: [
        ['Edit с событием OnChange', function (P, K) { return K.ev(P, 'TEdit', 'OnChange'); }],
        ['Label для результата', function (P, K) { return K.has(P, 'TLabel'); }],
        ['Формула Фаренгейта (* 9 / 5 + 32 или * 1.8)', function (P, K) { return K.code(P, /\*\s*9\s*\/\s*5|\*\s*1[.,]8/); }],
        ['CheckBox и в коде …->Checked', function (P, K) { return K.has(P, 'TCheckBox') && K.code(P, /Checked/); }],
        ['Кнопка с методом Clear()', function (P, K) { return K.has(P, 'TButton') && K.code(P, /Clear\s*\(\s*\)/); }],
        ['Запусти и попечатай', function (P, K, ran) { return ran; }]
      ],
      hint: 'Пустое поле нельзя перевести в число — начни обработчик с <code>if (Edit1-&gt;Text == "" || Edit1-&gt;Text == "-") { Label1-&gt;Caption = ""; return; }</code>',
      sol: 'void __fastcall TForm1::Edit1Change(TObject *Sender)\n{\n    if (Edit1->Text == "" || Edit1->Text == "-") { Label1->Caption = ""; return; }\n    double c = StrToFloat(Edit1->Text);\n    double f = c * 9 / 5 + 32;\n    Label1->Caption = FloatToStr(f) + " °F";\n    if (CheckBox1->Checked)\n        Label1->Caption = Label1->Caption + ",  " + FloatToStr(c + 273.15) + " K";\n}\n//---------------------------------------------------------------------------\nvoid __fastcall TForm1::CheckBox1Click(TObject *Sender)\n{\n    Edit1Change(Sender);      // пересчитать при щелчке по галочке\n}\n//---------------------------------------------------------------------------\nvoid __fastcall TForm1::Button1Click(TObject *Sender)\n{\n    Edit1->Clear();           // метод\n}'
    }, {
      title: 'Вариант 4 (срез): зарплата', cond: 'Сам повтори вариант 4: на Form1 — ФИО, часы, ставка в час. Form2 показывает данные сотрудника, считает зарплату (часы × ставка) и определяет категорию дохода по сумме.',
      en: 'Create an application for calculating an employee\'s salary. On the first form, the user enters the employee\'s full name, the number of hours worked, and the hourly rate. The second form must display the employee\'s information, calculate the salary, and determine an income category based on the resulting amount.',
      project: F1(360, 190, 'Зарплата'),
      checks: [
        ['Form1: 3 Edit и Button', function (P, K) { return K.has(P, 'TEdit', 3, 'Form1') && K.has(P, 'TButton', 1, 'Form1'); }],
        ['Есть Form2 и #include "Unit2.h" в Unit1.cpp', function (P, K) { return K.forms(P, 2) && /#include\s*"Unit2\.h"/.test(P.units.Unit1); }],
        ['Form2 показывается (Show/ShowModal)', function (P, K) { return K.code(P, /Form2\s*->\s*Show(Modal)?\s*\(/); }],
        ['Зарплата = часы × ставка', function (P, K) { return K.code(P, /\w+\s*\*\s*\w+/); }],
        ['Категория через if / else if / else', function (P, K) { return K.code(P, /else\s+if/); }],
        ['Запусти и проверь', function (P, K, ran) { return ran; }]
      ],
      sol: '//===== Unit1.cpp =====\n#include "Unit2.h"\n\nvoid __fastcall TForm1::Button1Click(TObject *Sender)\n{\n' + V4.b1.split('\n').map(function (l) { return '    ' + l; }).join('\n') + '\n}\n\n//===== Unit2.cpp (#include "Unit1.h"; Form2: Memo1, Label1; событие OnShow) =====\nvoid __fastcall TForm2::FormShow(TObject *Sender)\n{\n' + V4.show.split('\n').map(function (l) { return '    ' + l; }).join('\n') + '\n}'
    }]
  });
})();
