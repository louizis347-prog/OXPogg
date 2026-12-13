// Painel "Perguntas e respostas": perguntas sobre o vocabulário da lição, com várias respostas possíveis de estilos diferentes.
const qaLevels={};
function loadQALevel(l){
  if(qaLevels[l]!==undefined)return;
  qaLevels[l]=null;
  fetch('qa/qa-'+l+'.json').then(r=>r.ok?r.json():null).then(d=>{
    if(!d)return;
    qaLevels[l]=d;
    if(lang==='eng'&&level===l&&screen==='licao'&&d[unit+1]&&!document.querySelector('[data-lesson-panel="qa"]')&&typeof drawLesson==='function')drawLesson();
  }).catch(()=>{});
}
function lessonQAData(){
  if(lang!=='eng')return null;
  if(typeof lessonQA!=='undefined'&&lessonQA[level+'-'+unit])return lessonQA[level+'-'+unit];
  loadQALevel(level);
  return qaLevels[level]?.[unit+1]||null;
}
function qaStore(){try{return JSON.parse(localStorage.getItem('lpd-qa')||'{}')||{};}catch{return {};}}
function qaSave(k,v){const s=qaStore();if(v)s[k]=v;else delete s[k];try{localStorage.setItem('lpd-qa',JSON.stringify(s));}catch{}}
function qaKey(i){return level+'-'+unit+'-'+i;}
function renderLessonQA(data){
  const store=qaStore(),n=data.items.length;
  const items=data.items.map((it,i)=>{
    const mine=store[qaKey(i)]||'';
    return '<article class="qa-card" data-qa="'+i+'"'+(i?' hidden':'')+'>'+
      '<p class="qa-count">Pergunta '+(i+1)+' de '+n+'</p>'+
      '<h3 class="qa-q" lang="en">'+clean(it.q)+'</h3>'+
      '<p class="qa-qpt">'+clean(it.pt)+'</p>'+
      '<p class="qa-focus">'+it.focus.map(f=>'<span>'+clean(f)+'</span>').join('')+'</p>'+
      '<div class="qa-row">'+lessonPlayButton(it.q.replace(/\s*\(.*\)$/,''),{label:'Ouvir a pergunta',compact:true})+'</div>'+
      '<label class="qa-mine"><span>Antes de ver as respostas, escreva a sua em inglês</span><textarea rows="2" maxlength="300" data-qa-mine="'+i+'" placeholder="Sua resposta…">'+clean(mine)+'</textarea></label>'+
      '<button type="button" class="primary qa-show" data-qa-show="'+i+'">Ver respostas possíveis</button>'+
      '<div class="qa-answers" hidden><p class="qa-hint">Há várias respostas corretas. Compare com a sua e escolha as que você usaria.</p><ul>'+
      it.a.map((a,j)=>'<li><span class="qa-tag">'+clean(a.tag)+'</span><p class="qa-a" lang="en">'+clean(a.t)+'</p><p class="qa-apt">'+clean(a.pt)+'</p>'+
        '<div class="qa-actions">'+lessonPlayButton(a.t,{label:'Ouvir',compact:true})+'<button type="button" data-qa-use="'+i+'-'+j+'">Usar como minha resposta</button></div></li>').join('')+
      '</ul></div></article>';
  }).join('');
  return '<div class="qa-deck" data-qa-deck><p class="qa-intro"><strong>'+clean(data.title)+'</strong> · '+n+' perguntas. Responda primeiro, depois compare com as respostas possíveis.</p>'+items+
    '<div class="qa-nav"><button type="button" data-qa-step="-1">‹ Anterior</button><span data-qa-pos>1 / '+n+'</span><button type="button" data-qa-step="1">Próxima ›</button></div></div>';
}
function qaGo(deck,i){
  const cards=[...deck.querySelectorAll('.qa-card')];
  i=Math.max(0,Math.min(cards.length-1,i));
  cards.forEach((c,k)=>c.hidden=k!==i);
  deck.dataset.current=i;
  deck.querySelector('[data-qa-pos]').textContent=(i+1)+' / '+cards.length;
}
function bindLessonQA(){
  const region=document.getElementById('licao');
  if(!region||region.dataset.qaBound)return;
  region.dataset.qaBound='1';
  region.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b)return;
    const deck=b.closest('[data-qa-deck]');
    if(!deck)return;
    if(b.dataset.qaShow!==undefined){
      const card=b.closest('.qa-card');card.querySelector('.qa-answers').hidden=false;b.hidden=true;return;
    }
    if(b.dataset.qaStep!==undefined){qaGo(deck,Number(deck.dataset.current||0)+Number(b.dataset.qaStep));return;}
    if(b.dataset.qaUse!==undefined){
      const [qi,aj]=b.dataset.qaUse.split('-').map(Number);
      const data=lessonQAData();if(!data)return;
      const text=data.items[qi].a[aj].t;
      const ta=deck.querySelector('[data-qa-mine="'+qi+'"]');ta.value=text;qaSave(qaKey(qi),text);
      b.textContent='Salva ✓';
    }
  });
  region.addEventListener('input',e=>{
    const ta=e.target.closest?.('[data-qa-mine]');
    if(ta)qaSave(qaKey(Number(ta.dataset.qaMine)),ta.value.trim());
  });
}
document.addEventListener('DOMContentLoaded',bindLessonQA);
if(document.readyState!=='loading')bindLessonQA();
