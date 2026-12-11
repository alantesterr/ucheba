/* 📗 Курс ООП — дополнения: задачи из СРС/лаб УМКД и темы, которые часто встречаются в тестах
   (мышь, свойства компонентов, Memo и буфер обмена, диалоги, StatusBar, иерархия VCL, Book, Dog/Cat). */
(function () {
  'use strict';
  var H = function (c) { return OOPC.hlc(c); }, CH = window.OOP_CHAPTERS, CONS = window.OOP_CONS, F1 = window.OOP_F1;
  var C = function (n) { return CH.filter(function (x) { return x.n === n; })[0]; };
  var more = function (n, html) { var c = C(n), old = c.theory; c.theory = function () { return old() + html; }; };
  var tbl = function (head, rows) { return '<table class="t"><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr>' + rows.map(function (r) { return '<tr>' + r.map(function (x, i) { return '<td>' + (i ? x : '<b>' + x + '</b>') + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>'; };

  C(7).tasks[0].hint = 'Меняется цвет <b>формы</b>, а не кнопки: в обработчике пиши <code>Color = clRed;</code> (или <code>Form1-&gt;Color = clRed;</code>). Хочешь покрасить саму кнопку — <code>Button1-&gt;Color = clRed;</code>: в тренажёре она покрасится, но внизу будет предупреждение — в настоящем Builder 6 такая строка не скомпилируется (у TButton цвет закрыт). Цвет можно выбрать и в Object Inspector: выдели форму → Color → список.';
  /* ===== 7: СРС — Dog, Poodle, Cat ===== */
  C(7).tasks.push({
    title: 'СРС: Dog, Poodle, Cat', cond: 'Задание из УМКД (СРС к теме 7) — все 4 принципа на одном примере. Консоль.<br>1) Класс <b>Animal</b> с <code>virtual void make_sound()</code>.<br>2) <b>Dog : public Animal</b> — private-поле <b>name</b> + <code>get_name()</code> / <code>set_name()</code> (инкапсуляция); <code>perform_action()</code> вызывает private-методы <code>walk()</code> и <code>fetch()</code> (абстракция); make_sound() → «Woof».<br>3) <b>Poodle : public Dog</b> — своё поле coat_type и метод does_grooming() (наследование).<br>4) <b>Cat : public Animal</b> — make_sound() → «Meow» (полиморфизм).',
    en: 'Create a Dog class with name and breed, make name private with get_name()/set_name(), perform_action() calls private walk()/fetch(); Poodle inherits from Dog; Dog and Cat override make_sound().',
    project: CONS(),
    checks: [
      ['class Animal с virtual make_sound()', function (P, K) { return K.code(P, /class\s+Animal[\s\S]*virtual\s+void\s+make_sound/); }],
      ['Dog : public Animal, name в private, get_name/set_name', function (P, K) { return K.code(P, /class\s+Dog\s*:\s*public\s+Animal/) && K.code(P, /get_name/) && K.code(P, /set_name/); }],
      ['perform_action() вызывает walk() и fetch()', function (P, K) { return K.code(P, /perform_action[\s\S]*walk\s*\(\s*\)[\s\S]*fetch\s*\(\s*\)|perform_action[\s\S]*fetch\s*\(\s*\)[\s\S]*walk\s*\(\s*\)/); }],
      ['Poodle : public Dog', function (P, K) { return K.code(P, /class\s+Poodle\s*:\s*public\s+Dog/); }],
      ['Cat : public Animal', function (P, K) { return K.code(P, /class\s+Cat\s*:\s*public\s+Animal/); }],
      ['Вызов через указатель Animal* → разные звуки', function (P, K) { return K.code(P, /Animal\s*\*/) && K.code(P, /->\s*make_sound\s*\(/); }],
      ['Запусти F9', function (P, K, ran) { return ran; }]
    ],
    sol: '#include <string>\nclass Animal\n{\npublic:\n    virtual void make_sound() { cout << "..." << endl; }\n};\n\nclass Dog : public Animal\n{\nprivate:\n    string name;                       // инкапсуляция\n    void walk()  { cout << name << " walks" << endl; }\n    void fetch() { cout << name << " fetches the ball" << endl; }\nprotected:\n    string breed;\npublic:\n    Dog(string n, string b) { name = n; breed = b; }\n    string get_name() { return name; }\n    void set_name(string n) { if (n != "") name = n; }\n    void perform_action() { walk(); fetch(); }   // абстракция: детали спрятаны\n    void make_sound() { cout << name << ": Woof!" << endl; }\n};\n\nclass Poodle : public Dog                 // наследование\n{\n    string coat_type;\npublic:\n    Poodle(string n) : Dog(n, "Poodle") { coat_type = "curly"; }\n    void does_grooming() { cout << get_name() << " gets a " << coat_type << " haircut" << endl; }\n};\n\nclass Cat : public Animal\n{\npublic:\n    void make_sound() { cout << "Cat: Meow!" << endl; }   // полиморфизм\n};\n\nint main(int argc, char* argv[])\n{\n    Dog d("Buddy", "Golden Retriever");\n    d.set_name("Rex");\n    d.perform_action();\n    Poodle p("Fifi");\n    p.does_grooming();\n    Animal *a[3];\n    a[0] = &d; a[1] = &p; a[2] = new Cat();\n    for (int i = 0; i < 3; i++)\n        a[i]->make_sound();\n    getch();\n    return 0;\n}',
    solNote: 'Инкапсуляция — private name + get/set. Абстракция — perform_action() скрывает walk/fetch. Наследование — Poodle от Dog. Полиморфизм — make_sound() через Animal*.'
  });

  /* ===== 8: static + объекты в функции + взаимодействие ===== */
  C(8).tasks.push({
    title: 'Car: static-счётчик и сравнение', cond: 'Консоль. Класс <b>Car</b> (private: brand, speed). <b>static</b>-поле <code>count</code> — сколько машин создано (увеличивай в конструкторе). Методы: <code>speedUp(int)</code>, <code>slowDown(int)</code> (не ниже 0), <code>bool faster(Car other)</code> — объект получает другой объект. В main создай 3 машины, сравни две и выведи <code>Car::count</code>.',
    en: 'Create a class Car. Fields: brand, year, speed. Methods: set car data, increase speed, decrease speed (not below 0), display car information.',
    project: CONS(),
    checks: [
      ['static int count; в классе', function (P, K) { return K.code(P, /static\s+int\s+count\s*;/); }],
      ['Определение снаружи: int Car::count = 0;', function (P, K) { return K.code(P, /int\s+Car\s*::\s*count\s*=\s*0/); }],
      ['slowDown не даёт уйти ниже 0', function (P, K) { return K.code(P, /slowDown[\s\S]*if\s*\(/); }],
      ['Метод получает объект Car (faster / compare)', function (P, K) { return K.code(P, /\w+\s*\(\s*(const\s+)?Car\s*&?\s*\w+\s*\)/); }],
      ['Вывод Car::count', function (P, K) { return K.code(P, /Car\s*::\s*count/) && K.code(P, /cout[^;]*count/); }],
      ['Запусти F9', function (P, K, ran) { return ran; }]
    ],
    sol: '#include <string>\nclass Car\n{\nprivate:\n    string brand;\n    int speed;\npublic:\n    static int count;                       // общее для всех машин\n    Car(string b) { brand = b; speed = 0; count++; }\n    void speedUp(int v) { speed += v; }\n    void slowDown(int v) { speed -= v; if (speed < 0) speed = 0; }\n    bool faster(Car other) { return speed > other.speed; }   // доступ к private другого объекта того же класса\n    void show() { cout << brand << ": " << speed << " km/h" << endl; }\n};\nint Car::count = 0;\n\nint main(int argc, char* argv[])\n{\n    Car a("BMW"), b("Lada"), c("Kia");\n    a.speedUp(90); b.speedUp(60); b.slowDown(100);\n    a.show(); b.show();\n    if (a.faster(b)) cout << "BMW is faster" << endl;\n    cout << "Cars created: " << Car::count << endl;\n    getch();\n    return 0;\n}'
  });

  /* ===== 10: открыть форму разными способами ===== */
  C(10).tasks.push({
    title: 'СРС: Form2 — Show, ShowModal и Visible', cond: 'Задание из УМКД (СРС к теме 10): «открыть вторую форму стандартным методом и без него». На Form1 три кнопки: <b>«Show»</b> — <code>Form2-&gt;Show()</code>, <b>«ShowModal»</b> — <code>Form2-&gt;ShowModal()</code>, <b>«Visible»</b> — <code>Form2-&gt;Visible = true</code>. На Form2 кнопка «Спрятать» — <code>Hide()</code>. Сравни: при ShowModal по Form1 щёлкнуть нельзя.',
    project: F1(330, 160, 'Главная'),
    checks: [
      ['Form1: 3 кнопки, есть Form2 и #include "Unit2.h"', function (P, K) { return K.has(P, 'TButton', 3, 'Form1') && K.forms(P, 2) && /#include\s*"Unit2\.h"/.test(P.units.Unit1); }],
      ['Form2->Show()', function (P, K) { return K.code(P, /Form2\s*->\s*Show\s*\(/); }],
      ['Form2->ShowModal()', function (P, K) { return K.code(P, /Form2\s*->\s*ShowModal\s*\(/); }],
      ['Form2->Visible = true', function (P, K) { return K.code(P, /Form2\s*->\s*Visible\s*=\s*true/); }],
      ['На Form2 Hide()', function (P) { return /Hide\s*\(\s*\)/.test(P.units.Unit2 || ''); }],
      ['Запусти и сравни', function (P, K, ran) { return ran; }]
    ],
    sol: '//===== Unit1.cpp =====\n#include "Unit2.h"\nvoid __fastcall TForm1::Button1Click(TObject *Sender)\n{\n    Form2->Show();            // немодально: обе формы работают\n}\nvoid __fastcall TForm1::Button2Click(TObject *Sender)\n{\n    Form2->ShowModal();       // модально: Form1 ждёт\n}\nvoid __fastcall TForm1::Button3Click(TObject *Sender)\n{\n    Form2->Visible = true;    // «без метода» — через свойство\n}\n//===== Unit2.cpp =====\nvoid __fastcall TForm2::Button1Click(TObject *Sender)\n{\n    Hide();                   // спрятать (объект остаётся жить)\n}'
  });

  /* ===== 11: компоненты, мышь, жизнь формы ===== */
  more(11, '<div class="sec"><h3>Свойства компонентов, которые спрашивают на тестах</h3>' +
    tbl(['Компонент', 'Свойство', 'Что делает'], [
      ['TButton', 'Caption, Enabled, Visible', 'текст; доступна ли (серая при false); видна ли'],
      ['TButton', 'Default / Cancel', 'нажимается по Enter / по Esc'],
      ['TButton', 'Font, ParentFont', 'шрифт текста; true — взять шрифт формы'],
      ['TEdit', 'Text, MaxLength', 'текст; максимум символов (0 — без ограничения)'],
      ['TEdit', 'PasswordChar', 'символ вместо букв (например *) — поле пароля'],
      ['TEdit', 'ReadOnly', 'текст видно и можно выделить, но нельзя менять с клавиатуры (кодом — можно)'],
      ['TEdit, TButton', 'TabOrder', 'порядок перехода по клавише Tab'],
      ['TLabel', 'Caption, AutoSize', 'текст; true — размер сам подстраивается под текст (Width/Height игнорируются)'],
      ['TLabel', 'Transparent, Alignment', 'прозрачный фон; выравнивание taLeftJustify / taCenter / taRightJustify'],
      ['любой', 'Left, Top, Width, Height', 'позиция от левого/верхнего края формы и размер'],
      ['любой', 'Cursor', 'вид курсора над компонентом: crHandPoint, crIBeam, crCross, crHourGlass…'],
      ['любой', 'Hint + ShowHint', 'всплывающая подсказка (ShowHint = true)']]) +
    '<div class="trap">Высота TEdit фиксирована шрифтом — Height = 100 игнорируется. У TButton и TLabel нет Text, у них Caption. ReadOnly есть у TEdit/TMemo, а не у кнопки.</div>' +
    '<h3>Мышь: OnMouseMove, OnMouseDown, OnMouseUp</h3>' + H('void __fastcall TForm1::Button1MouseMove(TObject *Sender, TShiftState Shift, int X, int Y)\n{\n    // X, Y — координаты мыши ОТ ЛЕВОГО ВЕРХНЕГО УГЛА самого компонента (0..Width-1)\n    Label1->Caption = "X=" + IntToStr(X) + " Y=" + IntToStr(Y);\n    if (Shift.Contains(ssLeft))      // зажата левая кнопка мыши\n        Label1->Font->Color = clRed;\n    if (Shift.Contains(ssShift))     // зажата клавиша Shift\n        Label1->Caption = "Shift!";\n    Button1->Cursor = crHandPoint;   // курсор «рука»\n}') +
    '<ul><li><b>OnMouseMove</b> вызывается снова и снова, пока мышь движется над компонентом.</li><li><b>Shift</b> — набор: ssShift, ssCtrl, ssAlt (клавиши), ssLeft, ssRight, ssMiddle (кнопки мыши). Проверка: <code>Shift.Contains(ssLeft)</code>.</li><li>Если кнопка шириной 100 — X будет от 0 до 99.</li><li>Перетаскивание: в OnMouseMove при зажатой левой кнопке <code>Button1-&gt;Left = Button1-&gt;Left + X - x0;</code></li><li>Один обработчик на несколько компонентов — кто вызвал, узнаём через <code>Sender</code>: <code>if (Sender == Edit1)</code> или <code>dynamic_cast&lt;TEdit*&gt;(Sender)</code>.</li><li>Подсветка: в Builder 6 у стандартной TButton цвет поменять нельзя, поэтому подсвечивают Panel/Label (<code>Panel1-&gt;Color = clYellow</code>) или меняют <code>Font-&gt;Color</code>. В тестах «правильным» считают <code>Button1-&gt;Color = clYellow;</code> — это общий ответ про свойство Color.</li></ul></div>' +
    '<div class="sec"><h3>Жизнь формы: порядок событий и OnClose</h3><div class="life"><span>конструктор</span><i>→</i><span>OnCreate</span><i>→</i><span>OnShow</span><i>→</i><span>OnActivate</span><i>→</i><span>OnPaint</span><i>… работа …</i><span>OnCloseQuery / OnClose</span><i>→</i><span>OnDestroy</span></div>' +
    H('void __fastcall TForm1::FormClose(TObject *Sender, TCloseAction &Action)\n{\n    if (Application->MessageBox("Выйти?", "Вопрос", MB_YESNO) == IDNO)\n        Action = caNone;     // отменить закрытие\n    // caHide — спрятать, caFree — уничтожить, caMinimize — свернуть\n}') + '</div>');

  C(11).tasks.push({
    title: 'Мышь: координаты, подсветка, курсор', cond: 'Форма с <b>Panel1</b> (Caption «Наведи мышь») и <b>Label1</b>. Событие <b>OnMouseMove</b> у Panel1: показывать координаты X и Y в Label1 и красить панель в <code>clYellow</code>; если зажата левая кнопка (<code>Shift.Contains(ssLeft)</code>) — в <code>clRed</code>. В Object Inspector у Panel1 поставь <b>Cursor = crHandPoint</b>, <b>Hint</b> = «Это панель», <b>ShowHint = true</b>. OnMouseMove у формы возвращает панели цвет <code>clBtnFace</code>.',
    project: F1(360, 210, 'Мышь'),
    checks: [
      ['Panel1 и Label1 на форме', function (P, K) { return K.has(P, 'TPanel') && K.has(P, 'TLabel'); }],
      ['У Panel1 событие OnMouseMove', function (P, K) { return K.ev(P, 'TPanel', 'OnMouseMove'); }],
      ['Координаты: IntToStr(X) и IntToStr(Y)', function (P, K) { return K.code(P, /IntToStr\s*\(\s*X\s*\)/) && K.code(P, /IntToStr\s*\(\s*Y\s*\)/); }],
      ['Shift.Contains(ssLeft)', function (P, K) { return K.code(P, /Shift\s*\.\s*Contains\s*\(\s*ssLeft\s*\)/); }],
      ['Cursor = crHandPoint и ShowHint = true (Object Inspector)', function (P, K) { return K.prop(P, 'TPanel', 'Cursor', /crHandPoint/) && K.prop(P, 'TPanel', 'ShowHint', /true/); }],
      ['У формы OnMouseMove (сброс цвета)', function (P) { return !!(P.forms[0].events || {}).OnMouseMove; }],
      ['Запусти и поводи мышью', function (P, K, ran) { return ran; }]
    ],
    hint: 'Событие формы: выдели форму (щёлкни по пустому месту) → Events → OnMouseMove. Цвет панели можно менять (это TPanel), а у кнопки — нет.',
    sol: 'void __fastcall TForm1::Panel1MouseMove(TObject *Sender, TShiftState Shift, int X, int Y)\n{\n    Label1->Caption = "X = " + IntToStr(X) + ",  Y = " + IntToStr(Y);\n    if (Shift.Contains(ssLeft))\n        Panel1->Color = clRed;\n    else\n        Panel1->Color = clYellow;\n}\n//---------------------------------------------------------------------------\nvoid __fastcall TForm1::FormMouseMove(TObject *Sender, TShiftState Shift, int X, int Y)\n{\n    Panel1->Color = clBtnFace;      // мышь ушла с панели на форму\n}'
  }, {
    title: 'Окно входа: PasswordChar, MaxLength, Default', cond: 'Форма входа: Edit1 — логин (<b>MaxLength = 10</b>), Edit2 — пароль (<b>PasswordChar = *</b>), кнопка «Войти» (<b>Default = true</b> — срабатывает по Enter), кнопка «Отмена» (<b>Cancel = true</b> — по Esc, закрывает форму). При верной паре admin / 1234 — <code>ShowMessage("Добро пожаловать")</code>, иначе Label1 красным «Неверный пароль», поле пароля очистить и <code>SetFocus()</code>. После 3 ошибок — кнопка «Войти» <code>Enabled = false</code>.',
    project: F1(300, 170, 'Вход'),
    checks: [
      ['2 Edit, 2 Button, Label', function (P, K) { return K.has(P, 'TEdit', 2) && K.has(P, 'TButton', 2) && K.has(P, 'TLabel'); }],
      ['PasswordChar = * у поля пароля', function (P, K) { return K.prop(P, 'TEdit', 'PasswordChar', /^\*$/); }],
      ['MaxLength у логина', function (P, K) { return K.prop(P, 'TEdit', 'MaxLength', /^[1-9]\d*$/); }],
      ['Default = true и Cancel = true у кнопок', function (P, K) { return K.prop(P, 'TButton', 'Default', /true/) && K.prop(P, 'TButton', 'Cancel', /true/); }],
      ['Красный текст: Font->Color = clRed', function (P, K) { return K.code(P, /Font\s*->\s*Color\s*=\s*clRed/); }],
      ['SetFocus() и Enabled = false', function (P, K) { return K.code(P, /SetFocus\s*\(\s*\)/) && K.code(P, /Enabled\s*=\s*false/); }],
      ['Запусти и проверь', function (P, K, ran) { return ran; }]
    ],
    sol: 'int errors = 0;\n\nvoid __fastcall TForm1::Button1Click(TObject *Sender)      // Войти\n{\n    if (Edit1->Text == "admin" && Edit2->Text == "1234")\n        ShowMessage("Добро пожаловать");\n    else\n    {\n        errors++;\n        Label1->Font->Color = clRed;\n        Label1->Caption = "Неверный пароль (" + IntToStr(errors) + ")";\n        Edit2->Clear();\n        Edit2->SetFocus();\n        if (errors >= 3) Button1->Enabled = false;\n    }\n}\n//---------------------------------------------------------------------------\nvoid __fastcall TForm1::Button2Click(TObject *Sender)      // Отмена\n{\n    Close();\n}'
  }, {
    title: 'Жизнь формы: журнал событий', cond: 'Memo1 на форме. Создай обработчики <b>OnCreate, OnShow, OnActivate, OnResize, OnClick</b> формы — каждый пишет своё имя в Memo1 (<code>Memo1-&gt;Lines-&gt;Add("OnShow")</code>). <b>OnClose</b> спрашивает «Выйти?» через MessageBox и при «Нет» ставит <code>Action = caNone</code>. Кнопка «Шире» делает <code>Width = Width + 40</code> (срабатывает OnResize). Запусти и посмотри порядок.',
    project: F1(320, 220, 'События формы'),
    checks: [
      ['Memo и кнопка', function (P, K) { return K.has(P, 'TMemo') && K.has(P, 'TButton'); }],
      ['События формы: OnCreate, OnShow, OnActivate, OnResize', function (P) { var e = P.forms[0].events || {}; return e.OnCreate && e.OnShow && e.OnActivate && e.OnResize; }],
      ['OnClose с Action = caNone', function (P, K) { return K.code(P, /Action\s*=\s*caNone/); }],
      ['Width = Width + …', function (P, K) { return K.code(P, /Width\s*=\s*Width\s*\+/); }],
      ['Запусти и закрой окно', function (P, K, ran) { return ran; }]
    ],
    sol: 'void __fastcall TForm1::FormCreate(TObject *Sender)   { Memo1->Lines->Clear(); Memo1->Lines->Add("1. OnCreate"); }\nvoid __fastcall TForm1::FormShow(TObject *Sender)     { Memo1->Lines->Add("2. OnShow"); }\nvoid __fastcall TForm1::FormActivate(TObject *Sender) { Memo1->Lines->Add("3. OnActivate"); }\nvoid __fastcall TForm1::FormResize(TObject *Sender)   { Memo1->Lines->Add("OnResize: " + IntToStr(Width)); }\nvoid __fastcall TForm1::FormClick(TObject *Sender)    { Memo1->Lines->Add("OnClick по форме"); }\nvoid __fastcall TForm1::FormClose(TObject *Sender, TCloseAction &Action)\n{\n    if (Application->MessageBox("Выйти?", "Вопрос", MB_YESNO) == IDNO)\n        Action = caNone;\n}\nvoid __fastcall TForm1::Button1Click(TObject *Sender) { Width = Width + 40; }'
  });

  /* ===== 12: иерархия VCL в коде, множественное наследование ===== */
  more(12, '<div class="sec"><h3>Множественное наследование и виды наследования</h3>' + H('class Printer { public: void print() { cout << "print" << endl; } };\nclass Scanner { public: void scan()  { cout << "scan"  << endl; } };\nclass MFU : public Printer, public Scanner { };     // множественное: два родителя\n\nclass A { public: int x; protected: int y; private: int z; };\nclass B : public A    { };   // x — public,    y — protected, z — недоступен\nclass C : protected A { };   // x — protected, y — protected, z — недоступен\nclass D : private A   { };   // x — private,   y — private,   z — недоступен') +
    '<h3>Иерархия VCL — проверяем кодом (СРС к теме 12)</h3>' + H('TClass c = Edit1->ClassType();          // класс объекта\nwhile (c != NULL)\n{\n    Memo1->Lines->Add(c->ClassName());   // TEdit, TCustomEdit, TWinControl, TControl, TComponent, TPersistent, TObject\n    c = c->ClassParent();               // переходим к родителю\n}') +
    '<p><b>TObject</b> — корень всех классов VCL: даёт ClassName(), ClassParent(), InheritsFrom(), Free() — управление памятью и RTTI (информация о типе во время работы).</p>' +
    '<h4>Контейнеры и создание компонентов кодом</h4><p>TPanel, TGroupBox, TPageControl — <b>контейнеры</b>: компоненты внутри них двигаются и прячутся вместе с ними. Родителя задаёт свойство <b>Parent</b>, владельца (кто удалит) — <b>Owner</b> в конструкторе.</p>' +
    H('TButton *b = new TButton(this);   // Owner — форма (удалит кнопку вместе с собой)\nb->Parent = Panel1;               // Parent — где кнопку видно (контейнер)\nb->Left = 8;  b->Top = 8;\nb->Caption = "Я из кода";\nb->OnClick = Button1Click;        // назначили обработчик кодом\n// удалить: delete b;  (или b->Free();)') + '</div>');
  C(12).tasks.push({
    title: 'СРС: родословная VCL и кнопки из кода', cond: 'Задание СРС к теме 12. На форме: <b>Edit1</b>, <b>Memo1</b>, контейнер <b>GroupBox1</b> (или Panel1) и кнопки «Родители», «Добавить», «Удалить».<br>«Родители» — в Memo1 вывести цепочку классов Edit1 до TObject (<code>ClassType()</code>, <code>ClassParent()</code>, <code>ClassName()</code>).<br>«Добавить» — создать кнопку <code>new TButton(this)</code> внутри контейнера (<code>Parent = GroupBox1</code>), каждая следующая ниже предыдущей.<br>«Удалить» — удалить последнюю созданную (<code>delete</code>).',
    project: F1(420, 260, 'Иерархия VCL'),
    checks: [
      ['Edit, Memo, GroupBox или Panel, 3 кнопки', function (P, K) { return K.has(P, 'TEdit') && K.has(P, 'TMemo') && (K.has(P, 'TGroupBox') || K.has(P, 'TPanel')) && K.has(P, 'TButton', 3); }],
      ['ClassParent() в цикле', function (P, K) { return K.code(P, /ClassParent\s*\(\s*\)/) && K.code(P, /while|for/); }],
      ['ClassName()', function (P, K) { return K.code(P, /ClassName\s*\(\s*\)/); }],
      ['new TButton(this) и ->Parent =', function (P, K) { return K.code(P, /new\s+TButton\s*\(\s*this\s*\)/) && K.code(P, /->\s*Parent\s*=/); }],
      ['delete созданной кнопки', function (P, K) { return K.code(P, /\bdelete\s+\w+/); }],
      ['Запусти и проверь', function (P, K, ran) { return ran; }]
    ],
    sol: 'TButton *btn[20];\nint n = 0;\n\nvoid __fastcall TForm1::Button1Click(TObject *Sender)       // Родители\n{\n    Memo1->Lines->Clear();\n    TClass c = Edit1->ClassType();\n    while (c != NULL)\n    {\n        Memo1->Lines->Add(c->ClassName());\n        c = c->ClassParent();\n    }\n}\n//---------------------------------------------------------------------------\nvoid __fastcall TForm1::Button2Click(TObject *Sender)       // Добавить\n{\n    if (n >= 4) return;\n    TButton *b = new TButton(this);\n    b->Parent = GroupBox1;\n    b->Left = 10;\n    b->Top = 18 + n * 28;\n    b->Caption = "Кнопка " + IntToStr(n + 1);\n    btn[n] = b;\n    n++;\n}\n//---------------------------------------------------------------------------\nvoid __fastcall TForm1::Button3Click(TObject *Sender)       // Удалить\n{\n    if (n == 0) return;\n    n--;\n    delete btn[n];\n}'
  });

  /* ===== 13: Book (СРС) + конструктор копирования ===== */
  more(13, '<div class="sec"><h3>Конструктор копирования — пример</h3>' + H('class Point\n{\n    int x, y;\npublic:\n    Point(int a, int b) { x = a; y = b; cout << "ctor" << endl; }\n    Point(const Point &p) { x = p.x; y = p.y; cout << "copy ctor" << endl; }   // копирования\n    ~Point() { cout << "dtor" << endl; }\n};\nvoid show(Point p) { }        // по значению → вызовется copy ctor\n\nPoint a(1, 2);   // ctor\nPoint b = a;     // copy ctor\nshow(a);         // copy ctor, а при выходе из show — dtor копии') +
    '<h4>СРС: абстрактный класс</h4><p>Задание УМКД: «класс с конструктором, int-полем и методом, меняющим поле; посмотреть, что меняется, если члены в public / private / protected». Абстрактным класс делает чисто виртуальный метод <code>virtual void f() = 0;</code> — объект такого класса создать нельзя (ошибка E2352), только наследника.</p></div>');
  C(13).tasks.push({
    title: 'СРС: класс Book (библиотека)', cond: 'Задание СРС к теме 13. Класс <b>Book</b>: private <code>title, author, publicationYear, isbn, isAvailable</code>.<br><b>Конструктор по умолчанию</b>: "Unknown", год 0, доступна. <b>С параметрами</b>: title, author, year, isbn.<br>Геттеры <code>getTitle() const</code> и т.д. Сеттер <code>setPublicationYear</code> — только 1000…2025, иначе сообщение об ошибке.<br><code>displayBookInfo()</code> — всё + «Available» / «Checked Out». <code>checkOut()</code> и <code>returnBook()</code> с проверкой текущего состояния.<br>В main — 3 книги (оба конструктора), выдать уже выданную, вернуть уже возвращённую, неверный год.',
    en: 'Create a class named Book to model a physical book… default and parameterized constructors, const getters, setters with validation, displayBookInfo(), checkOut(), returnBook().',
    project: CONS(),
    checks: [
      ['Конструктор Book() с "Unknown"', function (P, K) { return K.code(P, /Book\s*\(\s*\)[\s\S]*Unknown/); }],
      ['Конструктор с параметрами', function (P, K) { return K.code(P, /Book\s*\(\s*(const\s+)?(string|AnsiString)/); }],
      ['const-геттеры (getTitle() const)', function (P, K) { return K.code(P, /getTitle\s*\(\s*\)\s*const/); }],
      ['setPublicationYear с проверкой 1000…', function (P, K) { return K.code(P, /setPublicationYear[\s\S]*1000/); }],
      ['checkOut и returnBook с if по isAvailable', function (P, K) { return K.code(P, /checkOut[\s\S]*if\s*\(\s*!?\s*isAvailable/) && K.code(P, /returnBook/); }],
      ['3 объекта Book', function (P, K) { return (K.all(P).match(/\bBook\s+\w+\s*[;(]/g) || []).length >= 3 || K.code(P, /Book\s+\w+\s*(\([^)]*\))?\s*,\s*\w+[\s\S]*,\s*\w+/); }],
      ['Запусти F9', function (P, K, ran) { return ran; }]
    ],
    sol: '#include <string>\nclass Book\n{\nprivate:\n    string title, author, isbn;\n    int publicationYear;\n    bool isAvailable;\npublic:\n    Book() { title = "Unknown"; author = "Unknown"; isbn = "Unknown"; publicationYear = 0; isAvailable = true; }\n    Book(string t, string a, int y, string i) { title = t; author = a; isbn = i; publicationYear = 0; isAvailable = true; setPublicationYear(y); }\n    string getTitle() const { return title; }\n    string getAuthor() const { return author; }\n    int getPublicationYear() const { return publicationYear; }\n    string getISBN() const { return isbn; }\n    bool getAvailability() const { return isAvailable; }\n    void setPublicationYear(int year)\n    {\n        if (year >= 1000 && year <= 2025) publicationYear = year;\n        else cout << "Error: wrong year " << year << endl;\n    }\n    void setIsbn(const string &newIsbn) { isbn = newIsbn; }\n    void displayBookInfo() const\n    {\n        cout << title << " / " << author << " / " << publicationYear << " / " << isbn\n             << " - " << (isAvailable ? "Available" : "Checked Out") << endl;\n    }\n    void checkOut()\n    {\n        if (isAvailable) { isAvailable = false; cout << title << " has been successfully checked out." << endl; }\n        else cout << title << " is unavailable." << endl;\n    }\n    void returnBook()\n    {\n        if (!isAvailable) { isAvailable = true; cout << title << " has been successfully returned." << endl; }\n        else cout << title << " is already in the library." << endl;\n    }\n};\n\nint main(int argc, char* argv[])\n{\n    Book b1;\n    Book b2("Abai Zholy", "M. Auezov", 1942, "978-1");\n    Book b3("C++ Primer", "S. Lippman", 2012, "978-2");\n    b1.displayBookInfo(); b2.displayBookInfo(); b3.displayBookInfo();\n    b2.checkOut(); b2.checkOut();       // второй раз — уже выдана\n    b2.returnBook(); b2.returnBook();   // второй раз — уже в библиотеке\n    b3.setPublicationYear(3000);        // ошибка\n    cout << "Author of b3: " << b3.getAuthor() << endl;\n    getch();\n    return 0;\n}'
  });

  /* ===== 14: интерфейс и реализация ===== */
  more(14, '<div class="sec"><h3>Разделение интерфейса и реализации (.h и .cpp)</h3><p>В больших проектах класс объявляют в заголовке <b>Student.h</b> (интерфейс — что умеет), а тела методов пишут в <b>Student.cpp</b> (реализация — как).</p>' + H('// ===== Student.h =====\nclass Student\n{\nprivate:\n    int FAge;\n    void SetAge(int v);\npublic:\n    Student();\n    __property int Age = { read = FAge, write = SetAge };\n};\n\n// ===== Student.cpp =====\n#include "Student.h"\nStudent::Student() { FAge = 17; }\nvoid Student::SetAge(int v) { if (v > 0 && v < 120) FAge = v; }   // :: — метод класса Student') +
    '<p>Так же устроены формы: <code>Unit1.h</code> — класс TForm1, <code>Unit1.cpp</code> — тела обработчиков <code>TForm1::Button1Click</code>.</p></div>');

  /* ===== 15: текстовый редактор + события компонента + компоненты тестов ===== */
  more(15, '<div class="sec"><h3>Своё событие у компонента</h3>' + H('class PACKAGE TNumEdit : public TEdit\n{\nprivate:\n    int FValue, FMax;\n    TNotifyEvent FOnTooBig;                 // указатель на обработчик\n    void __fastcall SetValue(int v)\n    {\n        FValue = v;\n        if (v > FMax && FOnTooBig) FOnTooBig(this);   // «стреляем» событием\n    }\n__published:\n    __property int Value = { read = FValue, write = SetValue };\n    __property int Max = { read = FMax, write = FMax, default = 100 };\n    __property TNotifyEvent OnTooBig = { read = FOnTooBig, write = FOnTooBig };   // появится на вкладке Events\n};') + '</div>' +
    '<div class="sec"><h3>Компоненты и методы, которые спрашивают в тестах по теме 15</h3>' +
    tbl(['Что', 'Код', 'Пояснение'], [
      ['Memo: добавить строку', 'Memo1->Lines->Add(Edit1->Text);', 'Lines — набор строк (TStrings)'],
      ['Memo: очистить', 'Memo1->Lines->Clear();  или Memo1->Clear();', ''],
      ['Memo: число строк', 'Memo1->Lines->Count', ''],
      ['Memo: строка по номеру', 'Memo1->Lines->Strings[0]', 'нумерация с 0: третья строка — [2]'],
      ['Memo: вставить / удалить', 'Lines->Insert(0, "…"); Lines->Delete(Lines->Count - 1);', ''],
      ['Memo → Memo', 'MemoDest->Lines->Assign(MemoSource->Lines);', 'весь текст целиком'],
      ['Memo → Edit', 'Edit1->Text = Memo1->Lines->Text;', ''],
      ['Файл', 'Memo1->Lines->LoadFromFile(OpenDialog1->FileName); SaveToFile(…)', ''],
      ['Выделение', 'Edit1->SelStart = 0; Edit1->SelLength = 5; SelText; SelectAll();', 'начало, длина, выделенный текст'],
      ['Буфер обмена', 'CopyToClipboard(); CutToClipboard(); PasteFromClipboard();', 'перед Cut проверить SelLength > 0'],
      ['OpenDialog / SaveDialog', 'if (OpenDialog1->Execute()) … FileName; Filter; Options ofAllowMultiSelect', 'Execute() открывает окно, true — нажали OK'],
      ['FontDialog / ColorDialog', 'if (FontDialog1->Execute()) Memo1->Font = FontDialog1->Font;', ''],
      ['StatusBar', 'StatusBar1->SimpleText = "…";  StatusBar1->Panels->Items[0]->Text = "…";', 'строка состояния внизу'],
      ['ToolBar + ImageList', 'ToolButton1->ImageIndex = 2;', 'ImageList хранит иконки, ImageIndex выбирает'],
      ['ScrollBars', 'Memo1->ScrollBars = ssBoth;', 'обе полосы прокрутки'],
      ['MessageBox', 'Application->MessageBox("…", "…", MB_YESNOCANCEL)', 'IDYES / IDNO / IDCANCEL'],
      ['DateTimePicker', 'DateToStr(DateTimePicker1->Date)', 'выбор даты'],
      ['Невизуальные', 'Timer, OpenDialog, SaveDialog, FontDialog, ImageList, MainMenu', 'в работающей программе их не видно']]) + '</div>');
  C(15).tasks.push({
    title: 'Лаба: текстовый редактор', cond: 'Лаба «программа обработки текста» (УМКД, тема 15). На форме: <b>Memo1</b> (ScrollBars = ssBoth), кнопки <b>Открыть, Сохранить, Шрифт, Копировать, Вставить, Дата</b>, невизуальные <b>OpenDialog1, SaveDialog1, FontDialog1</b> (вкладка Dialogs), <b>StatusBar1</b> и <b>DateTimePicker1</b> (вкладка Win32).<br>Открыть/Сохранить — через диалоги и <code>Lines-&gt;LoadFromFile / SaveToFile</code>. Шрифт — FontDialog. Копировать/Вставить — <code>CopyToClipboard / PasteFromClipboard</code>. Дата — добавить строку с <code>DateToStr(DateTimePicker1-&gt;Date)</code>. <b>OnChange</b> у Memo: в StatusBar число строк.',
    project: F1(470, 280, 'Текстовый редактор'),
    checks: [
      ['Memo и 6 кнопок', function (P, K) { return K.has(P, 'TMemo') && K.has(P, 'TButton', 6); }],
      ['OpenDialog, SaveDialog, FontDialog', function (P, K) { return K.has(P, 'TOpenDialog') && K.has(P, 'TSaveDialog') && K.has(P, 'TFontDialog'); }],
      ['StatusBar и DateTimePicker', function (P, K) { return K.has(P, 'TStatusBar') && K.has(P, 'TDateTimePicker'); }],
      ['if (…->Execute()) + LoadFromFile / SaveToFile', function (P, K) { return K.code(P, /Execute\s*\(\s*\)/) && K.code(P, /LoadFromFile/) && K.code(P, /SaveToFile/); }],
      ['Шрифт: Memo1->Font = FontDialog1->Font', function (P, K) { return K.code(P, /Font\s*=\s*FontDialog\d\s*->\s*Font|Font\s*->\s*Assign\s*\(\s*FontDialog/); }],
      ['Буфер: CopyToClipboard и PasteFromClipboard', function (P, K) { return K.code(P, /CopyToClipboard/) && K.code(P, /PasteFromClipboard/); }],
      ['StatusBar показывает Lines->Count (OnChange)', function (P, K) { return K.ev(P, 'TMemo', 'OnChange') && K.code(P, /StatusBar\d\s*->[\s\S]*Count/); }],
      ['Запусти: открой notes.txt, сохрани под новым именем', function (P, K, ran) { return ran; }]
    ],
    hint: 'В тренажёре есть «диск»: файлы notes.txt и readme.txt. Сохранённые тобой файлы тоже остаются — их можно снова открыть.',
    sol: 'void __fastcall TForm1::Button1Click(TObject *Sender)          // Открыть\n{\n    if (OpenDialog1->Execute())\n    {\n        Memo1->Lines->LoadFromFile(OpenDialog1->FileName);\n        Caption = "Редактор — " + OpenDialog1->FileName;\n    }\n}\nvoid __fastcall TForm1::Button2Click(TObject *Sender)          // Сохранить\n{\n    if (SaveDialog1->Execute())\n        Memo1->Lines->SaveToFile(SaveDialog1->FileName);\n}\nvoid __fastcall TForm1::Button3Click(TObject *Sender)          // Шрифт\n{\n    if (FontDialog1->Execute())\n        Memo1->Font = FontDialog1->Font;\n}\nvoid __fastcall TForm1::Button4Click(TObject *Sender)          // Копировать\n{\n    if (Memo1->SelLength > 0) Memo1->CopyToClipboard();\n    else ShowMessage("Сначала выдели текст");\n}\nvoid __fastcall TForm1::Button5Click(TObject *Sender)          // Вставить\n{\n    Memo1->PasteFromClipboard();\n}\nvoid __fastcall TForm1::Button6Click(TObject *Sender)          // Дата\n{\n    Memo1->Lines->Add("Дата: " + DateToStr(DateTimePicker1->Date));\n}\nvoid __fastcall TForm1::Memo1Change(TObject *Sender)\n{\n    StatusBar1->SimpleText = "Строк: " + IntToStr(Memo1->Lines->Count);\n}'
  });
})();
