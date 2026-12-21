/* Painéis reformulados do A1 (escuta em 3 rodadas, gramática com 4 desafios, missão em duas tentativas),
   desenhados no mesmo mural das demais aulas. Usado por mural.js quando a aula tem dados em window.poggie + nível */
window.A1P = function (C) {
  var esc = C.esc, S = {}, rec = null, pending = false;
  var TURN = [
    [3, 'My name is Ben.', 'Ana pergunta quem é o homem. Ben apresenta o pai.'],
    [2, 'My sister is Mia.', 'A pergunta é sobre o lápis. Tom explica onde está o dele.'],
    [4, 'The coffee is hot.', 'Leo pergunta onde está o amigo. A resposta localiza Ben.'],
    [2, 'It is five dollars.', 'A atendente quer saber para quem é o pão.'],
    [5, 'Two cookies, please.', 'A escolha agora é entre duas cores de caixa.'],
    [2, 'I am tired today.', 'O atendente precisa saber se a viagem inclui volta.'],
    [2, 'I like coffee.', 'O atendente precisa saber se o café é para levar.'],
    [3, 'We need two tickets.', 'A pergunta é sobre onde encontrar o número do assento.'],
    [6, 'The glass is cold.', 'A pergunta é sobre os pães. Dan confirma que o jantar está pronto.'],
    [2, 'The menu is here.', 'O garçom oferece gelo. A resposta indica em qual copo colocar.']];
  var lines = function () { return C.L().dialogue.map(function (p) { return p[0]; }); };
  var turnOf = function () { var A = C.A(); return A.turn || TURN[C.L().n - 1]; };
  var play = function (t, label, cls) { return '<button class="' + (cls || 'a1b') + '" data-say="' + esc(t) + '"><svg width="18" height="18"><use href="#play"/></svg> ' + (label || 'Ouvir') + '</button>'; };
  var norm = function (t) { return t.toLowerCase().replace(/’/g, "'").replace(/[.!?,]/g, '').replace(/\s+/g, ' ').trim(); };
  var opt = function (t, ok, g) { return '<button class="opt big" data-a1="pick" data-g="' + g + '" data-ok="' + (ok ? 1 : 0) + '">' + esc(t) + '</button>'; };

  function reset() { S = { round: 0, gi: 0, ms: 0 }; }

  /* ---------- painel 2: diálogo + Ouça e Escolha ---------- */
  function p2() {
    reset();
    var L = C.L(), bubs = L.dialogue.map(function (l, i) {
      var a = i % 2 === 0;
      return '<div class="bub ' + (a ? 'a' : 'b') + '"><button class="pl" data-say="' + esc(l[0]) + '" aria-label="Ouvir"><svg width="20" height="20"><use href="#play"/></svg></button><span class="av"><b>' + (a ? 'A' : 'B') + '</b></span><div><p>' + esc(l[0]) + '</p><small hidden>' + esc(l[1]) + '</small></div><button class="trb" data-a1="tr" aria-label="Ver tradução">PT</button></div>';
    }).join('');
    return C.ttl(2, '#2F6FE0', 'Diálogo') +
      '<div class="pg pg1"><div class="dlg">' + C.slot('cena', 'scene') + '<div class="bubs">' + bubs + '</div></div>' +
      '<p class="hintbar">Ouça cada fala, toque em PT para ver a tradução e depois abra <b>Ver mais</b> para a atividade Ouça e Escolha.</p></div>' +
      '<div class="pg pg2" hidden><div id="a1l" class="a1scroll"></div></div>';
  }
  function listenHtml() {
    var A = C.A(), L = C.L(), ln = lines(), r = S.round, t = turnOf();
    var head = function (n, txt) { return '<div class="rnd"><b>Rodada ' + n + ' de 3</b> · ' + txt + '</div>'; };
    var fb = '<div class="fbk" id="a1fb" role="status"></div><div id="a1nx" hidden></div>';
    if (r === 0) {
      var li = A.listen, o = C.shuffle([{ t: li[1], ok: 1 }, { t: li[2], ok: 0 }], 'a1r0');
      return head(1, 'Reconhecer uma informação') + play(ln[+li[0]], 'Ouvir a fala') + '<p class="q">' + esc(li[3]) + '</p>' + o.map(function (x) { return opt(x.t, x.ok, 'a1r'); }).join('') + fb;
    }
    if (r === 1) {
      var o2 = C.shuffle([{ t: ln[t[0] + 1], ok: 1 }, { t: t[1], ok: 0 }], 'a1r1');
      return head(2, 'Manter a conversa') + play(ln[t[0]], 'Ouvir a pergunta') + '<p class="q">Qual fala mantém a conversa?</p>' + o2.map(function (x) { return opt(x.t, x.ok, 'a1r'); }).join('') + fb;
    }
    if (r === 2) {
      var ch = A.change, src = ln[+ch[0]], o3 = C.shuffle([{ t: ch[2], ok: 1 }, { t: ch[1], ok: 0 }], 'a1r2');
      return head(3, 'Identificar a mudança') + play(src, 'Original') + ' ' + play(src.replace(ch[1], ch[2]), 'Variação') + '<p class="q">Que palavra entrou na segunda versão?</p>' + o3.map(function (x) { return opt(x.t, x.ok, 'a1r'); }).join('') + fb;
    }
    return '<div class="rnd"><b>Repita e responda</b></div><p class="q">Ouça e repita em voz alta, devagar:</p>' +
      [t[0], t[0] + 1].map(function (i) { return '<div class="rep">' + esc(ln[i]) + ' ' + play(ln[i], 'Ouvir') + '</div>'; }).join('') +
      practice('Responda à primeira fala com suas palavras.', 'Concluir conversa', 'a1-conv') + '<div id="a1done" hidden class="fbk">Conversa concluída. Pode seguir para a gramática.</div>';
  }
  function showListen() { var el = document.getElementById('a1l'); if (el) el.innerHTML = listenHtml(); }

  /* ---------- painel 3: gramática ---------- */
  function p3() {
    var A = C.A(), L = C.L(), g = A.grammar, ex = (L.examples || []).slice(0, 2), pr = L.pron;
    var intro = '<div class="gq">Do diálogo · <b>' + esc(g[0]) + '</b> ' + play(g[0], 'Ouvir', 'a1b sm') + '<div class="cmp">Compare com “' + esc(g[1]) + '” ' + play(g[1], '', 'a1b sm') + '</div><div class="rule">' + esc(g[5]) + (L.n === 1 ? ' I am e I’m têm o mesmo sentido. Na fala, é comum juntar as duas palavras.' : '') + '</div></div>';
    var exh = ex.map(function (e) { return '<div class="ex2"><button class="playbtn" data-say="' + esc(e[0]) + '" aria-label="Ouvir"><svg width="22" height="22" style="color:#fff"><use href="#play"/></svg></button><div><p>' + esc(e[0]) + '</p><small>' + esc(e[1]) + '</small></div></div>'; }).join('');
    var ph = pr ? '<div class="pron"><b>Pronúncia · ' + esc(pr.sound) + '</b>' + esc(pr.tip) + '<div class="ws">' + (pr.words || []).map(function (w) { return '<button class="opt" data-say="' + esc(w) + '">▶ ' + esc(w) + '</button>'; }).join('') + '</div></div>' : '';
    return C.ttl(3, '#F07F3C', 'Gramática') +
      '<div class="pg pg1"><div class="a1scroll"><div class="gname' + (L.grammar.length > 70 ? ' long' : '') + '">' + esc(L.grammar) + '</div>' + intro + '<div id="a1g" class="gch"></div></div></div>' +
      '<div class="pg pg2" hidden><div class="a1scroll">' + exh + ph + '</div></div>';
  }
  function gHtml() {
    var A = C.A(), g = A.grammar, i = S.gi, bar = '<div class="rnd"><b>Desafio ' + (i + 1) + ' de 4</b> · ' + ['Completar', 'Transformar', 'Trocar uma informação', 'Formular'][i] + '</div>';
    var rm = g[6].split(' ').filter(function (w) { return g[7].split(' ').indexOf(w) < 0; }).join(' '), ad = g[7].split(' ').filter(function (w) { return g[6].split(' ').indexOf(w) < 0; }).join(' ');
    var fb = '<div class="fbk" id="a1gfb" role="status"></div><div id="a1gnx" hidden></div>';
    if (i === 0) {
      var o = C.shuffle([{ t: g[3], ok: 1 }, { t: g[4], ok: 0 }], 'a1g0');
      return bar + '<p class="q">' + esc(g[2]).replace('___', '<span class="blank">&nbsp;&nbsp;&nbsp;&nbsp;</span>') + '</p>' + o.map(function (x) { return opt(x.t, x.ok, 'a1gp'); }).join('') + fb;
    }
    var task = i === 1 ? 'Transforme “' + g[0] + '” — ' + g[10] + '.' : i === 2 ? 'Em “' + g[6] + '”, troque “' + rm + '” por “' + ad + '”.' : g[8];
    return bar + '<p class="q">' + esc(task) + '</p><textarea rows="2" lang="en" spellcheck="false" id="a1gt" aria-label="Sua resposta"></textarea><button class="go" data-a1="gcheck">Conferir</button>' + fb;
  }
  function showG() { var el = document.getElementById('a1g'); if (el) el.innerHTML = gHtml(); }

  /* ---------- painel 5: missão comunicativa ---------- */
  function practice(prompt, action, key) {
    return '<div class="prac" data-prac="' + key + '"><label>' + prompt + '<textarea rows="3" lang="en" spellcheck="false"></textarea></label>' +
      '<div class="prow"><button class="a1b" data-a1="rec">● Gravar em vez de escrever</button><button class="go" data-a1="submit">' + action + '</button></div>' +
      '<audio hidden controls></audio><a hidden download class="dl">Salvar gravação</a><div class="fbk" role="status"></div></div>';
  }
  function p5() {
    var m = C.A().mission;
    return '<div class="ttl"><span class="num" style="background:#E0527A">5</span><h2>Sua vez</h2></div><div class="a1scroll" id="a1m">' +
      '<div class="msn"><b>Missão:</b> ' + esc(m[0]) + '</div>' +
      '<details class="hnt"><summary>Preciso de uma pista</summary>' + esc(m[1]) + '</details>' +
      practice('1 · Escreva ou grave sua primeira resposta.', 'Revisar', 'a1-m1') +
      '<div hidden class="ms2"><div class="msn hintcard"><b>Pista:</b> ' + esc(m[1]) + '</div>' + practice('2 · Tente de novo e melhore um detalhe.', 'Comparar com o modelo', 'a1-m2') +
      '<div hidden class="ms3"><div class="msn model"><b>Modelo:</b> ' + esc(m[2]) + ' ' + play(m[2], 'Ouvir', 'a1b sm') + '</div><h3 class="surp">Mas a conversa continua…</h3><p class="q">' + esc(m[3]) + ' ' + play(m[3], 'Ouvir', 'a1b sm') + '</p>' + practice(m[4], 'Preparar aula ao vivo', 'a1-m3') +
      '<div hidden class="ms4"><div class="msn model"><b>Resposta possível:</b> ' + esc(m[5]) + ' ' + play(m[5], 'Ouvir', 'a1b sm') + '</div><h3 class="surp">Para a aula ao vivo</h3><p class="q">' + esc(m[6]) + '</p><p>Leve sua segunda resposta e a adaptação. Salve antes de sair.</p><button class="go" data-a1="save">Baixar respostas escritas</button> <button class="go alt" data-a1="nextlesson">Próxima aula →</button></div></div></div></div>';
  }

  /* ---------- gravação ---------- */
  function record(btn, area) {
    var out = area.querySelector('.fbk'), player = area.querySelector('audio');
    if (pending) return;
    if (rec && rec.state === 'recording') { rec.stop(); return; }
    pending = true;
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      var chunks = []; rec = new MediaRecorder(stream);
      rec.ondataavailable = function (e) { chunks.push(e.data); };
      rec.onstop = function () {
        stream.getTracks().forEach(function (t) { t.stop(); });
        if (player.src) URL.revokeObjectURL(player.src);
        player.src = URL.createObjectURL(new Blob(chunks, { type: chunks[0] && chunks[0].type }));
        player.hidden = false; var dl = area.querySelector('.dl'); dl.href = player.src; dl.hidden = false;
        dl.download = C.L().level + '-' + C.L().n + '-fala-' + area.dataset.prac + ((chunks[0] && /mp4/.test(chunks[0].type)) ? '.m4a' : '.webm');
        btn.textContent = '● Gravar novamente'; out.textContent = 'Ouça sua resposta antes de continuar.'; out.className = 'fbk on';
      };
      rec.start(); btn.textContent = '■ Parar gravação'; out.textContent = 'Gravando neste aparelho…'; out.className = 'fbk on';
    }).catch(function () { out.textContent = 'Não foi possível gravar. Autorize o microfone ou escreva sua resposta.'; out.className = 'fbk on'; })
      .then(function () { pending = false; });
  }

  /* ---------- eventos ---------- */
  function act(ev) {
    var el = ev.target.closest('[data-a1]'); if (!el) return false;
    var a = el.dataset.a1, A = C.A(), L = C.L(), g = A.grammar, m = A.mission, ln = lines(), t = turnOf();
    if (a === 'tr') { var s = el.parentNode.querySelector('small'); s.hidden = !s.hidden; return true; }
    if (a === 'pick') {
      var grp = [].slice.call(document.querySelectorAll('[data-g="' + el.dataset.g + '"]'));
      if (grp.some(function (x) { return x.classList.contains('ok') || x.classList.contains('bad'); })) return true;
      var good = el.dataset.ok === '1'; el.classList.add(good ? 'ok' : 'bad'); if (!good) grp.forEach(function (x) { if (x.dataset.ok === '1') x.classList.add('ok'); });
      if (el.dataset.g === 'a1r') {
        var r = S.round, why = r === 0 ? L.dialogue[+A.listen[0]][1] : r === 1 ? t[2] : A.change[3] + ' mudou de “' + A.change[1] + '” para “' + A.change[2] + '”.';
        var fb = document.getElementById('a1fb'); fb.textContent = (good ? 'Isso! ' : 'Repare na situação. ') + why; fb.className = 'fbk on';
        var nx = document.getElementById('a1nx'); nx.hidden = false; nx.innerHTML = '<button class="go" data-a1="nextround">' + (r === 2 ? 'Repetir e responder' : 'Próxima rodada') + '</button> ' + play(r === 0 ? ln[+A.listen[0]] : r === 1 ? ln[t[0]] : ln[+A.change[0]], 'Ouvir de novo', 'a1b sm');
      } else {
        var f2 = document.getElementById('a1gfb'); f2.textContent = (good ? 'Isso! ' : 'Repare na regra. ') + g[5]; f2.className = 'fbk on';
        var n2 = document.getElementById('a1gnx'); n2.hidden = false; n2.innerHTML = '<button class="go" data-a1="nextg">Próximo desafio</button>';
      }
      return true;
    }
    if (a === 'nextround') { S.round++; showListen(); return true; }
    if (a === 'nextg') { S.gi++; showG(); return true; }
    if (a === 'gcheck') {
      var v = document.getElementById('a1gt').value.trim(), f3 = document.getElementById('a1gfb');
      if (!v) { f3.textContent = 'Escreva sua tentativa primeiro.'; f3.className = 'fbk on'; return true; }
      var exp = [null, g[1], g[7], g[9]][S.gi], same = norm(v) === norm(exp);
      f3.textContent = (same ? 'Sua frase coincide com o exemplo. ' : 'Compare sua frase com o exemplo: “' + exp + '”. ') + g[5]; f3.className = 'fbk on';
      var n3 = document.getElementById('a1gnx'); n3.hidden = false;
      n3.innerHTML = S.gi < 3 ? '<button class="go" data-a1="nextg">Próximo desafio</button>' : '<b>Gramática concluída!</b> Siga para a leitura.';
      el.hidden = true; return true;
    }
    if (a === 'rec') { record(el, el.closest('.prac')); return true; }
    if (a === 'submit') {
      var area = el.closest('.prac'), out = area.querySelector('.fbk');
      if (rec && rec.state === 'recording' || pending) { out.textContent = 'Finalize a gravação primeiro.'; out.className = 'fbk on'; return true; }
      if (!area.querySelector('textarea').value.trim() && area.querySelector('audio').hidden) { out.textContent = 'Escreva ou grave sua fala primeiro.'; out.className = 'fbk on'; return true; }
      var key = area.dataset.prac;
      if (key === 'a1-conv') { document.getElementById('a1done').hidden = false; out.textContent = 'Muito bem! Você usou a conversa com suas palavras.'; out.className = 'fbk on'; return true; }
      var nxt = area.nextElementSibling; if (nxt) { nxt.hidden = false; nxt.scrollIntoView({ block: 'start' }); } return true;
    }
    if (a === 'save') {
      var ans = [].slice.call(document.querySelectorAll('#a1m textarea')).map(function (x) { return x.value.trim() || '(gravação salva separadamente)'; });
      var text = [L.title, m[0], ans[0], ans[1], m[3], ans[2], m[6]].join('\n\n'), lk = document.createElement('a');
      lk.download = L.level + '-' + L.n + '.txt'; lk.href = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' })); lk.click();
      setTimeout(function () { URL.revokeObjectURL(lk.href); }, 10000); return true;
    }
    if (a === 'nextlesson') { document.getElementById('next').click(); return true; }
    return false;
  }
  return { p2: p2, p3: p3, p5: p5, act: act, init: function () { showListen(); showG(); }, stop: function () { if (rec && rec.state === 'recording') rec.stop(); } };
};
