/* Tela "Perguntas e respostas" do curso unificado: uma pergunta por tela, com as respostas possíveis em cartões. */
(function(){
'use strict';
var previous=window.RL_REGISTER;
window.RL_REGISTER=function(R,A){
 if(previous)previous(R,A);
 var orig=R.q1;if(!orig)return;
 var H=A.esc;
 R.q1=function(p,b){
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
