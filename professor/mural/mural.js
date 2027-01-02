/* Mural de aula · Learning with Poggie
   Lê data/{A1..C2}.json (gerado por tools/mural/extract.js) e monta o mural da aula.
   Imagens: img/{NÍVEL}-{NNN}/{espaco}.webp (ex.: img/A1-001/vocab-1.webp). Sem arquivo = espaço em branco com o nome. */
(function () {
  'use strict';
  var LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  var STEPS = [['Palavras', '#1FA971'], ['Diálogo', '#2F6FE0'], ['Gramática', '#F07F3C'], ['Leitura', '#7A5AE0'], ['Sua vez', '#E0527A']];
  var LABELS = ['Começar o mural', 'Próximo: diálogo', 'Próximo: gramática', 'Próximo: leitura', 'Próximo: sua vez', 'Concluir a aula', 'Próxima aula'];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var esc = function (t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var cache = {}, A1d = null, a1p = null, L = null, step = 0, rd = null, wall = $('#wall'), veil = $('#veil');

  /* ---------- utilidades ---------- */
  function seed(str) { var h = 1779033703 ^ str.length; for (var i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } return function () { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; }
  function shuffle(a, key) { var r = seed(L.id + key), x = a.slice(); for (var i = x.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = x[i]; x[i] = x[j]; x[j] = t; } return x; }
  function say(t) { try { if (!window.speechSynthesis) return; speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; u.rate = .9; speechSynthesis.speak(u); } catch (e) {} }
  function slot(name, cls, style) { return '<div class="slot ' + (cls || '') + '" style="' + (style || '') + '"><span>' + name + '</span><img src="img/' + L.id + '/' + name + '.webp" alt="" onerror="this.remove()"></div>'; }
  function spk(t) { return '<button class="spk" data-say="' + esc(t) + '" aria-label="Ouvir"><svg width="20" height="20"><use href="#spk"/></svg></button>'; }
  function more() { return '<button class="more" data-act="more">Ver mais ▸</button>'; }
  function ttl(n, color, text) { return '<div class="ttl"><span class="num" style="background:' + color + '">' + n + '</span><h2>' + text + '</h2>' + more() + '</div>'; }
  function opts(list, group, extra) { return list.map(function (o) { return '<button class="' + (extra || 'opt') + '" data-act="pick" data-g="' + group + '" data-ok="' + (o.ok ? 1 : 0) + '">' + esc(o.t) + '</button>'; }).join(''); }

  /* ---------- painéis ---------- */
  function p1() {
    var ws = L.words, main = ws.slice(0, 4), extra = ws.slice(4, 9);
    var card = function (w, i) {
      var fs = w.en.length > 18 ? 15 : w.en.length > 12 ? 18 : 21;
      return '<div class="w">' + spk(w.en) + slot('vocab-' + (i + 1)) +
        '<div class="t"><b style="font-size:' + fs + 'px">' + esc(w.en) + '</b>' + (w.ipa ? '<span class="ipa">' + esc(w.ipa) + '</span>' : '') + '<i class="chip" style="font-style:normal">' + esc(w.pt) + '</i></div>' +
        '<div class="ex">' + (w.ex ? '<em>' + esc(w.ex[0]) + '</em><button class="spk2" data-say="' + esc(w.ex[0]) + '" aria-label="Ouvir a frase"><svg width="16" height="16"><use href="#spk"/></svg></button><button class="trb" data-act="trx" aria-label="Ver tradução">PT</button><small hidden>' + esc(w.ex[1]) + '</small>' : '') + '</div></div>';
    };
    var tile = function (w, i) { return '<button class="tile" data-say="' + esc(w.en) + '">' + slot('vocab-' + (i + 5)) + '<b>' + esc(w.en) + '</b><i>' + (w.ipa ? esc(w.ipa) + ' · ' : '') + esc(w.pt) + '</i></button>'; };
    return ttl(1, '#1FA971', 'Palavras do dia') +
      '<div class="pg pg1 vg">' + main.map(card).join('') + '</div>' +
      '<div class="pg pg2 tiles" hidden>' + extra.map(tile).join('') + '</div>';
  }
  function p2() {
    var d = L.dialogue, ex = L.exercises.filter(function (e) { return e.t === 'l'; })[0];
    var bubs = d.map(function (l, i) { var a = i % 2 === 0; return '<div class="bub ' + (a ? 'a' : 'b') + '"><button class="pl" data-say="' + esc(l[0]) + '" aria-label="Ouvir"><svg width="20" height="20"><use href="#play"/></svg></button><span class="av"><b>' + (a ? 'A' : 'B') + '</b></span><div><p>' + esc(l[0]) + '</p><small>' + esc(l[1]) + '</small></div></div>'; }).join('');
    var quiz = '';
    if (ex) {
      var os = shuffle(ex.o.map(function (t, i) { return { t: t, ok: i === 0 }; }), 'q2');
      quiz = '<div class="quiz"><span style="font:600 14px Inter,sans-serif;white-space:nowrap">Ouça e escolha:</span><button class="playbtn" data-say="' + esc(ex.say) + '" aria-label="Ouvir"><svg width="22" height="22" style="color:#fff"><use href="#play"/></svg></button><div class="qopts">' + opts(os, 'q2') + '</div></div>';
    }
    var sc = d.slice(4, 8).map(function (l, i) { return '<button class="tile" data-say="' + esc(l[0]) + '">' + slot('cena-' + (i + 1)) + '<b>' + esc(l[0]) + '</b><i>' + esc(l[1]) + '</i></button>'; }).join('');
    return ttl(2, '#2F6FE0', 'Diálogo') +
      '<div class="pg pg1"><div style="display:flex;gap:14px;height:250px">' + slot('cena', 'scene') + '<div class="bubs">' + bubs + '</div></div>' + quiz + '</div>' +
      '<div class="pg pg2 scenes" hidden>' + sc + '</div>';
  }
  function p3() {
    var f = L.fill, ex = L.examples || [], pr = L.pron, fh = '';
    if (f) {
      var os = shuffle([{ t: f.a, ok: true }, { t: f.b, ok: false }], 'fill');
      fh = '<div class="fill"><div class="q">' + esc(f.q).replace('___', '<span style="border-bottom:3px solid #F07F3C;padding:0 14px">&nbsp;</span>') + '</div>' + opts(os, 'fill') + '<div class="why" id="why" data-pt="' + esc(f.pt) + '" data-why="' + esc(f.why) + '" hidden></div></div>';
    }
    var exh = ex.slice(0, 2).map(function (e) { return '<div class="ex2"><button class="playbtn" data-say="' + esc(e[0]) + '" aria-label="Ouvir"><svg width="22" height="22" style="color:#fff"><use href="#play"/></svg></button><div><p>' + esc(e[0]) + '</p><small>' + esc(e[1]) + '</small></div></div>'; }).join('');
    var ph = pr ? '<div class="pron"><b>Pronúncia · ' + esc(pr.sound) + '</b>' + esc(pr.tip) + '<div class="ws">' + (pr.words || []).map(function (w) { return '<button class="opt" data-say="' + esc(w) + '">▶ ' + esc(w) + '</button>'; }).join('') + '</div></div>' : '';
    return ttl(3, '#F07F3C', 'Gramática') +
      '<div class="pg pg1"><div style="display:flex;gap:12px;align-items:flex-start">' + slot('gramatica', '', 'width:104px;height:104px') + '<div style="flex:1;min-width:0"><div class="gname' + (L.grammar.length > 70 ? ' long' : '') + '">' + esc(L.grammar) + '</div><div class="goal" style="font-size:' + (L.goal.length > 90 ? 12 : 13) + 'px">' + esc(L.goal) + '</div></div></div>' + fh + (ex[0] ? '<div style="margin-top:10px">' + exh.split('</div></div><div class="ex2">')[0] + (exh.indexOf('</div></div><div class="ex2">') > -1 ? '</div></div>' : '') + '</div>' : '') + '</div>' +
      '<div class="pg pg2" hidden>' + exh + ph + '</div>';
  }
  function p4() {
    var r = L.reading, len = r.map(function (s) { return s[0]; }).join(' ').length, fs = len > 800 ? 17 : len > 560 ? 19 : 22;
    var half = Math.ceil(r.length / 2);
    var para = function (a) { return '<p>' + a.map(function (s) { return esc(s[0]) + '<small class="pt">' + esc(s[1]) + '</small>'; }).join(' ') + '</p>'; };
    var qs = L.exercises.map(function (e, k) {
      var n = k + 1;
      if (e.t === 'c') return '<div class="qb"><div class="qt">' + n + '. ' + (e.skill ? '<span class="sk">' + e.skill + '</span> ' : '') + esc(e.q) + ' <small>' + esc(e.pt) + '</small></div>' + opts(shuffle(e.o.map(function (t, i) { return { t: t, ok: i === 0 }; }), 'c' + k), 'c' + k, 'qo') + '<div class="why" data-for="c' + k + '" hidden style="font:500 15px Inter,sans-serif;color:#5C6A8A">' + esc(e.why || '') + '</div></div>';
      if (e.t === 'l') return '<div class="qb"><div class="qt">' + n + '. Ouça e escolha o que ouviu <button class="playbtn" style="vertical-align:middle;margin-left:6px" data-say="' + esc(e.say) + '" aria-label="Ouvir"><svg width="22" height="22" style="color:#fff"><use href="#play"/></svg></button></div>' + opts(shuffle(e.o.map(function (t, i) { return { t: t, ok: i === 0 }; }), 'c' + k), 'c' + k, 'qo') + '</div>';
      if (e.t === 'b') return '<div class="qb" data-b="' + k + '"><div class="qt">' + n + '. Monte a frase: <small>' + esc(e.pt) + '</small></div><div class="bk" id="bk' + k + '"></div><div>' + shuffle(e.w.map(function (t, i) { return { t: t, i: i }; }), 'b' + k).map(function (o) { return '<button class="bw" data-act="bw" data-k="' + k + '" data-i="' + o.i + '">' + esc(o.t) + '</button>'; }).join(' ') + ' <button class="go" data-act="bcheck" data-k="' + k + '" style="margin-left:8px">Verificar</button></div></div>';
      return '';
    }).join('');
    return '<div class="rd"><div class="rd-full">' +
      '<div class="rttl"><span class="num" style="background:#7A5AE0">4</span><h2>Leia o texto</h2></div>' +
      '<div class="rh">' + esc(L.title) + '</div><div class="rm">Leia com calma. Depois ouça duas vezes: o texto some e você responde de memória.</div>' +
      '<div class="rcols"><div class="rleft"><div id="rdText" class="rtext" style="font-size:' + fs + 'px">' + (L.paras && L.paras.length > 1 ? L.paras.map(para).join('') : para(r.slice(0, half)) + para(r.slice(half))) + '</div>' +
      '<div id="rdQs" hidden><div class="ban"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#4A2FA8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><span>Texto escondido. Responda de memória!</span></div>' + qs + '<div class="qres" id="rdRes" hidden><span id="rdScore"></span><button data-act="reveal" id="rdReveal">Mostrar o texto</button></div></div></div>' +
      '<div class="rright"><div class="gal">' + [1, 2, 3, 4].map(function (i) { return slot('leitura-' + i); }).join('') + '</div>' +
      '<div class="abox"><button class="abtn" id="rdBtn" data-act="rdplay"><svg width="24" height="24"><use href="#spk"/></svg><span id="rdBtnT">Ouvir o texto (2×)</span></button><div class="adots"><i id="ad1"></i><i id="ad2"></i></div><div class="astat" id="rdStat"></div>' + (A1d ? '' : '<div style="text-align:center;margin-top:8px"><button class="tgl" data-act="pt" id="ptBtn">Mostrar tradução</button></div>') + '</div>' + (A1d && L.supp ? '<div class="supp"><b>Vocabulário de apoio</b><br>' + esc(L.supp) + '</div>' : '') + '</div></div></div>' +
      '<div class="rd-mini"><div class="rttl"><span class="num" style="background:#7A5AE0">4</span><h2>Leia o texto</h2></div><div class="mh">' + esc(L.title) + '</div><div style="display:flex;gap:24px;justify-content:center;margin-top:24px">' + slot('leitura-1', '', 'width:380px;height:384px;border-radius:24px') + slot('leitura-2', '', 'width:380px;height:384px;border-radius:24px') + '</div><div style="text-align:center"><span class="ms" id="rdMini"></span></div></div></div>';
  }
  function candidates() {
    var all = L.dialogue.concat(L.reading).filter(function (s) { return s[0].length >= 10; });
    all.sort(function (a, b) { return a[0].length - b[0].length; });
    var out = [], seen = {};
    all.forEach(function (s) { if (out.length < 3 && !seen[s[0]]) { seen[s[0]] = 1; out.push(s); } });
    return out;
  }
  var cand = [], ci = 0, mode = 'F', rec = false, raf = null;
  function p5() {
    cand = candidates(); ci = 0; mode = 'F';
    return '<div class="ttl"><span class="num" style="background:#E0527A">5</span><h2>Sua vez</h2></div>' +
      '<div class="tabs" role="tablist"><button class="tab" role="tab" data-act="tab" data-m="F" aria-selected="true">Falar</button><button class="tab" role="tab" data-act="tab" data-m="E" aria-selected="false">Escrever</button><button class="tab" role="tab" data-act="tab" data-m="L" aria-selected="false">Ouvir</button></div>' +
      '<div class="tabbody"><div class="prompt" id="prompt"></div>' +
      '<div id="paneF" style="display:flex;align-items:center;gap:12px;margin-top:8px"><div style="text-align:center"><button class="mic" id="mic" data-act="mic" aria-label="Gravar"><svg width="32" height="32" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg></button><div id="micl" style="font:500 12px Inter,sans-serif;margin-top:4px;color:#5C6A8A">Clique para falar</div></div><div class="wv" id="wv"></div>' + slot('sua-vez-falar', '', 'width:92px;height:92px') + '</div>' +
      '<div id="paneE" hidden style="margin-top:8px;display:flex;gap:10px"><div style="flex:1"><textarea id="txt" rows="3" placeholder="Escreva a frase em inglês…" style="width:100%;border:1.5px solid #F6C3D0;border-radius:12px;padding:8px 10px;font:500 14px Inter,sans-serif;resize:none"></textarea><button class="go" data-act="chk" style="margin-top:6px">Verificar</button></div>' + slot('sua-vez-escrever', '', 'width:92px;height:92px') + '</div>' +
      '<div id="paneL" hidden style="margin-top:8px;display:flex;gap:10px;align-items:center"><div style="flex:1"><button class="go" data-act="listen">Ouvir a frase</button><div style="font:500 13px Inter,sans-serif;margin-top:6px;color:#5C6A8A">Escute e repita em voz alta, devagar.</div></div>' + slot('sua-vez-ouvir', '', 'width:92px;height:92px') + '</div></div>' +
      '<div style="margin-top:6px;background:#FFF1C9;border-radius:12px;padding:5px 10px;font:500 12.5px Inter,sans-serif;color:#5B4300" id="tip"></div>' +
      '<div style="display:flex;gap:8px;align-items:center;margin-top:6px;background:#E3F6EE;border-radius:14px;padding:6px 8px;height:76px"><img src="img/pog.png" width="58" height="58" alt="" style="flex:none;object-fit:contain"><div style="flex:1;font:500 13px/1.3 Inter,sans-serif;min-width:0"><b id="fbT" style="font:700 15px Poppins,sans-serif">Pronto?</b><div id="fbD">Escolha falar, escrever ou ouvir.</div><div style="display:flex;gap:6px;margin-top:4px"><button class="btn2" data-act="again" style="border:1.5px solid #1FA971;background:#fff;color:#0E7A4F">Tentar de novo</button><button class="btn2" data-act="other" style="border:0;background:#1FA971;color:#fff">Outro exemplo</button></div></div></div>';
  }
  function setPrompt() {
    var s = cand[ci] || ['', ''];
    var p = $('#prompt'); if (!p) return;
    if (mode === 'F') p.innerHTML = 'Diga em voz alta: “' + esc(s[0]) + '”<small>' + esc(s[1]) + '</small>';
    else if (mode === 'E') p.innerHTML = 'Escreva em inglês:<small>' + esc(s[1]) + '</small>';
    else p.innerHTML = 'Escute e repita: “' + esc(s[0]) + '”';
    $('#tip').innerHTML = '<b>Dica:</b> fale devagar e termine a frase inteira.';
  }
  function feedback(t, d) { $('#fbT').textContent = t; $('#fbD').textContent = d; }
  function stopRec(silent) {
    rec = false; clearInterval(raf); var m = $('#mic'); if (!m) return; m.classList.remove('rec');
    $$('#wv i').forEach(function (b) { b.style.height = '20%'; }); $('#micl').textContent = 'Clique para falar';
    if (!silent) feedback('Boa!', 'Você praticou em voz alta. Quer tentar de novo ou ver outro exemplo?');
  }
  function setMode(m) {
    mode = m; stopRec(true);
    $$('.tab').forEach(function (t) { t.setAttribute('aria-selected', t.dataset.m === m); });
    $('#paneF').hidden = m !== 'F'; $('#paneE').hidden = m !== 'E'; $('#paneL').hidden = m !== 'L'; setPrompt();
  }
  function norm(t) { return t.toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean); }

  /* ---------- leitura: áudio 2× → texto some → perguntas ---------- */
  function rdReset() { stopAudio(); rd = { phase: 'R', tok: 0, ft: null, score: 0, answered: 0, total: 0, reveal: false, b: {} }; rd.total = L.exercises.length; }
  function stopAudio() { if (!rd) return; rd.tok++; clearTimeout(rd.ft); try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {} }
  function speakList(list, i, tok, done) {
    if (tok !== rd.tok) return; if (i >= list.length) { done(); return; }
    var txt = list[i], est = txt.split(/\s+/).length * 430 + 900, fired = false, can = false;
    function next() { if (fired || tok !== rd.tok) return; fired = true; clearTimeout(rd.ft); speakList(list, i + 1, tok, done); }
    try { if (window.speechSynthesis && window.SpeechSynthesisUtterance) { var u = new SpeechSynthesisUtterance(txt); u.lang = 'en-US'; u.rate = .9; u.onend = next; u.onerror = next; speechSynthesis.speak(u); can = true; } } catch (e) {}
    rd.ft = setTimeout(next, can ? est * 1.7 + 3000 : est);
  }
  function rdUi() {
    if (!$('#rdText')) return;
    var p = rd.phase, Lg = p === 'L1' || p === 'L2', showQ = p === 'Q' && !rd.reveal, done = rd.answered >= rd.total;
    $('#rdText').hidden = showQ; $('#rdQs').hidden = !showQ;
    $('#ad1').className = p !== 'R' ? 'on' : ''; $('#ad2').className = (p === 'L2' || p === 'Q') ? 'on' : '';
    $('#rdBtn').disabled = Lg;
    $('#rdBtnT').textContent = Lg ? 'Ouvindo ' + p.charAt(1) + ' de 2…' : (p === 'Q' ? 'Ouvir de novo' : 'Ouvir o texto (2×)');
    $('#rdStat').textContent = Lg ? 'Acompanhe o texto enquanto ouve.' : (p === 'Q' ? (rd.reveal ? 'Texto à mostra. Volte às perguntas quando quiser.' : 'O texto foi escondido. Responda sem consultar.') : 'Quando estiver pronto, ouça: o áudio toca 2 vezes e o texto é escondido.');
    $('#rdMini').textContent = p !== 'Q' ? 'Ouça o texto para começar' : (done ? 'Resultado: ' + rd.score + ' de ' + rd.total : 'Responda (' + rd.answered + ' de ' + rd.total + ')');
    $('#rdRes').hidden = !(p === 'Q' && (done || rd.reveal));
    $('#rdScore').textContent = done ? 'Resultado: ' + rd.score + ' de ' + rd.total : '';
    $('#rdReveal').textContent = rd.reveal ? 'Voltar às perguntas' : 'Mostrar o texto';
    var res = $('#rdRes'); (rd.reveal ? $('#rdText').parentNode : $('#rdQs')).appendChild(res);
  }
  function rdPass(n, tok) {
    rd.phase = 'L' + n; rdUi();
    speakList(L.reading.map(function (s) { return s[0]; }), 0, tok, function () {
      if (tok !== rd.tok) return;
      if (n === 1) setTimeout(function () { if (tok === rd.tok) rdPass(2, tok); }, 800); else { rd.phase = 'Q'; rdUi(); }
    });
  }
  function bRender(k) {
    var e = L.exercises[k], a = rd.b[k] || [], bk = $('#bk' + k);
    bk.innerHTML = a.map(function (i, pos) { return '<button class="wd" data-act="ba" data-k="' + k + '" data-pos="' + pos + '">' + esc(e.w[i]) + '</button>'; }).join('');
    $$('.bw[data-k="' + k + '"]').forEach(function (b) { b.classList.toggle('used', a.indexOf(+b.dataset.i) > -1); });
  }

  /* ---------- montagem ---------- */
  function render() {
    var g = $('#grid');
    g.innerHTML =
      '<div class="c5"><div class="card" data-p="1" style="--b:#BFE8D6;--bg2:#E9F8F1" hidden>' + p1() + '</div><div class="ph" data-ph="1">Painel 1 · Palavras do dia</div></div>' +
      '<div class="c7"><div class="card" data-p="2" style="--b:#C3D8FA;--bg2:#EAF2FF" hidden>' + (A1d ? a1p.p2() : p2()) + '</div><div class="ph" data-ph="2">Painel 2 · Diálogo</div></div>' +
      '<div class="c4"><div class="card" data-p="3" style="--b:#FBD0B4;--bg2:#FFF1E7" hidden>' + (A1d ? a1p.p3() : p3()) + '</div><div class="ph" data-ph="3">Painel 3 · Gramática</div></div>' +
      '<div class="c4"><div class="card" data-p="4" style="--b:#D5C8F7;--bg2:#F2EEFF" hidden>' + p4() + '</div><div class="ph" data-ph="4">Painel 4 · Leitura</div></div>' +
      '<div class="c4"><div class="card" data-p="5" style="--b:#F6C3D0;--bg2:#FFEEF2" hidden>' + (A1d ? a1p.p5() : p5()) + '</div><div class="ph" data-ph="5">Painel 5 · Sua vez</div></div>';
    var wv = $('#wv'); if (wv) for (var i = 0; i < 40; i++) wv.appendChild(document.createElement('i'));
    rdReset(); rdUi(); setPrompt(); if (A1d) a1p.init();
    $$('.card').forEach(function (c) { c.dataset.pg = '1'; });
    step = 0; paint();
  }
  /* atalho para o homework da aula; fica em destaque quando a aula termina */
  function hwLink() {
    var a = $('#hwl'); if (!a) return;
    a.href = '../../homework.html?l=' + L.level + '&n=' + L.n; a.classList.toggle('pulse', step >= 6);
    var h = window.LWP && LWP.hwOf(L.level, L.n); a.textContent = '📝 Homework' + (h ? ' ' + h.c + '/' + h.tt : '');
  }
  function fitTitle() {
    var t = $('#title'), n = L.title.length; t.style.fontSize = n > 40 ? '28px' : n > 28 ? '34px' : '40px';
  }
  function paint() {
    var done = step >= 6;
    try { if (window.LWP && L) { LWP.progSet(L.level, L.n, step); hwLink(); } } catch (e) {}
    $('#title').textContent = done ? 'Aula concluída! Parabéns!' : L.title; fitTitle();
    $('#tag').textContent = 'LEARNING WITH POGGIE · ' + L.level + ' · AULA ' + L.n;
    $('#nextLabel').textContent = LABELS[step];
    $('#prev').style.opacity = step === 0 ? .4 : 1;
    $$('#seg b').forEach(function (b, k) { b.className = step >= k + 1 ? 'on' : ''; });
    $$('.st').forEach(function (d, k) { d.className = 'st' + (step >= k + 1 ? ' on' : '') + (step === k + 1 ? ' cur' : ''); });
    $$('.card').forEach(function (c) {
      var n = +c.dataset.p; c.hidden = step < n; $('.ph[data-ph="' + n + '"]').hidden = step >= n;
      if (document.body.classList.contains('mob')) { c.classList.toggle('cur-mob', step === n); c.style.transform = ''; c.style.opacity = ''; c.classList.remove('focus', 'top'); return; }
      c.classList.remove('cur-mob');
      if (step === n) focusCard(c); else unfocusCard(c);
    });
    veil.classList.toggle('on', step >= 1 && step <= 5);
    document.body.classList.toggle('all', step >= 6);
    if (document.body.classList.contains('mob')) window.scrollTo(0, 0);
    if (step !== 4 && rd) { if (rd.phase === 'L1' || rd.phase === 'L2') { stopAudio(); rd.phase = 'R'; rdUi(); } else stopAudio(); }
  }
  function focusCard(c) {
    if (c.classList.contains('focus')) return;
    c.classList.add('top', 'focus');
    var wr = wall.getBoundingClientRect(), sc = wr.width / 1600;
    c.style.transition = 'none'; c.style.transform = 'none'; c.style.opacity = 0;
    var r = c.getBoundingClientRect(), w = r.width / sc, h = r.height / sc;
    var cx = (r.left - wr.left) / sc + w / 2, cy = (r.top - wr.top) / sc + h / 2, s = Math.min(1.9, 1500 / w, 830 / h);
    c.style.transform = 'scale(.9)'; void c.offsetWidth; c.style.transition = ''; c.style.opacity = 1;
    c.style.transform = 'translate(' + (800 - cx) + 'px,' + (560 - cy) + 'px) scale(' + s + ')';
  }
  function unfocusCard(c) {
    if (c.hidden) { c.classList.remove('top', 'focus'); c.style.transform = ''; c.style.opacity = ''; return; }
    if (!c.classList.contains('focus')) return;
    c.classList.remove('focus'); c.style.transform = ''; c.style.opacity = ''; setPage(c, 1);
    setTimeout(function () { if (!c.classList.contains('focus')) c.classList.remove('top'); }, 750);
  }
  function setPage(c, p) { c.dataset.pg = p; $$('.pg1', c).forEach(function (e) { e.hidden = p !== 1; }); $$('.pg2', c).forEach(function (e) { e.hidden = p !== 2; }); var b = $('.more', c); if (b) b.textContent = p === 2 ? '◂ Voltar' : 'Ver mais ▸'; }

  /* ---------- eventos ---------- */
  document.addEventListener('click', function (ev) {
    if (A1d && a1p.act(ev)) return;
    var sy = ev.target.closest('[data-say]'); if (sy) { say(sy.dataset.say); return; }
    var el = ev.target.closest('[data-act]'); if (!el) return; var a = el.dataset.act;
    if (a === 'trx') { var sm = el.parentNode.querySelector('small'); sm.hidden = !sm.hidden; return; }
    if (a === 'more') { var c = el.closest('.card'); setPage(c, c.dataset.pg === '2' ? 1 : 2); }
    else if (a === 'pick') {
      var g = el.dataset.g, grp = $$('[data-g="' + g + '"]');
      if (grp.some(function (x) { return x.classList.contains('ok') || x.classList.contains('bad'); })) return;
      var good = el.dataset.ok === '1'; el.classList.add(good ? 'ok' : 'bad');
      if (!good) grp.forEach(function (x) { if (x.dataset.ok === '1') x.classList.add('ok'); });
      if (g === 'fill') { var w = $('#why'); w.hidden = false; w.textContent = w.dataset.pt + ' · ' + w.dataset.why; }
      if (/^c\d+$/.test(g)) { rd.answered++; if (good) rd.score++; var wy = $('.why[data-for="' + g + '"]'); if (wy && wy.textContent) wy.hidden = false; rdUi(); }
    }
    else if (a === 'bw') { var k = +el.dataset.k, i = +el.dataset.i; rd.b[k] = rd.b[k] || []; if (rd.b[k].indexOf(i) < 0) { rd.b[k].push(i); bRender(k); } }
    else if (a === 'ba') { var k2 = +el.dataset.k; rd.b[k2].splice(+el.dataset.pos, 1); bRender(k2); }
    else if (a === 'bcheck') {
      var k3 = +el.dataset.k, e = L.exercises[k3], mine = (rd.b[k3] || []).map(function (i) { return e.w[i]; }).join(' '), ok = mine.toLowerCase() === e.w.join(' ').toLowerCase(), bk = $('#bk' + k3);
      if (bk.dataset.done) return; bk.dataset.done = '1'; bk.style.borderColor = ok ? '#1FA971' : '#E0527A'; bk.style.borderStyle = 'solid';
      if (!ok) { bk.insertAdjacentHTML('afterend', '<div style="font:500 15px Inter,sans-serif;color:#5C6A8A;margin-bottom:6px">Resposta: ' + esc(e.w.join(' ')) + '</div>'); }
      rd.answered++; if (ok) rd.score++; rdUi();
    }
    else if (a === 'rdplay') {
      if (rd.phase === 'L1' || rd.phase === 'L2') return; stopAudio(); var tok = rd.tok;
      if (rd.phase === 'Q') { speakList(L.reading.map(function (s) { return s[0]; }), 0, tok, function () {}); return; }
      rdPass(1, tok);
    }
    else if (a === 'reveal') { rd.reveal = !rd.reveal; rdUi(); }
    else if (a === 'pt') { var t = $('#rdText'); t.classList.toggle('showpt'); el.textContent = t.classList.contains('showpt') ? 'Esconder tradução' : 'Mostrar tradução'; }
    else if (a === 'tab') setMode(el.dataset.m);
    else if (a === 'mic') {
      if (rec) { stopRec(); return; }
      rec = true; el.classList.add('rec'); $('#micl').textContent = 'Falando… clique para parar'; feedback('Estou ouvindo!', 'Diga a frase com calma e clareza.');
      if (!reduce.matches) raf = setInterval(function () { $$('#wv i').forEach(function (b) { b.style.height = (15 + Math.random() * 80) + '%'; }); }, 120);
    }
    else if (a === 'chk') {
      var v = $('#txt').value.trim(); if (!v) { feedback('Escreva algo', 'Digite a frase em inglês e clique em Verificar.'); return; }
      var want = norm(cand[ci][0]), got = norm(v), hit = want.filter(function (x) { return got.indexOf(x) > -1; }).length / want.length;
      if (hit >= .85) feedback('Muito bem!', 'Sua frase está certa: “' + cand[ci][0] + '”'); else feedback('Quase lá', 'Tente de novo. Dica: ' + cand[ci][0].split(' ').slice(0, 2).join(' ') + '…');
    }
    else if (a === 'listen') { say(cand[ci][0]); feedback('Agora é com você!', 'Repita em voz alta, devagar. Depois use a aba Falar.'); }
    else if (a === 'again') { $('#txt').value = ''; stopRec(true); feedback('Pronto?', 'Tente mais uma vez, com calma.'); }
    else if (a === 'other') { ci = (ci + 1) % cand.length; $('#txt').value = ''; stopRec(true); setPrompt(); feedback('Novo exemplo', 'Vamos praticar outra frase!'); }
  });
  $('#next').addEventListener('click', function () { if (step >= 6) { if (L.n < 350) open(L.level, L.n + 1); else render(); return; } step++; paint(); });
  $('#prev').addEventListener('click', function () { step = Math.max(0, step - 1); paint(); });
  $('#go').addEventListener('click', function () { open($('#lv').value, +$('#nn').value || 1); });
  $('#nn').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('#go').click(); });

  /* dados reformulados do A1 vêm em arquivos de 100 aulas (a-1: 1–100 já na página); carrega o trecho da aula pedida */
  var CHUNKS = { A1: 4, A2: 4, B1: 4, B2: 4, C1: 4, C2: 4 };
  function a1chunk(level, n) {
    var c = Math.ceil(n / 100), key = '__c' + level + c;
    if (!CHUNKS[level] || c > CHUNKS[level] || (level === 'A1' && c === 1) || window[key]) return Promise.resolve();
    return new Promise(function (res) {
      var s = document.createElement('script'); s.src = level.toLowerCase() + '-data' + (c > 1 ? '-' + c : '') + '.js?v=1';
      s.onload = s.onerror = function () { window[key] = 1; res(); }; document.head.appendChild(s);
    });
  }
  /* aula reformulada: histórias originais (com parágrafos), perguntas de compreensão e frases de exemplo novas entram nos painéis do mural */
  function prepareA1() {
    if (!a1p) a1p = window.A1P({ L: function () { return L; }, A: function () { return A1d; }, esc: esc, shuffle: shuffle, slot: slot, ttl: ttl });
    if (L._a1) return; L._a1 = 1;
    L.words.forEach(function (w) { if (!w.ex && A1d.examples && A1d.examples[w.en]) w.ex = A1d.examples[w.en]; });
    var split = function (t) { return (t.match(/[^.!?]+[.!?]+["”’']*\s*/g) || [t]).map(function (x) { return [x.trim(), '']; }); };
    L.paras = A1d.story.split(/\n\s*\n/).map(split);
    L.reading = [].concat.apply([], L.paras);
    L.exercises = A1d.questions.map(function (q, i) { return { t: 'c', q: q[0], o: [q[1], q[2]], pt: '', why: q[3], skill: ['Ideia geral', 'Detalhe', 'Interpretação'][i] }; });
    L.supp = A1d.words;
  }
  function open(level, n) {
    n = Math.max(1, Math.min(350, n | 0));
    var done = function (arr) {
      L = arr[n - 1]; L.id = level + '-' + String(n).padStart(3, '0'); $('#lv').value = level; $('#nn').value = n;
      try { history.replaceState(null, '', '?l=' + level + '&n=' + n); } catch (e) {}
      document.title = 'Aula ' + level + ' · ' + n + ' — Learning with Poggie';
      a1chunk(level, n).then(function () {
        A1d = (window['poggie' + level] && window['poggie' + level][n - 1]) || null;
        if (A1d) prepareA1();
        render();
      });
    };
    if (cache[level]) return done(cache[level]);
    fetch('data/' + level + '.json').then(function (r) { return r.json(); }).then(function (j) { cache[level] = j; done(j); })
      .catch(function () { $('#grid').innerHTML = '<p style="font:600 18px Inter,sans-serif;padding:40px">Não consegui carregar a aula. Abra esta página por um servidor (site publicado ou <code>python3 -m http.server</code>).</p>'; });
  }

  function fit() {
    var W = window.innerWidth, H = window.innerHeight, s = Math.min(W / 1600, H / 990), mob = W < 900;
    if (document.body.classList.contains('mob') !== mob) { document.body.classList.toggle('mob', mob); if (L) { paint(); } }
    if (mob) { wall.style.transform = ''; return; }
    wall.style.transform = 'scale(' + s + ')';
    wall.style.left = Math.round((W - 1600 * s) / 2) + 'px'; wall.style.top = Math.round((H - 990 * s) / 2) + 'px';
    var fs = !!(document.fullscreenElement || document.webkitFullscreenElement), b = $('#fs');
    if (b) { b.setAttribute('aria-pressed', fs); $('#fsT').textContent = fs ? 'Sair da tela cheia' : 'Tela cheia'; }
    if (step >= 1 && step <= 5) { var c = $('.card.focus'); if (c) { c.classList.remove('focus'); focusCard(c); } }
  }
  function toggleFs() {
    var d = document, el = d.documentElement;
    try {
      if (d.fullscreenElement || d.webkitFullscreenElement) { (d.exitFullscreen || d.webkitExitFullscreen).call(d); }
      else { (el.requestFullscreen || el.webkitRequestFullscreen).call(el); }
    } catch (e) {}
    setTimeout(fit, 150);
  }
  $('#fs').addEventListener('click', toggleFs);
  document.addEventListener('fullscreenchange', function () { setTimeout(fit, 100); });
  document.addEventListener('webkitfullscreenchange', function () { setTimeout(fit, 100); });
  window.addEventListener('resize', fit);

  var jr = $('#journey'), seg = $('#seg');
  STEPS.forEach(function (s, i) { var d = document.createElement('div'); d.className = 'st'; d.style.setProperty('--c', s[1]); d.innerHTML = '<i>' + (i + 1) + '</i><span>' + s[0] + '</span>'; jr.appendChild(d); seg.appendChild(document.createElement('b')); });
  LEVELS.forEach(function (l) { var o = document.createElement('option'); o.value = l; o.textContent = l; $('#lv').appendChild(o); });
  var q = new URLSearchParams(location.search); fit();
  open(LEVELS.indexOf(q.get('l')) > -1 ? q.get('l') : 'A1', +q.get('n') || 1);
})();
