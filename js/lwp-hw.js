/* Homework das aulas do mural: monta as tarefas a partir da própria aula (diálogo, palavras, gramática, história, missão).
   Função pura: roda no navegador (homework.html) e no Node (tools/mural/audit_homework.js). */
(function (root) {
  var HW = {};
  function norm(s) { return String(s || '').toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  HW.norm = norm;
  /* embaralha de forma estável (mesma aula = mesma ordem), para o certo não cair sempre no mesmo lugar */
  function order(n, k) { return ((n * 7 + k * 3) % 2) === 0; }

  HW.build = function (L, A) {
    var n = L.n, dlg = L.dialogue || [], H = { n: n, level: L.level, title: L.title, goal: L.goal, grammar: L.grammar };

    /* 1 · ouça e repita: as seis primeiras falas do diálogo */
    H.shadow = dlg.slice(0, 6).map(function (d, i) { return { i: i, en: d[0], pt: d[1] }; });

    /* 2 · traduza de memória: 2 falas do diálogo + 2 frases de exemplo das palavras (sempre do português para o inglês) */
    var rec = [], used = {};
    [1, 3, 5].forEach(function (i) { if (dlg[i] && rec.length < 2 && dlg[i][0].split(' ').length >= 3) { rec.push({ src: 'd' + i, cue: dlg[i][1], target: dlg[i][0] }); used[dlg[i][0]] = 1; } });
    (L.words || []).forEach(function (w, i) { if (rec.length < 4 && w.ex && w.ex[0] && !used[w.ex[0]]) { rec.push({ src: 'w' + i, cue: w.ex[1], target: w.ex[0] }); used[w.ex[0]] = 1; } });
    [0, 2, 4, 6, 7].forEach(function (i) { if (rec.length < 4 && dlg[i] && !used[dlg[i][0]]) { rec.push({ src: 'd' + i, cue: dlg[i][1], target: dlg[i][0] }); used[dlg[i][0]] = 1; } });
    H.recall = rec;

    /* 3 · molde da gramática */
    var g = A && A.grammar;
    H.pattern = g ? { quote: g[0], rule: g[5], task: g[8], sample: g[9], rulePt: L.grammar } : { quote: '', rule: L.grammar, task: L.goal, sample: '', rulePt: L.grammar };

    /* 4 · palavras da aula: até 6, cada uma com a frase de exemplo */
    H.words = (L.words || []).slice(0, 6).map(function (w) { return { en: w.en, pt: w.pt, ipa: w.ipa, ex: w.ex ? w.ex[0] : '' }; });

    /* 5 · releitura: a história da aula e as 3 perguntas de compreensão (certo/errado, corrigidas na hora) */
    if (A && A.story) {
      H.read = { story: A.story, qs: (A.questions || []).map(function (q, i) {
        var right = order(n, i);
        return { q: q[0], a: right ? q[1] : q[2], b: right ? q[2] : q[1], ok: right ? 'a' : 'b', why: q[3] };
      }) };
    } else H.read = null;

    /* 6 · escreva: a missão da aula (1ª tentativa sem modelo) */
    var m = A && A.mission;
    /* palavras em destaque: vocabulário da aula que aparece no modelo da missão e na história (nessa ordem de preferência) */
    var has = function (txt, w) { return (' ' + norm(txt) + ' ').indexOf(' ' + norm(w) + ' ') > -1 || (' ' + norm(txt) + ' ').indexOf(' ' + norm(w.split(' ')[0])) > -1 && w.split(' ').length === 1; };
    var cand = (L.words || []).map(function (w) { return w.en; }).filter(function (w) { return /^[a-z][a-z' -]*$/i.test(w) && w.split(' ').length <= 3; });
    var inModel = cand.filter(function (w) { return m && has(m[2], w); }), inStory = cand.filter(function (w) { return inModel.indexOf(w) < 0 && A && has(A.story, w); });
    var kw = inModel.concat(inStory).concat(cand.filter(function (w) { return inModel.indexOf(w) < 0 && inStory.indexOf(w) < 0; })).slice(0, 5);
    H.write = m ? { task: m[0], hint: m[1], model: m[2], kw: kw } : { task: L.goal, hint: '', model: '', kw: kw };

    /* 7 · fale: a tarefa da aula ao vivo (ou a meta da aula) */
    H.speak = { text: (m && m[6]) || L.goal || '' };
    return H;
  };

  HW.count = function (t, H) {
    t = t || {}; var done = 0, total = 6;
    if (t.shadow && t.shadow.done) done++;
    if (t.recall && t.recall.graded) done++;
    if (t.pattern && (t.pattern.text || '').trim().length >= 15) done++;
    if (t.words && Object.keys(t.words.a || {}).filter(function (k) { return (t.words.a[k] || '').trim().length > 3; }).length >= 3) done++;
    if (t.write && (t.write.text || '').trim().length >= 20) done++;
    if (t.speak && t.speak.done) done++;
    if (H ? !!H.read : !!t.read) { total = 7; if (t.read && t.read.done) done++; }
    return { done: done, total: total };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = HW; else root.LWPHW = HW;
})(typeof window !== 'undefined' ? window : this);
