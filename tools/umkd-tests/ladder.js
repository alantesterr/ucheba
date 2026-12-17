/* ---- лесенка подсказок (вариант Б): 1 что спрашивают → 2 намёк → 3 связь код/теория → 4 полный разбор ---- */
var STOP={the:1,a:1,an:1,is:1,are:1,of:1,to:1,in:1,and:1,or:1,it:1,be:1,for:1,with:1,by:1,on:1,at:1,as:1,this:1,that:1,can:1,its:1,from:1,into:1,will:1,was:1,has:1,have:1,do:1,does:1,if:1,c:1,x:1,y:1,i:1};
var TRAP=/\b(NOT|EXCEPT|FALSE|INCORRECT|WRONG|cannot|can't|isn't|not|except|false|incorrect)\b/;
function qText(t){var q=$('.tq',t).cloneNode(true);$$('.tag',q).forEach(function(x){x.remove()});return q}
function gloss(s){var low=' '+s.toLowerCase().replace(/[^a-z0-9+' -]/g,' ').replace(/\s+/g,' ')+' ',out=[],seen={},used=[];
 Object.keys(P).sort(function(a,b){return b.length-a.length}).forEach(function(p){if(out.length>=6||p.indexOf(' ')<0)return;if(low.indexOf(' '+p+' ')<0)return;if(used.some(function(u){return u.indexOf(p)>=0}))return;used.push(p);out.push([p,P[p][0]]);p.split(/[ -]/).forEach(function(w){seen[w]=1})});
 (s.match(/[A-Za-z][A-Za-z']+/g)||[]).forEach(function(w){var lw=w.toLowerCase();if(out.length>=9||seen[lw]||STOP[lw]||lw.length<3)return;seen[lw]=1;var b=lem(w);if(b)out.push([w,W[b][0].split(/[;|]/)[0].trim()])});
 return out}
function progHtml(p){var L=LEC.P[p[0]];if(!L)return '';var a=p[1]-1;
 return '<div class="pg">'+L.map(function(z,i){return '<div class="pl'+(i===a?' hit':'')+'"><code>'+esc(z[0])+'</code>'+(z[1]?'<small>'+esc(z[1])+'</small>':'')+'</div>'}).join('')+'</div>'}
function cut(md0,n){var s=String(md0||''),b=s.split(/\n\s*\n/),o=[],len=0;for(var i=0;i<b.length&&len<n;i++){o.push(b[i]);len+=b[i].length}return o.join('\n\n')}
function steps(t){var id=t.getAttribute('data-q'),m=LEC.Q[id]||{},q=qText(t),hasCode=!!$('pre',q),S=[];$$('pre,code',q).forEach(function(x){x.parentNode.removeChild(x)});var qs=q.textContent.trim();
 var tr=($('.tr',t)||{}).textContent||'',g=gloss(qs),trap=TRAP.exec(qs);
 S.push(['Что спрашивают',(tr?'<p class="lq">'+esc(tr)+'</p>':'')+(g.length?'<div class="gl">'+g.map(function(x){return '<span><b>'+esc(x[0])+'</b> — '+esc(x[1])+'</span>'}).join('')+'</div>':'')+(trap?'<div class="note e"><b>Осторожно.</b> В вопросе «'+esc(trap[0])+'» — ищут <b>неправильный</b> вариант (то, что НЕ подходит).</div>':'')]);
 if(m.h)S.push(['Намёк','<p>'+inl(m.h)+'</p>']);
 var th=m.l&&LEC.L[m.l]?'<div class="lec">'+md(cut(LEC.L[m.l][1],420))+'</div>':'';
 if(hasCode&&th)S.push(['Связь с теорией',th+(m.p&&m.p[2]?'<p>'+inl(m.p[2])+'</p>':'')]);
 else if(m.p&&LEC.P[m.p[0]])S.push(['Связь с кодом','<p class="mut">Жёлтая строка — где спрятан ответ. Справа серым — что делает строка.</p>'+progHtml(m.p)+(m.p[2]?'<p>'+inl(m.p[2])+'</p>':'')]);
 else if(th)S.push(['Связь с теорией',th]);
 var vs=$$('ol.v li',t).slice().sort(function(a,b){return (+a.getAttribute('data-k'))-(+b.getAttribute('data-k'))}),f='';
 vs.forEach(function(li){var k=+li.getAttribute('data-k'),c=li.cloneNode(true),ru=$('.tr',c);$$('.tr',c).forEach(function(x){x.remove()});var ok=li.hasAttribute('data-ok'),w=ok?m.w:(m.o||[])[k-1];
  f+='<div class="vr'+(ok?' ok':'')+'"><b>'+(ok?'✓ ':'✗ ')+esc(c.textContent.trim())+'</b>'+(ru?'<span>'+esc(ru.textContent.replace(/^\s*—\s*/,''))+'</span>':'')+(w?'<p style="margin:4px 0 0">'+inl(String(w).replace(/^!/,''))+'</p>':'')+'</div>'});
 if(m.e)f+='<div class="lec">'+md(m.e.replace(/^Почему верно(?: \(по ключу\))?:\s*/,''))+'</div>';
 f+='<button class="more2" data-lec>📖 Пояснение — открыть подробно (лекция)</button>';
 S.push(['Полный разбор',f]);return S}
document.addEventListener('click',function(e){var b=e.target.closest('[data-h]');if(b){var t=b.closest('.t'),lad=$('.lad',t),S=t._S||(t._S=steps(t)),n=lad.children.length;
  if(n<S.length){lad.insertAdjacentHTML('beforeend','<div class="ls"><div class="lh">'+(n+1)+' · '+S[n][0]+'</div>'+S[n][1]+'</div>');lad.lastChild.scrollIntoView({block:'nearest',behavior:'smooth'})}
  n=lad.children.length;b.textContent=n<S.length?'💡 Подсказка '+(n+1)+' из '+S.length+': '+S[n][0].toLowerCase():'📖 Пояснение';if(n>=S.length&&b._done)openT(t);b._done=n>=S.length;return}
 var l=e.target.closest('[data-lec]');if(l&&!l.closest('.dr')){openT(l.closest('.t'))}});
$('#reset').addEventListener('click',function(){$$('.lad').forEach(function(x){x.innerHTML=''});$$('[data-h]').forEach(function(b){b._done=false;b.textContent='💡 Подсказка'})});
