/* Mochila da aula ao vivo: lições que o aluno guardou no PoggloDict (localStorage 'lpd-live-bag') + dúvidas livres. Tudo fica no aparelho. */
(function(){
var K=['a1','a2','b1','b2','c1','c2'],box=document.getElementById('bagBox');if(!box)return;
function rd(k,f){try{var v=JSON.parse(localStorage.getItem('lpd-'+k));return v==null?f:v}catch(e){return f}}
function wr(k,v){try{localStorage.setItem('lpd-'+k,JSON.stringify(v))}catch(e){}}
function esc(t){return String(t).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function draw(){
 var bag=rd('live-bag',[]),notes=rd('live-notes','');
 var items=bag.map(function(x,i){return'<li><a href="poglodict/index.html#licao/eng/'+K[x.level]+'/'+x.n+'">'+K[x.level].toUpperCase()+' · lição '+(x.level*350+x.n)+' · '+esc(x.title)+'</a><small>'+esc(x.words.join(', '))+'</small><button type="button" data-rm="'+i+'" aria-label="Tirar da mochila">✕</button></li>'}).join('');
 box.innerHTML='<h3>🎒 Minha mochila para a aula</h3>'+
 (bag.length?'<ul class="bag">'+items+'</ul>':'<p class="bagempty">Vazia por enquanto. Em qualquer lição do PoggloDict, toque em <b>“Levar para a aula ao vivo”</b> para guardar a lição aqui.</p>')+
 '<label for="bagNotes">Minhas dúvidas para o professor</label><textarea id="bagNotes" rows="3" placeholder="Escreva frases que você não entendeu, palavras difíceis, o que quer praticar…">'+esc(notes)+'</textarea>'+
 '<div class="bagacts"><button type="button" id="bagCopy" class="bagbtn">📋 Copiar para levar à aula</button><span id="bagMsg" role="status"></span></div>'+
 '<p class="bagfine">Fica salvo só neste aparelho e navegador. O professor não recebe nada sozinho: copie e cole na conversa da aula.</p>';
 box.querySelectorAll('[data-rm]').forEach(function(b){b.onclick=function(){var l=rd('live-bag',[]);l.splice(+b.dataset.rm,1);wr('live-bag',l);draw()}});
 var t=box.querySelector('#bagNotes');t.oninput=function(){wr('live-notes',t.value)};
 box.querySelector('#bagCopy').onclick=function(){
  var l=rd('live-bag',[]),txt='Minha mochila para a aula:\n'+l.map(function(x){return'- '+K[x.level].toUpperCase()+' lição '+(x.level*350+x.n)+': '+x.title+' ('+x.words.join(', ')+')'}).join('\n')+'\n\nDúvidas:\n'+(rd('live-notes','')||'(nenhuma)');
  var m=box.querySelector('#bagMsg');
  (navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(function(){m.textContent='Copiado!'},function(){t.select();m.textContent='Selecione e copie o texto acima.'});
 };
}
draw();window.addEventListener('storage',draw);
})();
