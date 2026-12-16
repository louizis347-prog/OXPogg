/* Aulas em slides (v3): quadro de gramática (kind "gchart"), barra de progresso por etapa e etiqueta da etapa.
   Carregar depois de lwp.js e lwp_qa.js. Só age no modo aluno (?aluno=1). */
(function(){
'use strict';
if(!/[?&]aluno=1(&|$)/.test(location.search))return;
var NM={mission:'Missão',words:'Palavras',read:'Leitura',talk:'Conversa',grammar:'Gramática',sounds:'Pronúncia',practice:'Prática',qa:'Perguntas e respostas',local:'Falando como um local',culture:'Cultura',boss:'Missão ao vivo',write:'Agora é sua vez',wrap:'Fechamento'};
var ICON={mission:'🎯',words:'🔤',read:'📖',talk:'💬',grammar:'🧩',sounds:'👂',practice:'✏️',qa:'❓',local:'🗣️',culture:'🌎',boss:'🏆',write:'✍️',wrap:'⭐'};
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
var prevDraw=window.RL_ONDRAW;
window.RL_ONDRAW=function(p,i,pages){if(prevDraw)prevDraw(p,i,pages);draw(p,i,pages)};
/* ---------- quadro de gramática ---------- */
var previous=window.RL_REGISTER;
window.RL_REGISTER=function(R,A){
 if(previous)previous(R,A);
 var orig=R.q1;if(!orig)return;
 var H=A.esc;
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
 R.q1=function(p,b){if(p.kind==='gchart')return gchart(p,b);return orig(p,b)};
};
})();
