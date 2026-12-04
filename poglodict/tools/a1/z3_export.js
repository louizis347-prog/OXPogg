// exporta o estado em runtime (com english-fixes.js) para z3
const fs=require('fs');const R='/home/user/OXPogg/poglodict/';
let src='';for(const f of ['english-a1-plan.js','english-a1-content.js','english-a1-extra.js','english-a2.js','english-a2-extra.js','english-b1.js','english-b2.js','english-fixes.js'])src+=fs.readFileSync(R+f,'utf8').replace(/^const /gm,'var ')+'\n';
eval(src);
const out={};
for(const [lv,P,C,X,S,a,b] of [['A1',englishA1Plans,englishA1Content,englishA1ExtraWordExamples,englishA1MiniStories,181,260],['A2',englishA2Plans,englishA2Content,englishA2ExtraWordExamples,englishA2MiniStories,1,80]]){
  out[lv]=[];
  for(let n=1;n<=350;n++){const p=P[n-1],c=C[n-1];out[lv].push({n,title:p.title,grammar:p.grammar,goal:p.goal,words:p.words,reading:c[0],dialogue:c[1],pron:c[2],gram:c[3],examples:c[4],quiz:c[5],extras:X[n-1]||null,story:S[n-1]?true:false});}
}
fs.writeFileSync(process.argv[2],JSON.stringify(out));
