// Trilha guiada da aula (5 passos), tela de conclusão e bloqueio Premium (só ativo quando há link de assinatura em ../config.js).
(function(){
const STEPS=[['lexicon','Vocabulário'],['grammar','Gramática'],['reading','Leitura'],['dialogue','Diálogo'],['practice','Prática']];
const cfg=()=>window.POGGLOT_CONFIG||{};
function billingOn(){const c=cfg();return Boolean(c.checkoutUrl||c.checkoutUrlYear);}
function freeLessons(){const n=Number(cfg().freeLessons);return Number.isFinite(n)&&cfg().freeLessons!==''&&cfg().freeLessons!=null?n:10;}
function premium(){
  try{const c=JSON.parse(localStorage.getItem('pogglot:plan')||'null');
    return Boolean(c&&c.p&&(!c.until||new Date(c.until)>new Date()));}catch{return false;}
}
function locked(){return screen==='licao'&&billingOn()&&unit>=freeLessons()&&!premium();}
function esc(t){return String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
function lockHtml(){
  const c=cfg(),n=freeLessons();
  const links=(c.checkoutUrl?'<a class="primary lesson-lock-btn" href="'+esc(c.checkoutUrl)+'" target="_blank" rel="noopener">Assinar mensal'+(c.priceMonth?' · '+esc(c.priceMonth):'')+'</a>':'')+
    (c.checkoutUrlYear?'<a class="lesson-lock-btn" href="'+esc(c.checkoutUrlYear)+'" target="_blank" rel="noopener">Assinar anual'+(c.priceYear?' · '+esc(c.priceYear):'')+'</a>':'');
  return '<section class="lesson-lock" role="region" aria-label="Lição Premium"><h2>Esta lição faz parte do Premium</h2>'+
    '<p>As primeiras '+n+' lições de cada nível são grátis. Assine para liberar todas as lições, de A1 a C2, com áudio, prática e revisão.</p>'+
    '<div class="lesson-lock-actions">'+links+'<button type="button" data-lock-free>Voltar às lições grátis</button></div>'+
    '<p class="meta">Já assinou? Use o mesmo e-mail da compra e entre na sua conta no <a href="../app.html">app Pogglot</a>.</p></section>';
}
function opened(){return new Set([...document.querySelectorAll('#lesson [data-lesson-panel]')].filter(p=>p.open).map(p=>p.dataset.lessonPanel));}
function guideHtml(seen){
  const steps=STEPS.filter(([k])=>document.querySelector('#lesson [data-lesson-panel="'+k+'"]'));
  const doneN=steps.filter(([k])=>seen.has(k)).length;
  const next=steps.find(([k])=>!seen.has(k));
  return '<nav class="lesson-guide" aria-label="Trilha da aula"><div class="lesson-guide-head"><strong>Aula de hoje em '+steps.length+' passos</strong><span>'+doneN+' de '+steps.length+'</span></div>'+
    '<ol>'+steps.map(([k,l],i)=>'<li class="'+(seen.has(k)?'is-done':'')+(next&&next[0]===k?' is-next':'')+'"><button type="button" data-guide-open="'+k+'"><span class="lesson-guide-n">'+(seen.has(k)?'✓':i+1)+'</span>'+l+'</button></li>').join('')+'</ol>'+
    (next?'<button type="button" class="primary lesson-guide-next" data-guide-open="'+next[0]+'">'+(doneN?'Próximo passo: ':'Começar: ')+next[1]+' →</button>':'<p class="lesson-guide-ok">Todos os passos vistos. Marque a lição como estudada ao final da página.</p>')+'</nav>';
}
function missionDone(){try{return JSON.parse(localStorage.getItem('lpd-missions')||'[]');}catch{return [];}}
function missionHtml(){
  if(lang!=='eng'||level>3||typeof missionLinks==='undefined')return '';
  const n=missionLinks[level]?.[unit];
  const m=n&&missionMeta[n];
  if(!m)return '';
  const done=missionDone(),ok=done.includes(n);
  return '<aside class="lesson-mission'+(ok?' is-done':'')+'" aria-label="Missão relacionada"><span class="lesson-mission-badge" aria-hidden="true">'+esc(m.b[0])+'</span>'+
    '<div><small>Missão para praticar · '+done.length+' concluída'+(done.length===1?'':'s')+'</small><h3>'+esc(m.t)+'</h3><p>'+esc(m.g)+'</p><p class="meta">Conquista: '+esc(m.b[1])+'</p></div>'+
    '<div class="lesson-mission-actions"><a class="primary lesson-mission-go" href="../professor/missao.html?n='+n+'" target="_blank" rel="noopener">'+(ok?'Refazer a missão':'Começar a missão')+' →</a>'+
    '<label><input type="checkbox" data-mission-done="'+n+'"'+(ok?' checked':'')+'> Já concluí esta missão</label></div></aside>';
}
const seenByLesson={};
function lessonId(){return lang+'|'+level+'|'+unit;}
function refreshGuide(){
  const host=document.querySelector('#lesson .lesson-panels');
  if(!host)return;
  const id=lessonId();
  const seen=seenByLesson[id]||(seenByLesson[id]=new Set());
  opened().forEach(k=>seen.add(k));
  let g=document.querySelector('#lesson .lesson-guide');
  const html=guideHtml(seen);
  if(g){g.outerHTML=html;}else{host.insertAdjacentHTML('beforebegin',html);}
  if(!document.querySelector('#lesson .lesson-mission')){const mh=missionHtml();if(mh)host.insertAdjacentHTML('afterend',mh);}
}
function inject(){
  const box=document.getElementById('lesson');
  if(!box||screen!=='licao')return;
  if(locked()){box.innerHTML=lockHtml();return;}
  refreshGuide();
}
const original=window.drawLesson;
if(typeof original==='function'){
  window.drawLesson=function(){const r=original.apply(this,arguments);try{inject();}catch(e){console.warn(e);}return r;};
  try{inject();}catch(e){}
}
const region=document.getElementById('licao');
if(region&&!region.dataset.guideBound){
  region.dataset.guideBound='1';
  region.addEventListener('toggle',()=>{if(!locked())refreshGuide();},true);
  region.addEventListener('change',event=>{
    const c=event.target.closest?.('[data-mission-done]');
    if(!c)return;
    const n=Number(c.dataset.missionDone);
    let list=missionDone().filter(x=>x!==n);
    if(c.checked)list.push(n);
    try{localStorage.setItem('lpd-missions',JSON.stringify(list));}catch{}
    document.querySelector('#lesson .lesson-mission')?.remove();refreshGuide();
  });
  region.addEventListener('click',event=>{
    const b=event.target.closest('button');
    if(!b)return;
    if(b.dataset.guideOpen){openLessonSection(b.dataset.guideOpen);return;}
    if(b.hasAttribute('data-lock-free')){setUnit(0);drawLesson();return;}
    if(b.id==='complete'){
      setTimeout(()=>{
        const cur=document.getElementById('complete');const on=cur?.getAttribute('aria-pressed')==='true';
        let c=document.querySelector('#lesson .lesson-cele');
        if(c)c.remove();
        if(!on)return;
        document.querySelector('#lesson .lesson-end-actions')?.insertAdjacentHTML('beforebegin','<div class="lesson-cele" role="status"><span aria-hidden="true">🎉</span><div><strong>Lição concluída!</strong><p>Bom trabalho. Volte amanhã para manter a sequência: uma lição por dia vale mais que cinco de uma vez.</p></div><button type="button" class="primary" data-cele-next>Ir para a próxima lição →</button></div>');
      },0);
      return;
    }
    if(b.hasAttribute('data-cele-next')){document.getElementById('nextLesson')?.click();}
  });
}
})();
