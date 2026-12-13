// Cartas ilustradas da aula: cada aula tem um tema e cerca de 10 cartas (palavra, som, sentido, cena, exemplos).
// As ilustrações são SVG desenhado em código, sem arquivos externos, e funcionam offline.
const CARD_INK='#2b2850';
const CARD_SKIN={a:'#f7c8a0',b:'#e9a97c',c:'#c98a5e',d:'#8d5a3c'};
const CARD_HAIR={brown:'#6b4228',black:'#2a2230',blond:'#e2b04a',red:'#b4532a',gray:'#9a97a8'};
function cardPerson({x,y,s=1,skin='a',hair='brown',style='short',shirt='#8f78d6',face='smile',glasses=false,mustache=false,apron=false,arms='down',flip=false,legs='#4a5a8a'}){
  const sk=CARD_SKIN[skin],hr=CARD_HAIR[hair];
  const sw='stroke="'+CARD_INK+'" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
  let back='',front='';
  if(style==='long')back='<path d="M-30 -112 Q-34 -62 -22 -58 L22 -58 Q34 -62 30 -112 Z" fill="'+hr+'" '+sw+'/>';
  if(style==='pony')back='<path d="M26 -118 Q52 -112 44 -78 Q40 -96 24 -100 Z" fill="'+hr+'" '+sw+'/>';
  if(style==='bun')back='<circle cx="0" cy="-152" r="13" fill="'+hr+'" '+sw+'/>';
  front='<path d="M-30 -112 Q-32 -150 0 -150 Q32 -150 30 -112 Q14 -128 -6 -126 Q-20 -124 -30 -112 Z" fill="'+hr+'" '+sw+'/>';
  if(style==='cap')front='<path d="M-31 -116 Q-30 -152 0 -152 Q31 -152 31 -116 Z" fill="#e0564f" '+sw+'/><path d="M-4 -118 L40 -118 Q40 -108 -4 -112 Z" fill="#c0413c" '+sw+'/>';
  const mouth={smile:'<path d="M-9 -92 Q0 -83 9 -92" fill="none" '+sw+'/>',open:'<path d="M-9 -93 Q0 -78 9 -93 Z" fill="#c4413c" '+sw+'/>',shy:'<path d="M-6 -90 Q0 -86 6 -90" fill="none" '+sw+'/>',tired:'<path d="M-8 -88 Q0 -94 8 -88" fill="none" '+sw+'/>'}[face];
  const eyes=face==='tired'?'<path d="M-15 -108 q5 4 10 0 M5 -108 q5 4 10 0" fill="none" '+sw+'/>':'<circle cx="-10" cy="-107" r="3.6" fill="'+CARD_INK+'"/><circle cx="10" cy="-107" r="3.6" fill="'+CARD_INK+'"/>';
  const cheeks='<circle cx="-19" cy="-96" r="5" fill="#ff9aa2" opacity=".55"/><circle cx="19" cy="-96" r="5" fill="#ff9aa2" opacity=".55"/>';
  const gl=glasses?'<circle cx="-10" cy="-107" r="9" fill="rgba(255,255,255,.35)" '+sw+'/><circle cx="10" cy="-107" r="9" fill="rgba(255,255,255,.35)" '+sw+'/><path d="M-1 -107 H1" '+sw+'/>':'';
  const mu=mustache?'<path d="M-11 -97 Q-5 -102 0 -98 Q5 -102 11 -97 Q5 -93 0 -95 Q-5 -93 -11 -97 Z" fill="'+hr+'" '+sw+'/>':'';
  const hand=(cx,cy)=>'<circle cx="'+cx+'" cy="'+cy+'" r="8" fill="'+sk+'" '+sw+'/>';
  const arm=(x1,y1,x2,y2)=>'<path d="M'+x1+' '+y1+' L'+x2+' '+y2+'" stroke="'+CARD_INK+'" stroke-width="16" stroke-linecap="round"/><path d="M'+x1+' '+y1+' L'+x2+' '+y2+'" stroke="'+shirt+'" stroke-width="10" stroke-linecap="round"/>'+hand(x2,y2);
  let a='';
  if(arms==='down')a=arm(-27,-70,-34,-34)+arm(27,-70,34,-34);
  if(arms==='up')a=arm(-27,-70,-34,-34)+arm(27,-72,46,-112);
  if(arms==='wave')a=arm(-27,-70,-34,-34)+arm(27,-72,52,-106);
  if(arms==='hold')a=arm(-27,-70,-8,-44)+arm(27,-70,8,-44);
  if(arms==='out')a=arm(-27,-70,-34,-34)+arm(27,-72,60,-66);
  if(arms==='both')a=arm(-27,-72,-58,-66)+arm(27,-72,58,-66);
  const ap=apron?'<path d="M-18 -78 H18 L22 -4 H-22 Z" fill="#fff6e8" '+sw+'/>':'';
  return '<g transform="translate('+x+' '+y+') scale('+(flip?-s:s)+' '+s+')">'+
    '<rect x="-17" y="-26" width="13" height="26" rx="5" fill="'+legs+'" '+sw+'/><rect x="4" y="-26" width="13" height="26" rx="5" fill="'+legs+'" '+sw+'/>'+
    back+'<rect x="-27" y="-86" width="54" height="64" rx="18" fill="'+shirt+'" '+sw+'/>'+ap+a+
    '<rect x="-6" y="-92" width="12" height="12" fill="'+sk+'"/>'+
    '<circle cx="0" cy="-108" r="30" fill="'+sk+'" '+sw+'/>'+front+eyes+cheeks+mouth+mu+gl+'</g>';
}
const cardSw='stroke="'+CARD_INK+'" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const cardProps={
  desk:(x,y,w=180)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="14" rx="5" fill="#d9a066" '+cardSw+'/><rect x="'+(x+12)+'" y="'+(y+14)+'" width="10" height="48" fill="#b9814b" '+cardSw+'/><rect x="'+(x+w-22)+'" y="'+(y+14)+'" width="10" height="48" fill="#b9814b" '+cardSw+'/>',
  backpack:(x,y,s=1,c='#ee7b5f')=>'<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M-34 -4 Q-36 -86 0 -88 Q36 -86 34 -4 Q0 6 -34 -4 Z" fill="'+c+'" '+cardSw+'/><path d="M-16 -88 Q0 -108 16 -88" fill="none" '+cardSw+'/><rect x="-22" y="-44" width="44" height="30" rx="9" fill="#f5a48f" '+cardSw+'/><path d="M-12 -34 H12" '+cardSw+'/><path d="M-34 -60 Q-46 -40 -34 -22 M34 -60 Q46 -40 34 -22" fill="none" '+cardSw+'/></g>',
  notebook:(x,y,s=1,c='#5aa7d8')=>'<g transform="translate('+x+' '+y+') scale('+s+')"><rect x="-36" y="-50" width="72" height="50" rx="6" fill="'+c+'" '+cardSw+'/><rect x="-26" y="-42" width="44" height="22" rx="3" fill="#fff" '+cardSw+'/><path d="M-20 -33 H12 M-20 -27 H4" '+cardSw+'/><path d="M-36 -40 h-5 M-36 -30 h-5 M-36 -20 h-5 M-36 -10 h-5" '+cardSw+'/></g>',
  pencil:(x,y,r=-20,s=1)=>'<g transform="translate('+x+' '+y+') rotate('+r+') scale('+s+')"><rect x="-70" y="-9" width="104" height="18" fill="#f7cf45" '+cardSw+'/><path d="M34 -9 L62 0 L34 9 Z" fill="#f3d2a2" '+cardSw+'/><path d="M52 -3.5 L62 0 L52 3.5 Z" fill="'+CARD_INK+'"/><rect x="-86" y="-9" width="16" height="18" rx="4" fill="#ff8da1" '+cardSw+'/><rect x="-74" y="-9" width="4" height="18" fill="#c8c8d6"/></g>',
  ruler:(x,y,r=-8,s=1)=>{let t='';for(let i=0;i<=12;i++)t+='<path d="M'+(-84+i*14)+' -11 v'+(i%2?7:12)+'" '+cardSw+'/>';return '<g transform="translate('+x+' '+y+') rotate('+r+') scale('+s+')"><rect x="-92" y="-14" width="184" height="30" rx="5" fill="#f9d56e" '+cardSw+'/>'+t+'</g>';},
  tote:(x,y,s=1,c='#6bb8a3')=>'<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M-30 -62 Q-30 -112 0 -112 Q30 -112 30 -62" fill="none" '+cardSw+'/><path d="M-44 -66 H44 L38 0 H-38 Z" fill="'+c+'" '+cardSw+'/><circle cx="0" cy="-36" r="11" fill="#fff6e8" '+cardSw+'/><path d="M-5 -36 L0 -41 L5 -36 L0 -31 Z" fill="#ee7b5f"/></g>',
  board:(x,y,w=160,h=96)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="8" fill="#4a8b6e" stroke="#8a5c32" stroke-width="6"/><path d="M'+(x+18)+' '+(y+32)+' h44 M'+(x+18)+' '+(y+52)+' h70 M'+(x+18)+' '+(y+72)+' h34" stroke="#f4f4f0" stroke-width="5" stroke-linecap="round"/>',
  nametag:(x,y,t)=>'<g transform="translate('+x+' '+y+')"><rect x="-44" y="-30" width="88" height="60" rx="8" fill="#fff" '+cardSw+'/><path d="M-44 -22 Q-44 -30 -36 -30 H36 Q44 -30 44 -22 V-8 H-44 Z" fill="#e0564f" '+cardSw+'/><text x="0" y="-14" text-anchor="middle" font-size="11" font-weight="800" fill="#fff" font-family="system-ui,sans-serif">HELLO</text><text x="0" y="22" text-anchor="middle" font-size="22" font-weight="800" fill="'+CARD_INK+'" font-family="system-ui,sans-serif">'+t+'</text></g>',
  heart:(x,y,s=1,c='#ff6f8e')=>'<path transform="translate('+x+' '+y+') scale('+s+')" d="M0 12 C-26 -6 -20 -26 -8 -24 C-3 -23 0 -19 0 -16 C0 -19 3 -23 8 -24 C20 -26 26 -6 0 12 Z" fill="'+c+'" '+cardSw+'/>',
  star:(x,y,s=1)=>'<path transform="translate('+x+' '+y+') scale('+s+')" d="M0 -16 L5 -5 L17 -4 L8 4 L11 16 L0 10 L-11 16 L-8 4 L-17 -4 L-5 -5 Z" fill="#ffd34d" '+cardSw+'/>',
  chair:(x,y,c='#d98b5f')=>'<rect x="'+x+'" y="'+y+'" width="44" height="10" rx="4" fill="'+c+'" '+cardSw+'/><rect x="'+x+'" y="'+(y-46)+'" width="9" height="46" fill="'+c+'" '+cardSw+'/><rect x="'+(x+32)+'" y="'+(y+10)+'" width="9" height="34" fill="'+c+'" '+cardSw+'/><rect x="'+(x+3)+'" y="'+(y+10)+'" width="9" height="34" fill="'+c+'" '+cardSw+'/>',
  plant:(x,y,s=1)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M-14 0 L-10 -26 H10 L14 0 Z" fill="#e0866a" '+cardSw+'/><path d="M0 -26 Q-30 -40 -22 -66 Q-4 -56 0 -26 M0 -26 Q26 -44 24 -72 Q4 -60 0 -26 M0 -26 Q-2 -56 4 -80 Q14 -50 0 -26" fill="#6fbf73" '+cardSw+'/></g>',
  window:(x,y,w=70,h=80)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="6" fill="#dff0ff" '+cardSw+'/><path d="M'+(x+w/2)+' '+y+' v'+h+' M'+x+' '+(y+h/2)+' h'+w+'" '+cardSw+'/>',
  plate:(x,y)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="22" ry="7" fill="#fff" '+cardSw+'/>'
};
const cardWalls={blue:'#dce8fb',peach:'#fde6d6',mint:'#d9f0e6',lilac:'#e6dffa',sun:'#fff0c2'};
function cardScene(spec){
  const wall=cardWalls[spec.wall||'blue'];
  const base='<svg class="card-svg" viewBox="0 0 400 260" role="img" aria-label="'+(spec.alt||'')+'" xmlns="http://www.w3.org/2000/svg"><rect width="400" height="260" fill="'+wall+'"/>'+
    '<rect y="206" width="400" height="54" fill="rgba(43,40,80,.07)"/><path d="M0 206 H400" stroke="'+CARD_INK+'" stroke-width="3" opacity=".3"/>'+(spec.bg||'');
  return base+(spec.fg||'')+'</svg>';
}
const cP=cardPerson,cQ=cardProps;
const cardScenes={
  nome:()=>cardScene({wall:'blue',alt:'Ben com crachá de nome',bg:cQ.window(30,34)+cQ.plant(360,206),fg:cP({x:170,y:236,s:1.1,style:'short',shirt:'#8f78d6',arms:'hold',face:'open'})+cQ.nametag(256,150,'BEN')+cQ.star(108,64,.9)}),
  amigo:()=>cardScene({wall:'peach',alt:'Dois amigos de mochila',bg:cQ.plant(36,206,1.1),fg:cP({x:140,y:236,s:1,skin:'a',style:'short',shirt:'#4ea3d8',arms:'wave',face:'open'})+cQ.backpack(100,200,.55,'#ee7b5f')+cP({x:262,y:236,s:1,skin:'c',hair:'black',style:'pony',shirt:'#f08fb0',arms:'down',face:'smile'})+cQ.backpack(306,200,.55,'#6bb8a3')+cQ.heart(200,70,1.2)}),
  prazer:()=>cardScene({wall:'mint',alt:'Duas pessoas se cumprimentando',bg:cQ.window(300,36,70,76),fg:cP({x:130,y:236,s:1,style:'short',shirt:'#8f78d6',arms:'out',face:'open'})+cP({x:272,y:236,s:1,skin:'b',hair:'black',style:'long',shirt:'#f0a35a',arms:'out',face:'smile',flip:true})+cQ.star(200,100,1.1)+cQ.star(170,60,.7)}),
  este:()=>cardScene({wall:'lilac',alt:'Ben apresentando Ana',bg:cQ.plant(364,206,1),fg:cP({x:120,y:236,s:1,style:'short',shirt:'#8f78d6',arms:'out',face:'open'})+cP({x:280,y:236,s:1,skin:'b',hair:'black',style:'pony',shirt:'#f08fb0',arms:'wave',face:'shy'})+'<path d="M176 128 Q214 96 252 128" fill="none" stroke="'+CARD_INK+'" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round"/>'}),
  mae:()=>cardScene({wall:'peach',alt:'Uma mãe sorrindo na cozinha',bg:cQ.window(40,36,70,70),fg:cP({x:120,y:236,s:1.15,skin:'b',hair:'brown',style:'bun',shirt:'#e86f8c',apron:true,arms:'wave',face:'open',legs:'#6f5aa8'})+cQ.heart(250,170,1.5)+cQ.heart(330,196,.8)}),
  pai:()=>cardScene({wall:'blue',alt:'Um pai de óculos sorrindo',bg:cQ.plant(40,206,1.1),fg:cP({x:120,y:236,s:1.15,skin:'c',hair:'black',style:'short',shirt:'#3f8f7e',glasses:true,mustache:true,arms:'wave',face:'smile'})+cQ.heart(260,170,1.4)+cQ.star(340,190,.8)}),
  aluno:()=>cardScene({wall:'mint',alt:'Aluno com mochila e livros na mesa',bg:cQ.board(250,40,120,72),fg:cQ.desk(60,176,190)+cP({x:150,y:176,s:.95,style:'short',shirt:'#4ea3d8',arms:'hold',face:'smile'})+cQ.notebook(206,176,.8)+cQ.pencil(104,164,-8,.5)+cQ.backpack(330,236,.8,'#ee7b5f')}),
  novo:()=>cardScene({wall:'sun',alt:'Aluna nova na porta com estrela',bg:'<rect x="40" y="30" width="96" height="176" rx="8" fill="#f2c88a" '+cardSw+'/><circle cx="124" cy="120" r="6" fill="#8a5c32"/>',fg:cP({x:270,y:236,s:1.1,skin:'b',hair:'black',style:'pony',shirt:'#f08fb0',arms:'wave',face:'shy'})+cQ.backpack(322,206,.55,'#6bb8a3')+cQ.star(180,100,1.3)+cQ.star(214,150,.7)+'<g transform="translate(190 190)"><rect x="-26" y="-14" width="52" height="28" rx="14" fill="#e0564f" '+cardSw+'/><text x="0" y="6" text-anchor="middle" font-size="15" font-weight="800" fill="#fff" font-family="system-ui,sans-serif">NEW</text></g>'}),
  turma:()=>cardScene({wall:'blue',alt:'Sala de aula com três alunos',bg:cQ.board(120,28,170,86),fg:cQ.desk(40,176,90)+cQ.desk(160,176,90)+cQ.desk(280,176,90)+cP({x:84,y:178,s:.7,style:'short',shirt:'#8f78d6',arms:'down',face:'smile'})+cP({x:204,y:178,s:.7,skin:'c',hair:'black',style:'long',shirt:'#f0a35a',arms:'wave',face:'open'})+cP({x:324,y:178,s:.7,skin:'b',hair:'brown',style:'cap',shirt:'#4ea3d8',arms:'down',face:'smile'})}),
  sente:()=>cardScene({wall:'peach',alt:'Mesa com cadeira vazia',bg:cQ.window(28,36,70,70),fg:'<rect x="60" y="170" width="290" height="14" rx="6" fill="#d9a066" '+cardSw+'/><rect x="90" y="184" width="10" height="52" fill="#b9814b" '+cardSw+'/><rect x="310" y="184" width="10" height="52" fill="#b9814b" '+cardSw+'/>'+cP({x:120,y:176,s:.8,style:'short',shirt:'#8f78d6',arms:'wave',face:'open'})+cP({x:210,y:176,s:.8,skin:'c',hair:'black',style:'short',shirt:'#3f8f7e',glasses:true,mustache:true,arms:'down'})+cQ.chair(290,214,'#e0866a')+cQ.plate(120,170)+cQ.plate(210,170)+cQ.heart(300,110,.9)}),
  mochila:()=>cardScene({wall:'sun',alt:'Mochila grande sobre a mesa',bg:cQ.window(300,34,70,70),fg:cQ.desk(70,184,260)+cQ.backpack(200,184,1.5,'#ee7b5f')+cQ.pencil(110,176,-12,.45)+cQ.star(100,70,.9)}),
  caderno:()=>cardScene({wall:'blue',alt:'Caderno aberto na mesa',bg:cQ.plant(364,206,1),fg:cQ.desk(60,184,280)+cQ.notebook(200,184,2.1,'#5aa7d8')+cQ.pencil(318,170,-6,.5)+cQ.star(96,84,.9)}),
  lapis:()=>cardScene({wall:'mint',alt:'Um lápis amarelo grande',bg:cQ.window(36,34,70,70),fg:cQ.desk(60,190,280)+cQ.pencil(200,150,-14,1.5)+cQ.star(330,70,1)+cQ.star(100,120,.7)}),
  arrumar:()=>cardScene({wall:'lilac',alt:'Menina arrumando a mochila',bg:cQ.window(300,34,70,70),fg:cP({x:140,y:236,s:1.05,skin:'b',hair:'black',style:'pony',shirt:'#f08fb0',arms:'hold',face:'open'})+cQ.backpack(272,236,1.1,'#6bb8a3')+cQ.notebook(240,120,.7)+cQ.pencil(326,110,-30,.5)+'<path d="M255 130 Q262 150 268 168" fill="none" stroke="'+CARD_INK+'" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round"/>'}),
  irma:()=>cardScene({wall:'peach',alt:'Irmã sorrindo',bg:cQ.window(36,34,70,70),fg:cP({x:120,y:236,s:1.12,skin:'b',hair:'black',style:'pony',shirt:'#f08fb0',arms:'wave',face:'open'})+cQ.heart(260,170,1.4)+cQ.star(340,190,.8)}),
  irmao:()=>cardScene({wall:'blue',alt:'Irmão de boné sorrindo',bg:cQ.plant(40,206,1.1),fg:cP({x:120,y:236,s:1.12,skin:'a',hair:'brown',style:'cap',shirt:'#4ea3d8',arms:'wave',face:'open'})+cQ.heart(260,170,1.4)+cQ.star(340,190,.8)}),
  bolsa:()=>cardScene({wall:'mint',alt:'Uma bolsa de pano',bg:cQ.window(300,34,70,70),fg:cQ.tote(200,236,1.5)+cQ.star(100,90,1)+cQ.star(310,150,.7)}),
  regua:()=>cardScene({wall:'sun',alt:'Uma régua amarela',bg:cQ.plant(36,206,1),fg:cQ.desk(60,190,280)+cQ.ruler(200,150,-6,1.4)+cQ.star(330,70,1)+cQ.pencil(120,100,-35,.5)}),
  licenca:()=>cardScene({wall:'lilac',alt:'Pessoa chamando a atenção de outra',bg:cQ.window(300,34,70,70),fg:cP({x:130,y:236,s:1,style:'short',shirt:'#8f78d6',arms:'wave',face:'open'})+cP({x:290,y:236,s:1,skin:'c',hair:'black',style:'short',shirt:'#3f8f7e',arms:'down',face:'smile',flip:true})+cQ.backpack(330,206,.5,'#ee7b5f')}),
  seu:()=>cardScene({wall:'peach',alt:'Pessoa mostrando um lápis para outra',bg:cQ.plant(364,206,1),fg:cP({x:120,y:236,s:1,skin:'b',hair:'black',style:'long',shirt:'#f0a35a',arms:'out',face:'open'})+cQ.pencil(196,170,-10,.55)+cP({x:290,y:236,s:1,style:'short',shirt:'#4ea3d8',arms:'down',face:'smile',flip:true})+'<text x="214" y="104" text-anchor="middle" font-size="40" font-weight="800" fill="'+CARD_INK+'" opacity=".7" font-family="system-ui,sans-serif">?</text>'})
};
// Os termos são destacados no balão (*termo*) e nos exemplos (campo `t`).
const lessonCardDecks={
  0:{theme:'Apresentações à mesa',kicker:'Conhecendo pessoas',cards:[
    {en:'name',ipa:'/neɪm/',pt:'nome',kind:'Substantivo',scene:'nome',bubble:'My *name* is Ben.',ex:[['My name is Ben.','Meu nome é Ben.'],['What is your name?','Qual é o seu nome?']]},
    {en:'friend from school',ipa:'/frɛnd frʌm skuːl/',pt:'amigo ou amiga da escola',kind:'Expressão',scene:'amigo',bubble:'Ana is my *friend from school*.',ex:[['Ana is my friend from school.','A Ana é minha amiga da escola.'],['Ben is my friend from school.','O Ben é meu amigo da escola.']]},
    {en:'Nice to meet you.',ipa:'/naɪs tə miːt juː/',pt:'Prazer em conhecer você.',kind:'Frase útil',scene:'prazer',bubble:'*Nice to meet you*, Ana.',ex:[['Nice to meet you, Ana.','Prazer em conhecer você, Ana.'],['Nice to meet you both.','Prazer em conhecer vocês dois.']]},
    {en:'This is…',ipa:'/ðɪs ɪz/',pt:'Este ou esta é…',kind:'Apresentar alguém',scene:'este',bubble:'*This is* Ana.',ex:[['This is my mother.','Esta é minha mãe.'],['This is Ana. She is new.','Esta é a Ana. Ela é nova.']]},
    {en:'mother',ipa:'/ˈmʌðər/',pt:'mãe',kind:'Família',scene:'mae',bubble:'My *mother* is here.',ex:[['My mother is at the table.','Minha mãe está à mesa.'],['My mother is happy today.','Minha mãe está feliz hoje.']]},
    {en:'father',ipa:'/ˈfɑːðər/',pt:'pai',kind:'Família',scene:'pai',bubble:'My *father* is here too.',ex:[['My father is happy today.','Meu pai está feliz hoje.'],['This is my father.','Este é meu pai.']]},
    {en:'student',ipa:'/ˈstuːdənt/',pt:'aluno ou aluna',kind:'Substantivo',scene:'aluno',bubble:'I am a *student*.',ex:[['I am a student.','Eu sou estudante.'],['Ana is a new student.','A Ana é uma aluna nova.']]},
    {en:'new',ipa:'/nuː/',pt:'novo ou nova',kind:'Adjetivo',scene:'novo',bubble:'Ana is *new* here.',ex:[['Ana is new in my class.','A Ana é nova na minha turma.'],['I am new here.','Sou novo aqui.']]},
    {en:'class',ipa:'/klæs/',pt:'turma, aula',kind:'Substantivo',scene:'turma',bubble:'Are you in my *class*?',ex:[['Are you in my class?','Você está na minha turma?'],['Ana is in my class.','A Ana está na minha turma.']]},
    {en:'Sit with us!',ipa:'/sɪt wɪð ʌs/',pt:'Sente com a gente!',kind:'Convite',scene:'sente',bubble:'*Sit with us*, Ana!',ex:[['Sit with us!','Sente com a gente!'],['Sit with us, Ana!','Sente com a gente, Ana!']]}
  ]},
  1:{theme:'Arrumando a mochila',kicker:'Escola e família',cards:[
    {en:'backpack',ipa:'/ˈbækpæk/',pt:'mochila',kind:'Objeto',scene:'mochila',bubble:'My *backpack* is on the desk.',ex:[['My backpack is on the desk.','Minha mochila está na mesa.'],['My notebook is in the backpack.','Meu caderno está na mochila.']]},
    {en:'notebook',ipa:'/ˈnoʊtbʊk/',pt:'caderno',kind:'Objeto',scene:'caderno',bubble:'My name is on my *notebook*.',ex:[['My name is on my notebook.','Meu nome está no meu caderno.'],['Is this your notebook?','Este é o seu caderno?']]},
    {en:'pencil',ipa:'/ˈpɛnsəl/',pt:'lápis',kind:'Objeto',scene:'lapis',bubble:'My *pencil* is in my bag.',ex:[['My pencil is in my bag.','Meu lápis está na minha bolsa.'],['Is this your pencil?','Este é o seu lápis?']]},
    {en:'pack my bag',ipa:'/pæk maɪ bæɡ/',pt:'arrumar minha mochila',kind:'Expressão',scene:'arrumar',bubble:'I *pack my bag* for class.',ex:[['I pack my bag for class.','Eu arrumo minha mochila para a aula.'],['I pack my bag at night.','Eu arrumo minha mochila à noite.']]},
    {en:'sister',ipa:'/ˈsɪstər/',pt:'irmã',kind:'Família',scene:'irma',bubble:'This is my *sister*.',ex:[['My sister is here.','Minha irmã está aqui.'],['Mia is my sister and my friend.','A Mia é minha irmã e minha amiga.']]},
    {en:'brother',ipa:'/ˈbrʌðər/',pt:'irmão',kind:'Família',scene:'irmao',bubble:'My *brother* is here too.',ex:[['My brother is here too.','Meu irmão também está aqui.'],['Leo is my brother.','O Leo é meu irmão.']]},
    {en:'bag',ipa:'/bæɡ/',pt:'bolsa, mochila',kind:'Objeto',scene:'bolsa',bubble:'This is my *bag*.',ex:[['This is my bag.','Esta é a minha bolsa.'],['The bag is on the floor.','A bolsa está no chão.']]},
    {en:'ruler',ipa:'/ˈruːlər/',pt:'régua',kind:'Objeto',scene:'regua',bubble:'This is my *ruler*.',ex:[['This is my ruler.','Esta é a minha régua.'],['My ruler is in the backpack.','Minha régua está na mochila.']]},
    {en:'Excuse me.',ipa:'/ɪkˈskjuːz mi/',pt:'Com licença.',kind:'Frase útil',scene:'licenca',bubble:'*Excuse me*, Tom.',ex:[['Excuse me, Tom.','Com licença, Tom.'],['Excuse me, is this your bag?','Com licença, esta é a sua bolsa?']]},
    {en:'Is this your…?',ipa:'/ɪz ðɪs jʊr/',pt:'Este é o seu…? Esta é a sua…?',kind:'Perguntar de quem é',scene:'seu',bubble:'*Is this your* pencil?',ex:[['Is this your pencil?','Este é o seu lápis?'],['Is this your backpack?','Esta é a sua mochila?']]}
  ]}
};
function cardMark(text,term){
  const safe=clean(text);
  const key=term.replace(/[….?!]+$/,'').trim();
  const re=new RegExp('('+key.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','i');
  return safe.replace(re,'<mark>$1</mark>');
}
let cardData={ipa:{},emo:{}},cardDataState=0;
function loadCardData(){
  if(cardDataState)return;
  cardDataState=1;
  fetch('cards-data.json').then(r=>r.ok?r.json():null).then(d=>{
    if(!d)return;
    cardData=d;cardDataState=2;
    const box=document.querySelector('#lesson [data-lesson-panel="cards"] .lesson-disclosure-content');
    const deck=lessonCardDeck();
    if(box&&deck){const old=box.querySelector('[data-deck]');if(old){const cur=old.dataset.current;old.outerHTML=renderLessonCards(deck);}}
  }).catch(()=>{cardDataState=0;});
}
const cardWallKeys=['blue','peach','mint','lilac','sun'];
const cardShirts=['#8f78d6','#4ea3d8','#f08fb0','#3f8f7e','#f0a35a','#e86f8c','#6bb8a3'];
const cardHairs=['brown','black','blond','red','gray'];
function cardHash(n){let h=2166136261;const s=String(n);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function cardPlain(t){return t.replace(/[….?!]+$/,'').replace(/…/g,'').trim().toLowerCase();}
function cardFind(term,pairs){
  const key=cardPlain(term);
  if(!key)return [];
  const out=[];
  for(const p of pairs){
    if(p&&typeof p[0]==='string'&&p[0].toLowerCase().includes(key)&&!out.some(o=>o[0]===p[0])){out.push([p[0],p[1]||'']);if(out.length===2)break;}
  }
  return out;
}
function genericCardScene(seed,emoji,face){
  const h=cardHash(seed),pick=(a,o)=>a[(h>>o)%a.length];
  const person=cP({x:emoji?130:200,y:236,s:1.05,skin:pick(['a','b','c','d'],3),hair:pick(cardHairs,5),style:pick(['short','long','pony','bun','cap'],7),shirt:pick(cardShirts,9),arms:pick(['wave','hold','out','down'],11),face:face||'smile',glasses:(h>>13)%5===0});
  const furniture=[cQ.plant(36,206,1),cQ.window(300,34,70,70),cQ.plant(364,206,1),cQ.window(30,34)][(h>>15)%4];
  const prop=emoji?'<g transform="translate(288 170)"><circle cx="0" cy="-8" r="52" fill="rgba(255,255,255,.75)" stroke="'+CARD_INK+'" stroke-width="3"/><text x="0" y="14" text-anchor="middle" font-size="62" font-family="system-ui,Apple Color Emoji,Segoe UI Emoji,Noto Color Emoji,sans-serif" stroke="none" fill="#000">'+emoji+'</text></g>':cQ.star(310,150,1.1)+cQ.heart(340,200,.7);
  return cardScene({wall:pick(cardWallKeys,1),alt:'',bg:furniture,fg:person+prop});
}
function generatedDeck(){
  const plan=englishLessonPlan?.();
  const content=plannedEnglishContent?.();
  if(!plan||!content||!plan.words?.length)return null;
  const toPair=l=>[l.text,l.pt];
  const pairs=[...(content.reading||[]).map(toPair),...(content.dialogue||[]).map(toPair)];
  const cards=plan.words.map(([en,pt],i)=>{
    const ex=cardFind(en,pairs);
    const extra=(content.examples||[]).map(toPair);
    for(const e of extra){if(ex.length<2&&e&&e[0]&&cardPlain(en)&&e[0].toLowerCase().includes(cardPlain(en))&&!ex.some(o=>o[0]===e[0]))ex.push([e[0],e[1]||'']);}
    const kind=/[.?!]$/.test(en)||/…$/.test(en)?'Frase útil':/\s/.test(en.trim())?'Expressão':'Palavra';
    const first=ex[0]&&ex[0][0].split(/\s+/).length<=13?ex[0][0]:null;
    return {en,pt,kind,generated:true,seed:level+'-'+unit+'-'+i,bubble:first?first.replace(new RegExp('('+cardPlain(en).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','i'),'*$1*'):'',ex:ex.length?ex:[[en,pt]]};
  });
  return {theme:plan.title,kicker:'Cartas da lição',cards};
}
function lessonCardDeck(){
  if(lang!=='eng')return null;
  if(level===0&&lessonCardDecks[unit])return lessonCardDecks[unit];
  loadCardData();
  return generatedDeck();
}
function renderCardBubble(text){
  return clean(text).replace(/\*([^*]+)\*/g,'<mark>$1</mark>');
}
function renderLessonCard(card,i,total,deck){
  const term=card.en;
  return '<article class="word-card" role="group" aria-roledescription="carta" aria-label="Carta '+(i+1)+' de '+total+': '+clean(term)+'" data-card="'+i+'">'+
    '<header class="word-card-head"><p class="word-card-brand"><span></span>Aprenda inglês<span></span></p><p class="word-card-chip">'+clean(card.kind)+'</p></header>'+
    '<h3 class="word-card-term">'+clean(term)+'</h3>'+
    '<p class="word-card-ipa"'+'><button type="button" class="word-card-sound" data-lesson-say="'+clean(term.replace(/…/g,''))+'" data-lesson-voice="0" aria-label="Ouvir '+clean(term)+'">'+icon('speaker')+'</button><span lang="en">'+clean(card.ipa||cardData.ipa[term]||'')+'</span></p>'+
    '<p class="word-card-meaning"><strong>Significado</strong><span>'+clean(card.pt)+'</span></p>'+
    '<figure class="word-card-art">'+(card.generated?genericCardScene(card.seed,cardData.emo[term]):cardScenes[card.scene]())+(card.bubble?'<figcaption class="word-card-bubble" lang="en">'+renderCardBubble(card.bubble)+'</figcaption>':'')+'</figure>'+
    '<div class="word-card-examples"><strong>Exemplos</strong><ul>'+card.ex.map(([en,pt])=>'<li><span lang="en">'+cardMark(en,term)+'</span><small>'+clean(pt)+'</small><button type="button" class="word-card-sound word-card-sound-small" data-lesson-say="'+clean(en)+'" data-lesson-voice="0" aria-label="Ouvir: '+clean(en)+'">'+icon('speaker')+'</button></li>').join('')+'</ul></div>'+
    '<p class="word-card-count">'+(i+1)+' / '+total+'</p></article>';
}
function renderLessonCards(deck){
  const total=deck.cards.length;
  return '<div class="word-deck" data-deck><p class="word-deck-intro"><strong>'+clean(deck.kicker)+'</strong> · '+total+' cartas. Deslize, use as setas ou os botões para passar de carta.</p>'+
    '<div class="word-deck-stage"><button type="button" class="word-deck-nav" data-deck-step="-1" aria-label="Carta anterior">‹</button>'+
    '<div class="word-deck-track" tabindex="0" aria-label="Cartas da aula">'+deck.cards.map((c,i)=>renderLessonCard(c,i,total,deck)).join('')+'</div>'+
    '<button type="button" class="word-deck-nav" data-deck-step="1" aria-label="Próxima carta">›</button></div>'+
    '<div class="word-deck-dots" role="tablist" aria-label="Escolher carta">'+deck.cards.map((c,i)=>'<button type="button" role="tab" data-deck-go="'+i+'" aria-label="Carta '+(i+1)+': '+clean(c.en)+'"'+(i===0?' aria-selected="true"':'')+'></button>').join('')+'</div></div>';
}
function deckGo(deck,i){
  const track=deck.querySelector('.word-deck-track'),cards=track.children;
  i=Math.max(0,Math.min(cards.length-1,i));
  track.scrollTo({left:cards[i].offsetLeft-track.offsetLeft-(track.clientWidth-cards[i].clientWidth)/2,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  deckMark(deck,i);
}
function deckMark(deck,i){
  deck.querySelectorAll('[data-deck-go]').forEach((b,k)=>b.setAttribute('aria-selected',k===i?'true':'false'));
  deck.dataset.current=i;
}
function bindLessonDecks(){
  const region=document.getElementById('licao');
  if(!region||region.dataset.decksBound)return;
  region.dataset.decksBound='1';
  region.addEventListener('click',event=>{
    const button=event.target.closest('[data-deck-step],[data-deck-go]');
    if(!button)return;
    const deck=button.closest('[data-deck]');
    const now=Number(deck.dataset.current||0);
    deckGo(deck,button.dataset.deckGo!==undefined?Number(button.dataset.deckGo):now+Number(button.dataset.deckStep));
  });
  region.addEventListener('keydown',event=>{
    const track=event.target.closest?.('.word-deck-track');
    if(!track||!['ArrowLeft','ArrowRight'].includes(event.key))return;
    event.preventDefault();
    const deck=track.closest('[data-deck]');
    deckGo(deck,Number(deck.dataset.current||0)+(event.key==='ArrowRight'?1:-1));
  });
  region.addEventListener('scroll',event=>{
    const track=event.target;
    if(!track.classList?.contains('word-deck-track'))return;
    const mid=track.scrollLeft+track.clientWidth/2;
    let best=0,dist=1e9;
    [...track.children].forEach((c,k)=>{const d=Math.abs(c.offsetLeft-track.offsetLeft+c.clientWidth/2-mid);if(d<dist){dist=d;best=k;}});
    deckMark(track.closest('[data-deck]'),best);
  },true);
}
document.addEventListener('DOMContentLoaded',bindLessonDecks);
if(document.readyState!=='loading')bindLessonDecks();
