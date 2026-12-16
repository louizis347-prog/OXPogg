/* Aulas em slides (v3): quadro de gramática (kind "gchart"), barra de progresso por etapa e etiqueta da etapa.
   Carregar depois de lwp.js e lwp_qa.js. Só age no modo aluno (?aluno=1). */
(function(){
'use strict';
if(!/[?&]aluno=1(&|$)/.test(location.search))return;
var NM={mission:'Missão',words:'Palavras',read:'Leitura',talk:'Conversa',grammar:'Gramática',sounds:'Pronúncia',practice:'Prática',qa:'Perguntas e respostas',local:'Falando como um local',culture:'Cultura · Matéria',boss:'Missão ao vivo',daily:'No dia a dia',write:'Agora é sua vez',wrap:'Fechamento'};
var ICON={mission:'🎯',words:'🔤',read:'📖',talk:'💬',grammar:'🧩',sounds:'👂',practice:'✏️',qa:'❓',local:'🗣️',culture:'📰',boss:'🏆',daily:'🌟',write:'✍️',wrap:'⭐'};
/* ---------- barra de progresso por etapa + etiqueta ---------- */
var bar,chip;
function ensureUi(){
 if(bar&&document.body.contains(bar))return;
 bar=document.createElement('div');bar.className='v3-bar';bar.setAttribute('aria-hidden','true');
 chip=document.createElement('div');chip.className='v3-chip';chip.setAttribute('aria-live','polite');
 document.body.appendChild(bar);document.body.appendChild(chip);
}
function draw(p,i,pages){
 try{
  ensureUi();
  var order=[],count={};
  pages.forEach(function(q){var s=q.stage;if(!count[s]){count[s]=0;order.push(s)}count[s]++});
  var cur=p.stage,pos=0,before=0;
  for(var k=0;k<i;k++)if(pages[k].stage===cur)pos++;
  var seen=0;
  bar.innerHTML=order.map(function(s){
   var n=count[s],done=Math.max(0,Math.min(n,i+1-seen));seen+=n;
   var cls=s===cur?' on':(done>=n?' done':'');
   return '<span class="v3-seg'+cls+'" style="flex:'+n+'"><i style="width:'+(100*done/n)+'%"></i></span>';
  }).join('');
  var idx=order.indexOf(cur)+1;
  chip.innerHTML='<b>'+idx+'</b><span>'+(ICON[cur]||'')+' '+(NM[cur]||cur)+'</span><em>'+(pos+1)+'/'+count[cur]+'</em>';
  document.body.setAttribute('data-stage',cur);
 }catch(e){console.error(e)}
}
/* ---------- casca de aplicativo: barra superior, direção da transição, gestos ---------- */
var lastI=-1,appbar,titleEl;
function ensureApp(){
 if(appbar&&document.body.contains(appbar))return;
 var hw=document.querySelector('.lwp-bar a.hw'),back=document.querySelector('.lwp-bar a');
 appbar=document.createElement('div');appbar.className='v3-app';
 appbar.innerHTML='<a class="v3-back" href="'+(back?back.getAttribute('href'):'../learning-with-poggie.html')+'" aria-label="Voltar ao curso">‹</a>'+
  '<div class="v3-ttl"><small id="v3k">Aula</small><b id="v3t"></b></div>'+
  '<div class="v3-acts">'+(hw?'<a class="v3-ic" href="'+hw.getAttribute('href')+'" aria-label="Meu homework" title="Meu homework">📝</a>':'')+
  '<button type="button" class="v3-ic" id="v3fs" aria-label="Tela cheia" title="Tela cheia">⛶</button></div>';
 document.body.appendChild(appbar);
 titleEl=appbar.querySelector('#v3t');
 appbar.querySelector('#v3fs').addEventListener('click',function(){var f=document.getElementById('fs');if(f)f.click()});
}
function setTitle(p){
 try{ensureApp();var L=window.__v3A&&window.__v3A.lesson&&window.__v3A.lesson();
  if(L){titleEl.textContent=(L.title||'').split(' · ')[0];var k=document.getElementById('v3k');if(k)k.textContent=(L.level||'A1')+' · Lição '+(((L.unit||{}).k)||L.n||'')}
 }catch(e){}
}
(function(){var x0=0,y0=0,t0=0;
 document.addEventListener('touchstart',function(e){var t=e.changedTouches[0];x0=t.clientX;y0=t.clientY;t0=Date.now()},{passive:true});
 document.addEventListener('touchend',function(e){
  var t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;
  if(Date.now()-t0>700||Math.abs(dx)<70||Math.abs(dy)>60)return;
  var tag=(e.target.closest&&e.target.closest('input,textarea,select,[data-noswipe]'));if(tag)return;
  var btn=document.getElementById(dx<0?'next':'prev');if(btn&&!btn.disabled)btn.click()},{passive:true});
})();
/* ---------- o conteúdo cresce até preencher a área útil (sem estourar) ---------- */
function grow(){
 try{
  var b=document.querySelector('.pg .pb');if(!b||document.hidden)return;
  var t=parseFloat(b.style.zoom)||1;
  if(b.scrollHeight-b.clientHeight>3){while(t>.7&&b.scrollHeight-b.clientHeight>3){t=Math.round((t-.05)*100)/100;b.style.zoom=t}return}
  if(b.scrollWidth-b.clientWidth>3)return;
  var cap=innerWidth<700?1.15:1.6;
  while(t<cap){var n=Math.round((t+.05)*100)/100;b.style.zoom=n;if(b.scrollHeight-b.clientHeight>3||b.scrollWidth-b.clientWidth>3){b.style.zoom=t;break}t=n}
 }catch(e){}
}
setInterval(grow,700);
var prevDraw=window.RL_ONDRAW;
window.RL_ONDRAW=function(p,i,pages){if(prevDraw)prevDraw(p,i,pages);document.body.setAttribute('data-dir',i<lastI?'back':'fwd');lastI=i;setTitle(p);draw(p,i,pages);setTimeout(grow,140);setTimeout(grow,480)};
/* ---------- quadro de gramática ---------- */
var previous=window.RL_REGISTER;
window.RL_REGISTER=function(R,A){
 if(previous)previous(R,A);
 var orig=R.q1;if(!orig)return;
 window.__v3A=A;var H=A.esc;
 function mk(t){return H(t||'').replace(/\*\*(.+?)\*\*/g,'<mark>$1</mark>')}
 function gchart(p,b){
  try{orig(Object.assign({},p,{kind:'qa'}),b)}catch(e){}
  b.className='pb q1-body v3g';
  var rows=(p.table||[]).map(function(r,i){
   return '<button type="button" class="v3g-row c'+(i%6)+'" data-say="'+H(r[2])+'"><span class="v3g-lab">'+H(r[0])+'</span><span class="v3g-form">'+H(r[1])+'</span><span class="v3g-ex"><b>'+mk(r[2])+'</b><small>'+H(r[3]||'')+'</small></span><span class="v3g-ear" aria-hidden="true">🔊</span></button>';
  }).join('');
  var notice=(p.notice||[]).map(function(s){return '<button type="button" class="v3g-n" data-say="'+H(s.replace(/\*\*/g,''))+'">'+mk(s)+'</button>'}).join('');
  var m=p.mistake||{};
  b.innerHTML='<div class="v3g-wrap">'+
   '<header class="v3g-head"><span class="v3g-eye">🧩 Gramática</span><h3>'+H(p.title||'')+'</h3><p>'+mk(p.rule||'')+'</p></header>'+
   '<div class="v3g-table" role="list">'+rows+'</div>'+
   '<div class="v3g-cols"><section class="v3g-card"><span class="v3g-eye">👀 Observe</span><div class="v3g-ns">'+notice+'</div></section>'+
   '<section class="v3g-card v3g-mis"><span class="v3g-eye">⚠️ Erro comum</span>'+
   '<p class="v3g-bad"><span>✗</span><s>'+H(m.wrong||'')+'</s></p><p class="v3g-good"><span>✓</span><b>'+H(m.right||'')+'</b></p><p class="v3g-why">'+H(m.why||'')+'</p></section></div>'+
   '<div class="v3g-foot"><span>Toque nas linhas e nas frases para ouvir.</span><button type="button" class="v3g-ok">✓ Entendi</button></div></div>';
  [].forEach.call(b.querySelectorAll('[data-say]'),function(x){x.addEventListener('click',function(){try{A.say(x.dataset.say)}catch(e){}})});
  var ok=b.querySelector('.v3g-ok');
  ok.addEventListener('click',function(e){ok.disabled=true;ok.textContent='✅ Boa!';try{A.gain(10,true,e)}catch(x){}});
  try{A.mark()}catch(e){}
 }

 /* ---------- matéria de jornal (cultura) ---------- */
 function heroHtml(p){
  try{var art=p.art;if(!art){var L=A.lesson&&A.lesson();var cv=L&&L.pages&&L.pages.filter(function(q){return q.art})[0];art=cv&&cv.art}
   if(!art||!window.L1VIS)return '';var a=art.pair?art.pair[1]:art;return '<div class="q1v-hero">'+window.L1VIS.stage(a,'scene')+'</div>'}catch(e){return ''}
 }
 function news(p,b){
  try{orig(Object.assign({},p,{kind:'qa'}),b)}catch(e){}
  b.className='pb q1-body v3n';
  var n=p.news||{},paras=(n.paras||[]).map(function(t){return '<p>'+mk(t)+'</p>'}).join('');
  var gl=(n.glossary||[]).map(function(g){return '<button type="button" class="v3n-g" data-say="'+H(g[0])+'"><b>'+H(g[0])+'</b><small>'+H(g[1])+'</small></button>'}).join('');
  b.innerHTML='<div class="v3n-wrap">'+
   '<header class="v3n-head"><div class="v3n-top"><span class="v3n-sec">📰 '+H(n.section||'Cultura')+'</span><span class="v3n-tag">Leitura</span></div>'+
   '<h2>'+H(n.headline||'')+'</h2><p class="v3n-deck">'+H(n.deck||'')+'</p><p class="v3n-by">'+H(n.byline||'')+'</p></header>'+
   '<div class="v3n-cols"><aside class="v3n-art">'+heroHtml(p)+(n.pull?'<blockquote class="v3n-pull">“'+H(String(n.pull).replace(/^[“"'\s]+|[”"'\s]+$/g,''))+'”</blockquote>':'')+
   '<p class="v3n-pt" hidden><b>Em português:</b> '+H(n.headline_pt||'')+'</p></aside><article class="v3n-body">'+paras+'</article></div>'+
   '<footer class="v3n-foot"><div class="v3n-gl"><span class="v3n-glh">Palavras da matéria</span>'+gl+'</div>'+
   '<div class="v3n-act"><button type="button" class="v3n-b" data-listen>🔊 Ouvir a matéria</button><button type="button" class="v3n-b ghost" data-pt>PT</button></div></footer></div>';
  [].forEach.call(b.querySelectorAll('.v3n-g'),function(x){x.addEventListener('click',function(){try{A.say(x.dataset.say)}catch(e){}})});
  b.querySelector('[data-listen]').addEventListener('click',function(){try{A.say([n.headline,n.deck].concat(n.paras||[]).join(' ').replace(/\*\*/g,''))}catch(e){}});
  b.querySelector('[data-pt]').addEventListener('click',function(){var el=b.querySelector('.v3n-pt');el.hidden=!el.hidden});
  try{A.mark()}catch(e){}
 }
 function newscheck(p,b){
  try{orig(Object.assign({},p,{kind:'qa'}),b)}catch(e){}
  b.className='pb q1-body v3n v3nc';
  var items=p.check||[],done=0,right=0;
  b.innerHTML='<div class="v3c-wrap"><header class="v3c-head"><span class="v3n-sec">📰 '+H(p.headline||'Matéria')+'</span><h3>Entendeu a matéria?</h3><p>Escolha a resposta certa. Se errar, leia a explicação e tente de novo na próxima.</p></header>'+
   '<div class="v3c-list">'+items.map(function(c,i){return '<section class="v3c-q" data-i="'+i+'"><b class="v3c-n">'+(i+1)+'</b><div><h4>'+H(c.q)+'</h4><div class="v3c-o">'+c.opts.map(function(o,k){return '<button type="button" class="v3c-opt" data-k="'+k+'"><i>'+'ABC'[k]+'</i>'+H(o)+'</button>'}).join('')+'</div><p class="v3c-why" hidden>'+H(c.why||'')+'</p></div></section>'}).join('')+'</div>'+
   '<div class="v3c-foot"><span class="v3c-sum" aria-live="polite">0 de '+items.length+' respondidas</span></div></div>';
  [].forEach.call(b.querySelectorAll('.v3c-q'),function(q){
   var c=items[+q.dataset.i];
   [].forEach.call(q.querySelectorAll('.v3c-opt'),function(o){o.addEventListener('click',function(e){
    if(q.classList.contains('done'))return;q.classList.add('done');done++;
    var ok=+o.dataset.k===c.ans;if(ok)right++;o.classList.add(ok?'ok':'bad');
    var good=q.querySelectorAll('.v3c-opt')[c.ans];good.classList.add('ok');q.querySelector('.v3c-why').hidden=false;
    b.querySelector('.v3c-sum').textContent=done+' de '+items.length+' respondidas'+(done===items.length?' · '+right+' certas':'');
    try{if(ok)A.gain(8,true,e)}catch(x){}
    if(done===items.length){try{A.mark()}catch(x){}}
   })});
  });
 }
 function daily(p,b){
  try{orig(Object.assign({},p,{kind:'qa'}),b)}catch(e){}
  b.className='pb q1-body v3d';
  var ts=p.tasks||[],cnt=0;
  b.innerHTML='<div class="v3d-wrap"><header class="v3d-head"><span class="v3n-sec">🌟 No dia a dia</span><h3>Use o inglês hoje: 3 desafios rápidos</h3><p>O que você aprendeu só vira hábito quando sai do app. Escolha um e faça ainda hoje.</p></header>'+
   '<div class="v3d-grid">'+ts.map(function(t,i){var q=(t.task.match(/[“"]([^”"]+)[”"]/)||[])[1]||'';
    return '<article class="v3d-card c'+i+'"><div class="v3d-ic">'+H(t.icon||'✨')+'</div><h4>'+H(t.title)+'</h4><p>'+H(t.task)+'</p>'+
    (q?'<button type="button" class="v3d-say" data-say="'+H(q)+'">🔊 Ouvir “'+H(q)+'”</button>':'')+
    '<label class="v3d-do"><input type="checkbox"> Vou fazer hoje</label></article>'}).join('')+'</div></div>';
  [].forEach.call(b.querySelectorAll('.v3d-say'),function(x){x.addEventListener('click',function(){try{A.say(x.dataset.say)}catch(e){}})});
  [].forEach.call(b.querySelectorAll('.v3d-do input'),function(x){x.addEventListener('change',function(e){x.closest('.v3d-card').classList.toggle('on',x.checked);if(x.checked){cnt++;try{A.gain(6,true,e)}catch(z){}}else cnt=Math.max(0,cnt-1);if(cnt>=1){try{A.mark()}catch(z){}}})});
 }
 function addHero(p,b){
  try{
   var art=p.art;if(!art){var L=A.lesson&&A.lesson();var cv=L&&L.pages&&L.pages.filter(function(q){return q.art})[0];art=cv&&cv.art}
   if(!art||!window.L1VIS)return;
   var a=art.pair?art.pair[1]:art,h=document.createElement('div');h.className='q1v-hero';h.innerHTML=window.L1VIS.stage(a,'scene');
   var main=document.createElement('div');main.className='v3-lmain';while(b.firstChild)main.appendChild(b.firstChild);
   var sp=document.createElement('div');sp.className='v3-lsplit';sp.appendChild(h);sp.appendChild(main);b.appendChild(sp);
  }catch(e){console.error(e)}
 }
 R.q1=function(p,b){
  if(p.kind==='gchart')return gchart(p,b);
  if(p.kind==='news')return news(p,b);
  if(p.kind==='newscheck')return newscheck(p,b);
  if(p.kind==='daily')return daily(p,b);
  var r=orig(p,b);
  if(p.kind==='local')addHero(p,b);
  return r;
 };
};
})();
