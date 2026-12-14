/* Tela "Perguntas e respostas" do curso unificado: uma pergunta por tela, com as respostas possíveis em cartões. */
(function(){
'use strict';
var previous=window.RL_REGISTER;
window.RL_REGISTER=function(R,A){
 if(previous)previous(R,A);
 var orig=R.q1;if(!orig)return;
 var H=A.esc;
 function local(p,b){
  try{orig(Object.assign({},p,{kind:'qa'}),b)}catch(e){}
  b.className='pb q1-body lq lloc';
  var faces={};[p.who&&p.who[0],p.who&&p.who[1]].forEach(function(n){if(n){try{faces[n]=A.face(n)||''}catch(e){faces[n]=''}}});
  b.innerHTML='<div class="lq-wrap ll-wrap">'+
   '<div class="ll-head"><span class="lq-eye">🗣️ Falando como um local · situação '+p.position+' de '+p.total+'</span><h3>'+H(p.title)+'</h3><p class="lq-pt">'+H(p.scene)+'</p></div>'+
   '<div class="ll-chat">'+p.lines.map(function(l,i){var w=(p.who||[])[i%2]||'';return '<div class="ll-row '+(i%2?'r':'')+'"><div class="ll-av">'+(faces[w]||'')+'</div><button type="button" class="ll-b" data-say="'+H(l[0])+'"><b>'+H(l[0])+'</b><small>'+H(l[1])+'</small></button></div>'}).join('')+'</div>'+
   '<div class="ll-ex"><span class="lq-eye">Expressões desta situação</span><div class="ll-exg">'+p.expr.map(function(x){return '<button type="button" class="ll-e" data-say="'+H(x[0])+'"><b>'+H(x[0])+'</b><span>'+H(x[1])+'</span><small>'+H(x[2]||'')+'</small></button>'}).join('')+'</div></div>'+
   '<div class="lq-foot"><span class="lq-hint">Toque nas falas e expressões para ouvir. Depois repita imitando o ritmo.</span><button type="button" class="lq-done">✓ Repeti em voz alta</button></div></div>';
  var done=b.querySelector('.lq-done');
  [].forEach.call(b.querySelectorAll('[data-say]'),function(x){x.addEventListener('click',function(){try{A.say(x.dataset.say)}catch(e){}})});
  done.addEventListener('click',function(e){done.disabled=true;done.textContent='✅ Muito bem!';try{A.gain(10,true,e)}catch(x){}});
  try{A.mark()}catch(e){}
 }
 R.q1=function(p,b){
  if(p.kind==='local')return local(p,b);
  if(p.kind!=='qa')return orig(p,b);
  try{orig(p,b)}catch(e){}
  b.className='pb q1-body lq';
  var face='';try{face=A.face(p.npc||'Evan')||''}catch(e){}
  var tags={};
  b.innerHTML='<div class="lq-wrap">'+
   '<div class="lq-ask"><div class="lq-face">'+face+'</div><div class="lq-bubble"><span class="lq-eye">Pergunta '+p.position+' de '+p.total+' · '+H(p.npc||'')+' pergunta</span>'+
   '<h3>'+H(p.q)+'</h3><p class="lq-pt">'+H(p.pt)+'</p><button type="button" class="lq-say" data-say="'+H(p.q)+'">🔊 Ouvir a pergunta</button></div></div>'+
   '<div class="lq-ans"><span class="lq-eye">Respostas possíveis · toque para ouvir e escolha a sua</span><div class="lq-grid">'+
   p.answers.map(function(a,i){return '<button type="button" class="lq-a" data-i="'+i+'" data-say="'+H(a.t)+'"><span class="lq-tag">'+H(a.tag||'')+'</span><b>'+H(a.t)+'</b><small>'+H(a.pt||'')+'</small></button>'}).join('')+
   '</div></div>'+
   '<div class="lq-foot"><span class="lq-hint" aria-live="polite">Escolha uma resposta e diga em voz alta.</span><button type="button" class="lq-done" disabled>✓ Respondi em voz alta</button></div></div>';
  var done=b.querySelector('.lq-done'),hint=b.querySelector('.lq-hint');
  [].forEach.call(b.querySelectorAll('[data-say]'),function(x){x.addEventListener('click',function(){try{A.say(x.dataset.say)}catch(e){}})});
  [].forEach.call(b.querySelectorAll('.lq-a'),function(x){x.addEventListener('click',function(){
   [].forEach.call(b.querySelectorAll('.lq-a'),function(y){y.classList.remove('on')});x.classList.add('on');done.disabled=false;hint.textContent='Boa escolha! Agora diga em voz alta.'})});
  done.addEventListener('click',function(e){done.disabled=true;done.textContent='✅ Muito bem!';try{A.gain(10,true,e)}catch(x){}});
  try{A.mark()}catch(e){}
 };
};
})();
