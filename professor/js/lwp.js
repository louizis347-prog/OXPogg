/* Learning with Poggie: modo aluno da aula (?aluno=1). Esconde as ferramentas do professor e põe atalhos para o aluno. */
(function(){
if(!/[?&]aluno=1(&|$)/.test(location.search))return;
var n=(location.search.match(/[?&]n=(\d+)/)||[])[1]||'';
var st=document.createElement('style');
st.textContent='body.lwp #hudp,body.lwp #tp,body.lwp #drawer,body.lwp #menu2,body.lwp #tpb,body.lwp #nb{display:none!important}'+
'.lwp-bar{position:fixed;left:12px;top:10px;z-index:60;display:flex;gap:8px;flex-wrap:wrap}'+
'.lwp-bar a{padding:8px 14px;border-radius:99px;background:#14183a;color:#fff;font:800 13px system-ui,sans-serif;text-decoration:none;border:2px solid #fff;box-shadow:0 4px 14px #0004}'+
'.lwp-bar a.hw{background:#FFC93C;color:#14183a;border-color:#14183a}';
document.head.appendChild(st);
function mount(){document.body.classList.add('lwp');
 var d=document.createElement('div');d.className='lwp-bar';
 d.innerHTML='<a href="../learning-with-poggie.html">← Learning with Poggie</a>'+(n?'<a class="hw" href="../homework.html?n='+n+'">📝 Meu homework</a>':'');
 document.body.appendChild(d);}
if(document.body)mount();else document.addEventListener('DOMContentLoaded',mount);
document.addEventListener('keydown',function(e){if(e.key==='t'||e.key==='T')e.stopImmediatePropagation()},true);
})();
