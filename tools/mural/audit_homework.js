#!/usr/bin/env node
/* Confere se o homework de cada uma das 2.100 aulas faz sentido com a aula:
   monta as tarefas com js/lwp-hw.js e checa se cada peça vem do diálogo/palavras/história/missão da própria aula.
   uso: node tools/mural/audit_homework.js [NÍVEL] */
const fs = require('fs'), vm = require('vm'), path = require('path');
const HW = require('../../js/lwp-hw.js');
const root = path.join(__dirname, '../../professor/mural');
const only = process.argv[2];
const norm = HW.norm, wc = s => (s || '').split(/\s+/).filter(Boolean).length;
const hasPt = s => /[ãõçáíóúâêô]|é(?!s?\b)/i.test((s || '').replace(/caf[eé]s?|r[eé]sum[eé]s?/gi, ''));
let problems = {}, total = 0, lessons = 0;
const add = (k, lv, n, msg) => { (problems[k] = problems[k] || []).push(`${lv} ${n}: ${msg}`); total++; };
for (const lv of ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']) {
  if (only && only !== lv) continue;
  const base = JSON.parse(fs.readFileSync(`${root}/data/${lv}.json`, 'utf8'));
  const ctx = { window: {} }; vm.createContext(ctx);
  fs.readdirSync(root).filter(f => f.startsWith(lv.toLowerCase() + '-data') && f.endsWith('.js')).sort((a, b) => (+(a.match(/-(\d)\.js$/) || [0, 1])[1]) - (+(b.match(/-(\d)\.js$/) || [0, 1])[1])).forEach(f => vm.runInContext(fs.readFileSync(`${root}/${f}`, 'utf8'), ctx));
  const data = ctx.window['poggie' + lv] || [];
  base.forEach((L, idx) => {
    lessons++; const n = L.n, A = data[idx] || null, H = HW.build(L, A);
    const dl = (L.dialogue || []).map(d => d[0]), exs = (L.words || []).filter(w => w.ex).map(w => w.ex[0]);
    if (!A) add('sem-dados-reformulados', lv, n, 'aula sem dados reformulados');
    if (H.shadow.length < 6) add('dialogo-curto', lv, n, H.shadow.length + ' falas');
    H.shadow.forEach(l => { if (!l.en || !l.pt) add('fala-vazia', lv, n, 'd' + l.i); });
    if (H.recall.length < 3) add('recall-poucos', lv, n, H.recall.length + ' itens');
    const seen = {};
    H.recall.forEach(r => {
      if (dl.indexOf(r.target) < 0 && exs.indexOf(r.target) < 0) add('recall-fora-da-aula', lv, n, r.target);
      if (!r.cue || r.cue === r.target) add('recall-cue', lv, n, r.src);
      if (seen[r.target]) add('recall-duplicado', lv, n, r.target); seen[r.target] = 1;
      if (wc(r.target) < 3) add('recall-curto', lv, n, r.target);
    });
    if (A) {
      const g = A.grammar || [];
      if (!g[0] || !dl.some(x => norm(x).indexOf(norm(g[0])) > -1)) add('molde-fora-do-dialogo', lv, n, g[0]);
      if (!H.pattern.task || !H.pattern.sample || !H.pattern.rule) add('molde-incompleto', lv, n, '');
      if (hasPt(H.pattern.sample)) add('molde-exemplo-com-portugues', lv, n, H.pattern.sample);
    }
    if (H.words.length < 3) add('palavras-poucas', lv, n, H.words.length + ' palavras');
    H.words.forEach(w => { if (!w.en || !w.pt) add('palavra-vazia', lv, n, w.en); });
    if (A) {
      if (!H.read) add('sem-leitura', lv, n, '');
      else {
        if (wc(H.read.story) < 60) add('historia-curta', lv, n, wc(H.read.story) + ' palavras');
        if (H.read.qs.length !== 3) add('perguntas', lv, n, H.read.qs.length);
        H.read.qs.forEach((q, i) => {
          if (!q.a || !q.b || norm(q.a) === norm(q.b)) add('pergunta-opcoes', lv, n, 'q' + i);
          if (!q.why) add('pergunta-sem-explicacao', lv, n, 'q' + i);
        });
      }
      if (!H.write.task || !H.write.model) add('escrita-incompleta', lv, n, '');
      if (H.write.kw.length < 2) add('escrita-poucas-palavras', lv, n, H.write.kw.length + ' palavras-chave');
      if (!H.speak.text || H.speak.text === L.goal) add('fala-sem-tarefa-propria', lv, n, '');
      const modelN = ' ' + norm(H.write.model) + ' ', storyN = ' ' + norm(A.story) + ' ', lw = (L.words || []).map(w => norm(w.en));
      H.write.kw.forEach(k => { if (lw.indexOf(norm(k)) < 0) add('kw-fora-do-vocabulario', lv, n, k); });
      if (H.write.kw.length && !H.write.kw.some(k => modelN.indexOf(' ' + norm(k).split(' ')[0]) > -1 || storyN.indexOf(' ' + norm(k).split(' ')[0]) > -1)) add('kw-sem-relacao-com-a-aula', lv, n, H.write.kw.join(', '));
    }
  });
}
console.log(`${lessons} aulas conferidas, ${total} problemas`);
Object.keys(problems).sort().forEach(k => { console.log(`\n# ${k}: ${problems[k].length}`); problems[k].slice(0, 6).forEach(x => console.log('  ' + x)); });
process.exit(total ? 1 : 0);
