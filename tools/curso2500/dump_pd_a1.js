// Extrai do PoggloDict as lições A1 (1..N) para JSON: plano, conteúdo, padrão gramatical, mini-história.
const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.resolve(__dirname,'../../poglodict'),N=+process.argv[2]||10,out=process.argv[3]||'/tmp/pd_a1.json';
const ctx={console};vm.createContext(ctx);
for(const f of ['english-a1-plan.js','english-a1-content.js']){vm.runInContext(fs.readFileSync(path.join(root,f),'utf8').replace(/^const (\w+)=/gm,'var $1='),ctx,{filename:f})}
const res=[];
for(let i=0;i<N;i++)res.push({n:i+1,plan:ctx.englishA1Plans[i],content:ctx.englishA1Content[i],pattern:ctx.englishA1GrammarPatterns[i]||null,story:ctx.englishA1MiniStories[i]||null,extras:(ctx.englishA1ExtraWordExamples||{})});
fs.writeFileSync(out,JSON.stringify(res));console.log('ok',res.length);
