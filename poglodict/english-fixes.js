// Correções da auditoria A1–B2 (gerado por tools/a1/fixes.py; fontes em fontes/correcoes/up_*.json). Carregar DEPOIS dos arquivos english-*.js.
(function(){
const S={A1:()=>({plans:englishA1Plans,content:englishA1Content,extras:englishA1ExtraWordExamples}),A2:()=>({plans:englishA2Plans,content:englishA2Content,extras:englishA2ExtraWordExamples}),
B1:()=>({plans:englishB1Plans,content:englishB1Content,extras:englishB1ExtraWordExamples}),B2:()=>({plans:englishB2Plans,content:englishB2Content,extras:englishB2ExtraWordExamples})};
const F={};
for(const [key,p] of Object.entries(F)){const [lv,n]=key.split("-");const s=S[lv]();const i=Number(n)-1;const plan=s.plans[i],row=s.content[i];if(!plan||!row)continue;
 if(p.words)plan.words=p.words;if(p.grammar)plan.grammar=p.grammar;if(p.goal)plan.goal=p.goal;
 if(p.reading)row[0]=p.reading.map(x=>[x[0],x[1]]);if(p.dialogue)row[1]=p.dialogue.map(x=>[x[0],x[1]]);
 if(p.pron_tip&&row[2])row[2][1]=p.pron_tip;if(p.gram)row[3]=p.gram;if(p.examples)row[4]=p.examples;if(p.quiz)row[5]=p.quiz;
 if(p.extras)s.extras[i]=Object.assign(s.extras[i]||{},p.extras);}
})();
