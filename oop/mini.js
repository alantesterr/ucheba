/* 🪟 Мини-окошки: маленькие интерактивные демо внутри теории и подробной лекции.
   OOP_MINI.mount(root, n, 'th' | 'lec') — вставляет окошки темы n после подходящих разделов. */
(function () {
  'use strict';
  var E = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var hl = function (s) { try { return window.BSim && BSim.hl ? BSim.hl(s) : E(s); } catch (e) { return E(s); } };
  var q = function (r, s) { return r.querySelector(s); }, qa = function (r, s) { return [].slice.call(r.querySelectorAll(s)); };
  var code = function (lines, on, cls) { on = on == null ? [] : [].concat(on); return lines.map(function (l, i) { return '<span class="l' + (on.indexOf(i) >= 0 ? ' on' : '') + (cls && cls[i] ? ' ' + cls[i] : '') + '" data-i="' + i + '">' + (hl(l) || ' ') + '</span>'; }).join(''); };
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var D = {};

  /* ===================== 7 ===================== */
  D.blueprint = { t: 'Класс и объекты: один чертёж — много машин', hint: 'Класс <b>Car</b> — только описание (чертёж), машин он не создаёт. Каждый объект — отдельная машина со <b>своими</b> значениями полей. Нажми <b>go()</b> у одной машины — скорость изменится только у неё.',
    run: function (b) {
      var objs = [], col = { red: '#d33', blue: '#36c', green: '#2a2', black: '#222' };
      b.innerHTML = '<div class="gr"><pre class="cd">' + code(['class Car            // класс = чертёж', '{', 'public:', '    string color;    // поле (атрибут)', '    int speed;       // поле', '    void go() { speed += 10; }   // метод', '};']) + '</pre><div><div class="row">Цвет: <select data-c><option>red<option>blue<option>green<option>black</select><button data-new>Создать объект</button><button data-clr>Очистить</button></div><pre class="cd" data-code style="margin-top:8px">// здесь появится код</pre></div></div><div class="box" data-objs></div>';
      var C = q(b, '[data-code]');
      var draw = function () {
        q(b, '[data-objs]').innerHTML = objs.length ? objs.map(function (o, i) { return '<div class="card"><b>объект c' + (i + 1) + '</b><span style="color:' + col[o.c] + ';font-size:18px">🚗</span> color = "' + o.c + '"<br>speed = <b style="display:inline;border:0">' + o.s + '</b><br><button data-go="' + i + '">c' + (i + 1) + '.go()</button></div>'; }).join('') : '<span class="mut2">Объектов пока нет: класс описан, но машин ещё не создали.</span>';
        qa(b, '[data-go]').forEach(function (x) { x.onclick = function () { var i = +x.dataset.go; objs[i].s += 10; C.innerHTML = code(['c' + (i + 1) + '.go();      // speed у c' + (i + 1) + ' стал ' + objs[i].s, '// у других машин speed не изменился'], 0); draw(); }; });
      };
      q(b, '[data-new]').onclick = function () { if (objs.length >= 5) { C.innerHTML = code(['// хватит, 5 машин достаточно :)']); return; } var c = q(b, '[data-c]').value, n = objs.length + 1; objs.push({ c: c, s: 0 }); C.innerHTML = code(['Car c' + n + ';                 // новый объект класса Car', 'c' + n + '.color = "' + c + '";', 'c' + n + '.speed = 0;'], [0, 1, 2]); draw(); };
      q(b, '[data-clr]').onclick = function () { objs = []; C.innerHTML = code(['// объекты удалены, класс остался']); draw(); };
      draw();
    } };

  D.pillars = { t: '4 принципа ООП — потрогай каждый', hint: 'Переключай вкладки. <b>Инкапсуляция</b> — данные спрятаны, менять только через метод с проверкой. <b>Наследование</b> — Dog получает всё от Animal. <b>Полиморфизм</b> — один вызов, разное поведение (нужен virtual). <b>Абстракция</b> — снаружи видно только главное.',
    run: function (b) {
      var T = [['enc', 'Инкапсуляция'], ['inh', 'Наследование'], ['pol', 'Полиморфизм'], ['abs', 'Абстракция']];
      b.innerHTML = '<div class="row">' + T.map(function (t) { return '<button data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div><div data-v style="display:grid;gap:8px"></div>';
      var V = q(b, '[data-v]'), P = {};
      P.enc = function () {
        var age = 18;
        V.innerHTML = '<div class="gr"><pre class="cd">' + code(['class Student', '{', 'private:', '    int age;            // 🔒 спрятано', 'public:', '    void setAge(int a)', '    {', '        if (a > 0 && a < 120) age = a;', '    }', '};']) + '</pre><div><div class="row">Значение: <input type="number" value="-5" style="width:70px" data-a></div><div class="row" style="margin-top:6px"><button data-d>s.age = значение;</button><button data-s>s.setAge(значение);</button></div><div class="box" data-o style="margin-top:8px"></div></div></div>';
        var inp = q(V, '[data-a]'), o = q(V, '[data-o]'), show = function (m) { o.innerHTML = '<b>объект s</b>: age = ' + age + ' 🔒<br>' + m; };
        show('<span class="mut2">Попробуй записать -5 двумя способами.</span>');
        q(V, '[data-d]').onclick = function () { show('<span class="err">[C++ Error] E2247 \'Student::age\' is not accessible</span><br>Поле private — снаружи к нему не подобраться.'); };
        q(V, '[data-s]').onclick = function () { var a = +inp.value; if (a > 0 && a < 120) { age = a; show('<span class="ok">✔ setAge(' + a + ') — проверка пройдена, age = ' + a + '</span>'); } else show('<span class="err">✘ setAge(' + a + ') — проверка не пройдена, age остался ' + age + '</span><br>Метод сам защищает данные.'); };
      };
      P.inh = function () {
        V.innerHTML = '<div class="gr"><pre class="cd">' + code(['class Animal', '{', 'public:', '    string name;', '    void eat() { cout << name << " ест"; }', '};', 'class Dog : public Animal   // наследник', '{', 'public:', '    void bark() { cout << "Гав!"; }', '};']) + '</pre><div><div class="box"><b>Что есть у объекта Dog d:</b><br><span class="mut2">name — от Animal</span><br><span class="mut2">eat() — от Animal</span><br><b style="display:inline;border:0">bark()</b> — своё</div><div class="row" style="margin-top:8px"><button data-x="d.eat();">d.eat();</button><button data-x="d.bark();">d.bark();</button><button data-x="a.bark();">Animal a; a.bark();</button></div><div class="log" data-l style="margin-top:8px"></div></div></div>';
        var L = q(V, '[data-l]');
        qa(V, '[data-x]').forEach(function (x) { x.onclick = function () { var c = x.dataset.x; L.textContent = c + '\n' + (c === 'd.eat();' ? 'Шарик ест   ← метод взят у базового класса Animal' : c === 'd.bark();' ? 'Гав!   ← собственный метод Dog' : 'E2316 \'bark\' is not a member of \'Animal\'\n← наследование идёт сверху вниз: у родителя нет методов детей'); }; });
      };
      P.pol = function () {
        V.innerHTML = '<div class="gr"><pre class="cd" data-c></pre><div><label class="row"><input type="checkbox" data-v checked> virtual у sound()</label><button data-r style="margin:6px 0">▶ Запустить цикл</button><div class="log" data-l></div></div></div>';
        var cb = q(V, '[data-v]'), L = q(V, '[data-l]');
        var draw = function () { q(V, '[data-c]').innerHTML = code(['class Animal { public: ' + (cb.checked ? 'virtual ' : '') + 'void sound() { cout << "..."; } };', 'class Dog : public Animal { public: void sound() { cout << "Гав"; } };', 'class Cat : public Animal { public: void sound() { cout << "Мяу"; } };', 'class Cow : public Animal { public: void sound() { cout << "Муу"; } };', '', 'Animal *zoo[3] = { new Dog, new Cat, new Cow };', 'for (int i = 0; i < 3; i++)', '    zoo[i]->sound();'], cb.checked ? [0] : []); };
        cb.onchange = function () { draw(); L.textContent = ''; }; draw();
        q(V, '[data-r]').onclick = async function () { L.textContent = ''; var r = cb.checked ? ['Гав', 'Мяу', 'Муу'] : ['...', '...', '...']; for (var i = 0; i < 3; i++) { await wait(350); L.textContent += 'zoo[' + i + ']->sound()  →  ' + r[i] + '\n'; } L.textContent += cb.checked ? '\n✔ virtual: вызывается метод НАСТОЯЩЕГО объекта (позднее связывание)' : '\n✘ без virtual: смотрит на тип указателя Animal* → всегда Animal::sound()'; };
      };
      P.abs = function () {
        V.innerHTML = '<div class="gr"><div><div class="box" style="text-align:center"><b>Приборная панель (то, что видит водитель)</b><br><button data-s style="font-size:14px;margin:8px">🔑 car.start()</button></div><label class="row" style="margin-top:6px"><input type="checkbox" data-in> Показать, что внутри (private)</label></div><div class="log" data-l>Нажми start()</div></div>';
        var L = q(V, '[data-l]');
        q(V, '[data-s]').onclick = async function () { var inn = q(V, '[data-in]').checked; L.textContent = 'car.start();\n'; if (inn) for (var s of ['  checkFuel()      — проверить бензин', '  pumpFuel()       — подать топливо', '  spark()          — искра в цилиндрах', '  rotateStarter()  — крутить стартер']) { await wait(300); L.textContent += s + '\n'; } await wait(300); L.textContent += '🚗 Двигатель работает!' + (inn ? '' : '\n\n(Внутри 4 скрытых шага — водителю их знать не нужно. Это и есть абстракция.)'); };
      };
      var show = function (k) { qa(b, '[data-t]').forEach(function (x) { x.classList.toggle('on', x.dataset.t === k); }); P[k](); };
      qa(b, '[data-t]').forEach(function (x) { x.onclick = function () { show(x.dataset.t); }; }); show('enc');
    } };

  /* ===================== 8 ===================== */
  D.access = { t: 'public / protected / private — кто что видит', hint: 'Выбери, <b>где написан код</b>, и посмотри, к чему он имеет доступ. private — только методы самого класса, protected — ещё и наследники, public — все. Щёлкни по строке таблицы, чтобы увидеть код и ответ компилятора.',
    run: function (b) {
      var M = [['name', 'public', 'string name'], ['group', 'protected', 'string group'], ['age', 'private', 'int age'], ['setAge()', 'public', 'void setAge(int)']];
      var W = [['main', 'в main()'], ['own', 'в методе Student'], ['der', 'в методе наследника Master']];
      var can = function (lev, w) { return lev === 'public' || w === 'own' || (lev === 'protected' && w === 'der'); };
      b.innerHTML = '<div class="gr"><pre class="cd">' + code(['class Student', '{', 'private:', '    int age;', 'protected:', '    string group;', 'public:', '    string name;', '    void setAge(int a);', '};', 'class Master : public Student { ... };']) + '</pre><div><div class="row">Код написан: ' + W.map(function (w) { return '<button data-w="' + w[0] + '">' + w[1] + '</button>'; }).join('') + '</div><div class="box" data-t style="margin-top:8px"></div><pre class="cd" data-o style="margin-top:8px">щёлкни строку таблицы</pre></div></div>';
      var w = 'main', draw = function () {
        qa(b, '[data-w]').forEach(function (x) { x.classList.toggle('on', x.dataset.w === w); });
        q(b, '[data-t]').innerHTML = '<table style="width:100%;border-collapse:collapse">' + M.map(function (m, i) { var ok = can(m[1], w); return '<tr data-m="' + i + '" style="cursor:pointer;border-bottom:1px solid #ddd"><td><code>' + m[0] + '</code></td><td class="mut2">' + m[1] + '</td><td class="' + (ok ? 'ok' : 'err') + '">' + (ok ? '✔ доступно' : '✘ нет доступа') + '</td></tr>'; }).join('') + '</table>';
        qa(b, '[data-m]').forEach(function (r) { r.onclick = function () { var m = M[+r.dataset.m], ok = can(m[1], w), pre = w === 'main' ? 's.' : '', c = m[0] === 'setAge()' ? pre + 'setAge(20);' : pre + m[0] + ' = ' + (m[0] === 'age' ? '20' : '"A"') + ';'; q(b, '[data-o]').innerHTML = code(['// ' + W.filter(function (x) { return x[0] === w; })[0][1], c, ok ? '// ✔ компилируется' : "// ✘ E2247 'Student::" + m[0].replace('()', '') + "' is not accessible"], 1, [null, ok ? '' : 'bad']); }; });
      };
      qa(b, '[data-w]').forEach(function (x) { x.onclick = function () { w = x.dataset.w; draw(); q(b, '[data-o]').textContent = 'щёлкни строку таблицы'; }; }); draw();
    } };

  D.static = { t: 'static: одно поле на всех', hint: 'У каждого объекта своё <b>name</b>, а <b>count</b> — одно общее на весь класс (static). Конструктор увеличивает count, деструктор уменьшает. Обратиться можно без объекта: <code>Student::count</code>.',
    run: function (b) {
      var names = ['Айдар', 'Дана', 'Ерлан', 'Мира', 'Тимур'], objs = [], count = 0;
      b.innerHTML = '<div class="gr"><pre class="cd">' + code(['class Student', '{', 'public:', '    string name;', '    static int count;          // одно на всех', '    Student(string n) { name = n; count++; }', '    ~Student() { count--; }', '};', 'int Student::count = 0;        // определение снаружи']) + '</pre><div><div class="row"><button data-n>new Student(…)</button><button data-d>delete последнего</button><button data-s>s1.count = 100</button></div><div class="box" style="margin-top:8px;text-align:center;background:#fff8d8"><b>Student::count = <span data-c>0</span></b><br><span class="mut2">общая ячейка памяти класса</span></div><div class="box" data-o style="margin-top:8px"></div><div class="log" data-l style="min-height:30px"></div></div></div>';
      var L = q(b, '[data-l]'), draw = function () { q(b, '[data-c]').textContent = count; q(b, '[data-o]').innerHTML = objs.length ? objs.map(function (o, i) { return '<div class="card"><b>s' + (i + 1) + '</b>name = "' + o + '"<br><span class="mut2">count → общий</span></div>'; }).join('') : '<span class="mut2">объектов нет, но Student::count уже существует</span>'; };
      q(b, '[data-n]').onclick = function () { if (objs.length >= 5) return; var n = names[objs.length]; objs.push(n); count++; L.textContent = 'Student *s' + objs.length + ' = new Student("' + n + '");  → конструктор: count++ → ' + count; draw(); };
      q(b, '[data-d]').onclick = function () { if (!objs.length) return; L.textContent = 'delete s' + objs.length + ';  → деструктор: count-- → ' + (count - 1); objs.pop(); count--; draw(); };
      q(b, '[data-s]').onclick = function () { if (!objs.length) { L.textContent = 'Сначала создай объект'; return; } count = 100; L.textContent = 's1.count = 100;  → изменилось у ВСЕХ: это одна и та же ячейка'; draw(); };
      draw();
    } };

  D.thisptr = { t: 'this — «я сам», объект, у которого вызвали метод', hint: 'Метод setAge один на весь класс. Откуда он знает, чей age менять? Ему тайно передаётся указатель <b>this</b> на объект слева от точки. <code>this-&gt;age</code> — поле, <code>age</code> — параметр.',
    run: function (b) {
      var o = { a: 18, b: 20 };
      b.innerHTML = '<div class="gr"><pre class="cd" data-c></pre><div><div class="row"><button data-x="a">a.setAge(25)</button><button data-x="b">b.setAge(30)</button></div><div class="box" data-o style="margin-top:8px"></div></div></div>';
      var C = q(b, '[data-c]'), src = ['void Student::setAge(int age)', '{', '    this->age = age;   // поле = параметр', '}'], draw = function (k) { q(b, '[data-o]').innerHTML = ['a', 'b'].map(function (n) { return '<div class="card" style="' + (k === n ? 'outline:3px solid #e0a000' : '') + '"><b>объект ' + n + (k === n ? '  ← this' : '') + '</b>age = ' + o[n] + '</div>'; }).join(''); };
      C.innerHTML = code(src); draw();
      qa(b, '[data-x]').forEach(function (x) { x.onclick = async function () { var k = x.dataset.x, v = k === 'a' ? 25 : 30; C.innerHTML = code(src.concat(['', '// вызов ' + k + '.setAge(' + v + '): this = &' + k]), [0, 4]); draw(k); await wait(500); C.innerHTML = code(src.concat(['', '// ' + k + '.age = ' + v]), [2, 4]); o[k] = v; draw(k); }; });
    } };

  /* ===================== 9 ===================== */
  D.ide = { t: 'Окно C++Builder 6 — щёлкай по частям', hint: 'Щёлкни часть окна — узнаешь, как она называется по-английски, зачем нужна и как её открыть. Кнопка «Тренировка» спрашивает, где что находится.',
    run: function (b) {
      var P = { menu: ['Main menu + Toolbar', 'Главное меню и панель инструментов', 'File → New → Application, File → Save All, Run → Run (F9), View → … — открыть пропавшие окна.'], pal: ['Component Palette', 'Палитра компонентов', 'Готовые компоненты VCL по вкладкам: Standard, Additional, Win32, System, Dialogs… Щёлкни значок, потом форму.'], oi: ['Object Inspector', 'Инспектор объектов', 'Вкладка Properties — свойства выделенного компонента, вкладка Events — события. Открыть: F11.'], form: ['Form Designer', 'Конструктор формы', 'Окно-заготовка с сеткой точек: тут мышью расставляют компоненты. F12 — переключиться в код.'], code: ['Code Editor', 'Редактор кода', 'Unit1.cpp и Unit1.h: тут пишут обработчики событий. F12 — назад к форме.'], msg: ['Messages', 'Окно сообщений', 'Ошибки и предупреждения компилятора. Двойной щелчок по ошибке — переход к строке.'], tb: ['Object TreeView / Project Manager', 'Дерево объектов и менеджер проекта', 'Какие компоненты на форме и какие файлы в проекте. Project Manager: View → Project Manager (Ctrl+Alt+F11).'] };
      b.innerHTML = '<div class="ide"><div data-p="menu" style="grid-column:1/4">File Edit Search View Project Run Component …</div><div data-p="tb">Tree / Project</div><div data-p="pal" style="grid-column:2/4">Standard | Additional | Win32 | System | Dialogs …</div><div data-p="oi" style="grid-row:3/5">Object<br>Inspector</div><div data-p="form">Form1<br>· · · · · ·</div><div data-p="code">Unit1.cpp<br>void __fastcall…</div><div data-p="msg" style="grid-column:2/4">[C++ Error] Unit1.cpp(12): …</div></div><div class="row"><button data-q>🎯 Тренировка</button><span data-qs class="mut2"></span></div><div class="box" data-o>Щёлкни любую часть окна.</div>';
      var target = null, O = q(b, '[data-o]');
      qa(b, '[data-p]').forEach(function (d) { d.onclick = function () { var k = d.dataset.p, p = P[k]; qa(b, '[data-p]').forEach(function (x) { x.classList.toggle('on', x === d); }); if (target) { O.innerHTML = k === target ? '<span class="ok">✔ Верно! Это ' + p[0] + '.</span> ' + p[2] : '<span class="err">✘ Это ' + p[0] + ' (' + p[1] + '). Ищи ещё.</span>'; if (k === target) { target = null; q(b, '[data-qs]').textContent = ''; } return; } O.innerHTML = '<b>' + p[0] + '</b> — ' + p[1] + '<br>' + p[2]; }; });
      q(b, '[data-q]').onclick = function () { var ks = Object.keys(P); target = ks[Math.floor(Math.random() * ks.length)]; q(b, '[data-qs]').innerHTML = 'Найди: <b>' + P[target][0] + '</b>'; O.textContent = 'Щёлкни нужную часть окна.'; };
    } };

  D.build = { t: 'F9: компиляция → компоновка → запуск, и три вида ошибок', hint: 'Выбери вариант кода и нажми F9. <b>Синтаксическую</b> и <b>семантическую</b> ошибку ловит компилятор (exe не появится). <b>Логическую</b> — никто: программа запускается, но ответ неправильный. Её ищут отладчиком.',
    run: function (b) {
      var S = { ok: ['int a = 5, b = 4;', 'int s = a * b;', 'Label1->Caption = IntToStr(s);'], syn: ['int a = 5, b = 4;', 'int s = a * b', 'Label1->Caption = IntToStr(s);'], sem: ['int a = 5, b = 4;', 'int s = a * c;', 'Label1->Caption = IntToStr(s);'], log: ['int a = 5, b = 4;', 'int s = a + b;      // хотели умножить', 'Label1->Caption = IntToStr(s);'] };
      var R = { ok: [null, 'Label1: 20 ✔'], syn: ['[C++ Error] Unit1.cpp(2): E2379 Statement missing ;', 'Синтаксическая ошибка — нарушено правило записи языка'], sem: ["[C++ Error] Unit1.cpp(2): E2451 Undefined symbol 'c'", 'Семантическая ошибка — запись правильная, но смысл недопустим (нет такой переменной)'], log: [null, 'Label1: 9 — а должно быть 20! Логическая ошибка: компилятор её не видит'] };
      b.innerHTML = '<div class="row">Код: <select data-s><option value="ok">без ошибок</option><option value="syn">забыли ;</option><option value="sem">опечатка в имени</option><option value="log">+ вместо *</option></select><button data-r>▶ F9 Run</button><button data-m>Ctrl+F9 Make</button></div><pre class="cd" data-c></pre><div class="pipe"><span data-k="0">Unit1.cpp</span>→<span data-k="1">Компилятор</span>→<span data-k="2">Unit1.obj</span>→<span data-k="3">Компоновщик (+ VCL .lib)</span>→<span data-k="4">Project1.exe</span>→<span data-k="5">Запуск</span></div><div class="log" data-l></div>';
      var sel = q(b, '[data-s]'), L = q(b, '[data-l]'), sp = qa(b, '.pipe span'), draw = function (bad) { q(b, '[data-c]').innerHTML = code(S[sel.value], null, bad ? [null, 'bad'] : null); };
      sel.onchange = function () { draw(); sp.forEach(function (x) { x.className = ''; }); L.textContent = ''; }; draw();
      var go = async function (run) {
        var k = sel.value; sp.forEach(function (x) { x.className = ''; }); L.textContent = ''; draw();
        for (var i = 0; i < (run ? 6 : 5); i++) {
          sp[i].className = 'on'; await wait(380);
          if (i === 1 && R[k][0]) { sp[i].className = 'bad'; draw(true); L.textContent = R[k][0] + '\n\n' + R[k][1] + '\nexe не создан, программа не запустится. Двойной щелчок по ошибке ведёт к строке 2.'; return; }
          sp[i].className = 'ok';
        }
        L.textContent = run ? 'Программа запущена → ' + R[k][1] : 'Make (Ctrl+F9): скомпилировано и скомпоновано, Project1.exe готов, но НЕ запущен.';
        if (run && k === 'log') sp[5].className = 'bad';
      };
      q(b, '[data-r]').onclick = function () { go(true); }; q(b, '[data-m]').onclick = function () { go(false); };
    } };

  D.debug = { t: 'Отладчик: точка останова, F8, Watch', hint: 'Щёлкни по строке — поставишь <b>точку останова</b> (F5, красная). <b>F9</b> — выполнять до точки останова. <b>F8</b> (Step Over) — одна строка. <b>F7</b> (Trace Into) — то же, но заходит внутрь вызываемых функций. Справа окно <b>Watch</b> (Ctrl+F5) показывает переменные. <b>Ctrl+F2</b> — сброс.',
    run: function (b) {
      var src = ['int sum = 0;', 'for (int i = 1; i <= 3; i++)', '{', '    sum = sum + i * i;', '}', 'Label1->Caption = IntToStr(sum);'];
      var seq = [[0, function (s) { s.sum = 0; }], [1, function (s) { s.i = 1; }], [3, function (s) { s.sum += s.i * s.i; }], [1, function (s) { s.i++; }], [3, function (s) { s.sum += s.i * s.i; }], [1, function (s) { s.i++; }], [3, function (s) { s.sum += s.i * s.i; }], [1, function (s) { s.i++; }], [5, function (s) { s.cap = String(s.sum); }]];
      var bp = { 3: 1 }, p = 0, st = {}, started = false;
      b.innerHTML = '<div class="gr"><pre class="cd" data-c style="cursor:pointer"></pre><div><div class="row"><button data-k="run">F9 Run</button><button data-k="step">F8 Step Over</button><button data-k="step">F7 Trace Into</button><button data-k="reset">Ctrl+F2 Reset</button></div><div class="box" data-w style="margin-top:8px"></div><div class="log" data-l style="min-height:30px"></div></div></div>';
      var L = q(b, '[data-l]');
      var draw = function () {
        var cur = started && p < seq.length ? seq[p][0] : -1;
        q(b, '[data-c]').innerHTML = src.map(function (l, i) { return '<span class="l' + (bp[i] ? ' bp' : '') + (i === cur ? ' on' : '') + '" data-i="' + i + '">' + (bp[i] ? '● ' : '   ') + (i === cur ? '➜ ' : '  ') + hl(l) + '</span>'; }).join('');
        q(b, '[data-w]').innerHTML = '<b>Watch List</b><br>sum = ' + (st.sum == null ? '?' : st.sum) + '<br>i = ' + (st.i == null ? '?' : st.i) + '<br>Label1->Caption = ' + (st.cap == null ? '"Label1"' : '"' + st.cap + '"');
        qa(b, '[data-c] .l').forEach(function (x) { x.onclick = function () { var i = +x.dataset.i; if (!/\S/.test(src[i]) || /^[{}]$/.test(src[i].trim())) return; bp[i] = !bp[i]; draw(); }; });
      };
      var exec = function () { seq[p][1](st); p++; };
      qa(b, '[data-k]').forEach(function (x) { x.onclick = function () {
        var k = x.dataset.k;
        if (k === 'reset') { p = 0; st = {}; started = false; L.textContent = 'Program Reset — всё сначала.'; return draw(); }
        if (p >= seq.length) { L.textContent = 'Программа уже закончилась. Нажми Ctrl+F2.'; return; }
        if (k === 'step') { if (!started) started = true; else exec(); L.textContent = p < seq.length ? 'Жёлтая строка — та, что выполнится СЛЕДУЮЩЕЙ.' : 'Программа завершилась: Label1 = ' + st.cap; return draw(); }
        var first = true; if (!started) { started = true; first = false; }
        while (p < seq.length) { if (bp[seq[p][0]] && !first) break; exec(); first = false; }
        L.textContent = p < seq.length ? 'Остановились на точке останова (строка ' + (seq[p][0] + 1) + '). Смотри Watch.' : 'Программа завершилась: Label1 = ' + st.cap;
        draw();
      }; });
      draw();
    } };

  /* ===================== 10 ===================== */
  D.designer = { t: 'Дизайнер форм: форма ↔ Object Inspector ↔ код', hint: 'Перетаскивай компоненты мышью или меняй числа в Object Inspector. <b>Left/Top</b> — отступ от левого/верхнего края формы, <b>Width/Height</b> — размер. Справа видно, что Builder сам пишет в <b>Unit1.h</b> (объявления) и в <b>Unit1.dfm</b> (вид формы).',
    run: function (b) {
      var C = [{ n: 'Button1', t: 'TButton', l: 16, tp: 16, w: 75, h: 25, c: 'Button1' }], sel = 0, cnt = { TButton: 1, TLabel: 0, TEdit: 0 };
      b.innerHTML = '<div class="row"><button data-a="TButton">+ Button</button><button data-a="TLabel">+ Label</button><button data-a="TEdit">+ Edit</button><span class="mut2">← палитра Standard</span></div><div class="gr"><div><div class="frm"><div class="ft">Form1</div><div class="fc" data-f></div></div><div class="oi" data-oi style="margin-top:8px"></div></div><div><pre class="cd" data-h></pre><pre class="cd" data-d style="margin-top:8px"></pre></div></div>';
      var F = q(b, '[data-f]'), key = C[0].n, hlp = null;
      var draw = function () {
        F.innerHTML = C.map(function (c, i) { var st = 'position:absolute;left:' + c.l + 'px;top:' + c.tp + 'px;width:' + c.w + 'px;height:' + c.h + 'px;cursor:move;font:11px Tahoma;box-sizing:border-box;' + (c.t === 'TButton' ? 'background:#d4d0c8;border:2px outset #fff;display:grid;place-items:center' : c.t === 'TEdit' ? 'background:#fff;border:2px inset #fff;padding:2px' : 'padding:1px') + (i === sel ? ';outline:1px dashed #000' : ''); return '<div data-i="' + i + '" style="' + st + '">' + E(c.c) + '</div>'; }).join('');
        var c = C[sel], rows = [['Name', c.n, 1], [c.t === 'TEdit' ? 'Text' : 'Caption', c.c], ['Left', c.l], ['Top', c.tp], ['Width', c.w], ['Height', c.h]];
        q(b, '[data-oi]').innerHTML = '<div style="background:#d4d0c8"><span><b>' + c.n + '</b></span><span>' + c.t + '</span></div>' + rows.map(function (r) { return '<div class="' + (hlp === r[0] ? 'hl' : '') + '"><span>' + r[0] + '</span><span>' + (r[2] ? E(r[1]) : '<input data-p="' + r[0] + '" value="' + E(r[1]) + '" style="width:95%;border:0;padding:1px">') + '</span></div>'; }).join('');
        q(b, '[data-h]').innerHTML = code(['// Unit1.h — пишет сам Builder', 'class TForm1 : public TForm', '{', '__published:'].concat(C.map(function (x) { return '    ' + x.t + ' *' + x.n + ';'; }), ['public:', '    __fastcall TForm1(TComponent* Owner);', '};']), 4 + C.indexOf(c));
        q(b, '[data-d]').innerHTML = code(['// Unit1.dfm (вид формы)', 'object ' + c.n + ': ' + c.t, '  Left = ' + c.l, '  Top = ' + c.tp, '  Width = ' + c.w, '  Height = ' + c.h, '  ' + (c.t === 'TEdit' ? 'Text' : 'Caption') + " = '" + c.c + "'", 'end'], hlp ? { Left: 2, Top: 3, Width: 4, Height: 5, Caption: 6, Text: 6 }[hlp] : null);
        qa(b, '[data-p]').forEach(function (inp) { inp.onchange = function () { var k = inp.dataset.p, v = inp.value; if (k === 'Caption' || k === 'Text') c.c = v; else { v = Math.max(0, Math.min(400, parseInt(v, 10) || 0)); c[{ Left: 'l', Top: 'tp', Width: 'w', Height: 'h' }[k]] = k === 'Height' && c.t === 'TEdit' ? 21 : v; } hlp = k; draw(); }; });
        qa(F, '[data-i]').forEach(function (el) { el.onmousedown = function (e) { e.preventDefault(); sel = +el.dataset.i; var c = C[sel], sx = e.clientX, sy = e.clientY, l0 = c.l, t0 = c.tp; hlp = null; draw(); var mv = function (ev) { c.l = Math.max(0, Math.round((l0 + ev.clientX - sx) / 8) * 8); c.tp = Math.max(0, Math.round((t0 + ev.clientY - sy) / 8) * 8); hlp = 'Left'; draw(); }, up = function () { removeEventListener('mousemove', mv); removeEventListener('mouseup', up); }; addEventListener('mousemove', mv); addEventListener('mouseup', up); }; });
      };
      qa(b, '[data-a]').forEach(function (x) { x.onclick = function () { var t = x.dataset.a; if (C.length >= 6) return; cnt[t]++; var n = t.slice(1) + cnt[t]; C.push({ n: n, t: t, l: 16 + (C.length % 3) * 80, tp: 56 + Math.floor(C.length / 3) * 32, w: t === 'TLabel' ? 40 : t === 'TEdit' ? 121 : 75, h: t === 'TLabel' ? 13 : t === 'TEdit' ? 21 : 25, c: n }); sel = C.length - 1; hlp = null; draw(); }; });
      draw();
    } };

  D.formsmodal = { t: 'Две формы: Show, ShowModal, Visible, Hide, Close', hint: '<b>Show()</b> — немодально: можно работать в обеих формах. <b>ShowModal()</b> — модально: Form1 «замерзает», пока Form2 не закроют; ShowModal возвращает ModalResult. <b>Visible = true</b> — то же, что Show(). <b>Hide()</b> прячет, <b>Close()</b> закрывает.',
    run: function (b) {
      var v2 = false, modal = false;
      b.innerHTML = '<div class="gr"><div class="frm" data-f1 style="min-height:120px"><div class="ft">Form1 (главная)</div><div style="padding:10px;display:flex;gap:6px;flex-wrap:wrap"><button data-x="show">Form2-&gt;Show()</button><button data-x="modal">Form2-&gt;ShowModal()</button><button data-x="vis">Form2-&gt;Visible = true</button><button data-x="ping">Нажми меня</button></div></div><div class="frm" data-f2 style="min-height:120px"><div class="ft">Form2</div><div style="padding:10px;display:flex;gap:6px;flex-wrap:wrap"><button data-y="hide">Hide()</button><button data-y="close">Close()</button><button data-y="ok">OK (ModalResult = mrOk)</button></div></div></div><div class="log" data-l></div>';
      var f1 = q(b, '[data-f1]'), f2 = q(b, '[data-f2]'), L = q(b, '[data-l]'), log = function (s) { L.textContent = s + '\n' + L.textContent.split('\n').slice(0, 6).join('\n'); };
      var draw = function () { f2.style.visibility = v2 ? 'visible' : 'hidden'; f1.style.opacity = modal ? '.55' : '1'; };
      qa(b, '[data-x]').forEach(function (x) { x.onclick = function () {
        if (modal) { f1.animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], 200); return log('🔔 дзынь! Form1 не реагирует — открыта МОДАЛЬНАЯ Form2. Сначала закрой её.'); }
        var k = x.dataset.x;
        if (k === 'ping') return log('Form1 работает ✔');
        if (k === 'modal') { v2 = true; modal = true; log('Form2->ShowModal();   // код ниже этой строки ждёт закрытия Form2'); }
        else { v2 = true; log(k === 'show' ? 'Form2->Show();   // немодально, код идёт дальше сразу' : 'Form2->Visible = true;   // то же, что Show()'); }
        draw();
      }; });
      qa(b, '[data-y]').forEach(function (x) { x.onclick = function () { var k = x.dataset.y, wasM = modal; v2 = false; modal = false; draw(); if (k === 'hide') log('Hide();  — Form2 спрятана (Visible = false), объект жив' + (wasM ? '; ShowModal вернула mrCancel' : '')); else if (k === 'close') log('Close();  — Form2 закрыта' + (wasM ? '; ShowModal вернула mrCancel' : '')); else log('ModalResult = mrOk;  — форма закрылась сама' + (wasM ? '; ShowModal вернула mrOk → if (Form2->ShowModal() == mrOk) …' : '')); }; });
      draw();
    } };

  /* ===================== 11 ===================== */
  D.propmeth = { t: 'Свойство или метод? Меняй и смотри', hint: '<b>Свойство</b> — «какой он»: присваивается через <code>=</code> без скобок (Caption, Color, Enabled, Visible). <b>Метод</b> — «что он делает»: вызывается со скобками (Clear(), Hide(), SetFocus()). Каждое действие внизу превращается в строку кода.',
    run: function (b) {
      var COL = { clBtnFace: '#d4d0c8', clYellow: '#ffff00', clAqua: '#00ffff', clLime: '#00ff00', clRed: '#ff0000', clWhite: '#ffffff' };
      b.innerHTML = '<div class="gr"><div class="frm"><div class="ft" data-cap>Form1</div><div style="padding:12px;display:grid;gap:8px;min-height:110px" data-fb><span data-lb style="padding:2px 4px;font:12px Tahoma">Привет!</span><input data-ed value="текст" style="width:140px"><button data-bt style="width:90px">Button1</button></div></div><div><b>Свойства (=)</b><div class="row" style="margin:4px 0">Label1-&gt;Caption <input data-p1 value="Привет!" style="width:90px"></div><div class="row" style="margin:4px 0">Label1-&gt;Color <select data-p2>' + Object.keys(COL).map(function (k) { return '<option>' + k; }).join('') + '</select></div><div class="row" style="margin:4px 0"><label><input type="checkbox" data-p3 checked> Button1-&gt;Enabled</label><label><input type="checkbox" data-p4 checked> Edit1-&gt;Visible</label></div><div class="row" style="margin:4px 0">Form1-&gt;Caption <input data-p5 value="Form1" style="width:90px"></div><b>Методы ()</b><div class="row" style="margin-top:4px"><button data-m="clear">Edit1-&gt;Clear()</button><button data-m="focus">Edit1-&gt;SetFocus()</button><button data-m="hide">Label1-&gt;Hide()</button><button data-m="show">Label1-&gt;Show()</button></div></div></div><pre class="cd" data-c>// действуй слева — здесь появится код</pre>';
      var lb = q(b, '[data-lb]'), ed = q(b, '[data-ed]'), bt = q(b, '[data-bt]'), C = q(b, '[data-c]'), out = function (s, kind) { C.innerHTML = code([s, '// ' + kind], 0); };
      q(b, '[data-p1]').oninput = function (e) { lb.textContent = e.target.value; out('Label1->Caption = "' + e.target.value + '";', 'свойство: присваиваем через =, без скобок'); };
      q(b, '[data-p2]').onchange = function (e) { lb.style.background = COL[e.target.value]; out('Label1->Color = ' + e.target.value + ';', 'свойство Color (тип TColor). Важно: Transparent = false'); };
      q(b, '[data-p3]').onchange = function (e) { bt.disabled = !e.target.checked; out('Button1->Enabled = ' + e.target.checked + ';', e.target.checked ? 'кнопка снова нажимается' : 'кнопка серая и не нажимается, но видна'); };
      q(b, '[data-p4]').onchange = function (e) { ed.style.visibility = e.target.checked ? 'visible' : 'hidden'; out('Edit1->Visible = ' + e.target.checked + ';', e.target.checked ? 'видно' : 'Edit1 не видно (место на форме осталось)'); };
      q(b, '[data-p5]').oninput = function (e) { q(b, '[data-cap]').textContent = e.target.value; out('Form1->Caption = "' + e.target.value + '";', 'заголовок окна — тоже свойство (внутри формы можно просто Caption = …)'); };
      qa(b, '[data-m]').forEach(function (x) { x.onclick = function () { var k = x.dataset.m; if (k === 'clear') { ed.value = ''; out('Edit1->Clear();', 'метод: действие, вызывается со скобками (то же, что Edit1->Text = "")'); } if (k === 'focus') { ed.focus(); out('Edit1->SetFocus();', 'метод: курсор ввода перешёл в Edit1'); } if (k === 'hide') { lb.style.visibility = 'hidden'; out('Label1->Hide();', 'метод Hide() = свойство Visible = false'); } if (k === 'show') { lb.style.visibility = 'visible'; out('Label1->Show();', 'метод Show() = свойство Visible = true'); } }; });
      bt.onclick = function () { out('// OnClick у Button1 — это СОБЫТИЕ (третья главная вещь)', 'событие = «что случилось», на него пишут обработчик'); };
    } };

  D.events = { t: 'События: какие срабатывают и что приходит в обработчик', hint: 'Води мышью по панели, щёлкай, печатай в поле. Каждое событие показано так, как его видит обработчик: <b>Sender</b> — кто вызвал, <b>X, Y</b> — координаты от левого верхнего угла <b>самого компонента</b>, <b>Shift</b> — зажатые клавиши и кнопки мыши, <b>Key</b> — нажатая клавиша.',
    run: function (b) {
      b.innerHTML = '<div class="gr"><div class="frm"><div class="ft">Form1</div><div style="padding:10px;display:grid;gap:8px"><div data-pn style="height:70px;background:#d4d0c8;border:2px outset #fff;display:grid;place-items:center;font:12px Tahoma;user-select:none">Panel1 — води мышью, щёлкай</div><div class="row"><input data-ed placeholder="Edit1 — печатай" style="width:130px"><button data-bt>Button1</button></div></div></div><div><label class="row"><input type="checkbox" data-mm checked> показывать OnMouseMove</label><div class="log" data-l style="min-height:150px"></div></div></div>';
      var L = q(b, '[data-l]'), pn = q(b, '[data-pn]'), ed = q(b, '[data-ed]'), bt = q(b, '[data-bt]'), last = '';
      var log = function (s) { if (s === last) return; last = s; var a = L.textContent.split('\n').filter(Boolean); a.unshift(s); L.textContent = a.slice(0, 12).join('\n'); };
      var sh = function (e) { var r = []; if (e.shiftKey) r.push('ssShift'); if (e.ctrlKey) r.push('ssCtrl'); if (e.altKey) r.push('ssAlt'); if (e.buttons & 1) r.push('ssLeft'); if (e.buttons & 2) r.push('ssRight'); return '[' + r.join(',') + ']'; };
      var xy = function (e) { var r = pn.getBoundingClientRect(); return 'X=' + Math.round(e.clientX - r.left) + ', Y=' + Math.round(e.clientY - r.top); };
      pn.onmousemove = function (e) { if (q(b, '[data-mm]').checked) log('Panel1MouseMove(Sender=Panel1, Shift=' + sh(e) + ', ' + xy(e) + ')'); };
      pn.onmousedown = function (e) { log('Panel1MouseDown(Button=' + (e.button === 2 ? 'mbRight' : 'mbLeft') + ', Shift=' + sh(e) + ', ' + xy(e) + ')'); };
      pn.onmouseup = function (e) { log('Panel1MouseUp(Button=' + (e.button === 2 ? 'mbRight' : 'mbLeft') + ', ' + xy(e) + ')'); };
      pn.onclick = function () { log('Panel1Click(Sender=Panel1)   ← OnClick = нажал + отпустил'); };
      pn.ondblclick = function () { log('Panel1DblClick(Sender=Panel1)'); };
      pn.oncontextmenu = function (e) { e.preventDefault(); };
      ed.onkeypress = function (e) { log("Edit1KeyPress(Sender=Edit1, Key='" + e.key + "')   ← Key = 0 отменит символ"); };
      ed.oninput = function () { log('Edit1Change(Sender=Edit1)   ← Text = "' + ed.value + '"'); };
      ed.onfocus = function () { log('Edit1Enter(Sender=Edit1)   ← получил фокус'); };
      ed.onblur = function () { log('Edit1Exit(Sender=Edit1)    ← потерял фокус'); };
      bt.onclick = function () { log('Button1Click(Sender=Button1)'); };
    } };

  D.lifecycle = { t: 'Жизнь формы: порядок событий', hint: 'Запусти программу и посмотри порядок: <b>OnCreate → OnShow → OnActivate → OnPaint</b>. При закрытии: <b>OnCloseQuery</b> (CanClose) → <b>OnClose</b> (Action) → <b>OnDestroy</b>. Action = <b>caNone</b> отменяет закрытие, <b>caHide</b> прячет, <b>caMinimize</b> сворачивает, <b>caFree</b> уничтожает.',
    run: function (b) {
      var state = 'off';
      b.innerHTML = '<div class="row"><button data-k="run">▶ Запустить</button><button data-k="res">Изменить размер</button><button data-k="other">Переключиться в другое окно и обратно</button></div><div class="row">OnCloseQuery: <label><input type="checkbox" data-cq checked> CanClose = true</label> OnClose: Action = <select data-a><option>caHide</option><option>caFree</option><option>caMinimize</option><option>caNone</option></select><button data-k="close">× Закрыть</button></div><div class="gr"><div class="frm" data-f style="min-height:90px"><div class="ft">Form1</div><div style="padding:10px" data-st></div></div><div class="log" data-l></div></div>';
      var L = q(b, '[data-l]'), st = q(b, '[data-st]'), F = q(b, '[data-f]');
      var show = function () { F.style.opacity = state === 'on' ? 1 : state === 'min' ? .5 : .15; st.textContent = { off: 'программа не запущена', on: 'работает', min: 'свёрнута (caMinimize)', hid: 'спрятана (caHide) — главная форма: программа завершится', free: 'уничтожена (caFree)' }[state]; };
      var seq = async function (a) { L.textContent = ''; for (var s of a) { L.textContent += s + '\n'; await wait(330); } };
      qa(b, '[data-k]').forEach(function (x) { x.onclick = async function () {
        var k = x.dataset.k;
        if (k === 'run') { state = 'on'; show(); await seq(['TForm1::TForm1()   // конструктор', 'FormCreate    — OnCreate (один раз)', 'FormShow      — OnShow (форма стала видна)', 'FormActivate  — OnActivate (получила фокус)', 'FormPaint     — OnPaint (рисуется)']); return; }
        if (state !== 'on' && state !== 'min') { L.textContent = 'Сначала ▶ Запустить'; return; }
        if (k === 'res') return seq(['FormResize — OnResize', 'FormPaint  — OnPaint (перерисовка)']);
        if (k === 'other') return seq(['FormDeactivate — OnDeactivate (ушли в другое окно)', '…', 'FormActivate — OnActivate (вернулись)', 'FormPaint — OnPaint']);
        var a = q(b, '[data-a]').value, cq = q(b, '[data-cq]').checked, out = ['FormCloseQuery(CanClose = ' + cq + ')'];
        if (!cq) { out.push('→ закрытие отменено (CanClose = false), OnClose даже не вызывался'); return seq(out); }
        out.push('FormClose(Action = ' + a + ')');
        if (a === 'caNone') out.push('→ закрытие отменено, форма работает');
        else if (a === 'caMinimize') { out.push('→ форма свёрнута'); state = 'min'; }
        else { out.push(a === 'caHide' ? '→ форма спрятана; это главная форма → Application завершается' : '→ форма уничтожается'); out.push('FormDestroy — OnDestroy'); out.push('TForm1::~TForm1()   // деструктор'); state = a === 'caHide' ? 'hid' : 'free'; }
        await seq(out); show();
      }; });
      show();
    } };

  /* ===================== 12 ===================== */
  D.inhaccess = { t: 'Виды наследования: public / protected / private', hint: 'Выбери вид наследования. Таблица показывает, какими члены <b>A</b> становятся в <b>B</b>. private базового класса в наследнике недоступен <b>всегда</b>. Чаще всего используют <code>: public</code>.',
    run: function (b) {
      b.innerHTML = '<div class="row">class B : <select data-m><option>public</option><option>protected</option><option>private</option></select> A</div><div class="gr"><pre class="cd">' + code(['class A', '{', 'public:    int x;', 'protected: int y;', 'private:   int z;', '};']) + '</pre><div class="box" data-t></div></div>';
      var draw = function () { var m = q(b, '[data-m]').value, rk = { public: 0, protected: 1, private: 2 }, nm = ['public', 'protected', 'private'];
        var row = function (n, lev) { if (lev === 'private') return '<tr><td><code>' + n + '</code> (' + lev + ')</td><td class="err">недоступен</td><td class="err">✘</td><td class="err">✘</td></tr>'; var r = nm[Math.max(rk[lev], rk[m])]; return '<tr><td><code>' + n + '</code> (' + lev + ')</td><td><b>' + r + '</b></td><td class="ok">✔</td><td class="' + (r === 'public' ? 'ok">✔' : 'err">✘') + '</td></tr>'; };
        q(b, '[data-t]').innerHTML = '<table style="width:100%;border-collapse:collapse;font-size:12px"><tr><th align=left>в A</th><th align=left>в B стал</th><th>из методов B</th><th>из main: b.' + '…</th></tr>' + row('x', 'public') + row('y', 'protected') + row('z', 'private') + '</table>'; };
      q(b, '[data-m]').onchange = draw; draw();
    } };

  D.virtual = { t: 'virtual: какой area() вызовется?', hint: 'Без <b>virtual</b> вызов через <code>Shape*</code> всегда идёт в Shape::area() (раннее связывание — по типу указателя). С virtual — в метод <b>настоящего</b> объекта (позднее связывание). <b>= 0</b> делает метод чисто виртуальным, а класс — <b>абстрактным</b>: его объект создать нельзя.',
    run: function (b) {
      b.innerHTML = '<div class="row"><label><input type="checkbox" data-v> virtual</label><label><input type="checkbox" data-p> = 0 (чисто виртуальный)</label><button data-r>▶ Запустить</button></div><div class="gr"><pre class="cd" data-c></pre><div class="log" data-l></div></div>';
      var V = q(b, '[data-v]'), P = q(b, '[data-p]'), L = q(b, '[data-l]');
      var draw = function () { if (P.checked) V.checked = true; q(b, '[data-c]').innerHTML = code(['class Shape { public:', '    ' + (V.checked ? 'virtual ' : '') + 'double area() ' + (P.checked ? '= 0;' : '{ return 0; }'), '};', 'class Circle : public Shape { … area() { return 3.14 * r * r; } };', 'class Square : public Shape { … area() { return a * a; } };', '', 'Shape *s[3];', 's[0] = new Circle(1);', 's[1] = new Square(2);', 's[2] = new Shape();', 'for (int i = 0; i < 3; i++)', '    cout << s[i]->area() << endl;'], [1], P.checked ? { 9: 'bad' } : null); L.textContent = ''; };
      V.onchange = function () { if (!V.checked) P.checked = false; draw(); }; P.onchange = draw; draw();
      q(b, '[data-r]').onclick = async function () { L.textContent = ''; if (P.checked) { L.textContent = "[C++ Error] E2352 Cannot create instance of abstract class 'Shape'\n\nКласс с чисто виртуальным методом — абстрактный.\nУбери строку s[2] = new Shape(); — объекты делают только у наследников."; return; } var r = V.checked ? [['Circle', '3.14'], ['Square', '4'], ['Shape', '0']] : [['Shape', '0'], ['Shape', '0'], ['Shape', '0']]; for (var i = 0; i < 3; i++) { await wait(330); L.textContent += 's[' + i + ']->area() → ' + r[i][0] + '::area() = ' + r[i][1] + '\n'; } L.textContent += V.checked ? '\n✔ Полиморфизм: у каждого объекта свой area()' : '\n✘ Все три — Shape::area(), потому что указатель типа Shape*.\nПоставь галочку virtual.'; };
    } };

  D.vcltree = { t: 'Иерархия VCL — щёлкни класс', hint: 'Щёлкни класс — увидишь цепочку предков до <b>TObject</b> и что добавляет каждый уровень. Всё, что есть у предка, есть и у потомка. Кнопка «Вопрос» тренирует то, что спрашивают на тестах.',
    run: function (b) {
      var T = ['TObject', 'корень всех классов VCL: ClassName(), ClassParent(), InheritsFrom(), Free()', [
        ['TPersistent', 'Assign() — копирование; умеет сохранять свойства в .dfm', [
          ['TComponent', 'Name, Tag, Owner, Components[] — можно положить из палитры. Невизуальные компоненты наследуют прямо отсюда', [
            ['TTimer', 'невизуальный: Interval, Enabled, OnTimer', []], ['TOpenDialog', 'невизуальный: Execute(), FileName, Filter', []],
            ['TControl', 'всё видимое: Left, Top, Width, Height, Visible, Enabled, Color, Font, Parent, Cursor, Hint, OnClick, OnMouseMove', [
              ['TGraphicControl', 'рисуется на родителе, своего окна Windows НЕТ: не получает фокус, нет TabOrder, нет OnKeyPress', [['TLabel', 'Caption, AutoSize, Transparent, Alignment', []], ['TImage', 'Picture, Stretch, Proportional', []], ['TShape', 'Shape, Brush, Pen', []]]],
              ['TWinControl', 'своё окно Windows (Handle): фокус SetFocus(), TabOrder, OnKeyPress, OnEnter/OnExit; может содержать другие компоненты', [
                ['TCustomEdit', 'Text, MaxLength, ReadOnly, SelStart, SelLength, CopyToClipboard()', [['TEdit', 'PasswordChar', []], ['TMemo', 'Lines, ScrollBars, WordWrap', []]]],
                ['TButtonControl', 'общий предок кнопок', [['TButton', 'Caption, Default, Cancel, ModalResult', []], ['TCheckBox', 'Checked, State', []], ['TRadioButton', 'Checked', []]]],
                ['TCustomPanel', 'контейнер', [['TPanel', 'Caption, BevelOuter, Align', []]]],
                ['TScrollingWinControl', 'прокрутка', [['TCustomForm', 'окна', [['TForm', 'Caption, Position, BorderStyle, Show(), ShowModal(), Close()', []]]]]]]]]]]]]]]];
      var par = {}, info = {}, walk = function (n, p, d) { par[n[0]] = p; info[n[0]] = n[1]; return '<div style="padding-left:' + d * 16 + 'px">' + (d ? '└ ' : '') + '<span data-c="' + n[0] + '">' + n[0] + '</span></div>' + n[2].map(function (c) { return walk(c, n[0], d + 1); }).join(''); };
      b.innerHTML = '<div class="gr"><div class="box tree" style="font:12px Consolas,monospace;max-height:330px;overflow:auto">' + walk(T, null, 0) + '</div><div><div class="row"><button data-q>🎯 Вопрос</button><span data-qs class="mut2"></span></div><div class="box" data-o style="margin-top:8px">Щёлкни класс слева.</div></div></div>';
      var chain = function (c) { var a = []; while (c) { a.unshift(c); c = par[c]; } return a; }, O = q(b, '[data-o]'), Q = null;
      var QS = [['Ближайший общий предок TEdit и TButton?', function () { return 'TWinControl'; }], ['Какой класс-предок даёт компоненту Left, Top, Width, Height?', function () { return 'TControl'; }], ['От какого класса наследуют невизуальные компоненты (TTimer)?', function () { return 'TComponent'; }], ['Почему TLabel не может получить фокус? Щёлкни его предка, у которого нет окна.', function () { return 'TGraphicControl'; }], ['Корень иерархии VCL?', function () { return 'TObject'; }], ['Ближайший общий предок TLabel и TEdit?', function () { return 'TControl'; }], ['Где появляется свойство Name?', function () { return 'TComponent'; }]];
      qa(b, '[data-c]').forEach(function (s) { s.onclick = function () { var c = s.dataset.c; qa(b, '[data-c]').forEach(function (x) { x.classList.toggle('on', chain(c).indexOf(x.dataset.c) >= 0); });
        if (Q) { var ok = c === Q[1](); O.innerHTML = (ok ? '<span class="ok">✔ Верно: ' + c + '</span>' : '<span class="err">✘ ' + c + ' — нет. Правильно: ' + Q[1]() + '</span>') + '<br>' + E(info[Q[1]()]); Q = null; q(b, '[data-qs]').textContent = ''; return; }
        O.innerHTML = '<b>' + chain(c).join(' → ') + '</b><br><br>' + chain(c).slice().reverse().map(function (x, i) { return (i ? '<span class="mut2">от ' + x + ':</span> ' : '<b>' + x + ':</b> ') + E(info[x]); }).join('<br>'); }; });
      q(b, '[data-q]').onclick = function () { Q = QS[Math.floor(Math.random() * QS.length)]; q(b, '[data-qs]').innerHTML = '<b>' + Q[0] + '</b> — щёлкни класс'; O.textContent = '…'; };
    } };

  /* ===================== 13 ===================== */
  D.ctors = { t: 'Какой конструктор вызовется?', hint: 'Нажимай строки кода справа. Подсветится конструктор, который сработает. <b>Point a;</b> — по умолчанию, <b>Point b(3,4);</b> — с параметрами, <b>Point c = b;</b> и передача по значению — <b>копирования</b>. <code>delete</code> и выход из функции вызывают деструктор.',
    run: function (b) {
      var src = ['class Point', '{', '    int x, y;', 'public:', '    Point() { x = 0; y = 0; }                  // по умолчанию', '    Point(int a, int b) { x = a; y = b; }     // с параметрами', '    Point(const Point &p) { x = p.x; y = p.y; } // копирования', '    ~Point() { }                               // деструктор', '};', 'void show(Point p) { … }    // параметр по значению'];
      var A = [['Point a;', [4], 'Point() — конструктор по умолчанию: a = (0, 0)'], ['Point b(3, 4);', [5], 'Point(int, int) — с параметрами: b = (3, 4)'], ['Point c = b;', [6], 'Point(const Point&) — копирования: c = копия b = (3, 4)'], ['Point d(b);', [6], 'тоже конструктор копирования'], ['show(b);', [6, 7], 'копия b передаётся в функцию → конструктор копирования; при выходе из show копия уничтожается → ~Point()'], ['Point *p = new Point(1, 2);', [5], 'new → Point(int, int), объект в динамической памяти'], ['delete p;', [7], '~Point() — деструктор'], ['Point e = Point(5, 6);', [5], 'Point(int, int) — временный объект сразу становится e'], ['a = b;', [], 'НЕ конструктор! Объект a уже существует — это присваивание (operator=)']];
      b.innerHTML = '<div class="gr"><pre class="cd" data-c></pre><div><div style="display:grid;gap:4px">' + A.map(function (a, i) { return '<button data-i="' + i + '" style="text-align:left;font-family:Consolas,monospace">' + E(a[0]) + '</button>'; }).join('') + '</div><div class="box" data-o style="margin-top:8px">Нажми строку.</div></div></div>';
      q(b, '[data-c]').innerHTML = code(src);
      qa(b, '[data-i]').forEach(function (x) { x.onclick = function () { var a = A[+x.dataset.i]; q(b, '[data-c]').innerHTML = code(src, a[1]); q(b, '[data-o]').innerHTML = '<code>' + E(a[0]) + '</code><br>' + a[2]; }; });
    } };

  D.lifetime = { t: 'Жизнь объектов: стек, куча, порядок деструкторов', hint: 'Нажимай «Шаг». Локальные объекты живут в <b>стеке</b> и умирают у закрывающей <b>}</b> — в <b>обратном</b> порядке. Объект из <b>new</b> живёт в <b>куче</b>, пока не сделают <b>delete</b>. Забыл delete — утечка памяти. Внизу — порядок при наследовании.',
    run: function (b) {
      var src = ['int main()', '{', '    A a("a");', '    A *p = new A("p");', '    {', '        A b("b");', '        A c("c");', '    }                    // конец блока', '    delete p;', '    return 0;', '}'];
      b.innerHTML = '<div class="row"><button data-s>Шаг ▶</button><button data-z>Заново</button><label><input type="checkbox" data-f> забыть delete p</label></div><div class="gr"><pre class="cd" data-c></pre><div><div class="gr"><div class="box"><b>Стек</b><div data-st></div></div><div class="box"><b>Куча (new)</b><div data-hp></div></div></div><div class="log" data-l style="margin-top:8px;min-height:40px"></div></div></div><div class="row" style="margin-top:6px"><b>Наследование:</b> <code>class B : public A</code> <button data-ih>B *x = new B;  delete x;</button><span data-io class="mut2"></span></div>';
      var stack, heap, p, L = q(b, '[data-l]');
      var steps = [[2, function () { stack.push('a'); return 'A("a") — конструктор'; }], [3, function () { heap.push('p'); return 'new → A("p") — конструктор, объект в куче'; }], [5, function () { stack.push('b'); return 'A("b") — конструктор'; }], [6, function () { stack.push('c'); return 'A("c") — конструктор'; }], [7, function () { stack.pop(); stack.pop(); return '} → ~A("c"), потом ~A("b") — обратный порядок!'; }], [8, function () { if (q(b, '[data-f]').checked) return '(delete забыли) p всё ещё в куче'; heap.pop(); return 'delete p → ~A("p")'; }], [10, function () { stack.pop(); return '} конец main → ~A("a")' + (heap.length ? '\n⚠ p так и не удалён — утечка памяти (memory leak)' : ''); }]];
      var draw = function () { var cur = p > 0 ? steps[p - 1][0] : -1; q(b, '[data-c]').innerHTML = code(src, cur, q(b, '[data-f]').checked ? { 8: 'bad' } : null); q(b, '[data-st]').innerHTML = stack.map(function (x) { return '<div class="card">A "' + x + '"</div>'; }).reverse().join('') || '<span class="mut2">пусто</span>'; q(b, '[data-hp]').innerHTML = heap.map(function (x) { return '<div class="card" style="' + (p >= steps.length ? 'background:#ffd5d5' : '') + '">A "' + x + '"</div>'; }).join('') || '<span class="mut2">пусто</span>'; };
      var reset = function () { stack = []; heap = []; p = 0; L.textContent = 'Нажми «Шаг»'; draw(); };
      q(b, '[data-s]').onclick = function () { if (p >= steps.length) { L.textContent = 'Программа закончилась. «Заново».'; return; } L.textContent = steps[p][1](); p++; draw(); };
      q(b, '[data-z]').onclick = reset; q(b, '[data-f]').onchange = reset;
      q(b, '[data-ih]').onclick = async function () { var o = q(b, '[data-io]'); o.textContent = ''; for (var s of ['A() — сначала база', 'B() — потом наследник', '~B() — сначала наследник', '~A() — потом база']) { o.textContent += (o.textContent ? '  →  ' : '') + s; await wait(450); } };
      reset();
    } };

  /* ===================== 14 ===================== */
  D.setter = { t: '__property и setter с проверкой', hint: '<code>s-&gt;Age = x</code> выглядит как присваивание полю, но на самом деле вызывает <b>SetAge(x)</b> — а он проверяет значение. Чтение <code>s-&gt;Age</code> берёт <b>FAge</b>. У свойства без <b>write</b> записать нельзя — только читать. Сравни с public-полем без защиты.',
    run: function (b) {
      var src = ['class Student', '{', 'private:', '    int FAge;', '    void __fastcall SetAge(int v)', '    {', '        if (v > 0 && v < 120) FAge = v;', '    }', 'public:', '    __property int Age = { read = FAge, write = SetAge };', '    __property int Year = { read = GetYear };   // только чтение', '};'];
      var age = 18;
      b.innerHTML = '<div class="gr"><pre class="cd" data-c></pre><div><div class="row">x = <input type="number" data-x value="-5" style="width:70px"></div><div style="display:grid;gap:4px;margin-top:6px"><button data-k="w">s-&gt;Age = x;</button><button data-k="r">cout &lt;&lt; s-&gt;Age;</button><button data-k="ro">s-&gt;Year = 2000;</button><button data-k="pub">(если бы age был public) s-&gt;age = x;</button></div><div class="box" data-o style="margin-top:8px"></div></div></div>';
      var C = q(b, '[data-c]'), O = q(b, '[data-o]'), card = function (m, bad) { O.innerHTML = '<b>объект s</b>: FAge = <span class="' + (bad ? 'err' : '') + '">' + age + '</span><br>' + m; };
      C.innerHTML = code(src); card('');
      qa(b, '[data-k]').forEach(function (x) { x.onclick = async function () { var k = x.dataset.k, v = +q(b, '[data-x]').value;
        if (k === 'w') { C.innerHTML = code(src, 9); card('свойство Age → write = SetAge…'); await wait(450); C.innerHTML = code(src, [4, 6]); await wait(450); if (v > 0 && v < 120) { age = v; card('<span class="ok">✔ SetAge(' + v + '): проверка пройдена</span>'); } else card('<span class="err">✘ SetAge(' + v + '): значение отброшено</span> — данные защищены'); }
        if (k === 'r') { C.innerHTML = code(src, [9, 3]); card('read = FAge → выводится ' + age); }
        if (k === 'ro') { C.innerHTML = code(src, 10, { 10: 'bad' }); card('<span class="err">E2321: свойство Year только для чтения (нет write)</span>'); }
        if (k === 'pub') { age = v; C.innerHTML = code(src); card('<span class="err">public-поле приняло ' + v + ' без всякой проверки!</span> Вот зачем инкапсуляция.', v <= 0 || v >= 120); }
      }; });
    } };

  D.published = { t: '__published: что видно в Object Inspector', hint: 'Перенеси свойство в нужный раздел класса. В <b>Object Inspector</b> попадают только свойства из раздела <b>__published</b>. public видно из кода, но не в инспекторе; private — только внутри класса.',
    run: function (b) {
      var P = [['Value', 'int', '0', '__published'], ['Max', 'int', '100', 'public'], ['FSecret', 'int', '42', 'private']];
      b.innerHTML = '<div class="gr"><div>' + P.map(function (p, i) { return '<div class="row" style="margin:3px 0"><code style="width:70px">' + p[0] + '</code><select data-i="' + i + '"><option>private<option>public<option>__published</select></div>'; }).join('') + '<pre class="cd" data-c style="margin-top:6px"></pre></div><div><b>Object Inspector — NumEdit1</b><div class="oi" data-oi></div></div></div>';
      var draw = function () { var sec = function (s) { return P.filter(function (p) { return p[3] === s; }).map(function (p) { return p[0][0] === 'F' ? '    int ' + p[0] + ';' : '    __property int ' + p[0] + ' = { read = F' + p[0] + ', write = F' + p[0] + ' };'; }); };
        q(b, '[data-c]').innerHTML = code(['class PACKAGE TNumEdit : public TEdit', '{', 'private:'].concat(sec('private'), ['public:'], sec('public'), ['__published:'], sec('__published'), ['};']));
        q(b, '[data-oi]').innerHTML = [['Name', 'NumEdit1'], ['Text', ''], ['Width', '121'], ['Color', 'clWindow']].concat(P.filter(function (p) { return p[3] === '__published'; }).map(function (p) { return [p[0], p[2], 1]; })).sort(function (x, y) { return x[0] < y[0] ? -1 : 1; }).map(function (r) { return '<div class="' + (r[2] ? 'hl' : '') + '"><span>' + r[0] + '</span><span>' + r[1] + '</span></div>'; }).join(''); };
      qa(b, '[data-i]').forEach(function (s) { s.value = P[+s.dataset.i][3]; s.onchange = function () { P[+s.dataset.i][3] = s.value; draw(); }; }); draw();
    } };

  /* ===================== 15 ===================== */
  D.component = { t: 'Создаём свой компонент: от мастера до палитры', hint: 'Пройди шаги по порядку. <b>Component → New Component</b>: выбрать предка (Ancestor type), имя класса и вкладку палитры. Добавить <b>__property</b> в <b>__published</b>. Функция <b>Register()</b> с <b>RegisterComponents</b>. <b>Install</b> в пакет — и компонент появится в палитре, а его свойства в Object Inspector.',
    run: function (b) {
      var step = 0;
      b.innerHTML = '<div class="row">Ancestor type: <select data-a><option>TEdit<option>TButton<option>TLabel<option>TPanel<option>TComponent</select> Class Name: <input data-n value="TNumEdit" style="width:90px"> Palette Page: <select data-p><option>Samples<option>Standard<option>MyComps</select></div><div class="row">Новое свойство: <input data-pn value="Max" style="width:70px"> тип <select data-pt><option>int<option>bool<option>AnsiString<option>TColor</select> default <input data-pd value="100" style="width:50px"></div><div class="row"><button data-s="1">1. New Component</button><button data-s="2">2. Добавить свойство</button><button data-s="3">3. Register</button><button data-s="4">4. Install</button><button data-s="5">5. Положить на форму</button></div><div class="gr"><pre class="cd" data-c>// начни с шага 1</pre><div><div class="box" data-pal style="font-size:12px"></div><div class="oi" data-oi style="margin-top:8px"></div></div></div>';
      var v = function (k) { return q(b, '[data-' + k + ']').value; };
      var INH = { TEdit: ['Text', 'MaxLength', 'ReadOnly', 'Color', 'Font', 'Left', 'Top', 'Width', 'Name'], TButton: ['Caption', 'Default', 'Cancel', 'Font', 'Left', 'Top', 'Width', 'Name'], TLabel: ['Caption', 'AutoSize', 'Transparent', 'Color', 'Left', 'Top', 'Name'], TPanel: ['Caption', 'Align', 'BevelOuter', 'Color', 'Left', 'Top', 'Name'], TComponent: ['Name', 'Tag'] };
      var draw = function () {
        var n = v('n'), a = v('a'), pn = v('pn'), pt = v('pt'), pd = v('pd');
        var h = ['class PACKAGE ' + n + ' : public ' + a, '{', 'private:'].concat(step >= 2 ? ['    ' + pt + ' F' + pn + ';'] : [], ['public:', '    __fastcall ' + n + '(TComponent* Owner);', '__published:'], step >= 2 ? ['    __property ' + pt + ' ' + pn + ' = { read = F' + pn + ', write = F' + pn + (/int/.test(pt) ? ', default = ' + pd : '') + ' };'] : [], ['};'], step >= 3 ? ['', 'namespace ' + n.slice(1).toLowerCase(), '{', '    void __fastcall PACKAGE Register()', '    {', '        TComponentClass classes[1] = { __classid(' + n + ') };', '        RegisterComponents("' + v('p') + '", classes, 0);', '    }', '}'] : []);
        q(b, '[data-c]').innerHTML = step ? code(h, step === 2 ? [3, 7] : step === 3 ? [h.length - 4, h.length - 3] : null) : '// начни с шага 1';
        var pages = ['Standard', 'Additional', 'Win32', 'Dialogs', 'Samples', 'MyComps'];
        q(b, '[data-pal]').innerHTML = '<b>Палитра компонентов</b><br>' + pages.map(function (p) { return '<span style="display:inline-block;margin:2px;padding:2px 6px;border:1px solid #888;' + (step >= 4 && p === v('p') ? 'background:#fff2a8;font-weight:bold' : '') + '">' + p + (step >= 4 && p === v('p') ? ' 🧩 ' + n.slice(1) : '') + '</span>'; }).join('');
        q(b, '[data-oi]').innerHTML = step >= 5 ? '<div style="background:#d4d0c8"><span><b>' + n.slice(1) + '1</b></span><span>' + n + '</span></div>' + INH[a].concat([pn]).sort().map(function (p) { return '<div class="' + (p === pn ? 'hl' : '') + '"><span>' + p + '</span><span>' + (p === pn ? pd : '<span class="mut2">от ' + a + '</span>') + '</span></div>'; }).join('') : '<div><span>Object Inspector</span><span class="mut2">шаг 5</span></div>';
      };
      qa(b, '[data-s]').forEach(function (x) { x.onclick = function () { var s = +x.dataset.s; if (s > step + 1) { x.animate([{ transform: 'translateX(-3px)' }, { transform: 'translateX(3px)' }, { transform: 'none' }], 200); return; } step = s; qa(b, '[data-s]').forEach(function (y) { y.classList.toggle('on', +y.dataset.s <= step); }); draw(); }; });
      qa(b, 'select,input').forEach(function (x) { x.oninput = x.onchange = draw; });
      draw();
    } };

  D.memo = { t: 'Memo: Lines, выделение, буфер обмена', hint: 'Нажимай методы — смотри, что делается с Memo, и код. <b>Lines</b> нумеруются с <b>0</b>. <b>Count</b> — число строк. Выдели мышью часть текста — увидишь <b>SelStart</b> (с какого символа) и <b>SelLength</b> (сколько). Copy/Cut работают только с выделенным.',
    run: function (b) {
      b.innerHTML = '<div class="gr"><div><textarea data-m rows="7" style="width:100%;font:12px Consolas,monospace;box-sizing:border-box">первая\nвторая\nтретья</textarea><div class="row" style="font-size:12px" data-sel></div><div class="row">Edit1: <input data-e value="новая" style="width:90px"> i = <input data-i type="number" value="0" style="width:45px"></div></div><div><div style="display:grid;grid-template-columns:1fr 1fr;gap:4px"><button data-k="add">Lines-&gt;Add(Edit1-&gt;Text)</button><button data-k="ins">Lines-&gt;Insert(0, …)</button><button data-k="del">Lines-&gt;Delete(i)</button><button data-k="get">Lines-&gt;Strings[i]</button><button data-k="cnt">Lines-&gt;Count</button><button data-k="clr">Clear()</button><button data-k="all">SelectAll()</button><button data-k="copy">CopyToClipboard()</button><button data-k="cut">CutToClipboard()</button><button data-k="paste">PasteFromClipboard()</button></div><div class="box" style="margin-top:6px;font-size:12px">📋 буфер: <span data-cb class="mut2">пусто</span></div><pre class="cd" data-c style="margin-top:6px">// нажми метод</pre></div></div>';
      var M = q(b, '[data-m]'), C = q(b, '[data-c]'), clip = '', ss = 0, sl = 0;
      var lines = function () { return M.value === '' ? [] : M.value.split('\n'); }, setL = function (a) { M.value = a.join('\n'); };
      var sel = function () { ss = M.selectionStart; sl = M.selectionEnd - M.selectionStart; q(b, '[data-sel]').innerHTML = 'SelStart = ' + ss + ', SelLength = ' + sl + (sl ? ', SelText = "' + E(M.value.substr(ss, sl).replace(/\n/g, '↵')) + '"' : ''); };
      ['select', 'keyup', 'mouseup'].forEach(function (e) { M.addEventListener(e, sel); }); sel();
      var out = function (c, r) { C.innerHTML = code([c, '// ' + r], 0); };
      qa(b, '[data-k]').forEach(function (x) { x.onmousedown = function (e) { e.preventDefault(); }; x.onclick = function () {
        var k = x.dataset.k, a = lines(), i = +q(b, '[data-i]').value, t = q(b, '[data-e]').value;
        if (k === 'add') { a.push(t); setL(a); out('Memo1->Lines->Add(Edit1->Text);', 'строка добавлена В КОНЕЦ, теперь Count = ' + a.length); }
        if (k === 'ins') { a.unshift(t); setL(a); out('Memo1->Lines->Insert(0, Edit1->Text);', 'вставлена В НАЧАЛО (индекс 0)'); }
        if (k === 'del') { if (i < 0 || i >= a.length) return out('Memo1->Lines->Delete(' + i + ');', '✘ ошибка: List index out of bounds (' + i + ') — строки нумеруются 0..' + (a.length - 1)); var d = a.splice(i, 1); setL(a); out('Memo1->Lines->Delete(' + i + ');', 'удалена строка "' + d[0] + '"' + (i === 0 ? ' — первая' : '')); }
        if (k === 'get') out('Label1->Caption = Memo1->Lines->Strings[' + i + '];', i >= 0 && i < a.length ? '"' + a[i] + '" — это ' + (i + 1) + '-я строка (счёт с 0!)' : '✘ нет такой строки: List index out of bounds');
        if (k === 'cnt') out('IntToStr(Memo1->Lines->Count)', 'строк: ' + a.length + '; последняя — Strings[Count - 1] = Strings[' + (a.length - 1) + ']');
        if (k === 'clr') { M.value = ''; out('Memo1->Clear();   // или Memo1->Lines->Clear();', 'всё стёрто, Count = 0'); }
        if (k === 'all') { M.focus(); M.select(); sel(); out('Memo1->SelectAll();', 'выделено всё: SelStart = 0, SelLength = ' + M.value.length); }
        if (k === 'copy' || k === 'cut') { if (!sl) return out('Memo1->' + (k === 'copy' ? 'Copy' : 'Cut') + 'ToClipboard();', 'ничего не выделено (SelLength = 0) — в буфер ничего не попало'); clip = M.value.substr(ss, sl); if (k === 'cut') { M.value = M.value.slice(0, ss) + M.value.slice(ss + sl); M.setSelectionRange(ss, ss); } q(b, '[data-cb]').textContent = '"' + clip.replace(/\n/g, '↵') + '"'; out('Memo1->' + (k === 'copy' ? 'Copy' : 'Cut') + 'ToClipboard();', k === 'copy' ? 'скопировано, текст остался' : 'вырезано: текст убран и лежит в буфере'); sel(); }
        if (k === 'paste') { if (!clip) return out('Memo1->PasteFromClipboard();', 'буфер пуст'); M.value = M.value.slice(0, ss) + clip + M.value.slice(ss + sl); M.focus(); M.setSelectionRange(ss + clip.length, ss + clip.length); sel(); out('Memo1->PasteFromClipboard();', 'вставлено на место курсора (SelStart), выделенное заменено'); }
      }; });
    } };

  /* ===================== размещение ===================== */
  var PL = {
    7: [['blueprint', /Главные слова/, /Класс, объект, атрибут/], ['pillars', /4 принципа/, /Четыре принципа/]],
    8: [['access', /Спецификаторы/, /Объявление класса/], ['static', /this, static/, /this, статические/], ['thisptr', /this, static/, /this, статические/]],
    9: [['ide', /Части окна/, /Что такое IDE|С нуля/], ['build', /Компиляция и запуск/, /Проект, компиляция/], ['debug', /3 вида ошибок/, /Ошибки и отладка/]],
    10: [['designer', /Проект и форма/, /Дизайнер форм/], ['formsmodal', /Несколько форм/, /Show, ShowModal/]],
    11: [['propmeth', /Три главных слова/, /С нуля/], ['events', /Мышь: OnMouseMove|Компоненты и их главное/, /События и обработчики/], ['lifecycle', /Жизнь формы/, /События и обработчики/]],
    12: [['inhaccess', /Множественное наследование/, /Доступ при наследовании/], ['virtual', /Полиморфизм/, /Переопределение и виртуальные/], ['vcltree', /Иерархия VCL/, /Иерархия классов VCL/]],
    13: [['ctors', /^Конструктор$/, /^Конструктор$/], ['lifetime', /Жизненный цикл/, /Деструктор и время жизни/]],
    14: [['setter', /Что такое свойство/, /Свойство, get и set/], ['published', /__published/, /__property/]],
    15: [['component', /Шаги создания/, /Этапы создания/], ['memo', /Компоненты и методы, которые/, /Memo и его строки/]]
  };
  function mount(root, n, kind) {
    (PL[n] || []).forEach(function (p) {
      var d = D[p[0]], re = kind === 'th' ? p[1] : p[2], par = null, before = null;
      if (kind === 'th') { var h = qa(root, '.sec h3').filter(function (x) { return re.test(x.textContent.trim()); })[0]; if (h) { par = h.parentNode; before = h.nextElementSibling; while (before && before.tagName !== 'H3') before = before.nextElementSibling; } }
      else { var s = qa(root, 'section.ls').filter(function (x) { var h2 = q(x, 'h2'); return h2 && re.test(h2.textContent.replace(/^\d+/, '').trim()); })[0]; if (s) par = s; }
      if (!par) { var all = qa(root, kind === 'th' ? '.sec' : 'section.ls:not(.plan):not(.lq)'); par = all[kind === 'th' ? 0 : Math.min(1, all.length - 1)]; if (!par) return; before = null; }
      var el = document.createElement('div'); el.className = 'miniw'; par.insertBefore(el, before);
      el.innerHTML = '<div class="mw"><div class="tb"><span>🪟 ' + d.t + '</span><span class="x"><i></i><i></i><i></i></span></div><div class="bd"></div><div class="ex">💡 ' + d.hint + '</div></div>';
      try { d.run(q(el, '.bd')); } catch (e) { q(el, '.bd').textContent = 'Окошко не запустилось: ' + e.message; if (window.console) console.error(e); }
    });
  }
  window.OOP_MINI = { mount: mount, defs: D, place: PL };
})();
