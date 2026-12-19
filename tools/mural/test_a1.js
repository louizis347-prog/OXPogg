// Teste de ponta a ponta das aulas A1 reformuladas. Uso: node tools/mural/test_a1.js http://localhost:8765 11 20 [largura]
const {chromium}=require('playwright');
const base=process.argv[2]||'http://localhost:8765',from=+process.argv[3]||1,to=+process.argv[4]||from,width=+process.argv[5]||1100;
(async()=>{
  const b=await chromium.launch();let bad=0;
  for(let n=from;n<=to;n++){
    const p=await b.newPage({viewport:{width,height:800}});const errs=[];
    p.on('pageerror',e=>errs.push('pageerror '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/404|Failed to load resource/.test(m.text()))errs.push('console '+m.text().slice(0,100))});
    await p.addInitScript(()=>{window.__spoken=[];Object.defineProperty(window,'speechSynthesis',{value:{speak:u=>window.__spoken.push(u.text),cancel(){}},configurable:true});Object.defineProperty(window,'SpeechSynthesisUtterance',{value:function(t){this.text=t},configurable:true,writable:true})});
    const issues=[];
    try{
      await p.goto(base+'/professor/mural/index.html?l=A1&n='+n);await p.waitForSelector('#lesson',{timeout:5000});
      const q=async s=>p.$$(s);
      // 5 etapas
      if((await q('#lesson nav button')).length!==5)issues.push('etapas!=5');
      const words=(await q('#lesson section:nth-of-type(1) article')).length;if(words<6)issues.push('poucas palavras '+words);
      const noEx=await p.evaluate(()=>[...document.querySelectorAll('#lesson section:nth-of-type(1) article')].filter(a=>!a.querySelector('details')).length);
      if(noEx&&n>10)issues.push(noEx+' palavra(s) sem frase de exemplo');
      // áudio
      await p.click('#lesson section:nth-of-type(1) [data-voice]');if(!(await p.evaluate(()=>window.__spoken.length)))issues.push('áudio não tocou');
      // diálogo -> três rodadas
      await p.click('[data-forward]');await p.click('[data-round="0"]');
      for(let r=0;r<3;r++){
        const step=(await q('[data-step]'))[r];const btns=await step.$$('[data-answer]');
        if(btns.length<2){issues.push('rodada '+(r+1)+' sem alternativas');break}
        await btns[0].click();const t=await step.$eval('[role=status]',e=>e.textContent);if(t.length<15)issues.push('rodada '+(r+1)+' sem feedback');
        const nx=await step.$('[data-round]');if(nx)await nx.click();
      }
      await p.fill('[data-step]:nth-of-type(4) textarea','Hello').catch(()=>{});
      await p.evaluate(()=>{});
      const sub=await p.$('[data-step]:nth-of-type(4) [data-submit]');if(sub){await sub.click()}
      const fw=await p.$('[data-step]:nth-of-type(4) [data-forward]');if(fw)await fw.click();else issues.push('sem avanço após repetir');
      // gramática: 4 desafios
      const gq=await p.$$('#lesson section:nth-of-type(3) article');if(gq.length<4)issues.push('gramática com '+gq.length+' desafios');
      // leitura
      const words_story=await p.evaluate(()=>document.querySelector('.story').textContent.trim().split(/\s+/).length);
      if(n>10&&(words_story<90||words_story>130))issues.push('leitura com '+words_story+' palavras');
      const rq=await p.$$('#lesson section:nth-of-type(4) [data-answer]');if(rq.length<6)issues.push('leitura sem 3 perguntas');
      // missão
      await p.evaluate(()=>document.querySelectorAll('#lesson section')[4].hidden=false);
      const model=await p.evaluate(()=>{const s=document.querySelectorAll('#lesson section')[4];return [...s.querySelectorAll('aside')].map(a=>({t:a.textContent.slice(0,20),vis:!!a.offsetParent}))});
      // modelo só aparece depois da segunda tentativa
      const modelVisible=await p.evaluate(()=>{const s=document.querySelectorAll('#lesson section')[4];const a=[...s.querySelectorAll('aside')].find(x=>/^Modelo/.test(x.textContent));return a&&!!a.offsetParent});
      if(modelVisible)issues.push('modelo visível antes da segunda tentativa');
      // overflow horizontal
      const ov=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);if(ov>2)issues.push('rolagem horizontal '+ov+'px');
    }catch(e){issues.push('exceção '+e.message.split('\n')[0])}
    if(errs.length)issues.push(...errs);
    if(issues.length){bad++;console.log('Aula',n,'→',issues.join(' | '))}
    await p.close();
  }
  console.log('Aulas',from+'–'+to,'testadas em',width+'px:',bad?bad+' com problemas':'tudo certo');
  await b.close();process.exit(bad?1:0);
})();
