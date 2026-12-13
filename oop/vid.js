/* 🎬 Видеоурок темы + 🎯 задачи по УМКД, лабам и тестам (темы 7–11).
   Видео: video/temaNN.mp4 (+ .jpg обложка, .json главы { dur, chapters:[{ t, title }] }) — запись тренажёра Builder
   (делается в StudyPlay/video-course: engine/rec.py, сценарии rec/vNN.js).
   Задачи добавляются в конец «Сделай сам» каждой темы (после задач курса), названия начинаются с 🎯.
   Проверка задачи: [подпись, function (P, K, ran, out) → true/false], out — что вывела программа (консоль или окна). */
(function () {
  'use strict';
  var CH = window.OOP_CHAPTERS || [];
  var HEAD = '//---------------------------------------------------------------------------\n#include <iostream>\n#include <conio.h>\n#pragma hdrstop\nusing namespace std;\n//---------------------------------------------------------------------------\n';
  var CONS = function (top, main) { return { console: true, units: { Unit1: HEAD + (top ? top + '\n' : '') + '#pragma argsused\nint main(int argc, char* argv[])\n{\n' + (main || '') + '\n    getch();\n    return 0;\n}\n//---------------------------------------------------------------------------\n' } }; };
  var FORM = function (w, h, cap) { return { forms: [{ name: 'Form1', w: w || 380, h: h || 240, props: cap ? { Caption: cap } : {} }] }; };
  var has = function (s, w) { return String(s || '').indexOf(w) >= 0; };
  var cnt = function (s, w) { return String(s || '').split(w).length - 1; };
  var fev = function (P, e, f) { return (P.forms || []).some(function (F) { return (!f || F.name === f) && F.events && F.events[e]; }); };

  /* ---------- задачи ---------- */
  var T = {};
  T[7] = [{
    title: '🎯 7.1 Класс Dog и объекты', en: 'Create a class Dog with attributes name and breed and a method bark. Create several objects.',
    cond: '<b>СРС УМКД, тема 7.</b> Напиши класс <code>Dog</code>: поля <code>name</code> и <code>breed</code> (string), метод <code>bark()</code> печатает <code>имя (порода): Woof!</code>. В <code>main</code> создай <b>два объекта</b> с разными именами и вызови у обоих <code>bark()</code>.',
    project: CONS('', '    '),
    checks: [
      ['Есть <code>class Dog</code>', function (P, K) { return K.code(P, /class\s+Dog\b/); }],
      ['Поля name и breed', function (P, K) { return K.code(P, /string\s+name/) && K.code(P, /string\s+breed/); }],
      ['Метод <code>void bark()</code>', function (P, K) { return K.code(P, /void\s+bark\s*\(\s*\)/); }],
      ['Два объекта и два вызова bark()', function (P, K) { return cnt(K.all(P), '.bark()') >= 2; }],
      ['Запусти: напечаталось два раза Woof!', function (P, K, ran, out) { return ran && cnt(out, 'Woof') >= 2; }]
    ],
    hint: 'Поля и метод — в разделе <code>public:</code>. К полю объекта — через точку: <code>a.name = "Rex";</code>',
    sol: 'class Dog\n{\npublic:\n    string name;\n    string breed;\n    void bark() { cout << name << " (" << breed << "): Woof!" << endl; }\n};\n\nint main(...)\n{\n    Dog a;  a.name = "Rex";  a.breed = "Husky";\n    Dog b;  b.name = "Bim";  b.breed = "Setter";\n    a.bark();\n    b.bark();\n}',
    solNote: 'Класс — чертёж, a и b — объекты. Поля — состояние, bark() — поведение.'
  }, {
    title: '🎯 7.2 Инкапсуляция и абстракция', en: 'Make name private, add get_name/set_name. Add perform_action that calls private walk or fetch.',
    cond: '<b>СРС УМКД.</b> Сделай поле <code>name</code> <b>private</b>, добавь <code>set_name(string n)</code> (пустое имя <b>не принимать</b>) и <code>get_name()</code>. Добавь <b>private</b>-методы <code>walk()</code> и <code>fetch()</code> и <b>public</b> <code>perform_action(int k)</code>: 1 — walk, иначе fetch. В main: <code>set_name("")</code>, потом <code>set_name("Rex")</code>, вызови perform_action(1) и (2).',
    project: CONS('class Dog\n{\npublic:\n    string name;\n};', '    Dog a;\n    a.name = "Rex";\n    cout << a.name << endl;'),
    checks: [
      ['name — в разделе <code>private:</code>', function (P, K) { return K.code(P, /private\s*:[^}]*?string\s+name/); }],
      ['set_name с проверкой на пустое имя', function (P, K) { return K.code(P, /void\s+set_name\s*\([^)]*\)[^}]*if\s*\(/); }],
      ['get_name возвращает имя', function (P, K) { return K.code(P, /string\s+get_name\s*\(\s*\)\s*\{\s*return\s+name/); }],
      ['walk и fetch в private, perform_action в public', function (P, K) { return K.code(P, /private\s*:[^]*?void\s+walk[^]*?public\s*:[^]*?perform_action/) && K.code(P, /void\s+fetch/); }],
      ['Запусти: собака гуляет и приносит', function (P, K, ran, out) { return ran && /walk/i.test(out) && /fetch/i.test(out); }]
    ],
    hint: 'Если оставить в main <code>a.name = "Rex";</code>, будет ошибка <b>E2247</b> — поле закрыто. Меняй через <code>a.set_name("Rex");</code>',
    sol: 'class Dog\n{\nprivate:\n    string name;\n    void walk()  { cout << name << " walks" << endl; }\n    void fetch() { cout << name << " fetches the ball" << endl; }\npublic:\n    void set_name(string n) { if (n != "") name = n; }\n    string get_name() { return name; }\n    void perform_action(int k) { if (k == 1) walk(); else fetch(); }\n};\n\n    Dog a;\n    a.set_name("");      // не примется\n    a.set_name("Rex");\n    a.perform_action(1);\n    a.perform_action(2);',
    solNote: 'Инкапсуляция — КАК спрятать (private + set/get). Абстракция — ЧТО показать (одна кнопка perform_action, детали внутри).'
  }, {
    title: '🎯 7.3 Наследование и полиморфизм', en: 'Poodle inherits from Dog. Dog and Cat override make_sound of Animal.',
    cond: '<b>СРС УМКД.</b> Базовый класс <code>Animal</code> с <code>virtual void make_sound()</code>. <code>Dog</code> и <code>Cat</code> наследуют Animal и печатают <b>Woof!</b> и <b>Meow!</b>. <code>Poodle</code> наследует Dog и добавляет поле <code>coat_type</code> и метод <code>does_grooming()</code>. В main: массив <code>Animal* zoo[3]</code> = Dog, Cat, Poodle и цикл с <code>zoo[i]->make_sound()</code>.',
    project: CONS('', '    '),
    checks: [
      ['<code>virtual void make_sound()</code> в Animal', function (P, K) { return K.code(P, /class\s+Animal[^]*?virtual\s+void\s+make_sound/); }],
      ['Dog и Cat — наследники Animal', function (P, K) { return K.code(P, /class\s+Dog\s*:\s*public\s+Animal/) && K.code(P, /class\s+Cat\s*:\s*public\s+Animal/); }],
      ['Poodle : public Dog с coat_type и does_grooming', function (P, K) { return K.code(P, /class\s+Poodle\s*:\s*public\s+Dog/) && K.code(P, /coat_type/) && K.code(P, /does_grooming/); }],
      ['Массив Animal* и вызов через ->', function (P, K) { return K.code(P, /Animal\s*\*\s*\w+\s*\[/) && K.code(P, /\]\s*->\s*make_sound\s*\(/); }],
      ['Запусти: есть и Woof, и Meow', function (P, K, ran, out) { return ran && has(out, 'Woof') && has(out, 'Meow'); }]
    ],
    hint: 'Без <code>virtual</code> через указатель Animal* вызовется метод Animal — это <b>позднее связывание</b> (late binding), вопрос теста.',
    sol: 'class Animal\n{\npublic:\n    virtual void make_sound() { cout << "..." << endl; }\n};\nclass Dog : public Animal\n{\npublic:\n    void make_sound() { cout << "Woof!" << endl; }\n};\nclass Cat : public Animal\n{\npublic:\n    void make_sound() { cout << "Meow!" << endl; }\n};\nclass Poodle : public Dog\n{\npublic:\n    string coat_type;\n    void does_grooming() { cout << "Grooming: " << coat_type << endl; }\n};\n\n    Animal* zoo[3] = { new Dog, new Cat, new Poodle };\n    for (int i = 0; i < 3; i++)\n        zoo[i]->make_sound();',
    solNote: 'Poodle — тоже Dog, поэтому лает. Один вызов make_sound() — разное поведение: полиморфизм.'
  }];

  T[8] = [{
    title: '🎯 8.1 Rect: класс и Класс::метод', en: 'Define member functions outside the class using the scope resolution operator ::',
    cond: 'Класс <code>Rect</code>: <b>private</b> поля <code>w</code>, <code>h</code>; в классе только <b>объявления</b> методов <code>set(int w, int h)</code> и <code>area()</code>, а <b>тела — снаружи</b> через <code>Rect::</code>. В set используй <code>this-&gt;w = w;</code>. В main: прямоугольник 3×4, напечатай площадь (12).',
    project: CONS('', '    '),
    checks: [
      ['class Rect с private w, h', function (P, K) { return K.code(P, /class\s+Rect[^]*?private\s*:\s*int\s+w/); }],
      ['Методы определены снаружи: <code>Rect::set</code>, <code>Rect::area</code>', function (P, K) { return K.code(P, /void\s+Rect::set\s*\(/) && K.code(P, /int\s+Rect::area\s*\(/); }],
      ['В set — <code>this-&gt;w = w</code>', function (P, K) { return K.code(P, /this\s*->\s*w\s*=\s*w/); }],
      ['Запусти: площадь 12', function (P, K, ran, out) { return ran && has(out, '12'); }]
    ],
    hint: 'Внутри класса: <code>void set(int w, int h);</code> — с точкой с запятой, без тела. Снаружи: <code>void Rect::set(int w, int h) { ... }</code>',
    sol: 'class Rect\n{\nprivate:\n    int w, h;\npublic:\n    void set(int w, int h);\n    int area();\n};\nvoid Rect::set(int w, int h) { this->w = w; this->h = h; }\nint Rect::area() { return w * h; }\n\n    Rect r;\n    r.set(3, 4);\n    cout << "area = " << r.area() << endl;',
    solNote: '<code>::</code> — оператор области видимости: «метод set класса Rect». Так же Builder пишет <code>TForm1::Button1Click</code>.'
  }, {
    title: '🎯 8.2 new, -> и массив объектов', en: 'Car *p = new Car; How do you call the method go()?',
    cond: 'Класс <code>Car</code> (поле <code>speed</code>, метод <code>go()</code> печатает скорость). Создай машину <b>через new</b>, вызови метод <b>через стрелку</b>, освободи <code>delete</code>. Потом <b>массив</b> из 3 машин <code>Car cars[3]</code> со скоростями 60, 90, 120 и цикл с go().',
    project: CONS('class Car\n{\npublic:\n    int speed;\n    void go() { cout << "speed " << speed << endl; }\n};', '    '),
    checks: [
      ['<code>Car *p = new Car;</code>', function (P, K) { return K.code(P, /Car\s*\*\s*\w+\s*=\s*new\s+Car/); }],
      ['Через стрелку: <code>p-&gt;go()</code>', function (P, K) { return K.code(P, /\w+\s*->\s*go\s*\(/); }],
      ['<code>delete</code>', function (P, K) { return K.code(P, /delete\s+\w+/); }],
      ['Массив <code>Car cars[3]</code> и цикл', function (P, K) { return K.code(P, /Car\s+\w+\s*\[\s*3\s*\]/) && K.code(P, /for\s*\(/); }],
      ['Запусти: есть 60, 90 и 120', function (P, K, ran, out) { return ran && has(out, '60') && has(out, '90') && has(out, '120'); }]
    ],
    hint: 'У указателя — стрелка <code>p-&gt;go()</code> (или <code>(*p).go()</code>). У обычного объекта и элемента массива — точка <code>cars[i].go()</code>.',
    sol: '    Car *p = new Car;\n    p->speed = 100;\n    p->go();\n    delete p;\n    Car cars[3];\n    for (int i = 0; i < 3; i++)\n    {\n        cars[i].speed = 60 + 30 * i;\n        cars[i].go();\n    }',
    solNote: 'Компоненты Builder — тоже указатели, поэтому <code>Edit1-&gt;Text</code>.'
  }, {
    title: '🎯 8.3 this, static и объекты в методах', en: 'A static data member is shared by all objects. Objects interact by passing objects as parameters.',
    cond: 'Класс <code>Student</code>: private <code>age</code>; <b>static</b> <code>count</code> (сколько создано); конструктор <code>Student(int age)</code> пишет <code>this-&gt;age = age;</code> и <code>count++</code>; метод <code>bool older(Student other)</code> сравнивает возраст (читает <code>other.age</code>). Создай 3 студентов, напечатай <code>Student::count</code> (3) и кто старше.',
    project: CONS('', '    '),
    checks: [
      ['<code>static int count;</code> и <code>int Student::count = 0;</code>', function (P, K) { return K.code(P, /static\s+int\s+count/) && K.code(P, /int\s+Student::count\s*=\s*0/); }],
      ['Конструктор с <code>this-&gt;age = age</code> и count++', function (P, K) { return K.code(P, /this\s*->\s*age\s*=\s*age/) && K.code(P, /count\s*\+\+/); }],
      ['Метод older(Student other) читает other.age', function (P, K) { return K.code(P, /bool\s+older\s*\(\s*Student\s+\w+\s*\)/) && K.code(P, /\w+\.age/); }],
      ['Печать <code>Student::count</code>', function (P, K) { return K.code(P, /Student::count/) && K.code(P, /cout[^;]*Student::count/); }],
      ['Запусти: count = 3', function (P, K, ran, out) { return ran && /3/.test(out); }]
    ],
    hint: 'private-поле другого объекта <b>того же класса</b> внутри метода читать можно: <code>return age &gt; other.age;</code>',
    sol: 'class Student\n{\nprivate:\n    int age;\npublic:\n    static int count;\n    Student(int age) { this->age = age; count++; }\n    bool older(Student other) { return age > other.age; }\n};\nint Student::count = 0;\n\n    Student a(18), b(20), c(19);\n    cout << "count = " << Student::count << endl;\n    if (b.older(a)) cout << "b older than a" << endl;',
    solNote: 'static — одно поле на все объекты. Тест «A a, b, c; cout &lt;&lt; A::n» → 3.'
  }];

  T[9] = [{
    title: '🎯 9.1 Первая программа: Name и Caption', en: 'Caption — text on the button; Name — identifier used in code.',
    cond: 'Положи кнопку и метку. У кнопки <b>Name</b> = <code>btnHello</code>, <b>Caption</b> = «Привет». По нажатию (OnClick) метка пишет «Hello, Builder!».',
    project: FORM(360, 180, 'Первая программа'),
    checks: [
      ['Кнопка с Name = btnHello', function (P, K) { return K.comps(P, 'TButton').some(function (c) { return c.name === 'btnHello'; }); }],
      ['Caption кнопки — «Привет»', function (P, K) { return K.prop(P, 'TButton', 'Caption', /Привет/i); }],
      ['Есть метка TLabel', function (P, K) { return K.has(P, 'TLabel'); }],
      ['OnClick: <code>Label1-&gt;Caption = ...</code>', function (P, K) { return K.ev(P, 'TButton', 'OnClick') && K.code(P, /Label\w*\s*->\s*Caption\s*=/); }],
      ['Запусти F9 и нажми', function (P, K, ran, out) { return ran && /Hello/i.test(out); }]
    ],
    hint: 'Name и Caption — в Object Inspector, вкладка Properties. OnClick — вкладка Events или двойной щелчок по кнопке. Обработчик будет называться <code>btnHelloClick</code>.',
    sol: 'void __fastcall TForm1::btnHelloClick(TObject *Sender)\n{\n    Label1->Caption = "Hello, Builder!";\n}',
    solNote: 'Name — имя объекта в коде (btnHello), Caption — то, что видит пользователь.'
  }, {
    title: '🎯 9.2 Найди три ошибки', en: 'Syntax error · semantic error · logical error',
    cond: 'В программе три ошибки: <b>синтаксическая</b> (компилятор не пропустит), <b>семантическая</b> (неизвестное имя), <b>логическая</b> (работает, но неверно). Исправь так, чтобы программа напечатала <code>sum = 15</code> и <b>не</b> печатала «x is 5».',
    project: CONS('', '    int x = 3\n    int sum = 0;\n    for (int i = 1; i <= 5; i++)\n        sum += i;\n    cout << "sum = " << summ << endl;\n    if (x = 5)\n        cout << "x is 5" << endl;'),
    checks: [
      ['Синтаксис: <code>int x = 3;</code> с точкой с запятой', function (P, K) { return K.code(P, /int\s+x\s*=\s*3\s*;/); }],
      ['Семантика: печатаем <code>sum</code>, а не summ', function (P, K) { return !K.code(P, /\bsumm\b/); }],
      ['Логика: сравнение <code>x == 5</code>', function (P, K) { return K.code(P, /if\s*\(\s*x\s*==\s*5\s*\)/); }],
      ['Запусти: sum = 15 и нет «x is 5»', function (P, K, ran, out) { return ran && has(out, 'sum = 15') && !has(out, 'x is 5'); }]
    ],
    hint: 'Запусти (F9) и читай окно сообщений: <b>E2379</b> — нет <code>;</code>, <b>E2451</b> — неизвестное имя. Логическую ошибку компилятор не найдёт — её ищут отладкой (F5 breakpoint, F8 шаг).',
    sol: '    int x = 3;\n    int sum = 0;\n    for (int i = 1; i <= 5; i++)\n        sum += i;\n    cout << "sum = " << sum << endl;\n    if (x == 5)\n        cout << "x is 5" << endl;',
    solNote: '<code>if (x = 5)</code> — присваивание, условие всегда истинно. Это классический вопрос теста.'
  }, {
    title: '🎯 9.3 Часы-календарь (лаба 1-2)', en: 'Digital clock: Timer, Interval = 1000, OnTimer',
    cond: '<b>Лабораторная 1-2.</b> Две метки: время и дата. Невизуальный <b>Timer</b> (вкладка System) с <b>Interval = 1000</b>. В <b>OnTimer</b>: <code>Label1-&gt;Caption = TimeToStr(Time());</code> и <code>Label2-&gt;Caption = DateToStr(Date());</code>',
    project: FORM(360, 180, 'Часы'),
    checks: [
      ['Две метки TLabel', function (P, K) { return K.has(P, 'TLabel', 2); }],
      ['Timer с Interval = 1000', function (P, K) { return K.prop(P, 'TTimer', 'Interval', /^1000$/); }],
      ['Есть обработчик OnTimer', function (P, K) { return K.ev(P, 'TTimer', 'OnTimer'); }],
      ['TimeToStr(Time()) и DateToStr(Date())', function (P, K) { return K.code(P, /TimeToStr\s*\(\s*Time\s*\(\s*\)\s*\)/) && K.code(P, /DateToStr\s*\(\s*Date\s*\(\s*\)\s*\)/); }],
      ['Запусти: часы идут', function (P, K, ran) { return ran; }]
    ],
    hint: 'У Timer всего одно событие — OnTimer. Interval в миллисекундах: 1000 = 1 секунда. Interval = 0 или Enabled = false — таймер не срабатывает.',
    sol: 'void __fastcall TForm1::Timer1Timer(TObject *Sender)\n{\n    Label1->Caption = TimeToStr(Time());\n    Label2->Caption = DateToStr(Date());\n}',
    solNote: 'Timer — невизуальный компонент: на форме значок, в программе его не видно.'
  }];

  T[10] = [{
    title: '🎯 10.1 Калькулятор с защитой', en: 'StrToInt converts a string to an integer; IntToStr — back.',
    cond: 'Два поля Edit, кнопки <b>«+»</b> и <b>«÷»</b>, метка для ответа. «+» складывает. «÷» делит, но если второе число 0 — пишет «На ноль делить нельзя». Числа переводи <code>StrToInt</code>, ответ — <code>IntToStr</code>.',
    project: FORM(400, 200, 'Калькулятор'),
    checks: [
      ['Два TEdit, две кнопки, метка', function (P, K) { return K.has(P, 'TEdit', 2) && K.has(P, 'TButton', 2) && K.has(P, 'TLabel'); }],
      ['StrToInt(Edit…-&gt;Text)', function (P, K) { return K.code(P, /StrToInt\s*\(\s*Edit\w*\s*->\s*Text\s*\)/); }],
      ['Ответ через IntToStr в Caption метки', function (P, K) { return K.code(P, /Caption\s*=[^;]*IntToStr/); }],
      ['Проверка деления на ноль', function (P, K) { return K.code(P, /if\s*\(\s*\w+\s*(==|!=)\s*0\s*\)/); }],
      ['Запусти и посчитай', function (P, K, ran) { return ran; }]
    ],
    hint: 'Без перевода <code>"2" + "3"</code> даст «23». Деление целых: <code>7 / 2</code> = 3.',
    sol: 'void __fastcall TForm1::Button1Click(TObject *Sender)\n{\n    int a = StrToInt(Edit1->Text), b = StrToInt(Edit2->Text);\n    Label1->Caption = IntToStr(a + b);\n}\nvoid __fastcall TForm1::Button2Click(TObject *Sender)\n{\n    int a = StrToInt(Edit1->Text), b = StrToInt(Edit2->Text);\n    if (b == 0) Label1->Caption = "На ноль делить нельзя";\n    else Label1->Caption = IntToStr(a / b);\n}',
    solNote: 'Связь формы с кодом: читаем свойство Text у Edit, пишем свойство Caption у Label.'
  }, {
    title: '🎯 10.2 Лаба №2: литры (контрольное задание)', en: 'Convert liters to barrels, gallons, quarts, pints, gills.',
    cond: '<b>Контрольное задание лабы №2.</b> Edit — литры. <b>ListBox</b> с мерами: Баррель, Галлон, Кварта, Пинта, Джилл. По щелчку по мере (<b>OnClick</b> списка) — <code>switch (ListBox1-&gt;ItemIndex)</code> и результат в <b>Memo</b> через <code>Lines-&gt;Add</code>. 1 баррель = 158.987 л, галлон = 3.785, кварта = 0.946, пинта = 0.473, джилл = 0.118. <b>CheckBox</b> «Крупно» меняет <code>Memo1-&gt;Font-&gt;Size</code>.',
    project: FORM(460, 260, 'Литры'),
    checks: [
      ['ListBox с мерами (Items)', function (P, K) { return K.prop(P, 'TListBox', 'Items', /Галлон/i); }],
      ['Memo и CheckBox', function (P, K) { return K.has(P, 'TMemo') && K.has(P, 'TCheckBox'); }],
      ['OnClick списка: switch по ItemIndex', function (P, K) { return K.ev(P, 'TListBox', 'OnClick') && K.code(P, /switch\s*\(\s*ListBox\w*\s*->\s*ItemIndex\s*\)/); }],
      ['StrToFloat и Lines-&gt;Add', function (P, K) { return K.code(P, /StrToFloat/) && K.code(P, /Lines\s*->\s*Add\s*\(/); }],
      ['CheckBox меняет Font-&gt;Size', function (P, K) { return K.ev(P, 'TCheckBox', 'OnClick') && K.code(P, /Font\s*->\s*Size\s*=/); }],
      ['Запусти и пощёлкай меры', function (P, K, ran) { return ran; }]
    ],
    hint: 'В Items каждая мера с новой строки (в тренажёре — через <code>|</code>). ItemIndex — номер строки с 0; ничего не выбрано — −1. В лабе флажок проверяют <code>CheckBox1-&gt;State == cbChecked</code> или <code>CheckBox1-&gt;Checked</code>.',
    sol: 'void __fastcall TForm1::ListBox1Click(TObject *Sender)\n{\n    double l = StrToFloat(Edit1->Text), r = 0;\n    switch (ListBox1->ItemIndex)\n    {\n        case 0: r = l / 158.987; break;\n        case 1: r = l / 3.785;   break;\n        case 2: r = l / 0.946;   break;\n        case 3: r = l / 0.473;   break;\n        case 4: r = l / 0.118;   break;\n    }\n    Memo1->Lines->Add(FloatToStrF(r, ffFixed, 8, 3));\n}\nvoid __fastcall TForm1::CheckBox1Click(TObject *Sender)\n{\n    if (CheckBox1->Checked) Memo1->Font->Size = 14;\n    else Memo1->Font->Size = 8;\n}',
    solNote: 'В Builder в лабе ещё раскладывают места панелями: Panel <b>Align = alBottom</b>, ListBox <b>alLeft</b>, Memo <b>alClient</b>.'
  }, {
    title: '🎯 10.3 Две формы', en: 'Open the second form: ShowModal (modal) or Show; include "Unit2.h".',
    cond: '<b>СРС УМКД.</b> Form1: поле Edit (имя) и кнопка «Открыть». File → New → Form — <b>Form2</b> с меткой. Подключи <code>#include "Unit2.h"</code> (File → Include Unit Hdr). Кнопка пишет в метку Form2 «Привет, <i>имя</i>» и открывает Form2 <b>модально</b> — <code>ShowModal()</code>.',
    project: FORM(360, 160, 'Главная'),
    checks: [
      ['Две формы', function (P, K) { return K.forms(P, 2); }],
      ['На Form2 есть метка', function (P, K) { return K.has(P, 'TLabel', 1, 'Form2'); }],
      ['<code>#include "Unit2.h"</code> в Unit1', function (P) { return /#include\s+"Unit2\.h"/.test(P.units.Unit1 || ''); }],
      ['Form2-&gt;Label…-&gt;Caption = ... Edit…-&gt;Text', function (P, K) { return K.code(P, /Form2\s*->\s*Label\w*\s*->\s*Caption\s*=[^;]*Edit\w*\s*->\s*Text/); }],
      ['<code>Form2-&gt;ShowModal()</code>', function (P, K) { return K.code(P, /Form2\s*->\s*ShowModal\s*\(\s*\)/); }],
      ['Запусти и открой вторую форму', function (P, K, ran) { return ran; }]
    ],
    hint: '«Без стандартного метода» форму можно показать так: <code>Form2-&gt;Visible = true;</code>. <code>Show()</code> — немодально, обе формы работают.',
    sol: '#include "Unit2.h"\n...\nvoid __fastcall TForm1::Button1Click(TObject *Sender)\n{\n    Form2->Label1->Caption = "Привет, " + Edit1->Text;\n    Form2->ShowModal();\n}',
    solNote: 'Главная форма одна (Form1): закроешь её — закроется программа.'
  }];

  T[11] = [{
    title: '🎯 11.1 Форма меняется кодом', en: 'Properties can be changed at design time (Object Inspector) and at run time (code).',
    cond: 'В <b>OnCreate</b> формы задай кодом <code>Caption</code> «Свойства формы». Кнопка «Шире» — <code>Width += 40</code>, кнопка «Цвет» — <code>Color = clYellow</code>, кнопка «Выкл» — делает кнопку «Шире» недоступной (<code>Enabled = false</code>).',
    project: FORM(380, 200, 'Form1'),
    checks: [
      ['OnCreate формы меняет Caption', function (P, K) { return fev(P, 'OnCreate') && K.code(P, /FormCreate[^]*?Caption\s*=/); }],
      ['Width += 40 (или Width = Width + 40)', function (P, K) { return K.code(P, /Width\s*(\+=|=\s*\w*\s*->?\s*Width\s*\+|=\s*Width\s*\+)/); }],
      ['Color = cl…', function (P, K) { return K.code(P, /Color\s*=\s*cl\w+/); }],
      ['Enabled = false', function (P, K) { return K.code(P, /Enabled\s*=\s*false/); }],
      ['Запусти и понажимай', function (P, K, ran) { return ran; }]
    ],
    hint: 'Внутри обработчиков формы можно писать просто <code>Width</code>, <code>Color</code>, <code>Caption</code> — это свойства самой формы (то же, что <code>Form1-&gt;Width</code>).',
    sol: 'void __fastcall TForm1::FormCreate(TObject *Sender)\n{\n    Caption = "Свойства формы";\n}\nvoid __fastcall TForm1::Button1Click(TObject *Sender) { Width += 40; }\nvoid __fastcall TForm1::Button2Click(TObject *Sender) { Color = clYellow; }\nvoid __fastcall TForm1::Button3Click(TObject *Sender) { Button1->Enabled = false; }',
    solNote: 'Visible = false — не видно; Enabled = false — видно, но серое. Position = poScreenCenter — окно по центру.'
  }, {
    title: '🎯 11.2 Мышь и клавиатура', en: 'OnKeyPress: Key = 0 cancels the character. OnMouseMove gives X and Y.',
    cond: 'Поле Edit принимает <b>только цифры</b>: в <b>OnKeyPress</b> обнуляй <code>Key</code>, если это не цифра (Backspace — код 8 — пропускай). <b>OnMouseMove</b> формы пишет в метку координаты <code>X</code> и <code>Y</code>.',
    project: FORM(380, 220, 'Мышь и клавиатура'),
    checks: [
      ['OnKeyPress у Edit', function (P, K) { return K.ev(P, 'TEdit', 'OnKeyPress'); }],
      ['<code>Key = 0</code> для не цифр', function (P, K) { return K.code(P, /Key\s*=\s*0/) && K.code(P, /'0'|'9'|isdigit/); }],
      ['OnMouseMove формы', function (P) { return fev(P, 'OnMouseMove'); }],
      ['Метка показывает X и Y', function (P, K) { return K.code(P, /IntToStr\s*\(\s*X\s*\)/) && K.code(P, /IntToStr\s*\(\s*Y\s*\)/); }],
      ['Запусти и проверь', function (P, K, ran) { return ran; }]
    ],
    hint: 'События мыши: OnMouseDown (нажали), OnMouseUp (отпустили), OnMouseMove (двигают). Клавиатура: OnKeyPress (символ), OnKeyDown / OnKeyUp (клавиша). X и Y — от левого верхнего угла компонента.',
    sol: 'void __fastcall TForm1::Edit1KeyPress(TObject *Sender, char &Key)\n{\n    if ((Key < \'0\' || Key > \'9\') && Key != 8)\n        Key = 0;\n}\nvoid __fastcall TForm1::FormMouseMove(TObject *Sender, TShiftState Shift, int X, int Y)\n{\n    Label1->Caption = "X = " + IntToStr(X) + "  Y = " + IntToStr(Y);\n}',
    solNote: 'Зажат ли Shift: <code>Shift.Contains(ssShift)</code> — тоже вопрос теста.'
  }, {
    title: '🎯 11.3 Один обработчик: Sender и Tag', en: 'Several components share one event handler; Sender tells which one fired.',
    cond: 'Два Edit, три кнопки <b>+ − ×</b>, метка. В <b>OnCreate</b> раздай кнопкам <code>Tag</code> 1, 2, 3 и подключи <b>всем один</b> обработчик (<code>btnMinus-&gt;OnClick = btnPlusClick;</code>). В обработчике — <code>switch (((TButton*)Sender)-&gt;Tag)</code>. Добавь кнопку «Скрыть ×»: <code>Hide()</code> / <code>Show()</code>.',
    project: FORM(420, 220, 'Один обработчик'),
    checks: [
      ['Не меньше 4 кнопок и 2 Edit', function (P, K) { return K.has(P, 'TButton', 4) && K.has(P, 'TEdit', 2); }],
      ['Tag задан в OnCreate', function (P, K) { return fev(P, 'OnCreate') && K.code(P, /->\s*Tag\s*=\s*\d/); }],
      ['Один обработчик на несколько кнопок', function (P, K) { return K.code(P, /->\s*OnClick\s*=\s*\w+Click/); }],
      ['switch по Tag нажатой (Sender)', function (P, K) { return K.code(P, /Sender[^;]*->\s*Tag/) && K.code(P, /switch|if/); }],
      ['Hide() и Show()', function (P, K) { return K.code(P, /->\s*Hide\s*\(\s*\)/) && K.code(P, /->\s*Show\s*\(\s*\)/); }],
      ['Запусти и посчитай', function (P, K, ran) { return ran; }]
    ],
    hint: 'Sender объявлен как <code>TObject *</code> — общий тип. Чтобы взять Tag кнопки, приведи: <code>((TButton*)Sender)-&gt;Tag</code> или <code>dynamic_cast&lt;TButton*&gt;(Sender)</code>.',
    sol: 'void __fastcall TForm1::FormCreate(TObject *Sender)\n{\n    btnPlus->Tag = 1;  btnMinus->Tag = 2;  btnMul->Tag = 3;\n    btnMinus->OnClick = btnPlusClick;\n    btnMul->OnClick = btnPlusClick;\n}\nvoid __fastcall TForm1::btnPlusClick(TObject *Sender)\n{\n    int a = StrToInt(Edit1->Text), b = StrToInt(Edit2->Text);\n    switch (((TButton*)Sender)->Tag)\n    {\n        case 1: Label1->Caption = IntToStr(a + b); break;\n        case 2: Label1->Caption = IntToStr(a - b); break;\n        case 3: Label1->Caption = IntToStr(a * b); break;\n    }\n}\nvoid __fastcall TForm1::btnHideClick(TObject *Sender)\n{\n    if (btnMul->Visible) btnMul->Hide(); else btnMul->Show();\n}',
    solNote: 'Событие — это свойство-указатель на метод, его можно присвоить. В Builder то же делают в Events, выбрав готовый метод из списка.'
  }];

  CH.forEach(function (c) {
    if (T[c.n]) { c.vidFirst = c.tasks.length; c.tasks = c.tasks.concat(T[c.n]); }
    if (c.n >= 7 && c.n <= 11) c.video = 'video/tema' + (c.n < 10 ? '0' : '') + c.n;
  });

  /* ---------- вкладка «🎬 Видео» ---------- */
  var fmt = function (t) { t = Math.floor(t); return Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); };
  window.OOP_VID = {
    render: function (c, body) {
      var src = c.video;
      body.innerHTML = '<div class="vid"><div class="vbox"><video controls preload="metadata" playsinline poster="' + src + '.jpg" src="' + src + '.mp4"></video>' +
        '<div class="vmiss" hidden>🎬 Видео этой темы ещё записывается. Пока смотри «Смотри в Builder» — там тот же разбор по шагам.</div></div>' +
        '<div class="vside"><div class="vsp">Скорость: <button data-r="1" class="on">1×</button><button data-r="1.25">1.25×</button><button data-r="1.5">1.5×</button></div><b>Главы</b><ol class="vch"></ol>' +
        '<button class="btn p" data-go>Дальше: 🎯 задачи по видео →</button></div></div>' +
        '<p class="mut vnote">Видео записано прямо в тренажёре Builder: курсор кладёт компоненты, справа — теория и «лупа» на нужную строку кода. Под видео — задачи 🎯 по этой же теме (УМКД, лабы, тесты).</p>';
      var v = body.querySelector('video'), ol = body.querySelector('.vch');
      v.onerror = function () { body.querySelector('.vmiss').hidden = false; v.style.display = 'none'; };
      body.querySelectorAll('[data-r]').forEach(function (b) { b.onclick = function () { v.playbackRate = +b.getAttribute('data-r'); body.querySelectorAll('[data-r]').forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
      body.querySelector('[data-go]').onclick = function () { location.hash = '#/' + c.n + '/task/' + (c.vidFirst || 0); };
      var key = 'oop-vid-' + c.n, pos = +localStorage.getItem(key) || 0;
      v.addEventListener('loadedmetadata', function () { if (pos > 5 && pos < v.duration - 10) v.currentTime = pos; });
      v.addEventListener('timeupdate', function () { localStorage.setItem(key, Math.floor(v.currentTime)); hl(); });
      var CHS = [];
      var hl = function () { var t = v.currentTime, k = -1; CHS.forEach(function (x, i) { if (t >= x.t - 0.3) k = i; }); ol.querySelectorAll('li').forEach(function (li, i) { li.classList.toggle('on', i === k); }); };
      fetch(src + '.json').then(function (r) { return r.json(); }).then(function (d) {
        CHS = d.chapters || [];
        ol.innerHTML = CHS.map(function (x, i) { return '<li data-i="' + i + '"><span>' + fmt(x.t) + '</span> ' + OOPC.esc(x.title) + '</li>'; }).join('');
        ol.querySelectorAll('li').forEach(function (li) { li.onclick = function () { v.currentTime = CHS[+li.getAttribute('data-i')].t; v.play(); }; });
        hl();
      }).catch(function () { });
    }
  };
})();
