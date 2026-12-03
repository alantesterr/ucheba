/* «С этим / без этого»: для вопросов C++ (темы 6–15, ООП и Builder) показываем рядом два окна —
   как есть и что сломается, если это убрать (или «до / после» для функций).
   Где можно — окна живые: печатай, жми Esc и Tab, тяни край, води мышкой.
   WHATIF.find(q) — карточка для вопроса (или null); WHATIF.open(q) — открыть окно сравнения. */
(function () {
  var D = document;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- маленькие детали «как в Builder» ---------- */
  function win(title, body, st) { return '<div class="wi-win"' + (st ? ' style="' + st + '"' : '') + '><div class="wi-tt"><span>' + esc(title) + '</span><i>_ □ ×</i></div><div class="wi-cl">' + body + '</div></div>'; }
  function btn(c, a) { return '<button class="wi-b" ' + (a || '') + '>' + esc(c) + '</button>'; }
  function ed(v, a) { return '<input class="wi-e" value="' + esc(v) + '" ' + (a || '') + '>'; }
  function lab(t, a) { return '<span class="wi-l" ' + (a || '') + '>' + esc(t) + '</span>'; }
  function memo(t, a) { return '<textarea class="wi-m" ' + (a || '') + '>' + esc(t) + '</textarea>'; }
  function err(file, ln, code, msg) { return '<div class="wi-msg bad"><b>[C++ Error]</b> ' + esc(file) + '(' + ln + '): ' + esc(code) + ' ' + esc(msg) + '</div><p class="wi-why">✕ Программа не соберётся и не запустится.</p>'; }
  function okc(t) { return '<div class="wi-msg good"><b>[Linker]</b> Сборка прошла: ошибок 0</div>' + (t ? '<p class="wi-why">' + t + '</p>' : ''); }
  function out(t) { return '<pre class="wi-out">' + esc(t) + '</pre>'; }
  /* код: строка с «+ » — есть и важна (зелёная), «- » — убрана (красная, зачёркнута), «! » — здесь ошибка */
  function code(t, file) { return '<div class="wi-code">' + (file ? '<em>' + esc(file) + '</em>' : '') + t.split('\n').map(function (l) { var k = l.slice(0, 2), c = k === '+ ' ? 'add' : k === '- ' ? 'del' : k === '! ' ? 'err' : ''; return '<div class="' + c + '">' + esc(c ? l.slice(2) : l) + '</div>'; }).join('') + '</div>'; }
  function S(h, c, r, n) { return { h: h, c: c || '', r: r || '', n: n || '' }; }

  var H1 = 'class TForm1 : public TForm\n{\n__published:\n  TEdit *Edit1;\n  TButton *Button1;\n  void __fastcall Button1Click(TObject *Sender);\npublic:\n  __fastcall TForm1(TComponent* Owner);\n};';
  var K = []; /* все карточки */
  function add(re, t, A, B, so, x) { var o = x || {}; o.re = re; o.t = t; o.A = A; o.B = B; o.so = so; K.push(o); return o; }

  /* ================= Unit1.h: как устроен файл формы ================= */
  add(/\bextern\b|global identifier for the form/, 'extern PACKAGE TForm1 *Form1;',
    S('С extern в Unit1.h', code('// Unit1.h\n+ extern PACKAGE TForm1 *Form1;', 'Unit1.h') + code('// Unit2.cpp — другая форма\n#include "Unit1.h"\nvoid __fastcall TForm2::Button1Click(TObject *Sender)\n{\n+   Form1->Caption = "Привет из Form2";\n}', 'Unit2.cpp'),
      okc('Form2 видит Form1 и меняет её заголовок:') + win('Привет из Form2', lab('Form1'))),
    S('Без extern', code('// Unit1.h\n- extern PACKAGE TForm1 *Form1;', 'Unit1.h') + code('// Unit2.cpp\n#include "Unit1.h"\nvoid __fastcall TForm2::Button1Click(TObject *Sender)\n{\n!   Form1->Caption = "Привет из Form2";\n}', 'Unit2.cpp'),
      err('Unit2.cpp', 5, 'E2451', "Undefined symbol 'Form1'")),
    'Сама переменная Form1 создаётся в Unit1.cpp. extern в .h — это «объявление-ссылка»: оно говорит другим файлам, что Form1 существует. Без него Unit1.cpp работает, а любой другой файл (вторая форма) про Form1 не знает.');

  add(/accidentally delete|__published|visually created compon|Forward Pointers|general name given to the component declarations/, 'Объявление компонента TEdit *Edit1; в Unit1.h',
    S('Объявление есть', code(H1.replace('  TEdit *Edit1;', '+   TEdit *Edit1;'), 'Unit1.h') + code('Edit1->Text = "Привет";', 'Unit1.cpp'), okc('Код знает Edit1 и пишет в него:') + win('Form1', ed('Привет'))),
    S('Объявление удалили', code(H1.replace('  TEdit *Edit1;', '-   TEdit *Edit1;'), 'Unit1.h') + code('! Edit1->Text = "Привет";', 'Unit1.cpp'), err('Unit1.cpp', 21, 'E2451', "Undefined symbol 'Edit1'")),
    'Компонент на форме лежит, но код обращается к нему только через имя из Unit1.h. Builder сам пишет такие строки в секцию __published, когда ты кладёшь компонент. Удалишь строку — компилятор не знает слова Edit1.');

  add(/pointer to (a |the )?(TLabel|component)|memory allocation|TMemo \*Memo1|declares a pointer|TLabel \*StatusLabel|fully qualified VCL class declaration/, 'Компонент — это указатель: TEdit *Edit1;',
    S('Со звёздочкой (указатель)', code('+ TEdit *Edit1;   // указатель', 'Unit1.h'), okc('Builder сам создаёт Edit1 через new при запуске формы.') + win('Form1', ed('Edit1'))),
    S('Без звёздочки', code('! TEdit Edit1;    // обычная переменная', 'Unit1.h'), err('Unit1.h', 14, 'E2459', 'VCL style classes must be constructed using operator new')),
    'Все компоненты VCL живут в «куче» и создаются через new. Поэтому в классе формы хранится не сам компонент, а адрес (указатель) на него: TEdit *Edit1.');

  add(/pragma once|included only once|#ifndef|#define/, 'Защита от двойного подключения (#ifndef / #pragma once)',
    S('Защита есть', code('+ #ifndef Unit1H\n+ #define Unit1H\nclass TForm1 : public TForm { ... };\n+ #endif', 'Unit1.h') + code('#include "Unit1.h"\n#include "Unit3.h"  // а он тоже подключает Unit1.h', 'Unit2.cpp'), okc('Второй раз файл просто пропускается.')),
    S('Защиты нет', code('- #ifndef Unit1H\n- #define Unit1H\nclass TForm1 : public TForm { ... };\n- #endif', 'Unit1.h') + code('#include "Unit1.h"\n! #include "Unit3.h"  // Unit1.h подключится второй раз', 'Unit2.cpp'), err('Unit1.h', 9, 'E2238', "Multiple declaration for 'TForm1'")),
    'Когда несколько файлов подключают один .h, класс TForm1 оказался бы объявлен дважды. Защита (#ifndef в Builder или #pragma once) пропускает файл, если он уже был.');

  add(/hpp|included header file|header file typically provides|included in the \.h/, 'Подключение заголовков (#include <StdCtrls.hpp>)',
    S('#include есть', code('+ #include <Classes.hpp>\n+ #include <Controls.hpp>\n+ #include <StdCtrls.hpp>  // TEdit, TButton, TLabel\n+ #include <Forms.hpp>     // TForm\n...\nTEdit *Edit1;', 'Unit1.h'), okc('Компилятор знает, что такое TEdit.')),
    S('Без StdCtrls.hpp', code('#include <Classes.hpp>\n#include <Controls.hpp>\n- #include <StdCtrls.hpp>\n#include <Forms.hpp>\n...\n! TEdit *Edit1;', 'Unit1.h'), err('Unit1.h', 14, 'E2303', 'Type name expected')),
    'Класс TEdit описан не в твоём файле, а в библиотеке VCL. #include подключает это описание. (В новых версиях пишут <VCL.StdCtrls.hpp> и <VCL.Forms.hpp> — смысл тот же.)');

  add(/inherit from which class|base VCL class|FireMonkey|keyword is used to declare the form class|instead of TForm/, 'class TForm1 : public TForm — форма наследует TForm',
    S('Наследует TForm', code('+ class TForm1 : public TForm\n{ ... };', 'Unit1.h') + code('Caption = "Моя форма";\nColor = clSkyBlue;', 'Unit1.cpp'), okc('Заголовок, цвет, рамку, кнопки «_ □ ×» дал готовый класс TForm:') + win('Моя форма', '', 'background:#bde3f7')),
    S('Без «: public TForm»', code('! class TForm1\n{ ... };', 'Unit1.h') + code('! Caption = "Моя форма";', 'Unit1.cpp'), err('Unit1.cpp', 14, 'E2451', "Undefined symbol 'Caption'")),
    'Слово class объявляет класс, а «: public TForm» — наследование. Всё, что умеет окно (Caption, Color, Show, Close…), TForm1 получает от TForm. Без наследования это пустой класс, окна нет.', { no: /OnMouseMove/ });

  add(/typical prefix/, 'Буква T в начале имени класса',
    S('Класс TForm1, объект Form1', code('class TForm1 : public TForm { ... };\n+ TForm1 *Form1;   // T — тип, без T — объект', 'Unit1.h'), okc('Сразу видно: TForm1 — класс (чертёж), Form1 — сама форма.')),
    S('Если бы без T', code('class Form1 : public TForm { ... };\n! Form1 *Form1;', 'Unit1.h'), err('Unit1.h', 20, 'E2238', "Multiple declaration for 'Form1'")),
    'T — договорённость Borland: Type. TButton, TEdit, TForm1 — классы. Button1, Edit1, Form1 — объекты. Так имена не путаются и не совпадают.');

  add(/TComponent \*Owner|mandatory argument that the form class constructor/, 'Конструктор формы принимает Owner',
    S('С Owner', code('+ __fastcall TForm1(TComponent* Owner);', 'Unit1.h') + code('Application->CreateForm(__classid(TForm1), &Form1);\n// Builder передаёт Owner = Application', 'Project1.cpp'), okc('Владелец — Application. Закроется программа — он сам удалит форму.')),
    S('Без Owner', code('! __fastcall TForm1();', 'Unit1.h'), err('Unit1.cpp', 12, 'E2285', "Could not find a match for 'TForm::TForm()'")),
    'Owner — «хозяин» компонента. TForm умеет создаваться только с хозяином, и хозяин потом сам удаляет всё, чем владеет. Поэтому аргумент обязательный.');

  add(/~TForm1|destructor declaration is/, 'Деструктор ~TForm1()',
    S('С деструктором', code('+ __fastcall ~TForm1();', 'Unit1.h') + code('__fastcall TForm1::~TForm1()\n{\n+   ShowMessage("Сохраняю настройки…");\n}', 'Unit1.cpp'), '<p class="wi-why">Закрой форму — перед удалением выполнится деструктор:</p>' + win('Form1', btn('Закрыть форму', 'data-x="close"') + '<div data-o></div>')),
    S('Без деструктора', code('- __fastcall ~TForm1();', 'Unit1.h'), '<p class="wi-why">Тоже соберётся, но «последнего слова» нет:</p>' + win('Form1', btn('Закрыть форму', 'data-x="close0"') + '<div data-o></div>')),
    'Деструктор — то же имя с ~. Он вызывается сам, когда объект удаляется. Без него ошибки нет, просто в конце ничего своего не выполнится (не сохранится, не закроется файл).',
    { init: function (b) { on(b, 'close', function (el) { el.closest('.wi-cl').querySelector('[data-o]').innerHTML = '<div class="wi-box">Сохраняю настройки… <b>OK</b></div>'; }); on(b, 'close0', function (el) { el.closest('.wi-win').style.opacity = .25; }); } });

  add(/WM_LBUTTONDOWN|low-level system messages/, 'Обработчик сообщения Windows',
    S('С обработчиком WM_LBUTTONDOWN', code('+ void __fastcall WMLButtonDown(TMessage &Message);\nBEGIN_MESSAGE_MAP\n+   MESSAGE_HANDLER(WM_LBUTTONDOWN, TMessage, WMLButtonDown)\nEND_MESSAGE_MAP(TForm)'), '<p class="wi-why">Щёлкни по окну:</p>' + win('Form1', '<div class="wi-pad" data-x="wm"></div>')),
    S('Без обработчика', code('- MESSAGE_HANDLER(WM_LBUTTONDOWN, ...)'), '<p class="wi-why">Windows присылает сообщение, но его никто не ловит:</p>' + win('Form1', '<div class="wi-pad"></div>')),
    'Любой щелчок — это сообщение Windows (WM_LBUTTONDOWN). События вроде OnMouseDown — удобная обёртка над ними. Обработчик сообщения ловит его напрямую.',
    { init: function (b) { b.querySelectorAll('[data-x="wm"]').forEach(function (p) { p.onmousedown = function (e) { var r = p.getBoundingClientRect(); p.textContent = 'WM_LBUTTONDOWN x=' + Math.round(e.clientX - r.left) + ' y=' + Math.round(e.clientY - r.top); }; }); } });

  add(/__fastcall|calling convention|return type|exact signature generated|best practice for ensur/, 'Объявление обработчика: void __fastcall Button1Click(TObject *Sender)',
    S('Как пишет Builder', code('+ void __fastcall Button1Click(TObject *Sender);', 'Unit1.h'), okc('Builder может подключить функцию к событию OnClick.') + win('Form1', btn('Button1', 'data-x="hi"') + '<div data-o></div>')),
    S('Без __fastcall (или другой тип)', code('! void Button1Click(TObject *Sender);', 'Unit1.h'), err('Unit1.dfm', 1, 'E2034', "Cannot convert 'void (TForm1::*)(TObject *)' to 'TNotifyEvent'")),
    'Событие OnClick ждёт функцию строго определённого вида (TNotifyEvent): void, __fastcall и один параметр TObject *Sender. Отличие хоть в одном — Builder не может связать кнопку с функцией. Поэтому лучше давать Builder создавать обработчик двойным щелчком.',
    { init: function (b) { on(b, 'hi', function (el) { el.closest('.wi-cl').querySelector('[data-o]').innerHTML = lab('Нажали!'); }); } });

  add(/declaring methods|declaration to the \.h|event handler declaration|declared in the form's \.h|inform the compiler/, 'Зачем объявлять обработчик в Unit1.h',
    S('Объявлен в .h', code('+ void __fastcall Button1Click(TObject *Sender);', 'Unit1.h') + code('void __fastcall TForm1::Button1Click(TObject *Sender)\n{ Label1->Caption = "Нажали"; }', 'Unit1.cpp'), okc()),
    S('Только в .cpp', code('- void __fastcall Button1Click(TObject *Sender);', 'Unit1.h') + code('! void __fastcall TForm1::Button1Click(TObject *Sender)\n{ Label1->Caption = "Нажали"; }', 'Unit1.cpp'), err('Unit1.cpp', 18, 'E2316', "'Button1Click' is not a member of 'TForm1'")),
    'В .h — «оглавление» класса: какие у него есть функции и какого они вида. В .cpp — их тело. Если в оглавлении функции нет, компилятор считает, что у TForm1 такой функции нет.');

  add(/__property/, '__property: свойство с проверкой',
    S('Через __property', code('private:\n  int FScore;\n  void SetScore(int v) { FScore = v < 0 ? 0 : v; }\npublic:\n+   __property int Score = { read = FScore, write = SetScore };', 'Unit1.h') + code('Form1->Score = -5;\nLabel1->Caption = Form1->Score;'), okc('Запись прошла через SetScore и проверку:') + win('Form1', lab('0'))),
    S('Просто public-поле', code('public:\n!   int Score;', 'Unit1.h') + code('Form1->Score = -5;\nLabel1->Caption = Form1->Score;'), okc('Записалось что угодно:') + win('Form1', lab('-5', 'style="color:#c00"'))),
    'Свойство выглядит как поле (Score = …), но на самом деле вызывает функции read/write. Так можно проверять значения. Именно так устроены Caption, Width и другие свойства VCL.');

  add(/callable from code outside|another form|custom helper methods|only be called internally|private section|public section|contains the constructor/, 'public и private в классе формы',
    S('CalcSum в public', code('class TForm1 : public TForm {\npublic:\n+   int CalcSum(int a, int b);\n};', 'Unit1.h') + code('// Unit2.cpp\n+ Label1->Caption = Form1->CalcSum(2, 3);', 'Unit2.cpp'), okc('Другая форма может вызвать метод:') + win('Form2', lab('5'))),
    S('CalcSum в private', code('class TForm1 : public TForm {\nprivate:\n!   int CalcSum(int a, int b);\n};', 'Unit1.h') + code('// Unit2.cpp\n! Label1->Caption = Form1->CalcSum(2, 3);', 'Unit2.cpp'), err('Unit2.cpp', 9, 'E2247', "'TForm1::CalcSum(int,int)' is not accessible")),
    'public — видно всем (поэтому там конструктор: его вызывают снаружи). private — только внутри самого класса: свои вспомогательные методы и поля прячут туда, чтобы снаружи их случайно не сломали.');

  add(/protected/, 'protected: видно «детям», не видно чужим',
    S('Наследник TForm3 : TForm1', code('class TForm1 : public TForm {\nprotected:\n  int MyCounter;\n};\nclass TForm3 : public TForm1 {\n  void Up() {\n+     MyCounter++;   // наследнику можно\n  }\n};'), okc()),
    S('Чужая форма Form2', code('// Unit2.cpp\n! Form1->MyCounter++;'), err('Unit2.cpp', 7, 'E2247', "'TForm1::MyCounter' is not accessible")),
    'protected — середина между public и private: сам класс и его наследники видят поле, все остальные — нет.');

  /* ================= IDE ================= */
  add(/Object Inspector|properties are set in/, 'Object Inspector',
    S('С Object Inspector', '<div class="wi-oi"><div><span>Caption</span><input data-x="oi" value="Сохранить"></div><div><span>Width</span><input value="75" disabled></div></div>', '<p class="wi-why">Меняй Caption в таблице — кнопка меняется сразу, ещё до запуска:</p>' + win('Form1', btn('Сохранить', 'data-oi'))),
    S('Без него — только кодом', code('void __fastcall TForm1::FormCreate(TObject *Sender)\n{\n+   Button1->Caption = "Сохранить";\n}'), '<p class="wi-why">Пришлось бы писать строку кода на каждое свойство и запускать программу, чтобы увидеть результат.</p>'),
    'Object Inspector — таблица свойств (Properties) и событий (Events) выбранного компонента. Это то же самое, что строки кода Button1->Caption = …, только мышкой и сразу видно.',
    { init: function (b) { var i = b.querySelector('[data-x="oi"]'), t = b.querySelector('[data-oi]'); i.oninput = function () { t.textContent = i.value; }; } });

  add(/Code Editor|building blocks|Integrated Development|\.bpr|=> Components$|=> Form$|main element of any application/, 'IDE C++ Builder: из чего она',
    S('С IDE', '', '<div class="wi-ide"><div style="grid-column:1/3">Палитра компонентов: Standard · Additional · System…</div><div>Object Inspector<br><small>свойства и события</small></div><div>Form1<br><small>дизайнер формы</small></div><div style="grid-column:1/3">Code Editor: Unit1.cpp · Unit1.h</div><div style="grid-column:1/3">Проект: Project1.bpr · запуск ▶ F9</div></div><p class="wi-why">Всё в одном окне: взял кнопку, положил, поменял свойства, написал код, запустил.</p>'),
    S('Без IDE', code('// окно и кнопку пришлось бы создавать кодом:\nTButton *b = new TButton(Form1);\nb->Parent = Form1; b->Left = 16; b->Top = 16;\nb->Caption = "OK";\n// …и собирать из командной строки:\n// bcc32 -tW Project1.cpp Unit1.cpp'), '<p class="wi-why">Ни палитры, ни мышки: каждую координату числом, результат видно только после сборки.</p>'),
    'IDE (Integrated Development Environment) = всё для программы в одном месте: палитра компонентов (готовые «кирпичики»), форма, Object Inspector, Code Editor (окно с кодом), компилятор и отладчик. Файл проекта — .bpr.');
  add(/Non-visual|non-visual|Visual components|look the same at the design|Controls$|invisible during/, 'Визуальные и невизуальные компоненты',
    S('В Builder (разработка)', '', win('Form1 — дизайнер', btn('Button1') + ' ' + ed('Edit1') + '<span class="wi-ico" title="Timer1">⏱</span>', 'background-image:radial-gradient(#999 1px,transparent 1px);background-size:8px 8px')),
    S('Программа запущена', '', win('Form1', btn('Button1') + ' ' + ed('Edit1'))),
    'Визуальные (Button, Edit, Label — их ещё зовут Controls) выглядят одинаково и в Builder, и в программе. Невизуальный Timer виден в Builder только значком ⏱, а в запущенной программе его не видно совсем — поэтому у него нет Width и Height.');

  /* ================= свойства ================= */
  add(/PasswordChar/, 'PasswordChar',
    S("PasswordChar = '*'", '', '<p class="wi-why">Попробуй напечатать:</p>' + win('Вход', lab('Пароль:') + ed('', 'type="password" placeholder="печатай…"'))),
    S('PasswordChar = #0 (нет)', '', '<p class="wi-why">Тот же ввод:</p>' + win('Вход', lab('Пароль:') + ed('', 'placeholder="печатай…"'))),
    'Буквы те же (Edit1->Text одинаковый), меняется только то, что видно на экране: вместо букв звёздочки.');

  add(/ReadOnly/, 'ReadOnly',
    S('ReadOnly = true', '', '<p class="wi-why">Попробуй изменить текст:</p>' + win('Form1', ed('Только читать', 'readonly'))),
    S('ReadOnly = false', '', '<p class="wi-why">Тут можно:</p>' + win('Form1', ed('Можно менять'))),
    'ReadOnly запрещает печатать пользователю, но код может менять Text, и текст можно выделить и скопировать. Отличие от Enabled = false: поле не серое.');

  add(/MaxLength/, 'MaxLength',
    S('MaxLength = 5', '', '<p class="wi-why">Печатай больше 5 букв:</p>' + win('Form1', ed('', 'maxlength="5"'))),
    S('MaxLength = 0 (без ограничения)', '', win('Form1', ed(''))),
    'MaxLength — сколько символов можно ввести. 0 значит «сколько угодно».');

  add(/Cancel/, 'Cancel = true (кнопка по Esc)',
    S('Cancel = true', '', '<p class="wi-why">Щёлкни в поле и нажми Esc:</p>' + win('Form1', ed('', 'data-esc="1" placeholder="сюда и Esc"') + ' ' + btn('Отмена') + '<div data-o></div>')),
    S('Cancel = false', '', '<p class="wi-why">То же самое:</p>' + win('Form1', ed('', 'data-esc="0" placeholder="сюда и Esc"') + ' ' + btn('Отмена') + '<div data-o></div>')),
    'Cancel = true: нажатие Esc где угодно на форме «нажимает» эту кнопку (срабатывает её OnClick). Похожее свойство Default — для Enter.',
    { esc: 1, init: function (b) { b.querySelectorAll('[data-esc]').forEach(function (i) { i.onkeydown = function (e) { if (e.key !== 'Escape') return; e.preventDefault(); e.stopPropagation(); var o = i.closest('.wi-cl').querySelector('[data-o]'); o.innerHTML = i.dataset.esc === '1' ? lab('Сработала кнопка «Отмена»!') : lab('…ничего не произошло', 'style="color:#888"'); }; }); } });

  add(/TabOrder/, 'TabOrder',
    S('TabOrder: 0, 1, 2 сверху вниз', '', '<p class="wi-why">Щёлкни в первое поле и жми Tab:</p>' + win('Анкета', ed('', 'placeholder="1. Имя" tabindex="1"') + ed('', 'placeholder="2. Фамилия" tabindex="2"') + ed('', 'placeholder="3. Город" tabindex="3"'))),
    S('Порядок перепутан', '', '<p class="wi-why">Здесь Tab прыгает вразнобой:</p>' + win('Анкета', ed('', 'placeholder="1. Имя" tabindex="11"') + ed('', 'placeholder="2. Фамилия" tabindex="13"') + ed('', 'placeholder="3. Город" tabindex="12"'))),
    'TabOrder — номер в очереди переходов по Tab. Важнее всего у полей ввода и кнопок: по ним ходят с клавиатуры.');

  add(/Transparent|Opacity/, 'Transparent у Label',
    S('Transparent = true', '', win('Form1', lab('Текст метки', 'style="background:none"'), 'background:linear-gradient(135deg,#ffd27a,#9fd3ff)')),
    S('Transparent = false', '', win('Form1', lab('Текст метки', 'style="background:#d4d0c8"'), 'background:linear-gradient(135deg,#ffd27a,#9fd3ff)')),
    'Прозрачная метка не закрывает то, что под ней (картинку, цвет формы). Непрозрачная рисует свой серый прямоугольник.');

  add(/AutoSize/, 'AutoSize',
    S('AutoSize = true', '', win('Form1', lab('Очень длинный текст метки', 'style="border:1px dashed #36c;white-space:nowrap"'))),
    S('AutoSize = false, Width = 70', '', win('Form1', lab('Очень длинный текст метки', 'style="border:1px dashed #c33;width:70px;overflow:hidden;white-space:nowrap;display:inline-block"'))),
    'С AutoSize размер подгоняется под текст (свои Width и Height игнорируются). Без него размер остаётся, какой задали, и длинный текст обрезается.');

  add(/Alignment/, 'Alignment (выравнивание текста)',
    S('Alignment = taCenter', '', win('Form1', lab('Текст', 'style="display:block;width:180px;text-align:center;border:1px dashed #36c"'))),
    S('по умолчанию taLeftJustify', '', win('Form1', lab('Текст', 'style="display:block;width:180px;text-align:left;border:1px dashed #999"'))),
    'Alignment двигает текст внутри самого компонента: влево, по центру, вправо. Сам компонент остаётся на месте.');

  add(/sbsSunken|BorderStyle property of|border type/, 'BorderStyle у StaticText',
    S('BorderStyle = sbsSunken', '', win('Form1', lab('StaticText1', 'style="border:2px inset #fff;padding:2px 6px"'))),
    S('sbsNone', '', win('Form1', lab('StaticText1', 'style="padding:2px 6px"'))),
    'sbsSunken — «вдавленная» рамка, sbsSingle — простая линия, sbsNone — без рамки.');

  add(/bsDialog|prevent the user from resizing|bsSingle/, 'BorderStyle формы: можно ли тянуть край',
    S('bsSizeable (обычная)', '', '<p class="wi-why">Потяни правый нижний угол окна:</p>' + win('Form1', btn('Button1'), 'resize:both;overflow:hidden;min-width:140px;min-height:70px')),
    S('bsDialog', '', '<p class="wi-why">Здесь угол не тянется (код Width = … всё равно работает):</p>' + win('Form1', btn('Button1'))),
    'bsDialog и bsSingle запрещают пользователю менять размер мышкой. Программно (Form1->Width = 500) менять можно.');

  add(/fsStayOnTop|FormStyle/, 'FormStyle = fsStayOnTop',
    S('fsStayOnTop', '', '<p class="wi-why">Щёлкни по серому окну «Блокнот»:</p><div class="wi-stack" data-top="1">' + win('Блокнот', '…', 'position:absolute;left:0;top:30px;width:170px') + win('Form1', lab('Я сверху'), 'position:absolute;left:70px;top:0;width:150px;z-index:2') + '</div>'),
    S('fsNormal', '', '<p class="wi-why">Щёлкни по «Блокноту»:</p><div class="wi-stack" data-top="0">' + win('Блокнот', '…', 'position:absolute;left:0;top:30px;width:170px') + win('Form1', lab('Form1'), 'position:absolute;left:70px;top:0;width:150px;z-index:2') + '</div>'),
    'fsStayOnTop — форма всегда поверх других окон, даже когда активно другое. Обычная форма уходит назад.',
    { init: function (b) { b.querySelectorAll('.wi-stack').forEach(function (s) { var w = s.querySelectorAll('.wi-win'); w[0].onclick = function () { w[0].style.zIndex = s.dataset.top === '1' ? 1 : 3; }; w[1].onclick = function () { w[0].style.zIndex = 1; }; }); } });

  add(/WindowState|maximized form/, 'WindowState',
    S('wsMaximized', '', win('Form1 — во весь экран', btn('Button1'), 'width:100%;height:140px')),
    S('wsNormal', '', win('Form1', btn('Button1'), 'width:60%;height:90px')),
    'wsNormal — обычный размер, wsMaximized — развернуть, wsMinimized — свернуть. Form1->WindowState = wsNormal; возвращает прежний размер.');

  add(/BitBtn|Glyph/, 'BitBtn: Kind и Glyph',
    S('Kind = bkOK (или свой Glyph)', '', win('Form1', '<button class="wi-b"><b style="color:#090">✔</b> OK</button>')),
    S('Обычный Button', '', win('Form1', btn('OK'))),
    'BitBtn — кнопка с картинкой. Kind даёт готовый вид (OK, Cancel, Help…), Glyph — свою картинку.');

  add(/Now\(\)|current time/, 'Now().TimeString()',
    S('Label1->Caption = Now().TimeString();', '', win('Form1', lab('…', 'data-now'))),
    S('Без этой строки', '', win('Form1', lab('Label1'))),
    'Now() — текущие дата и время, TimeString() превращает время в строку. Вместе с Timer получаются часы.',
    { init: function (b) { var l = b.querySelector('[data-now]'), f = function () { if (!D.body.contains(l)) return clearInterval(T); l.textContent = new Date().toLocaleTimeString(); }, T = setInterval(f, 1000); f(); } });

  add(/Timer|Interval|OnTimer/, 'Timer: Enabled, Interval, OnTimer',
    S('Enabled = true, Interval = 1000', code('void __fastcall TForm1::Timer1Timer(TObject *Sender)\n{\n+   Label1->Caption = ++n;\n}'), win('Form1', lab('0', 'data-tick'))),
    S('Enabled = false', code('// Timer1->Enabled = false;'), win('Form1', lab('0'))),
    'Таймер раз в Interval миллисекунд (1000 = 1 секунда) вызывает своё единственное событие OnTimer. Enabled = false — таймер остановлен, OnTimer не вызывается.',
    { init: function (b) { var l = b.querySelector('[data-tick]'), n = 0, T = setInterval(function () { if (!D.body.contains(l)) return clearInterval(T); l.textContent = ++n; }, 1000); } });

  add(/Align property|alBottom|Anchors|akLeft|OnResize|Resize$|stretch/, 'Align, Anchors и OnResize: тяни угол окна',
    S('Align = alBottom', '', '<p class="wi-why">Потяни правый нижний угол:</p>' + win('Form1', '<button class="wi-b" style="position:absolute;left:0;right:0;bottom:0">Button1 (alBottom)</button>', 'resize:both;overflow:hidden;position:relative;height:110px;min-width:120px;min-height:80px')),
    S('Align = alNone', '', '<p class="wi-why">Тут кнопка стоит на месте:</p>' + win('Form1', '<button class="wi-b" style="position:absolute;left:8px;top:40px">Button1</button>', 'resize:both;overflow:hidden;position:relative;height:110px;min-width:120px;min-height:80px')),
    'alBottom прижимает компонент к низу и растягивает по ширине (высота своя). Anchors akLeft+akTop+akRight+akBottom растягивает во все стороны. Событие OnResize вызывается каждый раз после изменения размера — в нём можно двигать компоненты кодом.');

  add(/Hide|Show$|=> Visible|Visible property|displayed on the form/, 'Visible, Hide() и Show()',
    S('Button1->Show() / Visible = true', '', '<p class="wi-why">Нажимай:</p>' + win('Form1', btn('Hide()', 'data-x="hide"') + btn('Show()', 'data-x="show"') + '<br>' + ed('Edit1', 'data-tg'))),
    S('Visible = false', '', win('Form1', btn('Hide()') + btn('Show()') + '<br>' + '<span class="wi-ghost">(Edit1 есть, но его не видно)</span>')),
    'Hide() делает Visible = false, Show() — Visible = true. Компонент не удаляется: он есть в памяти и в коде, просто не нарисован.',
    { init: function (b) { var e = b.querySelector('[data-tg]'); on(b, 'hide', function () { e.style.visibility = 'hidden'; }); on(b, 'show', function () { e.style.visibility = 'visible'; }); } });

  add(/Enabled|Enable$|availability|grayed|unavailable for clicking|accessible control/, 'Enabled',
    S('Enabled = true', '', '<p class="wi-why">Нажми:</p>' + win('Form1', btn('Button1', 'data-x="hi"') + '<div data-o></div>')),
    S('Enabled = false', '', '<p class="wi-why">Попробуй нажать:</p>' + win('Form1', btn('Button1', 'disabled') + '<div data-o></div>')),
    'Enabled = false — компонент виден, но серый и не реагирует: OnClick не сработает. Visible = false — его вообще не видно.',
    { init: function (b) { on(b, 'hi', function (el) { el.closest('.wi-cl').querySelector('[data-o]').innerHTML = lab('Нажали!'); }); } });

  add(/ParentFont/, 'ParentFont',
    S('ParentFont = true', '', win('Form1 (шрифт формы: 14, жирный)', btn('Button1', 'style="font:bold 15px Georgia,serif"'), 'font:bold 15px Georgia,serif')),
    S('ParentFont = false', '', win('Form1 (шрифт формы: 14, жирный)', btn('Button1'), 'font:bold 15px Georgia,serif')),
    'ParentFont = true — взять шрифт у родителя (формы или панели). Поменял шрифт формы — поменялись все такие компоненты сразу.');

  add(/Font|text size/, 'Font: имя, размер, цвет, стиль',
    S('Font->Size = 14; Style = fsBold; Color = clRed', '', win('Form1', lab('Привет', 'style="font:bold 19px Arial;color:#c00"'))),
    S('Шрифт по умолчанию', '', win('Form1', lab('Привет'))),
    'Font — составное свойство: внутри Name, Size, Color, Style. Поэтому пишут через стрелку: Label1->Font->Color = clRed.');

  add(/=> Name|uniquely identif|Name property|name of the component as referenced|Name and Tag/, 'Name: имя компонента в коде',
    S('Name = OkBtn, в коде OkBtn', code('+ OkBtn->Caption = "Готово";'), okc() + win('Form1', btn('Готово'))),
    S('Name = OkBtn, а в коде старое имя', code('! Button1->Caption = "Готово";'), err('Unit1.cpp', 20, 'E2451', "Undefined symbol 'Button1'")),
    'Name — имя, по которому код находит компонент. Это имя указателя в Unit1.h. Caption — просто надпись для человека; её можно менять как угодно, коду всё равно.');

  add(/copy the text from a TEdit|Label1->Caption = Edit1->Text|move \(cut and paste\)|concatenate|EditSource|append text from an TEdit/, 'Перенос текста: Label1->Caption = Edit1->Text',
    S('В OnClick есть строка', code('void __fastcall TForm1::Button1Click(TObject *Sender)\n{\n+   Label1->Caption = Edit1->Text;\n}'), '<p class="wi-why">Напиши и нажми кнопку:</p>' + win('Form1', ed('', 'data-src placeholder="пиши"') + btn('Перенести', 'data-x="cp"') + '<div data-o>' + lab('Label1') + '</div>')),
    S('Строки нет', '', win('Form1', ed('', 'placeholder="пиши"') + btn('Перенести') + '<div>' + lab('Label1') + '</div>')),
    'Слева от = — куда записать, справа — откуда взять. Чтобы «вырезать», после копирования очищают источник: EditSource->Text = "".',
    { init: function (b) { on(b, 'cp', function (el) { el.closest('.wi-cl').querySelector('[data-o]').innerHTML = lab(b.querySelector('[data-src]').value || ''); }); } });

  add(/Text property|=> Text$|=> Edit$|actual text entered|string of characters entered|does not have the Text property|ReadOnly property by default/, 'Text у Edit и Caption у Button/Label',
    S('Edit1->Text', code('+ Edit1->Text = "Привет";'), win('Form1', ed('Привет'))),
    S('У Button и Label нет Text', code('! Label1->Text = "Привет";'), err('Unit1.cpp', 20, 'E2316', "'Text' is not a member of 'TLabel'")),
    'Text — то, что лежит в поле ввода (Edit). У кнопки и метки надпись называется Caption.');

  add(/Caption|title bar|text displayed on the button|a label \(a text\)|set text on a component|empty string/, 'Caption: надпись',
    S('Caption = "Сохранить"', '', win('Моя программа', btn('Сохранить') + ' ' + lab('Имя:'))),
    S('Caption = ""', '', win('', btn('', 'style="min-width:70px;min-height:22px"') + ' ' + lab(''))),
    'Caption — текст, который видит человек: на кнопке, на метке, в заголовке формы. Пустая строка — надписи нет, сам компонент остаётся.');

  add(/Multi-line string|multi-line string|Height property of the TEdit/, 'Edit — одна строка, Memo — много',
    S('Memo1->Lines->Text = "1\\n2\\n3"', '', win('Form1', memo('Первая\nВторая\nТретья', 'rows="3"'))),
    S('Edit1->Text = "1\\n2\\n3"', '', win('Form1', ed('Первая') + '<p class="wi-why">Edit показывает одну строку, высота у него от шрифта.</p>')),
    'TEdit — однострочное поле: переносы строк он не показывает, Height = 100 не сделает его выше. Для многих строк — TMemo.');

  add(/Width|Height|Pixels|horizontal (size|dimen|position)|vertical (size|dimen|position)|=> Top|=> Left|distance from the (left|top)|=> int$|TControl$|ClientWidth/, 'Left, Top, Width, Height (в пикселях)',
    S('Двигай ползунки', '<div class="wi-sl"><label>Left <input type="range" min="0" max="120" value="20" data-p="left"></label><label>Top <input type="range" min="0" max="60" value="10" data-p="top"></label><label>Width <input type="range" min="40" max="170" value="75" data-p="width"></label><label>Height <input type="range" min="18" max="70" value="25" data-p="height"></label></div>', win('Form1', '<button class="wi-b" data-geo style="position:absolute;left:20px;top:10px;width:75px;height:25px">Button1</button>', 'position:relative;height:110px') + '<code class="wi-cd" data-geoc>Button1->Left = 20; Top = 10; Width = 75; Height = 25;</code>'),
    S('Как это в коде', code('Button1->Width = 150;     // целое число пикселей\nLabel1->Height += 20;     // на 20 больше\nButton1->Left = 0;        // от левого края формы\nButton1->Top = 0;         // от верха формы'), '<p class="wi-why">Все четыре — int (целые), единица — пиксель. Считаются от левого верхнего угла формы (родителя). Их даёт базовый класс TControl.</p>'),
    'Left и Top — где компонент, Width и Height — какого он размера.',
    { no: /OnMouseMove|AutoSize|bsSingle|BorderStyle/, init: function (b) { var g = b.querySelector('[data-geo]'), c = b.querySelector('[data-geoc]'); b.querySelectorAll('[data-p]').forEach(function (r) { r.oninput = function () { g.style[r.dataset.p] = r.value + 'px'; var v = {}; b.querySelectorAll('[data-p]').forEach(function (z) { v[z.dataset.p] = z.value; }); c.textContent = 'Button1->Left = ' + v.left + '; Top = ' + v.top + '; Width = ' + v.width + '; Height = ' + v.height + ';'; }; }); } });

  /* ================= события ================= */
  add(/OnChange/, 'OnChange',
    S('С обработчиком OnChange', code('void __fastcall TForm1::Edit1Change(TObject *Sender)\n{\n+   Label1->Caption = Edit1->Text;\n}'), '<p class="wi-why">Печатай:</p>' + win('Form1', ed('', 'data-x2="mirror"') + '<br>' + lab('Label1', 'data-m'))),
    S('Без обработчика', '', '<p class="wi-why">Печатай:</p>' + win('Form1', ed('') + '<br>' + lab('Label1'))),
    'OnChange вызывается при каждом изменении текста — после каждой буквы.',
    { init: function (b) { var i = b.querySelector('[data-x2="mirror"]'), l = b.querySelector('[data-m]'); i.oninput = function () { l.textContent = i.value || ' '; }; } });

  add(/OnKeyPress|each individual key|pressed and released/, 'OnKeyPress: каждая клавиша',
    S('OnKeyPress: только цифры', code('void __fastcall TForm1::Edit1KeyPress(TObject *Sender, char &Key)\n{\n+   if (Key < \'0\' || Key > \'9\') Key = 0;  // не пускаем\n}'), '<p class="wi-why">Попробуй напечатать буквы:</p>' + win('Возраст', ed('', 'data-dig placeholder="только цифры"'))),
    S('Без обработчика', '', win('Возраст', ed('', 'placeholder="что угодно"'))),
    'OnKeyPress получает каждый символ (Key) до того, как он попадёт в поле. Можно его заменить или выбросить (Key = 0).',
    { init: function (b) { var i = b.querySelector('[data-dig]'); i.onkeypress = function (e) { if (e.key.length === 1 && !/[0-9]/.test(e.key)) e.preventDefault(); }; } });

  add(/OnKeyDown|OnKeyUp|presses any key|releases a key/, 'OnKeyDown и OnKeyUp',
    S('С обработчиками', '', '<p class="wi-why">Щёлкни в поле, нажимай и держи клавиши:</p>' + win('Form1', ed('', 'data-kl placeholder="нажимай"') + '<div class="wi-log" data-log></div>')),
    S('Без обработчиков', '', win('Form1', ed('', 'placeholder="нажимай"') + '<div class="wi-log"></div>')),
    'OnKeyDown — клавишу нажали (ещё держат), OnKeyUp — отпустили. OnKeyPress — когда получился символ.',
    { init: function (b) { var i = b.querySelector('[data-kl]'), lg = b.querySelector('[data-log]'), w = function (t) { lg.textContent = (t + '\n' + lg.textContent).split('\n').slice(0, 4).join('\n'); }; i.onkeydown = function (e) { if (!e.repeat) w('OnKeyDown: ' + e.key); }; i.onkeyup = function (e) { w('OnKeyUp: ' + e.key); }; } });

  add(/OnPaint|Repaint|ParentBackground|overwritten by the operating|redraw|BeginUpdate/, 'OnPaint: рисунок, который не пропадает',
    S('Рисуем в OnPaint', code('void __fastcall TForm1::FormPaint(TObject *Sender)\n{\n+   Canvas->Brush->Color = clYellow;\n+   Canvas->Ellipse(20, 20, 80, 80);\n}'), '<p class="wi-why">Нажми «Перекрыть окно» — как будто сверху прошло другое окно:</p>' + win('Form1', '<canvas width="160" height="90" data-cv="1"></canvas>') + btn('Перекрыть окно', 'data-x="cover"')),
    S('Рисуем один раз (в OnMouseMove)', code('void __fastcall TForm1::FormMouseMove(...)\n{\n!   Canvas->Ellipse(20, 20, 80, 80);  // нарисовали и всё\n}'), '<p class="wi-why">Нажми то же самое:</p>' + win('Form1', '<canvas width="160" height="90" data-cv="0"></canvas>') + btn('Перекрыть окно', 'data-x="cover"')),
    'Windows не помнит, что ты нарисовал. Когда окно перекрыли, свернули или поменяли размер, система стирает его и просит перерисовать — вызывает OnPaint. Что нарисовано в OnPaint, появится снова. Что нарисовано в другом месте, пропадёт. Repaint() — «перерисуй сейчас» (вызовет OnPaint).',
    { init: function (b) { var draw = function (cv) { var x = cv.getContext('2d'); x.fillStyle = '#ffeb3b'; x.strokeStyle = '#000'; x.beginPath(); x.ellipse(60, 45, 30, 30, 0, 0, 7); x.fill(); x.stroke(); }; b.querySelectorAll('canvas').forEach(draw);
      on(b, 'cover', function (el) { var cv = el.parentNode.querySelector('canvas'), x = cv.getContext('2d'), w = el.parentNode.querySelector('.wi-cl'); w.classList.add('wi-cov'); setTimeout(function () { x.clearRect(0, 0, cv.width, cv.height); }, 350); setTimeout(function () { w.classList.remove('wi-cov'); if (cv.dataset.cv === '1') { setTimeout(function () { draw(cv); }, 150); } }, 900); }); } });

  add(/OnMouseLeave|look highlighted|background color of a TButton|=> Color$|Color = clYellow/, 'Подсветка: OnMouseMove + OnMouseLeave',
    S('OnMouseMove и OnMouseLeave', code('Button1->Color = clYellow;   // в OnMouseMove\n+ Button1->Color = clBtnFace;  // в OnMouseLeave'), '<p class="wi-why">Наведи и убери мышь:</p>' + win('Form1', btn('Button1', 'data-hv="2"'))),
    S('Только OnMouseMove', code('Button1->Color = clYellow;   // в OnMouseMove\n- // OnMouseLeave нет'), '<p class="wi-why">Наведи и убери:</p>' + win('Form1', btn('Button1', 'data-hv="1"'))),
    'OnMouseMove срабатывает, пока мышь над компонентом. Чтобы вернуть цвет, нужен OnMouseLeave — «мышь ушла». Без него кнопка так и останется жёлтой.',
    { init: function (b) { b.querySelectorAll('[data-hv]').forEach(function (k) { k.onmousemove = function () { k.style.background = '#ffeb3b'; }; if (k.dataset.hv === '2') k.onmouseleave = function () { k.style.background = ''; }; }); } });

  add(/Hint|ShowHint|tooltip/, 'Hint и ShowHint',
    S('Hint = "Сохранить файл", ShowHint = true', '', '<p class="wi-why">Наведи и подержи мышь:</p>' + win('Form1', btn('💾', 'title="Сохранить файл"'))),
    S('ShowHint = false', '', win('Form1', btn('💾'))),
    'Hint — текст подсказки, ShowHint — показывать ли её. Нужны оба.');

  add(/Cursor|crHandPoint|crIBeam/, 'Cursor',
    S('Cursor = crHandPoint', '', '<p class="wi-why">Наведи мышь:</p>' + win('Form1', btn('Ссылка', 'style="cursor:pointer"') + ed('crIBeam', 'style="cursor:text"'))),
    S('Cursor = crDefault', '', win('Form1', btn('Ссылка', 'style="cursor:default"') + ed('crDefault', 'style="cursor:default"'))),
    'Cursor — вид указателя, когда мышь над этим компонентом: рука, I-образный для текста, часики…', { no: /CursorPos/ });

  add(/Sender parameter|TObject \*Sender|dynamic_cast|which component triggered|multiple components share|represents the component that triggered/, 'TObject *Sender: кто вызвал событие',
    S('Один обработчик, смотрим Sender', code('void __fastcall TForm1::AnyClick(TObject *Sender)\n{\n+   TButton *b = dynamic_cast<TButton*>(Sender);\n+   Label1->Caption = "Нажата " + b->Name;\n}'), '<p class="wi-why">Нажимай разные кнопки:</p>' + win('Form1', btn('Button1', 'data-sd="1"') + btn('Button2', 'data-sd="1"') + btn('Button3', 'data-sd="1"') + '<div data-o>' + lab('Label1') + '</div>')),
    S('Не смотрим на Sender', code('void __fastcall TForm1::AnyClick(TObject *Sender)\n{\n!   Label1->Caption = "Нажата какая-то кнопка";\n}'), win('Form1', btn('Button1', 'data-sd="0"') + btn('Button2', 'data-sd="0"') + btn('Button3', 'data-sd="0"') + '<div data-o>' + lab('Label1') + '</div>')),
    'Sender — указатель на компонент, который вызвал событие. Одна функция может обслуживать много кнопок и по Sender узнать, какую нажали. Builder пишет TObject *Sender в каждом обработчике.',
    { init: function (b) { b.querySelectorAll('[data-sd]').forEach(function (k) { k.onclick = function () { k.closest('.wi-cl').querySelector('[data-o]').innerHTML = lab(k.dataset.sd === '1' ? 'Нажата ' + k.textContent : 'Нажата какая-то кнопка'); }; }); } });

  add(/SelStart|SelLength|SelectAll|Clipboard/, 'SelStart, SelLength, SelectAll, буфер обмена',
    S('Кнопки делают это кодом', '', win('Form1', ed('Привет, мир!', 'data-sel') + '<br>' + btn('SelStart=0; SelLength=6', 'data-x="s1"') + btn('SelectAll()', 'data-x="s2"') + btn('CopyToClipboard()', 'data-x="s3"') + '<div class="wi-log" data-log></div>')),
    S('Без этого', '', win('Form1', ed('Привет, мир!') + '<p class="wi-why">Выделить и скопировать может только сам пользователь мышкой.</p>')),
    'SelStart — с какой буквы выделение (с 0), SelLength — сколько букв. SelectAll() выделяет всё. CopyToClipboard() копирует выделенное, CutToClipboard() вырезает. Если SelLength = 0, вырезать нечего.',
    { init: function (b) { var i = b.querySelector('[data-sel]'), lg = b.querySelector('[data-log]'); on(b, 's1', function () { i.focus(); i.setSelectionRange(0, 6); lg.textContent = 'Выделено: «' + i.value.slice(0, 6) + '»'; }); on(b, 's2', function () { i.focus(); i.select(); lg.textContent = 'Выделено всё'; }); on(b, 's3', function () { var s = i.value.slice(i.selectionStart, i.selectionEnd); try { navigator.clipboard.writeText(s); } catch (e) { } lg.textContent = 'В буфере: «' + s + '»'; }); } });

  add(/OnMouseDown|OnMouseUp|OnMouseMove|mouse pointer|X and Y|Shift|ssAlt|ssLeft|modifier key|coordinates/, 'События мыши: OnMouseDown, OnMouseMove, OnMouseUp',
    S('С обработчиками', code('void __fastcall TForm1::Panel1MouseMove(TObject *Sender,\n      TShiftState Shift, int X, int Y)\n{\n+   Label1->Caption = IntToStr(X) + ", " + IntToStr(Y);\n+   if (Shift.Contains(ssShift)) Label1->Caption += " + Shift";\n}'), '<p class="wi-why">Води мышью, жми кнопку, держи Shift или Alt:</p>' + win('Form1', '<div class="wi-pad" data-ms></div><div class="wi-log" data-log></div>')),
    S('Без обработчиков', '', win('Form1', '<div class="wi-pad"></div><div class="wi-log"></div>')),
    'OnMouseDown — кнопку мыши нажали, OnMouseUp — отпустили, OnMouseMove — двигают. X и Y — где мышь внутри самого компонента (от 0 до Width-1). Shift — какие клавиши зажаты: Shift.Contains(ssShift), ssAlt, ssCtrl, ssLeft (левая кнопка мыши).',
    { init: function (b) { var p = b.querySelector('[data-ms]'), lg = b.querySelector('[data-log]'), sh = function (e) { var a = []; if (e.shiftKey) a.push('ssShift'); if (e.altKey) a.push('ssAlt'); if (e.ctrlKey) a.push('ssCtrl'); if (e.buttons & 1) a.push('ssLeft'); return a.length ? ' Shift=[' + a.join(',') + ']' : ''; }, xy = function (e) { var r = p.getBoundingClientRect(); return 'X=' + Math.round(e.clientX - r.left) + ' Y=' + Math.round(e.clientY - r.top); };
      p.onmousemove = function (e) { p.textContent = 'OnMouseMove ' + xy(e) + sh(e); }; p.onmousedown = function (e) { e.preventDefault(); lg.textContent = 'OnMouseDown ' + xy(e) + sh(e); }; p.onmouseup = function (e) { lg.textContent += '\nOnMouseUp'; }; } });

  add(/OnCreate|created in a memory/, 'OnCreate',
    S('С OnCreate', code('void __fastcall TForm1::FormCreate(TObject *Sender)\n{\n+   Label1->Caption = "Добро пожаловать!";\n+   Edit1->Text = "";\n}'), '<p class="wi-why">Так форма выглядит сразу при запуске:</p>' + win('Form1', lab('Добро пожаловать!') + '<br>' + ed(''))),
    S('Без OnCreate', '', win('Form1', lab('Label1') + '<br>' + ed('Edit1'))),
    'OnCreate вызывается один раз, когда форма создаётся в памяти, до показа. Там готовят начальные значения.');

  add(/Deactivate|loses focus/, 'OnDeactivate: форма потеряла фокус',
    S('С OnDeactivate', code('+ Caption = "Я не активна";  // в FormDeactivate'), '<p class="wi-why">Щёлкни по Form1, потом по Form2:</p><div class="wi-two">' + win('Form1', lab('…'), 'cursor:pointer" data-dv="1') + win('Form2', '', 'cursor:pointer" data-dv2="1') + '</div>'),
    S('Без обработчика', '', '<div class="wi-two">' + win('Form1', lab('…')) + win('Form2', '') + '</div>'),
    'OnDeactivate — форма перестала быть активной (щёлкнули по другому окну). Обратное событие — OnActivate.',
    { init: function (b) { var f1 = b.querySelector('[data-dv]'), f2 = b.querySelector('[data-dv2]'); if (!f1 || !f2) return; f1.onclick = function () { f1.querySelector('.wi-tt span').textContent = 'Form1'; f1.classList.remove('wi-off'); }; f2.onclick = function () { f1.querySelector('.wi-tt span').textContent = 'Я не активна'; f1.classList.add('wi-off'); }; } });

  add(/=> (onClick|OnClick)|OnClick event|clicks the control|Event handler|special procedure that is used to react|=> Event$|message which occurs|message from the operating system|executes custom code/, 'Событие OnClick и обработчик',
    S('Есть обработчик OnClick', code('void __fastcall TForm1::Button1Click(TObject *Sender)\n{\n+   Label1->Caption = "Привет!";\n}'), '<p class="wi-why">Нажми:</p>' + win('Form1', btn('Button1', 'data-x="hi"') + '<div data-o>' + lab('Label1') + '</div>')),
    S('Обработчика нет', '', '<p class="wi-why">Нажми:</p>' + win('Form1', btn('Button1') + '<div data-o>' + lab('Label1') + '</div>')),
    'Событие — «что-то случилось» (щёлкнули). Сама кнопка нажимается всегда, но ничего не делает, пока к событию не подключён обработчик — функция с твоим кодом. Builder создаёт её двойным щелчком по OnClick в Object Inspector.',
    { init: function (b) { on(b, 'hi', function (el) { el.closest('.wi-cl').querySelector('[data-o]').innerHTML = lab('Привет!'); }); } });

  add(/=> Properties$|=> Methods$|component attributes|actions performed by the component|Methods$/, 'Свойства, методы, события',
    S('Button1 изнутри', code('Button1->Caption = "OK";   // свойство: какой он\nButton1->Hide();          // метод: что он умеет\nButton1Click(...)         // событие: что с ним случилось'), win('Form1', btn('OK'))),
    S('Где их искать', '', '<p class="wi-why">Свойства и события — в Object Inspector (вкладки Properties и Events). Методы — только в коде, после стрелки -&gt;.</p>'),
    'Свойство — «какой» (Caption, Width). Метод — «что умеет» (Hide, Show, SetFocus). Событие — «что с ним случилось» (OnClick).');

  /* ================= Edit / Memo / буфер ================= */
  add(/Lines|TMemo|Memo1/, 'Memo1->Lines: строки как список',
    S('Жми и смотри, что делает код', '', win('Form1', memo('Первая\nВторая\nТретья', 'rows="4" data-mm') + '<div class="wi-row">' + btn('Lines->Add("Новая")', 'data-x="add"') + btn('Lines->Insert(0, "Начало")', 'data-x="ins"') + btn('Lines->Delete(Count-1)', 'data-x="del"') + btn('Lines->Clear()', 'data-x="clr"') + btn('Lines->Strings[0]', 'data-x="s0"') + '</div><div class="wi-log" data-log></div>')),
    S('Что внутри', code('Memo1->Lines->Count        // сколько строк\nMemo1->Lines->Strings[2]   // третья строка (счёт с 0)\nMemo1->Lines->Text         // всё одной строкой\nMemoDest->Lines->Assign(MemoSource->Lines); // скопировать все'), '<p class="wi-why">Lines — это список строк (TStrings). Номера строк начинаются с 0.</p>'),
    'У Edit одна строка — Text. У Memo много строк — Lines: Add добавляет в конец, Insert — на место, Delete — удаляет, Clear — всё стирает, Count — сколько их.',
    { init: function (b) { var m = b.querySelector('[data-mm]'), lg = b.querySelector('[data-log]'), L = function () { return m.value ? m.value.split('\n') : []; }, put = function (a, t) { m.value = a.join('\n'); lg.textContent = t + '   Count = ' + a.length; };
      on(b, 'add', function () { var a = L(); a.push('Новая'); put(a, 'Добавили в конец.'); }); on(b, 'ins', function () { var a = L(); a.unshift('Начало'); put(a, 'Вставили на место 0.'); }); on(b, 'del', function () { var a = L(); a.pop(); put(a, 'Удалили последнюю.'); }); on(b, 'clr', function () { put([], 'Всё стёрто.'); }); on(b, 's0', function () { lg.textContent = 'Strings[0] = «' + (L()[0] || '') + '»'; }); } });

  /* ================= ООП (консоль) ================= */
  add(/polymorphism|Polymorphism|same interface for a common|same names of identifiers|selecting of needed method|virtual/, 'Полиморфизм и virtual',
    S('С virtual', code('class Animal { public:\n+   virtual void say() { cout << "...звук\\n"; } };\nclass Dog : public Animal { public: void say() { cout << "Гав\\n"; } };\nclass Cat : public Animal { public: void say() { cout << "Мяу\\n"; } };\nAnimal *zoo[2] = { new Dog, new Cat };\nfor (int i = 0; i < 2; i++) zoo[i]->say();'), out('Гав\nМяу')),
    S('Без virtual', code('class Animal { public:\n-   void say() { cout << "...звук\\n"; } };\n// остальное то же'), out('...звук\n...звук')),
    'Полиморфизм: одна команда say() — разное поведение у разных объектов. Без virtual вызывается метод по типу указателя (Animal), а не по настоящему объекту.');

  add(/inheritance|Inheritance|acquires the properties|pre-existing classes|derived class|hierarch/, 'Наследование',
    S('Dog : public Animal', code('class Animal { public: void eat() { cout << "Ем\\n"; } };\n+ class Dog : public Animal {\n  public: void bark() { cout << "Гав\\n"; } };\nDog d; d.eat(); d.bark();'), out('Ем\nГав')),
    S('Dog без наследования', code('class Animal { public: void eat() { ... } };\n- class Dog {\n  public: void bark() { ... } };\n! Dog d; d.eat();'), err('Unit1.cpp', 6, 'E2316', "'eat' is not a member of 'Dog'")),
    'Наследник получает всё, что есть у родителя, и добавляет своё. Так и форма: TForm1 наследует TForm, поэтому умеет Caption, Show, Close.');

  add(/encapsulation|Encapsulation|internal representation of an object|protects data|hiding the implementation/, 'Инкапсуляция',
    S('Поле private + метод с проверкой', code('class Bank {\n+ private: int money;\npublic:\n  Bank() { money = 0; }\n  void put(int s) { if (s > 0) money += s; }\n  int get() { return money; }\n};\nBank b; b.put(-100); b.put(50);\ncout << b.get();'), out('50')),
    S('Поле public', code('class Bank {\n! public: int money;\n};\nBank b; b.money = 0;\nb.money = -100;\ncout << b.money;'), out('-100')),
    'Инкапсуляция — данные внутри класса закрыты (private), менять их можно только через методы, которые проверяют значения. Без неё кто угодно запишет в счёт минус.');

  add(/Abstraction|abstraction/, 'Абстракция',
    S('Класс Car: только нужное', code('class Car {\npublic:\n+   void drive() { start(); gas(); cout << "Едем\\n"; }\nprivate:\n  void start() { ... }  // детали спрятаны\n  void gas() { ... }\n};\nCar c; c.drive();'), out('Едем')),
    S('Без абстракции', code('engine.fuel = 1; engine.spark(); engine.piston[0]++;\nengine.piston[1]++; gearbox.set(1); clutch.off(); ...'), '<p class="wi-why">Чтобы просто поехать, надо знать и вызвать каждую деталь.</p>'),
    'Абстракция — модель предмета: оставляем главное (drive), детали прячем. Пользователь класса думает «поехать», а не «поршни».');

  add(/Constructor|constructor|initialization of all elements of a class|called once when a class/, 'Конструктор',
    S('С конструктором', code('class Counter {\npublic: int n;\n+   Counter() { n = 0; }   // имя = имя класса\n};\nCounter c;\ncout << c.n;'), out('0')),
    S('Без конструктора', code('class Counter {\npublic: int n;\n-   // конструктора нет\n};\nCounter c;\ncout << c.n;'), out('-858993460   ← мусор из памяти')),
    'Конструктор вызывается сам один раз при создании объекта и задаёт начальные значения. Без него поля содержат случайный мусор.');

  add(/=> [Mm]ethods?$|function associated with a class|action that an object is able|specifies operations on objects/, 'Метод',
    S('Метод show() внутри класса', code('class Point { public: int x, y;\n+   void show() { cout << x << "," << y << "\\n"; } };\nPoint a = {1, 2}, b = {5, 7};\na.show(); b.show();'), out('1,2\n5,7')),
    S('Без метода', code('struct Point { int x, y; };\ncout << a.x << "," << a.y << "\\n";\ncout << b.x << "," << b.y << "\\n";   // повторять везде'), out('1,2\n5,7')),
    'Метод — функция внутри класса, «действие объекта». Результат тот же, но действие написано один раз и принадлежит объекту: a.show().');

  add(/Class$|class$|instance of a class|=> objects?;?$|=> Object|blueprint|How many objects|difference between a class and an object|Classes in C\+\+ are|concrete class|characterizes internal status|data format and available functions/, 'Класс и объекты',
    S('Класс — чертёж, объектов сколько угодно', code('class Cat { public: string name; int age;\n  void info() { cout << name << " " << age << "\\n"; } };\n+ Cat a, b, c;\na.name = "Мурка"; a.age = 2;\nb.name = "Барсик"; b.age = 5;\nc.name = "Пушок"; c.age = 1;\na.info(); b.info(); c.info();'), out('Мурка 2\nБарсик 5\nПушок 1')),
    S('Без класса', code('string name1 = "Мурка";  int age1 = 2;\nstring name2 = "Барсик"; int age2 = 5;\nstring name3 = "Пушок";  int age3 = 1;\n// и для каждой кошки свой cout…'), '<p class="wi-why">Работает, но данные одной кошки разбросаны по разным переменным, и всё приходится повторять.</p>'),
    'Класс описывает, какие у объекта данные (свойства, поля) и действия (методы). Объект — конкретный экземпляр в памяти. Из одного класса — сколько угодно объектов. Form1 — объект класса TForm1.');

  add(/string\.h|header file is the prototype/, 'string.h',
    S('С #include <string.h>', code('+ #include <string.h>\nchar s[] = "Hello";\ncout << strlen(s);'), out('5')),
    S('Без него', code('- #include <string.h>\nchar s[] = "Hello";\n! cout << strlen(s);'), err('Unit1.cpp', 3, 'E2268', "Call to undefined function 'strlen'")),
    'string.h — библиотека функций для строк char[]: strlen, strcpy, strcat, strcmp… Без подключения компилятор их не знает.');

  /* ================= строки (тема 6): до / после ================= */
  var STR = {
    strlen: ['strlen(s)', 'Hello', function (s) { return '→ ' + s.length; }, 'длина без завершающего \\0'],
    strcat: ['strcat(s1, s2)', 'Hello|World', function (a, b) { return 's1 = "' + a + b + '"'; }, 'приклеивает s2 в конец s1'],
    strncat: ['strncat(s1, s2, 3)', 'Hello|World', function (a, b) { return 's1 = "' + a + b.slice(0, 3) + '"'; }, 'приклеивает первые k символов'],
    strcmp: ['strcmp(s1, s2)', 'abc|abd', function (a, b) { return '→ ' + (a < b ? '-1 (s1 меньше)' : a > b ? '1' : '0'); }, '0 — равны, <0 — s1 раньше по алфавиту, >0 — позже'],
    strncmp: ['strncmp(s1, s2, 2)', 'abc|abd', function (a, b) { var x = a.slice(0, 2), y = b.slice(0, 2); return '→ ' + (x < y ? -1 : x > y ? 1 : 0) + ' (первые 2 равны)'; }, 'сравнивает только первые k'],
    stricmp: ['stricmp(s1, s2)', 'Hello|HELLO', function () { return '→ 0 (равны без учёта регистра)'; }, 'не различает большие и маленькие'],
    strcpy: ['strcpy(s1, s2)', 'кот|собака', function (a, b) { return 's1 = "' + b + '"'; }, 'копирует s2 в s1 (старое стирается)'],
    strncpy: ['strncpy(s1, s2, 3)', '______|World', function (a, b) { return 's1 = "' + b.slice(0, 3) + a.slice(3) + '"'; }, 'копирует первые k символов'],
    strstr: ['strstr(s1, s2)', 'Hello World|World', function (a, b) { var i = a.indexOf(b); return i < 0 ? '→ NULL' : '→ указатель на "' + a.slice(i) + '"'; }, 'ищет строку в строке'],
    strchr: ['strchr(s, \'o\')', 'Hello World', function (a) { return '→ "' + a.slice(a.indexOf('o')) + '" (первая o слева)'; }, 'ищет символ слева направо'],
    strrchr: ['strrchr(s, \'o\')', 'Hello World', function (a) { return '→ "' + a.slice(a.lastIndexOf('o')) + '" (последняя o)'; }, 'ищет символ справа налево'],
    strrev: ['strrev(s)', 'Hello', function (a) { return 's = "' + a.split('').reverse().join('') + '"'; }, 'переворачивает строку'],
    strnset: ['strnset(s, \'*\', 3)', 'Hello', function (a) { return 's = "***' + a.slice(3) + '"'; }, 'заменяет первые k символов на ch'],
    strlwr: ['strlwr(s)', 'HeLLo', function (a) { return 's = "' + a.toLowerCase() + '"'; }, 'всё маленькими'],
    strupr: ['strupr(s)', 'HeLLo', function (a) { return 's = "' + a.toUpperCase() + '"'; }, 'всё большими']
  };
  Object.keys(STR).forEach(function (k) {
    var z = STR[k], p = z[1].split('|'), before = p.length > 1 ? 's1 = "' + p[0] + '"\ns2 = "' + p[1] + '"' : 's = "' + p[0] + '"';
    add(new RegExp('\\b' + k + '\\b'), z[0] + ' — до и после',
      S('До', code('#include <string.h>\n' + before.split('\n').map(function (l) { return 'char ' + l.replace(' = ', '[20] = ') + ';'; }).join('\n')), out(before)),
      S('После ' + z[0], code('+ ' + z[0] + ';'), out(z[2](p[0], p[1]))),
      z[0].split('(')[0] + ' ' + z[3] + '. Все такие функции лежат в string.h: без #include <string.h> будет ошибка «Call to undefined function».', { mode: 'до' });
  });
  /* ---------- поиск карточки для вопроса ---------- */
  function txt(q) {
    var r = q.opts ? (q.opts.filter(function (o) { return o.right; })[0] || {}).t : q.v && q.v[0] ? q.v[0][0] : '';
    return String(q.q || '').replace(/```[\s\S]*?```/g, ' ').replace(/\s+/g, ' ') + ' => ' + String(r || '').replace(/\s+/g, ' ').trim();
  }
  /* открытые вопросы на русском: по ключевым словам к той же карточке */
  var RU = [[/полиморф|виртуальн|переопредел/i, 'Полиморфизм'], [/наследов|базов|производн|иерархи/i, 'Наследование'], [/абстракц/i, 'Абстракция'], [/деструктор|жизненный цикл/i, 'Деструктор'], [/конструктор/i, 'Конструктор'],
    [/getter|setter|геттер|сеттер|инкапсул|public-пол/i, 'Инкапсуляция'], [/спецификатор|public, private/i, 'public и private'], [/свойств.*метод|метод.*свойств/i, 'Свойства, методы'], [/событи|обработчик|действия пользователя/i, 'Событие OnClick'],
    [/Object Inspector|свойства формы/i, 'Object Inspector'], [/положение и размер/i, 'Left, Top'], [/IDE|Builder|палитр|редактор|дизайнер|проект|компиляц|отладк|ошибк|форм[аыу]|интерфейс|визуального приложения|добавить компонент/i, 'IDE'],
    [/компонент/i, 'Визуальные'], [/метод/i, 'Метод'], [/класс|объект|пол[яе] |this|статическ/i, 'Класс и объекты'], [/длин/i, 'strlen'], [/соедин/i, 'strcat'], [/сравн/i, 'strcmp']];
  function find(q) { if (!q) return null; var t = +(q.topic || q.t || 0); if (t && (t < 6 || t > 15)) return null; var s = txt(q); for (var i = 0; i < K.length; i++) if (K[i].re.test(s) && !(K[i].no && K[i].no.test(s))) return K[i];
    if (/[а-яё]/i.test(q.q || '')) for (var j = 0; j < RU.length; j++) if (RU[j][0].test(q.q)) { var w = RU[j][1], hit = K.filter(function (z) { return z.t === w; })[0] || K.filter(function (z) { return z.t.indexOf(w) === 0; })[0]; if (hit) return hit; }
    return null; }
  function on(b, k, f) { b.querySelectorAll('[data-x="' + k + '"]').forEach(function (el) { el.addEventListener('click', function () { f(el); }); }); }

  /* ---------- окно сравнения ---------- */
  var CSS = '.wi-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(20,14,8,.62);display:flex;align-items:center;justify-content:center;font:15px/1.35 "Segoe UI",system-ui,sans-serif}'
    + '.wi-p{background:#f6ecd6;color:#2c2016;border-radius:14px;width:min(1180px,96vw);max-height:94vh;overflow:auto;box-shadow:0 20px 60px rgba(0,0,0,.5);padding:16px 20px 18px;position:relative}'
    + '.wi-p h2{margin:0 36px 2px 0;font-size:21px}.wi-p .wi-sub{color:#7a5c33;margin:0 0 12px}.wi-x{position:absolute;right:12px;top:10px;border:0;background:#3a2412;color:#fff3d6;border-radius:8px;width:34px;height:34px;font-size:18px;cursor:pointer}'
    + '.wi-g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px}.wi-s{background:#fffaf0;border-radius:12px;padding:10px 12px;border:2px solid #10a05a;min-width:0}.wi-s.b{border-color:#d0392f}.wi-s>h3{margin:0 0 8px;font-size:16px;color:#0a6a3a}.wi-s.b>h3{color:#a3251c}.wi-s.dd{border-color:#b89b66}.wi-s.dd>h3{color:#7a2f12}'
    + '.wi-code{background:#fff;border:1px solid #c9b88f;border-radius:6px;font:13px/1.45 Consolas,"Courier New",monospace;margin:0 0 8px;padding:4px 0;overflow:auto;white-space:pre}.wi-code em{display:block;font:italic 11px "Segoe UI",sans-serif;color:#8a7553;padding:0 8px 2px}.wi-code div{padding:0 8px}.wi-code .add{background:#c5efd5}.wi-code .del{background:#f7cfc8;text-decoration:line-through;color:#8a2a22}.wi-code .err{background:#f7cfc8;box-shadow:inset 3px 0 #d0392f}'
    + '.wi-msg{font:13px Consolas,monospace;padding:6px 8px;border-radius:5px;margin:4px 0}.wi-msg.bad{background:#fff;border:1px solid #d0392f;color:#a3251c}.wi-msg.good{background:#fff;border:1px solid #10a05a;color:#0a6a3a}.wi-why{margin:6px 0;color:#4d3a22}'
    + '.wi-out{background:#0c0c0c;color:#d7d7d7;font:14px/1.35 Consolas,monospace;padding:8px 10px;border-radius:6px;margin:4px 0;white-space:pre-wrap}'
    + '.wi-win{background:#d4d0c8;border:1px solid #808080;box-shadow:1px 1px 0 #404040,inset 1px 1px 0 #fff;font:12px Tahoma,"Segoe UI",sans-serif;color:#000;margin:6px 0;min-width:150px;display:inline-block;max-width:100%;vertical-align:top}'
    + '.wi-tt{background:linear-gradient(90deg,#0a246a,#a6caf0);color:#fff;font-weight:700;padding:3px 5px;display:flex;justify-content:space-between;gap:10px}.wi-tt i{font-style:normal;letter-spacing:3px;font-weight:400}.wi-off .wi-tt{background:linear-gradient(90deg,#808080,#c0c0c0)}'
    + '.wi-cl{padding:10px;min-height:44px;position:relative;transition:filter .3s}.wi-cl.wi-cov::after{content:"другое окно";position:absolute;inset:0;background:#6a7fa8;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700}'
    + '.wi-b{font:12px Tahoma,sans-serif;background:#d4d0c8;border:2px outset #fff;padding:3px 10px;margin:2px 4px 2px 0;cursor:pointer;color:#000}.wi-b:active{border-style:inset}.wi-b:disabled{color:#888;text-shadow:1px 1px #fff;cursor:default}'
    + '.wi-e{font:12px Tahoma,sans-serif;border:2px inset #fff;background:#fff;padding:2px 4px;margin:2px 0;width:150px;display:block;color:#000}.wi-e[readonly]{background:#f3f3f3}.wi-l{font:12px Tahoma,sans-serif;display:inline-block;padding:1px 0}'
    + '.wi-m{font:12px Tahoma,sans-serif;width:200px;max-width:100%;border:2px inset #fff;display:block}.wi-log{font:12px Consolas,monospace;white-space:pre;color:#333;min-height:16px;margin-top:4px}.wi-row{display:flex;flex-wrap:wrap;margin-top:4px}'
    + '.wi-pad{width:220px;max-width:100%;height:80px;background:#fff;border:2px inset #fff;font:12px Consolas,monospace;padding:4px;user-select:none;cursor:crosshair}.wi-ico{display:inline-block;border:1px solid #888;background:#eee;padding:2px 4px;margin-left:6px}.wi-ghost{color:#999;font-style:italic}'
    + '.wi-stack{position:relative;height:120px}.wi-two{display:flex;gap:10px;flex-wrap:wrap}.wi-sl{display:grid;grid-template-columns:1fr 1fr;gap:4px 12px;font-size:13px;margin-bottom:4px}.wi-sl input{width:100%}.wi-cd{display:block;font:12px Consolas,monospace;background:#efe3c6;padding:3px 6px;border-radius:4px}'
    + '.wi-oi{background:#fff;border:1px solid #999;font:12px Tahoma,sans-serif;width:220px}.wi-oi div{display:flex;border-bottom:1px solid #ddd}.wi-oi span{width:80px;padding:2px 4px;background:#f0f0f0}.wi-oi input{flex:1;border:0;font:12px Tahoma,sans-serif;padding:2px 4px}'
    + '.wi-ide{display:grid;grid-template-columns:1fr 1fr;gap:5px;font:12px Tahoma,sans-serif}.wi-ide div{background:#d4d0c8;border:1px solid #808080;padding:6px;text-align:center}.wi-ide small{color:#555}'
    + '.wi-so{margin:12px 0 0;background:#fff3c8;border-left:5px solid #e0a52a;padding:8px 12px;border-radius:6px;font-size:16px}.wi-so b{color:#7a2f12}'
    + '.wi-open{border:0;border-radius:8px;background:#7a2f12;color:#fff8e6;font:600 15px "Segoe UI",sans-serif;padding:6px 12px;cursor:pointer;margin-top:4px}.wi-open:hover{background:#9a3f1a}'
    + '@media (max-width:760px){.wi-g{grid-template-columns:1fr}}';
  function css() { if (D.getElementById('wi-css')) return; var s = D.createElement('style'); s.id = 'wi-css'; s.textContent = CSS; D.head.appendChild(s); }
  function open(q, card) {
    var k = card || find(q); if (!k) return; css(); var old = D.querySelector('.wi-ov'); if (old) old.remove();
    var dd = k.mode === 'до', side = function (s, b) { return '<div class="wi-s' + (b ? ' b' : '') + (dd ? ' dd' : '') + '"><h3>' + (dd ? '' : b ? '✕ ' : '✓ ') + esc(s.h) + '</h3>' + s.c + s.r + (s.n ? '<p class="wi-why">' + s.n + '</p>' : '') + '</div>'; };
    var ov = D.createElement('div'); ov.className = 'wi-ov'; ov.innerHTML = '<div class="wi-p" role="dialog" aria-label="С этим и без этого"><button class="wi-x" aria-label="Закрыть">×</button><h2>🔬 ' + esc(k.t) + '</h2><p class="wi-sub">' + (dd ? 'Что было до и что стало после.' : 'Слева — как надо. Справа — что будет, если это убрать или поменять.') + ' Окна живые: попробуй.</p><div class="wi-g">' + side(k.A, 0) + side(k.B, 1) + '</div><p class="wi-so"><b>Суть.</b> ' + esc(k.so) + '</p></div>';
    D.body.appendChild(ov);
    var close = function () { ov.remove(); D.removeEventListener('keydown', key, true); };
    var key = function (e) { if (ov.contains(e.target) || e.key === 'Escape') e.stopPropagation(); if (e.key === 'Escape') { if (k.esc && e.target.matches && e.target.matches('[data-esc]')) return; e.preventDefault(); e.stopPropagation(); close(); } };
    D.addEventListener('keydown', key, true); ov.querySelector('.wi-x').onclick = close; ov.onclick = function (e) { if (e.target === ov) close(); };
    if (k.init) try { k.init(ov); } catch (e) { console.error(e); }
    ov.querySelector('.wi-x').focus();
  }
  window.WHATIF = { find: find, open: open, list: K, text: txt,
    button: function (q) { var k = find(q); return k ? '<button class="wi-open" data-wi>🔬 ' + (k.mode === 'до' ? 'До и после' : 'С этим и без этого') + '</button>' : ''; },
    wire: function (root, q) { css(); (root || D).querySelectorAll('[data-wi]').forEach(function (b) { b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); open(q); }; }); } };
})();
