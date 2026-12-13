/* Практика к видеоурокам темы 8 (классы и объекты в C++). Формат — в kursy/prak.js. */
(function () {
  var C = KZP.CONS, Z = window.KZ = window.KZ || {};
  var TOP = 'using namespace std;', MAIN = 'int main(int argc, char* argv[])\n{';
  var cls = function (text, why, t, after) { return { t: t, why: why, do: [{ a: 'code', u: 'Unit1', after: after || TOP, text: text }] }; };
  var inMain = function (text, why, t, after) { return { t: t, why: why, do: [{ a: 'code', u: 'Unit1', after: after || MAIN, text: text }] }; };
  var run = function (t, why) { return { t: t, why: why, do: [{ a: 'run' }] }; };
  var mainOf = function (P, K) { return K.all(P).split(/int\s+main/)[1] || ''; };

  /* ---------- 8.1 class и struct, методы снаружи (::) ---------- */
  Z['tema08-chast1'] = {
    qt: 8, qre: /struct|scope|::|default|outside|declar|definit|\.h\b|header|по умолчанию|снаружи/i,
    ex: {
      title: 'точка-struct и прямоугольник-class', project: C(),
      cond: '<code>struct Point</code> — простые данные (всё открыто). <code>class Rect</code> — поля закрыты, а методы объявлены в классе и написаны <b>снаружи</b> через <code>::</code>.',
      steps: [
        cls('struct Point\n{\n    int x, y;             // в struct по умолчанию public\n};', 'Разница struct и class — только доступ по умолчанию: struct — public, class — private.', 'Пишу <code>struct Point</code> без слова public — поля всё равно открыты.'),
        cls('class Rect\n{\n    int w, h;             // в class по умолчанию private\npublic:\n    void set(int a, int b);   // только объявление\n    int area();\n};', 'В классе — только <b>заголовки</b> методов с точкой с запятой. Так класс короткий и читается как оглавление.', 'Класс <code>Rect</code>: методы только <b>объявлены</b>.', '    int x, y;             // в struct по умолчанию public\n};'),
        cls('void Rect::set(int a, int b)   // Rect:: — «метод из класса Rect»\n{\n    w = a;\n    h = b;\n}\nint Rect::area()\n{\n    return w * h;\n}', '<code>Rect::</code> говорит компилятору, чей это метод. Без него это была бы обычная функция, и <code>w</code> она бы не знала.', 'А тела методов пишу <b>снаружи</b>: тип, <code>Rect::</code>, имя.', '    int area();\n};'),
        inMain('    Point p;\n    p.x = 3;              // можно: struct открыт\n    Rect r;\n    r.set(4, 5);          // r.w = 4 — нельзя: private\n    cout << "Point x = " << p.x << endl;\n    cout << "Area = " << r.area() << endl;', 'В Builder так устроен каждый модуль: класс формы — в Unit1.h, тела методов — в Unit1.cpp через <code>TForm1::</code>.', 'В main пользуюсь обоими.'),
        run('Запуск: <b>Point x = 3</b>, <b>Area = 20</b>.', 'Метод area() написан снаружи класса, но видит private-поля: это всё равно метод Rect.')
      ],
      end: 'struct — public по умолчанию, class — private. <code>Тип Класс::метод()</code> — тело метода снаружи.'
    },
    tasks: [
      { title: 'Книга как struct', project: C(),
        cond: 'Сделай <code>struct Book</code> с полями <code>string title</code> и <code>int pages</code> (без слова public). В main заполни книгу и выведи: <b>Title: …, pages: …</b>',
        checks: [
          ['<code>struct Book</code> с полями title и pages', function (P, K) { return K.code(P, /struct\s+Book\s*\{[\s\S]*string\s+title[\s\S]*int\s+pages/); }],
          ['Без <code>public:</code> — в struct и так всё открыто', function (P, K) { return !K.code(P, /struct\s+Book\s*\{[^}]*public\s*:/); }],
          ['Поля заполнены через точку', function (P, K) { return K.code(P, /\w+\.title\s*=/) && K.code(P, /\w+\.pages\s*=/); }],
          ['Запусти: Title: … pages: …', function (P, K, ran, out) { return ran && K.out(out, ['Title', 'pages']); }]
        ],
        hint: 'Шаблон: <code>struct Book { string title; int pages; };</code> — точка с запятой в конце обязательна, как у class.',
        sol: 'struct Book\n{\n    string title;\n    int pages;\n};\n\nint main(int argc, char* argv[])\n{\n    Book b;\n    b.title = "Abai";\n    b.pages = 320;\n    cout << "Title: " << b.title << ", pages: " << b.pages << endl;\n    getch();\n    return 0;\n}',
        note: 'Если заменить struct на class — будет ошибка: поля станут private.' },
      { title: 'Квадрат: методы снаружи', project: C(),
        cond: 'Класс <code>Square</code>: private поле <code>int a</code>. В классе только <b>объявления</b> <code>void setA(int x);</code> и <code>int area();</code>. Тела напиши <b>снаружи</b> через <code>Square::</code>. Выведи площадь квадрата со стороной 7 (<b>49</b>).',
        checks: [
          ['В классе объявления с <code>;</code>', function (P, K) { return K.code(P, /class\s+Square[\s\S]*void\s+setA\s*\([^)]*\)\s*;[\s\S]*int\s+area\s*\(\s*\)\s*;/); }],
          ['<code>void Square::setA(int x)</code> снаружи', function (P, K) { return K.code(P, /void\s+Square\s*::\s*setA\s*\(/); }],
          ['<code>int Square::area()</code> снаружи', function (P, K) { return K.code(P, /int\s+Square\s*::\s*area\s*\(/); }],
          ['Запусти: <b>49</b>', function (P, K, ran, out) { return ran && K.out(out, ['49']); }]
        ],
        hint: 'Снаружи: <code>int Square::area() { return a * a; }</code>. Заголовок снаружи должен совпадать с объявлением в классе.',
        sol: 'class Square\n{\n    int a;\npublic:\n    void setA(int x);\n    int area();\n};\n\nvoid Square::setA(int x) { a = x; }\nint Square::area() { return a * a; }\n\nint main(int argc, char* argv[])\n{\n    Square s;\n    s.setA(7);\n    cout << s.area() << endl;   // 49\n    getch();\n    return 0;\n}',
        note: 'Так пишут в Builder: класс — в .h, тела — в .cpp.' },
      { title: 'Круг: площадь и длина', project: C(),
        cond: 'Класс <code>Circle</code>: private <code>double r</code>, методы <code>setR</code>, <code>area()</code> (π·r²) и <code>perimeter()</code> (2·π·r) — все три тела <b>снаружи</b>. π = 3.14. Для r = 3 выведи <b>28.26</b> и <b>18.84</b>.',
        checks: [
          ['Три метода написаны снаружи через <code>Circle::</code>', function (P, K) { return (K.all(P).match(/Circle\s*::\s*\w+\s*\(/g) || []).length >= 3; }],
          ['<code>double Circle::area()</code> с <code>return</code>', function (P, K) { return K.code(P, /double\s+Circle\s*::\s*area\s*\(\s*\)[\s\S]*return/); }],
          ['<code>double Circle::perimeter()</code>', function (P, K) { return K.code(P, /double\s+Circle\s*::\s*perimeter\s*\(/); }],
          ['Запусти: 28.26 и 18.84', function (P, K, ran, out) { return ran && K.out(out, ['28.26', '18.84']); }]
        ],
        hint: 'Площадь: <code>return 3.14 * r * r;</code> Длина окружности: <code>return 2 * 3.14 * r;</code>',
        sol: 'class Circle\n{\n    double r;\npublic:\n    void setR(double x);\n    double area();\n    double perimeter();\n};\n\nvoid Circle::setR(double x) { r = x; }\ndouble Circle::area() { return 3.14 * r * r; }\ndouble Circle::perimeter() { return 2 * 3.14 * r; }\n\nint main(int argc, char* argv[])\n{\n    Circle c;\n    c.setR(3);\n    cout << c.area() << endl;\n    cout << c.perimeter() << endl;\n    getch();\n    return 0;\n}',
        note: 'Метод с результатом: тип перед <code>Circle::</code> = тип того, что отдаёт <code>return</code>.' }
    ]
  };

  /* ---------- 8.2 new, delete, ->, массивы объектов ---------- */
  Z['tema08-chast2'] = {
    qt: 8, qre: /\bnew\b|delete|heap|stack|dynamic|memory|leak|array|->|куч|стек|памят|массив/i,
    ex: {
      title: 'коробка в куче', project: C(),
      cond: 'Создадим объект через <code>new</code>, поработаем с ним через <b>стрелку</b> и обязательно удалим <code>delete</code>.',
      steps: [
        cls('class Box\n{\npublic:\n    int w, h;\n    int area() { return w * h; }\n};', 'Метод area() возвращает int — поэтому перед именем стоит int, а внутри return.', 'Класс <code>Box</code> с шириной, высотой и площадью.'),
        inMain('    Box *p = new Box;     // объект в куче, p — его адрес', '<code>new</code> создаёт объект в свободной памяти (куче) и возвращает <b>адрес</b> — поэтому слева указатель со звёздочкой.', '<code>new Box</code> — объект в куче.'),
        inMain('    p->w = 2;             // через указатель — стрелка\n    (*p).h = 5;           // то же самое: *p — сам объект\n    cout << "Area = " << p->area() << endl;', '<code>p-&gt;w</code> и <code>(*p).w</code> — одно и то же. Стрелку придумали, чтобы не писать скобки.', 'Работаю через <b>стрелку</b> и через <code>(*p).</code>', '    Box *p = new Box;     // объект в куче, p — его адрес'),
        inMain('    delete p;             // сами удаляем!', 'Объект из new сам не исчезнет. Забыл delete — <b>утечка памяти</b>. А после delete трогать p нельзя.', 'В конце — <code>delete p;</code>', '    cout << "Area = " << p->area() << endl;'),
        run('Запуск: <b>Area = 10</b>.', 'Box a; — в стеке, удалится сам. new — в куче, удаляешь сам.')
      ],
      end: 'new → указатель → стрелка → delete. Для массива: new Box[n] → delete[].'
    },
    tasks: [
      { title: 'Телефон в куче', project: C(),
        cond: 'Класс <code>Phone</code>: поле <code>string name</code> и метод <code>call()</code> — печатает имя и <b>calling...</b>. Создай телефон через <code>new</code>, задай имя через <b>стрелку</b>, позвони и удали его.',
        checks: [
          ['<code>Phone *p = new Phone;</code>', function (P, K) { return K.code(P, /Phone\s*\*\s*\w+\s*=\s*new\s+Phone/); }],
          ['Имя задано через <code>-&gt;</code>', function (P, K) { return K.code(P, /\w+\s*->\s*name\s*=/); }],
          ['Вызов <code>p-&gt;call()</code>', function (P, K) { return K.code(P, /\w+\s*->\s*call\s*\(/); }],
          ['<code>delete p;</code> в конце', function (P, K) { return K.code(P, /delete\s+\w+\s*;/); }],
          ['Запусти: … calling...', function (P, K, ran, out) { return ran && K.out(out, ['calling']); }]
        ],
        hint: 'Через указатель — всегда стрелка: <code>p-&gt;name = "Nokia";</code>',
        sol: 'class Phone\n{\npublic:\n    string name;\n    void call() { cout << name << " calling..." << endl; }\n};\n\nint main(int argc, char* argv[])\n{\n    Phone *p = new Phone;\n    p->name = "Nokia";\n    p->call();\n    delete p;\n    getch();\n    return 0;\n}',
        note: 'Каждому new — свой delete.' },
      { title: 'Три коробки в массиве', project: C(),
        cond: 'Класс <code>Box</code> (w, h, <code>area()</code>). Сделай массив <code>Box arr[3];</code> В цикле дай коробке номер i ширину <code>i + 1</code> и высоту 2, а потом в цикле выведи площади: <b>2 4 6</b>.',
        checks: [
          ['Массив объектов <code>Box arr[3];</code>', function (P, K) { return K.code(P, /Box\s+\w+\s*\[\s*3\s*\]\s*;/); }],
          ['В цикле <code>arr[i].w = i + 1</code>', function (P, K) { return K.code(P, /for[\s\S]*\w+\s*\[\s*\w+\s*\]\s*\.\s*w\s*=\s*\w+\s*\+\s*1/); }],
          ['Площади через <code>arr[i].area()</code>', function (P, K) { return K.code(P, /\w+\s*\[\s*\w+\s*\]\s*\.\s*area\s*\(/); }],
          ['Запусти: 2, 4, 6', function (P, K, ran, out) { return ran && K.out(out, ['2', '4', '6']); }]
        ],
        hint: 'У элемента массива — <b>точка</b>: <code>arr[i].w</code>, потому что <code>arr[i]</code> — сам объект, а не указатель.',
        sol: 'class Box\n{\npublic:\n    int w, h;\n    int area() { return w * h; }\n};\n\nint main(int argc, char* argv[])\n{\n    Box arr[3];\n    for (int i = 0; i < 3; i++)\n    {\n        arr[i].w = i + 1;\n        arr[i].h = 2;\n    }\n    for (int i = 0; i < 3; i++)\n        cout << arr[i].area() << " ";\n    getch();\n    return 0;\n}',
        note: 'Нумерация с нуля: arr[0], arr[1], arr[2].' },
      { title: 'Сколько коробок — решаем в программе', project: C(), prev: 1,
        cond: 'Теперь количество <code>n = 4</code> и массив создаётся через <code>new Box[n]</code>. Ширина коробки i = <code>i + 1</code>, высота 10. Посчитай <b>сумму площадей</b> (должно быть <b>100</b>) и удали массив правильным <code>delete</code>.',
        checks: [
          ['<code>Box *arr = new Box[n];</code>', function (P, K) { return K.code(P, /Box\s*\*\s*\w+\s*=\s*new\s+Box\s*\[\s*\w+\s*\]/); }],
          ['Сумма площадей в цикле', function (P, K) { return K.code(P, /(\+=|=\s*\w+\s*\+)[^;]*area\s*\(/); }],
          ['<code>delete[] arr;</code> — с квадратными скобками', function (P, K) { return K.code(P, /delete\s*\[\s*\]\s*\w+/); }],
          ['Запусти: <b>100</b>', function (P, K, ran, out) { return ran && K.out(out, ['100']); }]
        ],
        hint: 'Массив из <code>new [ ]</code> удаляют <code>delete[]</code>. Обычный <code>delete arr;</code> для массива — ошибка (тестовый вопрос!).',
        sol: 'class Box\n{\npublic:\n    int w, h;\n    int area() { return w * h; }\n};\n\nint main(int argc, char* argv[])\n{\n    int n = 4;\n    Box *arr = new Box[n];\n    int sum = 0;\n    for (int i = 0; i < n; i++)\n    {\n        arr[i].w = i + 1;\n        arr[i].h = 10;\n        sum += arr[i].area();\n    }\n    cout << "Sum = " << sum << endl;   // 10+20+30+40 = 100\n    delete[] arr;\n    getch();\n    return 0;\n}',
        note: '<code>new Box</code> ↔ <code>delete</code>, <code>new Box[n]</code> ↔ <code>delete[]</code>.' }
    ]
  };

  /* ---------- 8.3 this и static ---------- */
  Z['tema08-chast3'] = {
    qt: 8, qre: /\bthis\b|static|shared|counter|class-level|одно на|статич/i,
    ex: {
      title: 'this для одинаковых имён и static-счётчик', project: C(),
      cond: 'Сначала <code>this</code>: параметр назван так же, как поле. Потом <code>static</code>: считаем, сколько билетов продано.',
      steps: [
        cls('class Person\n{\n    int age;\npublic:\n    void setAge(int age) { this->age = age; }\n    int getAge() { return age; }\n};', 'Внутри setAge слово age — это <b>параметр</b>. <code>this-&gt;age</code> — поле объекта, у которого вызвали метод.', 'Сеттер с <code>this-&gt;age = age;</code>'),
        cls('class Ticket\n{\npublic:\n    static int sold;          // одно на весь класс\n    Ticket() { sold++; }      // конструктор: срабатывает при создании\n};\nint Ticket::sold = 0;         // определение static-поля снаружи', '<code>static</code>-поле — общее для всех объектов. Его обязательно ещё раз пишут снаружи класса, иначе ошибка линковщика.', 'Класс <code>Ticket</code> со <b>static</b>-счётчиком.', '    int getAge() { return age; }\n};'),
        inMain('    Person p;\n    p.setAge(20);\n    cout << "Age: " << p.getAge() << endl;\n    Ticket a, b, c;           // конструктор сработал 3 раза\n    cout << "Sold: " << Ticket::sold << endl;', 'К static обращаются через имя класса и два двоеточия: <code>Ticket::sold</code>.', 'В main: возраст и три билета.'),
        run('Запуск: <b>Age: 20</b>, <b>Sold: 3</b>.', 'Обычное поле у каждого объекта своё, static — одно на всех.')
      ],
      end: 'this — адрес «меня». static — общее для класса + определение снаружи.'
    },
    tasks: [
      { title: 'Собака с this', project: C(),
        cond: 'Класс <code>Dog</code>: private <code>string name</code>. Метод <code>setName(string name)</code> — параметр называется <b>так же</b>, как поле. Используй <code>this</code>, чтобы имя сохранилось. Метод <code>show()</code> печатает имя. Выведи <b>Rex</b>.',
        checks: [
          ['Параметр назван <code>name</code>', function (P, K) { return K.code(P, /setName\s*\(\s*string\s+name\s*\)/); }],
          ['<code>this-&gt;name = name;</code>', function (P, K) { return K.code(P, /this\s*->\s*name\s*=\s*name/); }],
          ['Запусти: <b>Rex</b>', function (P, K, ran, out) { return ran && K.out(out, ['Rex']); }]
        ],
        hint: 'Без this выйдет <code>name = name;</code> — параметр сам себе, поле останется пустым.',
        sol: 'class Dog\n{\n    string name;\npublic:\n    void setName(string name) { this->name = name; }\n    void show() { cout << name << endl; }\n};\n\nint main(int argc, char* argv[])\n{\n    Dog d;\n    d.setName("Rex");\n    d.show();\n    getch();\n    return 0;\n}',
        note: 'this — скрытый указатель на объект, у которого вызвали метод.' },
      { title: 'Счётчик машин (static)', project: C(),
        cond: 'Класс <code>Car</code> со <b>static</b> полем <code>count</code> и конструктором <code>Car()</code>, который прибавляет 1. Не забудь определение снаружи: <code>int Car::count = 0;</code>. Создай 4 машины и выведи <code>Car::count</code> — <b>4</b>.',
        checks: [
          ['<code>static int count;</code> в классе', function (P, K) { return K.code(P, /static\s+int\s+count\s*;/); }],
          ['Конструктор <code>Car() { count++; }</code>', function (P, K) { return K.code(P, /Car\s*\(\s*\)\s*\{[^}]*count\s*(\+\+|\+=)/); }],
          ['Снаружи: <code>int Car::count = 0;</code>', function (P, K) { return K.code(P, /int\s+Car\s*::\s*count\s*=\s*0/); }],
          ['Вывод через <code>Car::count</code>', function (P, K) { return K.code(P, /cout[^;]*Car\s*::\s*count/); }],
          ['Запусти: <b>4</b>', function (P, K, ran, out) { return ran && K.out(out, ['4']); }]
        ],
        hint: 'Конструктор — метод с именем класса и <b>без типа</b>. Он вызывается сам при <code>Car a;</code>',
        sol: 'class Car\n{\npublic:\n    static int count;\n    Car() { count++; }\n};\nint Car::count = 0;\n\nint main(int argc, char* argv[])\n{\n    Car a, b, c, d;\n    cout << Car::count << endl;   // 4\n    getch();\n    return 0;\n}',
        note: 'Одно поле на весь класс — поэтому все 4 машины увеличили один и тот же счётчик.' },
      { title: 'Общая ставка банка (static-метод)', project: C(),
        cond: 'Класс <code>Deposit</code>: <b>static</b> поле <code>double rate</code> (процент, общий для всех вкладов) и <b>static</b> метод <code>setRate(double r)</code>. Обычный метод <code>double total(double sum)</code> возвращает <code>sum + sum * rate / 100</code>. В main: <code>Deposit::setRate(10);</code> и для двух вкладов выведи total(200) = <b>220</b> и total(500) = <b>550</b>.',
        checks: [
          ['<code>static double rate;</code>', function (P, K) { return K.code(P, /static\s+double\s+rate\s*;/); }],
          ['<code>static void setRate(double r)</code>', function (P, K) { return K.code(P, /static\s+void\s+setRate\s*\(/); }],
          ['Снаружи: <code>double Deposit::rate = 0;</code>', function (P, K) { return K.code(P, /double\s+Deposit\s*::\s*rate\s*=/); }],
          ['Вызов через класс: <code>Deposit::setRate(10)</code>', function (P, K) { return K.code(P, /Deposit\s*::\s*setRate\s*\(/); }],
          ['Запусти: 220, потом 550', function (P, K, ran, out) { return ran && K.out(out, ['220', '550']); }]
        ],
        hint: 'static-метод вызывают без объекта: <code>Deposit::setRate(10);</code> У него нет this — он видит только static-поля.',
        sol: 'class Deposit\n{\npublic:\n    static double rate;\n    static void setRate(double r) { rate = r; }\n    double total(double sum) { return sum + sum * rate / 100; }\n};\ndouble Deposit::rate = 0;\n\nint main(int argc, char* argv[])\n{\n    Deposit::setRate(10);\n    Deposit a, b;\n    cout << a.total(200) << endl;   // 220\n    cout << b.total(500) << endl;   // 550\n    getch();\n    return 0;\n}',
        note: 'Поменял ставку один раз — изменилось для всех вкладов.' }
    ]
  };

  /* ---------- 8.4 копия, ссылка, const ---------- */
  Z['tema08-chast4'] = {
    qt: 8, qre: /const|reference|by value|copy|&|ссылк|копи|по значению/i,
    ex: {
      title: 'бонус в кошелёк: копия или ссылка', project: C(),
      cond: 'Две функции прибавляют 1000 тенге. Одна получает кошелёк <b>копией</b>, другая — <b>ссылкой</b>. Посмотрим, где бонус дойдёт.',
      steps: [
        cls('class Wallet\n{\npublic:\n    int money;\n    int get() const { return money; }   // const: не меняет поля\n};', '<code>const</code> после скобок — обещание: метод только читает. Такие методы можно вызывать даже у const-объекта.', 'Класс <code>Wallet</code> с const-геттером.'),
        cls('void bonusCopy(Wallet w) { w.money += 1000; }   // копия\nvoid bonusRef(Wallet &w)  { w.money += 1000; }   // ссылка\nvoid show(const Wallet &w) { cout << w.get() << endl; }', 'Без &amp; функция получает <b>копию</b> — меняет копию. С &amp; — <b>второе имя</b> того же объекта: меняет оригинал. const &amp; — без копии и только чтение.', 'Три функции: копия, ссылка и const-ссылка.', '    int get() const { return money; }   // const: не меняет поля\n};'),
        inMain('    Wallet m;\n    m.money = 500;\n    bonusCopy(m);  show(m);   // 500 — бонус ушёл в копию\n    bonusRef(m);   show(m);   // 1500', 'Частый вопрос теста: «что выведет программа, если параметр без &amp;?» — старое значение.', 'Вызываю обе и печатаю.'),
        run('Запуск: <b>500</b>, потом <b>1500</b>.', 'Копия — оригинал не тронут. Ссылка — тронут.')
      ],
      end: 'Без &amp; — копия. &amp; — оригинал. const &amp; — оригинал только для чтения.'
    },
    tasks: [
      { title: 'Плюс пять очков', project: C(),
        cond: 'Класс <code>Score</code> с полем <code>int pts</code>. Напиши функцию <code>void addFive(Score &amp;s)</code>, которая прибавляет 5. В main: pts = 10, вызови <code>addFive</code> <b>два раза</b> и выведи — должно быть <b>20</b>.',
        checks: [
          ['Параметр — ссылка: <code>Score &amp;s</code>', function (P, K) { return K.code(P, /addFive\s*\(\s*Score\s*&\s*\w+\s*\)/); }],
          ['Внутри прибавляется 5', function (P, K) { return K.code(P, /\+=\s*5|=\s*\w+\.pts\s*\+\s*5/); }],
          ['Запусти: <b>20</b>', function (P, K, ran, out) { return ran && K.out(out, ['20']); }]
        ],
        hint: 'Попробуй убрать &amp; и запустить — получится 10. Вот почему нужна ссылка.',
        sol: 'class Score\n{\npublic:\n    int pts;\n};\n\nvoid addFive(Score &s) { s.pts += 5; }\n\nint main(int argc, char* argv[])\n{\n    Score sc;\n    sc.pts = 10;\n    addFive(sc);\n    addFive(sc);\n    cout << sc.pts << endl;   // 20\n    getch();\n    return 0;\n}',
        note: 'Ссылка — второе имя того же объекта.' },
      { title: 'Только посмотреть: const', project: C(), prev: 1,
        cond: 'Добавь в <code>Score</code> метод <code>int get() const</code> и функцию <code>void show(const Score &amp;s)</code>, которая печатает <code>s.get()</code>. Вызови <code>show</code> после каждого <code>addFive</code>: <b>15</b>, <b>20</b>.',
        checks: [
          ['<code>int get() const</code>', function (P, K) { return K.code(P, /int\s+get\s*\(\s*\)\s*const/); }],
          ['<code>void show(const Score &amp;s)</code>', function (P, K) { return K.code(P, /show\s*\(\s*const\s+Score\s*&\s*\w+\s*\)/); }],
          ['В show вызывается <code>s.get()</code>', function (P, K) { return K.code(P, /void\s+show[\s\S]*\.get\s*\(\s*\)/); }],
          ['Запусти: 15, потом 20', function (P, K, ran, out) { return ran && K.out(out, ['15', '20']); }]
        ],
        hint: 'Через const-ссылку можно вызывать <b>только const-методы</b>. Если у get() не будет const — Builder выдаст ошибку.',
        sol: 'class Score\n{\npublic:\n    int pts;\n    int get() const { return pts; }\n};\n\nvoid addFive(Score &s) { s.pts += 5; }\nvoid show(const Score &s) { cout << s.get() << endl; }\n\nint main(int argc, char* argv[])\n{\n    Score sc;\n    sc.pts = 10;\n    addFive(sc); show(sc);   // 15\n    addFive(sc); show(sc);   // 20\n    getch();\n    return 0;\n}',
        note: 'Совет из лабы: все геттеры делай const.' },
      { title: 'Кто лучше сдал?', project: C(),
        cond: 'Класс <code>Student</code>: <code>string name</code>, <code>int grade</code> и <code>int getGrade() const</code>. Функция <code>string best(const Student &amp;a, const Student &amp;b)</code> возвращает имя того, у кого оценка выше. Aida — 92, Timur — 85. Выведи <b>Best: Aida</b>.',
        checks: [
          ['<code>int getGrade() const</code>', function (P, K) { return K.code(P, /getGrade\s*\(\s*\)\s*const/); }],
          ['Оба параметра — <code>const Student &amp;</code>', function (P, K) { return K.code(P, /best\s*\(\s*const\s+Student\s*&\s*\w+\s*,\s*const\s+Student\s*&\s*\w+\s*\)/); }],
          ['Функция возвращает <code>string</code>', function (P, K) { return K.code(P, /string\s+best\s*\(/); }],
          ['Запусти: <b>Best: Aida</b>', function (P, K, ran, out) { return ran && K.out(out, ['Best: Aida']); }]
        ],
        hint: 'Внутри: <code>if (a.getGrade() &gt; b.getGrade()) return a.name; else return b.name;</code>',
        sol: 'class Student\n{\npublic:\n    string name;\n    int grade;\n    int getGrade() const { return grade; }\n};\n\nstring best(const Student &a, const Student &b)\n{\n    if (a.getGrade() > b.getGrade()) return a.name;\n    else return b.name;\n}\n\nint main(int argc, char* argv[])\n{\n    Student s1, s2;\n    s1.name = "Aida";  s1.grade = 92;\n    s2.name = "Timur"; s2.grade = 85;\n    cout << "Best: " << best(s1, s2) << endl;\n    getch();\n    return 0;\n}',
        note: 'Большие объекты передают const-ссылкой: без копирования и без риска испортить.' }
    ]
  };
})();
