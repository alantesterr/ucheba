import json, re, html, sys
d = json.load(open(sys.argv[1], encoding='utf-8'))
Q = {q['id']: q for q in d['q'] if 'nt' not in q and 'orig' not in q}
exec(open(sys.argv[0].replace('umkd.py', 't16.py'), encoding='utf-8').read())
_D = json.load(open(sys.argv[3], encoding='utf-8')); _X = json.load(open(sys.argv[0].replace('umkd.py', 'extra.json'), encoding='utf-8'))
_D['w'].update(_X['w']); _D['p'].update({k.lower(): v for k, v in _X['p'].items()})
DICT = json.dumps(_D, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
MY = [
 ('x1', 7, 'Object-oriented programming is a programming paradigm based on:', 'Объектно-ориентированное программирование — это парадигма, основанная на:', [
  ('objects that combine data and the methods that work with this data', 'объектах, которые объединяют данные и методы для работы с ними'),
  ('a sequence of procedures that work with global data', 'последовательности процедур, работающих с глобальными данными'),
  ('only mathematical functions without any state', 'только математических функциях без состояния'),
  ('direct work with processor instructions', 'прямой работе с командами процессора'),
  ('tables and SQL queries', 'таблицах и SQL-запросах')]),
 ('x2', 7, 'Which of the following is an advantage of the object-oriented approach?', 'Что из этого — преимущество объектно-ориентированного подхода?', [
  ('Code reuse through inheritance and easier maintenance of large programs', 'Повторное использование кода через наследование и более простая поддержка больших программ'),
  ('The program always runs faster than a procedural one', 'Программа всегда работает быстрее процедурной'),
  ('Variables are not needed at all', 'Переменные вообще не нужны'),
  ('Classes cannot be changed after they are written', 'Классы нельзя менять после написания'),
  ('All data is stored only in global variables', 'Все данные хранятся только в глобальных переменных')]),
 ('x3', 10, 'What is the correct order of creating a simple visual application in C++Builder?', 'Каков правильный порядок создания простого визуального приложения в C++Builder?', [
  ('Create a project → place components on the form → set properties in the Object Inspector → write event handlers → compile and run (F9)', 'Создать проект → разместить компоненты на форме → задать свойства в Object Inspector → написать обработчики событий → скомпилировать и запустить (F9)'),
  ('Write event handlers → create a project → compile → place components on the form', 'Написать обработчики → создать проект → скомпилировать → разместить компоненты'),
  ('Compile the project → create the form → write WinMain manually', 'Скомпилировать проект → создать форму → вручную написать WinMain'),
  ('Edit the .dfm file in Notepad → run the program → create a project', 'Отредактировать .dfm в Блокноте → запустить программу → создать проект'),
  ('Place components → compile → create a project → set properties', 'Разместить компоненты → скомпилировать → создать проект → задать свойства')]),
 ('x4', 15, 'A user-defined (custom) component in C++Builder is:', 'Пользовательский компонент в C++Builder — это:', [
  ('a new component class written by the programmer, derived from an existing VCL class and installed on the Component Palette', 'новый класс компонента, написанный программистом, унаследованный от готового класса VCL и установленный на палитру компонентов'),
  ('any variable declared in the form class', 'любая переменная, объявленная в классе формы'),
  ('the .dfm file of a form', 'файл .dfm формы'),
  ('a standard Button with a changed Caption', 'обычная кнопка Button с изменённым Caption'),
  ('a function written in WinMain', 'функция, написанная в WinMain')]),
 ('x5', 15, 'Why are custom components created?', 'Зачем создают пользовательские компоненты?', [
  ('To reuse the same extended functionality in many projects without rewriting the code', 'Чтобы использовать одну и ту же расширенную функциональность во многих проектах, не переписывая код'),
  ('Only to make the .exe file smaller', 'Только чтобы уменьшить размер .exe'),
  ('Because standard components cannot be placed on a form', 'Потому что стандартные компоненты нельзя класть на форму'),
  ('To replace the compiler', 'Чтобы заменить компилятор'),
  ('To remove the Object Inspector from the IDE', 'Чтобы убрать Object Inspector из среды')]),
 ('x6', 15, 'How is a new method added to a custom component?', 'Как добавить новый метод в пользовательский компонент?', [
  ('Declare it in the component class (e.g. in the public section) and define it in the component\'s .cpp file: void __fastcall TMyButton::Reset() { ... }', 'Объявить его в классе компонента (например, в секции public) и описать в .cpp компонента: void __fastcall TMyButton::Reset() { ... }'),
  ('Only through the Events tab of the Object Inspector', 'Только через вкладку Events в Object Inspector'),
  ('By editing the .dfm file of the form', 'Редактируя файл .dfm формы'),
  ('Methods cannot be added to components', 'В компоненты нельзя добавлять методы'),
  ('By writing the method inside WinMain', 'Написав метод внутри WinMain')]),
]
MY += MY2
for i, t, q, tr, v in MY:
    Q[i] = {'id': i, 't': t, 'q': q, 'tr': tr, 'v': [list(x) for x in v], 'my': 1}

T = T16 + [
 (7, 'Key concepts and principles of object-oriented programming', [
  ('What is object-oriented programming?', 'x1'),
  ('What are the main concepts of OOP?', 'c309 c310 c311 c312'),
  ('What is a class?', 'c295 c305'),
  ('What is an object?', 'c297 c306'),
  ('What is encapsulation?', 'c296 c300 c309'),
  ('What is inheritance?', 'c298 c311'),
  ('What is polymorphism?', 'c302 c312'),
  ('What is abstraction?', 'c310 c575'),
  ('How are encapsulation and abstraction different?', 'c309 c310'),
  ('What are the advantages of the object-oriented programming approach?', 'x2'),
  ('What is the difference between a procedural and an object-oriented approach?', 'c574'),
  ('How are real-world entities represented using objects and classes?', 'c301 c299 c307 c308 c576 c577'),
 ]),
 (8, 'OOP: objects and classes', [
  ('What is a class in C++?', 'c313 c317 o1'),
  ('What is an object?', 'c314 o2'),
  ('What is the relationship between a class and an object?', 'c318 c316 o3'),
  ('What are data members and member functions?', 'o4'),
  ('How is a class declared in C++?', 'o5 c585 o18'),
  ('What are public, private, and protected access specifiers?', 'c488 c578 c586 o6 o7 o8'),
  ('What is encapsulation in a C++ class?', 'c319 o9'),
  ('How is an object created?', 'o10'),
  ('How are class members accessed?', 'c583 c584 o11'),
  ('What is the purpose of the this pointer?', 'c580 o12 o13'),
  ('What are static members of a class?', 'c581 c582 o14 o15'),
  ('How can objects of the same class interact with each other?', 'o16 o17'),
 ]),
 (9, 'Borland C++Builder Integrated development environment.', [
  ('What is an Integrated Development Environment (IDE)?', 'c327'),
  ('What is Borland C++Builder?', 'c327'),
  ('What are the main components of the C++Builder IDE?', 'c321 c322 c590'),
  ('What is the purpose of the Source Code Editor?', 'c322'),
  ('What is the Object Inspector?', 'c320 c321'),
  ('What is the Component Palette?', 'c323 c324 c325 c326'),
  ('What is the Form Designer?', 'c593'),
  ('What is a project in C++Builder?', 'c334 c590'),
  ('What are the main stages of compiling and running an application?', 'c587'),
  ('What is debugging?', 'c589 c588'),
  ('What is the difference between syntax, semantic, and logical errors?', 'c369 c591 c592'),
 ]),
 (10, 'Creation of a project. Forms routine. Form designer.', [
  ('What is a project in C++Builder?', 'c334 c595'),
  ('What are the main steps for creating a new project?', 'c594'),
  ('What is a form?', 'c336'),
  ('What is the purpose of a form in a visual application?', 'c336 c598 c599'),
  ('What is the Form Designer?', 'c596'),
  ('How are components added to a form?', 'c350 c369 c353'),
  ('How can the position and size of a component be changed?', 'c344 c339 c342 c343 c341'),
  ('What is the relationship between a form and its source code?', 'c346 c347 c361 c356 c597'),
  ('What is a graphical user interface?', 'c324'),
  ('What are the main stages of creating a simple visual application?', 'x3'),
 ]),
 (11, 'Form routines: properties and methods', [
  ('What is a property of an object?', 'c376 c380 c384'),
  ('What is a method?', 'c377 c374 c375'),
  ('What is the difference between a property and a method?', 'c376 c377'),
  ('How are form properties changed using the Object Inspector?', 'c320'),
  ('How can form properties be changed programmatically?', 'c451 c452 c449 c450 c467'),
  ('What are the main properties of a form?', 'c381 c388 c389 c392 c393 c604'),
  ('What is an event?', 'c378 c303'),
  ('What is an event handler?', 'c379'),
  ('How are events connected with methods?', 'c443 c434 c356'),
  ('What are common events of a form?', 'c403 c404 c405 c341'),
  ('How can user actions be processed in a visual application?', 'c394 c395 c398 c399 c400 c401 c402 c396 c397'),
 ]),
 (12, 'Class Hierarchy', [
  ('What is a class hierarchy?', 'o19'),
  ('What is inheritance?', 'c298 c311 o20'),
  ('What is a base class?', 'o21'),
  ('What is a derived class?', 'c606 o22'),
  ('What are the advantages of inheritance?', 'c311 o23'),
  ('What is single inheritance?', 'o24'),
  ('What is multiple inheritance?', 'c607 o25 o37'),
  ('How are public, protected, and private members affected by inheritance?', 'c488 c608 c609 c610 o26 o27'),
  ('What is method overriding?', 'c615 c614 o28'),
  ('What is a virtual method?', 'c613 o29'),
  ('How is inheritance related to polymorphism?', 'c302 c312 o31 o32'),
  ('How can a class hierarchy be represented in a program?', 'c453 o33 o34 o35'),
 ]),
 (13, 'Creation of a user defined class. Constructor and destructor', [
  ('What is a user-defined class?', 'o38'),
  ('What are the main components of a user-defined class?', 'o39'),
  ('What is a constructor?', 'c489 c617 o40'),
  ('What is the purpose of a constructor?', 'c490 o41'),
  ('What is a default constructor?', 'c619 o42'),
  ('What is a parameterized constructor?', 'c622 o43'),
  ('What is a copy constructor?', 'c620 c621 o44 o45'),
  ('What is constructor overloading?', 'c622 o46'),
  ('When is a constructor called?', 'c489 o47'),
  ('What is a destructor?', 'c618 c627 o48 o49'),
  ('What is the purpose of a destructor?', 'o50'),
  ('When is a destructor called?', 'c623 c624 c625 c612 o51 o52 o53'),
  ('What is the object lifecycle?', 'o54'),
 ]),
 (14, 'Creation of a user defined class: properties', [
  ('What is a property of a class?', 'c491 c301 o57'),
  ('Why should class data usually be encapsulated?', 'c309 c628 o58'),
  ('What are getter and setter methods?', 'o70'),
  ('What is the purpose of a getter?', 'c629 c631 o59 o62'),
  ('What is the purpose of a setter?', 'o60'),
  ('How can a setter be used to validate data?', 'c630 o61 o73'),
  ('What is the difference between a public data member and an encapsulated property?', 'c635 o63'),
  ('How are properties implemented in a user-defined class?', 'c491 c632 c633 c634 o64 o65 o66 o72'),
  ('How can properties be accessed from outside the class?', 'o68 o67'),
  ('What are the advantages of using properties and encapsulation?', 'c635 o69'),
 ]),
 (15, 'Creating of a user’s component', [
  ('What is a component in C++Builder?', 'c323 c640'),
  ('What is the difference between a class, object, and component?', 'c295 c297 c640'),
  ('What is a user-defined component?', 'x4'),
  ('Why are custom components created?', 'x5'),
  ('What is the role of inheritance when creating a component?', 'c639'),
  ('How is a base component selected?', 'c639'),
  ('What properties can be added to a custom component?', 'c491 o67'),
  ('How can methods be added to a custom component?', 'x6'),
  ('What are component events?', 'c641'),
  ('How is a custom component registered in C++Builder?', 'c636 c637'),
  ('How is a custom component added to the Component Palette?', 'c636 c638'),
  ('What are the main stages of creating and testing a user-defined component?', 'c637 c638'),
 ]),
]

E = html.escape
def txt(s):
    out, parts = [], re.split(r'```(?:\w+)?\n?(.*?)```', s, flags=re.S)
    for i, p in enumerate(parts):
        if i % 2: out.append('<pre>' + E(p.strip('\n')) + '</pre>')
        else: out.append(re.sub(r'`([^`]+)`', lambda m: '<code>' + m.group(1) + '</code>', E(p.strip())).replace('\n', '<br>'))
    return ''.join(out)

def test(q):
    b = bool(q.get('base')); k = 'm' if q.get('my') else 'b' if b else 'd'
    mk = ('<span class="tag w" title="%s">⚠ не точно</span>' % E(q['nt']) if q.get('nt') else '') + ('<span class="tag w" title="Вопрос поправлен: в файле была опечатка или не хватало вариантов">✎ изменён</span>' if q.get('orig') else '')
    h = '<div class="t" data-q="' + q['id'] + '"><div class="tq"><span class="tag %s" title="Нажми — следующая подсказка (в конце — пояснение)">%s</span>%s%s</div>' % (k, {'m': 'придумано', 'b': 'база', 'd': 'доп'}[k], mk, txt(q['q']))
    if q.get('tr'): h += '<div class="tr">' + txt(q['tr']) + '</div>'
    h += '<ol class="v">'
    for k, v in enumerate(q['v']):
        ru = v[1] if len(v) > 1 and v[1] and v[1] != v[0] else ''
        h += '<li data-k="%d"%s>%s%s</li>' % (k, ' data-ok="1"' if k == 0 else '', txt(v[0]), ' <span class="tr">— ' + E(ru) + '</span>' if ru else '')
    h += '</ol><div class="res"></div><button class="hb" data-h>💡 Подсказка</button><div class="lad"></div>'
    if q.get('why'): h += '<div class="why"><b>Почему:</b> ' + txt(q['why']) + '</div>'
    return h + '</div>'

def tests(ids):
    L = [Q[i] for i in ids if i in Q]
    L.sort(key=lambda q: 0 if q.get('base') else 2 if q.get('my') else 1)
    return L

used = set()
for n, _, qs in T:
    for _, ids in qs:
        used.update(ids.split() if ids else [])

exec(open(sys.argv[0].replace('umkd.py', 'lec.py'), encoding='utf-8').read())
body, toc = [], []
for n, title, qs in T:
    toc.append('<a href="#t%d">%d. %s</a>' % (n, n, E(title)))
    s = ['<section id="t%d"><h2>%d. %s</h2><ol class="uq">' % (n, n, E(title))]
    for j, (text, ids) in enumerate(qs):
        L = tests(ids.split() if ids else [])
        nb = sum(1 for q in L if q.get('base'))
        cnt = ('%d тест%s' % (len(L), '' if len(L) == 1 else 'а' if len(L) < 5 else 'ов')) if L else 'тестов нет'
        s.append('<li data-u="%d:%d"><details><summary><span class="hl">%s</span> <span class="cnt%s" title="Нажми — ответ и пояснение по лекции">%s</span></summary><div class="box">%s</div></details></li>' % (
            n, j, E(text), '' if L else ' none', cnt + (' · база %d' % nb if nb else ' · придумано' if L and L[0].get('my') else ''),
            ''.join(test(q) for q in L) if L else '<p class="emp">Прямого теста на этот вопрос в базе нет — это открытый вопрос, учи по лекции.</p>'))
    s.append('</ol>')
    other = [q for q in Q.values() if q['t'] == n and q['id'] not in used]
    other.sort(key=lambda q: (not q.get('base'), bool(q.get('late'))))
    if other:
        nb = sum(1 for q in other if q.get('base'))
        s.append('<details class="oth"><summary>Другие тесты по теме %d (из библиотеки) <span class="cnt">%d · база %d, доп %d</span></summary><div class="box">%s</div></details>' % (
            n, len(other), nb, len(other) - nb, ''.join(test(q) for q in other)))
    s.append('</section>')
    body.append(''.join(s))

page = '''<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>C++ · УМКД темы 1–15 и тесты</title><style>
body{font-family:"Times New Roman",Times,serif;font-size:19px;color:#000;background:#fff;max-width:960px;margin:0 auto;padding:24px 24px 90px;line-height:1.3}
h1{font-size:22px;margin:0 0 6px}.sub{font-family:Arial,sans-serif;font-size:13px;color:#555;margin-bottom:10px}
.bar{position:sticky;top:0;background:#fff;padding:7px 0;border-bottom:1px solid #ddd;font-family:Arial,sans-serif;font-size:13px;display:flex;gap:12px;flex-wrap:wrap;align-items:center;z-index:5}
.bar button{font:inherit;padding:3px 9px;border:1px solid #bbb;background:#f7f7f7;border-radius:3px;cursor:pointer}.bar button:hover{background:#eee}
#score{margin-left:auto;font-weight:bold}
.toc{font-size:17px;margin:12px 0 6px}.toc a{display:block;color:#000;text-decoration:none}.toc a:hover{text-decoration:underline}
h2{font-size:19px;font-weight:bold;margin:26px 0 2px}
ol.uq{margin:0;padding-left:52px}ol.uq>li{margin:0;padding-left:4px}
summary{cursor:pointer;list-style:none}summary::-webkit-details-marker{display:none}
summary .hl:hover,details[open]>summary .hl{text-decoration:underline;text-decoration-color:#888}
.cnt{font-family:Arial,sans-serif;font-size:11px;color:#777;margin-left:6px;vertical-align:1px}.cnt.none{color:#bbb}
.box{border-left:2px solid #ccc;margin:4px 0 12px 0;padding:2px 0 2px 14px;font-family:Arial,sans-serif;font-size:15px}
.t{margin:8px 0 14px}.tq{font-weight:bold}.tr{color:#777;font-weight:normal;font-size:13px}body.notr .tr{display:none}body.notr .t.ans .tr{display:revert}
.tag{font-size:10px;font-weight:bold;border-radius:3px;padding:1px 5px;margin-right:6px;vertical-align:1px;letter-spacing:.3px}
.tq .tag,summary .cnt{cursor:pointer}.tq .tag:hover,summary .cnt:hover{outline:2px solid #f0b400;outline-offset:1px}summary .cnt:hover{color:#1a4f80;text-decoration:underline}.tag.b{background:#1f5f99;color:#fff}.tag.d{background:#e4e4e4;color:#555}.tag.m{background:#fff0d6;color:#8a5a00;border:1px solid #e8c88a}
ol.v{margin:5px 0 0;padding:0;list-style:none}ol.v li{margin:3px 0;padding:4px 8px 4px 30px;border:1px solid #ddd;border-radius:4px;cursor:pointer;position:relative;background:#fff}
ol.v li::before{content:attr(data-n);position:absolute;left:9px;top:4px;color:#888;font-weight:bold}
ol.v li:hover{background:#f3f7fb;border-color:#b8cde0}
ol.v.done li{cursor:default}ol.v.done li:hover{background:#fff;border-color:#ddd}
ol.v.done li[data-ok]{background:#e6f5e6;border-color:#7cbf7c;color:#14531c;font-weight:bold}
ol.v.done li.bad{background:#fbe6e6;border-color:#e08c8c;color:#8a1c1c}
.res{font-weight:bold;margin-top:4px;min-height:0}.res.ok{color:#1d7a2a}.res.no{color:#b3261e}
.why{display:none;font-size:13px;color:#333;background:#fafafa;border:1px solid #eee;border-radius:4px;padding:5px 8px;margin-top:4px}.t.ans .why{display:block}
body.show ol.v li[data-ok]{background:#e6f5e6;border-color:#7cbf7c;font-weight:bold}
pre{background:#f6f6f6;border:1px solid #e2e2e2;padding:6px 8px;font-size:13px;overflow:auto;margin:4px 0;font-weight:normal}code{background:#f1f1f1;padding:0 3px;font-size:13px}
.more{display:block;margin:6px 0 4px;font-family:Arial,sans-serif;font-size:13px;padding:5px 12px;border:1px solid #9bbcd8;background:#eef5fb;color:#1a4f80;border-radius:4px;cursor:pointer}.more:hover{background:#dfeaf5}.t.hid{display:none}.tag.w{background:#fff4e5;color:#9a5b00;border:1px solid #f0c98a}
.emp{color:#888;font-style:italic;margin:4px 0}
details.oth{margin:12px 0 0 30px}details.oth>summary{font-family:Arial,sans-serif;font-size:14px;font-weight:bold;color:#333}
details.oth>summary::before{content:"▸ "}details.oth[open]>summary::before{content:"▾ "}
.lupa-tip{position:fixed;z-index:50;max-width:340px;background:#222;color:#fff;font-family:Arial,sans-serif;font-size:14px;padding:7px 10px;border-radius:6px;box-shadow:0 4px 14px rgba(0,0,0,.3);pointer-events:none}
.lupa-tip small.nb{border-top:1px dashed #666;padding-top:3px;margin-top:4px}.lupa-tip small.lw{color:#ffd977}.lupa-tip b{display:block;color:#ffd977}.lupa-tip i{color:#bbb;font-size:12px}.lupa-tip span{display:block}.lupa-tip small{display:block;color:#aaa;font-size:11px;margin-top:2px}.lupa-tip.none span{color:#ccc}
.lupa-hl{position:fixed;z-index:49;background:rgba(255,217,119,.45);border-radius:3px;pointer-events:none}
.lupa-ring{position:fixed;z-index:49;width:14px;height:14px;border-radius:50%;border:2px solid #e0a800;border-right-color:transparent;pointer-events:none;animation:spin .8s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}
.exq{font-family:Arial,sans-serif;font-size:12px;padding:2px 10px;margin:5px 0 0;border:1px solid #c9b48a;background:#fffaf0;color:#7a5500;border-radius:10px;cursor:pointer}.exq:hover{background:#fff0d0}.exq.u{margin:2px 0 6px;font-size:13px;padding:4px 12px}
.dr{position:fixed;top:0;right:0;bottom:0;width:min(620px,96vw);background:#fff;box-shadow:-6px 0 24px rgba(0,0,0,.18);z-index:40;display:flex;flex-direction:column;font-family:Arial,sans-serif;transform:translateX(105%);transition:transform .2s}.dr.on{transform:none}
.dr .dh{display:flex;align-items:center;gap:8px;padding:10px 14px;border-bottom:1px solid #e3e3e3;background:#f8f8f8}.dr .dh b{flex:1;font-size:15px}.dr .dh button{font:inherit;font-size:13px;padding:4px 10px;border:1px solid #ccc;background:#fff;border-radius:4px;cursor:pointer}
.dr .db{overflow:auto;padding:12px 18px 40px;font-size:15px;line-height:1.5;color:#111}
.dr .dq{font-weight:bold;font-size:15px;margin:0 0 2px}.dr .dqr{color:#666;font-size:13px;margin:0 0 10px}
.dr h4{font-size:12px;text-transform:uppercase;letter-spacing:.5px;color:#7a5500;margin:16px 0 6px;border-bottom:1px solid #f0e2c0;padding-bottom:3px}
.dr h3.st{font-size:16px;margin:12px 0 4px;color:#1a4f80}
.dr .lec h3{font-size:15px;margin:10px 0 4px}.dr .lec p{margin:5px 0}.dr .lec ul,.dr .lec ol{margin:4px 0;padding-left:22px}
.dr .note{background:#f3f7fb;border-left:3px solid #7fa8cf;padding:6px 10px;margin:8px 0;border-radius:3px}.dr .note.e{background:#fdf0ef;border-color:#d98880}.dr .note.k{background:#eef7ee;border-color:#7cbf7c}
.dr table{border-collapse:collapse;margin:6px 0;font-size:13px}.dr td{border:1px solid #ddd;padding:3px 7px;vertical-align:top}.dr .tw{overflow:auto}
.dr .vr{margin:4px 0;padding:5px 8px;border:1px solid #eee;border-radius:4px}.dr .vr.ok{border-color:#9fd49f;background:#f1faf1}.dr .vr b{display:block}.dr .vr span{color:#555;font-size:13px}
.dr .more2{font:inherit;font-size:13px;margin:10px 0;padding:5px 12px;border:1px solid #9bbcd8;background:#eef5fb;color:#1a4f80;border-radius:4px;cursor:pointer}
.dr-bg{position:fixed;inset:0;background:rgba(0,0,0,.12);z-index:39;display:none}.dr-bg.on{display:block}
@media print{.bar{display:none}}
.hb{display:none;margin:6px 0 2px;font-family:Arial,sans-serif;font-size:13px;padding:4px 12px;border:1px solid #e8c88a;background:#fff8e6;color:#7a5200;border-radius:14px;cursor:pointer}.hb:hover{background:#fdefc8}.hb:disabled{opacity:.55;cursor:default}
.lad{font-family:Arial,sans-serif;font-size:14px;line-height:1.55}.ls{border-left:3px solid #f0b400;background:#fffdf5;padding:6px 10px;margin:6px 0}.lh{font-size:12px;font-weight:bold;color:#8a5a00;margin-bottom:3px}.ls p{margin:4px 0}
.lq{font-weight:bold}.gl{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:13px;color:#444}.gl b{color:#1a4f80}.mut{color:#777;font-size:12px}
.pg{font-size:12.5px;background:#f6f8fa;border:1px solid #e3e6ea;border-radius:4px;padding:4px 0;margin:4px 0;overflow-x:auto}.pl{display:flex;gap:14px;padding:0 8px;white-space:pre}.pl code{min-width:44%;font-family:Consolas,monospace}.pl small{color:#888;white-space:normal}.pl.hit{background:#fff1a8}.pl.hit small{color:#5a4500}
.lx{font-family:Arial,sans-serif;font-size:12px;color:#777;background:none;border:1px solid #ddd;border-radius:12px;padding:2px 10px;margin:2px 0 6px;cursor:pointer}.lx:hover{color:#a33;border-color:#e0b0b0}
.ls .vr{margin:4px 0}.ls .vr span{margin-left:8px;color:#777;font-weight:normal}.ls .note{margin:4px 0}
</style></head><body class="notr">
<h1>C++ — вопросы УМКД (темы 1–15) и тесты к ним</h1>
<div class="sub">Нажми на вопрос УМКД — откроются тесты к нему: сначала <b>база</b>, потом <b>доп</b>, <b>придумано</b> — там, где в тестах ничего нет. Тесты на английском, перевод появляется после ответа. Выбирай ответ — сразу скажет, верно или нет, и покажет «почему». Под каждой темой — «Другие тесты по теме»: все остальные тесты библиотеки по этой теме (база и доп), по 10 штук. 🔍 Лупа: задержи курсор на английском слове 3 секунды — всплывёт перевод.</div>
<div class="bar"><a href="./" style="color:#1a4f80;text-decoration:none;font-weight:bold">← ООП курс</a><button id="all">Раскрыть всё</button><button id="none">Свернуть всё</button><button id="reset">Сбросить ответы</button>
<label><input type="checkbox" id="trb"> Перевод сразу</label><label><input type="checkbox" id="lp" checked> 🔍 Лупа (3 с)</label><label><input type="checkbox" id="show"> Показать ответы</label><span id="score"></span></div>
<div class="toc">''' + ''.join(toc) + '</div>' + ''.join(body) + '''
<div class="dr-bg"></div><div class="dr" aria-hidden="true"><div class="dh"><b>📖 Пояснение</b><button data-back hidden>← Назад</button><button data-close>✕ Закрыть (Esc)</button></div><div class="db"></div></div>
<script>var DICT=''' + DICT + ''';var LEC=''' + LECJS + ''';</script>
<script>
(function(){
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var ok=0,all=0;function sc(){$('#score').textContent=all?('Верно '+ok+' из '+all):''}
function shuffle(ol){var li=$$('li',ol);for(var i=li.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=li[i];li[i]=li[j];li[j]=t}li.forEach(function(x,i){x.setAttribute('data-n',(i+1)+'.');ol.appendChild(x)})}
$$('ol.v').forEach(shuffle);
$$('.box').forEach(function(b){var ts=$$(':scope > .t',b);if(ts.length<=10)return;ts.slice(10).forEach(function(t){t.classList.add('hid')});
 var m=document.createElement('button');m.className='more';b.appendChild(m);
 function lab(){var h=$$(':scope > .t.hid',b).length;m.textContent='Показать ещё '+Math.min(10,h)+' (осталось '+h+' из '+ts.length+')';m.hidden=!h}
 m.onclick=function(){$$(':scope > .t.hid',b).slice(0,10).forEach(function(t){t.classList.remove('hid')});lab()};lab()});
document.addEventListener('click',function(e){var x=e.target.closest('.tq .tag,summary .cnt');if(x){e.preventDefault();if(x.classList.contains('cnt'))openU(x.closest('li[data-u]').getAttribute('data-u'));else{var hb=$('[data-h]',x.closest('.t'));if(hb&&!hb.disabled)hb.click();else openT(x.closest('.t'))}return}var li=e.target.closest('ol.v li');if(!li)return;var ol=li.parentNode;if(ol.classList.contains('done'))return;
 ol.classList.add('done');var t=ol.parentNode,r=$('.res',t),g=li.hasAttribute('data-ok');t.classList.add('ans');all++;
 if(g){ok++;r.className='res ok';r.textContent='✓ Верно'}else{li.classList.add('bad');r.className='res no';r.textContent='✗ Неверно — правильный ответ выделен зелёным'}sc()});
$('#reset').onclick=function(){$$('ol.v').forEach(function(o){o.classList.remove('done');$$('li',o).forEach(function(l){l.classList.remove('bad')});shuffle(o)});$$('.t').forEach(function(t){t.classList.remove('ans')});$$('.res').forEach(function(r){r.className='res';r.textContent=''});ok=all=0;sc()};
var D=$$('details');$('#all').onclick=function(){D.forEach(function(d){d.open=true})};$('#none').onclick=function(){D.forEach(function(d){d.open=false})};
$('#trb').onchange=function(){document.body.classList.toggle('notr',!this.checked)};
$('#show').onchange=function(){document.body.classList.toggle('show',this.checked)};

/* ---- лупа: держишь курсор на английском слове 3 секунды — перевод ---- */
var CH=null;fetch('../data/cpp-chunks.json?v=1').then(function(q){return q.json()}).then(function(c){CH=c}).catch(function(){});var W=DICT.w,P=DICT.p,AREA='.tq, ol.v li, summary, h2, .toc a, .dr .dq, .dr .lec, .dr .vr',SKIP='.tr, pre, code, .tag, .cnt, .lupa-tip',DW=3000;
var SUF=[['ies','y'],['ied','y'],['es',''],['s',''],['ed',''],['ed','e'],['d',''],['ing',''],['ing','e'],['ly',''],['ily','y'],['er',''],['est',''],['ment',''],['ness','']];
function lem(w){w=w.toLowerCase();if(W[w])return w;if(/'s$/.test(w)&&W[w.slice(0,-2)])return w.slice(0,-2);
 for(var i=0;i<SUF.length;i++){var s=SUF[i];if(w.length-s[0].length<2||w.slice(-s[0].length)!==s[0])continue;var x=w.slice(0,-s[0].length)+s[1];if(W[x])return x;if(x.length>2&&x.slice(-1)===x.slice(-2,-1)&&W[x.slice(0,-1)])return x.slice(0,-1)}return null}
var PRE={t:'класс VCL',cl:'цвет',cr:'вид курсора',ss:'клавиша/кнопка (Shift-состояние)',ta:'выравнивание текста',ws:'состояние окна',bs:'стиль рамки',mb:'кнопка мыши',al:'выравнивание',po:'позиция'};
function parts(w){return w.match(/[A-Z]+(?=[A-Z][a-z])|[A-Z]?[a-z]+|[A-Z]+|\\d+/g)||[w]}
function look(w,text,a){var lw=w.toLowerCase(),low=text.toLowerCase(),best=null;
 Object.keys(P).forEach(function(p){if((' '+p+' ').indexOf(' '+lw+' ')<0&&p.split(/[ -]/).indexOf(lw)<0)return;var i=-1;while((i=low.indexOf(p,i+1))>=0){var o=(!i||!/[a-z]/.test(low[i-1]))&&!/[a-z]/.test(low[i+p.length]||'');if(o&&a>=i&&a<=i+p.length&&(!best||p.length>best.length))best=p}});
 if(best)return{w:best,tr:P[best][0],n:P[best][1]||''};
 var b=lem(w);if(b)return{w:w,b:b!==lw?b:'',tr:W[b][0],n:W[b][1]||''};
 var ps=parts(w);if(ps.length>1){var out=[],miss=0;ps.forEach(function(x,i){var y=lem(x);if(y)out.push(x+' — '+W[y][0].split(/[,;(|]/)[0].trim());else if(!i&&PRE[x.toLowerCase()])out.push(x+' — '+PRE[x.toLowerCase()]);else if(/^\\d+$/.test(x))out.push(x);else{miss++;out.push(x+' — ?')}});
  if(miss<ps.length)return{w:w,tr:out.join(' · '),n:'имя из C++ Builder, собрано из частей'}}
 return{w:w,tr:w.length<3?'имя в коде, не слово':'нет в словаре',n:'',none:1}}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function atPoint(x,y){var node,off;if(document.caretPositionFromPoint){var p=document.caretPositionFromPoint(x,y);if(!p)return null;node=p.offsetNode;off=p.offset}else if(document.caretRangeFromPoint){var r=document.caretRangeFromPoint(x,y);if(!r)return null;node=r.startContainer;off=r.startOffset}else return null;
 if(!node||node.nodeType!==3)return null;var el=node.parentElement;if(!el||!el.closest(AREA)||el.closest(SKIP))return null;
 var t=node.data,s=off,e=off,isW=function(c){return /[A-Za-z']/.test(c||'')};if(!isW(t[s])&&isW(t[s-1]))s=e=off-1;if(!isW(t[s]))return null;
 while(s>0&&isW(t[s-1]))s--;while(e<t.length&&isW(t[e]))e++;var w=t.slice(s,e).replace(/^'+|'+$/g,'');if(!/[A-Za-z]/.test(w))return null;
 var rg=document.createRange();rg.setStart(node,s);rg.setEnd(node,e);var rc=rg.getBoundingClientRect();if(x<rc.left-2||x>rc.right+2||y<rc.top-2||y>rc.bottom+2)return null;
 var box=el.closest(AREA),before=0,it=document.createTreeWalker(box,NodeFilter.SHOW_TEXT),n;while((n=it.nextNode())&&n!==node)before+=n.data.length;
 return{w:w,rc:rc,text:box.textContent,a:before+s}}
var tip=document.createElement('div'),hl=document.createElement('div'),ring=document.createElement('div');tip.className='lupa-tip';hl.className='lupa-hl';ring.className='lupa-ring';tip.hidden=hl.hidden=ring.hidden=true;document.body.appendChild(tip);document.body.appendChild(hl);document.body.appendChild(ring);
function hide(){tip.hidden=hl.hidden=ring.hidden=true}
function lupaCh(text,a,w,r,lem,W,esc,CH){/* слово + связка (кусок 2–8 слов, в котором стоит слово) из data/cpp-chunks.json */var o='',lw=w.toLowerCase();if(r.w&&/[ -]/.test(r.w)&&r.w.toLowerCase()!==lw){var b=lem(w),t0=b&&W[b]?String(W[b][0]).split(/[,;(|]/)[0].trim():'';if(t0)o+='<small class="lw">'+esc(w)+' — '+esc(t0)+'</small>'}if(!CH)return o;var re=/[A-Za-z0-9_][A-Za-z0-9_+#'\\u2019\\-]*(?:\\(\\))?/g,m,T=[],k=-1;while((m=re.exec(text))){T.push([m.index,m.index+m[0].length]);if(m.index<=a&&a<m.index+m[0].length)k=T.length-1}if(k<0)return o;var nm=function(s){return s.toLowerCase().replace(/[\\u2018\\u2019]/g,"'").replace(/[\\u201c\\u201d]/g,'"').replace(/`/g,'').replace(/\\s+/g,' ').trim()},ph=r.w?nm(r.w):'',bi=-1,bj=-1,bs='';for(var i=Math.max(0,k-7);i<=k;i++)for(var j=Math.max(k,i+1);j<T.length&&j-i<8;j++){var s=nm(text.slice(T[i][0],T[j][1]));if(CH[s]&&s!==ph&&(bi<0||j-i>bj-bi)){bi=i;bj=j;bs=s}}if(bi>=0)o+='<small class="nb">связка: <em>'+esc(text.slice(T[bi][0],T[bj][1]).replace(/\\s+/g,' '))+'</em> — '+esc(CH[bs])+'</small>';return o}
function tipShow(h){var r=look(h.w,h.text,h.a);tip.className='lupa-tip'+(r.none?' none':'');
 tip.innerHTML='<b>'+esc(r.w)+'</b>'+(r.b?'<i> → '+esc(r.b)+'</i>':'')+'<span>'+esc(r.tr)+'</span>'+(r.n?'<small>'+esc(r.n)+'</small>':'')+(r.none?'':lupaCh(h.text,h.a,h.w,r,lem,W,esc,CH));
 tip.hidden=hl.hidden=false;ring.hidden=true;hl.style.cssText='left:'+(h.rc.left-2)+'px;top:'+(h.rc.top-1)+'px;width:'+(h.rc.width+4)+'px;height:'+(h.rc.height+2)+'px';
 var tw=tip.offsetWidth,th=tip.offsetHeight,lx=Math.max(6,Math.min(innerWidth-tw-6,h.rc.left+h.rc.width/2-tw/2)),ty=h.rc.top-th-8;if(ty<6)ty=h.rc.bottom+8;tip.style.left=lx+'px';tip.style.top=ty+'px'}
var mx=0,my=0,raf=0,id='',T=0,R=0,on=true;
function stop(){clearTimeout(T);clearTimeout(R);T=R=0;id='';hide()}
function dwell(){if(!on)return stop();var h=atPoint(mx,my),k=h?h.w+'@'+h.a:'';if(k===id)return;stop();if(!h)return;id=k;
 R=setTimeout(function(){ring.style.left=(h.rc.right+3)+'px';ring.style.top=(h.rc.top-10)+'px';ring.hidden=false},800);
 T=setTimeout(function(){var g=atPoint(mx,my);if(!g||g.w+'@'+g.a!==id)return;tipShow(g)},DW)}
document.addEventListener('mousemove',function(e){mx=e.clientX;my=e.clientY;if(raf)return;raf=requestAnimationFrame(function(){raf=0;dwell()})},true);
addEventListener('scroll',stop,true);$('#lp').onchange=function(){on=this.checked;stop()};
/* ---- панель «Пояснение»: справа, на этой же странице ---- */
function inl(s){return esc(s).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\\*\\*(.+?)\\*\\*/g,'<b>$1</b>')}
function md(t){var o=[],L=String(t||'').split('\\n'),list=null,tb=null,i,m;
 function close(){if(list){o.push('</'+list+'>');list=null}if(tb){o.push('<div class="tw"><table>'+tb.map(function(r){return '<tr>'+r.map(function(c){return '<td>'+inl(c.trim())+'</td>'}).join('')+'</tr>'}).join('')+'</table></div>');tb=null}}
 for(i=0;i<L.length;i++){var l=L[i];
  if(/^\s*```/.test(l)){close();var b=[];i++;while(i<L.length&&!/^\s*```/.test(L[i]))b.push(L[i++]);o.push('<pre>'+esc(b.join('\\n'))+'</pre>');continue}
  if(/^\s*\|.*\|\s*$/.test(l)){if(list)close();tb=tb||[];if(!/^[\s|:\-]+$/.test(l))tb.push(l.trim().replace(/^\||\|$/g,'').split('|'));continue}
  if((m=l.match(/^\s*(?:[-•*]|(\d+)[.)])\s+(.+)/))){var k=m[1]?'ol':'ul';if(list!==k){close();o.push('<'+k+(m[1]&&m[1]!=='1'?' start="'+m[1]+'"':'')+'>');list=k}o.push('<li>'+inl(m[2])+'</li>');continue}
  close();
  if((m=l.match(/^!\[(.*?)\]\((.+?)\)/)))o.push('<p class="mut">['+esc(m[1])+']</p>');
  else if((m=l.match(/^!\s*(.+)/))){var e2=/^(Ловушка|Ошибка|Частая|Осторожно)/.test(m[1]),k2=/^(Коротко|Запомни)/.test(m[1]);o.push('<div class="note'+(e2?' e':k2?' k':'')+'">'+inl(m[1]).replace(/^([А-ЯЁ][^:*<]{2,30}):/,'<b>$1.</b>')+'</div>')}
  else if((m=l.match(/^#{2,4} (.+)/)))o.push('<h3>'+inl(m[1])+'</h3>');
  else if(l.trim())o.push('<p>'+inl(l)+'</p>')}
 close();return o.join('')}
var dr=$('.dr'),bg=$('.dr-bg'),db=$('.db',dr),hist=[];
function sec(k){var s=LEC.L[k];return s?'<h3 class="st">'+esc(s[0])+'</h3><div class="lec">'+md(s[1])+'</div>':''}
function show(h,keep){if(keep!==false&&dr.classList.contains('on'))hist.push(db.innerHTML);db.innerHTML=h;db.scrollTop=0;dr.classList.add('on');bg.classList.add('on');dr.setAttribute('aria-hidden','false');$('[data-back]',dr).hidden=!hist.length;stop()}
function shut(){dr.classList.remove('on');bg.classList.remove('on');dr.setAttribute('aria-hidden','true');hist=[];stop()}
function topicBtn(k){var n=k.split(':')[0];return '<button class="more2" data-all="'+n+'">📚 Вся лекция темы '+n+' здесь же</button>'}
function uHtml(key){var u=LEC.U[key]||{s:[],f:[]},li=$('li[data-u="'+key+'"]'),q=li?$('.hl',li).textContent:'';
 return '<p class="dq">'+esc(q)+'</p>'+(u.s.length?'<h4>Ответ на вопрос УМКД</h4>'+u.s.map(sec).join(''):'')+(LEC.M[key]?'<h4>Подробно простыми словами</h4><div class="lec">'+md(LEC.M[key])+'</div>':'')+(u.f.length?'<h4>Подробно в лекции</h4>'+u.f.map(sec).join(''):'')+topicBtn(key)}
function openU(key){show(uHtml(key))}
function openT(t){var id=t.getAttribute('data-q'),m=LEC.Q[id]||{},q=$('.tq',t).cloneNode(true);$$('.tag',q).forEach(function(x){x.remove()});
 var vs=$$('ol.v li',t).map(function(li){var c=li.cloneNode(true);$$('.tr',c).forEach(function(x){x.remove()});return{t:c.textContent.trim(),ok:li.hasAttribute('data-ok'),ru:(($('.tr',li)||{}).textContent||'').replace(/^\s*—\s*/,'')}});
 var wrong=vs.filter(function(v){return !v.ok}),right=vs.filter(function(v){return v.ok})[0];
 var h='<p class="dq">'+esc(q.textContent.trim())+'</p>'+(($('.tr',t)||{}).textContent?'<p class="dqr">'+esc($('.tr',t).textContent)+'</p>':'');
 h+='<h4>Разбор этого теста</h4>';
 if(right)h+='<div class="vr ok"><b>✓ '+esc(right.t)+'</b>'+(right.ru?'<span>'+esc(right.ru)+'</span>':'')+(m.w?'<p style="margin:4px 0 0">'+inl(m.w)+'</p>':'')+'</div>';
 var orig=[];$$('ol.v li',t).forEach(function(){});
 if(m.o){var ws=m.o;wrong.forEach(function(v,i){});}
 h+=wrongHtml(t,m);
 if(m.e)h+='<div class="lec">'+md(m.e.replace(/^Почему верно(?: \(по ключу\))?:\s*/,''))+'</div>';
 var li=t.closest('li[data-u]'),uk=li&&li.getAttribute('data-u'),u=uk&&LEC.U[uk];
 if(u&&u.s.length)h+='<h4>Ответ на вопрос УМКД: '+esc($('.hl',li).textContent)+'</h4>'+u.s.map(sec).join('');
 if(uk&&LEC.M[uk])h+='<h4>Подробно простыми словами</h4><div class="lec">'+md(LEC.M[uk])+'</div>';
 var f=[];if(m.l)f.push(m.l);if(u)u.f.forEach(function(k){if(f.indexOf(k)<0)f.push(k)});
 if(f.length)h+='<h4>Подробно в лекции</h4>'+f.slice(0,2).map(sec).join('');
 var tn=t.closest('section').id.slice(1);h+=topicBtn(tn+':0');show(h,false);hist=[];$('[data-back]',dr).hidden=true}
function wrongHtml(t,m){if(!m.o)return '';var src=$$('ol.v li',t).slice().sort(function(a,b){return (+a.getAttribute('data-k'))-(+b.getAttribute('data-k'))});
 return src.filter(function(li){return !li.hasAttribute('data-ok')}).map(function(li){var k=+li.getAttribute('data-k'),c=li.cloneNode(true),ru=$('.tr',c);$$('.tr',c).forEach(function(x){x.remove()});var w=m.o[k-1]||'';
  return '<div class="vr"><b>✗ '+esc(c.textContent.trim())+'</b>'+(ru?'<span>'+esc(ru.textContent.replace(/^\s*—\s*/,''))+'</span>':'')+(w?'<p style="margin:4px 0 0">'+inl(w.replace(/^!/,''))+'</p>':'')+'</div>'}).join('')}
dr.addEventListener('click',function(e){var a=e.target.closest('[data-all]');if(a){var n=a.getAttribute('data-all'),h='<p class="dq">Лекция: тема '+n+'</p>';Object.keys(LEC.L).forEach(function(k){if(k.split(':')[0]===n)h+=sec(k)});show(h)}});
$('[data-close]',dr).onclick=shut;bg.onclick=shut;
$('[data-back]',dr).onclick=function(){if(!hist.length)return;db.innerHTML=hist.pop();db.scrollTop=0;$('[data-back]',dr).hidden=!hist.length};
addEventListener('keydown',function(e){if(e.key==='Escape'&&dr.classList.contains('on'))shut()});
''' + open(sys.argv[0].replace('umkd.py', 'ladder.js'), encoding='utf-8').read() + '''
})();
</script></body></html>'''

open(sys.argv[2], 'w', encoding='utf-8').write(page)
miss = [i for _, _, qs in T for _, ids in qs for i in (ids.split() if ids else []) if i not in Q]
print('missing', miss, 'used', len(used))
for n, _, _ in T:
    o = [q for q in Q.values() if q['t'] == n and q['id'] not in used]
    print(n, 'other', len(o), 'base', sum(1 for q in o if q.get('base')))
