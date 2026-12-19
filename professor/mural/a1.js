window.startPoggieA1 = function (lesson, data, esc, shuffle) {
  document.querySelector('#stage').hidden = true;
  const root = document.createElement('main');
  root.id = 'lesson';
  document.body.append(root);
  const names = ['Palavras', 'Diálogo', 'Gramática', 'Leitura', 'Sua vez'];
  const lines = lesson.dialogue.map(pair => pair[0]);
  const [index, fact, distractor, question] = data.listen;
  const [source, oldWord, replacement, topic] = data.change;
  const [quote, variant, gap, right, wrong, rule, before, after, task, sample, change] = data.grammar;
  const [mission, hint, model, surprise, adapt, reply, live] = data.mission;
  const [turn, offTopic, why] = data.turn || [
    [3,'My name is Ben.','Ana pergunta quem é o homem. Ben apresenta o pai.'],
    [2,'My sister is Mia.','A pergunta é sobre o lápis. Tom explica onde está o dele.'],
    [4,'The coffee is hot.','Leo pergunta onde está o amigo. A resposta localiza Ben.'],
    [2,'It is five dollars.','A atendente quer saber para quem é o pão.'],
    [5,'Two cookies, please.','A escolha agora é entre duas cores de caixa.'],
    [2,'I am tired today.','O atendente precisa saber se a viagem inclui volta.'],
    [2,'I like coffee.','O atendente precisa saber se o café é para levar.'],
    [3,'We need two tickets.','A pergunta é sobre onde encontrar o número do assento.'],
    [6,'The glass is cold.','A pergunta é sobre os pães. Dan confirma que o jantar está pronto.'],
    [2,'The menu is here.','O garçom oferece gelo. A resposta indica em qual copo colocar.']
  ][lesson.n - 1];
  const extra = data.examples || {};
  lesson.words.forEach(w => { if (!w.ex && extra[w.en]) w.ex = extra[w.en]; });
  const audio = (text, label='Ouvir') => `<button data-voice="${esc(text)}">▶ ${label}</button>`;
  const next = label => `<button class="primary" data-forward>${label}</button>`;
  const write = label => `<label>${label}<textarea rows="3" lang="en" spellcheck="false"></textarea></label>`;
  const status = '<div role="status"></div>';
  function quiz(title, correct, other, reason, key) {
    const options = shuffle([correct, other], key);
    return `<article><b>${title}</b><p>${options.map(value =>
      `<button data-answer="${value === correct}">${esc(value)}</button>`).join(' ')}</p>
      ${status}<template>${esc(reason)}</template></article>`;
  }
  function attempt(prompt, example, note) {
    return `<article>${write(prompt)}<button data-check>Conferir</button>${status}
      <template>Uma possibilidade é “${esc(example)}”. ${esc(note)}</template></article>`;
  }
  const practice = (prompt, action) => `<article data-practice>${write(prompt)}
    <button data-record>Gravar em vez de escrever</button><audio hidden controls></audio><a hidden download>Salvar gravação</a>
    ${status}<button class="primary" data-submit>${action}</button></article>`;
  root.innerHTML = `
    <header><img src="img/pog.png" width="52" height="52" alt="Poggie"><a href="../../learning-with-poggie.html">← Learning with Poggie</a><strong>A1 · Aula ${lesson.n}</strong>
    <button data-full>Tela cheia</button></header>
    <h1>${esc(lesson.title)}</h1>
    <nav aria-label="Etapas">${names.map((name,i)=>`<button data-panel="${i}">${i+1}. ${name}</button>`).join('')}</nav>
    <div role="alert"></div>
    <section><h2>Palavras do dia</h2>${esc(lesson.goal)}
      ${lesson.words.map(w=>`<article><b>${esc(w.en)}</b> · ${esc(w.pt)} ${audio(w.en)}
      ${w.ex ? `<p>${esc(w.ex[0])} ${audio(w.ex[0],'Exemplo')}</p>
      <details><summary>Tradução</summary>${esc(w.ex[1])}</details>` : ''}</article>`).join('')}
      ${next('Ir ao diálogo')}</section>
    <section><h2>Diálogo</h2><div data-script>
      ${lesson.dialogue.map(([en,pt],i)=>`<article><b>${i%2?'B':'A'}</b> · ${esc(en)} ${audio(en)}
      <details><summary>Tradução</summary>${esc(pt)}</details></article>`).join('')}
      <button class="primary" data-round="0">Ver mais ▸</button></div>
      <div hidden data-listening><h3>Ouça e Escolha</h3>
      <div data-step>1 de 3 · ${audio(lines[index],'Ouvir a fala')}
      ${quiz(question,fact,distractor,lesson.dialogue[index][1],'fact')}</div>
      <div data-step>2 de 3 · ${audio(lines[turn],'Ouvir a pergunta')}
      ${quiz('Qual fala mantém a conversa?',lines[turn+1],offTopic,why,'turn')}</div>
      <div data-step>3 de 3 · ${audio(lines[source],'Original')} ${audio(lines[source].replace(oldWord,replacement),'Variação')}
      ${quiz('Que palavra entrou na segunda versão?',replacement,oldWord,topic+' mudou de “'+oldWord+'” para “'+replacement+'”.','variation')}</div>
      <div data-step><h3>Repita em voz alta</h3>
      ${[turn,turn+1].map(i=>`<article>${esc(lines[i])} ${audio(lines[i])}</article>`).join('')}
      ${practice('Responda à primeira fala com suas palavras.','Concluir conversa')}
      <div hidden>${next('Ir à gramática')}</div></div>
      <p><button data-round="-1">Rever diálogo</button></p></div></section>
    <section><h2>${esc(lesson.grammar)}</h2>
      <aside>Do diálogo · ${quote} ${audio(quote)}<p>Compare com “${variant}”</p>${rule}
      ${lesson.n===1?' I am e I’m têm o mesmo sentido. Na fala, é comum juntar as duas palavras.':''}</aside>
      ${quiz('1 · Complete — '+gap,right,wrong,rule,'gap')}
      ${attempt('2 · Transforme “'+quote+'” — '+change+'.',variant,rule)}
      ${attempt('3 · Em “'+before+'”, troque “'+before.split(' ').filter(w=>!after.split(' ').includes(w)).join(' ')+'” por “'+after.split(' ').filter(w=>!before.split(' ').includes(w)).join(' ')+'”.',after,rule)}
      ${attempt('4 · '+task,sample,rule)}
      ${next('Ir à leitura')}</section>
    <section><h2>Leitura</h2>${audio(data.story,'Ouvir história')} <button data-stop>Parar</button>
      <details><summary>Vocabulário de apoio</summary>${data.words}</details>
      <div class="story" lang="en"><p>${esc(data.story).replace(/((?:[^.]+\. ){4})/g,'$1</p><p>')}</p></div>
      ${data.questions.map((q,i)=>quiz(['Ideia geral','Detalhe','Interpretação'][i]+' · '+q[0],...q.slice(1),'read'+i)).join('')}
      ${next('Ir à missão')}</section>
    <section><h2>Sua vez</h2><aside>${mission}</aside>
      <details><summary>Preciso de uma pista</summary>${hint}</details>
      ${practice('1 · Escreva ou grave sua primeira resposta.','Revisar')}
      <div hidden><aside>${hint}</aside>${practice('2 · Tente de novo e melhore um detalhe.','Comparar com o modelo')}
      <div hidden><aside>Modelo · ${model} ${audio(model)}</aside>
      <h3>Mas a conversa continua…</h3>${surprise} ${audio(surprise)}
      ${practice(adapt,'Preparar aula ao vivo')}
      <div hidden><aside>Resposta possível · ${reply} ${audio(reply)}</aside>
      <h3>Para a aula ao vivo</h3>${live}<p>Leve sua segunda resposta e a adaptação. Salve antes de sair.</p>
      <button data-save>Baixar respostas escritas</button>
      <a href="?l=A1&n=${lesson.n+1}">Próxima aula →</a></div></div></div></section>`;
  const all = selector => [...root.querySelectorAll(selector)];
  let recorder, pending = false, round = -1;
  function stop() {
    window.speechSynthesis?.cancel();
    all('audio').forEach(a=>a.pause());
    if (recorder?.state === 'recording') recorder.stop();
  }
  function panel(n) {
    stop();
    all('section').forEach((s,i)=>s.hidden=i!==n);
    all('[data-panel]').forEach((b,i)=>{
      if(i===n) b.setAttribute('aria-current','step');
      else b.removeAttribute('aria-current');
    });
    window.scrollTo(0,0);
  }
  function listen(n) {
    round=n;
    root.querySelector('[data-script]').hidden=n>=0;
    root.querySelector('[data-listening]').hidden=n<0;
    all('[data-step]').forEach((s,i)=>s.hidden=i!==n);
    window.scrollTo(0,0);
  }
  async function record(button, area, output) {
    if(pending) return;
    if(recorder?.state==='recording') return recorder.stop();
    stop();
    pending=true;
    let stream;
    try {
      stream=await navigator.mediaDevices.getUserMedia({audio:true});
      if(area.closest('[hidden]')) {stream.getTracks().forEach(t=>t.stop());return;}
      recorder=new MediaRecorder(stream);
      const chunks=[], player=area.querySelector('audio');
      recorder.ondataavailable=e=>chunks.push(e.data);
      recorder.onstop=()=>{
        stream.getTracks().forEach(t=>t.stop());
        if(player.src) URL.revokeObjectURL(player.src);
        player.src=URL.createObjectURL(new Blob(chunks,{type:chunks[0]?.type}));
        player.hidden=false;
        const link=area.querySelector('a');
        link.href=player.src;
        link.download='A1-'+lesson.n+'-fala-'+(all('[data-practice]').indexOf(area)+1)+(player.src && chunks[0]?.type.includes('mp4')?'.m4a':'.webm');
        link.hidden=false;
        button.textContent='Gravar novamente';
        output.textContent='Ouça sua resposta antes de continuar.';
      };
      recorder.start();
      button.textContent='Parar gravação';
      output.textContent='Gravando neste aparelho…';
    } catch {
      stream?.getTracks().forEach(t=>t.stop());
      output.textContent='Não foi possível gravar. Autorize o microfone ou escreva sua resposta.';
    } finally {pending=false;}
  }
  const full=root.querySelector('[data-full]');
  full.hidden=!document.fullscreenEnabled;
  document.addEventListener('fullscreenchange',()=>{
    full.textContent=document.fullscreenElement?'Sair da tela cheia':'Tela cheia';
  });
  root.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(!button) return;
    const d=button.dataset, area=button.closest('article'), output=area?.querySelector('[role=status]');
    if('full' in d) return document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    if('save' in d) {
      const answers=all('section:last-child textarea').map(t=>t.value.trim() || '(gravação salva separadamente)');
      const text=[lesson.title,mission,answers[0],answers[1],surprise,answers[2],live].join('\n\n');
      const link=document.createElement('a');
      link.download='A1-'+lesson.n+'.txt';
      link.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
      link.click();
      setTimeout(()=>URL.revokeObjectURL(link.href),10000);
      return;
    }
    if('panel' in d) return panel(+d.panel);
    if('forward' in d) return panel(all('section').indexOf(button.closest('section'))+1);
    if('round' in d) { stop(); return listen(+d.round); }
    if('stop' in d) return stop();
    if('voice' in d) {
      stop();
      const alert=root.querySelector('[role=alert]');
      const fail=()=>{alert.textContent='Áudio indisponível. Verifique a voz em inglês do navegador.';button.scrollIntoView({block:'center'});};
      if(!window.speechSynthesis) return fail();
      alert.textContent='';
      const voice=new SpeechSynthesisUtterance(d.voice);
      voice.lang='en-US';voice.rate=.88;
      voice.onerror=e=>{if(!['interrupted','canceled'].includes(e.error)) fail();};
      speechSynthesis.speak(voice);
    }
    if('answer' in d) {
      output.textContent=(d.answer==='true'?'Isso! ':'Repare na situação. ')+area.querySelector('template').content.textContent;
      if(area.closest('[data-step]')) output.insertAdjacentHTML('beforeend',`<p><button class="primary" data-round="${round+1}">${round===2?'Repetir e responder':'Próxima rodada'}</button></p>`);
    }
    if('check' in d) {
      const input=area.querySelector('textarea').value.trim();
      const normalize=t=>t.toLowerCase().replace(/’/g,"'").replace(/[.!?,]/g,'').replace(/\s+/g,' ');
      const expected=[variant,after,sample][all('[data-check]').indexOf(button)];
      const prefix=normalize(input)===normalize(expected)?'Sua frase coincide com o exemplo. ':'Compare sua frase com o exemplo. ';
      output.textContent=input ? prefix+area.querySelector('template').content.textContent : 'Escreva sua tentativa primeiro.';
    }
    if('record' in d) return record(button,area,output);
    if('submit' in d) {
      if(recorder?.state==='recording'||pending) return output.textContent='Finalize a gravação primeiro.';
      if(!area.querySelector('textarea').value.trim() && area.querySelector('audio').hidden)
        return output.textContent='Escreva ou grave sua fala primeiro.';
      const following=area.nextElementSibling;
      following.hidden=false;
      following.scrollIntoView({block:'start'});
    }
  });
  window.addEventListener('pagehide',stop);
  panel(0);
};
