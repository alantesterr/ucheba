/* Для каких вопросов C++ есть показ без кода: ООП и экскурсия по Builder (окна, Unit1.h, строки Object Inspector) */
(function () {
  var M = window.SHOWMAP = {};
  var R = [
    [/which parameter in a standard event handler|TObject \*Sender/, 'cpp', /TObject \*Sender/, 'Sender — кто вызвал событие. Его Builder пишет в каждом обработчике.'],
    [/TComponent \*Owner/, 'cpp', /TComponent\s*\* ?Owner/, 'Конструктор формы всегда принимает Owner.'],
    [/fastcall ~TForm1/, 'h', /__fastcall TForm1\(/, 'Рядом с конструктором пишут деструктор: то же имя с ~.'],
    [/=> __fastcall|calling convention/, 'h', /__fastcall/, '__fastcall стоит у каждого обработчика и конструктора.'],
    [/extern/, 'h', /extern/, 'extern: переменная Form1 создана в другом файле (Unit1.cpp).'],
    [/__published/, 'h', /__published/, 'Секция __published: сюда Builder сам пишет компоненты и обработчики.'],
    [/visually created compon/, 'h', /__published|TButton \*/, 'В самом Builder компоненты лежат в __published. В тесте базой считается другой вариант, это неточный вопрос.'],
    [/pragma once|only once/, 'h', /#ifndef|#define|pragma once/, 'Защита от повторного подключения. Builder делает её через #ifndef.'],
    [/hpp|included header file|included in the \.h/, 'h', /#include/, 'Подключения в начале Unit1.h.'],
    [/base VCL class do most standard forms|inherit from which class|FireMonkey/, 'h', /class TForm1/, 'После двоеточия базовый класс: TForm.'],
    [/keyword is used to declare the form class/, 'h', /class TForm1/, 'Слово class перед TForm1.'],
    [/typical prefix/, 'h', /class TForm1/, 'Имя класса формы начинается с T.'],
    [/contains the constructor|public section/, 'h', /public:|__fastcall TForm1\(/, 'Секция public: конструктор и то, что видно снаружи.'],
    [/custom helper methods|private section/, 'h', /private:/, 'private: для своих полей и методов, снаружи не видно.'],
    [/declare a vis|pointer to a TLabel|component pointer|accidentally delete|forward pointers/i, 'h', /T(Button|Label|Edit) \*/, 'Компонент формы — это указатель на класс: TEdit *Edit1.'],
    [/declaring methods|declaration to the \.h|event handler declaration|event handler function/, 'h', /Button1Click/, 'Объявление обработчика в Unit1.h. Тип, __fastcall и Sender должны совпасть с Unit1.cpp.'],
    [/event handler|special procedure that is used to react/, 'cpp', /Button1Click/, 'Обработчик события: функция, которую Builder вызывает сам.'],
    [/=> Object Inspector/, 'ring', '.oi', 'Object Inspector: здесь смотрят и меняют свойства и события.'],
    [/=> Code Editor/, 'ring', '.bx-ed', 'Code Editor: окно с кодом.'],
    [/=> (Components|Visual components|Controls)$/, 'ring', '.bcb-pal', 'Палитра компонентов. Отсюда их кладут на форму.'],
    [/=> Form$/, 'ring', '.frm', 'Форма: на ней лежит всё остальное.'],
    [/Integrated Development Environment/, 'ring', '.bx-bar', 'Всё это вместе и есть IDE: палитра, инспектор, редактор, форма.'],
    [/=> \.bpr/, 'ring', '.bx-title', 'Имя проекта в заголовке. Файл проекта — Project1.bpr.'],
    [/Non-visual|all non-visual|=> To periodically perform/, 'comp', 'TTimer', 'Timer невизуальный: на форме виден только значок, в программе его не видно. Ширины у него нет.'],
    [/=> TEdit$|=> Edit$/, 'comp', 'TEdit', 'Edit: поле ввода.'],
    [/=> Name( and Tag)?$|uniquely identif|Used for uniquely/, 'oi', 'Button1', 'Name', 'Свойство Name есть у каждого компонента.'],
    [/=> (TabOrder)|TabOrder pr/, 'oi', 'Edit1', 'TabOrder', 'TabOrder: порядок перехода по Tab.'],
    [/PasswordChar/, 'oi', 'Edit1', 'PasswordChar', 'PasswordChar: чем закрывать буквы пароля.'],
    [/=> Cancel$|the Cancel property/, 'oi', 'Button1', 'Cancel', 'Cancel = true: кнопка срабатывает по Esc.'],
    [/ParentFont/, 'oi', 'Button1', 'ParentFont', 'ParentFont: взять шрифт у родителя.'],
    [/Font property of a TButton/, 'oi', 'Button1', 'Font', 'Font: имя, размер, цвет, стиль.'],
    [/properties Width and Height/, 'oi', 'Button1', 'Width', 'Width — целое число пикселей.'],
    [/=> Pixels/, 'oi', 'Button1', 'Width', 'Размеры в пикселях.'],
    [/WindowState/, 'oi', 'Form1', 'WindowState', 'WindowState: обычное, свёрнутое, развёрнутое.'],
    [/BorderStyle property in bsDialog|prevent the user from resizing/, 'oi', 'Form1', 'BorderStyle', 'BorderStyle формы: bsDialog запрещает менять размер.'],
    [/FormStyle/, 'oi', 'Form1', 'FormStyle', 'FormStyle = fsStayOnTop: форма поверх остальных.'],
    [/Align property/, 'oi', 'Button1', 'Align', 'Align: прижать к краю и растянуть.'],
    [/akLeft/, 'oi', 'Button1', 'Anchors', 'Anchors: к каким краям привязан компонент.'],
    [/=> Cursor/, 'oi', 'Button1', 'Cursor', 'Cursor: вид указателя над компонентом.'],
    [/=> OnKeyUp/, 'ev', 'Edit1', 'OnKeyUp', 'OnKeyUp: клавишу отпустили.'],
    [/=> Deactivate/, 'ev', 'Form1', 'OnDeactivate', 'OnDeactivate: форма потеряла фокус.'],
    [/onClick$/, 'ev', 'Button1', 'OnClick', 'OnClick: по кнопке щёлкнули.'],
    [/=> OnPaint/, 'ev', 'Form1', 'OnPaint', 'OnPaint: форму пора перерисовать.'],
    [/=> Properties$/, 'ring', '.oi-grid', 'Свойства компонента: как он выглядит и ведёт себя.'],
    [/=> Event$/, 'ev', 'Button1', 'OnClick', 'События на вкладке Events.']
  ];
  var NO = /keyboard|^$/;
  M.tour = function (q) { var r = (q.opts || []).filter(function (o) { return o.right; })[0], s = q.q.replace(/\s+/g, ' ') + ' => ' + (r ? r.t.replace(/\s+/g, ' ').trim() : ''); if (q.topic < 9 || q.topic > 11) return null; for (var i = 0; i < R.length; i++) if (R[i][0].test(s)) return R[i]; return null; };
  M.oop = function (q) { return (q.topic === 7 || q.topic === 8 || (q.topic >= 12 && q.topic <= 14)) && !/__property/.test((q.opts || []).map(function (o) { return o.t; }).join(' ')) && !/message from the operating|when some external actions/.test(q.q); };
  M.has = function (q) { return !!(M.oop(q) || M.tour(q)); };
})();
