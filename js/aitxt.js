/* «Итоги для ИИ»: стойка в конце каждой библиотеки.
   Текст, цвета и окно — общие с журналом совёнка (js/aishared.js): если совёнок на экзамене ответил
   по-другому, чем книга в библиотеке, побеждает последний результат совёнка.
   Ничего никуда не отправляет сам — только скачать файл или скопировать текст. */
(function () {
  var AI = window.AITXT = {}, st = C.st;
  try { if (window.AIS && AIS.syncLib(st)) C.save(); } catch (e) { }   /* книги берут цвет совёнка */
  function owl(s) { return window.AIS ? AIS.owlAll(s) : {}; }
  function cfg() { st.aitx = AIS.cfg(st); return st.aitx; }
  AI.text = function (s, o) { return AIS.text(s, C.S[s], st, owl(s), o || cfg(), { name: C.name[s], when: F.when(s) }); };
  AI.open = function (s) {
    var o = cfg(), d = U.dlg('🤖 Итоги для ИИ · ' + C.name[s], AIS.html(C.S[s].open.length > 0));
    d.classList.add('wood', 'wide');
    AIS.bind(d, s, { o: o, save: function () { C.save(); }, all: function () { return AIS.items(C.S[s], st, owl(s)); }, text: function (oo) { return AI.text(s, oo); }, toast: function (m) { U.toast(m); } });
  };
})();
