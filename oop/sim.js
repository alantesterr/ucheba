/* 🖥 Курс ООП — тренажёр «C++Builder 6»: палитра, дизайнер формы, Object Inspector (Properties / Events),
   редактор Unit1.cpp / Unit1.h, запуск (F9) с настоящим выполнением кода и проигрыватель анимированных шагов. */
(function () {
  'use strict';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  /* ---------- компоненты ---------- */
  var T = {
    TForm: { props: ['Name', 'Caption', 'Color', 'Width', 'Height', 'Position', 'BorderStyle', 'Visible', 'Enabled', 'Cursor', 'FontColor', 'FontSize'], events: ['OnCreate', 'OnShow', 'OnActivate', 'OnPaint', 'OnClick', 'OnDblClick', 'OnClose', 'OnDestroy', 'OnResize', 'OnKeyPress', 'OnMouseMove', 'OnMouseDown', 'OnMouseUp'], def: 'OnCreate' },
    TLabel: { tab: 'Standard', ico: 'A', props: ['Name', 'Caption', 'Left', 'Top', 'Width', 'Height', 'Color', 'FontColor', 'FontSize', 'Alignment', 'AutoSize', 'Transparent', 'Visible', 'Cursor', 'Hint', 'ShowHint'], events: ['OnClick', 'OnDblClick', 'OnMouseMove', 'OnMouseDown', 'OnMouseUp'], def: 'OnClick', w: 60, h: 16 },
    TEdit: { tab: 'Standard', ico: 'ab|', props: ['Name', 'Text', 'Color', 'FontColor', 'FontSize', 'MaxLength', 'PasswordChar', 'ReadOnly', 'TabOrder', 'Left', 'Top', 'Width', 'Height', 'Enabled', 'Visible', 'Cursor', 'Hint', 'ShowHint'], events: ['OnChange', 'OnKeyPress', 'OnClick', 'OnEnter', 'OnExit', 'OnMouseMove', 'OnMouseDown', 'OnMouseUp'], def: 'OnChange', w: 121, h: 21 },
    TMemo: { tab: 'Standard', ico: '≣', props: ['Name', 'Lines', 'Color', 'FontColor', 'FontSize', 'Left', 'Top', 'Width', 'Height', 'ReadOnly', 'ScrollBars', 'WordWrap', 'Visible', 'Cursor'], events: ['OnChange', 'OnClick', 'OnKeyPress', 'OnMouseMove', 'OnMouseDown', 'OnMouseUp'], def: 'OnChange', w: 185, h: 89 },
    TButton: { tab: 'Standard', ico: 'OK', props: ['Name', 'Caption', 'Left', 'Top', 'Width', 'Height', 'Enabled', 'Visible', 'Default', 'Cancel', 'TabOrder', 'Cursor', 'Hint', 'ShowHint'], events: ['OnClick', 'OnEnter', 'OnExit', 'OnMouseMove', 'OnMouseDown', 'OnMouseUp'], def: 'OnClick', w: 75, h: 25 },
    TCheckBox: { tab: 'Standard', ico: '☑', props: ['Name', 'Caption', 'Checked', 'Left', 'Top', 'Width', 'Height', 'Enabled', 'Visible'], events: ['OnClick'], def: 'OnClick', w: 97, h: 17 },
    TListBox: { tab: 'Standard', ico: '☰', props: ['Name', 'Items', 'ItemIndex', 'Left', 'Top', 'Width', 'Height', 'Visible'], events: ['OnClick', 'OnDblClick'], def: 'OnClick', w: 121, h: 97 },
    TComboBox: { tab: 'Standard', ico: '▾', props: ['Name', 'Text', 'Items', 'ItemIndex', 'Left', 'Top', 'Width', 'Visible'], events: ['OnChange', 'OnClick'], def: 'OnChange', w: 145, h: 21 },
    TRadioGroup: { tab: 'Standard', ico: '◉', props: ['Name', 'Caption', 'Items', 'ItemIndex', 'Left', 'Top', 'Width', 'Height', 'Visible'], events: ['OnClick'], def: 'OnClick', w: 185, h: 75 },
    TPanel: { tab: 'Standard', ico: '▭', props: ['Name', 'Caption', 'Color', 'FontColor', 'Left', 'Top', 'Width', 'Height', 'Visible', 'Cursor', 'Hint', 'ShowHint'], events: ['OnClick', 'OnDblClick', 'OnMouseMove', 'OnMouseDown', 'OnMouseUp'], def: 'OnClick', w: 185, h: 41 },
    TMainMenu: { tab: 'Standard', ico: '▤', nv: 1, props: ['Name', 'Items'], events: [], def: '' },
    TImage: { tab: 'Additional', ico: '🖼', props: ['Name', 'Picture', 'Left', 'Top', 'Width', 'Height', 'Stretch', 'Proportional', 'Visible', 'Cursor'], events: ['OnClick', 'OnDblClick', 'OnMouseMove', 'OnMouseDown', 'OnMouseUp'], def: 'OnClick', w: 105, h: 105 },
    TTimer: { tab: 'System', ico: '⏱', nv: 1, props: ['Name', 'Enabled', 'Interval'], events: ['OnTimer'], def: 'OnTimer' },
    TGroupBox: { tab: 'Standard', ico: '⬚', props: ['Name', 'Caption', 'Left', 'Top', 'Width', 'Height', 'Visible'], events: ['OnClick'], def: 'OnClick', w: 185, h: 105 },
    TStatusBar: { tab: 'Win32', ico: '▁', props: ['Name', 'SimplePanel', 'SimpleText', 'Panels', 'Visible'], events: ['OnClick'], def: 'OnClick', w: 200, h: 19 },
    TDateTimePicker: { tab: 'Win32', ico: '📅', props: ['Name', 'Left', 'Top', 'Width', 'Visible'], events: ['OnChange'], def: 'OnChange', w: 186, h: 21 },
    TOpenDialog: { tab: 'Dialogs', ico: '📂', nv: 1, props: ['Name', 'FileName', 'Filter', 'Title'], events: [], def: '' },
    TSaveDialog: { tab: 'Dialogs', ico: '💾', nv: 1, props: ['Name', 'FileName', 'Filter', 'DefaultExt', 'Title'], events: [], def: '' },
    TFontDialog: { tab: 'Dialogs', ico: 'F', nv: 1, props: ['Name'], events: [], def: '' },
    TColorDialog: { tab: 'Dialogs', ico: '🎨', nv: 1, props: ['Name', 'Color'], events: [], def: '' },
    TNumEdit: { tab: 'Samples', ico: '12', props: ['Name', 'Value', 'Left', 'Top', 'Width', 'Height', 'Visible'], events: ['OnChange', 'OnKeyPress'], def: 'OnChange', w: 121, h: 21, hidden: 1 }
  };
  var B = ['true', 'false'], ENUM = { Enabled: B, Visible: B, Checked: B, ReadOnly: B, Stretch: B, Default: B, Cancel: B, ShowHint: B, AutoSize: B, Transparent: B, WordWrap: B, Proportional: B, SimplePanel: B, Cursor: ['crDefault', 'crArrow', 'crHandPoint', 'crIBeam', 'crCross', 'crHourGlass', 'crSizeAll', 'crNo', 'crDrag', 'crHelp'], Alignment: ['taLeftJustify', 'taCenter', 'taRightJustify'], Position: ['poDesigned', 'poScreenCenter', 'poDesktopCenter', 'poDefault', 'poMainFormCenter'], BorderStyle: ['bsSizeable', 'bsSingle', 'bsDialog', 'bsNone', 'bsToolWindow'], ScrollBars: ['ssNone', 'ssVertical', 'ssHorizontal', 'ssBoth'] };
  var TABS = ['Standard', 'Additional', 'Win32', 'System', 'Dialogs', 'Samples'];
  var DEFP = { Caption: function (c) { return c.name; }, Text: function (c) { return c.name; }, Enabled: 'true', Visible: 'true', Checked: 'false', ItemIndex: '-1', Items: '', Lines: function (c) { return c.name; }, Interval: '1000', Color: 'clBtnFace', ReadOnly: 'false', ScrollBars: 'ssNone', FontColor: 'clBlack', FontSize: '8', Value: '0', Stretch: 'false', Picture: '(None)', Default: 'false', FileName: '', Filter: '', Title: '', Cursor: 'crDefault', Hint: '', ShowHint: 'false', MaxLength: '0', PasswordChar: '#0', TabOrder: '0', Cancel: 'false', Alignment: 'taLeftJustify', AutoSize: 'true', Transparent: 'false', WordWrap: 'true', Proportional: 'false', SimplePanel: 'false', SimpleText: '', Panels: '', DefaultExt: '' };
  var CURS = { crDefault: 'default', crArrow: 'default', crHandPoint: 'pointer', crIBeam: 'text', crCross: 'crosshair', crHourGlass: 'wait', crSizeAll: 'move', crNo: 'not-allowed', crDrag: 'grabbing', crHelp: 'help' };
  var PAR = { TButton: 'TButtonControl', TButtonControl: 'TWinControl', TCheckBox: 'TCustomCheckBox', TCustomCheckBox: 'TButtonControl', TEdit: 'TCustomEdit', TNumEdit: 'TEdit', TCustomEdit: 'TWinControl', TMemo: 'TCustomMemo', TCustomMemo: 'TCustomEdit', TLabel: 'TCustomLabel', TCustomLabel: 'TGraphicControl', TImage: 'TGraphicControl', TGraphicControl: 'TControl', TWinControl: 'TControl', TControl: 'TComponent', TComponent: 'TPersistent', TPersistent: 'TObject', TPanel: 'TCustomPanel', TCustomPanel: 'TCustomControl', TCustomControl: 'TWinControl', TListBox: 'TCustomListBox', TCustomListBox: 'TWinControl', TComboBox: 'TCustomComboBox', TCustomComboBox: 'TWinControl', TRadioGroup: 'TCustomRadioGroup', TCustomRadioGroup: 'TCustomGroupBox', TGroupBox: 'TCustomGroupBox', TCustomGroupBox: 'TCustomControl', TTimer: 'TComponent', TCommonDialog: 'TComponent', TOpenDialog: 'TCommonDialog', TSaveDialog: 'TOpenDialog', TFontDialog: 'TCommonDialog', TColorDialog: 'TCommonDialog', TStatusBar: 'TCustomStatusBar', TCustomStatusBar: 'TWinControl', TDateTimePicker: 'TCommonCalendar', TCommonCalendar: 'TWinControl', TMainMenu: 'TMenu', TMenu: 'TComponent', TForm: 'TCustomForm', TCustomForm: 'TScrollingWinControl', TScrollingWinControl: 'TWinControl' };
  var clsInfo = function (t) { return t ? { __cls: t, ClassName: function () { return t; }, ClassParent: function () { return PAR[t] ? clsInfo(PAR[t]) : null; }, InheritsFrom: function (x) { var n = x && x.__cls || x; for (var k = t; k; k = PAR[k]) if (k === n) return true; return false; } } : null; };
  function propOf(c, p) { var v = c.props[p]; if (v != null) return v; if (p === 'Name') return c.name; if (p === 'Left') return String(c.x); if (p === 'Top') return String(c.y); if (p === 'Width') return String(c.w); if (p === 'Height') return String(c.h); var d = DEFP[p]; return typeof d === 'function' ? d(c) : (d == null ? '' : d); }

  function SIG(e) { return { KeyPress: '(TObject *Sender, char &Key)', MouseMove: '(TObject *Sender, TShiftState Shift, int X, int Y)', MouseDown: '(TObject *Sender, TMouseButton Button, TShiftState Shift, int X, int Y)', MouseUp: '(TObject *Sender, TMouseButton Button, TShiftState Shift, int X, int Y)', Close: '(TObject *Sender, TCloseAction &Action)' }[e] || '(TObject *Sender)'; }
  var CPP_HEAD = function (u) { return '//---------------------------------------------------------------------------\n#include <vcl.h>\n#pragma hdrstop\n\n#include "' + u + '.h"\n'; };
  function newUnit(n) { var u = 'Unit' + n, F = 'Form' + n; return CPP_HEAD(u) + '//---------------------------------------------------------------------------\n#pragma package(smart_init)\n#pragma resource "*.dfm"\nT' + F + ' *' + F + ';\n//---------------------------------------------------------------------------\n__fastcall T' + F + '::T' + F + '(TComponent* Owner)\n        : TForm(Owner)\n{\n}\n//---------------------------------------------------------------------------\n'; }

  /* ---------- подсветка C++ ---------- */
  var KW = /\b(class|struct|public|private|protected|__published|__property|virtual|void|int|double|float|char|bool|long|short|unsigned|return|if|else|for|while|do|switch|case|break|default|continue|new|delete|this|const|static|true|false|include|pragma|__fastcall|PACKAGE|namespace|using|friend|read|write|try|catch|throw|sizeof)\b/g;
  function hl(code) {
    var out = '', re = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|#\w+)/g, last = 0, m;
    var plain = function (s) { return esc(s).replace(KW, '<b>$1</b>').replace(/\b(\d+(\.\d+)?)\b/g, '<i class="nu">$1</i>'); };
    while ((m = re.exec(code))) { out += plain(code.slice(last, m.index)); var t = m[0]; out += t[0] === '/' ? '<i class="cm">' + esc(t) + '</i>' : t[0] === '#' ? '<b class="pp">' + esc(t) + '</b>' : '<i class="st">' + esc(t) + '</i>'; last = re.lastIndex; }
    return out + plain(code.slice(last)) + '\n';
  }

  /* ================= SIM ================= */
  function Sim(el, opt) {
    opt = opt || {}; this.el = el; this.opt = opt; this.listeners = {};
    el.classList.add('bs'); el.innerHTML =
      '<div class="bs-ttl"><span>C++Builder 6 - <b data-pn>Project1</b></span><i>_ □ ×</i></div>' +
      '<div class="bs-menu"><span data-m="File">File</span><span>Edit</span><span>Search</span><span data-m="View">View</span><span data-m="Project">Project</span><span data-m="Run">Run</span><span data-m="Component">Component</span><span>Tools</span><span>Help</span></div>' +
      '<div class="bs-bar"><div class="bs-speed"><button data-act="newform" title="File → New → Form">🗋</button><button data-act="incl" title="File → Include Unit Hdr (Alt+F11)">⇲</button><button data-act="toggle" title="Toggle Form/Unit (F12)">F12</button><button data-act="run" class="run" title="Run (F9)">▶</button><button data-act="stop" title="Program Reset (Ctrl+F2)">■</button></div>' +
      '<div class="bs-pal"><div class="bs-ptabs"></div><div class="bs-pbtns"></div></div></div>' +
      '<div class="bs-main"><div class="bs-oi"><div class="bs-oit">Object Inspector</div><select class="bs-oisel"></select><div class="bs-oitabs"><span data-t="p" class="on">Properties</span><span data-t="e">Events</span></div><div class="bs-grid"></div></div>' +
      '<div class="bs-work"><div class="bs-ctabs"></div><div class="bs-code"><pre class="bs-hl"></pre><textarea class="bs-ta" spellcheck="false"></textarea></div><div class="bs-fwin"><div class="bs-fttl"></div><div class="bs-fsurf"></div></div><div class="bs-fsw"></div></div></div>' +
      '<div class="bs-msg"></div><div class="bs-cur"></div><div class="bs-run" hidden></div>';
    var q = function (s) { return el.querySelector(s); };
    this.$ = { pt: q('.bs-ptabs'), pb: q('.bs-pbtns'), oisel: q('.bs-oisel'), grid: q('.bs-grid'), oitabs: q('.bs-oitabs'), ctabs: q('.bs-ctabs'), code: q('.bs-code'), hl: q('.bs-hl'), ta: q('.bs-ta'), fwin: q('.bs-fwin'), fttl: q('.bs-fttl'), surf: q('.bs-fsurf'), fsw: q('.bs-fsw'), msg: q('.bs-msg'), cur: q('.bs-cur'), run: q('.bs-run'), work: q('.bs-work') };
    this.tab = 'Standard'; this.oiTab = 'p'; this.view = 'form'; this.place = null; this.installed = {};
    this.load(opt.project || null); this.bind();
  }
  Sim.prototype.disk = function () { try { var d = JSON.parse(localStorage.getItem('oop-disk') || 'null'); if (d) return d; } catch (e) { } return { 'notes.txt': 'Привет!\nЭто файл notes.txt на «диске» тренажёра.\nОткрой его кнопкой «Открыть».', 'readme.txt': 'C++Builder 6\nЛаба: текстовый редактор' }; };
  Sim.prototype.saveDisk = function (d) { try { localStorage.setItem('oop-disk', JSON.stringify(d)); } catch (e) { } };
  Sim.prototype.on = function (n, f) { (this.listeners[n] = this.listeners[n] || []).push(f); };
  Sim.prototype.emit = function (n, a) { (this.listeners[n] || []).forEach(function (f) { f(a); }); };

  Sim.prototype.load = function (p) {
    p = p ? JSON.parse(JSON.stringify(p)) : { forms: [{ name: 'Form1', props: {}, comps: [], w: 360, h: 240 }] };
    if (p.console) { this.P = p; this.P.units = p.units || { Unit1: '' }; this.P.forms = []; this.cur = { unit: 'Unit1', file: 'cpp' }; this.view = 'code'; this.el.classList.add('cons'); }
    else {
      this.el.classList.remove('cons');
      p.units = p.units || {};
      p.forms.forEach(function (f, i) { f.props = f.props || {}; f.comps = f.comps || []; f.w = f.w || 360; f.h = f.h || 240; f.events = f.events || {}; var n = f.name.slice(4); if (!p.units['Unit' + n]) p.units['Unit' + n] = newUnit(n); f.comps.forEach(function (c) { c.props = c.props || {}; c.events = c.events || {}; var d = T[c.type]; c.w = c.w || d.w || 28; c.h = c.h || d.h || 28; }); });
      this.P = p; this.cur = { unit: 'Unit1', file: 'cpp' }; this.view = p.view || 'form';
    }
    this.form = this.P.forms[0] || null; this.sel = this.form ? this.form.name : null; this.render();
  };
  Sim.prototype.json = function () { return JSON.parse(JSON.stringify(this.P)); };
  Sim.prototype.F = function (n) { return this.P.forms.filter(function (f) { return f.name === n; })[0]; };
  Sim.prototype.comp = function (n) { var r = null, cf = this.form; if (cf) { if (cf.name === n) return cf; for (var i = 0; i < cf.comps.length; i++) if (cf.comps[i].name === n) return cf.comps[i]; } this.P.forms.forEach(function (f) { if (f.name === n) r = f; f.comps.forEach(function (c) { if (c.name === n) r = c; }); }); return r; };
  Sim.prototype.formOf = function (n) { var r = null, cf = this.form; if (cf && (cf.name === n || cf.comps.some(function (c) { return c.name === n; }))) return cf; this.P.forms.forEach(function (f) { if (f.name === n) r = f; f.comps.forEach(function (c) { if (c.name === n) r = f; }); }); return r; };
  Sim.prototype.header = function (f) {
    var n = f.name.slice(4), hs = [];
    f.comps.forEach(function (c) { Object.keys(c.events).forEach(function (e) { hs.push(c.events[e]); }); }); Object.keys(f.events).forEach(function (e) { hs.push(f.events[e]); });
    hs = hs.filter(function (x, i) { return hs.indexOf(x) === i; });
    var sig = function (h) { var m = h.match(/(KeyPress|MouseMove|MouseDown|MouseUp|Close)$/); return SIG(m ? m[1] : ''); };
    return '//---------------------------------------------------------------------------\n#ifndef Unit' + n + 'H\n#define Unit' + n + 'H\n//---------------------------------------------------------------------------\n#include <Classes.hpp>\n#include <Controls.hpp>\n#include <StdCtrls.hpp>\n#include <Forms.hpp>\n//---------------------------------------------------------------------------\nclass T' + f.name + ' : public TForm\n{\n__published:\t// IDE-managed Components\n' +
      f.comps.map(function (c) { return '        ' + c.type + ' *' + c.name + ';\n'; }).join('') + hs.map(function (h) { return '        void __fastcall ' + h + sig(h) + ';\n'; }).join('') +
      'private:\t// User declarations\npublic:\t\t// User declarations\n        __fastcall T' + f.name + '(TComponent* Owner);\n};\n//---------------------------------------------------------------------------\nextern PACKAGE T' + f.name + ' *' + f.name + ';\n//---------------------------------------------------------------------------\n#endif\n';
  };

  /* ---------- отрисовка ---------- */
  Sim.prototype.render = function () { this.rPal(); this.rForm(); this.rOI(); this.rCode(); this.rView(); };
  Sim.prototype.rPal = function () {
    var s = this, $ = this.$;
    $.pt.innerHTML = TABS.map(function (t) { return '<span data-tab="' + t + '" class="' + (t === s.tab ? 'on' : '') + '">' + t + '</span>'; }).join('');
    $.pb.innerHTML = '<button class="arrow' + (!s.place ? ' on' : '') + '" data-pal="" title="Указатель">➚</button>' + Object.keys(T).filter(function (k) { return T[k].tab === s.tab && (!T[k].hidden || s.installed[k]); }).map(function (k) { return '<button data-pal="' + k + '" class="' + (s.place === k ? 'on' : '') + '" title="' + k + (T[k].nv ? ' (невизуальный)' : '') + '"><b>' + T[k].ico + '</b></button>'; }).join('') + (s.tab === 'Win32' ? '<em>…</em>' : '');
  };
  Sim.prototype.cHTML = function (c, run) {
    var p = function (n) { return propOf(c, n); }, st = 'left:' + c.x + 'px;top:' + c.y + 'px;width:' + c.w + 'px;height:' + c.h + 'px;';
    if (T[c.type].nv) return run ? '' : '<div class="bc nv" data-c="' + c.name + '" style="left:' + c.x + 'px;top:' + c.y + 'px" title="' + c.name + ': ' + c.type + '"><b>' + T[c.type].ico + '</b></div>';
    var fx = function () { return (p('Color') && p('Color') !== 'clBtnFace' ? 'background:' + CPP.css(p('Color')) + ';' : '') + (p('FontColor') && p('FontColor') !== 'clBlack' ? 'color:' + CPP.css(p('FontColor')) + ';' : '') + (+p('FontSize') && +p('FontSize') !== 8 ? 'font-size:' + (+p('FontSize') + 4) + 'px;' : ''); };
    var inner = '', items = function () { return p('Items') ? p('Items').split(/\s*\|\s*|\n/) : []; };
    switch (c.type) {
      case 'TLabel': inner = '<span class="lb" style="color:' + CPP.css(p('FontColor')) + ';font-size:' + (+p('FontSize') + 4) + 'px;' + (p('Color') !== 'clBtnFace' && p('Transparent') !== 'true' ? 'background:' + CPP.css(p('Color')) + ';' : '') + (p('AutoSize') === 'false' ? 'display:block;width:100%;text-align:' + ({ taCenter: 'center', taRightJustify: 'right' }[p('Alignment')] || 'left') : '') + '">' + esc(p('Caption')) + '</span>'; break;
      case 'TEdit': case 'TNumEdit': inner = '<input value="' + esc(c.type === 'TNumEdit' ? p('Value') : p('Text')) + '" ' + (run ? '' : 'readonly tabindex="-1"') + ' style="' + fx() + '"' + (run && p('PasswordChar') !== '#0' && p('PasswordChar') ? ' type="password"' : '') + (run && +p('MaxLength') ? ' maxlength="' + +p('MaxLength') + '"' : '') + (run && p('ReadOnly') === 'true' ? ' readonly' : '') + '>'; break;
      case 'TMemo': inner = '<textarea ' + (run ? '' : 'readonly tabindex="-1"') + ' style="' + fx() + (p('WordWrap') === 'false' ? 'white-space:pre;' : '') + '"' + (run && p('ReadOnly') === 'true' ? ' readonly' : '') + '>' + esc(p('Lines').replace(/\s*\|\s*/g, '\n')) + '</textarea>'; break;
      case 'TGroupBox': inner = '<fieldset class="gb"><legend>' + esc(p('Caption')) + '</legend></fieldset>'; break;
      case 'TStatusBar': inner = '<div class="sbar">' + (p('SimplePanel') === 'true' || !p('Panels') ? '<span>' + esc(p('SimpleText')) + '</span>' : p('Panels').split('|').map(function (x) { return '<span>' + esc(x.trim()) + '</span>'; }).join('')) + '</div>'; st = 'left:0;bottom:0;top:auto;width:100%;height:19px;'; break;
      case 'TDateTimePicker': inner = '<input type="date" value="' + new Date().toISOString().slice(0, 10) + '" ' + (run ? '' : 'disabled') + '>'; break;
      case 'TButton': inner = '<button tabindex="' + (run ? 0 : -1) + '">' + esc(p('Caption')) + '</button>'; break;
      case 'TCheckBox': inner = '<label><input type="checkbox" ' + (p('Checked') === 'true' ? 'checked' : '') + ' ' + (run ? '' : 'disabled') + '> ' + esc(p('Caption')) + '</label>'; break;
      case 'TListBox': inner = '<div class="lbx">' + items().map(function (x, i) { return '<div data-i="' + i + '">' + esc(x) + '</div>'; }).join('') + '</div>'; break;
      case 'TComboBox': inner = '<select ' + (run ? '' : 'disabled') + '><option value="-1">' + esc(p('Text')) + '</option>' + items().map(function (x, i) { return '<option value="' + i + '"' + (+p('ItemIndex') === i ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select>'; break;
      case 'TRadioGroup': inner = '<fieldset><legend>' + esc(p('Caption')) + '</legend>' + items().map(function (x, i) { return '<label><input type="radio" name="' + c.name + (run ? 'r' : 'd') + '" value="' + i + '"' + (+p('ItemIndex') === i ? ' checked' : '') + ' ' + (run ? '' : 'disabled') + '> ' + esc(x) + '</label>'; }).join('') + '</fieldset>'; break;
      case 'TPanel': inner = '<div class="pnl" style="background:' + CPP.css(p('Color')) + ';color:' + CPP.css(p('FontColor')) + '">' + esc(p('Caption')) + '</div>'; break;
      case 'TImage': inner = '<div class="img">' + (p('Picture') !== '(None)' ? '<span>' + esc(p('Picture')) + '</span>' : (run ? '' : '<i>Image</i>')) + '</div>'; break;
    }
    return '<div class="bc ' + c.type + '" data-c="' + c.name + '" style="' + st + (run && p('Visible') === 'false' ? 'display:none;' : '') + (run && CURS[p('Cursor')] && p('Cursor') !== 'crDefault' ? 'cursor:' + CURS[p('Cursor')] + ';' : '') + '"' + (run && p('ShowHint') === 'true' && p('Hint') ? ' title="' + esc(p('Hint')) + '"' : '') + '>' + inner + '</div>';
  };
  Sim.prototype.rForm = function () {
    var s = this, $ = this.$, f = this.form; if (!f) return;
    $.fttl.innerHTML = '<span>' + esc(propOf({ name: f.name, props: f.props }, 'Caption')) + '</span><i>_ □ ×</i>';
    $.surf.style.width = f.w + 'px'; $.surf.style.height = f.h + 'px'; $.surf.style.background = CPP.css(f.props.Color || 'clBtnFace');
    $.surf.innerHTML = f.comps.map(function (c) { return s.cHTML(c); }).join('') + (s.sel && s.sel !== f.name && f.comps.some(function (c) { return c.name === s.sel; }) ? s.handles(s.comp(s.sel)) : '');
    $.fsw.innerHTML = this.P.forms.length > 1 ? this.P.forms.map(function (x) { return '<span data-f="' + x.name + '" class="' + (x === f ? 'on' : '') + '">' + x.name + '</span>'; }).join('') : '';
  };
  Sim.prototype.handles = function (c) { var x = c.x, y = c.y, w = c.w, h = c.h; return [[x - 3, y - 3], [x + w / 2 - 2, y - 3], [x + w - 1, y - 3], [x - 3, y + h / 2 - 2], [x + w - 1, y + h / 2 - 2], [x - 3, y + h - 1], [x + w / 2 - 2, y + h - 1], [x + w - 1, y + h - 1]].map(function (p, i) { return '<i class="hd" data-hd="' + i + '" style="left:' + p[0] + 'px;top:' + p[1] + 'px;cursor:' + ['nwse', 'ns', 'nesw', 'ew', 'ew', 'nesw', 'ns', 'nwse'][i] + '-resize"></i>'; }).join(''); };
  Sim.prototype.rOI = function () {
    var s = this, $ = this.$, all = [];
    this.P.forms.forEach(function (f) { all.push([f.name, 'T' + f.name]); f.comps.forEach(function (c) { all.push([c.name, c.type]); }); });
    if (this.form) { var fl = this.form.comps.map(function (c) { return c.name; }).concat(this.form.name); all = all.filter(function (a) { return fl.indexOf(a[0]) >= 0; }); }
    $.oisel.innerHTML = all.map(function (a) { return '<option value="' + a[0] + '"' + (a[0] === s.sel ? ' selected' : '') + '>' + a[0] + ': ' + a[1] + '</option>'; }).join('');
    $.oitabs.querySelectorAll('span').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-t') === s.oiTab); });
    var c = this.comp(this.sel); if (!c) { $.grid.innerHTML = ''; return; }
    var isF = !c.type, d = isF ? T.TForm : T[c.type];
    if (s.oiTab === 'p') $.grid.innerHTML = d.props.map(function (p) {
      var v = isF ? (p === 'Name' ? c.name : p === 'Width' ? String(c.w) : p === 'Height' ? String(c.h) : c.props[p] != null ? c.props[p] : p === 'Caption' ? c.name : p === 'Color' ? 'clBtnFace' : p === 'Position' ? 'poDesigned' : p === 'BorderStyle' ? 'bsSizeable' : p === 'Visible' ? (c.name === 'Form1' ? 'true' : 'false') : p === 'Enabled' ? 'true' : p === 'Cursor' ? 'crDefault' : p === 'FontColor' ? 'clBlack' : p === 'FontSize' ? '8' : '') : propOf(c, p);
      var lab = p === 'FontColor' ? 'Font.Color' : p === 'FontSize' ? 'Font.Size' : p;
      var en = ENUM[p] || (/Color$/.test(p) ? Object.keys(CPP.COLORS) : null);
      if (en) { if (en.indexOf(String(v)) < 0) en = [String(v)].concat(en); return '<div class="r" data-p="' + p + '"><span>' + lab + '</span><select>' + en.map(function (o) { return '<option' + (o === String(v) ? ' selected' : '') + (/Color$/.test(p) ? ' style="background:' + CPP.css(o) + ';color:' + (/Black|Navy|Maroon|Purple|Blue|Green|Teal|Olive|Gray/.test(o) ? '#fff' : '#000') + '"' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>' + (/Color$/.test(p) ? '<i class="sw" style="background:' + CPP.css(v) + '"></i>' : '') + '</div>'; }
      return '<div class="r" data-p="' + p + '"><span>' + lab + '</span><input value="' + esc(String(v).replace(/\n/g, ' | ')) + '"></div>';
    }).join('');
    else $.grid.innerHTML = d.events.length ? d.events.map(function (e) { var h = (c.events || {})[e] || ''; return '<div class="r ev" data-e="' + e + '"><span>' + e + '</span><input value="' + esc(h) + '" readonly title="двойной щелчок — создать обработчик"></div>'; }).join('') : '<p class="bs-none">У невизуального ' + c.type + ' здесь нет событий</p>';
  };
  Sim.prototype.files = function () { var s = this, L = []; Object.keys(this.P.units).forEach(function (u) { L.push([u, 'cpp']); if (!s.P.console && (s.F('Form' + u.slice(4)) || s.P.headers && s.P.headers[u] != null)) L.push([u, 'h']); }); return L; };
  Sim.prototype.text = function (u, f) { if (f === 'h' && this.P.headers && this.P.headers[u] != null) return this.P.headers[u]; if (f === 'h') { var F = this.F('Form' + u.slice(4)); return F ? this.header(F) : ''; } return this.P.units[u] || ''; };
  Sim.prototype.rCode = function () {
    var s = this, $ = this.$;
    $.ctabs.innerHTML = this.files().map(function (x) { var on = x[0] === s.cur.unit && x[1] === s.cur.file; return '<span data-u="' + x[0] + '" data-fl="' + x[1] + '" class="' + (on ? 'on' : '') + '">' + x[0] + '.' + x[1] + '</span>'; }).join('');
    var t = this.text(this.cur.unit, this.cur.file); if ($.ta.value !== t) $.ta.value = t; $.ta.readOnly = this.cur.file === 'h' || !!this.locked; $.hl.innerHTML = hl(t);
  };
  Sim.prototype.rView = function () { this.$.work.classList.toggle('code', this.view === 'code'); };

  /* ---------- действия (общие для пользователя и демо) ---------- */
  Sim.prototype.nextName = function (t) { var base = t.slice(1), k = 1, s = this; while (this.comp(base + k)) k++; return base + k; };
  Sim.prototype.add = function (t, x, y, name, props) {
    var f = this.form, d = T[t], c = { type: t, name: name || this.nextName(t), x: Math.round(x / 8) * 8, y: Math.round(y / 8) * 8, w: d.w || 28, h: d.h || 28, props: props || {}, events: {} };
    f.comps.push(c); this.sel = c.name; this.place = null; this.render(); this.emit('change'); return c;
  };
  Sim.prototype.select = function (n) { var f = this.formOf(n); if (f && f !== this.form) { this.form = f; } this.sel = n; this.rForm(); this.rOI(); this.rPal(); };
  Sim.prototype.setProp = function (n, p, v) {
    var c = this.comp(n); if (!c) return; v = String(v);
    if (p === 'Name') { if (!/^[A-Za-z_]\w*$/.test(v) || this.comp(v)) return this.msg('Неверное или занятое имя: ' + v, 1); if (!c.type) return; c.name = v; this.sel = v; }
    else if (p === 'Left') c.x = +v || 0; else if (p === 'Top') c.y = +v || 0;
    else if (p === 'Width') c.w = +v || c.w; else if (p === 'Height') c.h = +v || c.h;
    else c.props[p] = v.replace(/\s*\|\s*/g, p === 'Items' || p === 'Lines' ? '|' : ' | ');
    if (!c.type && p === 'Width') c.w = +v; if (!c.type && p === 'Height') c.h = +v;
    this.render(); this.emit('change');
  };
  Sim.prototype.handler = function (n, e) {
    var c = this.comp(n), f = this.formOf(n); if (!c || !e) return;
    var h = c.events[e]; if (!h) { h = (c.type ? n : 'Form') + e.replace(/^On/, ''); c.events[e] = h; }
    var u = 'Unit' + f.name.slice(4), src = this.P.units[u], sig = SIG(e.replace(/^On/, ''));
    if (src.indexOf('T' + f.name + '::' + h + '(') < 0) this.P.units[u] = src.replace(/\s*$/, '\n') + 'void __fastcall T' + f.name + '::' + h + sig + '\n{\n\n}\n//---------------------------------------------------------------------------\n';
    this.cur = { unit: u, file: 'cpp' }; this.view = 'code'; this.render(); this.caretTo(h); this.emit('change'); return h;
  };
  Sim.prototype.caretTo = function (h) { var ta = this.$.ta, i = ta.value.indexOf('::' + h + '('); if (i < 0) return; var b = ta.value.indexOf('{', i) + 2; ta.focus({ preventScroll: true }); ta.setSelectionRange(b, b); var ln = ta.value.slice(0, b).split('\n').length; ta.scrollTop = Math.max(0, (ln - 6) * 15); this.$.hl.scrollTop = ta.scrollTop; };
  Sim.prototype.newForm = function () { var n = this.P.forms.length + 1, f = { name: 'Form' + n, props: {}, comps: [], w: 320, h: 220, events: {} }; this.P.forms.push(f); this.P.units['Unit' + n] = newUnit(n); this.form = f; this.sel = f.name; this.view = 'form'; this.render(); this.emit('change'); this.msg('Создана ' + f.name + ' (файлы Unit' + n + '.cpp, Unit' + n + '.h, Unit' + n + '.dfm)'); return f; };
  Sim.prototype.include = function (u, h) {
    var src = this.P.units[u]; if (!src) return; if (src.indexOf('#include "' + h + '.h"') >= 0) return this.msg(h + '.h уже подключён');
    this.P.units[u] = src.replace('#include "' + u + '.h"\n', '#include "' + u + '.h"\n#include "' + h + '.h"\n'); this.cur = { unit: u, file: 'cpp' }; this.view = 'code'; this.render(); this.emit('change'); this.msg('В ' + u + '.cpp добавлено #include "' + h + '.h"');
  };
  Sim.prototype.setCode = function (u, t) { this.P.units[u] = t; this.rCode(); this.emit('change'); };
  Sim.prototype.dialog = async function (title, fields, fast, okText) {
    var d = document.createElement('div'); d.className = 'rw dlg wiz'; d.style.zIndex = 50;
    d.innerHTML = '<div class="rt"><span>' + esc(title) + '</span><i>×</i></div><div class="rb">' + fields.map(function (f, i) { return '<label class="wf"><span>' + esc(f[0]) + '</span><input data-i="' + i + '" value=""></label>'; }).join('') + '<div class="bt"><button>' + (okText || 'OK') + '</button><button>Cancel</button></div></div>';
    this.el.appendChild(d);
    for (var i = 0; i < fields.length; i++) { var inp = d.querySelector('[data-i="' + i + '"]'); if (!fast) { await this.curTo(inp); await this.clickFx(); for (var k = 0; k < fields[i][1].length; k++) { inp.value += fields[i][1][k]; await wait(45); } await wait(250); } else inp.value = fields[i][1]; }
    if (!fast) { await this.curTo(d.querySelector('button')); await this.clickFx(); await wait(200); }
    d.remove();
  };
  Sim.prototype.msg = function (t, err) { this.$.msg.innerHTML = t ? '<span class="' + (err ? 'er' : '') + '">' + t + '</span>' : ''; };
  Sim.prototype.del = function (n) { var f = this.formOf(n); if (!f || f.name === n) return; f.comps = f.comps.filter(function (c) { return c.name !== n; }); this.sel = f.name; this.render(); this.emit('change'); };

  /* ---------- мышь и клавиатура ---------- */
  Sim.prototype.bind = function () {
    var s = this, $ = this.$, el = this.el, drag = null;
    el.addEventListener('click', function (e) {
      if (s.locked && !e.target.closest('.bs-run')) return;
      var t = e.target.closest('[data-tab]'); if (t) { s.tab = t.getAttribute('data-tab'); s.rPal(); return; }
      t = e.target.closest('[data-pal]'); if (t) { s.place = t.getAttribute('data-pal') || null; s.rPal(); if (s.place) s.msg('Теперь щёлкни по форме — туда встанет ' + s.place + (T[s.place].nv ? ' (невизуальный: в программе его не видно)' : '')); return; }
      t = e.target.closest('[data-act]'); if (t) return s.act(t.getAttribute('data-act'));
      t = e.target.closest('[data-u]'); if (t) { s.cur = { unit: t.getAttribute('data-u'), file: t.getAttribute('data-fl') }; s.view = 'code'; s.rCode(); s.rView(); return; }
      t = e.target.closest('[data-f]'); if (t) { s.form = s.F(t.getAttribute('data-f')); s.sel = s.form.name; s.view = 'form'; s.render(); return; }
      t = e.target.closest('[data-m]'); if (t) return s.menu(t.getAttribute('data-m'), t);
      t = e.target.closest('.bs-oitabs span'); if (t) { s.oiTab = t.getAttribute('data-t'); s.rOI(); return; }
    });
    $.surf.addEventListener('mousedown', function (e) {
      if (s.locked) return; e.preventDefault(); try { el.focus({ preventScroll: true }); } catch (er) { } s.closeCtx();
      var r = $.surf.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (e.button === 2) return;
      var hd = e.target.closest('.hd'); if (hd && s.sel) { var hc = s.comp(s.sel); drag = { rs: +hd.getAttribute('data-hd'), c: hc, x0: e.clientX, y0: e.clientY, o: { x: hc.x, y: hc.y, w: hc.w, h: hc.h }, moved: 0 }; return; }
      if (s.place) { s.snap(); s.add(s.place, x, y); s.view = 'form'; s.msg('Добавлен ' + s.sel + '. Слева в Object Inspector — его свойства. В Unit1.h появилась строка ' + s.comp(s.sel).type + ' *' + s.sel + ';'); return; }
      var c = e.target.closest('.bc'); if (!c) { s.select(s.form.name); return; }
      var cc = s.comp(c.getAttribute('data-c')); s.select(cc.name); drag = { c: cc, dx: x - cc.x, dy: y - cc.y, moved: 0 };
      s.msg('<b>' + cc.name + '</b> выделен. Тяни мышью — двигать, за чёрные квадратики — менять размер. <b>Del</b> — удалить · <b>Ctrl+C / Ctrl+V</b> — копия · <b>Ctrl+стрелки</b> — сдвиг · <b>Shift+стрелки</b> — размер · <b>Ctrl+Z</b> — отменить · правая кнопка — меню');
    });
    window.addEventListener('mousemove', function (e) {
      if (!drag) return;
      if (!drag.moved) s.snap();
      if (drag.rs != null) { var dx = Math.round((e.clientX - drag.x0) / 8) * 8, dy = Math.round((e.clientY - drag.y0) / 8) * 8, o = drag.o, c = drag.c, k = drag.rs;
        if ([0, 3, 5].indexOf(k) >= 0) { var nw = Math.max(8, o.w - dx); c.x = Math.max(0, o.x + o.w - nw); c.w = nw; } if ([2, 4, 7].indexOf(k) >= 0) c.w = Math.max(8, o.w + dx);
        if ([0, 1, 2].indexOf(k) >= 0) { var nh = Math.max(8, o.h - dy); c.y = Math.max(0, o.y + o.h - nh); c.h = nh; } if ([5, 6, 7].indexOf(k) >= 0) c.h = Math.max(8, o.h + dy);
        drag.moved = 1; s.rForm(); return; }
      var r = $.surf.getBoundingClientRect(); drag.c.x = Math.max(0, Math.round((e.clientX - r.left - drag.dx) / 8) * 8); drag.c.y = Math.max(0, Math.round((e.clientY - r.top - drag.dy) / 8) * 8); drag.moved = 1; s.rForm(); });
    window.addEventListener('mouseup', function () { if (drag && drag.moved) { s.rOI(); s.emit('change'); } drag = null; });
    $.surf.addEventListener('contextmenu', function (e) {
      e.preventDefault(); if (s.locked) return; var c = e.target.closest('.bc'); s.select(c ? c.getAttribute('data-c') : s.form.name); try { el.focus({ preventScroll: true }); } catch (er) { }
      var isC = !!c, R = el.getBoundingClientRect(), d = document.createElement('div'); d.className = 'bs-drop bs-ctx'; d.style.left = (e.clientX - R.left) + 'px'; d.style.top = (e.clientY - R.top) + 'px';
      var it = isC ? [['✂ Вырезать', 'Ctrl+X', 'e:cut'], ['⧉ Копировать', 'Ctrl+C', 'e:copy'], ['📋 Вставить', 'Ctrl+V', 'e:paste'], ['🗑 Удалить', 'Del', 'e:delete'], 0, ['⚡ Создать обработчик ' + (T[s.comp(s.sel).type].def || ''), 'двойной щелчок', 'e:handler'], 0, ['⬆ На передний план', 'Bring to Front', 'e:front'], ['⬇ На задний план', 'Send to Back', 'e:back'], ['▦ Выровнять по сетке', 'Align to Grid', 'e:grid'], ['↔ По центру формы', 'Align', 'e:center'], 0, ['↶ Отменить', 'Ctrl+Z', 'e:undo']]
        : [['📋 Вставить', 'Ctrl+V', 'e:paste'], ['⚡ Создать OnCreate формы', 'двойной щелчок', 'e:handler'], ['↶ Отменить', 'Ctrl+Z', 'e:undo'], 0, ['⇄ Код формы', 'F12', 'toggle']];
      d.innerHTML = it.map(function (x) { return x ? '<div data-act="' + x[2] + '"><span>' + x[0] + '</span><kbd>' + x[1] + '</kbd></div>' : '<hr>'; }).join('');
      el.appendChild(d); s._ctx = d;
    });
    document.addEventListener('mousedown', function (e) { if (s._ctx && !e.target.closest('.bs-ctx')) s.closeCtx(); });
    $.surf.addEventListener('dblclick', function (e) { if (s.locked) return; var c = e.target.closest('.bc'), n = c ? c.getAttribute('data-c') : s.form.name, cc = s.comp(n), d = cc.type ? T[cc.type] : T.TForm; if (d.def) { s.handler(n, d.def); s.msg('Двойной щелчок = событие по умолчанию: ' + d.def + '. Пиши код между { }'); } });
    $.oisel.addEventListener('change', function () { s.select($.oisel.value); });
    $.grid.addEventListener('change', function (e) { var r = e.target.closest('[data-p]'); if (r && !s.locked) { s.snap(); s.setProp(s.sel, r.getAttribute('data-p'), e.target.value); } });
    $.grid.addEventListener('dblclick', function (e) { var r = e.target.closest('[data-e]'); if (r && !s.locked) { s.handler(s.sel, r.getAttribute('data-e')); s.msg('Создан обработчик ' + s.comp(s.sel).events[r.getAttribute('data-e')] + ' — пиши код между { }'); } });
    $.ta.addEventListener('input', function () { if (s.cur.file === 'cpp') { s.P.units[s.cur.unit] = $.ta.value; $.hl.innerHTML = hl($.ta.value); s.emit('change'); } });
    $.ta.addEventListener('scroll', function () { $.hl.scrollTop = $.ta.scrollTop; $.hl.scrollLeft = $.ta.scrollLeft; });
    $.ta.addEventListener('keydown', function (e) { if (e.key === 'Tab') { e.preventDefault(); var a = $.ta.selectionStart; $.ta.setRangeText('    ', a, $.ta.selectionEnd, 'end'); $.ta.dispatchEvent(new Event('input')); } });
    el.tabIndex = 0;
    el.addEventListener('keydown', function (e) {
      if (e.key === 'F9') { e.preventDefault(); s.act('run'); } else if (e.key === 'F12') { e.preventDefault(); s.act('toggle'); }
      else if (e.key === 'F11' && e.altKey) { e.preventDefault(); s.act('incl'); }
      else if (e.key === 'Escape' && s.runtime) s.stop();
      else if (s.view === 'form' && !s.runtime && document.activeElement !== $.ta && !e.target.closest('input,textarea,select')) {
        var k = (e.key || '').toLowerCase(), ctrl = e.ctrlKey || e.metaKey, ar = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[k];
        if (k === 'delete') { e.preventDefault(); s.edit('delete'); }
        else if (ctrl && k === 'z') { e.preventDefault(); s.edit('undo'); }
        else if (ctrl && (k === 'c' || k === 'x' || k === 'v')) { e.preventDefault(); s.edit({ c: 'copy', x: 'cut', v: 'paste' }[k]); }
        else if (k === 'escape') { s.closeCtx(); if (s.form) s.select(s.form.name); }
        else if (ar && (ctrl || e.shiftKey) && s.sel && s.form && s.sel !== s.form.name) { e.preventDefault(); var c = s.comp(s.sel); if (!e.repeat) s.snap(); if (ctrl) { c.x = Math.max(0, c.x + ar[0]); c.y = Math.max(0, c.y + ar[1]); } else { c.w = Math.max(8, c.w + ar[0]); c.h = Math.max(8, c.h + ar[1]); } s.rForm(); s.rOI(); s.emit('change'); }
      }
    });
  };
  Sim.prototype.closeCtx = function () { if (this._ctx) { this._ctx.remove(); this._ctx = null; } };
  Sim.prototype.snap = function () { (this.undo = this.undo || []).push(JSON.stringify(this.P)); if (this.undo.length > 40) this.undo.shift(); };
  Sim.prototype.edit = function (a) {
    var s = this, f = this.form; if (!f || this.locked || this.P.console) return;
    var c = this.sel && this.sel !== f.name ? this.comp(this.sel) : null;
    if (a === 'undo') { if (!this.undo || !this.undo.length) return this.msg('Отменять нечего'); var fn = f.name; this.P = JSON.parse(this.undo.pop()); this.form = this.F(fn) || this.P.forms[0]; this.sel = this.form.name; this.render(); this.emit('change'); return this.msg('↶ Отменено (Ctrl+Z)'); }
    if (a === 'handler') { var n = c ? c.name : f.name, d = c ? T[c.type] : T.TForm; if (d.def) { this.handler(n, d.def); this.msg('Создан обработчик ' + (c ? c.events[d.def] : f.events[d.def]) + ' — пиши код между { }'); } return; }
    if (a === 'paste') {
      if (!this.clipC) return this.msg('Буфер пуст — сначала выдели компонент и нажми Ctrl+C', 1);
      this.snap(); var k = JSON.parse(JSON.stringify(this.clipC)), old = k.name, taken = !!this.comp(k.name);
      if (taken) { if (k.props.Caption == null && T[k.type].props.indexOf('Caption') >= 0) k.props.Caption = old; k.name = this.nextName(k.type); k.x += 8; k.y += 8; }
      f.comps.push(k); this.clipC.x = k.x; this.clipC.y = k.y; this.sel = k.name; this.render(); this.emit('change');
      return this.msg('Вставлен ' + k.name + (taken ? ' — копия ' + old + ' (свойства и события скопированы; в Unit1.h добавилась строка ' + k.type + ' *' + k.name + ';)' : ''));
    }
    if (!c) return this.msg('Сначала выдели компонент на форме (щёлкни по нему)', 1);
    if (a === 'copy' || a === 'cut') { this.clipC = JSON.parse(JSON.stringify(c)); if (a === 'cut') { this.snap(); this.del(c.name); } return this.msg((a === 'cut' ? '✂ Вырезан ' : '⧉ Скопирован ') + c.name + ' — Ctrl+V вставит его'); }
    this.snap();
    if (a === 'delete') { this.del(c.name); return this.msg('🗑 ' + c.name + ' удалён. Builder убрал строку ' + c.type + ' *' + c.name + '; из Unit1.h. Код обработчиков в Unit1.cpp остаётся — пустые Builder сам удалит при сохранении. Ctrl+Z — вернуть.'); }
    if (a === 'front' || a === 'back') { f.comps = f.comps.filter(function (x) { return x !== c; }); if (a === 'front') f.comps.push(c); else f.comps.unshift(c); this.render(); this.emit('change'); return this.msg(c.name + (a === 'front' ? ' — на переднем плане' : ' — на заднем плане')); }
    if (a === 'grid') { c.x = Math.round(c.x / 8) * 8; c.y = Math.round(c.y / 8) * 8; }
    if (a === 'center') c.x = Math.max(0, Math.round((f.w - c.w) / 2));
    this.render(); this.emit('change');
  };
  Sim.prototype.menu = function (m, at) {
    var s = this, items = { File: [['New → Form', 'newform'], ['Include Unit Hdr…  Alt+F11', 'incl']], Edit: [['Undo  Ctrl+Z', 'e:undo'], ['Cut  Ctrl+X', 'e:cut'], ['Copy  Ctrl+C', 'e:copy'], ['Paste  Ctrl+V', 'e:paste'], ['Delete  Del', 'e:delete'], ['Align to Grid', 'e:grid'], ['Bring to Front', 'e:front'], ['Send to Back', 'e:back']], View: [['Toggle Form/Unit  F12', 'toggle'], ['Forms…  Shift+F12', 'forms']], Project: [['Compile  Ctrl+F9', 'compile']], Run: [['Run  F9', 'run'], ['Program Reset  Ctrl+F2', 'stop']], Component: [['New Component…', 'newcomp'], ['Install Component…', 'install']] }[m] || [];
    var old = this.el.querySelector('.bs-drop'); if (old) old.remove();
    var d = document.createElement('div'); d.className = 'bs-drop'; d.style.left = (at.offsetLeft) + 'px'; d.innerHTML = items.map(function (x) { return '<div data-act="' + x[1] + '">' + x[0] + '</div>'; }).join('');
    this.el.querySelector('.bs-menu').appendChild(d); setTimeout(function () { document.addEventListener('click', function f() { d.remove(); document.removeEventListener('click', f); }); }, 0);
  };
  Sim.prototype.act = function (a) {
    var s = this;
    if (a === 'run') return this.runApp(); if (a === 'stop') return this.stop();
    if (a.indexOf('e:') === 0) { this.closeCtx(); return this.edit(a.slice(2)); }
    if (this.locked) return;
    if (a === 'toggle') { this.view = this.view === 'form' && this.form ? 'code' : 'form'; if (!this.form) this.view = 'code'; if (this.view === 'code' && this.form) this.cur = { unit: 'Unit' + this.form.name.slice(4), file: 'cpp' }; this.rCode(); this.rView(); }
    else if (a === 'newform') { if (this.P.console) return this.msg('Это консольный проект — форм нет', 1); this.newForm(); }
    else if (a === 'incl') {
      if (!this.form) return; var u = 'Unit' + this.form.name.slice(4), others = Object.keys(this.P.units).filter(function (x) { return x !== u; });
      if (!others.length) return this.msg('Других модулей нет — сначала File → New → Form', 1);
      var pick = others.length === 1 ? others[0] : prompt('Какой модуль подключить к ' + u + '? (' + others.join(', ') + ')', others[0]); if (pick && this.P.units[pick]) this.include(u, pick);
    }
    else if (a === 'forms') { var n = prompt('Какую форму открыть? ' + this.P.forms.map(function (f) { return f.name; }).join(', ')); if (n && this.F(n)) { this.form = this.F(n); this.sel = n; this.view = 'form'; this.render(); } }
    else if (a === 'compile') { try { CPP.compile(this.P.units, this.P.skip); this.msg('[C++] Compiling… Success. Ошибок нет ✓'); } catch (e) { this.err(e); } }
    else if (a === 'newcomp' || a === 'install') this.emit('menu', a);
  };
  Sim.prototype.err = function (e) {
    if (e instanceof CPP.CppError) { this.msg('[C++ Error] ' + e.unit + '.cpp' + (e.line ? '(' + e.line + ')' : '') + ': ' + esc(e.msg), 1); if (e.line) this.gotoLine(e.unit, e.line); }
    else if (e && e.name === 'SyntaxError') this.msg('[C++ Error] Синтаксическая ошибка: ' + esc(e.message) + ' — проверь скобки { } ( ) и ;', 1);
    else this.msg('[C++ Error] ' + esc(e && (e.msg || e.message) || e), 1);
    this.emit('error', e);
  };
  Sim.prototype.gotoLine = function (u, ln) { this.cur = { unit: u, file: 'cpp' }; this.view = 'code'; this.rCode(); this.rView(); var ta = this.$.ta, L = ta.value.split('\n'), a = L.slice(0, ln - 1).join('\n').length + (ln > 1 ? 1 : 0); ta.focus({ preventScroll: true }); ta.setSelectionRange(a, a + (L[ln - 1] || '').length); ta.scrollTop = Math.max(0, (ln - 5) * 15); };

  /* ================= ЗАПУСК ================= */
  Sim.prototype.stop = function () { if (!this.runtime) return; this.runtime.timers.forEach(clearInterval); this.runtime = null; this.$.run.hidden = true; this.$.run.innerHTML = ''; this.locked = this.demoLock || false; this.msg('Программа завершена'); this.emit('stop'); };
  Sim.prototype.runApp = function () {
    var s = this; if (this.runtime) this.stop();
    var bad = null; this.P.forms.forEach(function (f) { f.comps.forEach(function (c) { if (bad || !/^T(Button|CheckBox|RadioGroup)$/.test(c.type)) return; var m = s.P.units['Unit' + f.name.slice(4)].replace(/\/\/.*$/gm, '').match(new RegExp('\\b' + c.name + '\\s*->\\s*Color\\b')); if (m) bad = c.name; }); });
    this.btnWarn = bad;
    var comp; try { comp = CPP.compile(this.P.units, this.P.skip); } catch (e) { return this.err(e); }
    var rt = { forms: {}, timers: [], handlers: {}, ctors: {}, out: null }, $run = this.$.run; this.runtime = rt; $run.hidden = false; $run.innerHTML = ''; this.locked = true;
    var LIB = CPP.LIB, names = Object.keys(LIB), vals = names.map(function (k) { return LIB[k]; });
    var dlg = function (title, text, btns, cb) {
      var d = document.createElement('div'); d.className = 'rw dlg'; d.innerHTML = '<div class="rt"><span>' + esc(title) + '</span><i>×</i></div><div class="rb"><p>' + esc(text).replace(/\n/g, '<br>') + '</p><div class="bt">' + btns.map(function (b) { return '<button>' + b + '</button>'; }).join('') + '</div></div>';
      var shade = document.createElement('div'); shade.className = 'shade'; $run.appendChild(shade); $run.appendChild(d); d.querySelectorAll('button').forEach(function (b, i) { b.onclick = function () { d.remove(); shade.remove(); if (cb) cb(i); }; }); d.querySelector('i').onclick = function () { d.remove(); shade.remove(); }; d.querySelector('button').focus();
    };
    var fail = function (e) {
      if (e && e.cls) dlg('Debugger Exception Notification', 'Project Project1.exe raised exception class ' + e.cls + " with message '" + e.msg + "'. Process stopped.", ['OK']);
      else if (e instanceof ReferenceError) { var nm = (e.message.match(/^(\w+)/) || [])[1]; s.stop(); s.msg("[C++ Error] E2451 Undefined symbol '" + esc(nm) + "' — такого имени нет (опечатка? компонент назван иначе? переменная не объявлена?)", 1); }
      else if (e instanceof TypeError) { s.stop(); s.msg('[C++ Error] ' + esc(e.message.replace(/\(intermediate value\)/g, '?')) + ' — вызов несуществующего метода/свойства? Проверь имя после -> или .', 1); }
      else { s.stop(); s.err(e); }
    };
    rt.fail = fail;
    /* консоль */
    if (this.P.console || !this.P.forms.length) {
      var w = document.createElement('div'); w.className = 'rw cons'; w.innerHTML = '<div class="rt"><span>C:\\Project1.exe</span><i>×</i></div><pre class="out"></pre>'; $run.appendChild(w); w.querySelector('i').onclick = function () { s.stop(); };
      var pre = w.querySelector('.out');
      rt.out = function () { pre.textContent += [].map.call(arguments, CPP.coutFmt).join(''); pre.scrollTop = 1e9; };
      rt.inp = function (name, isStr) { var v = prompt('Программа ждёт ввод (cin >> ' + name + '):', ''); if (v == null) v = ''; pre.textContent += v + '\n'; if (isStr) return v; var n = parseFloat(String(v).replace(',', '.')); return isNaN(n) ? 0 : n; };
    } else this.P.forms.forEach(function (f, i) { rt.forms[f.name] = s.mkForm(f, i, rt, dlg); });
    var api = {
      __rt: rt, __Obj: function () { }, __out: function () { rt.out && rt.out.apply(null, arguments); }, __in: function (n, st) { return rt.inp ? rt.inp(n, st) : 0; },
      __h: function (f, n, fn) { (rt.handlers[f] = rt.handlers[f] || {})[n] = fn; }, __ctor: function (f, fn) { rt.ctors[f] = fn; },
      __vclNew: function (t, a) { var own = a && a[0], F = own && own.__F || rt.forms.Form1; if (!F) throw new CPP.FE('Нет формы', 'Info'); return F.create(t); },
      ShowMessage: function (t) { dlg('Project1', String(t), ['OK']); },
      Application: { MessageBox: function (text, title, fl) { return confirm(String(title || 'Project1') + '\n\n' + String(text)) ? (fl === 4 ? 6 : 1) : (fl === 4 ? 7 : 2); }, Terminate: function () { s.stop(); } }
    };
    api.__Obj = class { };
    api.__new = function (Cl, a) { if (Cl.__abstract) throw new CPP.FE("E2352 Cannot create instance of abstract class '" + Cl.__name + "' — в нём есть чисто виртуальная функция (= 0)", 'Compile error'); var o = Object.create(Cl.prototype); Cl.__fields(o); Cl.__c(o, a); return o; };
    api.__dtor = function (o) { if (!o || typeof o !== 'object') return; for (var p = Object.getPrototypeOf(o); p && p !== api.__Obj.prototype && p !== Object.prototype; p = Object.getPrototypeOf(p)) if (Object.prototype.hasOwnProperty.call(p, '__dtorBody')) p.__dtorBody.call(o); };
    api.__del = function (o) { if (o && o.__free) return o.__free(); return api.__dtor(o); }; api.__E = function (m) { this.msg = m; this.cls = 'Error'; };
    Object.keys(rt.forms).forEach(function (n) { api[n] = rt.forms[n].proxy; });
    var an = Object.keys(api), av = an.map(function (k) { return api[k]; });
    var main;
    try { main = Function.apply(null, names.concat(an, [comp.js.replace(/\.(length|size|Length)\s*\(\s*\)/g, '.length') + '\n;return typeof main==="function"?main:null;'])).apply(null, vals.concat(av)); }
    catch (e) { return fail(e); }
    Object.keys(rt.forms).forEach(function (n) { var X = rt.forms[n], P = X.proxy; Object.keys(rt.handlers[n] || {}).forEach(function (h) { if (!(h in P)) P[h] = function () { return rt.call(n, h, [].slice.call(arguments)); }; }); });
    rt.call = function (f, h, args) { var fn = rt.handlers[f] && rt.handlers[f][h]; if (!fn) return; try { return fn.apply(null, args); } catch (e) { fail(e); } };
    this.msg(this.btnWarn ? '⚠ ' + this.btnWarn + '->Color: в тренажёре цвет кнопки меняется, чтобы было видно. В настоящем Builder 6 эта строка НЕ скомпилируется (E2247 \'TControl::Color\' is not accessible) — там красят Panel, Label или текст кнопки Font->Color. В тесте ответ Button1->Color считают верным.' : '▶ Программа запущена. Закрыть: × у главной формы, ■ или Esc');
    var me = this, rb = document.createElement('div'); rb.className = 'rbar'; rb.innerHTML = '<button type="button">■ Закрыть программу — назад к коду (Esc)</button>'; rb.querySelector('button').onclick = function () { me.stop(); }; this.$.run.appendChild(rb);
    if (main) { try { main(); rt.out && rt.out('\n[программа завершилась — закрой окно ×]'); } catch (e) { fail(e); } this.emit('run', rt); return; }
    Object.keys(rt.forms).forEach(function (n) { var F = rt.forms[n]; try { if (rt.ctors[n]) rt.ctors[n](); } catch (e) { fail(e); } F.fire(F.m, 'OnCreate', []); });
    rt.forms.Form1.show(); Object.keys(rt.forms).forEach(function (n) { if (n !== 'Form1' && rt.forms[n].m.props.Visible === 'true') rt.forms[n].show(); }); this.emit('run', rt);
  };
  Sim.prototype.mkForm = function (f, idx, rt, dlg) {
    var s = this, $run = this.$.run, w = document.createElement('div'); w.className = 'rw form'; w.hidden = true; w.style.left = (16 + idx * 46) + 'px'; w.style.top = (14 + idx * 34) + 'px';
    var title = f.props.Caption != null ? f.props.Caption : f.name;
    w.innerHTML = '<div class="rt"><span>' + esc(title) + '</span><i>×</i></div><div class="rs" style="width:' + f.w + 'px;height:' + f.h + 'px;background:' + CPP.css(f.props.Color || 'clBtnFace') + '">' + f.comps.map(function (c) { return s.cHTML(c, 1); }).join('') + '</div>';
    $run.appendChild(w);
    var F = { m: f, el: w, comps: {}, modal: null }, fire = function (c, e, args) { var h = c.__rtev && c.__rtev[e] || c.events && c.events[e]; if (typeof h === 'function') { try { return h.apply(null, args); } catch (er) { rt.fail(er); return; } } if (h) return rt.call(f.name, h, args); };
    F.fire = fire;
    var P = {}, def = function (o, n, g, st) { Object.defineProperty(o, n, { get: g, set: st, enumerable: true, configurable: true }); };
    var strList = function (get, set, onCh) { var L = { Add: function (x) { var a = get(); a.push(String(x)); set(a); return a.length - 1; }, Clear: function () { set([]); }, Delete: function (i) { var a = get(); a.splice(i, 1); set(a); }, IndexOf: function (x) { return get().indexOf(String(x)); }, Insert: function (i, x) { var a = get(); a.splice(i, 0, String(x)); set(a); }, SaveToFile: function (fn) { var d = s.disk(); d[fn] = get().join('\n'); s.saveDisk(d); s.msg('💾 Сохранён файл ' + fn + ' (' + get().length + ' строк)'); }, LoadFromFile: function (fn) { var d = s.disk(); if (d[fn] == null) throw new CPP.FE('Cannot open file "' + fn + '". The system cannot find the file specified', 'EFOpenError'); set(String(d[fn]).split('\n')); }, Assign: function (x) { set(x && x.Text != null ? String(x.Text).split('\n') : []); }, Exchange: function (i, j) { var a = get(), q = a[i]; a[i] = a[j]; a[j] = q; set(a); } }; def(L, 'Count', function () { return get().length; }); def(L, 'Text', function () { return get().join('\n'); }, function (v) { set(String(v).split('\n')); }); L.Strings = new Proxy({}, { get: function (_, k) { return get()[k]; }, set: function (_, k, v) { var a = get(); a[k] = String(v); set(a); return true; } }); return L; };
    var shiftOf = function (e) { var m = { ssShift: e.shiftKey, ssCtrl: e.ctrlKey, ssAlt: e.altKey, ssLeft: (e.buttons & 1) > 0, ssRight: (e.buttons & 2) > 0, ssMiddle: (e.buttons & 4) > 0, ssDouble: e.detail > 1 }; return { Contains: function (x) { return !!m[x]; } }; };
    var mkComp = function (c, el) {
      var o = { __name: c.name }, st = {}, cc = { events: Object.assign({}, c.events) };
      Object.keys(c.props).forEach(function (k) { st[k] = c.props[k]; });
      var g = function (k) { return propOf({ name: c.name, props: st, x: c.x, y: c.y, w: c.w, h: c.h }, k); };
      ['Left', 'Top', 'Width', 'Height'].forEach(function (k) { var css = { Left: 'left', Top: 'top', Width: 'width', Height: 'height' }[k]; def(o, k, function () { return el ? parseInt(el.style[css], 10) : 0; }, function (v) { if (el) el.style[css] = v + 'px'; }); });
      def(o, 'Visible', function () { return g('Visible') !== 'false'; }, function (v) { st.Visible = v ? 'true' : 'false'; if (el) el.style.display = v ? '' : 'none'; });
      def(o, 'Enabled', function () { return g('Enabled') !== 'false'; }, function (v) { st.Enabled = v ? 'true' : 'false'; if (el) el.querySelectorAll('input,button,select,textarea').forEach(function (x) { x.disabled = !v; }); });
      var fo = {}, ft = function () { return el && el.querySelector('.lb,input,button,textarea,.pnl'); };
      def(fo, 'Color', function () { return g('FontColor'); }, function (v) { st.FontColor = v; var t = ft(); if (t) t.style.color = CPP.css(v); });
      def(fo, 'Size', function () { return +g('FontSize'); }, function (v) { st.FontSize = String(v); var t = ft(); if (t) t.style.fontSize = (+v + 4) + 'px'; });
      def(fo, 'Name', function () { return st.FontName || 'MS Sans Serif'; }, function (v) { st.FontName = v; var t = ft(); if (t) t.style.fontFamily = '"' + v + '", Tahoma, sans-serif'; });
      fo.Assign = function (x) { if (!x) return; if (x.Name) fo.Name = x.Name; if (x.Size) fo.Size = x.Size; if (x.Color) fo.Color = x.Color; };
      def(o, 'Font', function () { return fo; }, function (v) { fo.Assign(v); });
      def(o, 'Color', function () { return g('Color'); }, function (v) { st.Color = v; var t = el && el.querySelector('.lb,.pnl,input,textarea,button'); if (t) t.style.background = CPP.css(v); });
      def(o, 'Cursor', function () { return g('Cursor'); }, function (v) { st.Cursor = v; if (el) { el.style.cursor = CURS[v] || 'default'; el.querySelectorAll('*').forEach(function (x) { x.style.cursor = CURS[v] || ''; }); } });
      def(o, 'Hint', function () { return g('Hint'); }, function (v) { st.Hint = String(v); if (el && g('ShowHint') === 'true') el.title = v; });
      def(o, 'ShowHint', function () { return g('ShowHint') === 'true'; }, function (v) { st.ShowHint = v ? 'true' : 'false'; if (el) el.title = v ? g('Hint') : ''; });
      def(o, 'Name', function () { return c.name; }, function (v) { c.name = String(v); });
      o.__el = el; o.__F = F; o.ClassName = function () { return c.type; }; o.ClassType = function () { return clsInfo(c.type); }; o.ClassParent = function () { return clsInfo(PAR[c.type]); }; o.InheritsFrom = function (x) { return clsInfo(c.type).InheritsFrom(x); }; o.__is = o.InheritsFrom;
      if (o.Tag === undefined) o.Tag = +(g('Tag') || 0);      /* Tag — своё число компонента, по умолчанию 0 */
      if (!o.Hide) o.Hide = function () { o.Visible = false; }; if (!o.Show) o.Show = function () { o.Visible = true; };
      o.Free = o.__free = function () { if (el) el.remove(); }; o.Repaint = o.Refresh = o.Invalidate = function () { }; o.BringToFront = function () { if (el && el.parentNode) el.parentNode.appendChild(el); };
      (T[c.type].events || []).forEach(function (e) { def(o, e, function () { return cc.events[e] || null; }, function (v) { cc.events[e] = v; }); });
      if (el) {
        var mxy = function (e) { var r = el.getBoundingClientRect(); return [Math.round(e.clientX - r.left), Math.round(e.clientY - r.top)]; };
        el.addEventListener('mousemove', function (e) { if (!cc.events.OnMouseMove) return; var q = mxy(e); fire(cc, 'OnMouseMove', [o, shiftOf(e), q[0], q[1]]); });
        el.addEventListener('mousedown', function (e) { if (!cc.events.OnMouseDown) return; var q = mxy(e); fire(cc, 'OnMouseDown', [o, ['mbLeft', 'mbMiddle', 'mbRight'][e.button] || 'mbLeft', shiftOf(e), q[0], q[1]]); });
        el.addEventListener('mouseup', function (e) { if (!cc.events.OnMouseUp) return; var q = mxy(e); fire(cc, 'OnMouseUp', [o, ['mbLeft', 'mbMiddle', 'mbRight'][e.button] || 'mbLeft', shiftOf(e), q[0], q[1]]); });
      }
      o.SetFocus = function () { var t = el && el.querySelector('input,textarea,button,select'); if (t) t.focus(); };
      var inp = el && el.querySelector('input:not([type]),input[type=password],textarea'), cap = el && el.querySelector('.lb,button,.pnl,legend');
      if (inp) {
        def(o, 'SelStart', function () { return inp.selectionStart; }, function (v) { inp.focus(); inp.setSelectionRange(+v, Math.max(+v, inp.selectionEnd)); });
        def(o, 'SelLength', function () { return inp.selectionEnd - inp.selectionStart; }, function (v) { inp.focus(); inp.setSelectionRange(inp.selectionStart, inp.selectionStart + +v); });
        def(o, 'SelText', function () { return inp.value.slice(inp.selectionStart, inp.selectionEnd); }, function (v) { inp.setRangeText(String(v), inp.selectionStart, inp.selectionEnd, 'end'); inp.dispatchEvent(new Event('input')); });
        o.SelectAll = function () { inp.focus(); inp.select(); };
        o.CopyToClipboard = function () { s.clip = inp.value.slice(inp.selectionStart, inp.selectionEnd); s.msg('Буфер обмена: «' + s.clip.slice(0, 40) + '»'); try { navigator.clipboard.writeText(s.clip); } catch (e) { } };
        o.CutToClipboard = function () { o.CopyToClipboard(); o.SelText = ''; };
        o.PasteFromClipboard = function () { inp.focus(); o.SelText = s.clip || ''; };
        o.ClearSelection = function () { o.SelText = ''; };
        def(o, 'MaxLength', function () { return inp.maxLength > 0 ? inp.maxLength : 0; }, function (v) { if (+v) inp.maxLength = +v; else inp.removeAttribute('maxlength'); });
        def(o, 'ReadOnly', function () { return inp.readOnly; }, function (v) { inp.readOnly = !!v; });
        def(o, 'PasswordChar', function () { return inp.type === 'password' ? '*' : 0; }, function (v) { inp.type = v && v !== '#0' ? 'password' : 'text'; });
      }
      if (c.type === 'TLabel' || c.type === 'TButton' || c.type === 'TPanel' || c.type === 'TCheckBox' || c.type === 'TRadioGroup') def(o, 'Caption', function () { return g('Caption'); }, function (v) { st.Caption = String(v); if (c.type === 'TCheckBox') el.querySelector('label').lastChild.textContent = ' ' + v; else if (cap) cap.textContent = v; });
      if (c.type === 'TEdit' || c.type === 'TComboBox' || c.type === 'TNumEdit') { def(o, 'Text', function () { return c.type === 'TComboBox' ? (sel.selectedIndex > 0 ? sel.options[sel.selectedIndex].text : g('Text')) : inp.value; }, function (v) { if (c.type === 'TComboBox') { st.Text = String(v); sel.options[0].text = v; } else { inp.value = v; inp.dispatchEvent(new Event('input')); } }); o.Clear = function () { if (inp) { inp.value = ''; inp.dispatchEvent(new Event('input')); } }; }
      if (c.type === 'TNumEdit') { def(o, 'Value', function () { return parseInt(inp.value, 10) || 0; }, function (v) { inp.value = String(Math.trunc(v)); }); inp.addEventListener('input', function () { var v = inp.value.replace(/[^0-9]/g, ''); if (v !== inp.value) { inp.value = v; s.msg('TNumEdit::KeyPress — не цифра, ввод отменён'); } }); }
      if (inp && c.type !== 'TComboBox') {
        inp.addEventListener('input', function () { fire(cc, 'OnChange', [o]); });
        inp.addEventListener('keypress', function (e) { if (!cc.events.OnKeyPress) return; var k = e.key.length === 1 ? e.key.charCodeAt(0) : e.key === 'Enter' ? 13 : 0; if (!k) return; var r = fire(cc, 'OnKeyPress', [o, k]); if (r === 0 || r === undefined && false) e.preventDefault(); else if (r != null && r !== k) { e.preventDefault(); inp.setRangeText(String.fromCharCode(r), inp.selectionStart, inp.selectionEnd, 'end'); inp.dispatchEvent(new Event('input')); } });
        inp.addEventListener('keydown', function (e) { if (e.key === 'Backspace' && cc.events.OnKeyPress) { var r = fire(cc, 'OnKeyPress', [o, 8]); if (r === 0) e.preventDefault(); } });
        inp.addEventListener('focus', function () { fire(cc, 'OnEnter', [o]); }); inp.addEventListener('blur', function () { fire(cc, 'OnExit', [o]); }); inp.addEventListener('click', function () { fire(cc, 'OnClick', [o]); });
      }
      if (c.type === 'TMemo') { var ta = inp; o.Lines = strList(function () { return ta.value ? ta.value.split('\n') : []; }, function (a) { ta.value = a.join('\n'); ta.scrollTop = 1e9; }); o.Clear = function () { ta.value = ''; }; def(o, 'Text', function () { return ta.value; }, function (v) { ta.value = v; }); }
      if (c.type === 'TListBox') { var box = el.querySelector('.lbx'), arr = g('Items') ? g('Items').split('|') : [], ix = -1; var draw = function () { box.innerHTML = arr.map(function (x, i) { return '<div data-i="' + i + '" class="' + (i === ix ? 'on' : '') + '">' + esc(x) + '</div>'; }).join(''); }; o.Items = strList(function () { return arr.slice(); }, function (a) { arr = a; if (ix >= arr.length) ix = -1; draw(); }); def(o, 'ItemIndex', function () { return ix; }, function (v) { ix = +v; draw(); }); o.Clear = function () { arr = []; ix = -1; draw(); }; box.addEventListener('click', function (e) { var d = e.target.closest('[data-i]'); if (!d) return; ix = +d.getAttribute('data-i'); draw(); fire(cc, 'OnClick', [o]); }); box.addEventListener('dblclick', function () { fire(cc, 'OnDblClick', [o]); }); }
      var sel = el && el.querySelector('select');
      if (c.type === 'TComboBox') { var rebuild = function (a) { var keep = sel.options[0].text; sel.innerHTML = '<option value="-1">' + esc(keep) + '</option>' + a.map(function (x, i) { return '<option value="' + i + '">' + esc(x) + '</option>'; }).join(''); }; o.Items = strList(function () { return [].slice.call(sel.options, 1).map(function (x) { return x.text; }); }, rebuild); def(o, 'ItemIndex', function () { return sel.selectedIndex - 1; }, function (v) { sel.selectedIndex = +v + 1; }); sel.addEventListener('change', function () { fire(cc, 'OnChange', [o]); fire(cc, 'OnClick', [o]); }); }
      if (c.type === 'TCheckBox') { var cb = el.querySelector('input'); def(o, 'Checked', function () { return cb.checked; }, function (v) { cb.checked = !!v; }); cb.addEventListener('click', function () { fire(cc, 'OnClick', [o]); }); }
      if (c.type === 'TRadioGroup') { var rs = function () { return el.querySelectorAll('input'); }; def(o, 'ItemIndex', function () { var r = -1; rs().forEach(function (x, i) { if (x.checked) r = i; }); return r; }, function (v) { rs().forEach(function (x, i) { x.checked = i === +v; }); }); o.Items = strList(function () { return [].map.call(el.querySelectorAll('label'), function (l) { return l.textContent.trim(); }); }, function (a) { el.querySelector('fieldset').innerHTML = '<legend>' + esc(g('Caption')) + '</legend>' + a.map(function (x, i) { return '<label><input type="radio" name="' + c.name + 'r" value="' + i + '"> ' + esc(x) + '</label>'; }).join(''); }); el.addEventListener('change', function () { fire(cc, 'OnClick', [o]); }); }
      if (c.type === 'TButton') el.querySelector('button').addEventListener('click', function () { fire(cc, 'OnClick', [o]); });
      if (c.type === 'TLabel' || c.type === 'TPanel' || c.type === 'TImage') { el.addEventListener('click', function () { fire(cc, 'OnClick', [o]); }); el.addEventListener('dblclick', function () { fire(cc, 'OnDblClick', [o]); }); }
      if (c.type === 'TImage') { var im = el.querySelector('.img'); o.Picture = { LoadFromFile: function (fn) { im.innerHTML = '<span>🖼 ' + esc(fn) + '</span>'; }, Assign: function (src) { im.innerHTML = src && src.__html ? src.__html() : im.innerHTML; } }; o.Picture.__html = function () { return im.innerHTML; }; def(o, 'Stretch', function () { return g('Stretch') === 'true'; }, function (v) { st.Stretch = String(!!v); }); }
      if (c.type === 'TTimer') { var tid = null, en = g('Enabled') !== 'false', iv = +g('Interval') || 1000; var restart = function () { if (tid) { clearInterval(tid); rt.timers.splice(rt.timers.indexOf(tid), 1); tid = null; } if (en && cc.events.OnTimer) { tid = setInterval(function () { if (!F.el.hidden || true) fire(cc, 'OnTimer', [o]); }, iv); rt.timers.push(tid); } }; def(o, 'Enabled', function () { return en; }, function (v) { en = !!v; restart(); }); def(o, 'Interval', function () { return iv; }, function (v) { iv = +v || 1000; restart(); }); F.startTimer = (F.startTimer || []).concat([restart]); }
      if (c.type === 'TOpenDialog' || c.type === 'TSaveDialog') { var fnm = g('FileName'); o.Execute = function () { var files = Object.keys(s.disk()).concat(['photo.bmp', 'cat.jpg']); var v = prompt((c.type === 'TOpenDialog' ? (g('Title') || 'Open') + ' — выбери файл. Есть: ' : (g('Title') || 'Save As') + ' — имя файла. Уже есть: ') + files.join(', '), fnm || (c.type === 'TOpenDialog' ? files[0] : 'text.txt')); if (v) { if (c.type === 'TSaveDialog' && g('DefaultExt') && v.indexOf('.') < 0) v += '.' + g('DefaultExt'); fnm = v; return true; } return false; }; def(o, 'FileName', function () { return fnm; }, function (v) { fnm = v; }); o.Options = { Contains: function () { return false; } }; }
      if (c.type === 'TFontDialog') { var dfo = { Name: 'MS Sans Serif', Size: 8, Color: 'clBlack' }; def(o, 'Font', function () { return dfo; }, function (v) { Object.assign(dfo, v); }); o.Execute = function () { var v = prompt('FontDialog — размер и цвет шрифта, например: 14 clRed\nцвета: ' + Object.keys(CPP.COLORS).slice(0, 12).join(' '), dfo.Size + ' ' + dfo.Color); if (!v) return false; var m = v.match(/(\d+)/), k = v.match(/cl\w+/); if (m) dfo.Size = +m[1]; if (k) dfo.Color = k[0]; return true; }; }
      if (c.type === 'TColorDialog') { var dco = g('Color') !== 'clBtnFace' ? g('Color') : 'clBlack'; def(o, 'Color', function () { return dco; }, function (v) { dco = v; }); o.Execute = function () { var v = prompt('ColorDialog — выбери цвет:\n' + Object.keys(CPP.COLORS).join(' '), dco); if (!v) return false; dco = v.trim(); return true; }; }
      if (c.type === 'TStatusBar') { var sb = el.querySelector('.sbar'), spans = function () { return sb.querySelectorAll('span'); }; def(o, 'SimpleText', function () { return spans()[0] ? spans()[0].textContent : ''; }, function (v) { if (spans().length !== 1) sb.innerHTML = '<span></span>'; spans()[0].textContent = v; }); def(o, 'SimplePanel', function () { return spans().length === 1; }, function () { }); var pit = new Proxy([], { get: function (_, k) { if (k === 'length') return spans().length; var sp = spans()[k]; if (!sp) return undefined; var x = {}; def(x, 'Text', function () { return sp.textContent; }, function (v) { sp.textContent = v; }); def(x, 'Width', function () { return sp.offsetWidth; }, function (v) { sp.style.flex = '0 0 ' + v + 'px'; }); return x; } }); o.Panels = { Items: pit }; def(o.Panels, 'Count', function () { return spans().length; }); }
      if (c.type === 'TDateTimePicker') { var di = el.querySelector('input'); var gd = function () { var d = di.valueAsDate || new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }; def(o, 'Date', gd, function (v) { di.valueAsDate = new Date(Date.UTC(v.getFullYear(), v.getMonth(), v.getDate())); }); def(o, 'DateTime', gd, function (v) { o.Date = v; }); di.addEventListener('change', function () { fire(cc, 'OnChange', [o]); }); }
      if (c.type === 'TGroupBox') def(o, 'Caption', function () { return g('Caption'); }, function (v) { st.Caption = String(v); el.querySelector('legend').textContent = v; });
      if (st.FontColor && c.type !== 'TLabel') fo.Color = st.FontColor;
      return o;
    };
    f.comps.forEach(function (c) { var o = mkComp(c, w.querySelector('[data-c="' + c.name + '"]')); F.comps[c.name] = o; P[c.name] = o; });
    /* только для чтения: сколько компонентов принадлежит форме и доступ к ним по номеру */
    def(P, 'ComponentCount', function () { return Object.keys(F.comps).length; }, function () { throw new CPP.FE('ComponentCount — свойство только для чтения', 'E2247'); });
    def(P, 'Components', function () { return Object.keys(F.comps).map(function (k) { return F.comps[k]; }); }, function () { });
    F.create = function (tp) { if (!T[tp] || T[tp].nv) throw new CPP.FE('Класс ' + tp + ' тренажёр кодом не создаёт', 'Info'); var c = { type: tp, name: '', x: 0, y: 0, w: T[tp].w || 75, h: T[tp].h || 25, props: { Caption: '', Text: '', Lines: '' }, events: {} }; var box = document.createElement('div'); box.innerHTML = s.cHTML(c, 1); var el = box.firstChild, o = mkComp(c, el), par = null; def(o, 'Parent', function () { return par; }, function (v) { par = v; var host = v === P ? surf : v && v.__el; if (host) host.appendChild(el); else el.remove(); }); def(o, 'Owner', function () { return P; }); return o; };
    var surf = w.querySelector('.rs'); P.__el = surf; P.__F = F;
    P.ClassName = function () { return 'T' + f.name; }; P.ClassType = function () { var x = clsInfo('TForm'); return { ClassName: function () { return 'T' + f.name; }, ClassParent: function () { return x; }, InheritsFrom: function (k) { return (k && k.__cls || k) === 'T' + f.name || x.InheritsFrom(k); } }; }; P.ClassParent = function () { return clsInfo('TForm'); }; P.InheritsFrom = function (k) { return P.ClassType().InheritsFrom(k); }; P.__is = P.InheritsFrom;
    if (f.props.BorderStyle === 'bsNone') w.querySelector('.rt').style.display = 'none';
    if (f.props.Cursor && CURS[f.props.Cursor]) surf.style.cursor = CURS[f.props.Cursor];
    var ffo = {}; def(ffo, 'Color', function () { return f.props.FontColor || 'clBlack'; }, function (v) { surf.style.color = CPP.css(v); }); def(ffo, 'Size', function () { return +(f.props.FontSize || 8); }, function (v) { surf.style.fontSize = (+v + 4) + 'px'; }); ffo.Assign = function (x) { if (x.Size) ffo.Size = x.Size; if (x.Color) ffo.Color = x.Color; }; def(P, 'Font', function () { return ffo; }, function (v) { ffo.Assign(v); });
    def(P, 'Cursor', function () { return f.props.Cursor || 'crDefault'; }, function (v) { surf.style.cursor = CURS[v] || 'default'; });
    def(P, 'Enabled', function () { return !surf.classList.contains('off'); }, function (v) { surf.classList.toggle('off', !v); surf.querySelectorAll('input,button,select,textarea').forEach(function (x) { x.disabled = !v; }); });
    def(P, 'Left', function () { return parseInt(w.style.left, 10); }, function (v) { w.style.left = v + 'px'; }); def(P, 'Top', function () { return parseInt(w.style.top, 10); }, function (v) { w.style.top = v + 'px'; });
    def(P, 'ClientWidth', function () { return surf.clientWidth; }, function (v) { P.Width = v; }); def(P, 'ClientHeight', function () { return surf.clientHeight; }, function (v) { P.Height = v; });
    var fev = f.__rtev = {}; ['OnCreate', 'OnShow', 'OnActivate', 'OnPaint', 'OnClick', 'OnClose', 'OnResize', 'OnMouseMove'].forEach(function (e) { def(P, e, function () { return fev[e] || (f.events || {})[e] || null; }, function (v) { fev[e] = v; }); });
    surf.addEventListener('mousemove', function (e) { if (e.target !== surf || !((f.events || {}).OnMouseMove || fev.OnMouseMove)) return; var r = surf.getBoundingClientRect(); fire(f, 'OnMouseMove', [P, shiftOf(e), Math.round(e.clientX - r.left), Math.round(e.clientY - r.top)]); });
    surf.addEventListener('mousedown', function (e) { if (e.target !== surf || !(f.events || {}).OnMouseDown) return; var r = surf.getBoundingClientRect(); fire(f, 'OnMouseDown', [P, ['mbLeft', 'mbMiddle', 'mbRight'][e.button] || 'mbLeft', shiftOf(e), Math.round(e.clientX - r.left), Math.round(e.clientY - r.top)]); });
    def(P, 'Caption', function () { return w.querySelector('.rt span').textContent; }, function (v) { w.querySelector('.rt span').textContent = v; });
    def(P, 'Color', function () { return f.props.Color || 'clBtnFace'; }, function (v) { surf.style.background = CPP.css(v); });
    def(P, 'Width', function () { return parseInt(surf.style.width, 10); }, function (v) { surf.style.width = v + 'px'; fire(f, 'OnResize', [P]); });
    def(P, 'Height', function () { return parseInt(surf.style.height, 10); }, function (v) { surf.style.height = v + 'px'; fire(f, 'OnResize', [P]); });
    def(P, 'Visible', function () { return !w.hidden; }, function (v) { v ? F.show() : F.hide(); });
    var shade = null;
    F.show = function () { var was = w.hidden; w.hidden = false; $run.appendChild(w); if (was && /po(Screen|Desktop|MainForm)Center/.test(f.props.Position || '')) { w.style.left = Math.max(0, ($run.clientWidth - w.offsetWidth) / 2) + 'px'; w.style.top = Math.max(0, ($run.clientHeight - w.offsetHeight) / 2) + 'px'; } if (was) { fire(f, 'OnShow', [P]); fire(f, 'OnActivate', [P]); fire(f, 'OnPaint', [P]); (F.startTimer || []).forEach(function (r) { r(); }); } };
    F.hide = function () { w.hidden = true; if (shade) { shade.remove(); shade = null; } };
    P.Show = function () { F.show(); }; P.Hide = function () { F.hide(); };
    P.ShowModal = function () { shade = document.createElement('div'); shade.className = 'shade'; $run.appendChild(shade); F.show(); w.classList.add('modal'); return 1; };
    P.Close = function () { var act = fire(f, 'OnClose', [P, 'caHide']); if (act === 'caNone') return; if (f.name === 'Form1') { Object.keys(rt.forms).forEach(function (n) { var X = rt.forms[n]; X.fire(X.m, 'OnDestroy', [X.proxy]); }); if ($run.querySelector('.dlg')) { s.msg('Программа закрывается…'); setTimeout(function () { s.stop(); }, 1500); } else s.stop(); return; } F.hide(); w.classList.remove('modal'); };
    P.Repaint = P.Refresh = function () { };
    w.querySelector('.rt i').onclick = function () { P.Close(); };
    surf.addEventListener('click', function (e) { if (e.target === surf) fire(f, 'OnClick', [P]); });
    w.addEventListener('mousedown', function () { if (!w.hidden && !shade) $run.appendChild(w); });
    /* перетаскивание окна за заголовок */
    var tt = w.querySelector('.rt'); tt.addEventListener('mousedown', function (e) { if (e.target.tagName === 'I') return; var sx = e.clientX - w.offsetLeft, sy = e.clientY - w.offsetTop; var mv = function (ev) { w.style.left = Math.max(0, ev.clientX - sx) + 'px'; w.style.top = Math.max(0, ev.clientY - sy) + 'px'; }; var up = function () { window.removeEventListener('mousemove', mv); window.removeEventListener('mouseup', up); }; window.addEventListener('mousemove', mv); window.addEventListener('mouseup', up); });
    F.proxy = P; return F;
  };

  /* ================= ПРОИГРЫВАТЕЛЬ ШАГОВ (анимация) ================= */
  Sim.prototype.curTo = async function (target, fast, dx, dy) {
    var c = this.$.cur; if (fast) return; var r = this.el.getBoundingClientRect(), b = target.getBoundingClientRect();
    c.style.opacity = 1; c.style.left = (b.left - r.left + (dx != null ? dx : b.width / 2)) + 'px'; c.style.top = (b.top - r.top + (dy != null ? dy : b.height / 2)) + 'px'; await wait(560);
  };
  Sim.prototype.clickFx = async function (fast) { if (fast) return; var c = this.$.cur; c.classList.add('clk'); await wait(180); c.classList.remove('clk'); await wait(90); };
  Sim.prototype.flash = function (node) { if (!node) return; node.classList.add('flash'); setTimeout(function () { node.classList.remove('flash'); }, 1300); };
  Sim.prototype.hlArea = function (name) { var map = { palette: '.bs-pal', oi: '.bs-oi', form: '.bs-fwin', code: '.bs-code', menu: '.bs-menu', run: '[data-act=run]', speed: '.bs-speed', tabs: '.bs-ctabs', events: '[data-t=e]', props: '[data-t=p]', units: '.bs-ctabs' }; this.el.querySelectorAll('.spot').forEach(function (x) { x.classList.remove('spot'); }); if (name) { var n = this.el.querySelector(map[name] || name); if (n) n.classList.add('spot'); } };
  Sim.prototype.doStep = async function (a, fast) {
    var s = this, $ = this.$;
    if (a.hl !== undefined) this.hlArea(a.hl);
    switch (a.a) {
      case 'drop': {
        if (this.form.name !== (a.f || this.form.name)) { this.form = this.F(a.f); this.render(); }
        this.view = 'form'; this.rView(); this.tab = T[a.t].tab; this.rPal();
        var pb = $.pb.querySelector('[data-pal="' + a.t + '"]'); await this.curTo(pb, fast); await this.clickFx(fast); if (pb) pb.classList.add('on');
        await this.curTo($.surf, fast, a.x + 10, a.y + 8); await this.clickFx(fast);
        var c = this.add(a.t, a.x, a.y, a.n, a.p); if (a.w) c.w = a.w; if (a.h) c.h = a.h; this.render(); this.flash($.surf.querySelector('[data-c="' + c.name + '"]')); break;
      }
      case 'sel': { var f = this.formOf(a.n); if (f !== this.form) { this.form = f; } this.view = 'form'; this.rView(); var node = $.surf.querySelector('[data-c="' + a.n + '"]') || $.fttl; await this.curTo(node, fast); await this.clickFx(fast); this.select(a.n); break; }
      case 'prop': {
        if (this.sel !== a.n) await this.doStep({ a: 'sel', n: a.n }, fast);
        this.oiTab = 'p'; this.rOI(); var row = $.grid.querySelector('[data-p="' + a.p + '"]'); if (row) row.scrollIntoView({ block: 'nearest' });
        await this.curTo(row ? row.querySelector('input,select') : $.grid, fast); await this.clickFx(fast);
        if (row && !fast && row.querySelector('select')) { var sl0 = row.querySelector('select'); if (![].some.call(sl0.options, function (o) { return o.value === String(a.v); })) sl0.add(new Option(a.v)); sl0.value = String(a.v); await wait(350); }
        else if (row && !fast) { var inp = row.querySelector('input'); inp.classList.add('typing'); inp.value = ''; var v = String(a.v); for (var i = 0; i < v.length; i++) { inp.value += v[i]; await wait(Math.max(12, 380 / v.length)); } await wait(200); }
        this.setProp(a.n, a.p, a.v); this.flash($.grid.querySelector('[data-p="' + a.p + '"]')); var cc = $.surf.querySelector('[data-c="' + this.sel + '"]'); this.flash(cc); break;
      }
      case 'ev': {
        if (this.sel !== a.n) await this.doStep({ a: 'sel', n: a.n }, fast);
        var et = $.oitabs.querySelector('[data-t=e]'); await this.curTo(et, fast); await this.clickFx(fast); this.oiTab = 'e'; this.rOI();
        var er = $.grid.querySelector('[data-e="' + a.e + '"]'); await this.curTo(er ? er.querySelector('input') : $.grid, fast); await this.clickFx(fast); await this.clickFx(fast);
        this.handler(a.n, a.e); if (a.h) { /* имя уже задано */ } this.flash($.code); break;
      }
      case 'dbl': { await this.doStep({ a: 'sel', n: a.n }, fast); await this.clickFx(fast); var cmp = this.comp(a.n); this.handler(a.n, (cmp.type ? T[cmp.type] : T.TForm).def); this.flash($.code); break; }
      case 'code': {
        var u = a.u || 'Unit' + (this.formOf(a.h ? this.findH(a.h) : 'Form1') || { name: 'Form1' }).name.slice(4);
        if (a.h) { var src = this.P.units[u], i0 = src.indexOf('::' + a.h + '('); if (i0 < 0) { this.handler(this.findH(a.h), this.findE(a.h)); src = this.P.units[u]; i0 = src.indexOf('::' + a.h + '('); }
          var b0 = src.indexOf('{', i0) + 1, e0 = src.indexOf('\n}', b0), body = '\n' + a.body.replace(/^\n|\n$/g, '').split('\n').map(function (l) { return '    ' + l; }).join('\n') + '\n';
          await this.typeInto(u, b0, e0, body, fast); }
        else if (a.after) { var s2 = this.P.units[u], j = s2.indexOf(a.after); if (j < 0) j = 0; else j += a.after.length; var e1 = j; await this.typeInto(u, j, e1, '\n' + a.text.replace(/^\n|\n$/g, '') + '\n', fast); }
        else if (a.all != null) { this.P.units[u] = a.all; this.cur = { unit: u, file: 'cpp' }; this.view = 'code'; this.render(); }
        break;
      }
      case 'newform': { var mf = this.el.querySelector('[data-m=File]'); await this.curTo(mf, fast); await this.clickFx(fast); this.newForm(); break; }
      case 'incl': { var mf2 = this.el.querySelector('[data-m=File]'); await this.curTo(mf2, fast); await this.clickFx(fast); this.include(a.u || 'Unit1', a.h || 'Unit2'); break; }
      case 'view': { if (a.f) { this.form = this.F(a.f); this.sel = a.f; } this.view = a.v || 'form'; if (a.u) this.cur = { unit: a.u, file: a.file || 'cpp' }; this.render(); break; }
      case 'run': { var rb = this.el.querySelector('[data-act=run]'); await this.curTo(rb, fast); await this.clickFx(fast); if (fast) break; this.runApp(); if (a.play) await this.runPlay(a.play); break; }
      case 'stop': this.stop(); break;
      case 'fn': await a.f(this, fast); break;
      case 'install': { this.installed[a.t] = 1; T[a.t].tab = a.tab || 'Samples'; this.tab = T[a.t].tab; this.rPal(); this.flash($.pb.querySelector('[data-pal="' + a.t + '"]')); break; }
    }
    if (!fast) await wait(a.a ? 250 : 0);
  };
  Sim.prototype.findH = function (h) { var r = 'Form1'; this.P.forms.forEach(function (f) { f.comps.forEach(function (c) { Object.keys(c.events).forEach(function (e) { if (c.events[e] === h) r = c.name; }); }); Object.keys(f.events).forEach(function (e) { if (f.events[e] === h) r = f.name; }); }); return r; };
  Sim.prototype.findE = function (h) { var r = 'OnClick'; this.P.forms.forEach(function (f) { f.comps.forEach(function (c) { Object.keys(c.events).forEach(function (e) { if (c.events[e] === h) r = e; }); }); }); return r; };
  Sim.prototype.typeInto = async function (u, a, b, text, fast) {
    var src = this.P.units[u]; this.cur = { unit: u, file: 'cpp' }; this.view = 'code'; this.rView();
    if (fast) { this.P.units[u] = src.slice(0, a) + text + src.slice(b); this.rCode(); return; }
    var pre = src.slice(0, a), post = src.slice(b), lines = text.split('\n'), acc = '';
    for (var i = 0; i < lines.length; i++) { acc += (i ? '\n' : '') + lines[i]; this.P.units[u] = pre + acc + post; this.rCode(); var ln = (pre + acc).split('\n').length; this.$.ta.scrollTop = Math.max(0, (ln - 8) * 15); this.$.hl.scrollTop = this.$.ta.scrollTop; await wait(lines[i].trim() ? 140 : 40); }
    this.emit('change');
  };
  Sim.prototype.runPlay = async function (steps) {
    var rt = this.runtime; if (!rt) return;
    for (var i = 0; i < steps.length; i++) {
      var st = steps[i]; if (!this.runtime) return;
      var w = st.f ? rt.forms[st.f].el : this.$.run, el = st.c ? w.querySelector('[data-c="' + st.c + '"]') : null;
      if (st.wait) { await wait(st.wait); continue; }
      if (el) { await this.curTo(el, false); }
      if (st.type != null && el) { var inp = el.querySelector('input,textarea'); inp.focus(); inp.value = ''; for (var k = 0; k < String(st.type).length; k++) { inp.value += String(st.type)[k]; inp.dispatchEvent(new Event('input')); await wait(90); } }
      if (st.pick != null && el) { var sl = el.querySelector('select'); if (sl) { sl.selectedIndex = st.pick + 1; sl.dispatchEvent(new Event('change')); } else { var rr = el.querySelectorAll('input[type=radio]')[st.pick]; if (rr) { rr.checked = true; rr.dispatchEvent(new Event('change', { bubbles: true })); } else { var li = el.querySelector('[data-i="' + st.pick + '"]'); if (li) li.click(); } } }
      if (st.check && el) { await this.clickFx(); el.querySelector('input').click(); }
      if (st.click && el) { await this.clickFx(); (el.querySelector('button') || el).click(); }
      if (st.ok) { await wait(700); var ok = this.$.run.querySelector('.dlg button'); if (ok) { await this.curTo(ok, false); await this.clickFx(); ok.click(); } }
      await wait(st.pause || 450);
    }
  };

  window.BSim = { Sim: Sim, T: T, hl: hl, esc: esc, wait: wait, propOf: propOf };
})();
