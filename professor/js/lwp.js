/* Learning with Poggie: modo aluno da aula (?aluno=1). Esconde as ferramentas do professor e põe atalhos para o aluno. */
(function(){
if(!/[?&]aluno=1(&|$)/.test(location.search))return;
var n=(location.search.match(/[?&]n=(\d+)/)||[])[1]||'';
var st=document.createElement('style');
st.textContent='body.lwp #hudp,body.lwp #tp,body.lwp #drawer,body.lwp #menu2,body.lwp #tpb,body.lwp #nb{display:none!important}'+
'.lwp-bar{position:fixed;left:24px;top:26px;z-index:60;display:flex;gap:12px;flex-wrap:wrap}'+
'.lwp-bar a{display:inline-flex;align-items:center;gap:8px;padding:13px 24px;border-radius:99px;font:800 17px/1 system-ui,sans-serif;text-decoration:none;box-shadow:0 8px 22px #0a3d3466,0 2px 0 #fff8 inset;transition:transform .15s,box-shadow .15s}'+
'.lwp-bar a:hover{transform:translateY(-2px) scale(1.03);box-shadow:0 12px 28px #0a3d3477}'+
'html:fullscreen .lwp-bar,html:-webkit-full-screen .lwp-bar,body.qfs .lwp-bar{display:none!important}'+
'@media(max-width:560px){.lwp-bar{left:50%;transform:translateX(-50%);top:auto;bottom:10px;gap:8px;flex-wrap:nowrap}.lwp-bar a{padding:9px 14px;font-size:13px;white-space:nowrap}}';
document.head.appendChild(st);
var lk=document.createElement('link');lk.rel='stylesheet';lk.href='css/lwp-skin.css?v=7';document.head.appendChild(lk);
function mount(){document.body.classList.add('lwp');
 var d=document.createElement('div');d.className='lwp-bar';
 d.innerHTML='<a href="../learning-with-poggie.html">🦫 Learning with Poggie</a>'+(n?'<a class="hw" href="../homework.html?n='+(/aula5\.html/.test(location.pathname)?5000+(+n):n)+'">📝 Meu homework</a>':'');
 document.body.appendChild(d);}
if(document.body)mount();else document.addEventListener('DOMContentLoaded',mount);
document.addEventListener('keydown',function(e){if(e.key==='t'||e.key==='T')e.stopImmediatePropagation()},true);
})();
