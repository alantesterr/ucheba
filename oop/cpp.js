/* 🧩 Курс ООП — «компилятор» учебного C++Builder → JavaScript и среда выполнения формы.
   Понимает: классы (поля, методы, конструкторы с перегрузкой, деструкторы, наследование, virtual,
   static, __property), обработчики событий TFormN::..., формы, cout/cin для консоли, VCL-функции
   (StrToInt, IntToStr, ShowMessage, MessageBox…). Ошибки показывает как Builder. */
(function () {
  'use strict';
  var PRIM = ['int', 'long', 'short', 'unsigned', 'double', 'float', 'char', 'bool', 'void', 'AnsiString', 'String', 'string', 'auto'];
  var INTS = { int: 1, long: 1, short: 1, unsigned: 1 };
  var VCLT = ['TButton', 'TLabel', 'TEdit', 'TMemo', 'TListBox', 'TComboBox', 'TCheckBox', 'TRadioGroup', 'TPanel', 'TImage', 'TTimer', 'TForm', 'TObject', 'TComponent', 'TControl', 'TNumEdit', 'TStringList', 'TClass', 'TSaveDialog', 'TOpenDialog', 'TFontDialog', 'TColorDialog', 'TStatusBar', 'TGroupBox', 'TDateTimePicker', 'TFont', 'TStrings', 'TShiftState', 'TMouseButton', 'TWinControl', 'TPersistent', 'TGraphicControl', 'TDateTime', 'TColor', 'TCursor', 'TCloseAction'];

  function CppError(msg, unit, line) { this.msg = msg; this.unit = unit; this.line = line; }

  /* ---------- маленькие помощники разбора ---------- */
  function match(s, i, o, c) { var d = 0; for (var k = i; k < s.length; k++) { if (s[k] === o) d++; else if (s[k] === c) { d--; if (!d) return k; } } return -1; }
  function splitTop(s, sep) {
    var out = [], d = 0, cur = '';
    for (var i = 0; i < s.length; i++) {
      var ch = s[i];
      if ('([{'.indexOf(ch) >= 0) d++; else if (')]}'.indexOf(ch) >= 0) d--;
      if (!d && s.substr(i, sep.length) === sep) { out.push(cur); cur = ''; i += sep.length - 1; continue; }
      cur += ch;
    }
    out.push(cur); return out;
  }
  function lineOf(s, pos) { return s.slice(0, pos).split('\n').length; }

  /* строки → заглушки, комментарии убираем, символы → коды */
  function hide(src, bag) {
    var out = '', i = 0;
    while (i < src.length) {
      var ch = src[i];
      if (ch === '/' && src[i + 1] === '/') { while (i < src.length && src[i] !== '\n') i++; continue; }
      if (ch === '/' && src[i + 1] === '*') { var e = src.indexOf('*/', i + 2); var chunk = src.slice(i, e < 0 ? src.length : e + 2); out += chunk.replace(/[^\n]/g, ' '); i = e < 0 ? src.length : e + 2; continue; }
      if (ch === '"') { var j = i + 1; while (j < src.length && src[j] !== '"' && src[j] !== '\n') { if (src[j] === '\\') j++; j++; } bag.push(src.slice(i, j + 1)); out += '__S' + (bag.length - 1) + '__'; i = j + 1; continue; }
      if (ch === "'") { var j2 = i + 1, v = src[j2]; if (v === '\\') { var esc = src[j2 + 1]; v = { n: '\n', t: '\t', '0': '\0', '\\': '\\', "'": "'", '"': '"', r: '\r' }[esc]; j2 += 2; } else j2++; if (src[j2] === "'") { out += String((v || ' ').charCodeAt(0)); i = j2 + 1; continue; } }
      out += ch; i++;
    }
    return out;
  }
  function unhide(s, bag) { return s.replace(/__S(\d+)__/g, function (_, n) { return bag[+n]; }); }

  /* ---------- проверки «как компилятор» ---------- */
  function precheck(unit, src, info) {
    var L = src.split('\n');
    for (var i = 0; i < L.length; i++) {
      var t = L[i].replace(/\/\/.*$/, '').trim().replace(/\)\s*const$/, ')');
      if (!t || /^#|^\/\*|^\*/.test(t)) continue;
      if (/[;{},:]$/.test(t) || /\)$/.test(t) && /^(if|for|while|switch|else|.*\b(void|int|double|float|bool|char|AnsiString|String|string|__fastcall)\b.*\(.*\)$|\w+\s*\(.*\)\s*$|.*::.*\(.*\)$)/.test(t)) continue;
      if (/^(else|do|try|public:|private:|protected:|__published:)$/.test(t) || /^(case .*|default):$/.test(t)) continue;
      if (/\)\s*:\s*\w+\(.*\)$/.test(t) || /^:\s*\w+\(/.test(t)) continue;       /* список инициализации */
      if (/^(class|struct)\s+\w+/.test(t) && !/;$/.test(t)) continue;
      var nx = ''; for (var k = i + 1; k < L.length; k++) { nx = L[k].replace(/\/\/.*$/, '').trim(); if (nx) break; }
      if (/^(<<|>>|\+|-|\*|\/|&&|\|\||\?|:|\.|->|\)|,|=)/.test(nx) || /(<<|\+|-|\*|\/|&&|\|\||,|\(|=|\?|:)$/.test(t)) continue;
      if (/^{/.test(nx) && /\)$/.test(t)) continue;
      throw new CppError('E2379 Statement missing ;', unit, i + 1);
    }
    var re = /\b(class|struct)\s+(\w+)[^;{]*\{/g, m;
    while ((m = re.exec(src))) {
      var e = match(src, src.indexOf('{', m.index), '{', '}');
      if (e < 0) throw new CppError('E2134 Compound statement missing }', unit, lineOf(src, m.index));
      var after = src.slice(e + 1).replace(/^\s*(\w+\s*(,\s*\w+\s*)*)?/, '');
      if (after[0] !== ';') throw new CppError('E2040 Declaration terminated incorrectly — после } класса ' + m[2] + ' нужна ;', unit, lineOf(src, e));
    }
    var fm = src.match(/\bForm(\d+)\s*->/g);
    if (fm) fm.forEach(function (x) { var n = x.match(/\d+/)[0], own = unit.match(/\d+/); if (own && own[0] === n) return; if (!new RegExp('#include\\s*"Unit' + n + '\\.h"').test(src)) throw new CppError("E2451 Undefined symbol 'Form" + n + "' — нет #include \"Unit" + n + ".h\" (File → Include Unit Hdr, Alt+F11)", unit, lineOf(src, src.indexOf(x))); });
  }

  /* ---------- разбор классов ---------- */
  /* параметр-объект без & и * — по значению: внутри функции работаем с копией (как в C++) */
  function valCopies(ps, cls) { return ps.filter(function (p) { return p.val && cls && cls[p.ty]; }).map(function (p) { return p.n + '=__copy(' + p.n + ');'; }).join(''); }
  function parseParams(p) {
    p = p.trim(); if (!p || p === 'void') return [];
    return splitTop(p, ',').map(function (x) {
      x = x.trim(); var def = null, eq = x.indexOf('='); if (eq >= 0) { def = x.slice(eq + 1).trim(); x = x.slice(0, eq).trim(); }
      var nm = (x.match(/(\w+)\s*(\[\s*\d*\s*\])?$/) || [])[1] || 'p';
      var ty = x.slice(0, x.lastIndexOf(nm)).replace(/[&*]|\bconst\b/g, '').trim();
      return { n: nm, def: def, ty: ty, val: !/[&*]/.test(x.slice(0, x.lastIndexOf(nm))) && !/\[/.test(x) };   /* val: объект по значению — функция получит копию */
    });
  }
  function parseClass(name, base, body, isStruct) {
    var C = { name: name, base: base, fields: [], methods: [], props: [], statics: [] }, acc = isStruct ? 'public' : 'private', i = 0;
    while (i < body.length) {
      var rest = body.slice(i), m = rest.match(/^\s*(public|private|protected|__published)\s*:/);
      if (m) { acc = m[1] === '__published' ? 'public' : m[1]; i += m[0].length; continue; }
      if (/^\s*$/.test(rest)) break;
      var semi = -1, br = -1, d = 0;
      for (var k = i; k < body.length; k++) { var ch = body[k]; if (ch === '(') d++; else if (ch === ')') d--; else if (!d && ch === ';') { semi = k; break; } else if (!d && ch === '{') { br = k; break; } }
      if (semi < 0 && br < 0) break;
      var head = body.slice(i, br >= 0 ? br : semi).trim();
      if (/^__property/.test(head)) {              /* __property int Age = { read = FAge, write = SetAge }; */
        var e2 = match(body, br, '{', '}'), spec = body.slice(br + 1, e2), pn = head.match(/(\w+)\s*=\s*$/)[1];
        var rd = (spec.match(/read\s*=\s*(\w+)/) || [])[1], wr = (spec.match(/write\s*=\s*(\w+)/) || [])[1];
        C.props.push({ n: pn, r: rd, w: wr, acc: acc }); i = body.indexOf(';', e2) + 1; continue;
      }
      if (/^friend\b/.test(head)) { i = (br >= 0 ? match(body, br, '{', '}') + 1 : semi + 1); continue; }
      var fn = head.match(/^(.*?)(~?\b\w+)\s*\(([^)]*)\)\s*(const)?\s*(=\s*0)?\s*(:\s*([\s\S]*))?$/);
      if (fn && !/^\s*(int|double|float|char|bool|long|short|AnsiString|String|string)?\s*\w+\s*=/.test(head) && !(fn[1].trim() === '' && fn[2] !== name && fn[2] !== '~' + name && br < 0 && /\(.*\)/.test(head) && !/\bvoid\b/.test(head) && false)) {
        var meth = { n: fn[2], ret: fn[1].replace(/\b(virtual|static|inline|__fastcall)\b/g, '').trim(), virt: /\bvirtual\b/.test(fn[1]), st: /\bstatic\b/.test(fn[1]), ps: parseParams(fn[3]), pure: !!fn[5], init: fn[7] || '', acc: acc, body: null };
        if (br >= 0) { var e3 = match(body, br, '{', '}'); meth.body = body.slice(br + 1, e3); i = e3 + 1; if (body[i] === ';') i++; }
        else { i = semi + 1; meth.proto = true; }
        C.methods.push(meth); continue;
      }
      /* поле: int x1, y1 = 0; static int count; */
      var st = /\bstatic\b/.test(head), decl = head.replace(/\b(static|const|mutable)\b/g, '').trim(), tm = decl.match(/^(unsigned\s+)?([\w:<>]+)\s*\*?\s*([\s\S]*)$/);
      if (tm) splitTop(tm[3], ',').forEach(function (d1) {
        d1 = d1.trim(); if (!d1) return; var ptr = /^\*/.test(d1); d1 = d1.replace(/^\*\s*/, '');
        var nm = d1.match(/^(\w+)/)[1], arr = d1.match(/\[\s*(\w+)\s*\]/), init = d1.indexOf('=') >= 0 ? d1.slice(d1.indexOf('=') + 1).trim() : null;
        (st ? C.statics : C.fields).push({ n: nm, ty: tm[2], arr: arr ? arr[1] : null, init: init, acc: acc, ptr: ptr });
      });
      i = semi + 1;
    }
    return C;
  }
  function defVal(ty, classes) { if (/^(AnsiString|String|string)$/.test(ty)) return '""'; if (ty === 'bool') return 'false'; if (PRIM.indexOf(ty) >= 0 || /^unsigned/.test(ty)) return '0'; if (classes[ty]) return '__new(' + ty + ',[])'; return 'null'; }

  /* ---------- перевод выражений и операторов ---------- */
  function xform(code, ctx) {
    var cls = ctx.classes, typeRe = '(?:const\\s+|static\\s+)*(?:unsigned\\s+)?(' + PRIM.concat(Object.keys(cls), VCLT).join('|') + ')\\b';
    code = code.replace(/\bstd::/g, '').replace(/\b__fastcall\b|\bPACKAGE\b|\binline\b/g, '');
    code = code.replace(/->/g, '.');
    code = code.replace(/([=(,?:{]|\breturn)(\s*)&(?=\s*[A-Za-z_])(?!&)/g, '$1$2');   /* &obj — адрес объекта: в тренажёре объекты и так ссылки */
    code = code.replace(/\(\s*\*\s*(\w+)\s*\)(?=\s*(\.|\[|->))/g, '$1');   /* (*p).x — то же, что p->x */
    code = code.replace(/\.c_str\(\)/g, '').replace(/\.(length|size|Length)\s*\(\s*\)/g, '.length');
    code = code.replace(/\(\s*(?:int|long|short)\s*\)\s*(\w+(?:\.\w+)*(?:\([^()]*\))?|\([^()]*\))/g, 'Math.trunc($1)');
    code = code.replace(/\bcatch\s*\(\s*\.\.\.\s*\)/g, 'catch (__e)');     /* catch (...) — поймать любое исключение */
    code = code.replace(/\b(?:dynamic_cast|static_cast|reinterpret_cast)\s*<\s*(\w+)\s*\*\s*>\s*\(/g, function (_, ty) { return '__dc("' + ty + '",'; }).replace(/\b__classid\s*\(\s*(\w+)\s*\)/g, '__classid("$1")');
    code = code.replace(/\(\s*(?:float|double)\s*\)\s*/g, '');
    code = code.replace(/\(\s*T?\w+\s*\*\s*\)\s*/g, '');
    /* cout / cin */
    code = code.replace(/\bcout\s*<<([^;]*);/g, function (_, s) { return '__out(' + splitTop(s, '<<').map(function (x) { x = x.trim(); return x === 'endl' ? '"\\n"' : x; }).join(',') + ');'; });
    code = code.replace(/\bcin\s*>>([^;]*);/g, function (_, s) { return splitTop(s, '>>').map(function (x) { x = x.trim(); return x + '=__in(' + JSON.stringify(x) + ',' + (ctx.strVars[x.replace(/^this\./, '')] ? 1 : 0) + ');'; }).join(''); });
    code = code.replace(/\bgetline\s*\(\s*cin\s*,\s*([\w.]+)\s*\)/g, '$1=__in($1,1)');
    code = code.replace(/\b(getch|getchar|_getch)\s*\(\s*\)|\bsystem\s*\([^)]*\)|\bcin\.get\(\)|\brandomize\s*\(\s*\)/g, '0');
    code = code.replace(/\busing\s+namespace\s+\w+\s*;/g, '');
    /* new / delete */
    code = code.replace(/\bnew\s+(\w+)\s*\[([^\]]+)\]/g, function (_, t, n) { return cls[t] ? '__arrOf(' + n + ',function(){return __new(' + t + ',[])})' : '__arr(' + n + ')'; });
    code = code.replace(/\bnew\s+(\w+)\s*(\(([^()]*(?:\([^()]*\))*[^()]*)\))?/g, function (_, t, a, args) { if (cls[t]) return '__new(' + t + ',[' + (args || '') + '])'; return '__vclNew(' + JSON.stringify(t) + ',[' + (args || '') + '])'; });
    code = code.replace(/\bdelete\s*\[\s*\]\s*[\w.]+\s*;/g, ';').replace(/\bdelete\s+([\w.\[\]]+)\s*;/g, '__del($1);');
    /* объявления */
    var re = new RegExp('(^|[;{}(]|\\n)(\\s*)' + typeRe + '\\s*([*&]?)\\s*(?=[A-Za-z_])', 'g'), out = '', last = 0, m, pend = [];
    var cp = function (a, b) { var s = '', i = a; pend.sort(function (x, y) { return x.at - y.at || y.i - x.i; }).forEach(function (x) { if (x.at >= a && x.at < b) { s += code.slice(i, x.at) + x.text; i = x.at; x.at = -1; } }); return s + code.slice(i, b); };
    while ((m = re.exec(code))) {
      var start = m.index + m[1].length + m[2].length, after = re.lastIndex, ty = m[3];
      var nmM = code.slice(after).match(/^(\w+)/); if (!nmM) continue;
      var nm = nmM[1]; if (/^(operator)$/.test(nm)) continue;
      var p2 = after + nm.length, rest = code.slice(p2).match(/^\s*/)[0].length; p2 += rest;
      if (code[p2] === '(' && m[1] !== '(') {            /* функция или объект с аргументами */
        var e = match(code, p2, '(', ')'), aft = code.slice(e + 1).match(/^\s*(const)?\s*/)[0].length;
        if (code[e + 1 + aft] === '{') {
          var ps = parseParams(code.slice(p2 + 1, e));
          ps.forEach(function (p) { if (INTS[p.ty]) ctx.intVars[p.n] = 1; if (/String|string/.test(p.ty)) ctx.strVars[p.n] = 1; });
          out += cp(last, start) + 'function ' + nm + '(' + ps.map(function (p) { return p.n + (p.def ? '=' + p.def : ''); }).join(',') + '){' + valCopies(ps, cls);
          last = e + 2 + aft; ctx.funcs[nm] = 1; re.lastIndex = last; continue;
        }
      }
      if (ty === 'void') continue;
      var se = p2, d = 0; for (; se < code.length; se++) { var ch = code[se]; if ('([{'.indexOf(ch) >= 0) d++; else if (')]}'.indexOf(ch) >= 0) { if (!d) break; d--; } else if (!d && ch === ';') break; }
      var decls = splitTop(code.slice(after, se), ','), ptr = !!m[4] && m[4] === '*', parts = [], dtors = [];
      decls.forEach(function (d1, k) {
        d1 = d1.trim(); var isP = ptr || /^\*/.test(d1); d1 = d1.replace(/^[*&]\s*/, '');
        var n1 = (d1.match(/^(\w+)/) || [])[1]; if (!n1) return;
        if (INTS[ty]) ctx.intVars[n1] = 1; if (/String|string/.test(ty)) ctx.strVars[n1] = 1;
        var r = d1.slice(n1.length).trim();
        if (/^\[/.test(r)) { var dims = r.match(/\[([^\]]*)\]/g).map(function (x) { return x.slice(1, -1) || '0'; }), init = r.indexOf('=') >= 0 ? r.slice(r.indexOf('=') + 1).trim() : null;
          if (init) parts.push(n1 + '=' + init.replace(/^\{/, '[').replace(/\}$/, ']').replace(/\{/g, '[').replace(/\}/g, ']'));
          else if (cls[ty] && !isP) parts.push(n1 + '=__arrOf(' + dims[0] + ',function(){return __new(' + ty + ',[])})');
          else parts.push(n1 + '=__arr(' + dims.join(',') + (/String|string/.test(ty) ? ',""' : '') + ')');
          return; }
        if (/^\(/.test(r) && cls[ty] && !isP) { parts.push(n1 + '=__new(' + ty + ',[' + r.slice(1, match(r, 0, '(', ')')) + '])'); if (ctx.track) dtors.push(n1); return; }
        if (/^=/.test(r)) { var ex = r.slice(1).trim(); if (cls[ty] && !isP && /^\w+$/.test(ex)) ex = cls[ty].methods.some(function (mm) { return mm.n === ty && mm.ps.length === 1 && mm.ps[0].ty === ty; }) ? '__new(' + ty + ',[' + ex + '])' : '__copy(' + ex + ')'; parts.push(n1 + '=' + ex); return; }
        if (isP) { parts.push(n1 + '=null'); return; }
        parts.push(n1 + '=' + defVal(ty, cls)); if (cls[ty] && ctx.track) dtors.push(n1);
      });
      out += cp(last, start) + 'var ' + parts.join(', ');
      if (dtors.length) {                       /* деструкторы — в конце блока */
        var bd = 0, k2 = se; for (; k2 < code.length; k2++) { if (code[k2] === '{') bd++; else if (code[k2] === '}') { if (!bd) break; bd--; } }
        var rm = code.slice(se, k2).match(/\breturn\b[^;{}]*;\s*$/); if (rm) k2 = se + rm.index;
        pend.push({ i: pend.length, at: k2, text: dtors.slice().reverse().map(function (x) { return '__dtor(' + x + ');'; }).join('') });
      }
      last = se; re.lastIndex = se;
    }
    out += cp(last, code.length + 1); code = out;
    /* целочисленное деление */
    /* цепочка a * b / c: целое, только если все множители целые; (выражение) * 5 / 9 не трогаем — тип слева неизвестен */
    code = code.replace(/(?<![*\/%)\w.]\s*)((?:(?:this\.)?\b[A-Za-z_]\w*|\b\d+)(?:\s*[*%]\s*(?:(?:this\.)?\b[A-Za-z_]\w*|\b\d+))*)\s*\/\s*((?:this\.)?\b[A-Za-z_]\w*|\b\d+)\b(?!\s*[.(\[])/g, function (all, a, b) {
      var isI = function (x) { return /^\d+$/.test(x) || ctx.intVars[x.replace(/^this\./, '')]; };
      return a.split(/\s*[*%]\s*/).every(isI) && isI(b) ? 'Math.trunc(' + a + '/' + b + ')' : all;
    });
    code = code.replace(/\b(sqrt|pow|floor|ceil|sin|cos|tan|atan|log|exp)\s*\(/g, 'Math.$1(').replace(/\b(fabs|abs)\s*\(/g, 'Math.abs(').replace(/\bM_PI\b/g, 'Math.PI').replace(/\bNULL\b|\bnullptr\b/g, 'null');
    code = code.replace(/\brandom\s*\(/g, '__random(').replace(/\brand\s*\(\s*\)/g, '__rand()').replace(/\bstrlen\s*\(([^)]*)\)/g, '($1).length');
    code = code.replace(/\bAnsiString\s*\(/g, 'String(').replace(/(\b\w+)::(\w+)/g, '$1.$2');
    return code;
  }

  function applyInserts(code, ins) { ins.sort(function (a, b) { return b.at - a.at; }).forEach(function (x) { code = code.slice(0, x.at) + x.text + code.slice(x.at); }); return code; }

  function fieldsOf(C, classes) { var f = [], m = [], s = []; for (var c = C; c; c = classes[c.base]) { f = f.concat(c.fields.map(function (x) { return x.n; }), c.props.map(function (x) { return x.n; })); m = m.concat(c.methods.filter(function (x) { return !x.st; }).map(function (x) { return x.n; })); s = s.concat(c.statics.map(function (x) { return [c.name, x.n]; }), c.methods.filter(function (x) { return x.st; }).map(function (x) { return [c.name, x.n]; })); } return { f: f, m: m, s: s }; }

  function methodBody(C, meth, classes, body) {
    var ctx = { classes: classes, intVars: {}, strVars: {}, funcs: {}, inserts: [], track: true }, own = fieldsOf(C, classes);
    for (var c = C; c; c = classes[c.base]) c.fields.forEach(function (f) { if (INTS[f.ty]) ctx.intVars[f.n] = 1; if (/String|string/.test(f.ty)) ctx.strVars[f.n] = 1; });
    var params = {}; meth.ps.forEach(function (p) { params[p.n] = 1; if (INTS[p.ty]) ctx.intVars[p.n] = 1; });
    var code = xform(body, ctx); code = applyInserts(code, ctx.inserts);
    var locals = {}; code.replace(/\bvar\s+([^;]+)/g, function (_, l) { splitTop(l, ',').forEach(function (x) { var n = (x.trim().match(/^(\w+)/) || [])[1]; if (n) locals[n] = 1; }); });
    own.f.forEach(function (f) { if (params[f] || locals[f]) return; code = code.replace(new RegExp('(^|[^.\\w$])(' + f + ')\\b(?!\\s*:)', 'g'), '$1this.$2'); });
    own.m.forEach(function (f) { code = code.replace(new RegExp('(^|[^.\\w$])(' + f + ')\\s*\\(', 'g'), '$1this.$2('); });
    own.s.forEach(function (p) { code = code.replace(new RegExp('(^|[^.\\w$])(' + p[1] + ')\\b', 'g'), '$1' + p[0] + '.$2'); });
    return code;
  }

  function emitClass(C, classes) {
    var s = 'class ' + C.name + (C.base && classes[C.base] ? ' extends ' + C.base : ' extends __Obj') + '{\n';
    var ctors = C.methods.filter(function (m) { return m.n === C.name && m.body != null; }), dtor = C.methods.filter(function (m) { return m.n === '~' + C.name; })[0];
    s += 'static __fields(o){' + (C.base && classes[C.base] ? C.base + '.__fields(o);' : '') + C.fields.map(function (f) { return 'o.' + f.n + '=' + (f.arr ? (classes[f.ty] ? '__arrOf(' + f.arr + ',function(){return __new(' + f.ty + ',[])})' : '__arr(' + f.arr + (/String|string/.test(f.ty) ? ',""' : '') + ')') : f.ptr ? 'null' : f.init != null ? '(' + f.init + ')' : defVal(f.ty, classes)) + ';'; }).join('') + '}\n';
    s += 'static __c(o,a){var k=a.length;';
    var baseDef = C.base && classes[C.base] ? C.base + '.__c(o,[]);' : '';
    if (!ctors.length) s += baseDef;
    ctors.forEach(function (m, idx) {
      var need = m.ps.filter(function (p) { return p.def == null; }).length;
      s += (idx ? 'else ' : '') + 'if(k>=' + need + '&&k<=' + m.ps.length + '){(function(' + m.ps.map(function (p) { return p.n + (p.def ? '=' + p.def : ''); }).join(',') + '){';
      var baseCall = baseDef, inits = '';
      if (m.init) splitTop(m.init, ',').forEach(function (it) { var mm = it.trim().match(/^(\w+)\s*\(([\s\S]*)\)$/); if (!mm) return; if (mm[1] === C.base) baseCall = C.base + '.__c(this,[' + mm[2] + ']);'; else inits += 'this.' + mm[1] + '=(' + mm[2] + ');'; });
      s += baseCall.replace(/\bo\b/, 'this') + inits + methodBody(C, m, classes, m.body) + '}).apply(o,a);}';
    });
    if (ctors.length) s += 'else throw new __E("E2285 Could not find a match for \'' + C.name + '::' + C.name + '(" + k + " аргум.)\'");';
    s += '}\n';
    if (dtor) s += '__dtorBody(){' + methodBody(C, dtor, classes, dtor.body) + '}\n';
    C.methods.forEach(function (m) {
      if (m.n === C.name || m.n === '~' + C.name || m.body == null && !m.pure) return;
      var args = m.ps.map(function (p) { return p.n + (p.def ? '=' + p.def : ''); }).join(',');
      s += (m.st ? 'static ' : '') + m.n + '(' + args + '){' + valCopies(m.ps, classes) + (m.pure ? 'throw new __E("pure virtual function called");' : methodBody(C, m, classes, m.body)) + '}\n';
    });
    C.props.forEach(function (p) {
      var isM = function (n) { for (var c = C; c; c = classes[c.base]) if (c.methods.some(function (m) { return m.n === n; })) return true; return false; };
      s += 'get ' + p.n + '(){return ' + (p.r ? (isM(p.r) ? 'this.' + p.r + '()' : 'this.' + p.r) : 'undefined') + ';}\n';
      s += 'set ' + p.n + '(v){' + (p.w ? (isM(p.w) ? 'this.' + p.w + '(v);' : 'this.' + p.w + '=v;') : 'throw new __E("E2321 Свойство ' + p.n + ' только для чтения (нет write)");') + '}\n';
    });
    s += '}\n';
    s += C.name + '.__abstract=' + C.methods.some(function (m) { return m.pure; }) + ';' + C.name + '.__name="' + C.name + '";';
    C.statics.forEach(function (f) { s += C.name + '.' + f.n + '=' + (f.init != null ? f.init : defVal(f.ty, classes)) + ';'; });
    return s + '\n';
  }

  /* ---------- главный перевод ---------- */
  function compile(units0, skip) {
    var units = {}; Object.keys(units0).forEach(function (u) { if (!skip || skip.indexOf(u) < 0) units[u] = units0[u]; });
    var bag = [], classes = {}, order = [], handlers = [], ctors = [], top = '', mains = [], names = Object.keys(units);
    names.forEach(function (u) { precheck(u, units[u]); });
    var pieces = names.map(function (u) { return { u: u, s: hide(units[u], bag) }; });
    /* 1. классы */
    pieces.forEach(function (P) {
      P.s = P.s.replace(/^\s*#.*$/gm, '').replace(/^\s*TForm\d+\s*\*\s*Form\d+\s*;/gm, '').replace(/\bclass\s+\w+\s*;/g, '');
      var re = /\b(class|struct)\s+(\w+)\s*(?::\s*(?:public|protected|private)?\s*(\w+))?\s*\{/g, m;
      while ((m = re.exec(P.s))) {
        if (/^TForm\d+$/.test(m[2])) { var ee = match(P.s, P.s.indexOf('{', m.index), '{', '}'); P.s = P.s.slice(0, m.index) + P.s.slice(P.s.indexOf(';', ee) + 1); re.lastIndex = m.index; continue; }
        var b = P.s.indexOf('{', m.index), e = match(P.s, b, '{', '}');
        var C = parseClass(m[2], m[3], P.s.slice(b + 1, e), m[1] === 'struct'); classes[C.name] = C; order.push(C);
        var semi = P.s.indexOf(';', e); P.s = P.s.slice(0, m.index) + P.s.slice(semi + 1); re.lastIndex = m.index;
      }
    });
    /* 2. методы вне класса, статические поля, обработчики форм */
    pieces.forEach(function (P) {
      var re = /([\w\s*&]*?)\b(\w+)::(~?\w+)\s*\(([^)]*)\)\s*(?::\s*([^{]+))?\{/g, m;
      while ((m = re.exec(P.s))) {
        var b = P.s.indexOf('{', m.index + m[0].length - 1), e = match(P.s, b, '{', '}'), body = P.s.slice(b + 1, e);
        if (/^TForm\d+$/.test(m[2])) {
          var fN = 'Form' + m[2].slice(5);
          if (m[3] === m[2]) ctors.push({ f: fN, body: body });
          else handlers.push({ f: fN, n: m[3], ps: parseParams(m[4]), body: body });
        } else if (classes[m[2]]) {
          var C = classes[m[2]], nm = m[3], ex = C.methods.filter(function (x) { return x.n === nm && x.body == null && x.ps.length === parseParams(m[4]).length; })[0];
          if (ex) { ex.body = body; ex.init = m[5] || ex.init; } else C.methods.push({ n: nm, ret: m[1].trim(), ps: parseParams(m[4]), body: body, init: m[5] || '', acc: 'public' });
        } else { re.lastIndex = m.index + m[0].length; continue; }
        P.s = P.s.slice(0, m.index) + P.s.slice(e + 1); re.lastIndex = m.index;
      }
      P.s = P.s.replace(/(?:^|\n)\s*(?:[\w<>]+\s+)+(\w+)::(\w+)\s*(=\s*[^;]+)?;/g, function (all, c, f, init) { return classes[c] ? '\n' + c + '.' + f + (init ? init : '=0') + ';' : all; });
    });
    /* 3. проверка private снаружи класса */
    var priv = {}, pub = {};
    order.forEach(function (C) { C.fields.concat(C.methods).forEach(function (x) { (x.acc === 'public' ? pub : priv)[x.n] = (x.acc === 'public' ? 1 : C.name + '::' + x.n + (x.acc === 'protected' ? ' (protected)' : '')); }); });
    var outside = pieces.map(function (P) { return P.s; }).join('\n') + handlers.map(function (h) { return h.body; }).join('\n');
    Object.keys(priv).forEach(function (n) { if (pub[n]) return; var r = new RegExp('(\\.|->)\\s*' + n + '\\b'); var mm = outside.match(r); if (mm) throw new CppError("E2247 '" + priv[n].replace(/ \(protected\)/, '') + "' is not accessible — " + n + ' в разделе ' + (/protected/.test(priv[n]) ? 'protected' : 'private') + ': снаружи класса так нельзя, нужен метод (getter/setter)', names[0], 0); });
    order.forEach(function (C) { C.props.forEach(function (pr) { if (pr.w) return; var r = new RegExp('(\\.|->)\\s*' + pr.n + '\\s*([+\\-*/]?=)(?!=)'); if (r.test(outside)) throw new CppError("E2321 Property '" + C.name + '::' + pr.n + "' has no write specifier — свойство только для чтения (нет write), менять нельзя"); }); });
    /* 4. код */
    var js = order.map(function (C) { return emitClass(C, classes); }).join('');
    pieces.forEach(function (P) {
      var ctx = { classes: classes, intVars: {}, strVars: {}, funcs: {}, inserts: [], track: true };
      var c = xform(P.s, ctx); c = applyInserts(c, ctx.inserts); top += c + '\n';
    });
    js += top;
    handlers.forEach(function (h) {
      var ctx = { classes: classes, intVars: {}, strVars: {}, funcs: {}, inserts: [], track: true }, c = xform(h.body, ctx); c = applyInserts(c, ctx.inserts);
      c = c.replace(/\bthis\b/g, '__F'); var pn = h.ps.map(function (p) { return p.n; }), hasKey = pn.indexOf('Key') >= 0, hasAct = pn.indexOf('Action') >= 0;
      js += '__h(' + JSON.stringify(h.f) + ',' + JSON.stringify(h.n) + ',function(' + pn.join(',') + '){var __F=__rt.forms.' + h.f + '.proxy;' + (hasKey || hasAct ? '(function(){' : '') + 'with(__F){' + c + '}' + (hasKey ? '})();return Key;' : hasAct ? '})();return Action;' : '') + '});\n';
    });
    ctors.forEach(function (h) { var ctx = { classes: classes, intVars: {}, strVars: {}, funcs: {}, inserts: [], track: false }; js += '__ctor(' + JSON.stringify(h.f) + ',function(){var __F=__rt.forms.' + h.f + '.proxy;with(__F){' + xform(h.body, ctx).replace(/\bthis\b/g, '__F') + '}});\n'; });
    js = unhide(js, bag).replace(/"([^"\\]*(\\.[^"\\]*)*)"/g, function (s) { return s; });
    return { js: js, classes: classes, hasMain: /\bfunction main\s*\(/.test(js), handlers: handlers };
  }

  /* ---------- формат чисел и VCL-функции ---------- */
  function FE(msg, cls) { this.msg = msg; this.cls = cls || 'Exception'; }
  var LIB = {
    StrToInt: function (s) { s = String(s).trim(); if (!/^[+-]?\d+$/.test(s)) throw new FE("'" + s + "' is not a valid integer value", 'EConvertError'); return parseInt(s, 10); },
    StrToFloat: function (s) { s = String(s).trim().replace(',', '.'); if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s)) throw new FE("'" + s + "' is not a valid floating point value", 'EConvertError'); return parseFloat(s); },
    StrToIntDef: function (s, d) { s = String(s).trim(); return /^[+-]?\d+$/.test(s) ? parseInt(s, 10) : d; },
    IntToStr: function (x) { return String(Math.trunc(+x)); },
    FloatToStr: function (x) { x = +x; return (Number.isInteger(x) ? String(x) : String(parseFloat(x.toPrecision(15)))).replace('.', ','); },
    FloatToStrF: function (x, f, p, d) { return (+x).toFixed(d == null ? 2 : d).replace('.', ','); },
    FormatFloat: function (f, x) { var d = (String(f).split('.')[1] || '').length; return (+x).toFixed(d).replace('.', ','); },
    UpperCase: function (s) { return String(s).toUpperCase(); }, LowerCase: function (s) { return String(s).toLowerCase(); }, Trim: function (s) { return String(s).trim(); },
    ffFixed: 1, ffGeneral: 0, ffNumber: 2, MB_YESNO: 4, MB_OK: 0, MB_OKCANCEL: 1, MB_ICONQUESTION: 32, MB_ICONINFORMATION: 64, MB_ICONWARNING: 48, IDYES: 6, IDNO: 7, IDOK: 1, IDCANCEL: 2, mrOk: 1, mrCancel: 2,
    Time: function () { return new Date(); }, Now: function () { return new Date(); }, Date: function () { return new Date(); },
    TimeToStr: function (d) { var p = function (x) { return (x < 10 ? '0' : '') + x; }; return p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds()); },
    DateToStr: function (d) { var p = function (x) { return (x < 10 ? '0' : '') + x; }; return p(d.getDate()) + '.' + p(d.getMonth() + 1) + '.' + d.getFullYear(); },
    __random: function (n) { return Math.floor(Math.random() * n); }, __rand: function () { return Math.floor(Math.random() * 32768); },
    __arr: function () { var a = [].slice.call(arguments), fill = typeof a[a.length - 1] === 'string' ? a.pop() : 0; var mk = function (k) { return k >= a.length ? fill : Array.apply(null, Array(+a[k])).map(function () { return mk(k + 1); }); }; return mk(0); },
    __arrOf: function (n, f) { var a = []; for (var i = 0; i < n; i++) a.push(f()); return a; },
    __copy: function (o) { if (!o || typeof o !== 'object') return o; var c = Object.create(Object.getPrototypeOf(o)); Object.keys(o).forEach(function (k) { c[k] = o[k]; }); return c; },
    __E: function (m) { this.msg = m; this.cls = 'Error'; }
  };
  var COLORS = { clRed: '#ff0000', clGreen: '#008000', clBlue: '#0000ff', clYellow: '#ffff00', clWhite: '#ffffff', clBlack: '#000000', clBtnFace: '#d4d0c8', clLime: '#00ff00', clAqua: '#00ffff', clSilver: '#c0c0c0', clGray: '#808080', clNavy: '#000080', clMaroon: '#800000', clPurple: '#800080', clFuchsia: '#ff00ff', clTeal: '#008080', clOlive: '#808000', clWindow: '#ffffff', clSkyBlue: '#a6caf0', clMoneyGreen: '#c0dcc0', clCream: '#fffbf0' };
  Object.keys(COLORS).forEach(function (k) { LIB[k] = k; });
  ['ssShift', 'ssCtrl', 'ssAlt', 'ssLeft', 'ssRight', 'ssMiddle', 'ssDouble', 'mbLeft', 'mbRight', 'mbMiddle', 'crDefault', 'crArrow', 'crHandPoint', 'crIBeam', 'crCross', 'crHourGlass', 'crSizeAll', 'crNo', 'crDrag', 'crHelp', 'taLeftJustify', 'taCenter', 'taRightJustify', 'caHide', 'caFree', 'caNone', 'caMinimize', 'poScreenCenter', 'poDesktopCenter', 'poDesigned', 'bsNone', 'bsSingle', 'bsDialog', 'bsSizeable', 'ofAllowMultiSelect', 'fsBold', 'fsItalic', 'wsMaximized', 'wsNormal', 'wsMinimized', 'fsStayOnTop', 'fsNormal', 'ssBoth', 'ssVertical', 'ssNone'].forEach(function (k) { LIB[k] = k; });
  LIB.__dc = function (t, o) { return o && o.__is && o.__is(t) ? o : null; };
  LIB.__classid = function (t) { return { __cls: t, ClassName: function () { return t; } }; };
  function css(c) { return COLORS[c] || c; }
  function coutFmt(x) { if (typeof x === 'number') return Number.isInteger(x) ? String(x) : String(Number(x.toPrecision(6))); if (typeof x === 'boolean') return x ? '1' : '0'; return x == null ? '' : String(x); }
  if (!String.prototype.SubString) Object.defineProperty(String.prototype, 'SubString', { value: function (i, n) { return this.substr(i - 1, n); }, configurable: true });
  if (!String.prototype.ToInt) Object.defineProperty(String.prototype, 'ToInt', { value: function () { return LIB.StrToInt(this); }, configurable: true });
  if (!String.prototype.ToDouble) Object.defineProperty(String.prototype, 'ToDouble', { value: function () { return LIB.StrToFloat(this); }, configurable: true });
  if (!String.prototype.IsEmpty) Object.defineProperty(String.prototype, 'IsEmpty', { value: function () { return !this.length; }, configurable: true });
  if (!String.prototype.UpperCase) Object.defineProperty(String.prototype, 'UpperCase', { value: function () { return this.toUpperCase(); }, configurable: true });
  if (!String.prototype.Trim) Object.defineProperty(String.prototype, 'Trim', { value: function () { return this.trim(); }, configurable: true });

  window.CPP = { compile: compile, LIB: LIB, FE: FE, CppError: CppError, css: css, COLORS: COLORS, coutFmt: coutFmt, splitTop: splitTop };
})();
