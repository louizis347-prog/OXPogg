// Teste de ponta a ponta das aulas A1 reformuladas (agora dentro do mural). Uso: node tools/mural/test_a1.js http://localhost:8765 11 20 [largura]
const {chromium}=require('playwright');
const base=process.argv[2]||'http://localhost:8765',from=+process.argv[3]||1,to=+process.argv[4]||from,width=+process.argv[5]||1600,LV=process.argv[6]||'A1';
(async()=>{
  const b=await chromium.launch();let bad=0;
  for(let n=from;n<=to;n++){
    const p=await b.newPage({viewport:{width,height:width<900?800:990}});const errs=[],issues=[];
    p.on('pageerror',e=>errs.push('pageerror '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/404|Failed to load resource/.test(m.text()))errs.push('console '+m.text().slice(0,100))});
    await p.addInitScript(()=>{window.__spoken=[];Object.defineProperty(window,'speechSynthesis',{value:{speak:u=>{window.__spoken.push(u.text);setTimeout(()=>u.onend&&u.onend(),0)},cancel(){}},configurable:true});Object.defineProperty(window,'SpeechSynthesisUtterance',{value:function(t){this.text=t},configurable:true,writable:true});const st=window.setTimeout;window.setTimeout=(f,d,...a)=>st(f,(d||0)/25,...a)});
    const vis=async s=>p.evaluate(s=>{const e=document.querySelector(s);return !!(e&&e.offsetParent)},s);
    const next=async()=>{await p.click('#next');await p.waitForTimeout(width<900?150:650)};
    try{
      await p.goto(base+'/professor/mural/index.html?l='+LV+'&n='+n);await p.waitForSelector('.grid .card',{state:'attached',timeout:6000});await p.waitForTimeout(400);
      // 1 palavras
      await next();
      const cards=await p.$$('.card[data-p="1"] .pg1 .w');if(cards.length<4)issues.push('palavras: '+cards.length);
      const noEx=await p.evaluate(()=>[...document.querySelectorAll('.card[data-p="1"] .pg1 .w')].filter(w=>!w.querySelector('.ex em')).length);if(noEx&&(LV!=='A1'||n>10))issues.push(noEx+' palavra(s) sem exemplo');
      await p.click('.card[data-p="1"] .w .spk');if(!(await p.evaluate(()=>window.__spoken.length)))issues.push('áudio da palavra');
      // 2 diálogo + 3 rodadas
      await next();
      if((await p.$$('.card[data-p="2"] .bub')).length<6)issues.push('diálogo curto');
      await p.click('.card[data-p="2"] .more');
      for(let r=0;r<3;r++){
        const o=await p.$('#a1l .opt');if(!o){issues.push('rodada '+(r+1)+' sem opções');break}
        await o.click();const t=await p.textContent('#a1fb');if(!t||t.length<15)issues.push('rodada '+(r+1)+' sem feedback');
        await p.click('#a1nx [data-a1="nextround"]');
      }
      if(!(await p.$('#a1l .prac')))issues.push('sem repetir/responder');
      else{await p.fill('#a1l .prac textarea','Hello');await p.click('#a1l [data-a1="submit"]');if(await p.evaluate(()=>document.getElementById('a1done').hidden))issues.push('conversa não concluída')}
      // 3 gramática
      await next();
      for(let i=0;i<4;i++){
        if(i===0){const o=await p.$('#a1g .opt');if(!o){issues.push('desafio 1');break}await o.click();await p.click('#a1gnx [data-a1="nextg"]')}
        else{await p.fill('#a1gt','test');await p.click('#a1g [data-a1="gcheck"]');const f=await p.textContent('#a1gfb');if(!f||f.length<20)issues.push('desafio '+(i+1)+' sem feedback');if(i<3)await p.click('#a1gnx [data-a1="nextg"]')}
      }
      // 4 leitura
      await next();
      const words=await p.evaluate(()=>document.querySelector('#rdText').textContent.replace(/\s+/g,' ').trim().split(' ').length);
      // palavras da história (sem traduções vazias)
      if((LV!=='A1'||n>10)&&(words<({A1:88,A2:118,B1:146,B2:176,C1:206,C2:226}[LV])||words>({A1:135,A2:185,B1:238,B2:268,C1:308,C2:338}[LV])))issues.push('leitura com '+words+' palavras');
      if((await p.$$('#rdQs .qb')).length!==3)issues.push('leitura sem 3 perguntas');
      await p.click('#rdBtn');await p.waitForFunction(()=>{const e=document.querySelector('#rdQs');return e&&e.offsetParent},null,{timeout:20000}).catch(()=>{});
      if(!(await vis('#rdQs')))issues.push('texto não escondeu após 2 áudios');
      const q1=await p.$('#rdQs .qo');await q1.click();
      // 5 missão
      await next();
      if(!(await vis('#a1m .msn')))issues.push('missão invisível');
      if(await vis('#a1m .model'))issues.push('modelo visível antes da 2ª tentativa');
      await p.fill('#a1m [data-prac="a1-m1"] textarea','one');await p.click('#a1m [data-prac="a1-m1"] [data-a1="submit"]');
      if(await vis('#a1m .model'))issues.push('modelo visível após 1ª tentativa');
      await p.fill('#a1m [data-prac="a1-m2"] textarea','two');await p.click('#a1m [data-prac="a1-m2"] [data-a1="submit"]');
      if(!(await vis('#a1m .model')))issues.push('modelo não apareceu após 2ª tentativa');
      await p.fill('#a1m [data-prac="a1-m3"] textarea','three');await p.click('#a1m [data-prac="a1-m3"] [data-a1="submit"]');
      if(!(await vis('#a1m [data-a1="save"]')))issues.push('sem download das respostas');
      if(width<900){const ov=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);if(ov>2)issues.push('rolagem horizontal '+ov+'px')}
    }catch(e){issues.push('exceção '+e.message.split('\n')[0])}
    if(errs.length)issues.push(...errs);
    if(issues.length){bad++;console.log('Aula',n,'→',issues.join(' | '))}
    await p.close();
  }
  console.log('Aulas',from+'–'+to,'testadas em',width+'px:',bad?bad+' com problemas':'tudo certo');
  await b.close();process.exit(bad?1:0);
})();
