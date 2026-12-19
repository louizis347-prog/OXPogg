// Extrai as 6 x 350 aulas do PoggloDict (já com as correções aplicadas) e grava professor/mural/data/{A1..C2}.json
// Uso: (servidor estático na raiz do repositório) node tools/mural/extract.js http://localhost:8765
const {chromium}=require('playwright');
const fs=require('fs');
const base=process.argv[2]||'http://localhost:8765';
const LEVELS=['A1','A2','B1','B2','C1','C2'];
(async()=>{
  const b=await chromium.launch();const p=await b.newPage();
  await p.goto(base+'/poglodict/index.html');await p.waitForTimeout(3000);
  const raw=await p.evaluate(()=>{
    const out={};
    for(let L=0;L<6;L++){level=L;lang='eng';const s=englishStore();out[L]=s.plans.map((pl,i)=>({plan:pl,content:s.content[i]||null}));}
    return out;
  });
  await b.close();
  const ipa=JSON.parse(fs.readFileSync('poglodict/cards-data.json','utf8')).ipa||{};
  const norm=w=>w.toLowerCase().replace(/[….?!,]+$/g,'').replace(/…/g,'').trim();
  fs.mkdirSync('professor/mural/data',{recursive:true});
  LEVELS.forEach((lv,L)=>{
    const lessons=raw[L].map(({plan,content},i)=>{
      const c=content||[];const reading=c[0]||[],dialogue=c[1]||[],pron=c[2]||null,gfill=c[3]||null,gex=c[4]||[],ex=c[5]||[];
      const sentences=reading.concat(dialogue);
      const words=(plan.words||[]).map(([en,pt])=>{
        const key=norm(en);let ex_=null;
        if(key.length>1){ex_=sentences.find(s=>s[0].toLowerCase().includes(key))||null;}
        return {en,pt,ipa:ipa[key]||ipa[en.toLowerCase()]||'',ex:ex_};
      });
      return {n:i+1,level:lv,title:plan.title,grammar:plan.grammar,goal:plan.goal,words,
        reading,dialogue,
        pron:pron?{sound:pron[0],tip:pron[1],words:pron[2]||[]}:null,
        fill:gfill?{q:gfill[0],a:gfill[1],b:gfill[2],pt:gfill[3],why:gfill[4]}:null,
        examples:gex,exercises:ex};
    });
    fs.writeFileSync(`professor/mural/data/${lv}.json`,JSON.stringify(lessons));
    console.log(lv,lessons.length,'aulas',(fs.statSync(`professor/mural/data/${lv}.json`).size/1024|0)+' KB',
      'sem diálogo:',lessons.filter(l=>!l.dialogue.length).length,'sem ipa nas 4 primeiras:',lessons.filter(l=>l.words.slice(0,4).some(w=>!w.ipa)).length);
  });
})();
