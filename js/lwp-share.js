/* Learning with Poggie: utilidades compartilhadas (aluno, homework e tutor). Tudo no navegador; nada vai a servidor. */
(function(){
var LWP=window.LWP={};
LWP.C25=5000;/* ids >= 5000 = curso unificado (lição k = id-5000) */
LWP.C25MAP={1:3,2:118,3:1,4:33,5:2,6:52,7:40,8:58,9:1027,10:32};/* capa de cada lição vem da aula de origem */
LWP.isC=function(n){return n>=5000&&n<10000};
/* aulas do mural (A1–C2 × 1–350): id numérico = 10000 + nível*1000 + aula (A1 aula 12 = 10012; C2 aula 350 = 15350) */
LWP.LV=['A1','A2','B1','B2','C1','C2'];
LWP.isM=function(n){return n>=10000};
LWP.mid=function(l,k){return 10000+LWP.LV.indexOf(l)*1000+(+k)};
LWP.mparts=function(n){var q=n-10000;return{l:LWP.LV[Math.floor(q/1000)],n:q%1000}};
LWP.pad=function(n){if(n>=10000)return String(n%1000).padStart(3,'0');if(n>=5000)return String(n-5000).padStart(3,'0');return n<1000?String(n).padStart(3,'0'):String(n)};
LWP.level=function(n){if(n>=10000)return LWP.mparts(n).l;if(n>=5000)return 'A1';return n>=4000?'B2':n>=3000?'B1':n>=2000?'A2':'A1'};
LWP.label=function(n){if(n>=10000){var m=LWP.mparts(n);return m.l+' · Lição '+String(m.n).padStart(3,'0')}if(n>=5000)return 'A1 · Lição '+String(n-5000).padStart(3,'0');var l=LWP.level(n),k=n>=4000?n-4000:n>=3000?n-3000:n>=2000?n-2000:n>=1000?n-1000:n;return l+' · '+(n>=1000&&n<2000?'+':'')+String(k).padStart(3,'0')};
LWP.cover=function(n){if(n>=10000){var m=LWP.mparts(n);return 'professor/mural/img/'+m.l+'-'+String(m.n).padStart(3,'0')+'/cena.webp'}if(n>=5000)n=LWP.C25MAP[n-5000]||1;var k=n>=4000?'B2-'+String(n-4000).padStart(3,'0'):n>=3000?'B1-'+String(n-3000).padStart(3,'0'):n>=2000?'A2-'+String(n-2000).padStart(3,'0'):n>=1000?String(n-1000).padStart(3,'0')+' +':String(n).padStart(3,'0');return 'professor/img/cover/'+encodeURIComponent(k)+'.jpg'};
LWP.rd=function(k,f){try{var v=JSON.parse(localStorage.getItem(k));return v==null?f:v}catch(e){return f}};
LWP.wr=function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
LWP.esc=function(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
LWP.norm=function(s){return String(s||'').toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9' ]+/g,' ').replace(/\s+/g,' ').trim()};
LWP.today=function(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo'}).format(new Date())};
LWP.addDays=function(d,k){var t=new Date(d+'T12:00:00');t.setDate(t.getDate()+k);return t.toISOString().slice(0,10)};
LWP.fmt=function(d){return new Date(d+'T12:00:00').toLocaleDateString('pt-BR',{weekday:'short',day:'2-digit',month:'short'})};
/* o homework de cada aula fica em 'lwp-hw-N'; a lista de aulas com homework em 'lwp-hw-list' */
LWP.hw=function(n){return LWP.rd('lwp-hw-'+n,null)};
LWP.hwList=function(){return LWP.rd('lwp-hw-list',[])};
LWP.hwSave=function(n,d){LWP.wr('lwp-hw-'+n,d);var l=LWP.hwList();if(l.indexOf(n)<0){l.push(n);LWP.wr('lwp-hw-list',l)}};
/* progresso das aulas do mural: 'lwp-prog' = {"A1-12":{s:passo mais alto (0–6; 6 = aula concluída), at:data}} */
LWP.prog=function(l,k){return LWP.rd('lwp-prog',{})[l+'-'+k]||null};
LWP.progSet=function(l,k,step){var p=LWP.rd('lwp-prog',{}),key=l+'-'+k,o=p[key]||{s:0};if(step>o.s){o.s=step;o.at=LWP.today();if(step>=6)o.done=LWP.today();p[key]=o;LWP.wr('lwp-prog',p)}};
LWP.progLevel=function(l){var p=LWP.rd('lwp-prog',{}),a=0,b=0;Object.keys(p).forEach(function(k){if(k.indexOf(l+'-')===0){if(p[k].s>=6)a++;else if(p[k].s>=1)b++}});return{done:a,going:b,total:350}};
LWP.hwOf=function(l,k){var h=LWP.hw(LWP.mid(l,k));return h?{c:h.c||0,tt:h.tt||7}:null};
LWP.played=function(n){var d=LWP.rd(n>=5000?'pgx-c-'+(n-5000)+'-done':'pgx-q-'+n+'-done',null);return !!d&&Object.keys(d).length>5};
LWP.fetchLesson=function(n){if(n>=10000)return LWP.fetchMural(n);return fetch('professor/data/'+(n>=5000?'c25':'v4')+'/'+LWP.pad(n)+'.json').then(function(r){if(!r.ok)throw 0;return r.json()})};
/* aula do mural: base (data/NÍVEL.json) + dados reformulados (nível-data*.js, trechos de 100 aulas) */
LWP.fetchMural=function(n){var m=LWP.mparts(n),root='professor/mural/';
 return fetch(root+'data/'+m.l+'.json').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(arr){var L=arr[m.n-1];if(!L)throw 0;
  var c=Math.ceil(m.n/100),key='__c'+m.l+c;
  var ready=(m.l==='A1'&&c===1)||window[key]?Promise.resolve():new Promise(function(res){var s=document.createElement('script');s.src=root+m.l.toLowerCase()+'-data'+(c>1?'-'+c:'')+'.js?v=1';s.onload=s.onerror=function(){window[key]=1;res()};document.head.appendChild(s)});
  var a1=(m.l==='A1'&&c===1)?new Promise(function(res){if(window.poggieA1)return res();var s=document.createElement('script');s.src=root+'a1-data.js?v=3';s.onload=s.onerror=res;document.head.appendChild(s)}):Promise.resolve();
  return Promise.all([ready,a1]).then(function(){return{L:L,A:(window['poggie'+m.l]&&window['poggie'+m.l][m.n-1])||null,l:m.l,n:m.n}})})};
/* codificação compacta para link de relatório */
function b64u(u8){var s='';for(var i=0;i<u8.length;i++)s+=String.fromCharCode(u8[i]);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function unb64u(t){t=t.replace(/-/g,'+').replace(/_/g,'/');while(t.length%4)t+='=';var s=atob(t),u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}
async function pipe(u8,stream){var w=stream.writable.getWriter();w.write(u8);w.close();return new Uint8Array(await new Response(stream.readable).arrayBuffer())}
LWP.enc=async function(obj){var u=new TextEncoder().encode(JSON.stringify(obj));
 if(window.CompressionStream){try{return 'z'+b64u(await pipe(u,new CompressionStream('deflate-raw')))}catch(e){}}
 return 'p'+b64u(u)};
LWP.dec=async function(str){str=String(str||'').trim();var k=str[0],u=unb64u(str.slice(1));
 if(k==='z')u=await pipe(u,new DecompressionStream('deflate-raw'));
 return JSON.parse(new TextDecoder().decode(u))};
LWP.speak=function(text,rate){try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(text);u.lang='en-US';u.rate=rate||.9;speechSynthesis.speak(u);return true}catch(e){return false}};
})();

