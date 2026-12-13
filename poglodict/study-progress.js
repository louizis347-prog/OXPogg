// Painel "Meu progresso": meta do dia, sequência, lembrete diário (.ics e aviso ao abrir) e certificado de conclusão por nível.
(function(){
const PANEL_ID='myProgress';
const LEVEL_NAMES=['A1','A2','B1','B2','C1','C2'];
const LEVEL_TITLES=['Iniciante','Básico','Intermediário','Intermediário superior','Avançado','Domínio'];
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function reminder(){const r=read('reminder',null);return r&&typeof r==='object'?r:{time:'19:00',banner:true};}
function dayActive(day){return Object.values(done).includes(day)||((typeof studyMinutes!=='undefined'&&studyMinutes[day])||0)>=60;}
function lastDays(n){const base=Date.parse(dateKey());return Array.from({length:n},(_,i)=>new Date(base-i*86400000).toISOString().slice(0,10));}
function stats(){
  const today=dateKey(),goal=typeof dailyGoal==='function'?dailyGoal():10;
  const minutes=Math.floor(((typeof studyMinutes!=='undefined'&&studyMinutes[today])||0)/60);
  const days=lastDays(366);let streak=0;
  for(let i=dayActive(today)?0:1;i<days.length&&dayActive(days[i]);i++)streak++;
  const week=lastDays(7);
  const todayLessons=Object.values(done).filter(d=>d===today).length;
  const weekLessons=Object.values(done).filter(d=>week.includes(d)).length;
  return {today,goal,minutes,streak,todayLessons,weekLessons,studiedToday:dayActive(today)||todayLessons>0};
}
function levelProgress(l){
  const total=lessonCount('eng',l);let count=0,last='';
  for(let i=0;i<total;i++){const v=done['eng-'+l+(i?'-'+i:'')];if(v){count++;if(String(v)>last)last=String(v);}}
  return {total,count,last,complete:count>=total&&total>0};
}
function ring(value,max){
  const r=34,c=2*Math.PI*r,p=Math.min(1,max?value/max:0);
  return '<svg class="mp-ring" viewBox="0 0 84 84" role="img" aria-label="'+value+' de '+max+' minutos hoje"><circle cx="42" cy="42" r="'+r+'" fill="none" stroke="#e1ead7" stroke-width="9"/><circle cx="42" cy="42" r="'+r+'" fill="none" stroke="'+(p>=1?'#e0a31a':'#244a3b')+'" stroke-width="9" stroke-linecap="round" stroke-dasharray="'+(c*p).toFixed(1)+' '+c.toFixed(1)+'" transform="rotate(-90 42 42)"/><text x="42" y="47" text-anchor="middle" font-size="17" font-weight="800" fill="#202820">'+(p>=1?'✓':value)+'</text></svg>';
}
function render(){
  const host=document.getElementById('estudo');
  if(!host||screen!=='estudo')return;
  let box=document.getElementById(PANEL_ID);
  if(!box){
    box=document.createElement('section');box.id=PANEL_ID;box.className='my-progress';box.setAttribute('aria-labelledby','mpTitle');
    const catalog=document.getElementById('arcCatalog');
    (catalog||host).insertAdjacentElement(catalog?'beforebegin':'beforeend',box);
  }
  const openIdx=[...box.querySelectorAll('.mp-block')].map(d=>d.open);
  const s=stats(),rem=reminder();
  const showCert=lang==='eng';
  const certs=showCert?LEVEL_NAMES.map((n,l)=>{const p=levelProgress(l);return {n,l,...p};}):[];
  const banner=rem.banner&&!s.studiedToday&&(new Date().getHours()*60+new Date().getMinutes()>=Number((rem.time||'19:00').slice(0,2))*60+Number((rem.time||'19:00').slice(3,5)))
    ?'<p class="mp-banner" role="status">📚 Você ainda não estudou hoje. Dez minutos já mantêm a sequência. <a href="'+(typeof lessonHash==='function'?lessonHash(unit):'#licao')+'">Continuar a lição '+(unit+1)+'</a></p>':'';
  box.innerHTML=banner+'<h2 id="mpTitle">Meu progresso</h2>'+
    '<div class="mp-grid"><div class="mp-card mp-today">'+ring(s.minutes,s.goal)+'<div><strong>Meta de hoje</strong><span>'+s.minutes+' de '+s.goal+' min</span><small>'+(s.minutes>=s.goal?'Meta batida! 🎉':'Faltam '+(s.goal-s.minutes)+' min')+'</small></div></div>'+
    '<div class="mp-card"><span class="mp-big">🔥 '+s.streak+'</span><div><strong>Sequência</strong><small>'+(s.streak===1?'1 dia seguido':s.streak+' dias seguidos')+'</small></div></div>'+
    '<div class="mp-card"><span class="mp-big">'+s.todayLessons+'</span><div><strong>Lições hoje</strong><small>'+s.weekLessons+' nos últimos 7 dias</small></div></div></div>'+
    '<details class="mp-block"><summary>⏰ Lembrete de estudo</summary><div class="mp-body">'+
    '<label>Horário <input type="time" id="mpTime" value="'+esc(rem.time||'19:00')+'"></label>'+
    '<button type="button" id="mpIcs" class="primary">Adicionar lembrete diário ao calendário (.ics)</button>'+
    '<label class="mp-check"><input type="checkbox" id="mpBanner"'+(rem.banner?' checked':'')+'> Mostrar um aviso aqui se eu ainda não tiver estudado depois desse horário</label>'+
    '<p class="meta">O arquivo .ics funciona no Google Agenda, Apple Calendário e Outlook e toca no horário escolhido, mesmo com o app fechado. O aviso do app só aparece quando você abre o PoggloDict.</p></div></details>'+
    (showCert?'<details class="mp-block"><summary>🎓 Certificados de conclusão</summary><div class="mp-body"><label>Nome no certificado <input id="mpName" maxlength="60" autocomplete="name" value="'+esc(read('learner-name',''))+'" placeholder="Seu nome completo"></label>'+
    '<ul class="mp-certs">'+certs.map(c=>'<li><span class="mp-level">'+c.n+'</span><div><strong>'+LEVEL_TITLES[c.l]+'</strong><progress max="'+c.total+'" value="'+c.count+'" aria-label="Progresso do nível '+c.n+'"></progress><small>'+c.count+' de '+c.total+' lições</small></div>'+
      (c.complete?'<button type="button" class="primary" data-cert="'+c.l+'">Gerar certificado</button>':'<button type="button" disabled>Conclua o nível</button>')+'</li>').join('')+'</ul>'+
    '<p class="meta">O certificado comprova a conclusão das lições do PoggloDict. Não é uma certificação oficial de proficiência.</p></div></details>':'');
  box.querySelectorAll('.mp-block').forEach((d,i)=>{d.open=Boolean(openIdx[i]);});
}
function download(name,blob){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);}
function makeIcs(time){
  const [h,m]=(time||'19:00').split(':');
  const d=new Date(),pad=n=>String(n).padStart(2,'0');
  const date=d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate());
  const uid='pogglot-estudo-'+Date.now()+'@pogglot';
  const stamp=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Pogglot//PoggloDict//PT','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:'+uid,'DTSTAMP:'+stamp,
    'DTSTART:'+date+'T'+h+m+'00','DURATION:PT15M','RRULE:FREQ=DAILY','SUMMARY:Estudar inglês no PoggloDict','DESCRIPTION:Uma lição por dia vale mais que cinco de uma vez.',
    'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Hora de estudar inglês','TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
}
function certCode(name,l,date){let h=2166136261;const s=name+'|'+l+'|'+date;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return 'PD-'+LEVEL_NAMES[l]+'-'+(h>>>0).toString(36).toUpperCase().padStart(7,'0');}
function fmtDate(iso){try{return new Date(iso+'T12:00:00').toLocaleDateString('pt-BR',{day:'numeric',month:'long',year:'numeric'});}catch{return iso;}}
function certSvg(name,l,date){
  const lvl=LEVEL_NAMES[l],total=lessonCount('eng',l),code=certCode(name,l,date);
  const nameSize=name.length>34?34:name.length>24?42:52;
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 850" width="1200" height="850" font-family="Georgia,\'Times New Roman\',serif">'+
    '<rect width="1200" height="850" fill="#fffdf6"/><rect x="28" y="28" width="1144" height="794" fill="none" stroke="#244a3b" stroke-width="10"/><rect x="52" y="52" width="1096" height="746" fill="none" stroke="#e0a31a" stroke-width="3"/>'+
    '<text x="600" y="150" text-anchor="middle" font-size="26" letter-spacing="8" fill="#244a3b" font-family="system-ui,sans-serif" font-weight="700">POGGLOT · POGGLODICT</text>'+
    '<text x="600" y="250" text-anchor="middle" font-size="68" font-weight="700" fill="#1c1b4a">Certificado de Conclusão</text>'+
    '<path d="M360 282 H840" stroke="#e0a31a" stroke-width="4"/>'+
    '<text x="600" y="360" text-anchor="middle" font-size="26" fill="#4e5a50" font-style="italic">Certificamos que</text>'+
    '<text x="600" y="450" text-anchor="middle" font-size="'+nameSize+'" font-weight="700" fill="#202820">'+esc(name)+'</text>'+
    '<path d="M250 475 H950" stroke="#244a3b" stroke-width="2"/>'+
    '<text x="600" y="545" text-anchor="middle" font-size="27" fill="#202820">concluiu as '+total+' lições do nível <tspan font-weight="700">'+lvl+' · '+LEVEL_TITLES[l]+'</tspan></text>'+
    '<text x="600" y="590" text-anchor="middle" font-size="27" fill="#202820">do curso de Inglês Americano, em '+esc(fmtDate(date))+'.</text>'+
    '<g transform="translate(600 690)"><circle r="52" fill="#244a3b"/><circle r="44" fill="none" stroke="#e0a31a" stroke-width="3"/><text y="14" text-anchor="middle" font-size="40" font-weight="700" fill="#fffdf6" font-family="system-ui,sans-serif">'+lvl+'</text></g>'+
    '<text x="110" y="760" font-size="17" fill="#66808a" font-family="system-ui,sans-serif">Código '+code+'</text>'+
    '<text x="1090" y="760" text-anchor="end" font-size="17" fill="#66808a" font-family="system-ui,sans-serif">Certificado de conclusão do curso. Não é certificação oficial de proficiência.</text></svg>';
}
function openCert(l){
  const name=(document.getElementById('mpName')?.value||read('learner-name','')).trim();
  if(name.length<2){const i=document.getElementById('mpName');if(i){i.focus();i.setCustomValidity?.('Escreva seu nome');i.reportValidity?.();}return;}
  write('learner-name',name);
  const p=levelProgress(l);if(!p.complete)return;
  const svg=certSvg(name,l,p.last||dateKey());
  let dlg=document.getElementById('certDialog');
  if(dlg)dlg.remove();
  dlg=document.createElement('div');dlg.id='certDialog';dlg.className='cert-dialog';dlg.setAttribute('role','dialog');dlg.setAttribute('aria-modal','true');dlg.setAttribute('aria-label','Certificado');
  dlg.innerHTML='<div class="cert-box"><div class="cert-view">'+svg+'</div><div class="cert-actions"><button type="button" class="primary" data-cert-png>Baixar imagem (PNG)</button><button type="button" data-cert-print>Imprimir ou salvar em PDF</button><button type="button" data-cert-close>Fechar</button></div></div>';
  document.body.appendChild(dlg);dlg.querySelector('[data-cert-close]').focus();
  dlg.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(e.target===dlg||b?.hasAttribute('data-cert-close')){dlg.remove();return;}
    if(b?.hasAttribute('data-cert-png')){
      const img=new Image();const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
      img.onload=()=>{const c=document.createElement('canvas');c.width=2400;c.height=1700;const x=c.getContext('2d');x.drawImage(img,0,0,2400,1700);URL.revokeObjectURL(url);c.toBlob(bl=>bl&&download('certificado-'+LEVEL_NAMES[l]+'.png',bl),'image/png');};
      img.src=url;
    }
    if(b?.hasAttribute('data-cert-print')){
      const w=window.open('','_blank');
      if(w){w.document.write('<!doctype html><title>Certificado '+LEVEL_NAMES[l]+'</title><style>@page{size:A4 landscape;margin:0}body{margin:0}svg{width:100vw;height:auto;display:block}</style>'+svg);w.document.close();w.focus();setTimeout(()=>w.print(),300);}
    }
  });
  dlg.addEventListener('keydown',e=>{if(e.key==='Escape')dlg.remove();});
}
function bind(){
  const region=document.getElementById('estudo');
  if(!region||region.dataset.mpBound)return;
  region.dataset.mpBound='1';
  region.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b)return;
    if(b.id==='mpIcs'){const t=document.getElementById('mpTime').value||'19:00';const r=reminder();write('reminder',{...r,time:t});download('lembrete-poglodict.ics',new Blob([makeIcs(t)],{type:'text/calendar'}));}
    if(b.dataset.cert!==undefined)openCert(Number(b.dataset.cert));
  });
  region.addEventListener('change',e=>{
    if(e.target.id==='mpTime')write('reminder',{...reminder(),time:e.target.value||'19:00'});
    if(e.target.id==='mpBanner'){write('reminder',{...reminder(),banner:e.target.checked});render();}
    if(e.target.id==='mpName')write('learner-name',e.target.value.trim());
  });
}
const original=window.drawCatalog;
if(typeof original==='function'){
  window.drawCatalog=function(){const r=original.apply(this,arguments);try{bind();render();}catch(err){console.warn(err);}return r;};
  try{bind();render();}catch(err){}
}
window.addEventListener('hashchange',()=>setTimeout(()=>{try{render();}catch(e){}},50));
})();
