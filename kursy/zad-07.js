/* Практика к видеоурокам темы 7 (принципы ООП). Формат — в kursy/prak.js. */
(function () {
  var C = KZP.CONS, Z = window.KZ = window.KZ || {};
  var TOP = 'using namespace std;', MAIN = 'int main(int argc, char* argv[])\n{';
  var cls = function (text, why, t) { return { t: t, why: why, do: [{ a: 'code', u: 'Unit1', after: TOP, text: text }] }; };
  var inMain = function (text, why, t, after) { return { t: t, why: why, do: [{ a: 'code', u: 'Unit1', after: after || MAIN, text: text }] }; };
  var run = function (t, why) { return { t: t, why: why, do: [{ a: 'run' }] }; };

  /* ---------- 7.1 класс, метод, объект ---------- */
  Z['tema07-chast1'] = {
    qt: 7, qre: /class|object|method|instance|blueprint|field|member|класс|объект|метод/i,
    ex: {
      title: 'класс Cat — две кошки', project: C(),
      cond: 'Сделаем класс <code>Cat</code>: у кошки есть имя (поле <code>name</code>) и умение мяукать (метод <code>meow()</code>). Создадим двух кошек с разными именами.',
      steps: [
        cls('class Cat\n{\npublic:\n    string name;      // поле: данные объекта\n};', 'Класс — чертёж. Пока он только описывает, что у кошки есть имя. Точка с запятой после } обязательна — без неё ошибка.', 'Пишу <b>класс</b> <code>Cat</code> с полем <code>name</code> (тип <code>string</code> — текст). Слово <code>public:</code> — поле видно снаружи.'),
        { t: 'Добавляю <b>метод</b> <code>meow()</code> — функцию внутри класса. Он печатает имя и «Meow!».', why: 'Внутри метода можно писать просто <code>name</code> — это поле <b>той самой</b> кошки, у которой вызвали метод.', do: [{ a: 'code', u: 'Unit1', after: '    string name;      // поле: данные объекта', text: '    void meow()       // метод: что объект умеет\n    {\n        cout << name << ": Meow!" << endl;\n    }' }] },
        inMain('    Cat a, b;             // два объекта по одному чертежу\n    a.name = "Murzik";\n    b.name = "Vaska";', 'Объектов может быть сколько угодно. У каждого своя копия поля name — поэтому имена разные.', 'В <code>main</code> создаю <b>два объекта</b> и через <b>точку</b> даю им имена.'),
        inMain('    a.meow();\n    b.meow();', 'Один и тот же метод, но печатает разное: метод работает с полями своего объекта.', 'Вызываю метод у каждой кошки: <code>a.meow();</code> и <code>b.meow();</code>', '    b.name = "Vaska";'),
        run('Запускаю (F9). На экране: <b>Murzik: Meow!</b> и <b>Vaska: Meow!</b>', 'Класс написан один раз — а объектов два, и каждый «помнит» своё имя. Это и есть идея ООП.')
      ],
      end: 'Запомни схему: <b>класс</b> (поля + методы) → <b>объект</b> в main → обращение через <b>точку</b>. Теперь твоя очередь!'
    },
    tasks: [
      { title: 'Машина сигналит', project: C(),
        cond: 'Напиши класс <code>Car</code>: поле <code>string model</code> и метод <code>beep()</code>, который печатает <b>Beep!</b>. В <code>main</code> создай одну машину, задай ей модель и вызови <code>beep()</code>.',
        checks: [
          ['Есть <code>class Car</code> с <code>public:</code>', function (P, K) { return K.code(P, /class\s+Car\s*\{[\s\S]*public\s*:/); }],
          ['Поле <code>string model;</code>', function (P, K) { return K.code(P, /string\s+model\s*;/); }],
          ['Метод <code>void beep()</code> печатает Beep!', function (P, K) { return K.code(P, /void\s+beep\s*\(\s*\)[\s\S]*cout[\s\S]*Beep/); }],
          ['В main создан объект: <code>Car c;</code>', function (P, K) { return K.code(P, /main[\s\S]*\bCar\s+\w+\s*;/); }],
          ['Модель задана через точку: <code>c.model = …</code>', function (P, K) { return K.code(P, /\w+\.model\s*=/); }],
          ['Вызван метод: <code>c.beep();</code>', function (P, K) { return K.code(P, /\w+\.beep\s*\(\s*\)\s*;/); }],
          ['Запусти (F9): на экране <b>Beep!</b>', function (P, K, ran, out) { return ran && K.out(out, ['Beep']); }]
        ],
        hint: 'Схема та же, что у кошки: <code>class Car { public: … };</code> — не забудь <b>;</b> после <code>}</code>. Метод пишется внутри класса.',
        sol: 'class Car\n{\npublic:\n    string model;\n    void beep()\n    {\n        cout << "Beep!" << endl;\n    }\n};\n\nint main(int argc, char* argv[])\n{\n    Car c;\n    c.model = "BMW";\n    c.beep();\n    getch();\n    return 0;\n}',
        note: 'Ты написал класс и создал объект — основа всей темы.' },
      { title: 'Две машины рассказывают о себе', project: C(), prev: 1,
        cond: 'Добавь в <code>Car</code> метод <code>info()</code>, который печатает модель: <code>cout &lt;&lt; "Model: " &lt;&lt; model</code>. Создай <b>две</b> машины — <b>BMW</b> и <b>Audi</b> — и вызови <code>info()</code> у обеих.',
        checks: [
          ['Класс <code>Car</code> с полем <code>model</code>', function (P, K) { return K.code(P, /class\s+Car[\s\S]*string\s+model\s*;/); }],
          ['Метод <code>info()</code> печатает поле <code>model</code>', function (P, K) { return K.code(P, /void\s+info\s*\(\s*\)[\s\S]*cout[\s\S]*model/); }],
          ['Два объекта (например <code>Car a, b;</code>)', function (P, K) { return K.code(P, /\bCar\s+\w+\s*,\s*\w+\s*;/) || (K.all(P).match(/\bCar\s+\w+\s*;/g) || []).length >= 2; }],
          ['У обоих вызван <code>info()</code>', function (P, K) { return (K.all(P).match(/\w+\.info\s*\(\s*\)/g) || []).length >= 2; }],
          ['Запусти: сначала <b>BMW</b>, потом <b>Audi</b>', function (P, K, ran, out) { return ran && K.out(out, ['BMW', 'Audi']); }]
        ],
        hint: 'Внутри <code>info()</code> пиши просто <code>model</code> — метод сам возьмёт поле <b>своей</b> машины. Поэтому <code>a.info()</code> и <code>b.info()</code> напечатают разное.',
        sol: 'class Car\n{\npublic:\n    string model;\n    void info()\n    {\n        cout << "Model: " << model << endl;\n    }\n};\n\nint main(int argc, char* argv[])\n{\n    Car a, b;\n    a.model = "BMW";\n    b.model = "Audi";\n    a.info();\n    b.info();\n    getch();\n    return 0;\n}',
        note: 'Метод один на весь класс, а данные у каждого объекта свои.' },
      { title: 'Счётчик, который помнит', project: C(),
        cond: 'Класс <code>Counter</code>: поле <code>int value</code> и два метода — <code>inc()</code> прибавляет 1, <code>show()</code> печатает <code>value</code>. В main: обнули счётчик (<code>c.value = 0;</code>), вызови <code>inc()</code> <b>три раза</b> и <code>show()</code> — должно быть <b>3</b>.',
        checks: [
          ['<code>class Counter</code> с полем <code>int value;</code>', function (P, K) { return K.code(P, /class\s+Counter[\s\S]*int\s+value\s*;/); }],
          ['<code>inc()</code> увеличивает value', function (P, K) { return K.code(P, /void\s+inc\s*\(\s*\)[\s\S]*value\s*(\+\+|\+=\s*1|=\s*value\s*\+\s*1)|\+\+\s*value/); }],
          ['<code>show()</code> печатает value', function (P, K) { return K.code(P, /void\s+show\s*\(\s*\)[\s\S]*cout[\s\S]*value/); }],
          ['В main value обнулено', function (P, K) { return K.code(P, /\w+\.value\s*=\s*0\s*;/); }],
          ['<code>inc()</code> вызван 3 раза', function (P, K) { return (K.all(P).match(/\w+\.inc\s*\(\s*\)/g) || []).length >= 3 || K.code(P, /for[\s\S]*<\s*3[\s\S]*\.inc\s*\(/); }],
          ['Запусти: на экране <b>3</b>', function (P, K, ran, out) { return ran && /(^|\D)3(\D|$)/.test(out); }]
        ],
        hint: 'Поле объекта живёт, пока жив объект: каждый вызов <code>inc()</code> меняет одно и то же <code>value</code>. ⚠ В Builder 6 нельзя писать <code>int value = 0;</code> прямо в классе — поэтому обнуляем в main (а правильнее — в конструкторе, это тема 13).',
        sol: 'class Counter\n{\npublic:\n    int value;\n    void inc()  { value++; }\n    void show() { cout << value << endl; }\n};\n\nint main(int argc, char* argv[])\n{\n    Counter c;\n    c.value = 0;\n    c.inc();\n    c.inc();\n    c.inc();\n    c.show();      // 3\n    getch();\n    return 0;\n}',
        note: 'Объект хранит <b>состояние</b> между вызовами методов — то, чего нет у обычной переменной внутри функции.' }
    ]
  };

  /* ---------- 7.2 инкапсуляция и абстракция ---------- */
  Z['tema07-chast2'] = {
    qt: 7, qre: /encapsul|abstract|private|public|hid|setter|getter|инкапсул|абстракц|скры/i,
    ex: {
      title: 'банковский счёт с защитой', project: C(),
      cond: 'Класс <code>Account</code>: баланс закрыт (<code>private</code>), положить деньги можно только через метод <code>deposit()</code>, который не пускает отрицательную сумму.',
      steps: [
        cls('class Account\n{\nprivate:\n    double balance;       // закрыто: снаружи не изменить\npublic:\n};', 'Если бы balance был public, любой мог бы написать <code>acc.balance = -1000;</code> — и счёт сломан. private это запрещает.', 'Пишу класс, а поле <code>balance</code> кладу в <b>private</b>.'),
        { t: 'Метод <code>deposit(x)</code> с <b>проверкой</b>: если сумма больше нуля — прибавляем, иначе печатаем ошибку.', why: 'Это и есть инкапсуляция: данные меняются только через метод, а метод следит за правилами.', do: [{ a: 'code', u: 'Unit1', after: 'public:', text: '    void start() { balance = 0; }\n    void deposit(double x)\n    {\n        if (x > 0) balance = balance + x;\n        else cout << "Error: wrong sum" << endl;\n    }' }] },
        { t: 'Геттер <code>getBalance()</code> — отдаёт значение наружу через <code>return</code>.', why: 'Читать можно, а менять напрямую — нет. У метода тип <code>double</code>, а не void, потому что он возвращает число.', do: [{ a: 'code', u: 'Unit1', after: '        else cout << "Error: wrong sum" << endl;\n    }', text: '    double getBalance() { return balance; }' }] },
        inMain('    Account acc;\n    acc.start();\n    acc.deposit(-50);     // проверка не пустит\n    acc.deposit(100);\n    cout << "Balance: " << acc.getBalance() << endl;', '<code>acc.balance = 5;</code> здесь не скомпилируется: поле private. Только методы!', 'В main пробую положить <b>-50</b> (ошибка) и <b>100</b>.'),
        run('Запуск: <b>Error: wrong sum</b>, потом <b>Balance: 100</b>.', 'Метод защитил объект от неправильных данных.')
      ],
      end: 'Инкапсуляция = <b>private</b> поле + <b>public</b> методы с проверкой. Теперь сам!'
    },
    tasks: [
      { title: 'Возраст студента', project: C(),
        cond: 'Класс <code>Student</code>: <b>private</b> поле <code>int age</code>. Метод <code>setAge(int a)</code> запоминает возраст, только если он от 1 до 99, иначе печатает <b>Wrong age</b>. Метод <code>getAge()</code> возвращает возраст. В main: <code>setAge(-5)</code>, потом <code>setAge(19)</code> и выведи <code>getAge()</code>.',
        checks: [
          ['<code>int age</code> лежит в <b>private</b>', function (P, K) { return K.code(P, /private\s*:[^}]*int\s+age\s*;/) || K.code(P, /class\s+Student\s*\{\s*int\s+age\s*;/); }],
          ['<code>setAge(int a)</code> с проверкой <code>if</code>', function (P, K) { return K.code(P, /void\s+setAge\s*\(\s*int\s+\w+\s*\)[\s\S]*if\s*\(/); }],
          ['Иначе печатает <b>Wrong age</b>', function (P, K) { return K.code(P, /else[\s\S]*Wrong age/); }],
          ['<code>int getAge()</code> с <code>return age;</code>', function (P, K) { return K.code(P, /int\s+getAge\s*\(\s*\)[\s\S]*return\s+age/); }],
          ['В main нет прямого <code>.age =</code>', function (P, K) { return !K.code(P, /\w+\.age\s*=/); }],
          ['Запусти: <b>Wrong age</b>, потом <b>19</b>', function (P, K, ran, out) { return ran && K.out(out, ['Wrong age', '19']); }]
        ],
        hint: 'Условие «от 1 до 99»: <code>if (a &gt; 0 &amp;&amp; a &lt; 100)</code>. <code>&amp;&amp;</code> — «и».',
        sol: 'class Student\n{\nprivate:\n    int age;\npublic:\n    void setAge(int a)\n    {\n        if (a > 0 && a < 100) age = a;\n        else cout << "Wrong age" << endl;\n    }\n    int getAge() { return age; }\n};\n\nint main(int argc, char* argv[])\n{\n    Student s;\n    s.setAge(-5);\n    s.setAge(19);\n    cout << s.getAge() << endl;\n    getch();\n    return 0;\n}',
        note: 'Сеттер — «охранник» поля, геттер — «окошко», чтобы посмотреть.' },
      { title: 'Пароль не короче 6 символов', project: C(),
        cond: 'Класс <code>Login</code>: private <code>string pass</code>. <code>setPass(string p)</code> принимает пароль, только если <code>p.length() &gt;= 6</code>, иначе печатает <b>Too short</b>. Метод <code>bool check(string p)</code> возвращает <code>true</code>, если p совпал с паролем. В main: <code>setPass("123")</code>, <code>setPass("qwerty")</code>, выведи <b>OK</b>, если <code>check("qwerty")</code> верно.',
        checks: [
          ['<code>string pass</code> в private', function (P, K) { return K.code(P, /private\s*:[^}]*string\s+pass\s*;/); }],
          ['Проверка длины <code>p.length()</code>', function (P, K) { return K.code(P, /\.length\s*\(\s*\)\s*(>=|>|<)/); }],
          ['Иначе <b>Too short</b>', function (P, K) { return K.code(P, /Too short/); }],
          ['<code>bool check(string p)</code> возвращает сравнение', function (P, K) { return K.code(P, /bool\s+check\s*\(\s*string\s+\w+\s*\)[\s\S]*return[\s\S]*==/); }],
          ['Запусти: <b>Too short</b>, потом <b>OK</b>', function (P, K, ran, out) { return ran && K.out(out, ['Too short', 'OK']); }]
        ],
        hint: '<code>bool</code> — тип «да/нет». <code>return p == pass;</code> вернёт true, если строки равны. В main: <code>if (L.check("qwerty")) cout &lt;&lt; "OK";</code>',
        sol: 'class Login\n{\nprivate:\n    string pass;\npublic:\n    void setPass(string p)\n    {\n        if (p.length() >= 6) pass = p;\n        else cout << "Too short" << endl;\n    }\n    bool check(string p) { return p == pass; }\n};\n\nint main(int argc, char* argv[])\n{\n    Login L;\n    L.setPass("123");\n    L.setPass("qwerty");\n    if (L.check("qwerty")) cout << "OK" << endl;\n    getch();\n    return 0;\n}',
        note: 'Пароль нельзя прочитать снаружи — только проверить. Это сильнее, чем просто геттер.' },
      { title: 'Кофемашина: одна кнопка снаружи', project: C(),
        cond: '<b>Абстракция.</b> Класс <code>Coffee</code>: три <b>private</b> метода — <code>boil()</code> печатает <b>Boil water</b>, <code>grind()</code> — <b>Grind beans</b>, <code>pour()</code> — <b>Pour</b>. И один <b>public</b> метод <code>make()</code>, который вызывает все три по порядку. В main вызови только <code>make()</code>.',
        checks: [
          ['Три метода в <b>private</b>', function (P, K) { var m = K.all(P).match(/private\s*:([\s\S]*?)public\s*:/) || K.all(P).match(/class\s+Coffee\s*\{([\s\S]*?)public\s*:/); return !!m && /boil/.test(m[1]) && /grind/.test(m[1]) && /pour/.test(m[1]); }],
          ['<code>make()</code> в public и вызывает boil, grind, pour', function (P, K) { return K.code(P, /void\s+make\s*\(\s*\)\s*\{[\s\S]*boil\s*\(\s*\)[\s\S]*grind\s*\(\s*\)[\s\S]*pour\s*\(\s*\)/); }],
          ['В main только <code>make()</code> (boil напрямую не вызывается)', function (P, K) { var m = K.all(P).split(/int\s+main/)[1] || ''; return /\.make\s*\(/.test(m) && !/\.(boil|grind|pour)\s*\(/.test(m); }],
          ['Запусти: Boil water → Grind beans → Pour', function (P, K, ran, out) { return ran && K.out(out, ['Boil water', 'Grind beans', 'Pour']); }]
        ],
        hint: 'Внутри класса методы вызывают друг друга просто по имени: <code>boil();</code> — без точки и объекта.',
        sol: 'class Coffee\n{\nprivate:\n    void boil()  { cout << "Boil water" << endl; }\n    void grind() { cout << "Grind beans" << endl; }\n    void pour()  { cout << "Pour" << endl; }\npublic:\n    void make()\n    {\n        boil();\n        grind();\n        pour();\n    }\n};\n\nint main(int argc, char* argv[])\n{\n    Coffee c;\n    c.make();      // одна кнопка — детали спрятаны\n    getch();\n    return 0;\n}',
        note: 'Абстракция — показать <b>что</b> делает объект (make) и спрятать <b>как</b> (boil, grind, pour).' }
    ]
  };

  /* ---------- 7.3 наследование, protected, &, *, -> ---------- */
  Z['tema07-chast3'] = {
    qt: 7, qre: /inherit|base|derived|parent|child|protected|pointer|наслед|базов|производ|указател/i,
    ex: {
      title: 'кот наследует животное', project: C(),
      cond: 'Есть класс <code>Animal</code> с именем и методом <code>eat()</code>. Сделаем <code>Cat</code> на его основе и добавим своё умение. А потом вызовем метод через <b>указатель</b>.',
      steps: [
        cls('class Animal\n{\nprotected:\n    string name;          // видно наследникам\npublic:\n    void setName(string n) { name = n; }\n    void eat() { cout << name << " eats" << endl; }\n};', '<b>protected</b> — закрыто снаружи, но открыто для классов-наследников. С private кот не смог бы печатать name.', 'Базовый класс <code>Animal</code>. Поле <code>name</code> кладу в <b>protected</b>.'),
        { t: '<code>class Cat : public Animal</code> — кот <b>наследует</b> животное и добавляет метод <code>meow()</code>.', why: 'Двоеточие читается «наследует». Всё, что есть у Animal (name, setName, eat), теперь есть и у Cat — писать заново не нужно.', do: [{ a: 'code', u: 'Unit1', after: '    void eat() { cout << name << " eats" << endl; }\n};', text: '\nclass Cat : public Animal\n{\npublic:\n    void meow() { cout << name << ": meow" << endl; }\n};' }] },
        inMain('    Cat c;\n    c.setName("Tom");\n    c.eat();              // метод родителя\n    c.meow();             // свой метод', 'Проверка «является»: кот <b>является</b> животным — значит, наследование уместно.', 'В main создаю кота и вызываю <b>родительский</b> <code>eat()</code> и <b>свой</b> <code>meow()</code>.'),
        inMain('    Cat *p = &c;          // p хранит адрес кота\n    p->meow();            // по адресу — стрелка', '<code>&amp;c</code> — «адрес c». <code>Cat *p</code> — указатель: он не кот, а знает, где кот живёт. Через указатель пишут <b>-&gt;</b>, через сам объект — <b>точку</b>.', 'Теперь <b>указатель</b>: <code>Cat *p = &amp;c;</code> и вызов через стрелку.', '    c.meow();             // свой метод'),
        run('Запуск: <b>Tom eats</b>, <b>Tom: meow</b>, <b>Tom: meow</b>.', 'Третья строка — тот же кот, просто достали его по адресу.')
      ],
      end: 'Наследование — <code>: public Родитель</code>. protected — для наследников. Объект → точка, указатель → стрелка.'
    },
    tasks: [
      { title: 'Велосипед — это транспорт', project: C(),
        cond: 'Класс <code>Vehicle</code> с методом <code>move()</code> (печатает <b>Moving</b>). Класс <code>Bike</code> наследует <code>Vehicle</code> и добавляет <code>ring()</code> (печатает <b>Ring!</b>). В main создай <code>Bike</code> и вызови оба метода.',
        checks: [
          ['<code>class Vehicle</code> с <code>move()</code>', function (P, K) { return K.code(P, /class\s+Vehicle[\s\S]*void\s+move\s*\(/); }],
          ['<code>class Bike : public Vehicle</code>', function (P, K) { return K.code(P, /class\s+Bike\s*:\s*public\s+Vehicle/); }],
          ['У Bike свой <code>ring()</code>', function (P, K) { return K.code(P, /class\s+Bike[\s\S]*void\s+ring\s*\(/); }],
          ['У объекта Bike вызваны <code>move()</code> и <code>ring()</code>', function (P, K) { return K.code(P, /\.move\s*\(/) && K.code(P, /\.ring\s*\(/); }],
          ['Запусти: Moving, Ring!', function (P, K, ran, out) { return ran && K.out(out, ['Moving', 'Ring']); }]
        ],
        hint: 'Шаблон: <code>class Bike : public Vehicle { public: void ring() { … } };</code>',
        sol: 'class Vehicle\n{\npublic:\n    void move() { cout << "Moving" << endl; }\n};\n\nclass Bike : public Vehicle\n{\npublic:\n    void ring() { cout << "Ring!" << endl; }\n};\n\nint main(int argc, char* argv[])\n{\n    Bike b;\n    b.move();   // достался по наследству\n    b.ring();\n    getch();\n    return 0;\n}',
        note: '<code>move()</code> ты в Bike не писал — он достался от Vehicle.' },
      { title: 'Студент знает своё имя (protected)', project: C(),
        cond: 'Класс <code>Person</code>: поле <code>string name</code> и метод <code>setName()</code>. Класс <code>Student : public Person</code> с методом <code>hello()</code>, который печатает <b>Hi, I am</b> и имя. Сделай так, чтобы <code>hello()</code> <b>компилировался</b> — подумай, в какой раздел положить <code>name</code>.',
        checks: [
          ['<code>name</code> лежит в <b>protected</b>', function (P, K) { return K.code(P, /protected\s*:[^}]*string\s+name\s*;/); }],
          ['<code>class Student : public Person</code>', function (P, K) { return K.code(P, /class\s+Student\s*:\s*public\s+Person/); }],
          ['<code>hello()</code> печатает name', function (P, K) { return K.code(P, /void\s+hello\s*\(\s*\)[\s\S]*cout[\s\S]*name/); }],
          ['Запусти: Hi, I am …', function (P, K, ran, out) { return ran && K.out(out, ['Hi, I am']); }]
        ],
        hint: 'С <b>private</b> будет ошибка: наследник не видит закрытые поля родителя. <b>public</b> — работает, но тогда любой испортит имя снаружи. Правильный ответ — <b>protected</b>.',
        sol: 'class Person\n{\nprotected:\n    string name;\npublic:\n    void setName(string n) { name = n; }\n};\n\nclass Student : public Person\n{\npublic:\n    void hello() { cout << "Hi, I am " << name << endl; }\n};\n\nint main(int argc, char* argv[])\n{\n    Student s;\n    s.setName("Ali");\n    s.hello();\n    getch();\n    return 0;\n}',
        note: 'Частый вопрос теста: «какой доступ виден наследнику, но не снаружи?» — protected.' },
      { title: 'Через указатель', project: C(), prev: 1,
        cond: 'Возьми классы из задачи 2 (Person → Student). В main создай объект <code>Student s;</code> и <b>указатель</b> на него: <code>Student *p = &amp;s;</code>. Через указатель задай имя <b>Dana</b> и вызови <code>hello()</code>. Потом вызови <code>s.hello()</code> через точку — имя должно быть то же.',
        checks: [
          ['Классы Person и Student : public Person', function (P, K) { return K.code(P, /class\s+Person/) && K.code(P, /class\s+Student\s*:\s*public\s+Person/); }],
          ['Указатель <code>Student *p = &amp;s;</code>', function (P, K) { return K.code(P, /Student\s*\*\s*\w+\s*=\s*&\s*\w+\s*;/); }],
          ['Через стрелку: <code>p-&gt;setName(…)</code> и <code>p-&gt;hello()</code>', function (P, K) { return K.code(P, /\w+\s*->\s*setName\s*\(/) && K.code(P, /\w+\s*->\s*hello\s*\(/); }],
          ['И через точку: <code>s.hello()</code>', function (P, K) { return K.code(P, /\w+\.hello\s*\(/); }],
          ['Запусти: два раза Hi, I am Dana', function (P, K, ran, out) { return ran && K.out(out, ['Dana', 'Dana']); }]
        ],
        hint: 'Указатель — это адрес <b>того же самого</b> объекта. Поменял имя через p — поменялось у s.',
        sol: 'class Person\n{\nprotected:\n    string name;\npublic:\n    void setName(string n) { name = n; }\n};\n\nclass Student : public Person\n{\npublic:\n    void hello() { cout << "Hi, I am " << name << endl; }\n};\n\nint main(int argc, char* argv[])\n{\n    Student s;\n    Student *p = &s;     // адрес s\n    p->setName("Dana");  // стрелка: через указатель\n    p->hello();\n    s.hello();           // точка: сам объект — тот же Dana\n    getch();\n    return 0;\n}',
        note: 'Точка — у объекта, стрелка — у указателя. В Builder все компоненты — указатели, поэтому там всегда <code>Edit1-&gt;Text</code>.' }
    ]
  };

  /* ---------- 7.4 полиморфизм и virtual ---------- */
  Z['tema07-chast4'] = {
    qt: 7, qre: /polymorph|virtual|override|overrid|late|early|binding|полиморф|виртуал|переопредел/i,
    ex: {
      title: 'фигуры рисуют себя сами', project: C(),
      cond: 'Базовый класс <code>Shape</code> и два наследника — <code>Circle</code> и <code>Square</code>. Положим их в один массив указателей и вызовем <code>draw()</code> в цикле.',
      steps: [
        cls('class Shape\n{\npublic:\n    virtual void draw() { cout << "shape" << endl; }\n};', 'Слово <b>virtual</b> говорит: при вызове через указатель смотри на <b>настоящий</b> объект, а не на тип указателя.', 'Базовый класс с <b>virtual</b> методом <code>draw()</code>.'),
        { t: 'Наследники пишут <b>свою</b> версию <code>draw()</code> с тем же именем — это <b>переопределение</b>.', why: 'Имя и параметры должны совпадать точь-в-точь, иначе это будет другой метод.', do: [{ a: 'code', u: 'Unit1', after: '    virtual void draw() { cout << "shape" << endl; }\n};', text: '\nclass Circle : public Shape\n{\npublic:\n    void draw() { cout << "O circle" << endl; }\n};\n\nclass Square : public Shape\n{\npublic:\n    void draw() { cout << "# square" << endl; }\n};' }] },
        inMain('    Circle c;\n    Square s;\n    Shape *arr[2] = { &c, &s };   // массив адресов фигур', 'Указатель на Shape может хранить адрес Circle — ведь круг <b>является</b> фигурой.', 'В main — массив из двух <b>указателей на Shape</b>: адрес круга и адрес квадрата.'),
        inMain('    for (int i = 0; i < 2; i++)\n        arr[i]->draw();', 'Вызов один и тот же — <code>arr[i]-&gt;draw()</code> — а отвечает каждый по-своему. Это полиморфизм.', 'Цикл: у каждого вызываю <code>draw()</code>.', '    Shape *arr[2] = { &c, &s };   // массив адресов фигур'),
        run('Запуск: <b>O circle</b> и <b># square</b>.', 'Без virtual было бы два раза «shape»: метод выбрали бы по типу указателя. Это любимая ловушка теста.')
      ],
      end: 'Полиморфизм = наследование + <b>virtual</b> + вызов через указатель на базовый класс.'
    },
    tasks: [
      { title: 'Корова говорит Moo', project: C(),
        cond: 'Класс <code>Animal</code> с <b>virtual</b> методом <code>sound()</code> (печатает <b>...</b>). Класс <code>Cow : public Animal</code> переопределяет <code>sound()</code> — печатает <b>Moo</b>. В main: <code>Cow c; Animal *p = &amp;c; p-&gt;sound();</code>',
        checks: [
          ['<code>virtual void sound()</code> в Animal', function (P, K) { return K.code(P, /class\s+Animal[\s\S]*virtual\s+void\s+sound\s*\(/); }],
          ['<code>class Cow : public Animal</code> со своим <code>sound()</code>', function (P, K) { return K.code(P, /class\s+Cow\s*:\s*public\s+Animal[\s\S]*void\s+sound\s*\(/); }],
          ['Указатель на Animal хранит адрес коровы', function (P, K) { return K.code(P, /Animal\s*\*\s*\w+\s*=\s*&\s*\w+/); }],
          ['Вызов через стрелку <code>p-&gt;sound()</code>', function (P, K) { return K.code(P, /\w+\s*->\s*sound\s*\(/); }],
          ['Запусти: <b>Moo</b>', function (P, K, ran, out) { return ran && K.out(out, ['Moo']); }]
        ],
        hint: 'Попробуй потом убрать слово virtual и запустить снова — увидишь «...». Так ты запомнишь, зачем оно.',
        sol: 'class Animal\n{\npublic:\n    virtual void sound() { cout << "..." << endl; }\n};\n\nclass Cow : public Animal\n{\npublic:\n    void sound() { cout << "Moo" << endl; }\n};\n\nint main(int argc, char* argv[])\n{\n    Cow c;\n    Animal *p = &c;\n    p->sound();    // Moo — благодаря virtual\n    getch();\n    return 0;\n}',
        note: 'virtual — и указатель «Animal», а ответила корова.' },
      { title: 'Хор животных в цикле', project: C(), prev: 1,
        cond: 'Добавь к задаче 1 класс <code>Duck</code> (печатает <b>Quack</b>). В main сделай массив <code>Animal *zoo[2] = { &amp;c, &amp;d };</code> и в цикле <code>for</code> вызови <code>sound()</code> у каждого.',
        checks: [
          ['Классы Cow и Duck наследуют Animal', function (P, K) { return K.code(P, /class\s+Cow\s*:\s*public\s+Animal/) && K.code(P, /class\s+Duck\s*:\s*public\s+Animal/); }],
          ['<code>virtual</code> в базовом классе', function (P, K) { return K.code(P, /virtual\s+void\s+sound/); }],
          ['Массив указателей <code>Animal *zoo[2]</code>', function (P, K) { return K.code(P, /Animal\s*\*\s*\w+\s*\[\s*\d+\s*\]/); }],
          ['Цикл <code>for</code> с <code>zoo[i]-&gt;sound()</code>', function (P, K) { return K.code(P, /for\s*\([\s\S]*\)[\s\S]*\w+\s*\[\s*\w+\s*\]\s*->\s*sound\s*\(/); }],
          ['Запусти: Moo, потом Quack', function (P, K, ran, out) { return ran && K.out(out, ['Moo', 'Quack']); }]
        ],
        hint: 'Нумерация массива с нуля: <code>zoo[0]</code> — корова, <code>zoo[1]</code> — утка. Цикл: <code>for (int i = 0; i &lt; 2; i++)</code>.',
        sol: 'class Animal\n{\npublic:\n    virtual void sound() { cout << "..." << endl; }\n};\n\nclass Cow : public Animal\n{\npublic:\n    void sound() { cout << "Moo" << endl; }\n};\n\nclass Duck : public Animal\n{\npublic:\n    void sound() { cout << "Quack" << endl; }\n};\n\nint main(int argc, char* argv[])\n{\n    Cow c;\n    Duck d;\n    Animal *zoo[2] = { &c, &d };\n    for (int i = 0; i < 2; i++)\n        zoo[i]->sound();\n    getch();\n    return 0;\n}',
        note: 'Один вызов в цикле — разные ответы. Добавишь лягушку — цикл менять не придётся.' },
      { title: 'Зарплата всех сотрудников', project: C(),
        cond: 'Класс <code>Employee</code> с <b>virtual</b> методом <code>double salary()</code> (возвращает 0). Наследники: <code>Worker</code> — 300, <code>Manager</code> — 500. Сделай массив из <b>трёх</b> указателей (рабочий, менеджер, рабочий), посчитай в цикле <b>сумму</b> зарплат и выведи <b>Total: 1100</b>.',
        checks: [
          ['<code>virtual double salary()</code> в Employee', function (P, K) { return K.code(P, /class\s+Employee[\s\S]*virtual\s+double\s+salary\s*\(/); }],
          ['Worker и Manager наследуют Employee', function (P, K) { return K.code(P, /class\s+Worker\s*:\s*public\s+Employee/) && K.code(P, /class\s+Manager\s*:\s*public\s+Employee/); }],
          ['Массив из 3 указателей <code>Employee *</code>', function (P, K) { return K.code(P, /Employee\s*\*\s*\w+\s*\[\s*3\s*\]/); }],
          ['Сумма в цикле: <code>sum += …-&gt;salary()</code>', function (P, K) { return K.code(P, /for[\s\S]*(\+=|=\s*\w+\s*\+)[\s\S]*->\s*salary\s*\(/); }],
          ['Запусти: <b>Total: 1100</b>', function (P, K, ran, out) { return ran && K.out(out, ['1100']); }]
        ],
        hint: 'Метод с результатом: <code>double salary() { return 300; }</code>. Перед циклом <code>double sum = 0;</code>, в цикле <code>sum += team[i]-&gt;salary();</code>',
        sol: 'class Employee\n{\npublic:\n    virtual double salary() { return 0; }\n};\n\nclass Worker : public Employee\n{\npublic:\n    double salary() { return 300; }\n};\n\nclass Manager : public Employee\n{\npublic:\n    double salary() { return 500; }\n};\n\nint main(int argc, char* argv[])\n{\n    Worker w1, w2;\n    Manager m;\n    Employee *team[3] = { &w1, &m, &w2 };\n    double sum = 0;\n    for (int i = 0; i < 3; i++)\n        sum += team[i]->salary();\n    cout << "Total: " << sum << endl;\n    getch();\n    return 0;\n}',
        note: 'Так полиморфизм работает в настоящих программах: один цикл обрабатывает разные объекты, каждый считает по-своему.' }
    ]
  };
})();
