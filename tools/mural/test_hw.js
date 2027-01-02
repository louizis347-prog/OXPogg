#!/usr/bin/env node
/* Teste de ponta a ponta: progresso no mural -> homework -> catálogo, para uma aula de cada nível.
   uso: NODE_PATH=$(npm root -g) node tools/mural/test_hw.js http://localhost:8765 */
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://localhost:8765';
const LV = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const CASES = [['A1', 3], ['A2', 120], ['B1', 250], ['B2', 7], ['C1', 199], ['C2', 350]];
(async () => {
  const br = await chromium.launch(); let bad = 0;
  const fail = (m) => { bad++; console.log('  x', m); };
  for (const [lv, n] of CASES) {
    const ctx = await br.newContext({ viewport: { width: 1280, height: 900 } });
    await ctx.addInitScript(() => {
      window.speechSynthesis = { cancel() {}, speak(u) { setTimeout(() => u.onend && u.onend(), 0); }, getVoices() { return []; } };
      window.SpeechSynthesisUtterance = function (t) { this.text = t; };
    });
    const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
    console.log(`${lv} ${n}`);
    /* 1 mural: avançar até concluir a aula */
    await pg.goto(`${base}/professor/mural/index.html?l=${lv}&n=${n}`); await pg.waitForSelector('#next');
    for (let i = 0; i < 6; i++) { await pg.click('#next'); await pg.waitForTimeout(120); }
    const prog = await pg.evaluate(k => JSON.parse(localStorage.getItem('lwp-prog') || '{}')[k], `${lv}-${n}`);
    if (!prog || prog.s !== 6) fail('progresso do mural não chegou a 6: ' + JSON.stringify(prog));
    const href = await pg.getAttribute('#hwl', 'href'); if (!href.includes(`l=${lv}&n=${n}`)) fail('link do homework errado: ' + href);
    if (!(await pg.$eval('#hwl', e => e.classList.contains('pulse')))) fail('link do homework não ficou em destaque ao concluir');
    /* 2 homework */
    await pg.goto(`${base}/homework.html?l=${lv}&n=${n}`); await pg.waitForSelector('.task');
    const tasks = await pg.$$eval('.task', a => a.map(x => x.id));
    for (const k of ['t-shadow', 't-recall', 't-pattern', 't-words', 't-read', 't-write', 't-speak', 't-review']) if (!tasks.includes(k)) fail('falta a tarefa ' + k);
    const lesson = await pg.evaluate(async (a) => { const r = await fetch(`professor/mural/data/${a[0]}.json`); const j = await r.json(); return j[a[1] - 1]; }, [lv, n]);
    const h1 = await pg.textContent('.head h1'); if (h1.trim() !== lesson.title) fail('título diferente da aula: ' + h1);
    /* traduza de memória: a pista e o alvo têm de vir da própria aula */
    const recall = await pg.$$('[data-rc]');
    const cues = await pg.$$eval('#t-recall .q', a => a.map(x => x.textContent.replace(/^\d+\.\s*/, '')));
    const all = lesson.dialogue.map(d => [d[1], d[0]]).concat(lesson.words.filter(w => w.ex).map(w => [w.ex[1], w.ex[0]]));
    for (let i = 0; i < recall.length; i++) {
      const hit = all.find(p => p[0] === cues[i]); if (!hit) { fail('pista do recall não vem da aula: ' + cues[i]); continue; }
      await recall[i].fill(hit[1]); await pg.click(`[data-ck="${i}"]`);
    }
    if (!(await pg.textContent('#rsum')).includes('acertou ' + recall.length + ' de ' + recall.length)) fail('recall não acertou tudo: ' + await pg.textContent('#rsum'));
    await pg.fill('#pat', 'I like this. It is very good. We can do it.');
    const wds = await pg.$$('[data-wd]');
    for (let i = 0; i < Math.min(3, wds.length); i++) { const w = await wds[i].getAttribute('placeholder'); const word = w.match(/“(.*)”/)[1]; await wds[i].fill('I use ' + word + ' every day.'); }
    const rq = await pg.$$('[data-rq]'); for (let i = 0; i < rq.length; i += 2) await rq[i].click();
    if (!(await pg.textContent('#rqs')).includes('de 3')) fail('leitura não fechou as 3 perguntas');
    await pg.fill('#wtx', 'This is my short text for the lesson mission today.');
    await pg.check('#shd'); await pg.check('#spk');
    const pt = await pg.textContent('#pt'); if (!/7 de 7/.test(pt)) fail('homework não chegou a 7 de 7: ' + pt);
    /* persistência */
    await pg.reload(); await pg.waitForSelector('.task');
    const pt2 = await pg.textContent('#pt'); if (!/7 de 7/.test(pt2)) fail('estado não persistiu: ' + pt2);
    const key = 10000 + LV.indexOf(lv) * 1000 + n;
    const hwState = await pg.evaluate(k => { const h = JSON.parse(localStorage.getItem('lwp-hw-' + k)); return h && [h.c, h.tt]; }, key);
    if (!hwState || hwState[0] !== 7 || hwState[1] !== 7) fail('contagem salva errada: ' + JSON.stringify(hwState));
    /* catálogo: marca da aula e barra do nível */
    await pg.goto(`${base}/learning-with-poggie.html`); await pg.waitForSelector('#lv button');
    await pg.click(`#lv button[data-l="${lv}"]`); await pg.waitForSelector('.tile');
    await pg.selectOption('#un', String(Math.ceil(n / 10))); await pg.waitForTimeout(200);
    const tile = await pg.$$eval('.tile', (a, num) => a.filter(t => t.querySelector('.num').textContent.includes(num)).map(t => t.innerText), String(n).padStart(3, '0'));
    if (!tile.length || !/Aula \+ homework/.test(tile[0])) fail('catálogo não marcou aula+homework: ' + JSON.stringify(tile));
    const cnt = await pg.textContent('#cnt'); if (!/1 de 350 aulas concluídas/.test(cnt)) fail('barra do nível: ' + cnt);
    if (errs.length) fail('erros de página: ' + errs.join(' | '));
    await ctx.close();
  }
  await br.close(); console.log(bad ? `\n${bad} problema(s)` : '\ntudo certo'); process.exit(bad ? 1 : 0);
})();
