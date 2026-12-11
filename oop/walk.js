/* 🎬 Разбор задачи «Сделай сам»: курсор сам решает задачу по шагам (палитра → Object Inspector → события → код → F9)
   и на каждом шаге объясняет, что это и почему, со ссылкой на нужное место лекции.
   Компоненты и их свойства — в UI ниже, код берётся из решения задачи (t.sol) и режется на куски. */
window.OOP_WALK = (function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var b64 = function (s) { return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  var lec = function (n, kw) { return !n ? '' : ' <a class="wk-lk" target="_blank" href="#/' + n + '/lec/k-' + b64(kw) + '">📖 в лекции ' + n + '</a>'; };

  /* компоненты на форме для каждой задачи: [форма, тип, имя, x, y, {свойства}, w, h] */
  var UI = {
    '7.0': [['Form1', 'TButton', 'Button1', 24, 24, { Caption: 'Красный' }], ['Form1', 'TButton', 'Button2', 24, 64, { Caption: 'Зелёный' }], ['Form1', 'TButton', 'Button3', 24, 104, { Caption: 'Синий' }]],
    '9.0': [['Form1', 'TLabel', 'Label1', 24, 24, { Caption: '0 сек' }], ['Form1', 'TButton', 'Button1', 24, 64, { Caption: 'Старт/Стоп' }], ['Form1', 'TTimer', 'Timer1', 220, 24, {}]],
    '10.0': [['Form1', 'TEdit', 'Edit1', 24, 20, { Text: '' }], ['Form1', 'TEdit', 'Edit2', 24, 52, { Text: '' }], ['Form1', 'TEdit', 'Edit3', 24, 84, { Text: '' }], ['Form1', 'TButton', 'Button1', 24, 124, { Caption: 'Купить' }],
      ['Form2', 'TLabel', 'Label1', 20, 14, {}], ['Form2', 'TLabel', 'Label2', 20, 38, {}], ['Form2', 'TLabel', 'Label3', 20, 62, {}], ['Form2', 'TLabel', 'Label4', 20, 92, {}], ['Form2', 'TLabel', 'Label5', 20, 122, {}]],
    '10.1': [['Form1', 'TButton', 'Button1', 24, 24, { Caption: 'Show' }], ['Form1', 'TButton', 'Button2', 24, 64, { Caption: 'ShowModal' }], ['Form1', 'TButton', 'Button3', 24, 104, { Caption: 'Visible' }],
      ['Form2', 'TButton', 'Button4', 24, 24, { Caption: 'Спрятать' }]],
    '11.0': [['Form1', 'TEdit', 'Edit1', 24, 20, { Text: '' }], ['Form1', 'TLabel', 'Label1', 24, 56, { Caption: '' }], ['Form1', 'TCheckBox', 'CheckBox1', 24, 88, { Caption: 'Кельвины' }], ['Form1', 'TButton', 'Button1', 24, 120, { Caption: 'Очистить' }]],
    '11.1': [['Form1', 'TEdit', 'Edit1', 24, 20, { Text: '' }], ['Form1', 'TEdit', 'Edit2', 24, 52, { Text: '' }], ['Form1', 'TEdit', 'Edit3', 24, 84, { Text: '' }], ['Form1', 'TButton', 'Button1', 24, 124, { Caption: 'Рассчитать' }],
      ['Form2', 'TMemo', 'Memo1', 16, 12, {}, 260, 110], ['Form2', 'TLabel', 'Label1', 16, 134, { Caption: '' }]],
    '11.2': [['Form1', 'TPanel', 'Panel1', 24, 24, { Caption: 'Наведи мышь', Cursor: 'crHandPoint', Hint: 'Это панель', ShowHint: 'true' }, 220, 100], ['Form1', 'TLabel', 'Label1', 24, 144, { Caption: '' }]],
    '11.3': [['Form1', 'TEdit', 'Edit1', 24, 20, { Text: '', MaxLength: '10' }], ['Form1', 'TEdit', 'Edit2', 24, 52, { Text: '', PasswordChar: '*' }], ['Form1', 'TButton', 'Button1', 24, 90, { Caption: 'Войти', Default: 'true' }],
      ['Form1', 'TButton', 'Button2', 112, 90, { Caption: 'Отмена', Cancel: 'true' }], ['Form1', 'TLabel', 'Label1', 24, 128, { Caption: '' }]],
    '11.4': [['Form1', 'TMemo', 'Memo1', 16, 12, {}, 240, 130], ['Form1', 'TButton', 'Button1', 270, 12, { Caption: 'Шире' }]],
    '12.1': [['Form1', 'TEdit', 'Edit1', 16, 12, {}], ['Form1', 'TMemo', 'Memo1', 16, 42, {}, 170, 110], ['Form1', 'TGroupBox', 'GroupBox1', 200, 12, { Caption: 'Кнопки' }, 150, 140],
      ['Form1', 'TButton', 'Button1', 16, 166, { Caption: 'Родители' }], ['Form1', 'TButton', 'Button2', 104, 166, { Caption: 'Добавить' }], ['Form1', 'TButton', 'Button3', 192, 166, { Caption: 'Удалить' }]],
    '13.1': [['Form1', 'TMemo', 'Memo1', 16, 12, {}, 220, 130], ['Form1', 'TButton', 'Button1', 250, 12, { Caption: 'Создать' }], ['Form1', 'TButton', 'Button2', 250, 50, { Caption: 'Удалить' }]],
    '14.0': [['Form1', 'TEdit', 'Edit1', 24, 20, { Text: '' }], ['Form1', 'TButton', 'Button1', 24, 56, { Caption: 'Установить' }], ['Form1', 'TLabel', 'Label1', 24, 96, { Caption: '' }]],
    '15.0': [['Form1', 'TNumEdit', 'NumEdit1', 24, 20, {}], ['Form1', 'TNumEdit', 'NumEdit2', 24, 52, {}], ['Form1', 'TButton', 'Button1', 24, 88, { Caption: 'Посчитать' }], ['Form1', 'TLabel', 'Label1', 24, 126, { Caption: '' }]],
    '15.1': [['Form1', 'TMemo', 'Memo1', 12, 12, { ScrollBars: 'ssBoth' }, 230, 150], ['Form1', 'TButton', 'Button1', 256, 12, { Caption: 'Открыть' }], ['Form1', 'TButton', 'Button2', 256, 40, { Caption: 'Сохранить' }],
      ['Form1', 'TButton', 'Button3', 256, 68, { Caption: 'Шрифт' }], ['Form1', 'TButton', 'Button4', 256, 96, { Caption: 'Копировать' }], ['Form1', 'TButton', 'Button5', 256, 124, { Caption: 'Вставить' }],
      ['Form1', 'TButton', 'Button6', 256, 152, { Caption: 'Дата' }], ['Form1', 'TOpenDialog', 'OpenDialog1', 12, 172, {}], ['Form1', 'TSaveDialog', 'SaveDialog1', 44, 172, {}], ['Form1', 'TFontDialog', 'FontDialog1', 76, 172, {}],
      ['Form1', 'TDateTimePicker', 'DateTimePicker1', 116, 172, {}], ['Form1', 'TStatusBar', 'StatusBar1', 0, 200, {}]]
  };
  /* правки решения перед разбором (имена, которые совпали бы на двух формах) */
  var FIX = { '10.1': [['TForm2::Button1Click', 'TForm2::Button4Click']] };

  var WHAT = {
    TButton: 'кнопка', TLabel: 'надпись (Label)', TEdit: 'поле ввода одной строки', TMemo: 'многострочное поле', TCheckBox: 'галочка', TPanel: 'панель', TGroupBox: 'рамка-контейнер',
    TTimer: '<b>невизуальный</b> таймер: на форме значок, при запуске его не видно', TNumEdit: 'наш собственный компонент (поле только для чисел)', TOpenDialog: 'невизуальный диалог «Открыть»',
    TSaveDialog: 'невизуальный диалог «Сохранить»', TFontDialog: 'невизуальный диалог «Шрифт»', TStatusBar: 'строка состояния внизу окна', TDateTimePicker: 'выбор даты'
  };
  var PROP = {
    Caption: 'надпись', Text: 'текст в поле (делаю пустым)', MaxLength: 'максимум символов', PasswordChar: 'вместо букв показываются звёздочки', Default: 'кнопка нажимается по Enter',
    Cancel: 'кнопка нажимается по Esc', Cursor: 'вид курсора мыши над компонентом', Hint: 'текст всплывающей подсказки', ShowHint: 'показывать подсказку', ScrollBars: 'полосы прокрутки'
  };

  /* понятия: [регулярка по коду, тема лекции, слово для поиска в лекции, объяснение] — объясняются один раз, там где встретились впервые */
  var C = [
    [/#include "Unit\d\.h"/, 10, 'Include Unit Hdr', '<code>#include "Unit2.h"</code> — чтобы код одной формы «знал» другую форму (Alt+F11).'],
    [/#include <string>/, 7, 'string', '<code>#include &lt;string&gt;</code> — подключаем тип <code>string</code> (строка).'],
    [/class \w+\s*:\s*public/, 12, ': public', '<code>class B : public A</code> — <b>наследование</b>: B получает всё, что есть у A, и добавляет своё.'],
    [/^class \w+\s*$|^class \w+\s*\{/m, 8, 'class', '<code>class Имя { … };</code> — объявление класса: чертёж будущих объектов. В конце обязательно <code>;</code>.'],
    [/private:/, 8, 'private', '<code>private:</code> — закрытая часть: видна только внутри класса (<b>инкапсуляция</b>).'],
    [/protected:/, 12, 'protected', '<code>protected:</code> — снаружи закрыто, но наследникам видно.'],
    [/public:/, 8, 'public', '<code>public:</code> — открытая часть: это можно вызывать снаружи.'],
    [/virtual/, 12, 'virtual', '<code>virtual</code> — виртуальный метод: через указатель на базовый класс вызовется версия настоящего объекта (<b>полиморфизм</b>).'],
    [/\)\s*:\s*[A-Z]\w*\(/, 12, 'конструктор', '<code>: Vehicle(b, s)</code> после конструктора — передаём параметры конструктору базового класса.'],
    [/^\s*~\w+\(/m, 13, 'деструктор', '<code>~Имя()</code> — <b>деструктор</b>: вызывается сам, когда объект уничтожается (конец блока <code>{ }</code> или <code>delete</code>).'],
    [/^\s*([A-Z]\w*)\(([^;)]*)\)\s*(:|\{)/m, 13, 'конструктор', '<b>Конструктор</b> — метод с именем класса и без типа результата. Вызывается сам, когда объект создаётся, и задаёт начальные значения полей.'],
    [/static /, 8, 'static', '<code>static</code> поле — одно на все объекты класса (общий счётчик).'],
    [/^int \w+::\w+ = /m, 8, 'static', 'Статическое поле ещё раз определяем снаружи класса: <code>int Car::count = 0;</code>.'],
    [/\)\s*const\b/, 13, 'const', '<code>const</code> после скобок метода — метод только читает объект и ничего в нём не меняет.'],
    [/__property/, 14, '__property', '<code>__property</code> — свойство: снаружи пишем как поле, а внутри <code>read</code>/<code>write</code> вызывают поле или метод (там можно проверить значение).'],
    [/\bnew [A-Z]/, 13, 'new', '<code>new</code> создаёт объект в динамической памяти и возвращает <b>указатель</b> на него.'],
    [/\bdelete\b/, 13, 'delete', '<code>delete</code> уничтожает объект, созданный через <code>new</code> (сработает деструктор).'],
    [/int main\(/, 9, 'main', '<code>main</code> — отсюда начинается консольная программа. <code>getch()</code> ждёт клавишу, чтобы окно не закрылось сразу.'],
    [/cout <</, 8, 'cout', '<code>cout &lt;&lt;</code> — вывод на экран, <code>endl</code> — перевод строки.'],
    [/cin >>/, 8, 'cin', '<code>cin &gt;&gt; x</code> — ввод с клавиатуры в переменную.'],
    [/\b[a-z]\w*\.[a-z]\w*\(/, 8, 'точк', 'Точка <code>объект.метод()</code> — обращение к обычному объекту.'],
    [/Color\s*=\s*cl/, 11, 'Color', '<code>Color = clRed</code> — свойство «цвет». Цвета в Builder начинаются с <code>cl</code>. Внутри метода формы можно не писать <code>Form1-&gt;</code>.'],
    [/->Caption\s*=/, 11, 'Caption', '<code>Label1-&gt;Caption = …</code> — меняем надпись: текст на экране сразу обновится. Стрелка <code>-&gt;</code> — потому что компоненты в Builder — <b>указатели</b>.'],
    [/->Text\b/, 11, 'Text', '<code>Edit1-&gt;Text</code> — то, что пользователь ввёл в поле (это текст, тип AnsiString).'],
    [/StrTo(Int|Float)/, 10, 'StrToFloat', '<code>StrToInt</code> / <code>StrToFloat</code> — текст → число. Без этого считать нельзя.'],
    [/(Int|Float)ToStr/, 10, 'FloatToStr', '<code>IntToStr</code> / <code>FloatToStr</code> — число → текст, чтобы показать его в Caption.'],
    [/ShowMessage/, 0, '', '<code>ShowMessage("…")</code> — простое окно с сообщением и кнопкой OK.'],
    [/MessageBox/, 15, 'MessageBox', '<code>Application-&gt;MessageBox(текст, заголовок, MB_YESNO)</code> — окно с кнопками Да/Нет; ответ сравниваем с <code>IDYES</code> / <code>IDNO</code>.'],
    [/\bif\s*\(/, 10, 'if', '<code>if (условие) … else …</code> — выбор: если условие верно — первое, иначе — второе.'],
    [/Form2->\w+->/, 10, 'Form2', '<code>Form2-&gt;Label1-&gt;Caption = …</code> — из Form1 пишем прямо в компонент второй формы.'],
    [/Form1->\w+->/, 10, 'Form1', '<code>Form1-&gt;Edit2-&gt;Text</code> — из Form2 читаем поле первой формы (для этого в Unit2 подключён Unit1.h).'],
    [/->ShowModal\(\)/, 10, 'ShowModal', '<code>ShowModal()</code> — <b>модальное</b> окно: пока его не закрыли, первая форма не отвечает.'],
    [/->Show\(\)/, 10, 'Show()', '<code>Form2-&gt;Show()</code> — показать форму; обе формы работают одновременно.'],
    [/Visible\s*=/, 10, 'Visible', '<code>Visible = true</code> — показать форму через <b>свойство</b>, без метода.'],
    [/\bHide\(\)/, 10, 'Hide', '<code>Hide()</code> — спрятать форму (объект не удаляется, его можно показать снова).'],
    [/FormShow/, 11, 'OnShow', 'Событие <code>OnShow</code> срабатывает каждый раз, когда форму показывают.'],
    [/Enabled/, 10, 'Enabled', '<code>Enabled</code> — включён ли компонент (true/false). <code>!</code> переворачивает: true ↔ false.'],
    [/\w\+\+/, 9, '++', '<code>k++</code> — прибавить 1.'],
    [/->Checked/, 11, 'Checked', '<code>CheckBox1-&gt;Checked</code> — <code>true</code>, если галочка стоит.'],
    [/->Clear\(\)/, 11, 'Clear', '<code>Clear()</code> — это <b>метод</b> (действие): очистить.'],
    [/Lines->Add/, 11, 'Lines->Add', '<code>Memo1-&gt;Lines-&gt;Add("…")</code> — добавить строку в Memo.'],
    [/Shift\.Contains/, 11, 'Shift', '<code>Shift.Contains(ssLeft)</code> — зажата ли левая кнопка мыши. <code>X</code>, <code>Y</code> — координаты мыши, их даёт само событие.'],
    [/SetFocus/, 11, 'SetFocus', '<code>SetFocus()</code> — поставить курсор ввода в это поле.'],
    [/Font->Color|->Font = /, 11, 'Font', '<code>Font</code> — шрифт компонента; шрифт тоже объект, у него свои свойства (<code>Font-&gt;Color</code>).'],
    [/Action = caNone/, 11, 'OnClose', '<code>Action = caNone</code> в <code>OnClose</code> — отменить закрытие окна.'],
    [/Width = Width/, 11, 'OnResize', 'Меняем свойство <code>Width</code> формы — из-за этого сработает событие <code>OnResize</code>.'],
    [/\bClose\(\)/, 11, 'Close', '<code>Close()</code> — закрыть форму.'],
    [/ClassParent|ClassName|ClassType/, 12, 'ClassParent', '<code>ClassType()</code>, <code>ClassName()</code>, <code>ClassParent()</code> — узнать класс объекта и его родителя, и так до <code>TObject</code>.'],
    [/->Parent\s*=/, 12, 'Parent', '<code>b-&gt;Parent = GroupBox1</code> — где показать кнопку, созданную в коде. Без <code>Parent</code> её не видно.'],
    [/Execute\(\)/, 15, 'Execute', '<code>OpenDialog1-&gt;Execute()</code> — открыть диалог; <code>true</code>, если пользователь нажал OK.'],
    [/LoadFromFile|SaveToFile/, 15, 'LoadFromFile', '<code>Lines-&gt;LoadFromFile</code> / <code>SaveToFile</code> — прочитать файл в Memo / записать Memo в файл.'],
    [/Clipboard/, 15, 'Clipboard', '<code>CopyToClipboard</code> / <code>PasteFromClipboard</code> — копировать и вставить через буфер обмена.'],
    [/DateToStr/, 15, 'DateTimePicker', '<code>DateToStr(…)</code> — дата → текст.'],
    [/SimpleText/, 15, 'StatusBar', '<code>StatusBar1-&gt;SimpleText</code> — текст в строке состояния.'],
    [/->Value/, 15, 'TNumEdit', '<code>NumEdit1-&gt;Value</code> — свойство нашего компонента TNumEdit: там уже число, StrToInt не нужен.'],
    [/->\w+/, 8, '->', 'Стрелка <code>-&gt;</code> — обращение через <b>указатель</b>.']
  ];
  var GLOBAL = [10, 'глобальн', 'Переменная <b>вне функций</b> (глобальная) — живёт всё время работы программы и видна во всех обработчиках.'];

  /* решение → куски: include / class / glob / main / handler */
  function parse(sol) {
    var parts = sol.split(/^\/\/=+ *(Unit\d+)\.cpp(.*)$/m), segs = [], out = [];
    segs.push(['Unit1', '', parts[0]]); for (var i = 1; i < parts.length; i += 3) segs.push([parts[i], parts[i + 1], parts[i + 2]]);
    segs.forEach(function (sg) {
      var u = sg[0], inc = /#include "(Unit\d+)\.h"/.exec(sg[1]); if (inc) out.push({ k: 'incl', u: u, h: inc[1] });
      var L = sg[2].split('\n'), j = 0, glob = [];
      var flush = function () { if (glob.length) { out.push({ k: 'glob', u: u, text: glob.join('\n') }); glob = []; } };
      var block = function () { var d = 0, seen = false, s = j; for (; j < L.length; j++) { var l = L[j].replace(/"[^"]*"|\/\/.*$/g, ''); d += (l.match(/\{/g) || []).length; if (/\{/.test(l)) seen = true; d -= (l.match(/\}/g) || []).length; if (seen && d <= 0) break; } j++; return L.slice(s, j); };
      while (j < L.length) {
        var l = L[j], m;
        if (!l.trim() || /^\/\/-{5,}/.test(l)) { flush(); j++; continue; }
        if ((m = /^#include "(Unit\d+)\.h"/.exec(l))) { flush(); out.push({ k: 'incl', u: u, h: m[1] }); j++; continue; }
        if (/^#include </.test(l)) { flush(); out.push({ k: 'inc', u: u, text: l.replace(/\s*\/\/.*$/, '') }); j++; continue; }
        if ((m = /^void __fastcall T(Form\d+)::(\w+)\(/.exec(l))) {
          flush(); var B = block(), txt = B.join('\n'), a = txt.indexOf('{'), b = txt.lastIndexOf('}'), body = txt.slice(a + 1, b), note = (/\)\s*\/\/\s*(.+)$/.exec(L[j - B.length]) || [])[1];
          var bl = body.replace(/^\s*\n|\n\s*$/g, '').split('\n'); if (bl.length === 1) bl = [bl[0].trim()]; else { var ind = Math.min.apply(null, bl.filter(function (x) { return x.trim(); }).map(function (x) { return x.match(/^ */)[0].length; })); bl = bl.map(function (x) { return x.slice(ind); }); }
          out.push({ k: 'h', u: 'Unit' + m[1].slice(4), f: m[1], h: m[2], body: bl.join('\n'), note: note }); continue;
        }
        if (/^class \w+/.test(l)) { flush(); out.push({ k: 'class', u: u, name: /^class (\w+)/.exec(l)[1], text: block().join('\n') }); continue; }
        if (/^int main\(/.test(l)) { flush(); out.push({ k: 'main', u: u, text: block().join('\n') }); continue; }
        glob.push(l); j++;
      }
      flush();
    });
    return out;
  }

  function evOf(f, h) { var m = /^Form([A-Z]\w*)$/.exec(h); if (m) return [f, 'On' + m[1]]; m = /^([A-Za-z]+\d+)(\w+)$/.exec(h); return m ? [m[1], 'On' + m[2]] : [f, 'OnClick']; }

  function build(n, ti, t) {
    var key = n + '.' + ti, P = JSON.parse(JSON.stringify(t.project)), ui = UI[key] || [], sol = t.sol;
    (FIX[key] || []).forEach(function (r) { sol = sol.split(r[0]).join(r[1]); });
    var seen = {}, steps = [], cons = !!P.console;
    var why = function (code, extra) {
      var li = (extra || []).slice();
      C.forEach(function (c) { if (li.length < 5 && c[0].test(code) && !seen[c[3]]) { seen[c[3]] = 1; li.push(c[3] + lec(c[1], c[2])); } });
      return li.length ? '<ul class="wk">' + li.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' : '';
    };
    /* форма побольше, чтобы всё влезло */
    ui.forEach(function (c) { var F = P.forms.filter(function (f) { return f.name === c[0]; })[0]; if (F) { F.w = Math.max(F.w || 320, c[3] + (c[6] || 130) + 20); F.h = Math.max(F.h || 220, c[4] + (c[7] || 30) + 40); } });
    if (!cons) steps.push({ t: 'Это пустой проект: <b>Form1</b> — окно будущей программы. Слева <b>Object Inspector</b>, сверху <b>палитра компонентов</b>. Сначала кладу компоненты, потом пишу код.', hl: 'form' });
    else steps.push({ t: 'Это <b>консольный</b> проект (File → New → Other → Console Wizard): форм нет, только <b>Unit1.cpp</b> с <code>main</code>. Пишу классы выше <code>main</code>, а в <code>main</code> создаю объекты.', hl: 'code', why: why('int main(') });
    var hasF2 = P.forms && P.forms.some(function (f) { return f.name === 'Form2'; });
    ui.forEach(function (c) {
      var act = [];
      if (c[0] === 'Form2' && !hasF2) { hasF2 = true; steps.push({ t: 'Нужна вторая форма: меню <b>File → New → Form</b>. Появилась <b>Form2</b> и её файлы <b>Unit2.cpp</b> / <b>Unit2.h</b>.', why: why('', ['Каждая форма — свой класс (<code>TForm2</code>) и свой модуль Unit2.' + lec(10, 'New → Form')]), do: [{ a: 'newform' }] }); }
      var d = { a: 'drop', f: c[0], t: c[1], n: c[2], x: c[3], y: c[4] }; if (c[6]) d.w = c[6]; if (c[7]) d.h = c[7]; act.push(d);
      var pr = Object.keys(c[5]);
      pr.forEach(function (p) { act.push({ a: 'prop', n: c[2], p: p, v: c[5][p] }); });
      var tab = (BSim.T[c[1]] || {}).tab || 'Standard';
      steps.push({
        t: 'Палитра, вкладка <b>' + tab + '</b> → <b>' + c[1] + '</b> → щелчок по ' + (c[0] === 'Form2' ? '<b>Form2</b>' : 'форме') + '. Появился объект <b>' + c[2] + '</b>' + (pr.length ? '. В Object Inspector (Properties): ' + pr.map(function (p) { return '<b>' + p + '</b> = ' + (c[5][p] === '' ? '<i>пусто</i>' : '«' + esc(c[5][p]) + '»'); }).join(', ') : '') + '.',
        why: why('', [c[2] + ' — ' + (WHAT[c[1]] || 'компонент') + '. Это <b>объект</b> класса ' + c[1] + '; Builder сам допишет <code>' + c[1] + ' *' + c[2] + ';</code> в класс формы (Unit' + c[0].slice(4) + '.h).' + (seen.obj ? '' : lec(9, 'палитр'))].concat(pr.filter(function (p) { return PROP[p]; }).map(function (p) { return '<b>' + p + '</b> — ' + PROP[p] + '.'; }))),
        hl: c[0] === 'Form1' ? 'palette' : null, do: act
      }); seen.obj = 1;
    });
    var parts = parse(sol);
    parts.filter(function (p) { return p.k === 'incl'; }).forEach(function (p) {
      steps.push({ t: 'Открываю код <b>' + p.u + '.cpp</b> и подключаю ' + p.h + ': <b>File → Include Unit Hdr</b> (Alt+F11) → <b>' + p.h + '</b>. Вверху появилась строка <code>#include "' + p.h + '.h"</code>.', why: why('#include "' + p.h + '.h"'), do: [{ a: 'view', v: 'code', u: p.u }, { a: 'incl', u: p.u, h: p.h }] });
    });
    var insBefore = function (u, anchor, text) { return { a: 'fn', f: async function (S, fast) { var s = S.P.units[u], j = s.indexOf(anchor); if (j < 0) j = s.length; await S.typeInto(u, j, j, text, fast); } }; };
    var append = function (u, text) { return { a: 'fn', f: async function (S, fast) { var s = S.P.units[u].replace(/\s*$/, '\n'); S.P.units[u] = s; await S.typeInto(u, s.length, s.length, text + '\n', fast); } }; };
    parts.forEach(function (p) {
      if (p.k === 'incl') return;
      if (p.k === 'inc') steps.push({ t: 'Вверху файла подключаю библиотеку: <code>' + esc(p.text) + '</code>.', why: why(p.text), do: [insBefore(p.u, cons ? '#pragma hdrstop' : '#pragma hdrstop', p.text + '\n')] });
      else if (p.k === 'class') steps.push({ t: 'Пишу класс <b>' + p.name + '</b>' + (cons ? ' — выше <code>main</code>' : ' — в Unit1.cpp, после строки <code>TForm1 *Form1;</code>') + '. Смотри, что внутри:', why: why(p.text), do: [cons ? insBefore(p.u, '#pragma argsused', p.text + '\n') : append(p.u, p.text)] });
      else if (p.k === 'glob') { var gw = why(p.text, /^\w[\w\s*]*\s\**\w+\s*(=[^;]*)?;/m.test(p.text) && !/::/.test(p.text) ? [GLOBAL[2] + lec(GLOBAL[0], GLOBAL[1])] : []); steps.push({ t: 'Вне функций пишу: <code>' + esc(p.text.split('\n')[0]) + '</code>' + (p.text.indexOf('\n') > 0 ? ' …' : '') + '.', why: gw, do: [cons ? insBefore(p.u, '#pragma argsused', p.text + '\n') : append(p.u, p.text)] }); }
      else if (p.k === 'main') steps.push({ t: 'Заполняю <code>main</code>: создаю объекты и вызываю их методы — по порядку, как в условии.', why: why(p.text), do: [{ a: 'fn', f: async function (S, fast) { var s = S.P.units[p.u], a = s.indexOf('int main('), b = s.indexOf('\n}', a) + 2; await S.typeInto(p.u, a, b, p.text, fast); } }] });
      else if (p.k === 'h') {
        var ne = evOf(p.f, p.h), btn = /^Button/.test(ne[0]) && ne[1] === 'OnClick', who = ne[0] === p.f ? 'формы <b>' + p.f + '</b>' : '<b>' + ne[0] + '</b>';
        steps.push({
          t: 'Событие <b>' + ne[1] + '</b> у ' + who + (p.note ? ' («' + esc(p.note) + '»)' : '') + ': ' + (btn ? '<b>двойной щелчок по кнопке</b>' : 'выделяю ' + (ne[0] === p.f ? 'форму' : ne[0]) + ' → Object Inspector → вкладка <b>Events</b> → двойной щелчок в строке <b>' + ne[1] + '</b>') + '. Builder создал пустой обработчик <code>' + p.h + '</code> — пишу код внутри <code>{ }</code>.',
          why: why(p.body, seen['ev'] ? [] : ['<b>Обработчик события</b> — метод формы, который Builder вызовет сам, когда событие случится.' + lec(9, 'событи')]), do: [btn ? { a: 'dbl', n: ne[0] } : { a: 'ev', n: ne[0], e: ne[1] }, { a: 'code', u: p.u, h: p.h, body: p.body }]
        }); seen.ev = 1;
      }
    });
    steps.push({ t: '<b>F9</b> — запуск. Программа заработала' + (cons ? ': смотри вывод в консоли' + (/cin >>/.test(sol) ? ' и введи числа' : '') : ' — попробуй сам понажимать') + '. Закрыть — <b>■ Закрыть программу</b>.', hl: 'run', do: [{ a: 'run' }] });
    return { project: P, steps: steps, installed: t.installed,
      first: 'Смотри, как решается задача <b>«' + esc(t.title) + '»</b>: курсор сам всё сделает, а здесь — объяснение каждого шага и ссылка в лекцию. Жми «Начать» (или «Всё подряд»).',
      end: 'Разбор окончен. Теперь нажми <b>«← К задаче»</b> и сделай так же сам — галочки будут отмечаться.' };
  }
  return { build: build, parse: parse, b64: b64 };
})();
